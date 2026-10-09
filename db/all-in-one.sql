-- TA: complete database setup in one go (Steps 9a + 9c + 11a). Safe to run more than once.

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  nickname text not null,
  nickname_lower text not null unique,
  password_hash text not null,
  class_num int check (class_num between 1 and 12),
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_user_idx on sessions(user_id);

create table if not exists progress (
  user_id uuid primary key references users(id) on delete cascade,
  xp int not null default 0,
  gems int not null default 0,
  activities int not null default 0,
  streak_current int not null default 0,
  streak_best int not null default 0,
  last_day date,
  badges text[] not null default '{}',
  updated_at timestamptz not null default now()
);
create index if not exists progress_xp_idx on progress(xp desc);

create table if not exists activity_log (
  id bigserial primary key,
  user_id uuid not null references users(id) on delete cascade,
  mode text not null,
  class_num int,
  subject text,
  topic text,
  score int,
  total int,
  xp int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists activity_user_idx on activity_log(user_id, created_at desc);


-- Step 9c: remember today's mission progress on the server too. Safe to run more than once.
alter table progress
  add column if not exists today_date date,
  add column if not exists today_xp int not null default 0,
  add column if not exists today_activities int not null default 0;


-- Step 11a: admin tools. Safe to run more than once.
alter table users add column if not exists hidden boolean not null default false;

create table if not exists app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists app_events (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  level text not null,
  event text not null,
  details jsonb not null default '{}'
);
create index if not exists app_events_time_idx on app_events(created_at desc);
