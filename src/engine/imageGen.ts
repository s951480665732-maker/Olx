import { ProductDef, ProductKind } from '../types';

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function adjustColor(hex: string, amount: number): string {
  const clean = (hex || '#4a5568').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Generates a crisp, realistic, recognizable SVG product image purely in code.
 */
export function generateProductSvg(product: Pick<ProductDef, 'id' | 'name' | 'brand' | 'kind' | 'color' | 'accent'>): string {
  const id = (product.id || 'p').replace(/[^a-zA-Z0-9]/g, '');
  const base = product.color || '#334155';
  const accent = product.accent || adjustColor(base, 45);
  const dark = adjustColor(base, -40);
  const light = adjustColor(base, 55);
  const label = escapeXml((product.brand || product.name || 'OLX').slice(0, 10).toUpperCase());
  const kind: ProductKind = product.kind || 'custom';

  const defs = `
    <defs>
      <linearGradient id="bg_${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f7f9fc"/>
        <stop offset="100%" stop-color="#e9edf4"/>
      </linearGradient>
      <linearGradient id="body_${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${light}"/>
        <stop offset="50%" stop-color="${base}"/>
        <stop offset="100%" stop-color="${dark}"/>
      </linearGradient>
      <linearGradient id="scr_${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="45%" stop-color="${accent}"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <filter id="sh_${id}" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.18"/>
      </filter>
    </defs>
  `;

  let body = '';

  switch (kind) {
    case 'phone': {
      const isKeypad = product.name.toLowerCase().includes('nokia');
      if (isKeypad) {
        body = `
          <g filter="url(#sh_${id})">
            <rect x="38" y="14" width="44" height="92" rx="14" fill="url(#body_${id})"/>
            <rect x="44" y="23" width="32" height="24" rx="4" fill="#9cc48e" stroke="#222" stroke-width="1.5"/>
            <rect x="48" y="53" width="24" height="8" rx="4" fill="#e2e8f0"/>
            ${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<rect x="${45 + c * 11}" y="${66 + r * 8}" width="8" height="5" rx="2" fill="#cbd5e1"/>`).join('')).join('')}
          </g>
        `;
      } else {
        const cams = product.brand.toLowerCase() === 'apple'
          ? `<rect x="38" y="19" width="20" height="22" rx="6" fill="rgba(0,0,0,0.28)"/>
             <circle cx="44" cy="25" r="4.2" fill="#0f172a" stroke="#94a3b8" stroke-width="1"/>
             <circle cx="44" cy="35" r="4.2" fill="#0f172a" stroke="#94a3b8" stroke-width="1"/>
             <circle cx="52" cy="30" r="2.2" fill="#e2e8f0"/>`
          : `<rect x="38" y="19" width="13" height="30" rx="6" fill="rgba(0,0,0,0.32)"/>
             <circle cx="44.5" cy="26" r="4" fill="#0f172a" stroke="#cbd5e1" stroke-width="1"/>
             <circle cx="44.5" cy="36" r="4" fill="#0f172a" stroke="#cbd5e1" stroke-width="1"/>
             <circle cx="44.5" cy="44" r="2.2" fill="#e2e8f0"/>`;
        body = `
          <g filter="url(#sh_${id})">
            <rect x="32" y="12" width="56" height="96" rx="12" fill="url(#body_${id})" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
            <rect x="35" y="15" width="50" height="90" rx="10" fill="url(#body_${id})"/>
            ${cams}
            <circle cx="60" cy="64" r="6" fill="rgba(255,255,255,0.18)"/>
            <path d="M35 80 L85 32 L85 52 L35 96 Z" fill="rgba(255,255,255,0.08)"/>
          </g>
        `;
      }
      break;
    }

    case 'tv':
      body = `
        <g filter="url(#sh_${id})">
          <rect x="12" y="24" width="96" height="58" rx="4" fill="${dark}"/>
          <rect x="15" y="27" width="90" height="52" rx="2" fill="url(#scr_${id})"/>
          <path d="M15 27 L64 27 L28 79 L15 79 Z" fill="rgba(255,255,255,0.12)"/>
          <circle cx="60" cy="53" r="14" fill="rgba(255,255,255,0.16)"/>
          <text x="60" y="57" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">4K TV</text>
          <path d="M40 82 L32 95 M80 82 L88 95" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
          <rect x="28" y="94" width="64" height="3" rx="1.5" fill="#334155"/>
        </g>
      `;
      break;

    case 'tablet':
      body = `
        <g filter="url(#sh_${id})">
          <rect x="22" y="18" width="76" height="84" rx="10" fill="url(#body_${id})" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
          <rect x="28" y="24" width="64" height="72" rx="5" fill="url(#scr_${id})"/>
          <circle cx="60" cy="21" r="1.4" fill="#94a3b8"/>
          <path d="M28 24 L68 24 L36 96 L28 96 Z" fill="rgba(255,255,255,0.12)"/>
          <rect x="38" y="78" width="44" height="6" rx="3" fill="rgba(255,255,255,0.28)"/>
        </g>
      `;
      break;

    case 'laptop':
      body = `
        <g filter="url(#sh_${id})">
          <rect x="22" y="22" width="76" height="50" rx="5" fill="${dark}"/>
          <rect x="26" y="26" width="68" height="42" rx="2" fill="url(#scr_${id})"/>
          <path d="M26 26 L66 26 L36 68 L26 68 Z" fill="rgba(255,255,255,0.14)"/>
          <polygon points="10,88 22,72 98,72 110,88" fill="url(#body_${id})"/>
          <rect x="10" y="88" width="100" height="5" rx="2.5" fill="${dark}"/>
          <rect x="46" y="79" width="28" height="6" rx="1.5" fill="rgba(0,0,0,0.18)"/>
        </g>
      `;
      break;

    case 'pc':
      body = `
        <g filter="url(#sh_${id})">
          <rect x="32" y="14" width="56" height="90" rx="7" fill="url(#body_${id})" stroke="#334155" stroke-width="1.5"/>
          <rect x="38" y="22" width="44" height="66" rx="4" fill="#0f172a"/>
          <circle cx="60" cy="40" r="11" fill="none" stroke="${accent}" stroke-width="2.5"/>
          <circle cx="60" cy="40" r="4" fill="${accent}"/>
          <circle cx="60" cy="68" r="11" fill="none" stroke="${accent}" stroke-width="2.5"/>
          <circle cx="60" cy="68" r="4" fill="${accent}"/>
          <rect x="42" y="92" width="36" height="4" rx="2" fill="${accent}" opacity="0.7"/>
        </g>
      `;
      break;

    case 'monitor':
      body = `
        <g filter="url(#sh_${id})">
          <rect x="14" y="18" width="92" height="58" rx="5" fill="#1e293b"/>
          <rect x="18" y="22" width="84" height="50" rx="2" fill="url(#scr_${id})"/>
          <path d="M18 22 L62 22 L30 72 L18 72 Z" fill="rgba(255,255,255,0.14)"/>
          <rect x="54" y="76" width="12" height="16" fill="#334155"/>
          <path d="M36 96 L84 96 L74 90 L46 90 Z" fill="#1e293b"/>
        </g>
      `;
      break;

    case 'console': {
      const isPs5 = product.name.toLowerCase().includes('ps5') || product.name.toLowerCase().includes('playstation 5');
      const isSwitch = product.name.toLowerCase().includes('switch');
      if (isPs5) {
        body = `
          <g filter="url(#sh_${id})">
            <path d="M40 16 Q60 10 80 16 L76 98 L44 98 Z" fill="#0f172a"/>
            <path d="M32 14 L46 18 L48 98 L36 98 Z" fill="#f8fafc" stroke="#cbd5e1"/>
            <path d="M88 14 L74 18 L72 98 L84 98 Z" fill="#f8fafc" stroke="#cbd5e1"/>
            <path d="M46 22 L47 52" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M74 22 L73 52" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round"/>
            <ellipse cx="60" cy="99" rx="24" ry="4" fill="#1e293b"/>
          </g>
        `;
      } else if (isSwitch) {
        body = `
          <g filter="url(#sh_${id})">
            <rect x="12" y="34" width="18" height="50" rx="8" fill="#38bdf8"/>
            <rect x="90" y="34" width="18" height="50" rx="8" fill="#fb7185"/>
            <rect x="28" y="34" width="64" height="50" rx="3" fill="#0f172a"/>
            <rect x="33" y="39" width="54" height="40" rx="2" fill="url(#scr_${id})"/>
            <circle cx="21" cy="48" r="3" fill="#0f172a"/>
            <circle cx="99" cy="62" r="3" fill="#0f172a"/>
          </g>
        `;
      } else {
        body = `
          <g filter="url(#sh_${id})">
            <rect x="18" y="34" width="84" height="48" rx="7" fill="url(#body_${id})" stroke="rgba(0,0,0,0.18)"/>
            <circle cx="60" cy="58" r="19" fill="${light}" stroke="rgba(0,0,0,0.14)" stroke-width="1.5"/>
            <circle cx="60" cy="58" r="7" fill="${dark}" opacity="0.5"/>
            <rect x="26" y="42" width="10" height="5" rx="1.5" fill="${accent}"/>
            <rect x="84" y="42" width="10" height="5" rx="1.5" fill="${dark}" opacity="0.5"/>
          </g>
        `;
      }
      break;
    }

    case 'gamepad':
      body = `
        <g filter="url(#sh_${id})">
          <path d="M26 42 Q60 32 94 42 Q108 58 100 84 Q90 92 78 76 L42 76 Q30 92 20 84 Q12 58 26 42 Z" fill="url(#body_${id})" stroke="rgba(0,0,0,0.2)"/>
          <circle cx="40" cy="58" r="7" fill="#1e293b"/>
          <circle cx="80" cy="58" r="7" fill="#1e293b"/>
          <rect x="52" y="44" width="16" height="10" rx="3" fill="#0f172a"/>
          <circle cx="82" cy="46" r="2.2" fill="${accent}"/>
          <circle cx="88" cy="51" r="2.2" fill="#ff6b6b"/>
        </g>
      `;
      break;

    case 'audio':
      body = `
        <g filter="url(#sh_${id})">
          <path d="M30 62 A30 30 0 0 1 90 62" fill="none" stroke="url(#body_${id})" stroke-width="10" stroke-linecap="round"/>
          <rect x="22" y="56" width="18" height="32" rx="9" fill="url(#body_${id})" stroke="rgba(0,0,0,0.15)"/>
          <rect x="80" y="56" width="18" height="32" rx="9" fill="url(#body_${id})" stroke="rgba(0,0,0,0.15)"/>
          <rect x="27" y="61" width="8" height="22" rx="4" fill="${accent}" opacity="0.5"/>
          <rect x="85" y="61" width="8" height="22" rx="4" fill="${accent}" opacity="0.5"/>
        </g>
      `;
      break;

    case 'watch':
      body = `
        <g filter="url(#sh_${id})">
          <rect x="46" y="12" width="28" height="96" rx="8" fill="${dark}"/>
          <rect x="34" y="34" width="52" height="52" rx="14" fill="url(#body_${id})" stroke="rgba(255,255,255,0.4)"/>
          <rect x="39" y="39" width="42" height="42" rx="10" fill="url(#scr_${id})"/>
          <text x="60" y="64" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">12:49</text>
          <rect x="86" y="48" width="4" height="12" rx="2" fill="#94a3b8"/>
        </g>
      `;
      break;

    case 'accessory':
      body = `
        <g filter="url(#sh_${id})">
          <rect x="34" y="28" width="52" height="68" rx="12" fill="url(#body_${id})" stroke="rgba(255,255,255,0.2)"/>
          <rect x="48" y="42" width="24" height="20" rx="5" fill="${accent}" opacity="0.85"/>
          <text x="60" y="56" text-anchor="middle" font-size="10" font-weight="900" fill="#0f172a">65W</text>
          <rect x="48" y="74" width="24" height="6" rx="3" fill="#0f172a"/>
        </g>
      `;
      break;

    default:
      body = `
        <g filter="url(#sh_${id})">
          <rect x="24" y="24" width="72" height="72" rx="18" fill="url(#body_${id})"/>
          <circle cx="60" cy="54" r="18" fill="${accent}" opacity="0.85"/>
          <text x="60" y="60" text-anchor="middle" font-size="12" font-weight="900" fill="#0f172a">${escapeXml(label.slice(0, 4))}</text>
          <rect x="38" y="80" width="44" height="5" rx="2.5" fill="rgba(255,255,255,0.55)"/>
        </g>
      `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    ${defs}
    <rect width="120" height="120" rx="20" fill="url(#bg_${id})"/>
    ${body}
    <text x="60" y="113" text-anchor="middle" font-family="system-ui,sans-serif" font-size="8.5" font-weight="700" fill="#475569" letter-spacing="0.4">${label}</text>
  </svg>`;
}

/**
 * Generates a data URL from an SVG string (safe for <img src>).
 */
export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Analyzes an uploaded image file locally to get dominant color + dimensions
 * so AI can create a clean, accurate listing & matching photo metadata.
 */
export function analyzeImageFile(file: File): Promise<{
  dataUrl: string;
  dominantColor: string;
  aspect: 'portrait' | 'landscape' | 'square';
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onerror = () => resolve({ dataUrl, dominantColor: '#4f86f7', aspect: 'square', width: 100, height: 100 });
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 24;
          canvas.height = 24;
          const ctx = canvas.getContext('2d');
          let dominantColor = '#4f86f7';
          if (ctx) {
            ctx.drawImage(img, 0, 0, 24, 24);
            const data = ctx.getImageData(6, 6, 12, 12).data;
            let r = 0, g = 0, b = 0, c = 0;
            for (let i = 0; i < data.length; i += 4) {
              r += data[i]; g += data[i + 1]; b += data[i + 2]; c++;
            }
            if (c > 0) {
              dominantColor = `#${Math.round(r / c).toString(16).padStart(2, '0')}${Math.round(g / c).toString(16).padStart(2, '0')}${Math.round(b / c).toString(16).padStart(2, '0')}`;
            }
          }
          const ratio = img.width / Math.max(1, img.height);
          const aspect = ratio > 1.2 ? 'landscape' : ratio < 0.85 ? 'portrait' : 'square';
          resolve({ dataUrl, dominantColor, aspect, width: img.width, height: img.height });
        } catch {
          resolve({ dataUrl, dominantColor: '#4f86f7', aspect: 'square', width: img.width, height: img.height });
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
