import React, { useState } from 'react';
import { Check, Copy, Download, Image as ImageIcon, RefreshCw, Server } from 'lucide-react';
import {
  generateAiProductImage,
  ImageAiConfig,
  ImageAiMode,
  loadImageAiConfig,
  saveImageAiConfig,
} from '../engine/imageAi';
import {
  loadLocalhostConfig,
  LOCALHOST_PRESETS,
  LocalhostBackend,
  LocalhostConfig,
  saveLocalhostConfig,
  TERMUX_SETUP_COMMAND,
  testLocalhostServer,
} from '../engine/localhostAi';
import { checkForUpdates, CURRENT_APP_VERSION, UpdateCheckResult } from '../engine/updater';

interface Props {
  onToast: (msg: string) => void;
}

export const ExtraAiSettings: React.FC<Props> = ({ onToast }) => {
  const [lh, setLh] = useState<LocalhostConfig>(() => loadLocalhostConfig());
  const [lhStatus, setLhStatus] = useState<string>('');
  const [lhTesting, setLhTesting] = useState(false);

  const [imgCfg, setImgCfg] = useState<ImageAiConfig>(() => loadImageAiConfig());
  const [imgPreview, setImgPreview] = useState<string | null>(null);
  const [imgTesting, setImgTesting] = useState(false);

  const [upd, setUpd] = useState<UpdateCheckResult | null>(null);
  const [updChecking, setUpdChecking] = useState(false);
  const [copied, setCopied] = useState(false);

  const updateLh = (patch: Partial<LocalhostConfig>) => {
    setLh((prev) => {
      const next = { ...prev, ...patch };
      saveLocalhostConfig(next);
      return next;
    });
  };

  const updateImg = (patch: Partial<ImageAiConfig>) => {
    setImgCfg((prev) => {
      const next = { ...prev, ...patch };
      saveImageAiConfig(next);
      return next;
    });
  };

  const handleTestLh = async () => {
    setLhTesting(true);
    setLhStatus('Проверяю сервер...');
    const res = await testLocalhostServer(lh);
    setLhStatus(res.message);
    if (res.ok) {
      updateLh({
        enabled: true,
        availableModels: res.models,
        model: res.models[0] || lh.model,
      });
      onToast('Localhost ИИ подключён!');
    } else {
      onToast('Сервер не ответил');
    }
    setLhTesting(false);
  };

  const handleCopyTermux = () => {
    navigator.clipboard?.writeText(TERMUX_SETUP_COMMAND).catch(() => {});
    setCopied(true);
    onToast('Команда для Termux скопирована!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestImage = async () => {
    setImgTesting(true);
    try {
      const res = await generateAiProductImage(
        {
          id: 'test_img',
          name: 'iPhone 15 Pro Titanium',
          brand: 'Apple',
          kind: 'phone',
          color: '#8f8b82',
        },
        imgCfg
      );
      setImgPreview(res.url);
      onToast(
        res.source === 'pollinations'
          ? 'Сгенерировано через Pollinations!'
          : res.source === 'sd_localhost'
          ? 'Сгенерировано через SD Localhost!'
          : 'Показан офлайн SVG'
      );
    } finally {
      setImgTesting(false);
    }
  };

  const handleCheckUpdate = async () => {
    setUpdChecking(true);
    const res = await checkForUpdates();
    setUpd(res);
    setUpdChecking(false);
    if (res.error) onToast(`Ошибка: ${res.error}`);
    else if (res.hasUpdate) onToast(`Есть обновление: ${res.latestTag}!`);
    else onToast('У тебя последняя версия!');
  };

  return (
    <>
      {/* 1. Localhost AI Server Card */}
      <div className="card">
        <div className="row-between mb-8">
          <div className="card-title gap-8" style={{ margin: 0 }}>
            <Server size={17} color="var(--accent)" /> Localhost ИИ (на телефоне / ПК)
          </div>
          <button
            className={`switch ${lh.enabled ? 'on' : ''}`}
            onClick={() => updateLh({ enabled: !lh.enabled })}
            aria-label="Включить localhost ИИ"
          />
        </div>
        <p className="card-sub">
          Запусти настоящий локальный ИИ в Termux на телефоне (<code>llama-server</code>) или на ПК (<code>Ollama</code> / <code>LM Studio</code>) и подключи по адресу <code>localhost</code> или Wi-Fi!
        </p>

        <div className="chip-row mb-8">
          {LOCALHOST_PRESETS.map((p) => (
            <button
              key={p.id}
              className={`chip ${lh.backend === p.id ? 'active' : ''}`}
              onClick={() =>
                updateLh({
                  backend: p.id as LocalhostBackend,
                  url: p.url,
                  model: p.defaultModel,
                })
              }
            >
              {p.label}
            </button>
          ))}
        </div>

        <input
          className="input mb-8"
          value={lh.url}
          onChange={(e) => updateLh({ url: e.target.value })}
          placeholder="http://localhost:8080"
        />

        {lh.availableModels.length > 0 ? (
          <select
            className="input mb-8"
            value={lh.model}
            onChange={(e) => updateLh({ model: e.target.value })}
          >
            {lh.availableModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        ) : (
          <input
            className="input mb-8"
            value={lh.model}
            onChange={(e) => updateLh({ model: e.target.value })}
            placeholder="Имя модели (например qwen2.5:0.5b)"
          />
        )}

        <button className="btn-accent" style={{ width: '100%' }} disabled={lhTesting} onClick={handleTestLh}>
          {lhTesting ? 'Проверка...' : 'Проверить подключение'}
        </button>

        {lhStatus && <p className="tiny muted mt-8">{lhStatus}</p>}

        <div className="mt-12">
          <div className="row-between mb-8">
            <span className="tiny muted bold">Команда запуска на Android (Termux):</span>
            <button className="btn-surface" style={{ padding: '4px 9px', fontSize: 11 }} onClick={handleCopyTermux}>
              {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Скопировано' : 'Копировать'}
            </button>
          </div>
          <div className="code-block" style={{ fontSize: 10.5, maxHeight: 110 }}>
            {TERMUX_SETUP_COMMAND}
          </div>
          <div className="tiny muted mt-8">
            Примечание: новые сборки <code>llama-server</code> иногда используют порт <code>9931</code> — в команде выше явно задан <code>--port 8080</code>.
          </div>
        </div>
      </div>

      {/* 2. Dedicated Image AI Card */}
      <div className="card">
        <div className="card-title gap-8">
          <ImageIcon size={17} color="var(--pink)" /> ИИ для картинок (отдельный)
        </div>
        <p className="card-sub">
          Выбирай, как ИИ рисует фото для новых товаров: бесплатно через облачный <strong>Pollinations</strong> (без ключа, 768×768), через локальный <strong>Stable Diffusion (:7860)</strong> или мгновенным <strong>SVG кодом</strong>.
        </p>

        <select
          className="input mb-8"
          value={imgCfg.mode}
          onChange={(e) => updateImg({ mode: e.target.value as ImageAiMode })}
        >
          <option value="pollinations">Pollinations.ai — бесплатно, без ключа (нужен инет)</option>
          <option value="sd_localhost">SD WebUI / Automatic1111 (localhost:7860)</option>
          <option value="svg">Встроенный SVG кодом (мгновенно, офлайн)</option>
        </select>

        {imgCfg.mode === 'sd_localhost' && (
          <>
            <input
              className="input mb-8"
              value={imgCfg.sdUrl}
              onChange={(e) => updateImg({ sdUrl: e.target.value })}
              placeholder="http://localhost:7860"
            />
            <p className="tiny muted mb-8">
              Совет для телефона: компактная 1-шаговая модель <code>SDXS-512 Q8_0 GGUF</code> (683 МБ) через <code>stable-diffusion.cpp</code>.
            </p>
          </>
        )}

        <button className="btn-surface" style={{ width: '100%' }} disabled={imgTesting} onClick={handleTestImage}>
          {imgTesting ? 'Генерация...' : 'Протестировать картинку'}
        </button>

        {imgPreview && (
          <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center' }}>
            <img
              src={imgPreview}
              alt="AI preview"
              style={{ width: 140, height: 140, objectFit: 'cover', borderRadius: 14, border: '1px solid var(--border)', background: '#f5f7fa' }}
            />
          </div>
        )}
      </div>

      {/* 3. Auto-Updater Card */}
      <div className="card">
        <div className="card-title gap-8">
          <RefreshCw size={17} color="var(--green)" /> Обновление игры
        </div>
        <p className="card-sub">
          Текущая версия: <strong>v{CURRENT_APP_VERSION}</strong>. Проверка свежих сборок APK и ZIP прямо с GitHub Releases.
        </p>

        <button className="btn-green" style={{ width: '100%' }} disabled={updChecking} onClick={handleCheckUpdate}>
          <RefreshCw size={15} /> {updChecking ? 'Проверяю...' : 'Проверить обновление'}
        </button>

        {upd && (
          <div className="mt-12" style={{ background: 'var(--surface-2)', padding: 10, borderRadius: 12, border: '1px solid var(--border)' }}>
            {upd.error ? (
              <div className="small" style={{ color: 'var(--red)' }}>Ошибка: {upd.error}</div>
            ) : upd.hasUpdate ? (
              <>
                <div className="bold small" style={{ color: 'var(--green)' }}>
                  Доступна новая версия: {upd.latestTag}!
                </div>
                <div className="gap-8 mt-8">
                  {upd.apkUrl && (
                    <a className="btn-accent" style={{ flex: 1, textDecoration: 'none' }} href={upd.apkUrl} target="_blank" rel="noreferrer">
                      <Download size={14} /> Скачать APK
                    </a>
                  )}
                  {upd.zipUrl && (
                    <a className="btn-surface" style={{ flex: 1, textDecoration: 'none' }} href={upd.zipUrl} target="_blank" rel="noreferrer">
                      <Download size={14} /> ZIP
                    </a>
                  )}
                </div>
              </>
            ) : (
              <div className="small muted">
                У тебя актуальная версия ({upd.latestTag}).{' '}
                <a style={{ color: 'var(--accent)' }} href={upd.releaseUrl} target="_blank" rel="noreferrer">
                  Открыть релиз
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};
