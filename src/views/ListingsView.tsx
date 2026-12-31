import React, { useMemo } from 'react';
import { ShoppingCart } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { formatMoney } from '../engine/gameState';
import { InventoryItem, ProductDef } from '../types';

interface Props {
  inventory: InventoryItem[];
  allProducts: ProductDef[];
  buyoutEnabled: boolean;
  buyoutCount: number;
  currency: string;
  onToggleBuyout: () => void;
  onListItem: (uid: string) => void;
  onRemoveListing: (uid: string) => void;
}

export const ListingsView: React.FC<Props> = ({
  inventory,
  allProducts,
  buyoutEnabled,
  buyoutCount,
  currency,
  onToggleBuyout,
  onListItem,
  onRemoveListing,
}) => {
  const productMap = useMemo(() => {
    const m = new Map<string, ProductDef>();
    allProducts.forEach((p) => m.set(p.id, p));
    return m;
  }, [allProducts]);

  const activeListings = inventory.filter((i) => i.listed);
  const available = inventory.filter((i) => !i.listed && !i.isMyPhone);

  return (
    <div>
      <div className="card">
        <div className="row-between">
          <div className="gap-8">
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingCart size={20} color="var(--green)" />
            </div>
            <div>
              <div className="bold">Скупка техники</div>
              <div className="tiny muted">предлагают сейчас: {buyoutCount}</div>
            </div>
          </div>
          <button className={`switch ${buyoutEnabled ? 'on' : ''}`} onClick={onToggleBuyout} aria-label="Скупка" />
        </div>
      </div>

      <h2 className="section-heading">
        Мои объявления <span className="section-count">{activeListings.length}</span>
      </h2>

      {activeListings.length === 0 ? (
        <div className="empty-state">
          <h3>Ничего не выставлено</h3>
          <p className="small">Выставь технику со склада, и через пару секунд начнут писать покупатели.</p>
        </div>
      ) : (
        activeListings.map((item) => {
          const p = productMap.get(item.productId) || allProducts[0];
          return (
            <div key={item.uid} className="card row-between">
              <div className="gap-8">
                <ProductImage product={p} photoDataUrl={item.photoDataUrl} customSvg={item.customSvg} />
                <div>
                  <div className="bold">{p.name}</div>
                  <div className="small muted">цена: {formatMoney(item.listedPrice || item.marketValue, currency)}</div>
                  <span className="tag green mt-8">активно</span>
                </div>
              </div>
              <button className="btn-surface" onClick={() => onRemoveListing(item.uid)}>
                Снять
              </button>
            </div>
          );
        })
      )}

      {available.length > 0 && (
        <>
          <h3 className="bold mt-12 mb-8" style={{ fontSize: 16 }}>Можно выставить</h3>
          {available.map((item) => {
            const p = productMap.get(item.productId) || allProducts[0];
            return (
              <div key={item.uid} className="card row-between">
                <div className="gap-8">
                  <ProductImage product={p} photoDataUrl={item.photoDataUrl} customSvg={item.customSvg} />
                  <div>
                    <div className="bold">{p.name}</div>
                    <div className="small muted">стоит ≈ {formatMoney(item.marketValue, currency)}</div>
                  </div>
                </div>
                <button className="btn-green" onClick={() => onListItem(item.uid)}>
                  Продать
                </button>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};
