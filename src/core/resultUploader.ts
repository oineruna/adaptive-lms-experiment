import { exportEvaluationsCsv, exportTrialsCsv } from './sessionEngine';
import type { ExperimentSession, FinalPreferenceSurveyResponse } from '../types/experiment';

export type UploadState = 'idle' | 'uploading' | 'uploaded' | 'local-only' | 'error';

export interface UploadResult {
  state: UploadState;
  target: 'vercel-blob' | 'supabase' | 'webhook' | 'local';
  message: string;
}

const LOCAL_BACKUP_KEY = 'adaptive-ui-submitted-backups-v1';

interface UploadPayload {
  session_id: string;
  participant_id: string;
  schema_version: string;
  consented_at_iso: string | null;
  started_at_iso: string;
  finished_at_iso: string | null;
  final_preference: FinalPreferenceSurveyResponse | null;
  post_experiment_note: string;
  is_note_update?: boolean;
  ui_order: string[];
  trials_csv: string;
  evaluations_csv: string;
  session_json: ExperimentSession;
}

function saveLocalBackup(payload: UploadPayload) {
  try {
    const raw = localStorage.getItem(LOCAL_BACKUP_KEY);
    const list: Record<string, UploadPayload> = raw ? JSON.parse(raw) : {};
    list[payload.session_id] = payload;
    localStorage.setItem(LOCAL_BACKUP_KEY, JSON.stringify(list));
  } catch {
    // ignore quota limits
  }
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
  const sessionId = `${session.config.participantId}_${session.startedAtIso}`;
  const payload: UploadPayload = {
    session_id: sessionId,
    participant_id: session.config.participantId,
    schema_version: session.schemaVersion,
    consented_at_iso: session.consentedAtIso ?? null,
    started_at_iso: session.startedAtIso,
    finished_at_iso: session.finishedAtIso ?? new Date().toISOString(),
    final_preference: session.finalPreference ?? null,
    post_experiment_note: session.postExperimentNote ?? session.finalPreference?.reasonNote ?? '',
    is_note_update: Boolean(options?.isNoteUpdate),
    ui_order: session.uiOrder,
    trials_csv: exportTrialsCsv(session),
    evaluations_csv: exportEvaluationsCsv(session),
    session_json: session
  };

  // 万一の通信障害に備えて端末側にも必ずバックアップを残す
  saveLocalBackup(payload);

  // 1. まず同一オリジンの Vercel Blob 自動保存 API（/api/submit）へ送信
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
        return {
          state: 'uploaded',
          target: 'vercel-blob',
          message: '回答データのサーバ自動保存（Vercel Blob）が完了しました．'
        };
      }
    }
    if (res.status === 409) {
      return {
        state: 'uploaded',
        target: 'vercel-blob',
        message: 'この回答はすでにサーバへ記録済みです（重複送信は防止されました）．'
      };
    }
    // ローカル Vite dev 環境（404 や text/html 応答）の場合は下のフォールバックへ進む
    if (res.status >= 500 && contentType.includes('application/json')) {
      const errJson = (await res.json().catch(() => null)) as { error?: string } | null;
      return {
        state: 'error',
        target: 'vercel-blob',
        message: `サーバ保存時にエラーが発生しました（端末にバックアップ済み：${(errJson?.error ?? res.status).toString().slice(0, 60)}）．`
      };
    }
  } catch {
    // ネットワーク未接続またはローカル開発サーバ時はフォールバックへ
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

  return {
    state: 'local-only',
    target: 'local',
    message: '回答データをこの端末に安全に記録しました（ローカル検証環境のため端末内保存）．'
  };
}
