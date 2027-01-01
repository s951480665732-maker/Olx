import React from 'react';
import { Heart } from 'lucide-react';
import { formatMoney } from '../engine/gameState';
import { MarketListing, ProductDef } from '../types';
import { ProductImage } from './ProductImage';

interface Props {
  listing: MarketListing;
  product: ProductDef;
  currency: string;
  favorite: boolean;
  row?: boolean;
  inactive?: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
}

export const ListingCard: React.FC<Props> = ({ listing, product, currency, favorite, row, inactive, onOpen, onToggleFavorite }) => (
  <div className={`ad-card ${row ? 'row' : ''}`}>
    <button className="ad-open" onClick={onOpen}>
      <div className="ad-photo"><ProductImage product={product} size="fill" /></div>
      <div className="ad-info">
        <div className="ad-title">{product.name}</div>
        <span className="tag">{inactive ? 'неактивно' : listing.condition}</span>
        <div className="ad-price">{formatMoney(listing.price, currency)}</div>
        <div className="tiny muted">{listing.city} · {listing.postedTime}</div>
      </div>
    </button>
    <button className={`heart ${favorite ? 'on' : ''}`} onClick={onToggleFavorite} aria-label="В избранное">
      <Heart size={18} fill={favorite ? 'currentColor' : 'none'} />
    </button>
  </div>
);
