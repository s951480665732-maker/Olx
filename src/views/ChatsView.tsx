import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Mic, MicOff, Paperclip, Repeat, Send, X } from 'lucide-react';
import { ChatMediaGrid } from '../components/ChatMediaGrid';
import { MAX_MEDIA, PreparedMedia, prepareMedia, storeMedia, useBlobUrl } from '../engine/media';
import { ProductImage } from '../components/ProductImage';
import { formatMoney } from '../engine/gameState';
import { startVoiceCapture } from '../engine/voice';
import { ChatMedia, ChatThread, InventoryItem, ProductDef } from '../types';

interface Props {
  chats: ChatThread[];
  allProducts: ProductDef[];
  inventory: InventoryItem[];
  currency: string;
  quickReplies: boolean;
  onOpenChat: (chatId: string) => void;
  initialChatId: string | null;
  onThreadChange: (open: boolean) => void;
  onSendMessage: (chatId: string, text: string, media?: ChatMedia[]) => void;
  onCompleteDeal: (chatId: string) => void;
  onProposeSwap: (chatId: string, itemUid: string) => void;
  onToast: (msg: string) => void;
}

const BADGE_COLORS = ['#ffd166', '#9bc2ff', '#7ce2a5', '#f5f7fa', '#ff9ec2', '#ffb84d'];

const PendingThumb: React.FC<{ item: PreparedMedia; onRemove: () => void }> = ({ item, onRemove }) => {
  const url = useBlobUrl(item.thumb || item.full);
  return (
    <div className="media-cell pending">
      {url && item.type === 'image' && <img src={url} alt="" />}
      {url && item.type === 'video' && <video src={`${url}#t=0.1`} preload="metadata" muted playsInline />}
      <button type="button" className="media-remove" onClick={onRemove} aria-label="Убрать"><X size={12} /></button>
    </div>
  );
};

