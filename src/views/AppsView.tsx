import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { ModManager } from '../components/ModManager';
import { ProductImage } from '../components/ProductImage';
import { APPS_LIST } from '../data/apps';
import { formatMoney } from '../engine/gameState';
import { GameState, InstalledMod, ModLogEntry, ProductDef } from '../types';

export interface CustomModApp {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  color: string;
  html: string;
}

interface Props {
  state: GameState;
  allProducts: ProductDef[];
  mods: InstalledMod[];
  modLogs: ModLogEntry[];
  customModApps: CustomModApp[];
  activeAppId: string | null;
  onSelectApp: (id: string | null) => void;
  onMutate: (fn: (s: GameState) => GameState) => void;
  onClaimGift: () => void;
  onOpenParcel: (cost: number) => void;
  onCasinoSpin: (bet: number) => { win: number; symbols: string };
  onRepairAll: () => void;
  onPawnItem: (uid: string) => void;
  onBuyBlackMarket: (productId: string, price: number) => void;
  onClaimQuest: (questId: string) => void;
  onAddMod: (mod: InstalledMod) => void;
  onToggleMod: (id: string) => void;
  onDeleteMod: (id: string) => void;
  onRunMods: () => void;
  onToggleSafeMode: (safe: boolean) => void;
  onRefreshLogs: () => void;
  onToast: (msg: string) => void;
}

