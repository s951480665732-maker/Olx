import JSZip from 'jszip';
import { InstalledMod, ModLogEntry, ProductCategory, ProductDef, ThemeId } from '../types';

const MODS_KEY = 'olx_perekup_mods_v1';
const LOGS_KEY = 'olx_perekup_mod_logs_v1';
const CRASH_FLAG_KEY = 'olx_perekup_crash_flag';

export function loadMods(): InstalledMod[] {
  try {
    const raw = localStorage.getItem(MODS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveMods(mods: InstalledMod[]): void {
  try {
    localStorage.setItem(MODS_KEY, JSON.stringify(mods));
  } catch {}
}

export function loadModLogs(): ModLogEntry[] {
  try {
    const raw = localStorage.getItem(LOGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function appendModLog(entry: Omit<ModLogEntry, 'id' | 'timestamp'>): ModLogEntry {
  const full: ModLogEntry = {
    ...entry,
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleString('ru-RU'),
  };
  const existing = loadModLogs();
  const next = [full, ...existing].slice(0, 120);
  try {
    localStorage.setItem(LOGS_KEY, JSON.stringify(next));
  } catch {}
  return full;
}

export function clearModLogs(): void {
  try { localStorage.removeItem(LOGS_KEY); } catch {}
}

export function setCrashFlag(modId: string, modName: string, message: string, stack?: string): void {
  try {
    localStorage.setItem(
      CRASH_FLAG_KEY,
      JSON.stringify({ modId, modName, message, stack, time: new Date().toISOString() })
    );
  } catch {}
  appendModLog({ level: 'crash', modId, modName, message, stack });
}

export function getCrashFlag(): { modId: string; modName: string; message: string; stack?: string; time: string } | null {
  try {
    const raw = localStorage.getItem(CRASH_FLAG_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearCrashFlag(): void {
  try { localStorage.removeItem(CRASH_FLAG_KEY); } catch {}
}

/**
 * Parses a .zip mod archive containing manifest.json, main.js (or index.js), and optional style.css
 */
export async function importModFromZip(file: File): Promise<InstalledMod> {
  const zip = await JSZip.loadAsync(file);
  const manifestFile = zip.file('manifest.json') || zip.file(/manifest\.json$/i)[0];
  let manifest: any = {
    id: `mod_${Date.now()}`,
    name: file.name.replace(/\.zip$/i, ''),
    version: '1.0.0',
    author: 'Игрок',
    description: 'Загружен из ZIP-архива',
  };
  if (manifestFile) {
    try {
      manifest = { ...manifest, ...JSON.parse(await manifestFile.async('string')) };
    } catch (e: any) {
      appendModLog({ level: 'warn', modName: file.name, message: `Ошибка чтения manifest.json: ${e.message}` });
    }
  }

  const jsFile =
    zip.file(manifest.entry || 'main.js') ||
    zip.file('index.js') ||
    zip.file(/\.js$/i)[0];
  const cssFile = zip.file('style.css') || zip.file(/\.css$/i)[0];

  const code = jsFile ? await jsFile.async('string') : '// Нет JS файла в архиве';
  const css = cssFile ? await cssFile.async('string') : undefined;

  const mod: InstalledMod = {
    id: String(manifest.id || `mod_${Date.now()}`),
    name: String(manifest.name || file.name),
    version: String(manifest.version || '1.0.0'),
    author: String(manifest.author || 'Игрок'),
    description: String(manifest.description || 'Пользовательский мод'),
    enabled: true,
    source: 'zip',
    code,
    css,
    manifestJson: JSON.stringify(manifest, null, 2),
    addedAt: Date.now(),
  };

  appendModLog({ level: 'info', modId: mod.id, modName: mod.name, message: `Импортирован мод из ZIP: ${file.name}` });
  return mod;
}

/**
 * Exports any mod (e.g., AI-created or manually written) as a real downloadable .zip archive!
 */
export async function exportModToZip(mod: InstalledMod): Promise<Blob> {
  const zip = new JSZip();
  zip.file(
    'manifest.json',
    JSON.stringify(
      {
        id: mod.id,
        name: mod.name,
        version: mod.version,
        author: mod.author,
        description: mod.description,
        entry: 'main.js',
      },
      null,
      2
    )
  );
  zip.file('main.js', mod.code || '');
  if (mod.css) zip.file('style.css', mod.css);
  return zip.generateAsync({ type: 'blob' });
}

export interface ModRuntimeBridge {
  addMoney: (amount: number, reason?: string) => void;
  addProduct: (product: ProductDef) => void;
  addCategory: (cat: ProductCategory) => void;
  addToast: (msg: string) => void;
  setTheme: (theme: ThemeId) => void;
  openTab: (tab: string) => void;
  getState: () => any;
  mutateState: (fn: (state: any) => any) => void;
  registerCustomApp: (app: { id: string; name: string; subtitle: string; icon: string; color: string; html: string }) => void;
}

/**
 * Executes enabled mods safely with full game control API (`window.OlxModAPI`).
 * If a mod throws, captures full logs & triggers Safe Mode recovery.
 */
export function runEnabledMods(
  mods: InstalledMod[],
  bridge: ModRuntimeBridge,
  safeMode: boolean
): { crashed: InstalledMod | null; error?: string; stack?: string } {
  // Remove previously injected mod styles
  document.querySelectorAll('style[data-olx-mod]').forEach((el) => el.remove());

  if (safeMode) {
    appendModLog({ level: 'warn', message: 'Безопасный режим: моды не запущены.' });
    return { crashed: null };
  }

  for (const mod of mods) {
    if (!mod.enabled) continue;
    try {
      if (mod.css) {
        const styleEl = document.createElement('style');
        styleEl.setAttribute('data-olx-mod', mod.id);
        styleEl.textContent = mod.css;
        document.head.appendChild(styleEl);
      }

      const api = {
        ...bridge,
        modId: mod.id,
        modName: mod.name,
        log: (msg: string) => appendModLog({ level: 'info', modId: mod.id, modName: mod.name, message: String(msg) }),
        injectCSS: (cssText: string) => {
          const styleEl = document.createElement('style');
          styleEl.setAttribute('data-olx-mod', `${mod.id}_dyn`);
          styleEl.textContent = cssText;
          document.head.appendChild(styleEl);
        },
        setHeaderBadge: (text: string) => {
          let badge = document.getElementById('olx-mod-badge');
          if (!badge) {
            badge = document.createElement('div');
            badge.id = 'olx-mod-badge';
            badge.style.cssText = 'position:fixed;top:4px;left:50%;transform:translateX(-50%);background:#ffd166;color:#111;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;z-index:9999;pointer-events:none;';
            document.body.appendChild(badge);
          }
          badge.textContent = text;
        },
      };

      (window as any).OlxModAPI = api;
      // Execute mod code with full API access inside a guarded Function
      const runner = new Function('api', 'OlxModAPI', `"use strict";\n${mod.code}`);
      runner(api, api);
      appendModLog({ level: 'info', modId: mod.id, modName: mod.name, message: `Мод «${mod.name}» успешно запущен.` });
    } catch (err: any) {
      const message = err?.message || String(err);
      const stack = err?.stack;
      setCrashFlag(mod.id, mod.name, message, stack);
      return { crashed: mod, error: message, stack };
    }
  }
  return { crashed: null };
}

/**
 * Generates a working sample mod code string from a prompt for the local AI mod builder.
 */
export function generateModCodeFromPrompt(prompt: string): { name: string; description: string; code: string; css: string } {
  const p = prompt.toLowerCase();
  const isGold = p.includes('золот') || p.includes('богат') || p.includes('gold');
  const isNeon = p.includes('неон') || p.includes('кибер') || p.includes('neon');
  const isMoney = p.includes('деньг') || p.includes('бонус') || p.includes('миллион') || p.includes('кэш');
  const isTv = p.includes('тв') || p.includes('телевизор') || p.includes('дрон') || p.includes('ноут');

  const name = isGold
    ? 'Золотая Империя'
    : isNeon
    ? 'Неон Киберпанк'
    : isMoney
    ? 'Стартовый Буст'
    : `AI Мод: ${prompt.slice(0, 26)}`;

  const css = isGold
    ? `/* Золотой стиль от ИИ */\n:root { --accent: #ffd166 !important; --border: #594414 !important; }\n.app-shell { box-shadow: inset 0 0 60px rgba(255,209,102,0.06); }`
    : isNeon
    ? `/* Неон стиль от ИИ */\n:root { --accent: #4df0ff !important; --bg: #050510 !important; --surface: #0e1026 !important; }`
    : `/* Лёгкая кастомизация мода */\n.day-pill { border-color: var(--accent) !important; }`;

  const code = `// Сгенерировано локальным ИИ по запросу: "${prompt.replace(/"/g, "'")}"
api.log("Активирован мод: ${name}");
api.setHeaderBadge("MOD: ${name.slice(0, 14)}");
api.addToast("Мод «${name}» включён!");
${isMoney ? `api.addMoney(2500, "Бонус от мода ${name}");` : ''}
${isTv ? `api.addCategory({ id: "ai_drones", name: "Дроны и гаджеты", kind: "custom", isCustom: true });
api.addProduct({
  id: "ai_mod_item_" + Date.now(),
  name: "DJI Mini 4 Pro Fly More",
  brand: "DJI",
  categoryId: "ai_drones",
  kind: "custom",
  basePrice: 36500,
  color: "#cbd5e1",
  accent: "#38bdf8",
  specs: "4K HDR, 34 мин полёта",
  isCustom: true
});` : ''}
api.registerCustomApp({
  id: "mod_panel_${Date.now().toString(36)}",
  name: "${name.slice(0, 12)}",
  subtitle: "от локального ИИ",
  icon: "✨",
  color: "#ffd166",
  html: "<div style='padding:8px'><h3>${name}</h3><p>Этот мини-апп создан модом! Полный доступ к игре через <code>window.OlxModAPI</code>.</p></div>"
});`;

  return {
    name,
    description: `Сгенерировано ИИ по промпту: ${prompt}`,
    code,
    css,
  };
}
