import React, { useState } from 'react';
import { Download, Lightbulb, Mic, Plus, Sparkles, Trash2 } from 'lucide-react';
import { BUILTIN_NLP_STATS, LOCAL_AI_MODELS } from '../engine/localAi';
import { VOICE_MODELS } from '../engine/voice';
import { AccentId, ApiAiConfig, ChatTempo, GameSettings, GameState, ThemeId, UserIdea } from '../types';

interface Props {
  state: GameState;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onUpdateApiAi: (patch: Partial<ApiAiConfig>) => void;
  onRedeemPromo: (code: string) => void;
  onSaveName: (name: string) => void;
  onSelectLocalModel: (id: string) => void;
  onDownloadLocalModel: (id: string) => void;
  onSelectVoiceModel: (id: string) => void;
  onDownloadVoiceModel: (id: string) => void;
  onAddIdea: (text: string, kind: UserIdea['kind']) => void;
  onProcessIdeaWithAi: (idea: UserIdea) => void;
  onDeleteIdea: (id: string) => void;
  onOpenAi: () => void;
  onOpenMods: () => void;
  onExportSave: () => void;
  onImportSave: (raw: string) => void;
  onResetGame: () => void;
  onToast: (msg: string) => void;
}

const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'frike', label: 'Frike' },
  { id: 'black', label: 'Чёрная' },
  { id: 'graphite', label: 'Графит' },
  { id: 'night', label: 'Ночь' },
  { id: 'cocoa', label: 'Какао' },
  { id: 'forest', label: 'Лес' },
];

const ACCENTS: { id: AccentId; hex: string }[] = [
  { id: 'white', hex: '#f2f4f8' },
  { id: 'lime', hex: '#b8ef53' },
  { id: 'blue', hex: '#a6cbff' },
  { id: 'pink', hex: '#ff9ec2' },
  { id: 'orange', hex: '#ffb84d' },
];

