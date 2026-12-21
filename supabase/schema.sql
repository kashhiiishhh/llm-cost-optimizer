create table reports (
  id text primary key,
  lines jsonb not null,
  analysis jsonb not null,
  baseline numeric not null,
  final numeric not null,
  annual_savings numeric not null,
  created_at timestamptz not null default now()
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  report_id text references reports(id),
  email text not null,
  company text,
  role text,
  spend_band text,
  interest text not null default 'report',
  created_at timestamptz not null default now()
);

create table rate_limits (
  key text primary key,
  window_start timestamptz not null,
  count int not null
);

create table daily_usage (
  day date primary key,
  llm_calls int not null default 0
);

alter table reports enable row level security;
alter table leads enable row level security;
alter table rate_limits enable row level security;
alter table daily_usage enable row level security;

create or replace function hit_rate_limit(p_key text, p_max int, p_window_seconds int)
returns boolean language plpgsql as $$
declare c int;
begin
  insert into rate_limits(key, window_start, count) values (p_key, now(), 1)
  on conflict (key) do update set
    window_start = case when rate_limits.window_start < now() - make_interval(secs => p_window_seconds)
                        then now() else rate_limits.window_start end,
    count = case when rate_limits.window_start < now() - make_interval(secs => p_window_seconds)
                 then 1 else rate_limits.count + 1 end
  returning count into c;
  return c <= p_max;
end $$;

create or replace function bump_llm_calls(p_max int)
returns boolean language plpgsql as $$
declare c int;
begin
  insert into daily_usage(day, llm_calls) values (current_date, 1)
  on conflict (day) do update set llm_calls = daily_usage.llm_calls + 1
  returning llm_calls into c;
  return c <= p_max;
end $$;

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
