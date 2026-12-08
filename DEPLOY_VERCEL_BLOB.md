# Vercel 単体（Vercel Blob）自動回収・データ抽出ガイド

外部データベース（Supabase 等）を使わず，Vercel アカウント内のプライベート Blob ストア（`adaptive-lms-results`・東京リージョン `hnd1`）へ回答結果を自動保存する構成です．

## 1. 自動保存の仕組み

- 被験者が最終比較アンケートを送信すると，フロントエンドから同一オリジンの `/api/submit`（[api/submit.ts](api/submit.ts)）へ JSON が自動送信されます．
- サーバレス関数が `BLOB_READ_WRITE_TOKEN` を使ってプライベート領域 `sessions/<session_id>.json` へ保存します（一般公開 URL は発行されません）．
- 万一の通信断でもブラウザ内 `localStorage` にバックアップが残ります．

## 2. 公開 URL の使い分け

- **被験者へ配る URL**：https://adaptive-lms-experiment.vercel.app
  - アクセスすると自動的にランダム 6 文字の `?pid=...` が URL に付与され，同意画面から開始します．
- **実験担当者用コンソール**：https://adaptive-lms-experiment.vercel.app/?admin=1

## 3. 回収データのダウンロード方法

### 方法A：Vercel ダッシュボードから直接確認
1. Vercel ダッシュボード → **Storage → `adaptive-lms-results`** を開く．
2. `sessions/` フォルダ内の各被験者 JSON ファイルを確認・ダウンロードする．

### 方法B：ローカルで全被験者分を CSV / JSON へ一括結合（推奨）
プロジェクトフォルダで以下を実行すると，`exports/` に `all_trials.csv`・`all_evaluations.csv`・`all_final_preferences.csv`・`all_sessions.json` が一括生成されます．

```powershell
cd "D:\OneDrive - Kyushu Institute Of Technolgy\knowledge-brain\adaptive-lms-experiment"
vercel env pull .env.local
node --env-file=.env.local scripts/download_vercel_blobs.mjs
```
