/**
 * Vercel Blob プライベートストアから全被験者の回答データを一括取得し，
 * exports/ フォルダへ JSON・結合 CSV（trials / evaluations / final_preferences）を出力するスクリプト．
 *
 * 使い方：
 *   npx vercel env pull .env.local
 *   node --env-file=.env.local scripts/download_vercel_blobs.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { get, list } from '@vercel/blob';

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
  console.error('BLOB_READ_WRITE_TOKEN が見つかりません．先に `vercel env pull .env.local` を実行し，`node --env-file=.env.local scripts/download_vercel_blobs.mjs` で実行してください．');
  process.exit(1);
}

const outDir = path.resolve(process.cwd(), 'exports');
fs.mkdirSync(outDir, { recursive: true });

const allBlobs = [];
let cursor;
do {
  const page = await list({ prefix: 'sessions/', cursor, token });
  allBlobs.push(...page.blobs);
  cursor = page.cursor;
} while (cursor);

console.log(`Found ${allBlobs.length} session file(s) in Vercel Blob.`);

const sessions = [];
const trialLines = [];
const evalLines = [];
const prefLines = [
  'session_id,participant_id,favorite_ui_id,easiest_ui_id,hardest_ui_id,reason_note,submitted_at_iso'
];

function csvEsc(v) {
  const s = v == null ? '' : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

for (const blob of allBlobs) {
  const res = await get(blob.pathname, { access: 'private', token });
  if (!res || res.statusCode !== 200 || !res.stream) continue;
  const text = await new Response(res.stream).text();
  const payload = JSON.parse(text);
  sessions.push(payload);

  if (typeof payload.trials_csv === 'string' && payload.trials_csv.trim()) {
    const lines = payload.trials_csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    if (trialLines.length === 0 && lines[0]) trialLines.push(lines[0]);
    trialLines.push(...lines.slice(1));
  }

  if (typeof payload.evaluations_csv === 'string' && payload.evaluations_csv.trim()) {
    const lines = payload.evaluations_csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    if (evalLines.length === 0 && lines[0]) evalLines.push(lines[0]);
    evalLines.push(...lines.slice(1));
  }

  const pref = payload.final_preference ?? payload.session_json?.finalPreference;
  if (pref) {
    prefLines.push(
      [
        payload.session_id,
        payload.participant_id,
        pref.favoriteUiId ?? '',
        pref.easiestUiId ?? '',
        pref.hardestUiId ?? '',
        pref.reasonNote ?? '',
        pref.submittedAtIso ?? ''
      ]
        .map(csvEsc)
        .join(',')
    );
  }
}

fs.writeFileSync(path.join(outDir, 'all_sessions.json'), JSON.stringify(sessions, null, 2), 'utf8');
if (trialLines.length > 0) {
  fs.writeFileSync(path.join(outDir, 'all_trials.csv'), '\uFEFF' + trialLines.join('\n') + '\n', 'utf8');
}
if (evalLines.length > 0) {
  fs.writeFileSync(path.join(outDir, 'all_evaluations.csv'), '\uFEFF' + evalLines.join('\n') + '\n', 'utf8');
}
fs.writeFileSync(path.join(outDir, 'all_final_preferences.csv'), '\uFEFF' + prefLines.join('\n') + '\n', 'utf8');

console.log(`Exported to ${outDir}`);