export const SettingsView: React.FC<Props> = ({
  state,
  onUpdateSettings,
  onUpdateApiAi,
  onRedeemPromo,
  onSaveName,
  onSelectLocalModel,
  onDownloadLocalModel,
  onSelectVoiceModel,
  onDownloadVoiceModel,
  onAddIdea,
  onProcessIdeaWithAi,
  onDeleteIdea,
  onOpenAi,
  onOpenMods,
  onExportSave,
  onImportSave,
  onResetGame,
  onToast,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [nameInput, setNameInput] = useState(state.playerName);
  const [ideaText, setIdeaText] = useState('');
  const [ideaKind, setIdeaKind] = useState<UserIdea['kind']>('product');

  const selectedAi = LOCAL_AI_MODELS.find((m) => m.id === state.selectedLocalModelId) || LOCAL_AI_MODELS[0];
  const aiDownloaded = state.downloadedLocalModelIds.includes(selectedAi.id);
  const selectedVoice = VOICE_MODELS.find((v) => v.id === state.selectedVoiceModelId) || VOICE_MODELS[0];
  const voiceDownloaded = state.downloadedVoiceModelIds.includes(selectedVoice.id);

  return (
    <div>
      {/* Local AI card matching screenshot 6 */}
      <div className="card">
        <div className="card-title">Нейросеть в игре</div>
        <p className="card-sub">
          Работает без интернета, ключей и лимитов. Знает {BUILTIN_NLP_STATS.words.toLocaleString('ru-RU')} слов, понимает ошибки, сокращения и {BUILTIN_NLP_STATS.intents} тем.
        </p>
        <div className="small muted mb-8">Умная скачиваемая модель (GGUF / ONNX):</div>
        <select
          className="input mb-8"
          value={state.selectedLocalModelId}
          onChange={(e) => onSelectLocalModel(e.target.value)}
        >
          {LOCAL_AI_MODELS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} — {m.sizeMB} МБ ({m.quality})
            </option>
          ))}
        </select>
        <p className="tiny muted mb-8">{selectedAi.description} · ОЗУ ~{selectedAi.ramNeedGB} ГБ</p>
        <div className="gap-8">
          <button
            className={aiDownloaded ? 'btn-green' : 'btn-accent'}
            style={{ flex: 1 }}
            onClick={() => onDownloadLocalModel(selectedAi.id)}
          >
            <Download size={15} />
            {aiDownloaded ? `Скачано (${selectedAi.sizeMB} МБ)` : `Скачать (${selectedAi.sizeMB} МБ)`}
          </button>
          <button className="btn-surface" onClick={onOpenAi}>
            <Sparkles size={15} /> Тест
          </button>
        </div>
      </div>

      {/* Offline Voice STT */}
      <div className="card">
        <div className="card-title gap-8"><Mic size={17} color="var(--green)" /> Распознаватель голоса</div>
        <p className="card-sub">
          Говори вместо того чтобы писать! (Секрет микрофона: <strong>VOICE + PRO</strong>).
        </p>
        <select
          className="input mb-8"
          value={state.selectedVoiceModelId}
          onChange={(e) => onSelectVoiceModel(e.target.value)}
        >
          {VOICE_MODELS.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name} — {v.sizeMB} МБ ({v.language})
            </option>
          ))}
        </select>
        <button
          className={voiceDownloaded ? 'btn-green' : 'btn-surface'}
          style={{ width: '100%' }}
          onClick={() => onDownloadVoiceModel(selectedVoice.id)}
        >
          <Download size={15} />
          {voiceDownloaded ? `Установлен (${selectedVoice.sizeMB} МБ)` : `Скачать голос (${selectedVoice.sizeMB} МБ)`}
        </button>
      </div>

      {/* Live API keys matching screenshot 6 */}
      <div className="card">
        <div className="card-title">Живые диалоги (API ключ)</div>
        <p className="card-sub">
          Не обязательно. Если вставить свой ключ, ответы придумывает большая нейросеть: Gemini, DeepSeek, ChatGPT, Claude или OpenRouter. Ключ хранится только на этом устройстве.
        </p>
        <select
          className="input mb-8"
          value={state.apiAi.provider}
          onChange={(e) => onUpdateApiAi({ provider: e.target.value as ApiAiConfig['provider'] })}
        >
          <option value="gemini">Gemini</option>
          <option value="deepseek">DeepSeek</option>
          <option value="openai">ChatGPT (OpenAI)</option>
          <option value="claude">Claude</option>
          <option value="openrouter">OpenRouter</option>
        </select>
        <input
          className="input mb-8"
          type="password"
          value={state.apiAi.apiKey}
          onChange={(e) => onUpdateApiAi({ apiKey: e.target.value })}
          placeholder="Ключ API"
        />
        <button
          className="btn-accent"
          style={{ width: '100%' }}
          onClick={() => {
            if (!state.apiAi.apiKey.trim()) {
              onUpdateApiAi({ enabled: false });
              onToast('API ключ пуст — используется локальный ИИ');
              return;
            }
            onUpdateApiAi({ enabled: true });
            onToast(`Подключён ${state.apiAi.provider}!`);
          }}
        >
          {state.apiAi.enabled ? 'Включено ✓ (обновить)' : 'Проверить и включить'}
        </button>
      </div>

      {/* User Ideas Queue for AI */}
      <div className="card">
        <div className="card-title gap-8"><Lightbulb size={17} color="var(--yellow)" /> Идеи для ИИ (какие товары добавить)</div>
        <p className="card-sub">Накидывай идеи товаров, категорий или модов — ИИ сразу сгенерирует их кодом с SVG-фото!</p>
        <div className="gap-6 mb-8">
          <select
            className="input"
            style={{ width: 130 }}
            value={ideaKind}
            onChange={(e) => setIdeaKind(e.target.value as UserIdea['kind'])}
          >
            <option value="product">Товар</option>
            <option value="category">Категория</option>
            <option value="mod">Мод</option>
          </select>
          <input
            className="input"
            style={{ flex: 1 }}
            value={ideaText}
            onChange={(e) => setIdeaText(e.target.value)}
            placeholder="Например: GoPro Hero 13 Black..."
          />
          <button
            className="btn-accent"
            onClick={() => {
              if (!ideaText.trim()) return;
              onAddIdea(ideaText.trim(), ideaKind);
              setIdeaText('');
            }}
          >
            <Plus size={16} />
          </button>
        </div>

        {state.ideas.map((idea) => (
          <div key={idea.id} className="row-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="small" style={{ textDecoration: idea.done ? 'line-through' : 'none', opacity: idea.done ? 0.55 : 1 }}>
                <span className="tag" style={{ marginRight: 6 }}>{idea.kind}</span>
                {idea.text}
              </div>
            </div>
            <div className="gap-6">
              {!idea.done && (
                <button className="btn-green" style={{ padding: '5px 8px', fontSize: 11 }} onClick={() => onProcessIdeaWithAi(idea)}>
                  ИИ!
                </button>
              )}
              <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => onDeleteIdea(idea.id)}>
                <Trash2 size={14} color="var(--text-muted)" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Toggles matching screenshot 6 & 7 */}
      <div className="card">
        {[
          { key: 'quickReplies' as const, title: 'Готовые фразы', sub: 'кнопки с ответами под чатом' },
          { key: 'topNotifications' as const, title: 'Сообщения сверху', sub: 'видно, кто пишет, на любом экране' },
          { key: 'sounds' as const, title: 'Звуки', sub: 'эффекты сделок и сообщений' },
          { key: 'music' as const, title: 'Музыка', sub: 'спокойная, на фоне' },
          { key: 'vibration' as const, title: 'Вибрация', sub: 'тактильный отклик' },
          { key: 'confirmBeforeSell' as const, title: 'Спрашивать перед продажей', sub: '«Точно продать?»' },
        ].map((t) => (
          <div key={t.key} className="toggle-row">
            <div>
              <div className="bold small">{t.title}</div>
              <div className="tiny muted">{t.sub}</div>
            </div>
            <button
              className={`switch ${state.settings[t.key] ? 'on' : ''}`}
              onClick={() => onUpdateSettings({ [t.key]: !state.settings[t.key] })}
            />
          </div>
        ))}

        <div className="mt-12">
          <div className="small bold mb-8">Тема</div>
          <div className="chip-row">
            {THEMES.map((th) => (
              <button
                key={th.id}
                className={`chip ${state.settings.theme === th.id ? 'active' : ''}`}
                onClick={() => {
                  onUpdateSettings({ theme: th.id });
                  if (th.id === 'night') onToast('Тёмная ночь любит тихие сделки… (NIGHT + FLIP)');
                }}
              >
                {th.label}
              </button>
            ))}
          </div>
        </div>

        <div className="row-between mt-8">
          <span className="small bold">Цвет кнопок</span>
          <div className="swatch-row">
            {ACCENTS.map((ac) => (
              <button
                key={ac.id}
                className={`swatch ${state.settings.accent === ac.id ? 'active' : ''}`}
                style={{ background: ac.hex }}
                onClick={() => onUpdateSettings({ accent: ac.id })}
                aria-label={ac.id}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Chat Tempo matching screenshot 7 */}
      <div className="card">
        <div className="card-title">Темп скупки и чатов</div>
        <p className="card-sub">Как быстро люди пишут в скупке и переписке.</p>
        <div className="gap-6">
          {(
            [
              { id: 'calm', label: 'спокойно' },
              { id: 'normal', label: 'обычно' },
              { id: 'fast', label: 'быстро' },
            ] as { id: ChatTempo; label: string }[]
          ).map((tm) => (
            <button
              key={tm.id}
              className={state.settings.chatTempo === tm.id ? 'btn-accent' : 'btn-surface'}
              style={{ flex: 1 }}
              onClick={() => onUpdateSettings({ chatTempo: tm.id })}
            >
              {tm.label}
            </button>
          ))}
        </div>
      </div>

      {/* Promo code matching screenshot 9 */}
      <div className="card">
        <div className="card-title">Промокод</div>
        <form
          className="gap-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (!promoInput.trim()) return;
            onRedeemPromo(promoInput.trim());
            setPromoInput('');
          }}
        >
          <input
            className="input"
            value={promoInput}
            onChange={(e) => setPromoInput(e.target.value)}
            placeholder="Введи код"
          />
          <button type="submit" className="btn-accent">Ввести</button>
        </form>
        <div className="tiny muted mt-8">Найдено кодов: {state.redeemedPromoHashes.length} из 14</div>
      </div>

      {/* Name matching screenshot 9 */}
      <div className="card">
        <div className="card-title">Имя</div>
        <form
          className="gap-8"
          onSubmit={(e) => {
            e.preventDefault();
            onSaveName(nameInput.trim() || 'Перекуп');
          }}
        >
          <input className="input" value={nameInput} onChange={(e) => setNameInput(e.target.value)} />
          <button type="submit" className="btn-accent">Сохранить</button>
        </form>
      </div>

      {/* Save export/import/reset matching screenshot 9 */}
      <div className="card">
        <div className="card-title">Сохранение</div>
        <p className="card-sub">Игра сохраняется сама. Кодом можно перенести прогресс на другое устройство.</p>
        <div className="gap-8 mb-8">
          <button className="btn-surface" style={{ flex: 1 }} onClick={onExportSave}>Скопировать</button>
          <button
            className="btn-surface"
            style={{ flex: 1 }}
            onClick={() => {
              const raw = window.prompt('Вставь код сохранения:');
              if (raw) onImportSave(raw);
            }}
          >
            Вставить
          </button>
        </div>
        <div className="gap-8">
          <button className="btn-surface" style={{ flex: 1 }} onClick={onOpenMods}>Моды и логи</button>
          <button className="btn-danger" style={{ flex: 1 }} onClick={onResetGame}>Начать заново</button>
        </div>
      </div>

      <p className="tiny muted" style={{ textAlign: 'center', margin: '12px 0 8px' }}>
        Оликс Перекуп v{state.version}. Названия моделей принадлежат их брендам, цены игровые.
        <br />
        <span style={{ opacity: 0.45 }}>egg: SECRET + OLX + 99</span>
      </p>
    </div>
  );
};
