import React, { useState } from 'react';
import { Download, AlertTriangle, Mic, Sparkles, X } from 'lucide-react';
import { LOCAL_AI_MODELS } from '../engine/localAi';
import { VOICE_MODELS } from '../engine/voice';

interface Props {
  selectedAiId: string;
  selectedVoiceId: string;
  onSelectAi: (id: string) => void;
  onSelectVoice: (id: string) => void;
  onDownload: (includeAi: boolean, includeVoice: boolean) => void;
  onDecline: () => void;
}

export const DownloadModal: React.FC<Props> = ({
  selectedAiId,
  selectedVoiceId,
  onSelectAi,
  onSelectVoice,
  onDownload,
  onDecline,
}) => {
  const [includeAi, setIncludeAi] = useState(true);
  const [includeVoice, setIncludeVoice] = useState(true);
  const [showRefuseConfirm, setShowRefuseConfirm] = useState(false);

  const aiModel = LOCAL_AI_MODELS.find((m) => m.id === selectedAiId) || LOCAL_AI_MODELS[0];
  const voiceModel = VOICE_MODELS.find((m) => m.id === selectedVoiceId) || VOICE_MODELS[0];
  const totalMB = (includeAi ? aiModel.sizeMB : 0) + (includeVoice ? voiceModel.sizeMB : 0);

  return (
    <div className="modal-backdrop center">
      <div className="modal-sheet center">
        <div className="modal-header">
          <div className="gap-8">
            <Sparkles size={20} color="var(--accent)" />
            <strong>Компоненты локального ИИ</strong>
          </div>
          <button className="icon-btn" onClick={() => setShowRefuseConfirm(true)} aria-label="Отказаться">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          {!showRefuseConfirm ? (
            <>
              <p className="card-sub">
                Для полной работы «Оликс Перекуп» без интернета можно скачать умную локальную нейросеть и распознаватель голоса.
                Игра точно покажет, сколько они весят.
              </p>

              <div className="card" style={{ background: 'var(--surface-2)' }}>
                <div className="row-between mb-8">
                  <label className="gap-8" style={{ cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={includeAi}
                      onChange={(e) => setIncludeAi(e.target.checked)}
                    />
                    <span className="bold">Локальная нейросеть (LLM)</span>
                  </label>
                  <span className="tag accent">{aiModel.sizeMB} МБ</span>
                </div>
                <select
                  className="input"
                  value={selectedAiId}
                  onChange={(e) => onSelectAi(e.target.value)}
                  disabled={!includeAi}
                >
                  {LOCAL_AI_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.sizeMB} МБ ({m.quality})
                    </option>
                  ))}
                </select>
                <p className="tiny muted mt-8">{aiModel.description}</p>
              </div>

              <div className="card" style={{ background: 'var(--surface-2)' }}>
                <div className="row-between mb-8">
                  <label className="gap-8" style={{ cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={includeVoice}
                      onChange={(e) => setIncludeVoice(e.target.checked)}
                    />
                    <span className="bold gap-8">
                      <Mic size={14} /> Распознаватель голоса
                    </span>
                  </label>
                  <span className="tag green">{voiceModel.sizeMB} МБ</span>
                </div>
                <select
                  className="input"
                  value={selectedVoiceId}
                  onChange={(e) => onSelectVoice(e.target.value)}
                  disabled={!includeVoice}
                >
                  {VOICE_MODELS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} — {v.sizeMB} МБ ({v.language})
                    </option>
                  ))}
                </select>
                <p className="tiny muted mt-8">{voiceModel.description}</p>
              </div>

              <div className="row-between mt-12 mb-8">
                <span className="muted small">Итого к скачиванию:</span>
                <span className="price-mono" style={{ fontSize: 16, color: 'var(--accent)' }}>
                  {totalMB >= 1000 ? `${(totalMB / 1024).toFixed(2)} ГБ` : `${totalMB} МБ`}
                </span>
              </div>

              <div className="gap-8 mt-12" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <button
                  className="btn-accent"
                  style={{ padding: 12 }}
                  onClick={() => onDownload(includeAi, includeVoice)}
                >
                  <Download size={16} />
                  {totalMB > 0 ? `Скачать и продолжить (${totalMB} МБ)` : 'Продолжить без загрузки'}
                </button>
                <button className="btn-surface" onClick={() => setShowRefuseConfirm(true)}>
                  Отказаться
                </button>
              </div>
            </>
          ) : (
            <div>
              <div className="gap-8 mb-8" style={{ color: 'var(--yellow)' }}>
                <AlertTriangle size={22} />
                <strong>Внимание: некоторые функции не будут работать</strong>
              </div>
              <p className="card-sub">
                Если отказаться от загрузки локальной нейросети и голосового пакета:
              </p>
              <ul className="small muted" style={{ lineHeight: 1.7, paddingLeft: 18 }}>
                <li>Офлайн-веса большой нейросети не будут загружены (останется встроенный облегчённый движок).</li>
                <li>Офлайн-распознавание голоса не будет работать (только встроенный микрофон браузера при наличии сети).</li>
                <li>Сложная генерация модов и товаров будет ограничена шаблонами (или нужен свой API-ключ в Настройках).</li>
              </ul>
              <p className="small muted mt-8">
                Вы всегда можете скачать модели позже в разделе <strong>Настройки</strong>.
              </p>
              <div className="gap-8 mt-12">
                <button className="btn-accent" style={{ flex: 1 }} onClick={() => setShowRefuseConfirm(false)}>
                  Вернуться к загрузке
                </button>
                <button className="btn-danger" style={{ flex: 1 }} onClick={onDecline}>
                  Всё равно отказаться
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