export const AppsView: React.FC<Props> = ({
  state,
  allProducts,
  mods,
  modLogs,
  customModApps,
  activeAppId,
  onSelectApp,
  onMutate,
  onClaimGift,
  onOpenParcel,
  onCasinoSpin,
  onRepairAll,
  onPawnItem,
  onBuyBlackMarket,
  onClaimQuest,
  onAddMod,
  onToggleMod,
  onDeleteMod,
  onRunMods,
  onToggleSafeMode,
  onRefreshLogs,
  onToast,
}) => {
  const [casinoResult, setCasinoResult] = useState<{ win: number; symbols: string } | null>(null);
  const [bet, setBet] = useState(500);

  const cur = state.settings.currency;
  const doneQuests = state.quests.filter((q) => q.progress >= q.goal).length;
  const allTiles = [
    ...APPS_LIST.map((a) => {
      if (a.id === 'quests') return { ...a, subtitle: `готово ${doneQuests} из ${state.quests.length}` };
      if (a.id === 'album') return { ...a, subtitle: `${state.collectedProductIds.length} из ${allProducts.length}` };
      if (a.id === 'mods') return { ...a, subtitle: `установлено: ${mods.length}` };
      return a;
    }),
    ...customModApps.map((m) => ({ ...m, minLevel: undefined })),
  ];

  const activeTile = allTiles.find((a) => a.id === activeAppId);
  const activeCustomModApp = customModApps.find((m) => m.id === activeAppId);

  const renderAppBody = () => {
    if (!activeAppId) return null;

    if (activeCustomModApp) {
      return <div dangerouslySetInnerHTML={{ __html: activeCustomModApp.html }} />;
    }

    switch (activeAppId) {
      case 'mods':
        return (
          <ModManager
            mods={mods}
            logs={modLogs}
            safeMode={state.safeMode}
            onAddMod={onAddMod}
            onToggleMod={onToggleMod}
            onDeleteMod={onDeleteMod}
            onRunMods={onRunMods}
            onToggleSafeMode={onToggleSafeMode}
            onRefreshLogs={onRefreshLogs}
            onToast={onToast}
          />
        );

      case 'gift': {
        const claimed = state.dailyGiftClaimedDay === state.day;
        return (
          <div className="card">
            <div className="card-title">Подарок дня #{state.day}</div>
            <p className="card-sub">Заходи каждый день и забирай кэш + опыт для перекупа!</p>
            <button className="btn-green" style={{ width: '100%' }} disabled={claimed} onClick={onClaimGift}>
              {claimed ? 'Уже получено сегодня' : `Забрать ${formatMoney(600 + state.day * 150, cur)}`}
            </button>
          </div>
        );
      }

      case 'parcels':
        return (
          <div>
            <p className="card-sub">Что внутри — никто не знает! Может выпасть аксессуар, телефон или даже дорогой ноутбук.</p>
            {[
              { name: 'Маленькая посылка', cost: 1200, desc: 'Аксессуары / телефоны' },
              { name: 'Средняя коробка', cost: 3500, desc: 'Смартфоны / консоли / планшеты' },
              { name: 'Жирный паллет', cost: 9000, desc: 'Ноутбуки / ТВ / флагманы' },
            ].map((b) => (
              <div key={b.cost} className="card row-between">
                <div>
                  <div className="bold">{b.name}</div>
                  <div className="tiny muted">{b.desc}</div>
                </div>
                <button className="btn-accent" onClick={() => onOpenParcel(b.cost)}>
                  {formatMoney(b.cost, cur)}
                </button>
              </div>
            ))}
          </div>
        );

      case 'skills':
        return (
          <div>
            {[
              { key: 'bargaining' as const, name: 'Торг', desc: 'Продавцы чаще скидывают цену' },
              { key: 'repair' as const, name: 'Ремонт', desc: 'Дешевле чинить дефекты' },
              { key: 'marketing' as const, name: 'Маркетинг', desc: 'Быстрее приходят покупатели' },
              { key: 'aiMastery' as const, name: 'Мастер ИИ', desc: 'Больше XP за генерации' },
            ].map((sk) => {
              const lvl = state.skills[sk.key];
              const cost = lvl * 1200;
              return (
                <div key={sk.key} className="card row-between">
                  <div>
                    <div className="bold">{sk.name} · ур. {lvl}</div>
                    <div className="tiny muted">{sk.desc}</div>
                  </div>
                  <button
                    className="btn-accent"
                    disabled={state.balance < cost}
                    onClick={() => {
                      onMutate((s) => ({
                        ...s,
                        balance: s.balance - cost,
                        skills: { ...s.skills, [sk.key]: s.skills[sk.key] + 1 },
                      }));
                      onToast(`Навык «${sk.name}» повышен!`);
                    }}
                  >
                    {formatMoney(cost, cur)}
                  </button>
                </div>
              );
            })}
          </div>
        );

      case 'blackmarket':
        return (
          <div>
            <p className="card-sub">Огромные скидки, но возможны дефекты. Тайник чёрного рынка: <strong>BLACK + MARKET + 7</strong>.</p>
            {allProducts.slice(0, 5).map((p, i) => {
              const discountPrice = Math.round((p.basePrice * (0.3 + i * 0.04)) / 50) * 50;
              return (
                <div key={p.id} className="card row-between">
                  <div className="gap-8">
                    <ProductImage product={p} size="sm" />
                    <div>
                      <div className="bold small">{p.name}</div>
                      <div className="tiny muted">рынок ≈ {formatMoney(p.basePrice, cur)}</div>
                    </div>
                  </div>
                  <button className="btn-danger" onClick={() => onBuyBlackMarket(p.id, discountPrice)}>
                    {formatMoney(discountPrice, cur)}
                  </button>
                </div>
              );
            })}
          </div>
        );

      case 'auction':
        return (
          <div>
            <p className="card-sub">Лоты дня с быстрым выкупом. Секрет короля торгов: <strong>AUCTION + KING</strong>.</p>
            {allProducts.filter((p) => ['tv', 'laptop', 'console'].includes(p.kind)).slice(0, 4).map((p) => {
              const bid = Math.round((p.basePrice * 0.78) / 50) * 50;
              return (
                <div key={p.id} className="card row-between">
                  <div className="gap-8">
                    <ProductImage product={p} size="sm" />
                    <div>
                      <div className="bold small">{p.name}</div>
                      <div className="tiny muted">ставка: {formatMoney(bid, cur)}</div>
                    </div>
                  </div>
                  <button className="btn-accent" onClick={() => onBuyBlackMarket(p.id, bid)}>
                    Выкупить
                  </button>
                </div>
              );
            })}
          </div>
        );

      case 'quests':
        return (
          <div>
            {state.quests.map((q) => {
              const done = q.progress >= q.goal;
              return (
                <div key={q.id} className="card">
                  <div className="row-between">
                    <span className="bold small">{q.title}</span>
                    <span className="tag green">+{formatMoney(q.reward, cur)}</span>
                  </div>
                  <div className="progress-bar mt-8">
                    <div className="progress-fill" style={{ width: `${Math.min(100, (q.progress / q.goal) * 100)}%` }} />
                  </div>
                  <div className="row-between mt-8">
                    <span className="tiny muted">{q.progress} / {q.goal}</span>
                    <button className="btn-green" disabled={!done || q.claimed} onClick={() => onClaimQuest(q.id)}>
                      {q.claimed ? 'Получено' : 'Забрать'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        );

      case 'casino':
        return (
          <div className="card" style={{ textAlign: 'center' }}>
            <div className="card-title">Рулетка Перекупа</div>
            <div style={{ fontSize: 38, margin: '12px 0' }}>{casinoResult?.symbols || '🎰 💎 📱'}</div>
            {casinoResult && (
              <div className="bold mb-8" style={{ color: casinoResult.win > 0 ? 'var(--green)' : 'var(--red)' }}>
                {casinoResult.win > 0 ? `Выигрыш: +${formatMoney(casinoResult.win, cur)}!` : 'Не повезло!'}
              </div>
            )}
            <div className="chip-row" style={{ justifyContent: 'center' }}>
              {[250, 500, 1000, 2500].map((v) => (
                <button key={v} className={`chip ${bet === v ? 'active' : ''}`} onClick={() => setBet(v)}>
                  {formatMoney(v, cur)}
                </button>
              ))}
            </div>
            <button
              className="btn-accent mt-8"
              style={{ width: '100%' }}
              onClick={() => setCasinoResult(onCasinoSpin(bet))}
            >
              Крутить за {formatMoney(bet, cur)}
            </button>
          </div>
        );

      case 'service':
        return (
          <div className="card">
            <div className="card-title">Сервис ремонта</div>
            <p className="card-sub">Исправляй дефекты техники со склада — после ремонта рыночная цена растёт!</p>
            <button className="btn-green" style={{ width: '100%' }} onClick={onRepairAll}>
              Починить всё со скидкой
            </button>
          </div>
        );

      case 'pawnshop':
        return (
          <div>
            <p className="card-sub">Быстрые деньги (70% цены). Записка оценщика: <strong>PAWN + SECRET</strong>.</p>
            {state.inventory.filter((i) => !i.isMyPhone).map((inv) => {
              const p = allProducts.find((x) => x.id === inv.productId);
              if (!p) return null;
              const offer = Math.round(inv.marketValue * 0.7);
              return (
                <div key={inv.uid} className="card row-between">
                  <div className="gap-8">
                    <ProductImage product={p} size="sm" />
                    <div>
                      <div className="bold small">{p.name}</div>
                      <div className="tiny muted">дадут {formatMoney(offer, cur)}</div>
                    </div>
                  </div>
                  <button className="btn-accent" onClick={() => onPawnItem(inv.uid)}>Сдать</button>
                </div>
              );
            })}
          </div>
        );

      case 'trends':
        return (
          <div>
            <p className="card-sub">Живой курс спроса по брендам. Подсказка аналитика: <strong>LAPTOP + PRO</strong>.</p>
            {Object.entries(state.brandTrends).map(([brand, mult]) => {
              const pct = Math.round((mult - 1) * 100);
              return (
                <div key={brand} className="card row-between">
                  <span className="bold">{brand}</span>
                  <span className={`tag ${pct >= 0 ? 'green' : 'red'}`}>{pct >= 0 ? '+' : ''}{pct}%</span>
                </div>
              );
            })}
          </div>
        );

      case 'album':
        return (
          <div>
            <p className="card-sub">Собрано моделей: {state.collectedProductIds.length} из {allProducts.length}. Код ретро-секции: <strong>RETRO + PS1</strong>.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {allProducts.slice(0, 18).map((p) => {
                const owned = state.collectedProductIds.includes(p.id);
                return (
                  <div key={p.id} className="card" style={{ padding: 6, marginBottom: 0, textAlign: 'center', opacity: owned ? 1 : 0.4 }}>
                    <ProductImage product={p} size="sm" />
                    <div className="tiny bold mt-8" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'room':
        return (
          <div>
            <p className="card-sub">Твоя комната перекупа. На стене наклейка: <strong>ROOM + VIBE</strong>.</p>
            {['Неоновая вывеска', 'Игровое кресло', 'Витрина для iPhone', '4K OLED ТВ на стену'].map((item) => {
              const owned = state.roomItems.includes(item);
              return (
                <div key={item} className="card row-between">
                  <span className="bold small">{item}</span>
                  <button
                    className={owned ? 'btn-surface' : 'btn-accent'}
                    disabled={owned || state.balance < 1800}
                    onClick={() => {
                      onMutate((s) => ({ ...s, balance: s.balance - 1800, roomItems: [...s.roomItems, item] }));
                      onToast(`Куплено в комнату: ${item}`);
                    }}
                  >
                    {owned ? 'Есть' : formatMoney(1800, cur)}
                  </button>
                </div>
              );
            })}
          </div>
        );

      case 'news':
        return (
          <div>
            <div className="card">
              <div className="card-title">Обновление 1.0</div>
              <p className="card-sub">Добавлены ТВ, планшеты, ноутбуки, ПК, локальная нейросеть, голосовой ввод, моды в .zip и встроенный браузер ИИ!</p>
            </div>
            <div className="card">
              <div className="card-title">От разработчика</div>
              <p className="card-sub">Для тех, кто читает новости: один из секретных кодов — <strong>PEREKUP + 26</strong>. Остальные спрятаны в игре 😉</p>
            </div>
          </div>
        );

      case 'finance':
        return (
          <div>
            <div className="card">
              <div className="card-title">Вклад (под 8% в день)</div>
              <p className="small muted">На вкладе: {formatMoney(state.depositBalance, cur)}</p>
              <div className="gap-8">
                <button
                  className="btn-green"
                  style={{ flex: 1 }}
                  disabled={state.balance < 1000}
                  onClick={() => {
                    onMutate((s) => ({ ...s, balance: s.balance - 1000, depositBalance: s.depositBalance + 1000 }));
                    onToast('Внесено на вклад');
                  }}
                >
                  +{formatMoney(1000, cur)}
                </button>
                <button
                  className="btn-surface"
                  style={{ flex: 1 }}
                  disabled={state.depositBalance <= 0}
                  onClick={() => {
                    onMutate((s) => ({ ...s, balance: s.balance + s.depositBalance, depositBalance: 0 }));
                    onToast('Вклад снят');
                  }}
                >
                  Снять всё
                </button>
              </div>
            </div>
            <div className="card">
              <div className="card-title">Кредит</div>
              <p className="small muted">Долг: {formatMoney(state.loanDebt, cur)}</p>
              <button
                className="btn-accent"
                style={{ width: '100%' }}
                onClick={() => {
                  onMutate((s) => ({ ...s, balance: s.balance + 5000, loanDebt: s.loanDebt + 5500 }));
                  onToast('Взят кредит 5 000');
                }}
              >
                Взять {formatMoney(5000, cur)}
              </button>
            </div>
          </div>
        );

      default:
        return (
          <div className="card">
            <div className="card-title">{activeTile?.name}</div>
            <p className="card-sub">{activeTile?.subtitle}. Раздел активно развивается — можно расширить его через моды в .zip или попросить ИИ!</p>
            <button className="btn-accent" onClick={() => onSelectApp('mods')}>
              Открыть Моды (.zip)
            </button>
          </div>
        );
    }
  };

  return (
    <div>
      <div className="row-between mb-8">
        <h2 className="section-heading" style={{ margin: 0 }}>Приложения</h2>
        <span className="tiny muted">инструменты перекупа, уровень {state.level}</span>
      </div>

      <div className="apps-grid">
        {allTiles.map((tile) => {
          const locked = Boolean(tile.minLevel && state.level < tile.minLevel);
          return (
            <button
              key={tile.id}
              className="app-tile"
              onClick={() => {
                if (locked) {
                  onToast(`Откроется на уровне ${tile.minLevel}`);
                  return;
                }
                onSelectApp(tile.id);
              }}
            >
              <div className="app-icon-box" style={{ opacity: locked ? 0.5 : 1 }}>
                {locked ? <Lock size={26} color="var(--text-muted)" /> : <span style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))' }}>{tile.icon}</span>}
              </div>
              <div className="app-tile-name">{tile.name}</div>
              <div className="app-tile-sub">{tile.subtitle}</div>
            </button>
          );
        })}
      </div>

      {activeAppId && (
        <div className="modal-backdrop" onClick={() => onSelectApp(null)}>
          <div className="modal-sheet" style={{ maxHeight: '88dvh' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="gap-8">
                <span style={{ fontSize: 20 }}>{activeTile?.icon}</span>
                <strong>{activeTile?.name}</strong>
              </div>
              <button className="icon-btn" onClick={() => onSelectApp(null)}>
                <X size={19} />
              </button>
            </div>
            <div className="modal-body">{renderAppBody()}</div>
          </div>
        </div>
      )}
    </div>
  );
};
