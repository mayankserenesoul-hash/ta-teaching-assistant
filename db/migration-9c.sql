-- Step 9c: remember today's mission progress on the server too. Safe to run more than once.
alter table progress
  add column if not exists today_date date,
  add column if not exists today_xp int not null default 0,
  add column if not exists today_activities int not null default 0;
