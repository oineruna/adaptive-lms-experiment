# Vercel 単体（Vercel Blob）自動回収・データ抽出ガイド

外部データベース（Supabase 等）を使わず，Vercel アカウント内のプライベート Blob ストア（`adaptive-lms-results`・東京リージョン `hnd1`）へ回答結果の単一 JSON（`schemaVersion: 2026.12-adaptive-studio-v20`）を自動保存する構成です．

## 1. 自動保存の仕組み

- 被験者が最終比較アンケートを送信すると，フロントエンドから同一オリジンの `/api/submit`（[api/submit.ts](api/submit.ts)）へ JSON が自動送信されます（上限 5 MB・同一 `session_id` の重複送信は HTTP `409` で拒否）．
- サーバレス関数が `BLOB_READ_WRITE_TOKEN` を使ってプライベート領域へ保存します（一般公開 URL は発行されません）．
  - 本番完走：`sessions/<session_id>.json`
  - デバッグスキップ含：`sessions/debug_skip_<session_id>.json`
- 送信時に通信障害が起きた場合はブラウザ内 `localStorage` に一時バックアップを残し，完了画面から「再送信」または「結果 JSON を保存」できます（送信成功時に一時バックアップは自動削除．なお**実験途中の再読み込み**ではデータ整合性のためリセットされ，途中再開はできません）．

## 2. 公開 URL の使い分け

- **被験者へ配る URL（推奨：連番発行）**：https://adaptive-lms-experiment.vercel.app/?pid=P01
  - Williams 18 行均衡ラテン方格の衝突を防ぐため，本番では `P01` 〜 `P18`（2 周なら `P36`）の連番 URL を配布してください．
  - `?pid=` なしで開いた場合は自動的にランダム 6 文字コードが割り当てられ，同意画面から開始します．
  - 同一ブラウザで同じ `?pid=` をやり直す場合は末尾に `&reset=1` を付けてください．
- **実験担当者用コンソール**：https://adaptive-lms-experiment.vercel.app/debug （`/admin`，`/console`，`?admin=1` も可）

## 3. 回収データのダウンロード方法

### 方法 A：Vercel ダッシュボードから直接確認
1. Vercel ダッシュボード → **Storage → `adaptive-lms-results`** を開く．
2. `sessions/` フォルダ内の各被験者 JSON ファイルを確認・ダウンロードする．

### 方法 B：ローカルで全被験者分を JSON / CSV へ一括結合（推奨）
プロジェクトルートで以下を実行すると，**`debug_skip_` を自動除外**したうえで `exports/` に以下の 5 ファイルが生成されます（生マウス軌跡・`alignmentGraph` 本体は `all_sessions.json` に全量保持，CSV 4 種は UTF-8 BOM 付き）．

- `all_sessions.json`
- `all_trials.csv`
- `all_evaluations.csv`（Q1〜Q3 5 段階・Z スコア・Q4 3 択採択・1 行 5 項目印象タグ・一言メモ・回答迷いログ含む）
- `all_final_preferences.csv`（最終 Q1〜Q6・Q5 4 問〔操作スタイル・変化態度・`preferred_menu_position`・`portal_usage_frequency`〕・環境メタ情報含む）
- `all_dom_summaries.csv`（自己特徴・対 `u00` 差分・直前 `prev_ui_id` 差分）

```bash
# 別 PC の初回のみログイン・リンク
npx vercel login
npx vercel link

# 本番環境変数を .env.local へ取得（.gitignore 対象・Git へ含めないこと）
npx vercel env pull .env.local --environment=production --yes
node --env-file=.env.local scripts/download_vercel_blobs.mjs
```

- `debug_skip_` も別ファイル（`debug_skipped_sessions.json`）へ残したい場合：`--include-debug` を付与．
- 手動バックアップ JSON を入れたローカルフォルダから同じ CSV 群を作りたい場合：`node scripts/download_vercel_blobs.mjs --from-dir ./path/to/jsons`．

## 4. 本番募集開始前のデータ整理注意

2026-12-22 時点で，開発・動作確認・AI 被験者テスト（`UV97YN` 等）による **過去テストデータ 9 件（うち `is_debug_skipped: false` が 8 件）** が `sessions/` に保存されています．本番被験者の集計を開始する前に，以下のいずれかを実施してください．

1. Vercel ダッシュボードから過去テスト用 9 件を削除する．
2. 回収時に本番連番 ID（`P01`〜`P18`）または本番開始日時以降のデータのみを抽出して集計する．
