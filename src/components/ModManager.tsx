import React, { useRef, useState } from 'react';
import {
  Download,
  FileCode2,
  Play,
  Shield,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  appendModLog,
  clearModLogs,
  exportModToZip,
  generateModCodeFromPrompt,
  importModFromZip,
} from '../engine/modEngine';
import { InstalledMod, ModLogEntry } from '../types';

interface Props {
  mods: InstalledMod[];
  logs: ModLogEntry[];
  safeMode: boolean;
  onAddMod: (mod: InstalledMod) => void;
  onToggleMod: (id: string) => void;
  onDeleteMod: (id: string) => void;
  onRunMods: () => void;
  onToggleSafeMode: (safe: boolean) => void;
  onRefreshLogs: () => void;
  onToast: (msg: string) => void;
}

export const ModManager: React.FC<Props> = ({
  mods,
  logs,
  safeMode,
  onAddMod,
  onToggleMod,
  onDeleteMod,
  onRunMods,
  onToggleSafeMode,
  onRefreshLogs,
  onToast,
}) => {
  const [aiPrompt, setAiPrompt] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualCode, setManualCode] = useState(
    `// Полный доступ к игре через api / window.OlxModAPI\napi.addToast("Привет из моего мода!");\n`
  );
  const [manualCss, setManualCss] = useState('');
  const [tab, setTab] = useState<'list' | 'create' | 'logs'>('list');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleZipImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const mod = await importModFromZip(file);
      onAddMod(mod);
      onToast(`Мод «${mod.name}» импортирован из ZIP!`);
      onRefreshLogs();
    } catch (err: any) {
      appendModLog({ level: 'error', modName: file.name, message: `Ошибка ZIP: ${err.message}` });
      onToast(`Ошибка ZIP: ${err.message}`);
      onRefreshLogs();
    }
    e.target.value = '';
  };

  const handleDownloadZip = async (mod: InstalledMod) => {
    const blob = await exportModToZip(mod);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mod.name.replace(/[^\wа-яА-ЯёЁ-]+/g, '_')}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Скачан ZIP мода «${mod.name}»`);
  };

  const handleGenerateAiMod = () => {
    if (!aiPrompt.trim()) return;
    const gen = generateModCodeFromPrompt(aiPrompt);
    const mod: InstalledMod = {
      id: `ai_mod_${Date.now()}`,
      name: gen.name,
      version: '1.0.0',
      author: 'Local AI',
      description: gen.description,
      enabled: true,
      source: 'ai',
      code: gen.code,
      css: gen.css,
      addedAt: Date.now(),
    };
    onAddMod(mod);
    setAiPrompt('');
    setTab('list');
    onToast(`ИИ создал мод «${mod.name}»!`);
  };

  const handleSaveManual = () => {
    if (!manualName.trim()) {
      onToast('Укажи название мода');
      return;
    }
    const mod: InstalledMod = {
      id: `manual_${Date.now()}`,
      name: manualName.trim(),
      version: '1.0.0',
      author: 'Я',
      description: 'Написан вручную',
      enabled: true,
      source: 'manual',
      code: manualCode,
      css: manualCss || undefined,
      addedAt: Date.now(),
    };
    onAddMod(mod);
    setManualName('');
    setTab('list');
    onToast(`Мод «${mod.name}» сохранён!`);
  };

  return (
    <div>
      <div className="chip-row">
        <button className={`chip ${tab === 'list' ? 'active' : ''}`} onClick={() => setTab('list')}>
          Установлены ({mods.length})
        </button>
        <button className={`chip ${tab === 'create' ? 'active' : ''}`} onClick={() => setTab('create')}>
          Создать / ИИ
        </button>
        <button className={`chip ${tab === 'logs' ? 'active' : ''}`} onClick={() => setTab('logs')}>
          Логи ({logs.length})
        </button>
      </div>

      <div className="card" style={{ background: safeMode ? 'rgba(255,209,102,0.1)' : 'var(--surface-2)' }}>
        <div className="row-between">
          <div className="gap-8">
            <Shield size={17} color={safeMode ? 'var(--yellow)' : 'var(--green)'} />
            <div>
              <div className="small bold">Безопасный режим (без модов)</div>
              <div className="tiny muted">Защита, если какой-то мод вылетит</div>
            </div>
          </div>
          <button
            className={`switch ${safeMode ? 'on' : ''}`}
            onClick={() => onToggleSafeMode(!safeMode)}
            aria-label="Безопасный режим"
          />
        </div>
      </div>

      {tab === 'list' && (
        <>
          <div className="gap-8 mb-8">
            <input ref={fileRef} type="file" accept=".zip" hidden onChange={handleZipImport} />
            <button className="btn-accent" style={{ flex: 1 }} onClick={() => fileRef.current?.click()}>
              <Upload size={15} /> Импорт .zip мода
            </button>
            <button className="btn-green" onClick={onRunMods} title="Запустить включённые моды">
              <Play size={15} /> Применить
            </button>
          </div>

          <p className="tiny muted">
            Моды имеют полный контроль над игрой через <code>window.OlxModAPI</code> (деньги, товары, категории, CSS, темы, кастомные Apps).
            Подсказка для внимательных: в мире модов есть секрет <strong>MOD + MAKER</strong>.
          </p>

          {mods.length === 0 ? (
            <div className="empty-state">
              <h3>Модов пока нет</h3>
              <p className="small">Загрузи .zip архив или перейди в «Создать / ИИ».</p>
            </div>
          ) : (
            mods.map((m) => (
              <div key={m.id} className="card">
                <div className="row-between">
                  <div>
                    <div className="bold">{m.name} <span className="tiny muted">v{m.version}</span></div>
                    <div className="tiny muted">{m.author} · {m.source.toUpperCase()}</div>
                  </div>
                  <button
                    className={`switch ${m.enabled ? 'on' : ''}`}
                    onClick={() => onToggleMod(m.id)}
                    aria-label="Включить мод"
                  />
                </div>
                <p className="small muted mt-8">{m.description}</p>
                {m.lastError && <div className="tag red mb-8">Ошибка: {m.lastError}</div>}
                <div className="gap-6 mt-8">
                  <button className="btn-surface" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => handleDownloadZip(m)}>
                    <Download size={13} /> .zip
                  </button>
                  <button className="btn-danger" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => onDeleteMod(m.id)}>
                    <Trash2 size={13} /> Удалить
                  </button>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {tab === 'create' && (
        <>
          <div className="card">
            <div className="card-title gap-8"><Sparkles size={17} color="var(--accent)" /> Сгенерировать мод через ИИ</div>
            <p className="card-sub">Опиши идею — например: «золотая тема и бонус денег» или «неон + категория дронов».</p>
            <textarea
              className="input"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Промпт для ИИ..."
            />
            <button className="btn-accent mt-8" style={{ width: '100%' }} onClick={handleGenerateAiMod}>
              Создать и установить мод
            </button>
          </div>

          <div className="card">
            <div className="card-title gap-8"><FileCode2 size={17} color="var(--green)" /> Написать мод вручную</div>
            <input
              className="input mb-8"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              placeholder="Название мода"
            />
            <textarea
              className="input"
              style={{ fontFamily: 'var(--font-pixel)', fontSize: 12, minHeight: 110 }}
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
            />
            <textarea
              className="input mt-8"
              style={{ fontFamily: 'var(--font-pixel)', fontSize: 12, minHeight: 60 }}
              value={manualCss}
              onChange={(e) => setManualCss(e.target.value)}
              placeholder="Необязательный CSS (может полностью менять дизайн игры)..."
            />
            <button className="btn-green mt-8" style={{ width: '100%' }} onClick={handleSaveManual}>
              Сохранить мод
            </button>
          </div>
        </>
      )}

      {tab === 'logs' && (
        <div>
          <div className="row-between mb-8">
            <span className="small muted">Логи работы и вылетов модов</span>
            <button
              className="btn-surface"
              style={{ padding: '5px 10px', fontSize: 12 }}
              onClick={() => {
                clearModLogs();
                onRefreshLogs();
                onToast('Логи очищены');
              }}
            >
              Очистить
            </button>
          </div>
          {logs.length === 0 ? (
            <div className="empty-state"><h3>Логов нет</h3><p className="small">Всё работает стабильно.</p></div>
          ) : (
            <div className="code-block" style={{ maxHeight: 360 }}>
              {logs
                .map(
                  (l) =>
                    `${l.timestamp} [${l.level.toUpperCase()}]${l.modName ? ` (${l.modName})` : ''}: ${l.message}${
                      l.stack ? '\n' + l.stack : ''
                    }`
                )
                .join('\n\n')}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
