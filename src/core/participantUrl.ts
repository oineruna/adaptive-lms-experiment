const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * 紛らわしい文字（0/O, 1/I/L）を除いた 6文字の匿名ランダム識別子を生成する（例：K7M4P2）
 */
export function generateParticipantCode(length = 6): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export interface RuntimeUrlContext {
  urlPid: string | null;
  devMode: boolean;
  adminMode: boolean;
  isLocalHost: boolean;
  /** 被験者向け直通モード（設定画面をスキップして同意画面から開始し，ID・担当者UIを隠す） */
  isParticipantDirectMode: boolean;
}

export function parseRuntimeUrlContext(): RuntimeUrlContext {
  if (typeof window === 'undefined') {
    return {
      urlPid: null,
      devMode: false,
      adminMode: false,
      isLocalHost: true,
      isParticipantDirectMode: false
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawPid = params.get('pid')?.trim() || null;
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const isDebugRoute =
    pathname === '/debug' || pathname === '/admin' || pathname === '/console';
  const devMode =
    isDebugRoute || params.get('dev') === '1' || params.get('dev') === 'true';
  const adminMode =
    isDebugRoute || params.get('admin') === '1' || params.get('admin') === 'true';
  const host = window.location.hostname;
  const isLocalHost =
    host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.endsWith('.local');

  const isAutoParam = Boolean(rawPid && rawPid.toLowerCase() === 'auto');
  const resolvedPid = isAutoParam ? null : rawPid;

  // オンライン本番環境（非localhost）で /debug・/admin・/console や ?admin=1 が無い場合，
  // または ?pid=...（auto含む）が明示された場合は自動的に被験者直通モード（同意画面直行・ID非表示）にする
  const isParticipantDirectMode = !adminMode && (isAutoParam || Boolean(resolvedPid) || !isLocalHost);

  return {
    urlPid: resolvedPid,
    devMode,
    adminMode,
    isLocalHost,
    isParticipantDirectMode
  };
}

export function syncParticipantIdToUrl(pid: string): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get('pid') === pid) return;
    url.searchParams.set('pid', pid);
    window.history.replaceState(null, '', url.toString());
  } catch {
    // ignore history errors in sandboxed frames
  }
}

export function buildParticipantShareUrl(
  pid?: string,
  options?: { dev?: boolean }
): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.pathname = '/';
  url.search = '';
  url.hash = '';
  url.searchParams.set('pid', pid || generateParticipantCode());
  if (options?.dev) {
    url.searchParams.set('dev', '1');
  }
  return url.toString();
}
