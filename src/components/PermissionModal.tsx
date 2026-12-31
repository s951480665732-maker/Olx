import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { PendingPermissionRequest } from '../types';

interface Props {
  request: PendingPermissionRequest;
  onAllow: () => void;
  onDeny: () => void;
}

export const PermissionModal: React.FC<Props> = ({ request, onAllow, onDeny }) => {
  return (
    <div className="modal-backdrop center" style={{ zIndex: 200 }}>
      <div className="modal-sheet center" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <div className="gap-8">
            <ShieldCheck size={20} color="var(--green)" />
            <strong>Запрос разрешения от ИИ</strong>
          </div>
        </div>
        <div className="modal-body">
          <p className="bold" style={{ marginTop: 0, fontSize: 16 }}>
            Разрешить ИИ: {request.actionLabel}?
          </p>
          <p className="card-sub">{request.reason}</p>
          <p className="tiny muted">
            ИИ-помощник открывает разделы игры только после твоего подтверждения.
          </p>
          <div className="gap-8 mt-12">
            <button className="btn-green" style={{ flex: 1, padding: 11 }} onClick={onAllow}>
              Да, открыть
            </button>
            <button className="btn-surface" style={{ flex: 1, padding: 11 }} onClick={onDeny}>
              Нет, отмена
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
