-- Licznik osób online: gra co 2 minuty zgłasza obecność zalogowanego gracza, a baza liczy zgłoszenia z ostatnich 5 minut.
-- Wiersze starsze niż 15 minut są kasowane, więc tabela nie przechowuje historii aktywności.
create table if not exists public.presence(
  user_id uuid primary key references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
alter table public.presence enable row level security;
revoke all on public.presence from anon, authenticated;

create or replace function public.presence_ping() returns void
language sql security definer set search_path to 'public' as $$
  insert into presence(user_id, at)
  select auth.uid(), now() where auth.uid() is not null
  on conflict (user_id) do update set at = excluded.at where presence.at < now() - interval '45 seconds';
$$;
revoke execute on function public.presence_ping() from public, anon;
grant execute on function public.presence_ping() to authenticated;

create or replace function public.public_stats_refresh() returns void
language plpgsql security definer set search_path to 'public' as $function$
declare s jsonb := public.public_stats(); n integer := coalesce((s->>'players')::integer, 0); o integer;
begin
  delete from presence where at < now() - interval '15 minutes';
  select count(*) into o from presence where at > now() - interval '5 minutes';
  insert into public_stats_cache(id, body, at) values (1, jsonb_build_object(
      'ok', true, 'players', n,
      'clubs', coalesce((s->>'clubs')::integer, 0),
      'matches', coalesce((s->>'matches')::bigint, 0),
      'top', case when n >= 5 and jsonb_typeof(s->'top') = 'array' then s->'top' else '[]'::jsonb end,
      'online', o,
      'now', (extract(epoch from now()) * 1000)::bigint), now())
  on conflict (id) do update set body = excluded.body, at = excluded.at;
end $function$;
