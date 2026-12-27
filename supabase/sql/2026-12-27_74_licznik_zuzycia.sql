-- Licznik wywołań serwera gry i wiadomość do administratora, zanim skończy się miesięczny limit planu. Zadanie: usage-tick, co godzinę.
-- usage_calls liczy odczyty zapisu gracza (serwer robi jeden na wywołanie). usage_meta: cap = limit, reset_day = dzień odnowienia limitu.
-- Po zmianie planu: update public.usage_meta set cap = 2000000;
create table if not exists public.usage_day (day date primary key, n bigint not null default 0);
create table if not exists public.usage_meta (id integer primary key check (id = 1), last bigint not null, cap bigint not null, reset_day integer not null check (reset_day between 1 and 28));
alter table public.usage_day enable row level security;
alter table public.usage_meta enable row level security;
revoke all on public.usage_day, public.usage_meta from public, anon, authenticated;

create or replace function public.usage_calls() returns bigint language sql stable set search_path to '' as $f$
  select coalesce(sum(s.calls), 0)::bigint from extensions.pg_stat_statements s
   where s.query like 'WITH pgrst_source AS ( SELECT "public"."players"."state", "public"."players"."rev"%'
$f$;
revoke all on function public.usage_calls() from public, anon, authenticated;

create or replace function public.usage_tick() returns jsonb language plpgsql set search_path to '' as $f$
declare m record; c bigint; d bigint; v_day date := (now() at time zone 'Europe/Warsaw')::date; p0 date; p1 date; used bigint; pace numeric; hit date; pct int; t text; k text;
begin
  select * into m from public.usage_meta where id = 1 for update;
  if m.id is null then return null; end if;
  c := public.usage_calls(); d := case when c >= m.last then c - m.last else c end;
  insert into public.usage_day as u (day, n) values (v_day, d) on conflict (day) do update set n = u.n + excluded.n;
  update public.usage_meta set last = c where id = 1;
  p0 := make_date(extract(year from v_day)::int, extract(month from v_day)::int, m.reset_day);
  if p0 > v_day then p0 := (p0 - interval '1 month')::date; end if;
  p1 := (p0 + interval '1 month')::date;
  select coalesce(sum(n), 0) into used from public.usage_day where day >= p0;
  select coalesce(avg(n), 0) into pace from public.usage_day where day between v_day - 3 and v_day - 1;
  pct := floor(100.0 * used / m.cap); hit := case when pace > 0 then v_day + ceil(greatest(0, m.cap - used) / pace)::int end;
  if used >= m.cap then k := 'koniec'; t := 'darmowy limit serwera jest wyczerpany. Wykup plan Pro w Supabase, zanim minie okres ostrzegawczy.';
  elsif hit < p1 and hit - v_day <= 10 then k := 'kup'; t := 'czas wykupić plan Pro w Supabase. Zużyte jest ' || pct || '% darmowego limitu, przy obecnym ruchu skończy się około ' || to_char(hit, 'DD.MM') || '.';
  elsif pct >= 80 then k := '80'; t := 'zużyte jest ' || pct || '% darmowego limitu serwera. Odnowi się około ' || to_char(p1, 'DD.MM') || '.';
  elsif pct >= 50 then k := '50'; t := 'zużyte jest ' || pct || '% darmowego limitu serwera. Odnowi się około ' || to_char(p1, 'DD.MM') || '.'; end if;
  if k is not null and not exists (select 1 from public.guard_log g where g.kind = 'limit' and g.key = k || ':' || p0 and g.at > now() - (case when k in ('kup', 'koniec') then interval '2 days' else interval '40 days' end)) then
    perform public.guard_note('limit', k || ':' || p0, t); end if;
  return jsonb_build_object('od', p0, 'do', p1, 'zuzyte', used, 'procent', pct, 'dziennie', round(pace), 'koniec', hit, 'komunikat', t);
end $f$;
revoke all on function public.usage_tick() from public, anon, authenticated;

insert into public.usage_meta values (1, public.usage_calls(), 500000, 20) on conflict do nothing;
select cron.schedule('usage-tick', '7 * * * *', 'select public.usage_tick()');
-- game_warm: nie budzi serwera, gdy w ostatnich 50 sekundach ktoś grał, ani między 2:00 a 6:00
