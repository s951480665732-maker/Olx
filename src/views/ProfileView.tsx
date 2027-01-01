import React from 'react';
import { ProductImage } from '../components/ProductImage';
import { formatMoney } from '../engine/gameState';
import { GameState, ProductDef, TabId } from '../types';

interface Props {
  state: GameState;
  allProducts: ProductDef[];
  onBuyPromo: (level: 1 | 2, cost: number) => void;
  onOpenWarehouse: () => void;
  onOpenTab: (tab: TabId) => void;
}

const SECTIONS: { id: TabId; label: string }[] = [
  { id: 'listings', label: 'Мои объявления' },
  { id: 'warehouse', label: 'Склад' },
  { id: 'chats', label: 'Сообщения' },
  { id: 'journal', label: 'Журнал операций' },
  { id: 'apps', label: 'Приложения' },
  { id: 'settings', label: 'Настройки' },
];

export const ProfileView: React.FC<Props> = ({ state, allProducts, onBuyPromo, onOpenWarehouse, onOpenTab }) => {
  const cur = state.settings.currency;
  const myPhoneInv = state.inventory.find((i) => i.isMyPhone);
  const myPhone = myPhoneInv ? allProducts.find((p) => p.id === myPhoneInv.productId) : null;
  const xpNeed = state.level * 120;
  const unlockedRewards = state.rewards.filter((r) => r.unlocked).length;

  return (
    <div>
      <h2 className="page-title">Привет, {state.playerName}!</h2>
      <p className="small muted">
        Кошелёк: {formatMoney(state.balance, cur)} · Вклад: {formatMoney(state.depositBalance, cur)}
      </p>
      <button className="btn-wide" onClick={() => onOpenTab('listings')}>Опубликовать объявление</button>
      <div className="card">
        {SECTIONS.map((s) => (
          <button key={s.id} className="sheet-row row-between" onClick={() => onOpenTab(s.id)}>
            {s.label}<span className="muted">›</span>
          </button>
        ))}
      </div>
      <div className="card">
        <div className="row-between">
          <div className="gap-8">
            <div style={{ width: 52, height: 52, borderRadius: 999, background: '#f3f5f8', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 900 }}>
              {state.playerName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="bold" style={{ fontSize: 18 }}>{state.playerName}</div>
              <div className="tiny muted">{state.city}, барахольщик</div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="price-mono" style={{ fontSize: 19 }}>{state.rating.toFixed(1)}</div>
            <div className="tiny muted">{state.reviews} отз.</div>
          </div>
        </div>
        <div className="progress-bar mt-12">
          <div className="progress-fill" style={{ width: `${Math.min(100, (state.xp / xpNeed) * 100)}%` }} />
        </div>
        <div className="tiny muted mt-8">Уровень {state.level}, до следующего {Math.max(0, xpNeed - state.xp)} опыта</div>
      </div>

      {/* My Phone */}
      <div className="card">
        <div className="card-title">Мой телефон</div>
        {myPhone && myPhoneInv ? (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <ProductImage product={myPhone} size="lg" />
            <div>
              <div className="bold" style={{ fontSize: 16 }}>{myPhone.name}</div>
              <div className="tiny muted">{myPhoneInv.condition}</div>
              <div className="small mt-8">сейчас стоит ≈ {formatMoney(myPhoneInv.marketValue, cur)}</div>
            </div>
          </div>
        ) : (
          <p className="small muted">Не выбран. Выбери телефон на складе.</p>
        )}
        <p className="tiny muted mt-8">
          Покупатели смотрят, с чем ты ходишь: к продажам +3%.{' '}
          <button style={{ color: 'var(--accent)', fontWeight: 600 }} onClick={onOpenWarehouse}>
            Поменять на складе
          </button>
        </p>
      </div>

      {/* Promotion */}
      <div className="card">
        <div className="card-title">Продвижение</div>
        <p className="card-sub">Приводит больше покупателей на твои объявления, действует пять дней.</p>
        <div className="row-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div className="bold small">Продвижение</div>
            <div className="tiny muted">вдвое больше покупателей</div>
          </div>
          <button className="btn-accent" onClick={() => onBuyPromo(1, 1200)}>
            {formatMoney(1200, cur)}
          </button>
        </div>
        <div className="row-between" style={{ paddingTop: 10 }}>
          <div>
            <div className="bold small">Максимум</div>
            <div className="tiny muted">вчетверо больше покупателей</div>
          </div>
          <button className="btn-accent" onClick={() => onBuyPromo(2, 9500)}>
            {formatMoney(9500, cur)}
          </button>
        </div>
      </div>

      {/* Rewards */}
      <div className="card">
        <div className="row-between mb-8">
          <div className="card-title" style={{ margin: 0 }}>
            Награды <span className="section-count">{unlockedRewards} из {state.rewards.length}</span>
          </div>
        </div>
        <div className="gap-6">
          {state.rewards.map((r) => (
            <span key={r.id} className={`tag ${r.unlocked ? 'green' : ''}`} title={r.desc}>
              {r.unlocked ? '✓ ' : ''}{r.title}
            </span>
          ))}
        </div>
      </div>

      {/* Regular clients */}
      <div className="card">
        <div className="card-title">
          Постоянные клиенты <span className="section-count">{state.regularClients.length}</span>
        </div>
        <p className="card-sub">Довольны покупкой, пишут снова и платят больше.</p>
        <div className="gap-6">
          {state.regularClients.map((c, i) => (
            <span key={i} className="tag">
              {c.name}, брала {c.bought}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
