-- TA database tables. Safe to run more than once.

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
