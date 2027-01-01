/**
 * Фото и видео из чатов лежат в IndexedDB, а не в localStorage:
 * там всего ~5 МБ, и несколько снимков ломали сохранение игры.
 */
import { useEffect, useState } from 'react';
import { ChatMedia } from '../types';

export const MAX_MEDIA = 50;
export const MAX_VIDEO_MB = 200;

const DB_NAME = 'olx_perekup_media';
const STORE = 'files';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

const newId = () => `md_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

async function put(blob: Blob): Promise<string> {
  const id = newId();
  await run('readwrite', (s) => s.put(blob, id));
  return id;
}

export async function clearMedia(): Promise<void> {
  try {
    await run('readwrite', (s) => s.clear());
  } catch {}
}

async function resize(file: Blob, maxSide: number, quality: number): Promise<Blob | null> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bmp.width * k));
    canvas.height = Math.max(1, Math.round(bmp.height * k));
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    return await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality));
  } catch {
    return null;
  }
}

export interface PreparedMedia {
  key: string;
  type: 'image' | 'video';
  full: Blob;
  thumb?: Blob;
}

/** Сжимает фото (и делает миниатюру), видео оставляет как есть. */
export async function prepareMedia(file: File): Promise<PreparedMedia> {
  if (file.type.startsWith('video/')) {
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`Видео больше ${MAX_VIDEO_MB} МБ`);
    return { key: newId(), type: 'video', full: file };
  }
  if (!file.type.startsWith('image/')) throw new Error('Это не фото и не видео');
  const thumb = (await resize(file, 360, 0.75)) || undefined;
  let full: Blob = file;
  if (file.type !== 'image/gif') {
    const small = await resize(file, 1600, 0.82);
    if (small && small.size < file.size) full = small;
  }
  return { key: newId(), type: 'image', full, thumb };
}

export async function storeMedia(item: PreparedMedia): Promise<ChatMedia> {
  const id = await put(item.full);
  const thumbId = item.thumb ? await put(item.thumb) : undefined;
  return { id, thumbId, type: item.type };
}

export function useBlobUrl(blob?: Blob): string | undefined {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url;
}

export function useStoredUrl(id?: string): string | undefined {
  const [blob, setBlob] = useState<Blob>();
  useEffect(() => {
    let alive = true;
    setBlob(undefined);
    if (id) {
      run<Blob | undefined>('readonly', (s) => s.get(id))
        .then((b) => alive && setBlob(b))
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, [id]);
  return useBlobUrl(blob);
}
