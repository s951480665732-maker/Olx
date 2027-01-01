import React, { useMemo } from 'react';
import { generateProductSvg, svgToDataUrl } from '../engine/imageGen';
import { ProductDef } from '../types';

interface Props {
  product: ProductDef;
  photoDataUrl?: string;
  customSvg?: string;
  size?: 'sm' | 'md' | 'lg' | 'fill';
  badgeLetter?: string;
  badgeColor?: string;
}

export const ProductImage: React.FC<Props> = ({
  product,
  photoDataUrl,
  customSvg,
  size = 'md',
  badgeLetter,
  badgeColor = '#ffd166',
}) => {
  const src = useMemo(() => {
    const photo = photoDataUrl || product.photoDataUrl;
    if (photo) return photo;
    const svg = customSvg || product.customSvg || generateProductSvg(product);
    return svgToDataUrl(svg);
  }, [product, photoDataUrl, customSvg]);

  const cls = size === 'fill' ? 'thumb-wrap fill' : size === 'lg' ? 'thumb-wrap lg' : size === 'sm' ? 'thumb-wrap sm' : 'thumb-wrap';

  return (
    <div className={cls} style={{ position: 'relative', overflow: 'visible' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: 'inherit', overflow: 'hidden', background: '#f5f7fa' }}>
        <img src={src} alt={product.name} loading="lazy" />
      </div>
      {badgeLetter && (
        <span className="avatar-badge" style={{ background: badgeColor }}>
          {badgeLetter}
        </span>
      )}
    </div>
  );
};
