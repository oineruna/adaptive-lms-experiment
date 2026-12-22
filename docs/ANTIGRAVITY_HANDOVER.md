# Antigravity 作業引き継ぎ・研究コンテキスト完全記録

> **最終更新**：2026-12-22  
> **リポジトリ**：`https://github.com/oineruna/adaptive-lms-experiment`（`main` ブランチ）  
> **基準実装コミット**：`ba72208`（`schemaVersion: 2026.12-adaptive-studio-v20`）  
> **本番 URL**：https://adaptive-lms-experiment.vercel.app （研究者・全 UI 確認コンソール：`/debug`）  
> **関連文書**：[experiment_specification_study1.md](./experiment_specification_study1.md) ／ [reviewer_qa_defense_guide.md](./reviewer_qa_defense_guide.md) ／ [DEPLOY_VERCEL_BLOB.md](../DEPLOY_VERCEL_BLOB.md)

この文書は，別の PC（Windows / macOS）や新しい Antigravity セッションから，これまでの研究方針・実装の経緯・設計判断・禁止事項・残タスクを漏れなく引き継ぐためのマスタードキュメントです．

---

## 1. 現在の到達点（2026-12-22 時点）

### 1.1 研究の位置づけ（確定）
- **論文・審査用タイトル（仮）**：適応型 UI 設計に向けた候補画面形態の客観的操作性能と主観評価の乖離分析 ― 操作構造と視覚質感の比較 ―
- **参加者向け表示タイトル**：学習ポータル画面の操作性・見やすさに関する評価実験（要求特性バイアス回避のため「適応型」という語は伏せる）
- **役割**：博士論文における **2 段構成の基礎実験（Study 1）**．自動切替をいきなり実装するのではなく，「どの候補画面で客観性能（速さ・正確さ）と主観評価のズレ（主客乖離）が起きやすいか」を特定し，次実験（Study 2：動的切替・案内介入）の設計材料を得る．
- **対象 UI 構成**：練習専用 `u01`（3 問・分析除外）＋ 本番 9 画面 × 各 3 問＝27 問（計 30 試行）．
  - 参照基準（1）：`u00`（CampusDesk：左メニュー＋2 列カード）
  - 操作構造（4）：`u02`（TaskBoard），`u30`（SidePanel），`u34`（FoldList），`u32`（StepFlow：構造＋見た目の複合型）
  - 視覚質感（4）：`u15`（FormSheet），`u26`（GlassView），`u27`（BlockBoard），`u33`（MonoPad）
  - *(旧試作の他 UI も `/debug` ギャラリーから全 30 種閲覧可能．)*

### 1.2 実装・インフラ・データ保存の現状
- **データ収集形式**：1 人＝1 ファイルの単一 JSON（`schemaVersion: 2026.12-adaptive-studio-v20`）．
- **保存先**：Vercel 単体（`/api/submit` → Vercel Blob プライベートストア `adaptive-lms-results`・東京リージョン `hnd1`）．上限 5 MB・同一 `session_id` の重複送信は HTTP `409` で拒否．
- **デバッグスキップ分離**：スキップショートカットを 1 回でも使うと `sessions/debug_skip_<session_id>.json` で保存され，回収スクリプト [scripts/download_vercel_blobs.mjs](../scripts/download_vercel_blobs.mjs) が本番集計から自動除外する．
- **統一デバッグスキップショートカット**：Windows は **`Shift + Alt + M`**，macOS は **`Shift + Option + M`**（全 URL・全画面で 1 問 / 1 ステップずつ進行．`F9` / `F10` / 単独 `C` / `Shift+C` / `Ctrl+Shift+X` / `Ctrl+Shift+Alt+I` / `Ctrl+Shift+A` は全廃済み）．
- **最新品質ゲート結果（`ba72208` 時点）**：
  - `npm test`（Vitest）：3 ファイル **19/19 passed**
  - `npm run build`（`tsc -b && vite build`）：成功
  - `avoid-ai-design detect`：変更対象 TSX **0 findings**（P0 0 / P1 0 / P2 0）
  - Headless Edge 実ブラウザ QA（`1366×768` および `1280×610`・コンソールエラー 0 件）：本番 9 画面すべて **`overflowY: 0` / `overflowX: 0`**，上部タブ 8 画面＋`U00` 内幅 `1052px` 統一（`U00` の `1280px` 時は左メニュー分の余白により `992px`），評価モーダル `formH: 543px`・`dlgOverflowY: 0`・全ラベル 1 行収まりを確認済み．

