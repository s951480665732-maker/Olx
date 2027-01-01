import React, { useEffect, useRef } from 'react';
import { ArrowLeft, Heart, ShoppingCart } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { formatMoney } from '../engine/gameState';
import { MarketListing, ProductDef } from '../types';

interface Props {
  listing: MarketListing;
  product: ProductDef;
  currency: string;
  active: boolean;
  favorite: boolean;
  onBack: () => void;
  onToggleFavorite: () => void;
  onBuy: () => void;
  onWrite: () => void;
}

export const ListingDetail: React.FC<Props> = ({ listing, product, currency, active, favorite, onBack, onToggleFavorite, onBuy, onWrite }) => {
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.scrollIntoView(); }, [listing.id]);
  return (
  <div className="detail" ref={top}>
    <div className="detail-photo">
      <ProductImage product={product} size="fill" />
      <button className="round-btn detail-back" onClick={onBack} aria-label="Назад"><ArrowLeft size={19} /></button>
    </div>
    <div className="row-between mt-12">
      <span className="small muted">{listing.postedTime} · {listing.city}</span>
      <button className={`heart static ${favorite ? 'on' : ''}`} onClick={onToggleFavorite} aria-label="В избранное">
        <Heart size={20} fill={favorite ? 'currentColor' : 'none'} />
      </button>
    </div>
    <h2 className="detail-title">{product.name}</h2>
    <div className="detail-price">{formatMoney(listing.price, currency)}</div>

    {active ? (
      <>
        <button className="btn-wide primary" onClick={onBuy}><ShoppingCart size={18} /> Купить сразу</button>
        <button className="btn-wide" onClick={onWrite}>Поторговаться</button>
      </>
    ) : (
      <div className="card small muted">Объявление уже неактивно.</div>
    )}

    <div className="card">
      <div className="gap-6 mb-8">
        <span className="tag">{listing.condition}</span>
        {listing.defect && <span className="tag red">{listing.defect}</span>}
        {product.storage && <span className="tag">{product.storage}</span>}
      </div>
      <p className="small" style={{ margin: 0 }}>{listing.description}</p>
    </div>
    <div className="card">
      <div className="bold">{listing.sellerName}</div>
      <div className="small muted">{listing.trait}</div>
    </div>
    {active && <button className="btn-wide primary" onClick={onWrite}>Сообщение</button>}
  </div>
  );
};
