import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { useStoredUrl } from '../engine/media';
import { ChatMedia } from '../types';

const Cell: React.FC<{ item: ChatMedia; onOpen: () => void }> = ({ item, onOpen }) => {
  const url = useStoredUrl(item.thumbId || item.id);
  return (
    <button type="button" className="media-cell" onClick={onOpen} aria-label={item.type === 'video' ? 'Видео' : 'Фото'}>
      {url && item.type === 'image' && <img src={url} alt="" loading="lazy" />}
      {url && item.type === 'video' && <video src={`${url}#t=0.1`} preload="metadata" muted playsInline />}
      {item.type === 'video' && <span className="media-play"><Play size={18} /></span>}
    </button>
  );
};

const Viewer: React.FC<{ items: ChatMedia[]; start: number; onClose: () => void }> = ({ items, start, onClose }) => {
  const [index, setIndex] = useState(start);
  const touchX = useRef(0);
  const item = items[index];
  const url = useStoredUrl(item.id);
  const go = (step: number) => setIndex((i) => (i + step + items.length) % items.length);

  return (
    <div
      className="media-viewer"
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (item.type === 'image' && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="media-viewer-top">
        <span>{index + 1} / {items.length}</span>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть"><X size={22} /></button>
      </div>
      <div className="media-viewer-body">
        {url && item.type === 'image' && <img src={url} alt="" />}
        {url && item.type === 'video' && <video key={url} src={url} controls autoPlay playsInline />}
      </div>
      {items.length > 1 && (
        <div className="media-viewer-nav">
          <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label="Назад"><ChevronLeft size={26} /></button>
          <button type="button" className="icon-btn" onClick={() => go(1)} aria-label="Вперёд"><ChevronRight size={26} /></button>
        </div>
      )}
    </div>
  );
};

export const ChatMediaGrid: React.FC<{ items: ChatMedia[] }> = ({ items }) => {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="media-grid" style={{ gridTemplateColumns: `repeat(${Math.min(3, items.length)}, 76px)` }}>
        {items.map((m, i) => (
          <Cell key={m.id} item={m} onOpen={() => setOpen(i)} />
        ))}
      </div>
      {open !== null && <Viewer items={items} start={open} onClose={() => setOpen(null)} />}
    </>
  );
};
