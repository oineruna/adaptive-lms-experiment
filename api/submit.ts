import { get, head, put } from '@vercel/blob';

const MAX_PAYLOAD_BYTES = 5 * 1024 * 1024;

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function sanitizeKey(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').slice(0, 96);
  return cleaned || `anon_${Date.now()}`;
}

export async function GET(): Promise<Response> {
  return jsonResponse({
    ok: true,
    storage: 'vercel-blob',
    configured: Boolean(process.env.BLOB_READ_WRITE_TOKEN)
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return jsonResponse(
      { ok: false, error: 'BLOB_READ_WRITE_TOKEN is not configured on this deployment.' },
      503
    );
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to read request body.' }, 400);
  }

  if (!rawText || rawText.length > MAX_PAYLOAD_BYTES) {
    return jsonResponse({ ok: false, error: 'Payload is empty or exceeds size limit.' }, 413);
  }

  let parsed: Record<string, unknown>;
  try {
    const value = JSON.parse(rawText);
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return jsonResponse({ ok: false, error: 'Payload must be a JSON object.' }, 400);
    }
    parsed = value as Record<string, unknown>;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  const sessionId = typeof parsed.session_id === 'string' ? parsed.session_id : '';
  const participantId = typeof parsed.participant_id === 'string' ? parsed.participant_id : '';
  const isNoteUpdate = parsed.is_note_update === true;
  const isDebugSkipped = parsed.is_debug_skipped === true;
  if (!sessionId || !participantId) {
    return jsonResponse({ ok: false, error: 'session_id and participant_id are required.' }, 400);
  }

  const safeFileKey = sanitizeKey(sessionId);
  const pathname = isDebugSkipped
    ? `sessions/debug_skip_${safeFileKey}.json`
    : `sessions/${safeFileKey}.json`;

  // 重複送信ガード：同一セッションが既に保存済みか確認
  let alreadyExists = false;
  try {
    await head(pathname);
    alreadyExists = true;
  } catch {
    alreadyExists = false;
  }

  if (alreadyExists) {
    if (!isNoteUpdate) {
      return jsonResponse(
        {
          ok: false,
          duplicate: true,
          error: 'このセッションの回答はすでに記録済みのため，重複送信をブロックしました．'
        },
        409
      );
    }
    // 任意感想の追記は1回限り許可
    try {
      const existingRes = await get(pathname, { access: 'private' });
      if (existingRes && existingRes.statusCode === 200 && existingRes.stream) {
        const existingJson = JSON.parse(await new Response(existingRes.stream).text()) as Record<
          string,
          unknown
        >;
        if (existingJson.note_updated === true) {
          return jsonResponse(
            {
              ok: false,
              duplicate: true,
              error: '感想の追記はすでに送信済みです．'
            },
            409
          );
        }
      }
    } catch {
      // 読み込み失敗時は安全側に倒して重複拒否
      return jsonResponse({ ok: false, duplicate: true, error: 'Already submitted.' }, 409);
    }
  }

  try {
    const stored = await put(
      pathname,
      JSON.stringify(
        {
          ...parsed,
          note_updated: isNoteUpdate ? true : false,
          received_at_iso: new Date().toISOString()
        },
        null,
        2
      ),
      {
        access: 'private',
        contentType: 'application/json; charset=utf-8',
        addRandomSuffix: false,
        allowOverwrite: alreadyExists && isNoteUpdate
      }
    );

    return jsonResponse({
      ok: true,
      storage: 'vercel-blob',
      pathname: stored.pathname
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown Blob storage error';
    return jsonResponse({ ok: false, error: msg.slice(0, 160) }, 500);
  }
}
