import React from 'react';
import { formatMoney } from '../engine/gameState';
import { JournalEntry } from '../types';

interface Props {
  entries: JournalEntry[];
  currency: string;
}

const BADGE_BY_TYPE: Record<JournalEntry['type'], { label: string; cls: string }> = {
  buy: { label: 'покупка', cls: 'accent' },
  sell: { label: 'продажа', cls: 'green' },
  swap: { label: 'обмен', cls: 'yellow' },
  repair: { label: 'ремонт', cls: '' },
  promo: { label: 'промокод', cls: 'green' },
  ai: { label: 'ИИ', cls: 'accent' },
  mod: { label: 'мод', cls: 'yellow' },
  system: { label: 'система', cls: '' },
  app: { label: 'сервис', cls: '' },
};

export const JournalView: React.FC<Props> = ({ entries, currency }) => {
  return (
    <div>
      <h2 className="section-heading">
        Журнал <span className="section-count">{entries.length}</span>
      </h2>
      {entries.length === 0 ? (
        <div className="empty-state">
          <h3>Записей пока нет</h3>
          <p className="small">Здесь будут все твои покупки, продажи, ремонты, ИИ-товары и события.</p>
        </div>
      ) : (
        entries.map((e) => {
          const b = BADGE_BY_TYPE[e.type] || BADGE_BY_TYPE.system;
          return (
            <div key={e.id} className="card">
              <div className="row-between mb-8">
                <div className="gap-6">
                  <span className={`tag ${b.cls}`}>{b.label}</span>
                  <span className="tiny muted">День {e.day} · {e.time}</span>
                </div>
                {typeof e.amount === 'number' && (
                  <span
                    className="price-mono small"
                    style={{ color: e.amount >= 0 ? 'var(--green)' : 'var(--red)' }}
                  >
                    {e.amount >= 0 ? '+' : ''}
                    {formatMoney(e.amount, currency)}
                  </span>
                )}
              </div>
              <div className="bold" style={{ fontSize: 14.5 }}>{e.title}</div>
              <div className="tiny muted mt-8">{e.detail}</div>
            </div>
          );
        })
      )}
    </div>
  );
};
