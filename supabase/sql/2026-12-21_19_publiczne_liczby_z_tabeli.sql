-- Liczby i ranking na stronę główną czytane z jednowierszowej tabeli zamiast z funkcji serwera.
-- Dzięki temu odwiedziny strony głównej nie zużywają puli wywołań funkcji. Tabelę odświeża baza co 2 minuty.
-- W środku jest tylko to, co było publiczne do tej pory: liczba zawodników, klubów i meczów oraz ranking (nazwa, um, klub) od 5 graczy.
create table if not exists public.public_stats_cache (
  id integer primary key check (id = 1),
  body jsonb not null,
  at timestamptz not null default now()
);
alter table public.public_stats_cache enable row level security;
drop policy if exists public_stats_cache_read on public.public_stats_cache;
create policy public_stats_cache_read on public.public_stats_cache for select to anon, authenticated using (true);
revoke all on public.public_stats_cache from anon, authenticated;
grant select on public.public_stats_cache to anon, authenticated;

create or replace function public.public_stats_refresh() returns void
language plpgsql security definer set search_path = public as $$
declare s jsonb := public.public_stats(); n integer := coalesce((s->>'players')::integer, 0);
begin
  insert into public_stats_cache(id, body, at) values (1, jsonb_build_object(
      'ok', true, 'players', n,
      'clubs', coalesce((s->>'clubs')::integer, 0),
      'matches', coalesce((s->>'matches')::bigint, 0),
      'top', case when n >= 5 and jsonb_typeof(s->'top') = 'array' then s->'top' else '[]'::jsonb end,
      'now', (extract(epoch from now()) * 1000)::bigint), now())
  on conflict (id) do update set body = excluded.body, at = excluded.at;
end $$;
revoke execute on function public.public_stats_refresh() from public, anon, authenticated;
grant execute on function public.public_stats_refresh() to service_role;
select cron.unschedule('public-stats') where exists (select 1 from cron.job where jobname = 'public-stats');
select cron.schedule('public-stats', '*/2 * * * *', 'select public.public_stats_refresh()');
select public.public_stats_refresh();
