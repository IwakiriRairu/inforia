-- 学習記録の保存(画面側で計算した結果を、そのまま保存する方式)に必要な列

-- ジャンル別の回答数・正解数(成績の画面用。answer_logs からも再計算できる)
alter table user_progress add column if not exists genre_stats jsonb not null default '{}'::jsonb;
alter table user_progress add column if not exists updated_at  timestamptz not null default now();

-- 回答ごとに画面側でつけるID。通信のやり直しで、同じ回答が二重に入らないようにする
alter table answer_logs add column if not exists client_id uuid;
create unique index if not exists answer_logs_client_idx on answer_logs (user_id, client_id) where client_id is not null;
