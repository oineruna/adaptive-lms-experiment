/**
 * Google スプレッドシート「拡張機能 → Apps Script」に貼り付けて
 * 「デプロイ → 新しいデプロイ → ウェブアプリ（アクセスできるユーザー：全員）」で発行したURLを
 * .env / Vercel 環境変数の VITE_RESULT_WEBHOOK_URL に設定してください．
 */
function doPost(e) {
  var payload = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var summarySheet = getOrCreateSheet_(ss, 'sessions', [
    'received_at',
    'session_id',
    'participant_id',
    'consented_at_iso',
    'started_at_iso',
    'finished_at_iso',
    'post_experiment_note',
    'ui_order_json',
    'trials_csv',
    'evaluations_csv',
    'session_json'
  ]);

  // 同一 session_id（終了後の感想追記など）が再送された場合は上書き更新
  var rows = summarySheet.getDataRange().getValues();
  var targetRow = -1;
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][1] === payload.session_id) {
      targetRow = i + 1;
      break;
    }
  }

  var rowValues = [
    new Date().toISOString(),
    payload.session_id || '',
    payload.participant_id || '',
    payload.consented_at_iso || '',
    payload.started_at_iso || '',
    payload.finished_at_iso || '',
    payload.post_experiment_note || '',
    JSON.stringify(payload.ui_order || []),
    payload.trials_csv || '',
    payload.evaluations_csv || '',
    JSON.stringify(payload.session_json || {})
  ];

  if (targetRow > 0) {
    summarySheet.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
  } else {
    summarySheet.appendRow(rowValues);
  }

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, session_id: payload.session_id }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
  }
  return sheet;
}
