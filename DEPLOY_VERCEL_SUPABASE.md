# Vercel ＋ Supabase 自動回収デプロイ手順

被験者が URL にアクセスするだけで匿名識別子（例：`?pid=K7M4P2`）が自動付与され，実験終了と同時に Supabase へ自動送信されるオンライン運用手順です．

## 1. Supabase テーブル作成（初回のみ・約2分）

1. [Supabase](https://supabase.com/) で新規プロジェクトを作成します．
2. 左メニューの **SQL Editor** を開き，`scripts/supabase_schema.sql` の中身を貼り付けて **Run** します．
   - `public.experiment_sessions` テーブルと，匿名ブラウザからの **INSERT / UPDATE のみ許可（他人のデータ閲覧は禁止）** の RLS ポリシーが自動設定されます．
3. 左メニュー **Project Settings → API** から以下の2つを控えます：
   - **Project URL**（`https://xxxx.supabase.co`）
   - **anon public key**（`eyJhbGci...`）

## 2. Vercel デプロイ設定（約2分）

### 方法A：Vercel ダッシュボード（GitHub連携・推奨）
1. Vercel でリポジトリを Import し，**Root Directory** を `adaptive-lms-experiment` に指定します．
2. **Environment Variables** に以下を登録します：
   - `VITE_SUPABASE_URL` = 控えた Project URL
   - `VITE_SUPABASE_ANON_KEY` = 控えた anon public key
3. **Deploy** を押せば公開完了です．

### 方法B：ターミナルから Vercel CLI でデプロイ
```powershell
cd "D:\OneDrive - Kyushu Institute Of Technolgy\knowledge-brain\adaptive-lms-experiment"
vercel login
vercel link
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
vercel --prod
```

## 3. 公開後のURLの使い分け

- **被験者へ配るURL**：`https://<あなたのドメイン>.vercel.app/`
  - 開いた瞬間にランダム6文字の `?pid=...` が URL に自動付与され，設定画面をスキップして同意画面から始まります．
  - 被験者画面には ID・担当者ボタンを一切表示せず，最終アンケート送信と同時に Supabase へ自動保存されます．
- **研究者用設定画面を開くURL**：`https://<あなたのドメイン>.vercel.app/?admin=1`
- **データ回収**：Supabase の **Table Editor → `experiment_sessions`** から全被験者分を CSV / JSON で一括エクスポートできます．
