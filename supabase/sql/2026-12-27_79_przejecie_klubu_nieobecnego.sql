-- Klub gracza, którego nie ma w grze od 4 dni, można przejąć (WDROŻONE 27 grudnia 2026, migracje `przejecie_klubu_*`).
-- club_idle: 0 nie, 1 może każdy, 2 pierwszeństwo ma aktywny zawodnik klubu. Zmiana liczby dni: trzy razy interval poniżej,
-- tekst w club_seize i napisy w ui.js („4 dni”).
create or replace function public.club_idle(p_id smallint) returns integer language sql stable set search_path to '' as
$$ select case
    when now() < timestamptz '2026-12-27 14:00:00+01' or c.owner is null or c.lg is null or coalesce(c.joined_at, '-infinity') > now() - interval '4 days' then 0
    when exists (select 1 from public.admins a where a.user_id = c.owner) then 0
    when greatest(p.updated_at, coalesce((select pr.at from public.presence pr where pr.user_id = c.owner), '-infinity')) > now() - interval '4 days' then 0
    when exists (select 1 from public.club_members m join public.players q on q.user_id = m.user_id where m.club_id = c.id and q.updated_at > now() - interval '4 days') then 2
    else 1 end
  from public.clubs c join public.players p on p.user_id = c.owner where c.id = p_id $$;
create or replace function public.club_idle_info(p_uid uuid, p_id smallint) returns jsonb language sql stable set search_path to '' as
$$ select jsonb_build_object('old', c.owner, 'bot', c.bot_name, 'name', c.name, 'mem', x.mem, 'sg', (select coalesce(sum(g.price), 0) from public.club_signings g where g.club = c.id))
  from public.clubs c cross join lateral (select exists (select 1 from public.club_members m where m.club_id = c.id and m.user_id = p_uid) as mem, coalesce(public.club_idle(c.id), 0) as f) x
  where c.id = p_id and c.owner <> p_uid and (x.f = 1 or (x.f = 2 and x.mem)) and (x.mem or public.club_can(p_uid, c.factor))
    and not exists (select 1 from public.clubs o where o.owner = p_uid) and (x.mem or not exists (select 1 from public.club_members m where m.user_id = p_uid)) $$;
create or replace function public.club_seize(p_uid uuid, p_id smallint, p_rev bigint, p_state jsonb, p_pub jsonb) returns text language plpgsql set search_path to '' as
$$ declare i jsonb; v_old uuid; v_name text; v_had record;
begin
  perform pg_advisory_xact_lock(7311);
  i := public.club_idle_info(p_uid, p_id);
  if i is null or p_state is null or jsonb_typeof(p_state->'club') = 'object' or nullif(p_pub->>'club', '') is not null then return null; end if;
  v_old := (i->>'old')::uuid; v_name := case when (i->>'mem')::boolean then i->>'name' else i->>'bot' end;
  update public.players set state = p_state, pub = p_pub, rev = rev + 1 where user_id = v_old and rev = p_rev;
  if not found then return null; end if;
  select season, at into v_had from public.club_left where user_id = v_old;
  if (i->>'mem')::boolean then delete from public.club_members where user_id = p_uid;
  else
    insert into public.rewards(user_id, d) select m.user_id, jsonb_build_object('t', 'Klub ' || (i->>'name') || ' ma nowego właściciela. Kadra została rozwiązana.', 'k', 'info', 'team', false) from public.club_members m where m.club_id = p_id;
    delete from public.club_members where club_id = p_id;
  end if;
  delete from public.club_apps where club_id = p_id or user_id = p_uid;
  delete from public.club_signings where club = p_id;
  update public.clubs set owner = p_uid, name = v_name, joined_at = now(),
    descr = case when (i->>'mem')::boolean then descr end, crest = case when (i->>'mem')::boolean then crest end where id = p_id;
  delete from public.club_left where user_id = v_old;
  if v_had.season is not null then insert into public.club_left(user_id, season, at) values (v_old, v_had.season, v_had.at) on conflict (user_id) do nothing; end if;
  insert into public.rewards(user_id, d) values (v_old, jsonb_build_object('k', 'info', 't', 'Klub ' || (i->>'name') || ' przejął inny gracz, bo nie było Cię 4 dni. Stadion i budżet czekają na nowy klub.'));
  delete from public.api_cache where k = 'clubrank';
  return v_name;
end $$;
revoke all on function public.club_idle(smallint), public.club_idle_info(uuid, smallint), public.club_seize(uuid, smallint, bigint, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.club_idle(smallint), public.club_idle_info(uuid, smallint), public.club_seize(uuid, smallint, bigint, jsonb, jsonb) to service_role;
-- Do tego podmiany w: league_info (pole 'idl', liczba wolnych, 'lk'), player_api_solo_in (clubrank: dziewiąte pole idl, próg czołówki), club_pick_in (okno trzech klubów).
