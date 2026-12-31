import React from 'react';
import { AlertOctagon, Shield } from 'lucide-react';
import { ModLogEntry } from '../types';

interface Props {
  crashInfo: { modId: string; modName: string; message: string; stack?: string };
  logs: ModLogEntry[];
  onStartSafeMode: () => void;
  onDisableAndReload: () => void;
  onDismiss: () => void;
}

export const CrashOverlay: React.FC<Props> = ({
  crashInfo,
  logs,
  onStartSafeMode,
  onDisableAndReload,
  onDismiss,
}) => {
  return (
    <div className="modal-backdrop center" style={{ zIndex: 300 }}>
      <div className="modal-sheet center">
        <div className="modal-header">
          <div className="gap-8" style={{ color: 'var(--red)' }}>
            <AlertOctagon size={22} />
            <strong>Игра поймала ошибку мода</strong>
          </div>
        </div>
        <div className="modal-body">
          <p className="card-sub">
            Мод <strong>«{crashInfo.modName}»</strong> вызвал сбой. Прогресс игры не пострадал! Ниже сохранены логи ошибки.
          </p>
          <div className="code-block">
            {`[${crashInfo.modName}] ${crashInfo.message}\n${crashInfo.stack || ''}`}
          </div>
          {logs.length > 0 && (
            <div className="mt-12">
              <div className="tiny muted mb-8">Последние логи ({logs.length}):</div>
              <div className="code-block" style={{ maxHeight: 120 }}>
                {logs.slice(0, 8).map((l) => `${l.timestamp} [${l.level.toUpperCase()}] ${l.modName ? l.modName + ': ' : ''}${l.message}`).join('\n')}
              </div>
            </div>
          )}
          <div className="gap-8 mt-12" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <button className="btn-green" style={{ padding: 12 }} onClick={onStartSafeMode}>
              <Shield size={16} /> Запустить без модов (Безопасный режим)
            </button>
            <button className="btn-accent" style={{ padding: 11 }} onClick={onDisableAndReload}>
              Отключить только «{crashInfo.modName}»
            </button>
            <button className="btn-surface" onClick={onDismiss}>
              Закрыть и продолжить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
