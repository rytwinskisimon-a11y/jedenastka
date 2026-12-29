-- Gdy właściciel odchodzi, klub dostaje tylko gracz z drużyny, który był w grze w ciągu ostatnich 4 dni (ten sam próg co przy przejmowaniu klubów nieobecnych). Gdy takiego nie ma, klub wraca do komputera.
-- Data przejęcia jest prawdziwa. Wcześniej stała tydzień w przód, żeby synchronizacja nie odebrała klubu, zanim nowy właściciel się zaloguje.
-- Teraz chroni go nieodebrana wiadomość o klubie, najwyżej przez 7 dni.
create or replace function public.heir_wait(p_uid uuid) returns boolean language sql stable set search_path to '' as $f$
  select exists (select 1 from public.rewards w join public.players p on p.user_id = w.user_id
    where w.user_id = p_uid and w.d ? 'own' and w.at > now() - interval '7 days' and w.id > coalesce(case when (p.state->>'rwId') ~ '^[0-9]+$' then (p.state->>'rwId')::bigint end, 0)) $f$;
revoke all on function public.heir_wait(uuid) from public, anon, authenticated; grant execute on function public.heir_wait(uuid) to service_role;
do $m$ declare d text; a text; b text;
begin
  select pg_get_functiondef('public.league_sync()'::regprocedure) into d;
  a := 'where m.club_id = c.id' || chr(10) || '        order by'; b := 'where m.club_id = c.id and p.updated_at > now() - interval ''4 days''' || chr(10) || '        order by';
  if position(a in d) = 0 then raise exception 'league_sync: spadkobierca'; end if; d := replace(d, a, b);
  a := 'joined_at = now() + interval ''7 days'''; if position(a in d) = 0 then raise exception 'league_sync: data'; end if; d := replace(d, a, 'joined_at = now()');
  a := 'nullif(p.pub->>''club'', '''') is not null) loop'; if position(a in d) = 0 then raise exception 'league_sync: warunek'; end if; d := replace(d, a, 'nullif(p.pub->>''club'', '''') is not null) and not public.heir_wait(c.owner) loop');
  execute d;
  select pg_get_functiondef(oid) into d from pg_proc where proname = 'tick_due' and pronamespace = 'public'::regnamespace;
  a := 'and c.joined_at < now() - interval ''2 minutes'' and not exists('; if position(a in d) = 0 then raise exception 'tick_due'; end if;
  execute replace(d, a, 'and c.joined_at < now() - interval ''2 minutes'' and not public.heir_wait(c.owner) and not exists(');
end $m$;
update public.clubs c set joined_at = c.joined_at - interval '7 days' where c.joined_at > now();
