import React from 'react';
import {
  AlignLeft,
  FileText,
  Grid,
  MessageSquare,
  Package,
  Search,
  Settings,
  User,
} from 'lucide-react';
import { TabId } from '../types';

interface Props {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  unreadChats: number;
}

const ITEMS: { id: TabId; label: string; Icon: React.ComponentType<{ size?: number | string }> }[] = [
  { id: 'search', label: 'Поиск', Icon: Search },
  { id: 'chats', label: 'Чаты', Icon: MessageSquare },
  { id: 'warehouse', label: 'Склад', Icon: Package },
  { id: 'listings', label: 'Объявл.', Icon: FileText },
  { id: 'journal', label: 'Журнал', Icon: AlignLeft },
  { id: 'apps', label: 'Apps', Icon: Grid },
  { id: 'profile', label: 'Профиль', Icon: User },
  { id: 'settings', label: 'Настр.', Icon: Settings },
];

export const BottomNav: React.FC<Props> = ({ activeTab, onSelect, unreadChats }) => {
  return (
    <nav className="bottom-nav" aria-label="Навигация">
      {ITEMS.map(({ id, label, Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            className={`nav-item ${active ? 'active' : ''}`}
            onClick={() => onSelect(id)}
          >
            <Icon size={19} />
            <span>{label}</span>
            {id === 'chats' && unreadChats > 0 && (
              <span className="nav-badge">{unreadChats > 9 ? '9+' : unreadChats}</span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