### 1.3 QA 確認スクリーンショット（`docs/images/`）
- [qa_v11_eval_1280x610.png](./images/qa_v11_eval_1280x610.png)（ブロック直後評価モーダル `v20`：`1280×610` 実測）
- [qa_v12_u30_drawer.png](./images/qa_v12_u30_drawer.png)（`U30 SidePanel` 右引き出し＋暗幕オーバーレイ確認）

---

## 2. Antigravity で実施してきた全履歴（フェーズ別・コミット対応）

| フェーズ | 時期 | 主なコミット | 実施内容・意思決定の要点 |
|---|---|---|---|
| **Phase 1：試作・クラウド回収基盤** | 2026-11-20〜12-08 | `9744d07`, `970abd8`, `1841c15`, `bfd1c6d` | 旧 21 種 UI 試作 → `U26〜U34` 追加と `DomDiffInspector` 統合 → 同意画面・自動アップロード・Vercel Blob 単一 JSON 回収構成を構築． |
| **Phase 2：本番 9 画面・実験計画確定** | 2026-12-09 | `28bae94` | 情報量完全統一が可能な本番 9 画面（`u00, u02, u30, u32, u33, u34, u15, u26, u27`）を確定．`u01` を練習専用に分離．Williams 18 行均衡ラテン方格とマウス専用ガードを導入． |
| **Phase 3：脱 AI デザイン・バイアス統制・審査監査** | 2026-12-10〜12-15 | `a56af19`〜`707734d` | `avoid-ai-design` を全 UI・シェルへ適用（紫グラデ・絵文字・過剰枠線廃止，ニュートラルグレー `#f3f3f4` 統一）．初期タブ非一致，5 段階尺度，最適経路比・20 Hz 生マウス軌跡・クリック座標・回答迷いログを追加．博士審査前監査（M1〜M6，3×3×3 MOLS，S1〜S6）を反映．`/debug` で全 30 UI を閲覧解禁．最終アンケート右側に体験順の 9 画面実スクショ＋拡大モーダルを常時固定．サイト全体 `Ctrl+F` ロック，`debug_skip_` 自動分離，事後サマリー（ネタバレ防止で最終アンケート後のみ）を実装． |
| **Phase 4：視覚統一・DOM/ALG 計測・3+1 簡素化** | 2026-12-15〜12-17 | `6c3e562`〜`4a9ea9c` | 選択枠を `#1d4ed8` 青外枠（ニュートラル背景）へ統一．[src/core/domMetrics.ts](../src/core/domMetrics.ts) による全 DOM 特徴量・Alignment Graph 差分・直前画面遷移差分（`prev_ui_id`）の自動実測を実装．遷移アニメを `800ms → 180ms` に統一．`1280×610` 全 9 画面縦超過 `0px` を達成．`U30` の暗幕＋外側クリック閉じを復元．ブロック直後アンケートを 3+1（＋タグ）へ整理し，連打ガード・完了画面モーダル化・「タブを閉じる」ボタンを追加． |
| **Phase 5：`v19` / `v20` 公平性・設問直交化・ショートカット統一** | 2026-12-21〜12-22 | `8ce8565`, `5bef30e`, `109dcf7`, `ba72208` | 教員ミーティング指摘を全点検．同意文へ表示環境・離脱回数・アンケート操作ログを明記．表記ゆれ修正（`明日 18:00` → `1日後`，状態ラベル `受付中` / `未提出` 統一）．1 列リスト 4 画面の通常時行高を `py-3.5` に統一．`U02` の誤解を生む分類風列見出しを **`列 1 / 列 2 / 列 3`** に変更し **`<h1>` を追加**．全 9 画面の横幅を統一（上部タブ 8 画面 `max-w-[1100px]`／内幅 `1052px`，`U00` 右領域 `max-w-[1052px]`）．**`450ms` 正解自動消去ポップアップ**（`totalMs` 確定後表示で計測影響ゼロ）を追加．ブロック Q1 を「手順のスムーズさ」へ刷新し印象タグを 1 行 5 項目＋一言メモへ集約．最終 Q1 を「デザインや雰囲気も含めて，一番好きだった画面」へ分離し，Q5 を 4 問化（操作スタイル・変化態度・好きなメニュー配置 `preferred_menu_position`・PC 利用頻度 `portal_usage_frequency`）．デバッグスキップを `Shift + Alt + M`（Mac: `Shift + Option + M`）1 問ずつへ完全統一． |
| **Phase 6：AI 被験者データの検証・アーティファクト特定** | 2026-12-22 | （解析のみ・コード変更なし） | 別の AI に被験者役を実施させ，Vercel Blob 上の `sessions/UV97YN_2026-12-22T06_16_09_454Z.json`（`v20`・391 KB・所要 8.30 分）を取得・解析．欠損 0 件・DOM 計測・4 CSV 変換の完全動作を確認．一方で「全 27 問クリック 4 回固定・エラー 0・効率比 `1.09〜1.13`・推論待ち `2.3〜3.0 秒` 均一・課題タイプ差消失（`9.79〜10.02 秒`）」という明確な AI 特有パターンを確認し，本番分析には使用不可（ただしオンライン実験時の Bot/AI 検出指標として有用）と結論づけた． |

