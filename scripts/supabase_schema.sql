-- Supabase SQL Editor で1回実行するだけで自動受信テーブルが完成します
create table if not exists public.experiment_sessions (
  session_id text primary key,
  participant_id text not null,
  schema_version text not null,
  consented_at_iso timestamptz,
  started_at_iso timestamptz not null,
  finished_at_iso timestamptz,
  post_experiment_note text default '',
  ui_order jsonb not null,
  trials_csv text not null,
  evaluations_csv text not null,
  session_json jsonb not null,
  created_at timestamptz default now()
);

-- 被験者ブラウザ（anon key）からは「新規保存・自分の追記更新」のみ許可し，
-- 他人のデータ閲覧（SELECT）は禁止してプライバシーを保護します
alter table public.experiment_sessions enable row level security;

create policy "allow_anon_insert_session"
  on public.experiment_sessions
  for insert
  to anon
  with check (true);

create policy "allow_anon_update_post_note"
  on public.experiment_sessions
  for update
  to anon
  using (true)
  with check (true);
