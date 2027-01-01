/**
 * Проверка обновлений игры через GitHub Releases API.
 */
export const CURRENT_APP_VERSION = '1.2.0';
const REPO = 's951480665732-maker/Olx';

export interface UpdateCheckResult {
  hasUpdate: boolean;
  latestTag: string;
  currentVersion: string;
  releaseUrl: string;
  apkUrl?: string;
  zipUrl?: string;
  notes?: string;
  error?: string;
}

function parseVer(tag: string): number[] {
  return tag.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
}

function isNewer(latest: string, current: string): boolean {
  const a = parseVer(latest);
  const b = parseVer(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] || 0;
    const y = b[i] || 0;
    if (x > y) return true;
    if (x < y) return false;
  }
  return false;
}

export async function checkForUpdates(): Promise<UpdateCheckResult> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
    const data = await res.json();
    const latestTag = String(data?.tag_name || CURRENT_APP_VERSION);
    const assets: any[] = data?.assets || [];
    const apk = assets.find((a) => String(a.name).endsWith('.apk'));
    const zip = assets.find((a) => String(a.name).endsWith('.zip'));
    return {
      hasUpdate: isNewer(latestTag, CURRENT_APP_VERSION),
      latestTag,
      currentVersion: CURRENT_APP_VERSION,
      releaseUrl: String(data?.html_url || `https://github.com/${REPO}/releases`),
      apkUrl: apk?.browser_download_url,
      zipUrl: zip?.browser_download_url,
      notes: String(data?.body || '').slice(0, 400),
    };
  } catch (err: any) {
    return {
      hasUpdate: false,
      latestTag: CURRENT_APP_VERSION,
      currentVersion: CURRENT_APP_VERSION,
      releaseUrl: `https://github.com/${REPO}/releases`,
      error: err?.message || 'Нет подключения к GitHub',
    };
  }
}
