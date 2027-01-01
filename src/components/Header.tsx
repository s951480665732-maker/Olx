import React from 'react';
import { ArrowLeft, ChevronDown, MapPin, RefreshCw } from 'lucide-react';
import { formatMoney, formatTime } from '../engine/gameState';

interface Props {
  city: string;
  onCityClick: () => void;
  day: number;
  balance: number;
  currency: string;
  minuteOfDay: number;
  onRefresh: () => void;
  onBalanceClick: () => void;
  onBack?: () => void;
}

export const Header: React.FC<Props> = ({ city, onCityClick, day, balance, currency, minuteOfDay, onRefresh, onBalanceClick, onBack }) => (
  <header className="top-header">
    <div className="status-row">
      <div className="status-left">
        {onBack && (
          <button className="icon-btn" onClick={onBack} aria-label="В профиль"><ArrowLeft size={18} /></button>
        )}
        <span className="day-pill">День {day}</span>
        <button className="balance-text" onClick={onBalanceClick} title="Финансы">
          {formatMoney(balance, currency)}
          <ChevronDown size={14} />
        </button>
      </div>
      <div className="status-right">
        <span className="time-value">{formatTime(minuteOfDay)}</span>
        <button className="icon-btn" onClick={onCityClick} aria-label="Сменить город" title={`Город: ${city}`}><MapPin size={17} /></button>
        <button className="icon-btn" onClick={onRefresh} aria-label="Обновить рынок" title="Обновить рынок"><RefreshCw size={16} /></button>
      </div>
    </div>
  </header>
);
