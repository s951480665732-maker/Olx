import { askLocalModel } from '../engine/llm';
import { askLocalhostAi, loadLocalhostConfig } from '../engine/localhostAi';
import { generateAiProductImage, loadImageAiConfig } from '../engine/imageAi';
import { MAX_MEDIA } from '../engine/media';
import React, { useRef, useState } from 'react';
import {
  Globe,
  Mic,
  MicOff,
  MoreVertical,
  Paperclip,
  Plus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { AI_TASK_PROMPTS } from '../data/aiPrompts';
import { analyzeImageFile, generateProductSvg } from '../engine/imageGen';
import {
  LOCAL_AI_MODELS,
  answerGameQuestion,
  buildCategoryFromPrompt,
  buildProductFromPrompt,
  callExternalAi,
  detectNavigationRequest,
  getBrowserRecommendations,
} from '../engine/localAi';
import { generateModCodeFromPrompt } from '../engine/modEngine';
import { startVoiceCapture } from '../engine/voice';
import {
  ApiAiConfig,
  BrowserEntry,
  InstalledMod,
  PendingPermissionRequest,
  ProductCategory,
  ProductDef,
} from '../types';

interface AiMsg {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  svgPreview?: string;
  photoPreview?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  initialBrowserOpen?: boolean;
  apiAi: ApiAiConfig;
  selectedModelName: string;
  selectedModelId: string;
  hasLocalModel: boolean;
  hasVoiceModel: boolean;
  onAddProduct: (product: ProductDef, category?: ProductCategory) => void;
  onAddCategory: (category: ProductCategory) => void;
  onCreateMod: (mod: Omit<InstalledMod, 'id' | 'addedAt'>) => void;
  onRequestPermission: (req: PendingPermissionRequest) => void;
  onToast: (msg: string) => void;
}

export const AiAssistant: React.FC<Props> = ({
  open,
  onClose,
  initialBrowserOpen = false,
  apiAi,
  selectedModelName,
  selectedModelId,
  hasLocalModel,
  hasVoiceModel,
  onAddProduct,
  onAddCategory,
  onCreateMod,
  onRequestPermission,
  onToast,
}) => {
  const [messages, setMessages] = useState<AiMsg[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Привет! Я ИИ-помощник игры. Могу объяснить игру, создать товары с SVG-фото, придумать категории, сгенерировать моды (.zip), разобрать твоё фото или открыть любой экран (с твоего разрешения!).\n\nМеню ⋮ → Браузер ИИ открывает поиск трендов и рекомендаций.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [selectedTask, setSelectedTask] = useState<string>('open_screen');
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [browserOpen, setBrowserOpen] = useState(initialBrowserOpen);
  const [browserQuery, setBrowserQuery] = useState('топ техники 2026');
  const [browserEntry, setBrowserEntry] = useState<BrowserEntry>(() => getBrowserRecommendations('топ 2026'));
  const [listening, setListening] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState<{ dataUrl: string; dominantColor: string; fileName: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  if (!open) return null;

  const pushMsg = (msg: Omit<AiMsg, 'id'>) => {
    setMessages((prev) => [...prev, { ...msg, id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 5)}` }]);
  };

  const handleBrowserSearch = (q: string) => {
    const entry = getBrowserRecommendations(q);
    setBrowserEntry(entry);
    setBrowserQuery(q);
  };

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text && !pendingPhoto) return;
    const promptText = text || `Создай товар по фото: ${pendingPhoto?.fileName || 'гаджет'}`;
    pushMsg({ sender: 'user', text: promptText, photoPreview: pendingPhoto?.dataUrl });
    setInput('');
    setBusy(true);

    const attached = pendingPhoto;
    setPendingPhoto(null);

    try {
      // 1) Navigation check — ALWAYS asks user permission first
      const navReq = detectNavigationRequest(promptText);
      if (navReq) {
        if (navReq.targetType === 'browser') {
          onRequestPermission({
            ...navReq,
            actionLabel: 'Открыть встроенный браузер ИИ',
          });
        } else {
          onRequestPermission(navReq);
        }
        pushMsg({ sender: 'ai', text: `Запросил разрешение: «${navReq.actionLabel}». Подтверди в окне сверху!` });
        setBusy(false);
        return;
      }

      const lower = promptText.toLowerCase();

      // 2) Create Mod
      if (selectedTask === 'create_mod' || /сделай мод|создай мод|напиши мод|сгенерируй мод/.test(lower)) {
        const modData = generateModCodeFromPrompt(promptText);
        onCreateMod({
          name: modData.name,
          version: '1.0.0',
          author: 'Local AI',
          description: modData.description,
          enabled: true,
          source: 'ai',
          code: modData.code,
          css: modData.css,
        });
        pushMsg({
          sender: 'ai',
          text: `Готово! Сгенерировал и включил мод «${modData.name}». Его можно отредактировать или скачать как .zip в Apps → Моды!`,
        });
        setBusy(false);
        return;
      }

      // 3) Create Category
      if (selectedTask === 'create_category' || /новую категор|создай категор|добавь категор/.test(lower)) {
        const cat = buildCategoryFromPrompt(promptText);
        onAddCategory(cat);
        const prod = buildProductFromPrompt(`${cat.name} Pro`, attached?.dataUrl, attached?.dominantColor);
        prod.product.categoryId = cat.id;
        prod.product.customSvg = generateProductSvg(prod.product);
        onAddProduct(prod.product, cat);
        pushMsg({
          sender: 'ai',
          text: `Создал новую категорию «${cat.name}» и сразу добавил первый товар «${prod.product.name}» с кодовым SVG-фото!`,
          svgPreview: prod.product.customSvg,
        });
        setBusy(false);
        return;
      }

      // 4) Create Product or SVG Photo (or photo uploaded!)
      if (
        attached ||
        selectedTask === 'create_product' ||
        selectedTask === 'svg_photo' ||
        /создай товар|добавь товар|сделай товар|нарисуй|svg|картинк/.test(lower)
      ) {
        const { product, newCategory } = buildProductFromPrompt(promptText, attached?.dataUrl, attached?.dominantColor);
        let generatedUrl: string | undefined;
        let sourceLabel = 'SVG кодом';
        if (!attached) {
          const imgCfg = loadImageAiConfig();
          const imgRes = await generateAiProductImage(product, imgCfg);
          if (imgRes.source !== 'svg') {
            product.photoDataUrl = imgRes.url;
            generatedUrl = imgRes.url;
            sourceLabel = imgRes.source === 'sd_localhost' ? 'SD Localhost' : 'ИИ картинок (Pollinations)';
          }
        }
        onAddProduct(product, newCategory);
        pushMsg({
          sender: 'ai',
          text: attached
            ? `Разобрал твоё фото (основной цвет ${attached.dominantColor}) и создал товар «${product.name}» за ${product.basePrice.toLocaleString('ru-RU')}! Он уже добавлен в Поиск и Склад-каталог.`
            : `Создал товар «${product.name}» (${product.basePrice.toLocaleString('ru-RU')}) — фото через ${sourceLabel}! Уже в каталоге.`,
          svgPreview: attached || generatedUrl ? undefined : product.customSvg,
          photoPreview: attached?.dataUrl || generatedUrl,
        });
        setBusy(false);
        return;
      }

      // 5) Web research / recommendations via built-in browser
      if (selectedTask === 'web_research' || /найди идей|рекомендац|тренд|поищи в интернет|браузер/.test(lower)) {
        const entry = getBrowserRecommendations(promptText);
        setBrowserEntry(entry);
        setBrowserOpen(true);
        pushMsg({
          sender: 'ai',
          text: `Открыл в своём браузере: «${entry.title}». ${entry.summary}\nНажимай «+ В игру» на любой карточке, чтобы сразу добавить товар!`,
        });
        setBusy(false);
        return;
      }

      // 6) Localhost AI server on phone (Termux) / PC (Ollama, llama.cpp, LM Studio)
      const taskObj = AI_TASK_PROMPTS.find((t) => t.id === selectedTask) || AI_TASK_PROMPTS[5];
      const lhCfg = loadLocalhostConfig();
      if (lhCfg.enabled && lhCfg.url.trim()) {
        try {
          const lhReply = await askLocalhostAi(lhCfg, taskObj.systemPrompt, promptText);
          pushMsg({ sender: 'ai', text: lhReply });
          setBusy(false);
          return;
        } catch (err: any) {
          pushMsg({ sender: 'ai', text: `Localhost (${lhCfg.url}) не ответил: ${err?.message || 'ошибка'}. Пробую запасной ИИ.` });
        }
      }

      // 7) Optional external API key if enabled
      if (apiAi.enabled && apiAi.apiKey.trim()) {
        const live = await callExternalAi(apiAi, taskObj.systemPrompt, promptText);
        if (live) {
          pushMsg({ sender: 'ai', text: live });
          setBusy(false);
          return;
        }
        pushMsg({ sender: 'ai', text: 'Внешний ИИ не ответил: проверь ключ API и интернет.' });
      }

      // 8) Скачанная нейросеть на телефоне (wllama)
      const localModel = LOCAL_AI_MODELS.find((m) => m.id === selectedModelId);
      if (hasLocalModel && localModel) {
        try {
          const answer = await askLocalModel(
            localModel,
            'Ты помощник в игре «Оликс Перекуп», где перепродают технику. Отвечай коротко и по-русски.',
            promptText
          );
          pushMsg({ sender: 'ai', text: answer });
          setBusy(false);
          return;
        } catch (err: any) {
          pushMsg({ sender: 'ai', text: `Нейросеть не запустилась (${err?.message || 'неизвестная ошибка'}). Отвечаю по шаблону.` });
        }
      }

      // 9) Built-in smart local answer
      let reply = answerGameQuestion(promptText);
      if (/секрет|пасхал|наград/.test(lower)) {
        reply += '\n\n(Небольшая подсказка от нейро-кодера: слово NEURO + CODER — слитно!)';
      }
      pushMsg({ sender: 'ai', text: reply });
    } catch (e: any) {
      pushMsg({ sender: 'ai', text: `Ошибка обработки: ${e?.message || 'неизвестно'}` });
    }
    setBusy(false);
  };

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const info = await analyzeImageFile(file);
      setPendingPhoto({ dataUrl: info.dataUrl, dominantColor: info.dominantColor, fileName: file.name });
      onToast('Фото прикреплено! Напиши название товара для ИИ.');
    } catch {
      onToast('Не удалось загрузить фото');
    }
    e.target.value = '';
  };

  const toggleVoice = () => {
    if (listening) {
      stopVoiceRef.current?.();
      setListening(false);
      return;
    }
    setListening(true);
    stopVoiceRef.current = startVoiceCapture(
      (text) => {
        setInput((prev) => (prev ? `${prev} ${text}` : text));
        setListening(false);
      },
      (err) => {
        onToast(err);
        setListening(false);
      },
      () => setListening(false)
    );
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-sheet" style={{ height: '86dvh', maxHeight: '86dvh' }}>
        {/* Header with 3-dots browser menu */}
        <div className="modal-header" style={{ position: 'relative' }}>
          <div className="gap-8">
            <Sparkles size={19} color="var(--accent)" />
            <div>
              <div className="bold" style={{ fontSize: 15 }}>ИИ Помощник</div>
              <div className="tiny muted">
                {apiAi.enabled && apiAi.apiKey
                  ? `Live API: ${apiAi.provider}`
                  : hasLocalModel
                  ? `Локалка: ${selectedModelName}`
                  : 'Встроенный офлайн-движок (56 685 слов)'}
                {hasVoiceModel ? ' · 🎤 офлайн' : ''}
              </div>
            </div>
          </div>

          <div className="gap-6">
            <button
              className="icon-btn"
              onClick={() => setMenuOpen((v) => !v)}
              title="Меню ИИ (Браузер)"
              aria-label="Три точки меню"
            >
              <MoreVertical size={19} />
            </button>
            <button className="icon-btn" onClick={onClose} aria-label="Закрыть ИИ">
              <X size={19} />
            </button>
          </div>

          {menuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 52,
                right: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: 6,
                zIndex: 40,
                minWidth: 210,
                boxShadow: '0 10px 28px rgba(0,0,0,0.6)',
              }}
            >
              <button
                className="list-row"
                style={{ marginBottom: 4, border: 'none', padding: '9px 10px' }}
                onClick={() => {
                  setBrowserOpen((v) => !v);
                  setMenuOpen(false);
                }}
              >
                <Globe size={16} color="var(--accent)" />
                <span className="small bold">{browserOpen ? 'Скрыть браузер ИИ' : 'Браузер ИИ (управление)'}</span>
              </button>
              <button
                className="list-row"
                style={{ marginBottom: 0, border: 'none', padding: '9px 10px' }}
                onClick={() => {
                  setMessages([messages[0]]);
                  setMenuOpen(false);
                }}
              >
                <span className="small muted">Очистить диалог</span>
              </button>
            </div>
          )}
        </div>

        {/* Built-in AI Browser Panel */}
        {browserOpen && (
          <div style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)', padding: 10 }}>
            <div className="row-between mb-8">
              <div className="gap-6">
                <Globe size={15} color="var(--accent)" />
                <span className="small bold">Браузер ИИ</span>
              </div>
              <button className="tiny muted" onClick={() => setBrowserOpen(false)}>Скрыть</button>
            </div>
            <form
              className="gap-6"
              onSubmit={(e) => {
                e.preventDefault();
                handleBrowserSearch(browserQuery);
              }}
            >
              <input
                className="input"
                style={{ padding: '7px 10px', fontSize: 12.5 }}
                value={browserQuery}
                onChange={(e) => setBrowserQuery(e.target.value)}
                placeholder="Поиск идей: ТВ, ноутбуки, дроны..."
              />
              <button type="submit" className="btn-accent" style={{ padding: '7px 12px' }}>
                Найти
              </button>
            </form>
            <div className="chip-row mt-8" style={{ marginBottom: 6 }}>
              {['ТВ OLED', 'Ноутбуки RTX', 'Планшеты', 'Игровые ПК'].map((q) => (
                <button key={q} className="chip" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => handleBrowserSearch(q)}>
                  {q}
                </button>
              ))}
            </div>
            <div className="tiny muted mb-8">{browserEntry.summary}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 150, overflowY: 'auto' }}>
              {(browserEntry.suggestions || []).map((s, idx) => (
                <div key={idx} className="row-between" style={{ background: 'var(--surface)', padding: '7px 9px', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div>
                    <div className="small bold">{s.title}</div>
                    <div className="tiny muted">{s.specs} · ~{s.price.toLocaleString('ru-RU')}</div>
                  </div>
                  <button
                    className="btn-green"
                    style={{ padding: '5px 9px', fontSize: 11 }}
                    onClick={() => {
                      const prod: ProductDef = {
                        id: `web_${Date.now()}_${idx}`,
                        name: s.title,
                        brand: s.brand,
                        categoryId: s.categoryId,
                        kind: s.kind,
                        basePrice: s.price,
                        color: s.color,
                        specs: s.specs,
                        isCustom: true,
                      };
                      prod.customSvg = generateProductSvg(prod);
                      onAddProduct(prod);
                      onToast(`Добавлен из браузера: ${s.title}`);
                    }}
                  >
                    <Plus size={12} /> В игру
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Task Prompt Selector */}
        <div style={{ padding: '8px 12px 0' }}>
          <div className="chip-row" style={{ marginBottom: 4 }}>
            {AI_TASK_PROMPTS.map((t) => (
              <button
                key={t.id}
                className={`chip ${selectedTask === t.id ? 'active' : ''}`}
                style={{ padding: '5px 10px', fontSize: 11.5 }}
                onClick={() => {
                  setSelectedTask(t.id);
                  if (!input) setInput(t.exampleUser);
                }}
              >
                {t.short}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="modal-body" style={{ paddingTop: 6 }}>
          <div className="chat-messages">
            {messages.map((m) => (
              <div key={m.id} className={`msg-bubble ${m.sender === 'user' ? 'me' : 'npc'}`}>
                {m.photoPreview && (
                  <img
                    src={m.photoPreview}
                    alt="photo"
                    style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 10, display: 'block', marginBottom: 6 }}
                  />
                )}
                {m.svgPreview && (
                  <div
                    style={{ width: 110, height: 110, borderRadius: 12, overflow: 'hidden', background: '#f5f7fa', marginBottom: 6 }}
                    dangerouslySetInnerHTML={{ __html: m.svgPreview }}
                  />
                )}
                <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
              </div>
            ))}
            {busy && <div className="msg-bubble system">ИИ думает…</div>}
          </div>
        </div>

        {/* Attached Photo Preview */}
        {pendingPhoto && (
          <div style={{ padding: '6px 12px', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={pendingPhoto.dataUrl} alt="attached" style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover' }} />
            <div className="tiny" style={{ flex: 1 }}>
              Фото готово ({pendingPhoto.fileName}) · цвет {pendingPhoto.dominantColor}
            </div>
            <button className="tiny muted" onClick={() => setPendingPhoto(null)}>Убрать</button>
          </div>
        )}

        {/* Composer */}
        <form
          className="chat-composer"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <input ref={fileRef} type="file" accept="image/*,video/*" multiple hidden onChange={handlePhotoPick} />
          <button type="button" className="icon-btn" onClick={() => fileRef.current?.click()} title={`Отправить фото/видео (до ${MAX_MEDIA})`}>
            <Paperclip size={18} />
          </button>
          <button
            type="button"
            className="icon-btn"
            style={{ color: listening ? 'var(--red)' : 'var(--text)' }}
            onClick={toggleVoice}
            title="Голосовой ввод"
          >
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          <input
            className="input"
            style={{ flex: 1, padding: '8px 10px' }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={listening ? 'Слушаю...' : 'Спроси или дай промпт ИИ...'}
          />
          <button type="submit" className="btn-accent" style={{ padding: '9px 12px' }} disabled={busy}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};
