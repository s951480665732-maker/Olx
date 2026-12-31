import React, { useMemo } from 'react';
import { Smartphone, Wrench } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { formatMoney } from '../engine/gameState';
import { InventoryItem, ProductDef } from '../types';

interface Props {
  inventory: InventoryItem[];
  warehouseSlots: number;
  allProducts: ProductDef[];
  currency: string;
  onListForSale: (uid: string) => void;
  onRepair: (uid: string) => void;
  onSetMyPhone: (uid: string) => void;
}

export const WarehouseView: React.FC<Props> = ({
  inventory,
  warehouseSlots,
  allProducts,
  currency,
  onListForSale,
  onRepair,
  onSetMyPhone,
}) => {
  const productMap = useMemo(() => {
    const m = new Map<string, ProductDef>();
    allProducts.forEach((p) => m.set(p.id, p));
    return m;
  }, [allProducts]);

  const totalValue = inventory.reduce((s, i) => s + i.marketValue, 0);

  return (
    <div>
      <div className="row-between">
        <h2 className="section-heading" style={{ margin: 0 }}>
          Мой склад <span className="section-count">{inventory.length} шт</span>
        </h2>
        <span className="small muted">мест {inventory.length} из {warehouseSlots}</span>
      </div>
      <p className="small muted mt-8">Всего товара примерно на {formatMoney(totalValue, currency)}</p>

      {inventory.length === 0 ? (
        <div className="empty-state">
          <h3>Склад пуст</h3>
          <p className="small">Купи первый телефон, ТВ, планшет или ноутбук в разделе «Поиск».</p>
        </div>
      ) : (
        inventory.map((item) => {
          const prod = productMap.get(item.productId) || allProducts[0];
          const repairCost = Math.max(250, Math.round(item.marketValue * 0.1));
          return (
            <div key={item.uid} className="card">
              <div style={{ display: 'flex', gap: 12 }}>
                <ProductImage product={prod} photoDataUrl={item.photoDataUrl} customSvg={item.customSvg} size="lg" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="gap-6 mb-8">
                    {item.isMyPhone && <span className="tag accent">мой телефон</span>}
                    <span className="tag">{item.listed ? 'выставлен' : 'на складе'}</span>
                  </div>
                  <div className="bold" style={{ fontSize: 16 }}>{prod.name}</div>
                  <div className="tiny muted mt-8">куплен за {formatMoney(item.boughtPrice, currency)}</div>
                  <div className="bold mt-8" style={{ fontSize: 15 }}>
                    Сейчас стоит ≈ {formatMoney(item.marketValue, currency)}
                  </div>
                  {item.defect && (
                    <div className="mt-8">
                      <span className="tag red">{item.defect}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="gap-6 mt-12">
                {!item.listed && (
                  <button className="btn-green" style={{ flex: 1 }} onClick={() => onListForSale(item.uid)}>
                    Продать
                  </button>
                )}
                {item.defect && (
                  <button className="btn-surface" onClick={() => onRepair(item.uid)}>
                    <Wrench size={14} /> Ремонт {formatMoney(repairCost, currency)}
                  </button>
                )}
                {prod.kind === 'phone' && !item.isMyPhone && (
                  <button className="btn-surface" onClick={() => onSetMyPhone(item.uid)} title="Сделать своим телефоном (+3% к продажам)">
                    <Smartphone size={14} /> Себе
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
