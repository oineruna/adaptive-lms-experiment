# 適応型 UI 評価実験プラットフォーム（`adaptive-lms-experiment`）

博士論文における基礎実験（Study 1：適応型 UI 設計に向けた候補画面形態の客観的操作性能と主観評価の乖離分析）の Web 実験・自動計測・データ回収リポジトリです．

- **本番 URL（被験者配布）**：https://adaptive-lms-experiment.vercel.app/?pid=P01
- **研究者・全 UI 確認コンソール**：https://adaptive-lms-experiment.vercel.app/debug
- **現行スキーマ**：`2026.12-adaptive-studio-v20`（本番 9 画面 ＋ 練習専用 `u01`）

## ドキュメント目次（別 PC・引き継ぎ用）

1. **[docs/ANTIGRAVITY_HANDOVER.md](./docs/ANTIGRAVITY_HANDOVER.md)** — Antigravity で実施してきた全履歴（Phase 1〜6・コミット対応），設計判断・禁止事項，既知の技術的注意点，残タスク，別 PC 引き継ぎ手順
2. **[docs/experiment_specification_study1.md](./docs/experiment_specification_study1.md)** — Study 1 の実験仕様書（RQ・仮説・ラテン方格 2 種・バイアス統制・9 画面の選定理由・アンケート設計・事前分析計画・当日運用）
3. **[docs/reviewer_qa_defense_guide.md](./docs/reviewer_qa_defense_guide.md)** — 博士審査・査読向けの想定質問＆回答ガイド（そもそも論 6 問 ＋ 個別 23 問）
4. **[DEPLOY_VERCEL_BLOB.md](./DEPLOY_VERCEL_BLOB.md)** — Vercel Blob プライベートストア自動回収・CSV 出力手順

## 実験構成（`v20`）

- **比較 UI（本番 9 画面・各 3 問＝27 問）**：`u00`（参照基準：CampusDesk），`u02`（TaskBoard），`u30`（SidePanel），`u34`（FoldList），`u32`（StepFlow），`u15`（FormSheet），`u26`（GlassView），`u27`（BlockBoard），`u33`（MonoPad）．練習専用に `u01`（3 問・分析除外）を使用．
- **順序・課題統制**：Williams 18 行均衡ラテン方格（提示順）＋ 3×3×3 直交ラテン方格（課題型 × 行位置 × 選択肢位置）．全 9 画面とも内幅 `1052px`・遷移時間 `180ms`・`1280×610` / `1366×768` 縦超過 `0px`．
- **自動取得データ**：1 人＝1 JSON で完了時に `/api/submit` 経由で Vercel Blob（`adaptive-lms-results`・東京 `hnd1`）へ保存．操作時間・エラー・20 Hz 生マウス軌跡・クリック座標・最適経路効率比・ブロック／最終アンケートの迷いログ・実画面 DOM / Alignment Graph 差分・直前画面遷移差分（`prev_ui_id`）を記録．

## 起動・検証・データ回収コマンド

```bash
npm install
npm run dev      # 開発サーバ起動 (http://localhost:5173/)
npm test         # Vitest 単体テスト実行 (3 ファイル 19 テスト)
npm run build    # TypeScript 型チェック＋本番ビルド
```

デバッグ用スキップショートカット（全 URL・全画面で 1 問 / 1 ステップずつ進行．1 回でも使用すると自動で `debug_skip_` 付きファイルに分離）：

- Windows：**`Shift + Alt + M`**
- macOS：**`Shift + Option + M`**

Vercel Blob からの一括回収・CSV 4 種生成（秘密鍵は Git 管理外）：

```bash
npx vercel login
npx vercel link
npx vercel env pull .env.local --environment=production --yes
node --env-file=.env.local scripts/download_vercel_blobs.mjs
```

## モジュール構成

- [src/App.tsx](src/App.tsx) — 画面フロー制御，マウス専用ガード，テレメトリ収集，`450ms` 正解ポップアップ，デバッグスキップ，DOM 差分計測トリガー
- [src/types/experiment.ts](src/types/experiment.ts) — 実験設定・試行・評価・最終アンケート・DOM 特徴量の型定義
- [src/data/uiCatalog.ts](src/data/uiCatalog.ts) — 全 30 UI（うち本番採用 9 画面＋練習 `u01`）の仕様定義
- [src/data/domainTasks.ts](src/data/domainTasks.ts) — 5 領域 × 各 8 件の統一データと 3 課題型ミッション生成
- [src/core/sessionEngine.ts](src/core/sessionEngine.ts) — Williams 18 行方格，3×3×3 MOLS，評価項目定義，CSV 変換
- [src/core/domMetrics.ts](src/core/domMetrics.ts) — 実描画 DOM 特徴量・Alignment Graph・対 `u00` / 対直前画面差分の自動計測
- [src/core/participantUrl.ts](src/core/participantUrl.ts) — URL パラメータ解析（`?pid=`, `/debug`, `&reset=1`）
- [src/core/resultUploader.ts](src/core/resultUploader.ts) — `/api/submit` 自動送信・失敗時バックアップ
- [src/components/](src/components/) — `ConsentGate`, `TrialReadyGate`, `CornerMissionWidget`, `EvaluationSheet`, `FinalPreferenceSurvey`, `ParticipantCompleteView`, `StudioWorkbench`, `AnalyticsView`, `DomDiffInspector` および `uis/` 配下の各 UI 実装
- [api/submit.ts](api/submit.ts) — Vercel Blob への非公開保存・重複 HTTP `409` 拒否 API
- [scripts/download_vercel_blobs.mjs](scripts/download_vercel_blobs.mjs) — 回収 JSON 結合および分析用 CSV 4 種出力スクリプト
- [docs/](docs/) — 研究仕様書，審査対策ガイド，Antigravity 引き継ぎ完全記録，QA スクリーンショット
