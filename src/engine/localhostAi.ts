/**
 * Подключение к реальному локальному серверу ИИ (localhost / LAN):
 * Ollama (:11434), llama.cpp llama-server (:8080), LM Studio (:1234),
 * или любой OpenAI-совместимый сервер на телефоне (Termux) или ПК по Wi-Fi.
 */

export type LocalhostBackend = 'ollama' | 'llamacpp' | 'lmstudio' | 'custom';

export interface LocalhostConfig {
  enabled: boolean;
  backend: LocalhostBackend;
  url: string;
  model: string;
  availableModels: string[];
}

const STORAGE_KEY = 'olx_perekup_localhost_v1';

export const LOCALHOST_PRESETS: { id: LocalhostBackend; label: string; url: string; defaultModel: string }[] = [
  { id: 'ollama', label: 'Ollama (:11434)', url: 'http://localhost:11434', defaultModel: 'qwen2.5:0.5b' },
  { id: 'llamacpp', label: 'llama.cpp (:8080)', url: 'http://localhost:8080', defaultModel: 'local-model' },
  { id: 'lmstudio', label: 'LM Studio (:1234)', url: 'http://localhost:1234', defaultModel: 'local-model' },
  { id: 'custom', label: 'Свой URL / Wi-Fi', url: 'http://192.168.0.100:11434', defaultModel: 'qwen2.5:0.5b' },
];

export const TERMUX_SETUP_COMMAND = `# Установка и запуск ИИ прямо на Android (в Termux)
pkg update -y && pkg install -y llama-cpp wget
wget -O model.gguf "https://huggingface.co/lmstudio-community/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf"
llama-server -m model.gguf --host 127.0.0.1 --port 8080 -c 2048`;

export function loadLocalhostConfig(): LocalhostConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    enabled: false,
    backend: 'llamacpp',
    url: 'http://localhost:8080',
    model: 'local-model',
    availableModels: [],
  };
}

export function saveLocalhostConfig(cfg: LocalhostConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {}
}

function cleanUrl(u: string): string {
  return u.trim().replace(/\/+$/, '');
}

/**
 * Проверяет доступность localhost сервера и возвращает список доступных моделей.
 */
export async function testLocalhostServer(cfg: LocalhostConfig): Promise<{ ok: boolean; models: string[]; message: string }> {
  const base = cleanUrl(cfg.url);
  if (!base) return { ok: false, models: [], message: 'Укажи адрес сервера' };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  try {
    if (cfg.backend === 'ollama') {
      const res = await fetch(`${base}/api/tags`, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const models: string[] = (data?.models || []).map((m: any) => String(m.name || m.model)).filter(Boolean);
      return {
        ok: true,
        models,
        message: models.length ? `Ollama онлайн! Моделей: ${models.length}` : 'Ollama онлайн, но моделей пока нет (ollama pull qwen2.5:0.5b).',
      };
    }

    const res = await fetch(`${base}/v1/models`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const models: string[] = (data?.data || []).map((m: any) => String(m.id)).filter(Boolean);
    return {
      ok: true,
      models,
      message: models.length ? `Сервер онлайн! Модель: ${models[0]}` : 'Сервер отвечает (OpenAI API).',
    };
  } catch (err: any) {
    const reason =
      err?.name === 'AbortError'
        ? 'Таймаут (сервер не отвечает)'
        : err?.message || 'Нет соединения';
    return {
      ok: false,
      models: [],
      message: `Не удалось подключиться к ${base}: ${reason}. Убедись, что сервер запущен (например в Termux или на ПК).`,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Отправляет запрос к localhost-серверу ИИ (Ollama или OpenAI-совместимый API).
 */
export async function askLocalhostAi(cfg: LocalhostConfig, systemPrompt: string, userMessage: string): Promise<string> {
  const base = cleanUrl(cfg.url);
  if (!base) throw new Error('Не указан URL localhost');

  if (cfg.backend === 'ollama') {
    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: cfg.model || 'qwen2.5:0.5b',
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = await res.json();
    const txt = data?.message?.content?.trim();
    if (!txt) throw new Error('Пустой ответ от Ollama');
    return txt;
  }

  const res = await fetch(`${base}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: cfg.model || 'local-model',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 320,
    }),
  });
  if (!res.ok) throw new Error(`Localhost HTTP ${res.status}`);
  const data = await res.json();
  const txt = data?.choices?.[0]?.message?.content?.trim();
  if (!txt) throw new Error('Пустой ответ от сервера');
  return txt;
}