---

## 3. 主要な設計判断・禁止事項・技術的落とし穴

別 PC の Antigravity が作業を続ける際は，以下のルールを必ず守ってください．

### 3.1 研究上の 2 大線引き（誇張禁止）
1. **「適応型アニメーション実験」とは呼ばない**：アニメーション時間は全画面 `180ms` に固定して比較対象にしていないため，必ず **「適応型 UI 設計に向けた基礎実験（Study 1）」** と表現する．
2. **「自動切替システムを実証した」とは言わない**：本実験は候補 9 画面の初見性能と主観評価のズレを調べる前段階であり，自動切替・案内介入の実証は Study 2 で行う．

### 3.2 実験妥当性を守るルール
- `U00` は統計上 1 位や中立画面ではなく **「参照基準（reference baseline）」** と呼ぶ．分析は ① `u00` 基準，② 9 画面全体平均基準，③ 上部メニュー 8 画面比較，の 3 通りで確認する．
- 管理画面に出る簡易ラベル `divergenceLabel` は速報確認専用であり，**論文には絶対に使わない**（正式指標は個人内 Z スコア差 `主観 Z − 速さ Z`）．
- 上部のお題バーは UI のタブ色とあえて揃えない（揃えると色合わせ探索になり構造差が潰れる）．
- 実験途中のページ再読み込みでは途中再開させず同意画面からリセットする（休憩ややり直し混入防止）．
- 本番データでは必ず **人間のみ** を対象とし，`UV97YN` のような AI テスト実行や過去テストデータは分析から除外する．

### 3.3 UI・文面・コードの品質基準
- **絵文字禁止**：コード・UI・ドキュメント・返答すべてで絵文字を使わない．
- **日本語句読点**：全角カンマ `，` と全角ピリオド `．` を使用する（`、` / `。` は使わない）．
- **フォント・レイアウト**：最小フォント `14px`（`text-sm`），太さ `400〜700`，不要なホバー拡大・移動なし，`1280×610`・`1366×768` で縦超過 `0px`．
- **自動検査**：UI 編集時は `avoid-ai-design` スキルの `detect.mjs` で **0 findings** を維持する．