export const ChatsView: React.FC<Props> = ({
  chats,
  allProducts,
  inventory,
  currency,
  quickReplies,
  onOpenChat,
  initialChatId,
  onThreadChange,
  onSendMessage,
  onCompleteDeal,
  onProposeSwap,
  onToast,
}) => {
  const [filter, setFilter] = useState<'buying' | 'selling'>('buying');
  const [activeId, setActiveId] = useState<string | null>(initialChatId);
  const [pending, setPending] = useState<PreparedMedia[]>([]);
  const [busy, setBusy] = useState('');
  const [text, setText] = useState('');
  const [swapPicker, setSwapPicker] = useState(false);
  const [listening, setListening] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const productMap = useMemo(() => {
    const m = new Map<string, ProductDef>();
    allProducts.forEach((p) => m.set(p.id, p));
    return m;
  }, [allProducts]);

  const filtered = chats.filter((ch) => (filter === 'buying' ? ch.kind === 'buying' : ch.kind !== 'buying'));
  const activeChat = chats.find((c) => c.id === activeId) || null;

  const threadOpen = Boolean(activeChat);
  useEffect(() => {
    onThreadChange(threadOpen);
    return () => onThreadChange(false);
  }, [threadOpen]);

  useEffect(() => {
    setPending([]);
    if (initialChatId) onOpenChat(initialChatId);
  }, []);

  const messagesRef = useRef<HTMLDivElement>(null);
  const messageCount = activeChat?.messages.length;
  useEffect(() => {
    const box = messagesRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [activeId, messageCount]);

  const openThread = (id: string) => {
    setPending([]);
    setActiveId(id);
    onOpenChat(id);
  };

  const addFiles = async (list: FileList | null) => {
    const files = Array.from(list || []);
    if (!files.length) return;
    const room = MAX_MEDIA - pending.length;
    if (files.length > room) onToast(`За один раз можно максимум ${MAX_MEDIA} файлов`);
    const chosen = files.slice(0, room);
    let failed = '';
    for (let i = 0; i < chosen.length; i++) {
      setBusy(`Готовлю ${i + 1} из ${chosen.length}...`);
      try {
        const item = await prepareMedia(chosen[i]);
        setPending((prev) => [...prev, item].slice(0, MAX_MEDIA));
      } catch (err) {
        failed = (err as Error).message;
      }
    }
    setBusy('');
    if (failed) onToast(failed);
  };

  const submit = async (chatId: string) => {
    if (busy) return;
    const message = text.trim();
    if (!pending.length) {
      if (!message) return;
      onSendMessage(chatId, message);
      setText('');
      return;
    }
    setBusy('Отправляю...');
    try {
      const media: ChatMedia[] = [];
      for (const item of pending) media.push(await storeMedia(item));
      const photos = media.filter((m) => m.type === 'image').length;
      const videos = media.length - photos;
      const label = [photos && `фото: ${photos}`, videos && `видео: ${videos}`].filter(Boolean).join(', ');
      onSendMessage(chatId, message || `Отправил ${label}`, media);
      setPending([]);
      setText('');
    } catch {
      onToast('Не хватило места на телефоне, файлы не отправлены');
    }
    setBusy('');
  };

  if (activeChat) {
    const prod = productMap.get(activeChat.productId) || allProducts[0];
    const closed = activeChat.status === 'закрыт' || activeChat.status === 'сделка закрыта' || activeChat.status === 'обмен';
    const quick = activeChat.kind === 'buying'
      ? ['Привет, актуально?', 'Какие дефекты?', `Заберу за ${Math.round(activeChat.agreedPrice * 0.9 / 50) * 50}`, 'Беру, где встретимся?', 'Интересует обмен?']
      : ['Да, в наличии!', 'Без торга, край цены', 'Приезжай на проверку', 'Готов на обмен'];

    const toggleVoice = () => {
      if (listening) {
        stopRef.current?.();
        setListening(false);
        return;
      }
      setListening(true);
      stopRef.current = startVoiceCapture(
        (res) => { setText((p) => (p ? `${p} ${res}` : res)); setListening(false); },
        (err) => { onToast(err); setListening(false); },
        () => setListening(false)
      );
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div className="row-between" style={{ paddingBottom: 10, borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
          <div className="gap-8">
            <button className="icon-btn" onClick={() => setActiveId(null)}>
              <ArrowLeft size={19} />
            </button>
            <ProductImage product={prod} size="sm" />
            <div>
              <div className="bold">{activeChat.npcName} <span className="tiny muted">{activeChat.trait}</span></div>
              <div className="tiny muted">{activeChat.productName} · {formatMoney(activeChat.agreedPrice, currency)}</div>
            </div>
          </div>
          <span className={`tag ${activeChat.status === 'ты на встрече' ? 'accent' : activeChat.status === 'закрыт' ? '' : 'green'}`}>
            {activeChat.status}
          </span>
        </div>

        <div ref={messagesRef} className="chat-messages" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {activeChat.messages.map((m) => (
            <div key={m.id} className={`msg-bubble ${m.sender}`}>
              {m.media && <ChatMediaGrid items={m.media} />}
              {m.imageDataUrl && (
                <img src={m.imageDataUrl} alt="photo" style={{ width: 120, borderRadius: 10, display: 'block', marginBottom: 4 }} />
              )}
              <div>{m.text}</div>
              <div className="tiny" style={{ opacity: 0.6, marginTop: 3, textAlign: 'right' }}>{m.time}</div>
            </div>
          ))}
        </div>

        {!closed && (
          <>
            <div className="gap-6 mb-8">
              <button className="btn-green" style={{ flex: 1, padding: '8px 10px' }} onClick={() => onCompleteDeal(activeChat.id)}>
                <CheckCircle2 size={15} />
                {activeChat.kind === 'buying' ? `Купить за ${formatMoney(activeChat.agreedPrice, currency)}` : `Продать за ${formatMoney(activeChat.agreedPrice, currency)}`}
              </button>
              {inventory.length > 0 && (
                <button className="btn-surface" style={{ padding: '8px 10px' }} onClick={() => setSwapPicker((v) => !v)}>
                  <Repeat size={15} /> Обмен
                </button>
              )}
            </div>

            {swapPicker && (
              <div className="card" style={{ background: 'var(--surface-2)', marginBottom: 8 }}>
                <div className="tiny muted mb-8">Выбери товар со склада для обмена:</div>
                {inventory.map((inv) => {
                  const ip = productMap.get(inv.productId);
                  if (!ip) return null;
                  return (
                    <button
                      key={inv.uid}
                      className="list-row"
                      style={{ marginBottom: 6, padding: 8 }}
                      onClick={() => {
                        onProposeSwap(activeChat.id, inv.uid);
                        setSwapPicker(false);
                      }}
                    >
                      <ProductImage product={ip} size="sm" />
                      <div style={{ flex: 1 }}>
                        <div className="small bold">{ip.name}</div>
                        <div className="tiny muted">≈ {formatMoney(inv.marketValue, currency)}</div>
                      </div>
                      <span className="tag accent">Предложить</span>
                    </button>
                  );
                })}
              </div>
            )}

            {quickReplies && (
              <div className="chip-row" style={{ marginBottom: 6 }}>
                {quick.map((q) => (
                  <button key={q} className="chip" style={{ padding: '5px 10px', fontSize: 11.5 }} onClick={() => onSendMessage(activeChat.id, q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}

            {(pending.length > 0 || busy) && (
              <div style={{ marginBottom: 6 }}>
                <div className="tiny muted mb-8">{busy || `Выбрано ${pending.length} из ${MAX_MEDIA}`}</div>
                <div className="media-tray">
                  {pending.map((item) => (
                    <PendingThumb key={item.key} item={item} onRemove={() => setPending((prev) => prev.filter((x) => x.key !== item.key))} />
                  ))}
                </div>
              </div>
            )}

            <form
              className="chat-composer"
              style={{ margin: '0 -12px -12px' }}
              onSubmit={(e) => {
                e.preventDefault();
                submit(activeChat.id);
              }}
            >
              <input
                ref={fileRef}
                type="file"
                accept="image/*,video/*"
                multiple
                hidden
                onChange={(e) => {
                  const input = e.target;
                  addFiles(input.files).finally(() => { input.value = ''; });
                }}
              />
              <button type="button" className="icon-btn" onClick={() => fileRef.current?.click()} title="Прикрепить фото и видео" disabled={Boolean(busy)}>
                <Paperclip size={18} />
              </button>
              <button type="button" className="icon-btn" style={{ color: listening ? 'var(--red)' : undefined }} onClick={toggleVoice} title="Голосовой ввод">
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <input
                className="input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={listening ? 'Слушаю...' : 'Напиши сообщение...'}
              />
              <button type="submit" className="btn-accent" style={{ padding: '9px 12px' }} disabled={Boolean(busy)} aria-label="Отправить">
                <Send size={16} />
              </button>
            </form>
          </>
        )}
      </div>
    );
  }

  return (
    <div>
      <h2 className="page-title">Чат</h2>
      <div className="segment-row">
        <button className={`segment ${filter === 'buying' ? 'active' : ''}`} onClick={() => setFilter('buying')}>Покупаю</button>
        <button className={`segment ${filter === 'selling' ? 'active' : ''}`} onClick={() => setFilter('selling')}>Продаю</button>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>Сообщений пока нет</h3>
          <p className="small">Напиши продавцу на Главной или выставь товар на продажу.</p>
        </div>
      ) : (
        filtered.map((c, idx) => {
          const prod = productMap.get(c.productId) || allProducts[0];
          const lastMsg = c.messages[c.messages.length - 1];
          const badgeColor = BADGE_COLORS[idx % BADGE_COLORS.length];
          return (
            <button key={c.id} className="list-row" onClick={() => openThread(c.id)}>
              <ProductImage
                product={prod}
                badgeLetter={c.npcName.charAt(0).toUpperCase()}
                badgeColor={badgeColor}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row-between">
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, minWidth: 0 }}>
                    <span className="bold" style={{ fontSize: 15 }}>{c.npcName}</span>
                    <span className="tiny muted">{c.trait}</span>
                  </div>
                  <span className="tiny muted">{c.lastTime}</span>
                </div>
                <div className="small" style={{ color: 'var(--text)', marginTop: 2 }}>{c.productName}</div>
                <div className="tiny muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }}>
                  {lastMsg?.text || ''}
                </div>
                <div className="row-between mt-8">
                  <div className="gap-6">
                    <span className={`tag ${c.status === 'новое' || c.status === 'ты на встрече' ? 'accent' : ''}`}>
                      {c.status}
                    </span>
                    {c.status === 'обмен' ? (
                      <span className="small bold">обмен <span style={{ color: 'var(--accent)' }}>продано</span></span>
                    ) : (
                      <span className="price-mono small">{formatMoney(c.agreedPrice, currency)}</span>
                    )}
                  </div>
                  {c.unread > 0 && <span className="unread-dot">{c.unread}</span>}
                </div>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
};
