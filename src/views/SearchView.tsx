import React, { useMemo, useState } from 'react';
import { Check, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { formatMoney } from '../engine/gameState';
import { MarketListing, ProductCategory, ProductDef } from '../types';

interface Props {
  listings: MarketListing[];
  allProducts: ProductDef[];
  allCategories: ProductCategory[];
  searchQuery: string;
  currency: string;
  onWriteSeller: (listing: MarketListing) => void;
  onBuyInstant: (listing: MarketListing) => void;
  onOpenAi: () => void;
}

export const SearchView: React.FC<Props> = ({
  listings,
  allProducts,
  allCategories,
  searchQuery,
  currency,
  onWriteSeller,
  onBuyInstant,
  onOpenAi,
}) => {
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [catSheetOpen, setCatSheetOpen] = useState(false);

  const productMap = useMemo(() => {
    const map = new Map<string, ProductDef>();
    allProducts.forEach((p) => map.set(p.id, p));
    return map;
  }, [allProducts]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: listings.length };
    listings.forEach((l) => {
      const p = productMap.get(l.productId);
      if (p) c[p.categoryId] = (c[p.categoryId] || 0) + 1;
    });
    return c;
  }, [listings, productMap]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((l) => {
      const p = productMap.get(l.productId);
      if (!p) return false;
      if (selectedCat !== 'all' && p.categoryId !== selectedCat) return false;
      if (q && !`${p.name} ${p.brand} ${p.specs || ''} ${l.city}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [listings, productMap, selectedCat, searchQuery]);

  const activeCatName =
    selectedCat === 'all'
      ? 'Все бренды и техника'
      : allCategories.find((c) => c.id === selectedCat)?.name || selectedCat;

  return (
    <div>
      <div className="row-between mb-8">
        <h2 className="section-heading" style={{ margin: 0 }}>
          Лента <span className="section-count">{filtered.length}</span>
        </h2>
        <button className="btn-surface" style={{ padding: '7px 11px', fontSize: 12 }} onClick={() => setCatSheetOpen(true)}>
          <SlidersHorizontal size={14} /> {activeCatName}
        </button>
      </div>

      {/* Quick category chips */}
      <div className="chip-row">
        <button className={`chip ${selectedCat === 'all' ? 'active' : ''}`} onClick={() => setSelectedCat('all')}>
          Все ({listings.length})
        </button>
        {['iphone', 'samsung', 'xiaomi', 'tv', 'tablets', 'laptops', 'pcs', 'playstation', 'monitors'].map((cid) => {
          const cat = allCategories.find((c) => c.id === cid);
          if (!cat) return null;
          return (
            <button key={cid} className={`chip ${selectedCat === cid ? 'active' : ''}`} onClick={() => setSelectedCat(cid)}>
              {cat.name}
            </button>
          );
        })}
        {allCategories
          .filter((c) => c.isCustom)
          .map((cat) => (
            <button key={cat.id} className={`chip ${selectedCat === cat.id ? 'active' : ''}`} onClick={() => setSelectedCat(cat.id)}>
              ✨ {cat.name}
            </button>
          ))}
      </div>

      {selectedCat === 'tv' && (
        <div className="card" style={{ background: 'rgba(166,203,255,0.08)', borderColor: 'rgba(166,203,255,0.28)' }}>
          <div className="tiny muted">📺 Совет киномана: на больших экранах выгоднее торговаться. (Секрет раздела: <strong>TVBONUS + 4K</strong>)</div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>Ничего не найдено</h3>
          <p className="small">Попроси локальный ИИ создать этот товар кодом с SVG-фоткой!</p>
          <button className="btn-accent mt-12" onClick={onOpenAi}>
            <Sparkles size={15} /> Создать товар через ИИ
          </button>
        </div>
      ) : (
        filtered.map((l) => {
          const p = productMap.get(l.productId)!;
          const profit = Math.round(p.basePrice - l.price);
          return (
            <div key={l.id} className="card">
              <div style={{ display: 'flex', gap: 12 }}>
                <ProductImage product={p} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="row-between">
                    <span className="bold" style={{ fontSize: 15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.name}
                    </span>
                    <span className="tiny muted">{l.postedTime}</span>
                  </div>
                  <div className="price-mono" style={{ fontSize: 17, marginTop: 2, color: 'var(--text)' }}>
                    {formatMoney(l.price, currency)}
                  </div>
                  <div className="gap-6 mt-8">
                    <span className="tag">{l.condition}</span>
                    {l.defect && <span className="tag red">{l.defect}</span>}
                    {profit > 300 && <span className="tag green">+{formatMoney(profit, currency)}</span>}
                    {l.isRecommended && <span className="tag accent">рек</span>}
                  </div>
                  <div className="tiny muted mt-8">
                    {l.sellerName} ({l.trait}) · {l.city}
                  </div>
                </div>
              </div>
              <div className="gap-8 mt-12">
                <button className="btn-accent" style={{ flex: 1 }} onClick={() => onWriteSeller(l)}>
                  Написать / Торг
                </button>
                <button className="btn-green" style={{ flex: 1 }} onClick={() => onBuyInstant(l)}>
                  Купить сразу
                </button>
              </div>
            </div>
          );
        })
      )}

      {/* Brand/Category bottom sheet matching screenshot 8 */}
      {catSheetOpen && (
        <div className="modal-backdrop" onClick={() => setCatSheetOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <strong style={{ fontSize: 20 }}>Бренд и категория</strong>
              <button className="icon-btn" onClick={() => setCatSheetOpen(false)}>
                <X size={19} />
              </button>
            </div>
            <div className="modal-body" style={{ paddingTop: 4 }}>
              <button
                className="row-between"
                style={{ width: '100%', padding: '13px 4px', borderBottom: '1px solid var(--border)', textAlign: 'left' }}
                onClick={() => {
                  setSelectedCat('all');
                  setCatSheetOpen(false);
                }}
              >
                <span className="bold">Все бренды и категории</span>
                <span className="gap-6">
                  <span className="muted">{listings.length}</span>
                  {selectedCat === 'all' && <Check size={16} color="var(--accent)" />}
                </span>
              </button>
              {allCategories.map((cat) => (
                <button
                  key={cat.id}
                  className="row-between"
                  style={{ width: '100%', padding: '13px 4px', borderBottom: '1px solid var(--border)', textAlign: 'left' }}
                  onClick={() => {
                    setSelectedCat(cat.id);
                    setCatSheetOpen(false);
                  }}
                >
                  <span>{cat.isCustom ? `✨ ${cat.name}` : cat.name}</span>
                  <span className="gap-6">
                    <span className="muted">{counts[cat.id] || 0}</span>
                    {selectedCat === cat.id && <Check size={16} color="var(--accent)" />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
