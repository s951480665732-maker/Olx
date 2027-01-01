/**
 * Отдельный движок ИИ для генерации реалистичных картинок товаров:
 * - pollinations: бесплатно, без ключа (реалистичные фото через интернет)
 * - sd_localhost: локальный Stable Diffusion WebUI / Automatic1111 (http://localhost:7860)
 * - svg: мгновенная офлайн-отрисовка кодом (без интернета)
 */
import { generateProductSvg, svgToDataUrl } from './imageGen';
import { ProductDef } from '../types';

export type ImageAiMode = 'pollinations' | 'sd_localhost' | 'svg';

export interface ImageAiConfig {
  mode: ImageAiMode;
  sdUrl: string;
}

const STORAGE_KEY = 'olx_perekup_imageai_v1';

export function loadImageAiConfig(): ImageAiConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    mode: 'pollinations',
    sdUrl: 'http://localhost:7860',
  };
}

export function saveImageAiConfig(cfg: ImageAiConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {}
}

/**
 * Генерирует реалистичную картинку товара по выбранному движку Image AI.
 * Возвращает data URL или HTTPS URL (с надёжным откатом на SVG при ошибке/офлайне).
 */
export async function generateAiProductImage(
  product: Pick<ProductDef, 'id' | 'name' | 'brand' | 'kind' | 'color' | 'accent' | 'specs'>,
  cfg: ImageAiConfig = loadImageAiConfig()
): Promise<{ url: string; source: ImageAiMode }> {
  const prompt = `clean product photography of ${product.name} ${product.brand || ''} ${product.kind}, minimal light gray studio background, sharp focus, commercial e-commerce photo, no text, no watermark`;

  if (cfg.mode === 'sd_localhost') {
    const base = cfg.sdUrl.trim().replace(/\/+$/, '');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
      const res = await fetch(`${base}/sdapi/v1/txt2img`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          prompt,
          negative_prompt: 'blurry, text, watermark, low quality, cropped, distorted',
          steps: 12,
          width: 384,
          height: 384,
          cfg_scale: 5,
        }),
      });
      if (!res.ok) throw new Error(`SD HTTP ${res.status}`);
      const data = await res.json();
      const b64 = data?.images?.[0];
      if (b64) {
        return { url: `data:image/png;base64,${b64}`, source: 'sd_localhost' };
      }
    } catch {
      // fallback to SVG below
    } finally {
      clearTimeout(timer);
    }
  }

  if (cfg.mode === 'pollinations' && typeof navigator !== 'undefined' && navigator.onLine !== false) {
    const seed = Math.abs(
      (product.name || 'olx').split('').reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)
    ) % 99999;
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=768&height=768&seed=${seed}`;
    return { url, source: 'pollinations' };
  }

  return { url: svgToDataUrl(generateProductSvg(product)), source: 'svg' };
}
