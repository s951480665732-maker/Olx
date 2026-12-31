import React from 'react';
import { ChevronDown, MapPin, RefreshCw, Search } from 'lucide-react';
import { formatMoney, formatTime } from '../engine/gameState';

interface Props {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  city: string;
  onCityClick: () => void;
  day: number;
  balance: number;
  currency: string;
  minuteOfDay: number;
  onRefresh: () => void;
  onBalanceClick: () => void;
}

export const Header: React.FC<Props> = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  city,
  onCityClick,
  day,
  balance,
  currency,
  minuteOfDay,
  onRefresh,
  onBalanceClick,
}) => {
  return (
    <header className="top-header">
      <div className="search-row">
        <form
          className="search-box"
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
        >
          <Search size={17} color="var(--text-muted)" />
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск телефонов, ТВ, ноутов..."
            aria-label="Поиск товаров"
          />
          <button type="submit" className="btn-accent btn-pill">
            Найти
          </button>
        </form>
        <button className="icon-btn" onClick={onCityClick} title={`Город: ${city}`} aria-label="Сменить город">
          <MapPin size={19} />
        </button>
      </div>

      <div className="status-row">
        <div className="status-left">
          <span className="day-pill">День {day}</span>
          <button className="balance-text" onClick={onBalanceClick} title="Финансы">
            {formatMoney(balance, currency)}
            <ChevronDown size={14} color="var(--text-muted)" />
          </button>
        </div>
        <div className="status-right">
          <span>Время</span>
          <span className="time-value">{formatTime(minuteOfDay)}</span>
          <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={onRefresh} title="Обновить рынок" aria-label="Обновить рынок">
            <RefreshCw size={15} />
          </button>
        </div>
      </div>
    </header>
  );
};
