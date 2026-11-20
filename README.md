# 適応型UI形態検証コンソール（`adaptive-lms-experiment`）

21種（`u00`〜`u09`, `u11`〜`u13`, `u15`〜`u17`, `u19`, `u20`, `u22`, `u24`, `u25`）の画面構造・X（21種の別骨格UI）／Y（操作履歴トリガーによる途中切替）／Z（推薦当たりHit・外れMiss混在）・誤り回避教示（`accuracy-priority`）および標準表示復帰（Revert）を組み込んだ Web 実験環境です．重複していた旧 `u18`・`u21`・`u23` を整理統合し，画面遷移ゼロの行内展開アコーディオン（`u19`）・周辺減光（`u24`）・AI独自設計の双焦点レンズ（`u25`）を追加しました．

## 起動・検証コマンド

```bash
npm install
npm run dev      # 開発サーバ起動 (http://localhost:5173/)
npm test         # Vitest 単体テスト実行
npm run build    # TypeScript 型チェック＋本番ビルド
```

## モジュール構成

- [src/types/experiment.ts](src/types/experiment.ts) — X・Y・Z実験設計，誤り回避教示（`InstructionMode`），U00順序統制（`BaselineOrderMode`），試行ログ・乖離指標の型定義
- [src/data/uiCatalog.ts](src/data/uiCatalog.ts) — 全21種UIの仕様・仮説・採用理由（`addedReason`）
- [src/data/domainTasks.ts](src/data/domainTasks.ts) — 5領域×各項目固有のリアルな学務意思決定タスク（提出区分・履修単位区分・成績承認・緊急通知経路）と誤推薦防止制御
- [src/core/sessionEngine.ts](src/core/sessionEngine.ts) — 順序生成，Y履歴トリガー遷移，Z Hit/Miss配置，純適応時間（`pureAdaptedMeanMs`）・切替ショック（`t=1`）・対U00差・主客乖離区分・`decision_latency_ms` 出力
- [src/components/StudioWorkbench.tsx](src/components/StudioWorkbench.tsx) — ウォームミスト地（`#f6f6f5`）× オブシディアン墨色（`#18181b`）基調の選定コンソール（`localStorage v5` 永続化）
- [src/components/CornerMissionWidget.tsx](src/components/CornerMissionWidget.tsx) — 上部から即選定画面へ戻れる角フロート課題カード（正確性重視教示帯・Revert操作）
- [src/components/uis/BifocalLensUi.tsx](src/components/uis/BifocalLensUi.tsx) — AI独自設計 `U25`（根拠明示フォーカスレンズ＋全件1行非隠蔽コンテキスト棚）
- [src/components/uis/SharedDetailPanel.tsx](src/components/uis/SharedDetailPanel.tsx) — 各プラットフォーム固有色調・構造を持つ詳細パネル
- [src/components/uis/AdaptiveStageRouter.tsx](src/components/uis/AdaptiveStageRouter.tsx) および配下モジュール（`BifocalLensUi` / `CoreNavUis` / `DensityPaneUis` / `FocusAdaptationUis` / `SpotlightAgentUis` / `ExtendedPlatformUis` / `GuidedSafeUis`）
- [src/components/EvaluationSheet.tsx](src/components/EvaluationSheet.tsx) — ブロック終了後の5問＋Yトリガー知覚調査フォーム
- [src/components/AnalyticsView.tsx](src/components/AnalyticsView.tsx) — 純適応時間×主観評価4象限プロット，切替前後・対U00差・乖離区分集計表，CSV/JSONダウンロード
