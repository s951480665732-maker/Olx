import React, { useMemo, useState } from 'react';
import { ArrowLeft, Bell, Clock, Search, Sparkles, X } from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import { MarketListing, ProductCategory, ProductDef } from '../types';

interface Props {
  listings: MarketListing[];
  allProducts: ProductDef[];
  allCategories: ProductCategory[];
  searchQuery: string;
  currency: string;
  favorites: MarketListing[];
  recentViewed: MarketListing[];
  recentSearches: string[];
  onSearchChange: (q: string) => void;
  onRememberSearch: (q: string) => void;
  onForgetSearch: (q: string) => void;
  onSaveSearch: (q: string) => void;
  onOpenListing: (listing: MarketListing) => void;
  onToggleFavorite: (listing: MarketListing) => void;
  onOpenChats: () => void;
  onOpenAi: () => void;
}

const TILES = [
  { id: 'iphone', label: 'iPhone', icon: '📱' },
  { id: 'samsung', label: 'Samsung', icon: '📲' },
  { id: 'tv', label: 'Телевизоры', icon: '📺' },
  { id: 'laptops', label: 'Ноутбуки', icon: '💻' },
  { id: 'pcs', label: 'Компьютеры', icon: '🖥️' },
  { id: 'playstation', label: 'PlayStation', icon: '🎮' },
  { id: 'audio', label: 'Звук', icon: '🎧' },
];

export const SearchView: React.FC<Props> = (props) => {
  const { listings, allProducts, allCategories, searchQuery, currency, favorites, recentViewed, recentSearches } = props;
  const [mode, setMode] = useState<'home' | 'typing' | 'results'>(searchQuery ? 'results' : 'home');
  const [category, setCategory] = useState('all');
  const [sheet, setSheet] = useState(false);

  const productMap = useMemo(() => new Map(allProducts.map((p) => [p.id, p])), [allProducts]);
  const favIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);
  const liveIds = useMemo(() => new Set(listings.map((l) => l.id)), [listings]);

  const results = listings.filter((l) => {
    const p = productMap.get(l.productId);
    if (!p) return false;
    if (category !== 'all' && p.categoryId !== category) return false;
    const q = searchQuery.trim().toLowerCase();
    return !q || `${p.name} ${p.brand} ${p.specs || ''} ${l.city}`.toLowerCase().includes(q);
  });

  const card = (l: MarketListing) => {
    const p = productMap.get(l.productId);
    if (!p) return null;
    return (
      <ListingCard
        key={l.id}
        listing={l}
        product={p}
        currency={currency}
        favorite={favIds.has(l.id)}
        inactive={!liveIds.has(l.id)}
        onOpen={() => props.onOpenListing(l)}
        onToggleFavorite={() => props.onToggleFavorite(l)}
      />
    );
  };

  const goHome = () => {
    props.onSearchChange('');
    setCategory('all');
    setMode('home');
  };

  const pickCategory = (id: string) => {
    setCategory(id);
    setSheet(false);
    setMode('results');
  };

  const searchBox = (
    <form
      className="home-search"
      onSubmit={(e) => {
        e.preventDefault();
        if (searchQuery.trim()) props.onRememberSearch(searchQuery.trim());
        setMode('results');
      }}
    >
      <Search size={18} />
      <input
        value={searchQuery}
        onChange={(e) => props.onSearchChange(e.target.value)}
        onFocus={() => setMode('typing')}
        placeholder="Что ищете?"
        aria-label="Поиск"
        enterKeyHint="search"
        autoFocus={mode === 'typing'}
      />
    </form>
  );

  return (
    <div>
      <div className="search-line">
        {mode !== 'home' && (
          <button className="round-btn" onClick={goHome} aria-label="Назад"><ArrowLeft size={19} /></button>
        )}
        {searchBox}
        {mode === 'home' && (
          <button className="round-btn" onClick={props.onOpenChats} aria-label="Уведомления"><Bell size={19} /></button>
        )}
      </div>

      {mode === 'home' && (
        <>
          <div className="cat-grid">
            <button onClick={() => setSheet(true)}><span>🛒</span>Все категории</button>
            {TILES.map((t) => (
              <button key={t.id} onClick={() => pickCategory(t.id)}><span>{t.icon}</span>{t.label}</button>
            ))}
          </div>
          {recentViewed.length > 0 && (
            <>
              <h3 className="block-title">Недавно просмотренные объявления</h3>
              <div className="ad-strip">{recentViewed.map(card)}</div>
            </>
          )}
          {favorites.length > 0 && (
            <>
              <h3 className="block-title">Добавлено в Избранное</h3>
              <div className="ad-strip">{favorites.map(card)}</div>
            </>
          )}
          <h3 className="block-title">Свежие объявления</h3>
          <div className="ad-grid">{listings.map(card)}</div>
        </>
      )}

      {mode === 'typing' && (
        <div>
          {recentSearches.length === 0 && <p className="small muted">Здесь появится история поиска.</p>}
          {recentSearches.map((q) => (
            <div key={q} className="history-row">
              <button onClick={() => { props.onSearchChange(q); setMode('results'); }}>
                <Clock size={17} /> {q}
              </button>
              <button className="icon-btn" onClick={() => props.onForgetSearch(q)} aria-label="Удалить"><X size={17} /></button>
            </div>
          ))}
        </div>
      )}

      {mode === 'results' && (
        <>
          <div className="row-between mb-8">
            <button className="chip" onClick={() => setSheet(true)}>
              {category === 'all' ? 'Все категории' : allCategories.find((c) => c.id === category)?.name || category}
            </button>
            {searchQuery.trim() && (
              <button className="chip" onClick={() => props.onSaveSearch(searchQuery.trim())}>Сохранить поиск</button>
            )}
          </div>
          <p className="small muted">Найдено объявлений: {results.length}</p>
          {results.length === 0 ? (
            <div className="empty-state">
              <h3>Ничего не найдено</h3>
              <p className="small">Попроси локальный ИИ создать этот товар.</p>
              <button className="btn-accent mt-12" onClick={props.onOpenAi}><Sparkles size={15} /> Создать через ИИ</button>
            </div>
          ) : (
            <div className="ad-grid">{results.map(card)}</div>
          )}
        </>
      )}

      {sheet && (
        <div className="modal-backdrop" onClick={() => setSheet(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong style={{ fontSize: 20 }}>Категории</strong>
              <button className="icon-btn" onClick={() => setSheet(false)} aria-label="Закрыть"><X size={19} /></button>
            </div>
            <div className="modal-body">
              <button className="sheet-row" onClick={() => pickCategory('all')}>Все категории</button>
              {allCategories.map((c) => (
                <button key={c.id} className="sheet-row" onClick={() => pickCategory(c.id)}>
                  {c.isCustom ? `✨ ${c.name}` : c.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
