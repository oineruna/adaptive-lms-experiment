import { buildCanonicalSessionExport } from './sessionEngine';
import type { ExperimentSession } from '../types/experiment';

export type UploadState = 'idle' | 'uploading' | 'uploaded' | 'local-only' | 'error';

export interface UploadResult {
  state: UploadState;
  target: 'vercel-blob' | 'supabase' | 'webhook' | 'local';
  message: string;
}

const LOCAL_BACKUP_KEY = 'adaptive-ui-submitted-backups-v1';

type UploadPayload = ReturnType<typeof buildCanonicalSessionExport> & {
  is_note_update?: boolean;
};

const MAX_LOCAL_BACKUPS = 3;

function saveLocalBackup(payload: UploadPayload) {
  try {
    const raw = localStorage.getItem(LOCAL_BACKUP_KEY);
    const list: Record<string, UploadPayload> = raw ? JSON.parse(raw) : {};
    list[payload.session_id] = payload;
    // 同一PCで連続実施しても localStorage 5MB 上限を超えないよう最新数件のみ保持
    const entries = Object.entries(list).sort((a, b) =>
      String(b[1].finished_at_iso ?? '').localeCompare(String(a[1].finished_at_iso ?? ''))
    );
    const trimmed = Object.fromEntries(entries.slice(0, MAX_LOCAL_BACKUPS));
    localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(trimmed));
  } catch {
    // 容量超過時は最新1件のみでの保存を試行
    try {
      localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify({ [payload.session_id]: payload }));
    } catch {
      // ignore quota limits
    }
  }
}

function pruneUploadedBackup(sessionId: string) {
  try {
    const raw = localStorage.getItem(LOCAL_BACKUP_KEY);
    if (!raw) return;
    const list: Record<string, UploadPayload> = JSON.parse(raw);
    if (sessionId in list) {
      delete list[sessionId];
      localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore storage errors
  }
}

function isLocalDevHost(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.endsWith('.local');
}

export function hasConfiguredRemoteEndpoint(): boolean {
  const env = import.meta.env;
  const hasSupabase = Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY);
  const hasWebhook = Boolean(env.VITE_RESULT_WEBHOOK_URL);
  const isHostedHttp =
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    !window.location.hostname.includes('localhost');
  return isHostedHttp || hasSupabase || hasWebhook;
}

export async function uploadSessionResult(
  session: ExperimentSession,
  options?: { isNoteUpdate?: boolean }
): Promise<UploadResult> {
  const payload: UploadPayload = {
    ...buildCanonicalSessionExport(session),
    is_note_update: Boolean(options?.isNoteUpdate)
  };

  // 万一の通信障害に備えて端末側にも必ずバックアップを残す
  saveLocalBackup(payload);

  // 1. まず同一オリジンの Vercel Blob 自動保存 API（/api/submit）へ送信
  const isLocal = isLocalDevHost();
  let vercelErrorMsg: string | null = null;
  try {
    const res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (res.ok && contentType.includes('application/json')) {
      const json = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      if (json?.ok) {
        pruneUploadedBackup(payload.session_id);
        return {
          state: 'uploaded',
          target: 'vercel-blob',
          message: '回答データのサーバ自動保存（Vercel Blob）が完了しました．'
        };
      }
    }
    if (res.status === 409) {
      pruneUploadedBackup(payload.session_id);
      return {
        state: 'uploaded',
        target: 'vercel-blob',
        message: 'この回答はすでにサーバへ記録済みです（重複送信は防止されました）．'
      };
    }
    // 本番環境での 4xx/5xx（413・400・429・500・503 等）は成功扱いにせず確実にエラーを返す
    if (!isLocal || (res.status >= 500 && contentType.includes('application/json'))) {
      const errJson = contentType.includes('application/json')
        ? ((await res.json().catch(() => null)) as { error?: string } | null)
        : null;
      vercelErrorMsg = `サーバ保存に失敗しました（HTTP ${res.status}${errJson?.error ? `：${errJson.error.slice(0, 60)}` : ''}）．再送信するか，下のボタンから結果 JSON を保存してください．`;
    }
  } catch {
    if (!isLocal) {
      vercelErrorMsg =
        'ネットワーク接続エラーのためサーバへ保存できませんでした．通信を確認して再送信するか，下のボタンから結果 JSON を保存してください．';
    }
  }

  // 2. 任意フォールバック：Supabase / Webhook が設定されていればそちらへ送信
  const env = import.meta.env;
  const supabaseUrl = env.VITE_SUPABASE_URL?.trim();
  const supabaseKey = env.VITE_SUPABASE_ANON_KEY?.trim();
  const supabaseTable = env.VITE_SUPABASE_TABLE?.trim() || 'experiment_sessions';
  const webhookUrl = env.VITE_RESULT_WEBHOOK_URL?.trim();

  if (supabaseUrl && supabaseKey) {
    try {
      const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/${supabaseTable}?on_conflict=session_id`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => String(res.status));
        return {
          state: 'error',
          target: 'supabase',
          message: `送信時に一時的なエラーが発生しました（端末にバックアップ済み：${errText.slice(0, 60)}）．`
        };
      }
      return {
        state: 'uploaded',
        target: 'supabase',
        message: '回答データのサーバ自動送信が完了しました．'
      };
    } catch {
      return {
        state: 'error',
        target: 'supabase',
        message: 'ネットワーク接続に失敗しましたが，回答データは端末内に安全にバックアップされています．'
      };
    }
  }

  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        return {
          state: 'error',
          target: 'webhook',
          message: `送信時に一時的なエラーが発生しました（HTTP ${res.status}・端末にバックアップ済み）．`
        };
      }
      return {
        state: 'uploaded',
        target: 'webhook',
        message: '回答データのサーバ自動送信が完了しました．'
      };
    } catch {
      return {
        state: 'error',
        target: 'webhook',
        message: 'ネットワーク接続に失敗しましたが，回答データは端末内に安全にバックアップされています．'
      };
    }
  }

  if (vercelErrorMsg) {
    return {
      state: 'error',
      target: 'vercel-blob',
      message: vercelErrorMsg
    };
  }

  return {
    state: 'local-only',
    target: 'local',
    message: '回答データをこの端末に安全に記録しました（ローカル検証環境のため端末内保存）．'
  };
}
