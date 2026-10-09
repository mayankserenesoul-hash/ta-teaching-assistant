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