### 3.4 既知の技術的落とし穴
1. **macOS の `Shift + Option + M` 判定**：`Option` 併用時に `e.key` が特殊文字（`'Â'` 等）になるため，必ず **`e.code === 'KeyM'`** を併用する．また **`Cmd + Shift + M`** は Mac 版 Chrome / Edge のプロフィール切替と衝突するため採用しない．
2. **Vercel Blob 保存 JSON のスキーマ構造**：トップレベルは **snake_case**（`schema_version`, `ui_order`, `trials`, `evaluations`, `dom_summaries`, `final_preference`）であり，内部要素（試行・評価オブジェクト）は camelCase．さらに **`dom_summaries` は配列ではなく UI ID をキーにしたオブジェクト** として保存されている点に注意（解析スクリプトでは `Array.isArray(x) ? x : Object.values(x || {})` で受ける）．
3. **Headless Edge CDP での自動検証**：実験中は `beforeunload` が有効なため，CDP 側で `Page.enable` ＋ `Page.javascriptDialogOpening` → `Page.handleJavaScriptDialog({ accept: true })` を入れないと遷移時にハングする．また Windows では終了直後にプロファイル削除で `EBUSY` が起き得るため `try/catch` で囲む．
4. **ブラウザ上のマウス / トラックパッド識別**：Web 標準 API では両者とも `pointerType === 'mouse'` になるため，自動判定はできない（対面実施・口頭統制が基本）．
5. **共通構造の慣れ統制**：上部タブ（練習含む 9/10 画面）や 1 列リスト（練習含む 5/10 画面）は露出回数に偏りがあるため，LMM 分析時に `ui_order` から算出した「累積同構造経験回数」を共変量として投入する．
6. **Vercel Blob 上の既存データ（2026-12-22 時点）**：合計 9 件（うち `debug_skip_` 1 件，テスト実行で `is_debug_skipped: false` のまま残っているもの 8 件：`UV97YN`, `UD49M3`, `M98LYR`, `M98LYH`, `VJABUK`, `JPUBZM`, `8QWTT9`, `2JW2L2`）．本番集計に混ぜないよう注意．

---

## 4. 本番開始前の残タスク（TODO）

- [ ] **同意画面 `[TBD]` 6 項目の確定・記入**（[src/components/ConsentGate.tsx](../src/components/ConsentGate.tsx)）：研究責任者，所属，問い合わせ先メール，倫理審査承認番号，データ保管・破棄方法，謝礼の有無・内容．
- [ ] **Vercel Blob のテストデータ整理**：既存テスト 9 件を Blob から削除するか，回収時に本番 ID（`P01`〜`P18`）および開始日時以降のみ抽出する運用・スクリプト対応を確定する．
- [ ] **`画面 2 (TaskBoard)` 静的サムネイル画像の更新判断**：最終アンケート右ギャラリーに表示される `public/` 内の静的スクリーンショットが旧版（旧列見出し・`<h1>` なし）のため，`v20` 実画面へ差し替えるか判断する．
- [ ] **目標人数の確定**：Williams 18 行均衡ラテン方格を 1 周（18 名）か 2 周（36 名）か確定．
- [ ] **人間 2〜3 名の予備実験**：実操作での所要時間・迷い・設問理解度を確認し，回収スクリプトで CSV 4 本まで通して検証する．
- [ ] **論文執筆準備**：主要 LMS・大学ポータル 10〜20 例の画面構成サーベイ表作成（`U00` 参照基準の補強），および Alignment Graph 引用文献（Choudhary et al. / Walsh et al.）の原典確認．

---

## 5. 別 PC（Windows / macOS）での再開手順

### 5.1 環境構築
```bash
git clone https://github.com/oineruna/adaptive-lms-experiment.git
cd adaptive-lms-experiment
npm install

# 動作確認
npm test       # Vitest 単体テスト（19/19 pass が正常）
npm run build  # TypeScript 型チェック＋本番ビルド
npm run dev    # 開発サーバ起動（http://localhost:5173/）
```

### 5.2 Vercel Blob データ回収（別 PC から実行する場合）
秘密鍵（`BLOB_READ_WRITE_TOKEN`）は Git リポジトリに含まれていません．別 PC では Vercel CLI で都度取得してください．

```bash
npx vercel login
npx vercel link    # 既存プロジェクト oineruna / adaptive-lms-experiment を選択
npx vercel env pull .env.local --environment=production --yes
node --env-file=.env.local scripts/download_vercel_blobs.mjs
```

- 出力先：`exports/`（`.gitignore` 対象のため Git には混入しない）．
- `debug_skip_` 付きも含めたい場合：`--include-debug` を追加．
- 手動ダウンロードした JSON フォルダから変換する場合：`node scripts/download_vercel_blobs.mjs --from-dir ./path/to/jsons`．

### 5.3 別 PC の Antigravity にそのまま貼れる引き継ぎプロンプト例

```text
このリポジトリ adaptive-lms-experiment の続きをお願いします．
まず以下の 3 ファイルを読んで，現在の研究方針・実装状況（v20）・禁止事項・残タスクを把握してください．
1. docs/ANTIGRAVITY_HANDOVER.md
2. docs/experiment_specification_study1.md
3. docs/reviewer_qa_defense_guide.md
把握できたら，次に進めるべき作業を簡潔に整理して確認してください．
```
