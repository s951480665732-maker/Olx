/**
 * Настоящая локальная нейросеть ПРЯМО ВНУТРИ приложения (без Termux и без CDN!).
 * Движок llama.cpp (wllama WebAssembly) вшит в сам APK и ZIP (./wllama/wllama.wasm).
 * Модель .gguf скачивается один раз с Hugging Face в память приложения (allowOffline: true)
 * и после этого отвечает прямо на телефоне даже без интернета!
 */
import { Wllama } from '@wllama/wllama';
import { LocalAiModelInfo } from '../types';

export interface LlmProgressInfo {
  percent: number;
  loadedMB: number;
  totalMB: number;
}

const WASM_URL = './wllama/wllama.wasm';

let engine: Wllama | null = null;
let engineModelId = '';
let queue: Promise<unknown> = Promise.resolve();

/** Загрузка и ответы идут строго по очереди. */
function inTurn<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task, task);
  queue = next.catch(() => {});
  return next;
}

async function ensure(
  model: LocalAiModelInfo,
  onProgress?: (percent: number, info?: LlmProgressInfo) => void
): Promise<Wllama> {
  if (engine && engineModelId === model.id) return engine;
  if (engine) {
    await engine.exit().catch(() => {});
    engine = null;
    engineModelId = '';
  }

  const next = new Wllama(
    { default: WASM_URL },
    {
      allowOffline: true,
      suppressNativeLog: true,
      skipVersionCheck: true,
      parallelDownloads: 2,
    }
  );

  try {
    await next.loadModelFromUrl(model.url, {
      n_ctx: 2048,
      n_gpu_layers: 0,
      progressCallback: ({ loaded, total }: { loaded: number; total: number }) => {
        if (total > 0) {
          const percent = Math.min(100, Math.round((loaded / total) * 100));
          onProgress?.(percent, {
            percent,
            loadedMB: Math.round(loaded / (1024 * 1024)),
            totalMB: Math.round(total / (1024 * 1024)),
          });
        }
      },
    });
  } catch (err) {
    await next.exit().catch(() => {});
    throw err;
  }

  engine = next;
  engineModelId = model.id;
  return next;
}

export function loadLocalModel(
  model: LocalAiModelInfo,
  onProgress?: (percent: number, info?: LlmProgressInfo) => void
): Promise<void> {
  return inTurn(async () => {
    await navigator.storage?.persist?.().catch(() => {});
    await ensure(model, onProgress);
  });
}

export function askLocalModel(model: LocalAiModelInfo, system: string, question: string): Promise<string> {
  return inTurn(async () => {
    const llm = await ensure(model);
    const res = await llm.createChatCompletion({
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: question },
      ],
      max_tokens: 256,
      temperature: 0.65,
    });
    const text = res?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('нейросеть вернула пустой ответ');
    return text;
  });
}

export function isLocalModelLoaded(modelId: string): boolean {
  return Boolean(engine && engineModelId === modelId);
}
