import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { ListingCard } from '../components/ListingCard';
import { MarketListing, ProductDef } from '../types';

interface Props {
  favorites: MarketListing[];
  listings: MarketListing[];
  allProducts: ProductDef[];
  currency: string;
  savedSearches: string[];
  onOpenListing: (listing: MarketListing) => void;
  onToggleFavorite: (listing: MarketListing) => void;
  onRunSearch: (q: string) => void;
  onDeleteSearch: (q: string) => void;
}

export const FavoritesView: React.FC<Props> = (props) => {
  const [tab, setTab] = useState<'ads' | 'searches'>('ads');
  return (
    <div>
      <h2 className="page-title">Избранное</h2>
      <div className="tabs">
        <button className={tab === 'ads' ? 'active' : ''} onClick={() => setTab('ads')}>Объявления ({props.favorites.length}/150)</button>
        <button className={tab === 'searches' ? 'active' : ''} onClick={() => setTab('searches')}>Поиски</button>
      </div>

      {tab === 'ads' && props.favorites.length === 0 && (
        <div className="empty-state"><h3>Пока пусто</h3><p className="small">Нажми на сердечко у объявления.</p></div>
      )}
      {tab === 'ads' &&
        props.favorites.map((l) => {
          const p = props.allProducts.find((x) => x.id === l.productId);
          if (!p) return null;
          return (
            <ListingCard
              key={l.id}
              row
              favorite
              listing={l}
              product={p}
              currency={props.currency}
              inactive={!props.listings.some((x) => x.id === l.id)}
              onOpen={() => props.onOpenListing(l)}
              onToggleFavorite={() => props.onToggleFavorite(l)}
            />
          );
        })}

      {tab === 'searches' && props.savedSearches.length === 0 && (
        <div className="empty-state"><h3>Нет сохранённых поисков</h3></div>
      )}
      {tab === 'searches' &&
        props.savedSearches.map((q) => (
          <div key={q} className="history-row">
            <button onClick={() => props.onRunSearch(q)}><Search size={17} /> {q}</button>
            <button className="icon-btn" onClick={() => props.onDeleteSearch(q)} aria-label="Удалить"><X size={17} /></button>
          </div>
        ))}
    </div>
  );
};
