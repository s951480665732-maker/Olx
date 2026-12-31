import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { appendModLog, setCrashFlag } from './engine/modEngine';
import './index.css';

// Capture unhandled async rejections in mod logs
window.addEventListener('unhandledrejection', (event) => {
  appendModLog({
    level: 'error',
    message: `Unhandled rejection: ${event.reason?.message || String(event.reason)}`,
    stack: event.reason?.stack,
  });
});

class SafeErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    setCrashFlag('ui', 'UI / Мод', error.message, error.stack);
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, background: '#000', color: '#fff', minHeight: '100dvh', fontFamily: 'system-ui, sans-serif' }}>
          <h2 style={{ color: '#ff6b6b' }}>Сбой интерфейса</h2>
          <p style={{ color: '#9ca3af', fontSize: 14 }}>
            Логи сохранены. Можно перезапустить игру без модов (Безопасный режим).
          </p>
          <pre style={{ background: '#111', padding: 12, borderRadius: 12, overflow: 'auto', fontSize: 12 }}>
            {this.state.message}
          </pre>
          <button
            style={{ marginTop: 12, padding: '12px 18px', borderRadius: 12, border: 'none', background: '#4ed28a', color: '#06180f', fontWeight: 700 }}
            onClick={() => {
              try {
                const raw = localStorage.getItem('olx_perekup_save_v1');
                if (raw) {
                  const s = JSON.parse(raw);
                  s.safeMode = true;
                  localStorage.setItem('olx_perekup_save_v1', JSON.stringify(s));
                }
              } catch {}
              window.location.reload();
            }}
          >
            Запустить без модов (Безопасный режим)
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SafeErrorBoundary>
      <App />
    </SafeErrorBoundary>
  </React.StrictMode>
);
