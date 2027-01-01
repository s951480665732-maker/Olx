import React from 'react';
import { Heart, Home, MessageSquare, Plus, User } from 'lucide-react';
import { TabId } from '../types';

interface Props {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  unreadChats: number;
}

const ITEMS: { id: TabId; label: string; Icon: React.ComponentType<{ size?: number | string }> }[] = [
  { id: 'search', label: 'Главная', Icon: Home },
  { id: 'favorites', label: 'Избранное', Icon: Heart },
  { id: 'listings', label: 'Продать', Icon: Plus },
  { id: 'chats', label: 'Чат', Icon: MessageSquare },
  { id: 'profile', label: 'Профиль', Icon: User },
];

/** Разделы, которые открываются из профиля */
const PROFILE_TABS: TabId[] = ['warehouse', 'journal', 'apps', 'settings'];

export const BottomNav: React.FC<Props> = ({ activeTab, onSelect, unreadChats }) => (
  <nav className="bottom-nav" aria-label="Навигация">
    {ITEMS.map(({ id, label, Icon }) => {
      const active = activeTab === id || (id === 'profile' && PROFILE_TABS.includes(activeTab));
      return (
        <button
          key={id}
          className={`nav-item ${active ? 'active' : ''} ${id === 'listings' ? 'plus' : ''}`}
          onClick={() => onSelect(id)}
          aria-label={label}
        >
          <Icon size={id === 'listings' ? 26 : 21} />
          {id !== 'listings' && <span>{label}</span>}
          {id === 'chats' && unreadChats > 0 && <span className="nav-badge">{unreadChats > 9 ? '9+' : unreadChats}</span>}
        </button>
      );
    })}
  </nav>
);
