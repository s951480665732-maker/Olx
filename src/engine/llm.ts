/**
 * Настоящая локальная нейросеть: llama.cpp в WebAssembly (библиотека wllama).
 * Файл модели скачивается один раз и остаётся в памяти приложения.
 * Саму библиотеку берём с CDN, поэтому при запуске ИИ нужен интернет.
 */
import { LocalAiModelInfo } from '../types';

const LIB = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm';

let engine: any = null;
let engineModelId = '';
let queue: Promise<unknown> = Promise.resolve();

/** Загрузка и ответы идут строго по очереди. */
function inTurn<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task, task);
  queue = next.catch(() => {});
  return next;
}

async function ensure(model: LocalAiModelInfo, onProgress?: (percent: number) => void) {
  if (engine && engineModelId === model.id) return engine;
  if (engine) {
    await engine.exit().catch(() => {});
    engine = null;
  }
  const lib: any = await import(/* @vite-ignore */ `${LIB}/index.js`);
  const next = new lib.Wllama({ default: `${LIB}/wasm/wllama.wasm` });
  try {
    await next.loadModelFromUrl(model.url, {
      n_ctx: 2048,
      n_gpu_layers: 0,
      progressCallback: ({ loaded, total }: { loaded: number; total: number }) => {
        if (total) onProgress?.(Math.min(100, Math.round((loaded / total) * 100)));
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

export function loadLocalModel(model: LocalAiModelInfo, onProgress?: (percent: number) => void): Promise<void> {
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
      temperature: 0.6,
    });
    const text = res?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('нейросеть вернула пустой ответ');
    return text;
  });
}
