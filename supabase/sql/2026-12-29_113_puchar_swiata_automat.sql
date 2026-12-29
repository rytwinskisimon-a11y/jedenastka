-- Puchar Świata, część 2: kadry przydzielane automatycznie, zwalnianie miejsc po nieobecnych i start dla graczy (nt_start).
-- Wpis do kadry: kraj trafia też do stanu i wizytówki gracza, więc jego flaga jest widoczna wszędzie obok nazwy.
create function public.nt_put(p_uid uuid, p_cc text) returns void language plpgsql set search_path to '' as $f$
begin
  insert into public.nt_squad(user_id, cc) values (p_uid, p_cc);
  update public.players set state = jsonb_set(state, '{nat}', to_jsonb(p_cc)), pub = case when pub is null then null else jsonb_set(pub, '{nat}', to_jsonb(p_cc)) end, rev = rev + 1 where user_id = p_uid;
end $f$;
create function public.nt_out(p_uid uuid) returns void language plpgsql set search_path to '' as $f$
begin
  delete from public.nt_squad where user_id = p_uid;
  update public.players set state = state - 'nat', pub = pub - 'nat', rev = rev + 1 where user_id = p_uid;
end $f$;
-- Dobór kraju: brakująca pozycja, potem liczba graczy, potem siła (mocny do słabszej kadry, słabszy do mocniejszej), reszta losowo
create function public.nt_pick(p_uid uuid) returns text language plpgsql set search_path to '' as $f$
declare v_pos text; v_pot numeric; v_med numeric; v_cc text;
begin
  select state->>'pos', public.nt_pot(pub) into v_pos, v_pot from public.players where user_id = p_uid;
  select percentile_cont(0.5) within group (order by public.nt_pot(p.pub)) into v_med from public.players p where public.nt_um(p.pub) >= 100 and p.updated_at > now() - interval '4 days';
  with c as (select t.cc, count(q.user_id) as n, count(q.user_id) filter (where p.state->>'pos' = v_pos) as ps, coalesce(sum(public.nt_pot(p.pub)), 0) as um
             from public.nt_teams t left join public.nt_squad q on q.cc = t.cc left join public.players p on p.user_id = q.user_id group by t.cc),
  d as (select c.*, rank() over (order by c.ps, c.n) as rk from c where c.n <= (select min(n) from c) + 1),
  e as (select d.cc from d where d.rk = 1 order by case when v_pot >= v_med then d.um else -d.um end, random() limit 3)
  select e.cc into v_cc from e order by random() limit 1;
  return v_cc;
end $f$;

-- Losowanie ręczne zostaje tylko w podglądzie administracji. Po starcie kadry przydziela nt_tick.
create or replace function public.nt_draw(p_uid uuid, p_arg jsonb, p_commit boolean) returns jsonb language plpgsql set search_path to '' as $f$
declare v_cc text; v_co boolean := coalesce(p_arg->>'co', '') = '1';
begin
  if (select open from public.nt_cfg) then return jsonb_build_object('ok', false, 'err', 'Kadrę dostajesz automatycznie, gdy masz 100 um i grasz co najmniej drugi dzień.'); end if;
  if not exists (select 1 from public.admins where user_id = p_uid) then return jsonb_build_object('ok', false, 'err', 'Puchar Świata ruszy wkrótce.'); end if;
  if not p_commit then return jsonb_build_object('ok', true); end if;
  perform pg_advisory_xact_lock(7331, 1);
  update public.nt_teams set coach = null where coach = p_uid;
  perform public.nt_out(p_uid);
  v_cc := public.nt_pick(p_uid);
  perform public.nt_put(p_uid, v_cc);
  if v_co then update public.nt_teams set coach = p_uid where cc = v_cc; end if;
  return public.nt_info(p_uid);
end $f$;

-- Selekcjoner może zwolnić miejsce gracza, którego nie ma w grze co najmniej 3 dni. Aktywnego gracza wyrzucić się nie da.
create function public.nt_kick(p_uid uuid, p_arg jsonb, p_commit boolean) returns jsonb language plpgsql set search_path to '' as $f$
declare v_cc text := (select t.cc from public.nt_teams t where t.coach = p_uid); v uuid; v_at timestamptz;
begin
  if v_cc is null then return jsonb_build_object('ok', false, 'err', 'Miejsca w kadrze zwalnia selekcjoner.'); end if;
  if p_commit then perform pg_advisory_xact_lock(7331, 1); end if;
  select q.user_id, p.updated_at into v, v_at from public.nt_squad q join public.players p on p.user_id = q.user_id where q.cc = v_cc and p.name = p_arg->>'n' and q.user_id <> p_uid;
  if v is null then return jsonb_build_object('ok', false, 'err', 'Tego gracza nie ma w Twojej kadrze.'); end if;
  if v_at > now() - interval '3 days' then return jsonb_build_object('ok', false, 'err', 'Ten gracz jest aktywny. Zwolnić można tylko miejsce kogoś, kto nie gra od 3 dni.'); end if;
  if not p_commit then return jsonb_build_object('ok', true); end if;
  perform public.nt_out(v);
  return public.nt_info(p_uid) || jsonb_build_object('msg', 'Miejsce jest wolne. Zajmie je następny pasujący gracz.');
end $f$;

-- Selekcjoner, którego nie było 4 dni, oddaje funkcję najlepszemu grającemu z kadry; wolne miejsce obsadzamy tak samo
create or replace function public.nt_coaches() returns void language plpgsql set search_path to '' as $f$
declare t record; v uuid;
begin
  if not (select open from public.nt_cfg) then return; end if;
  for t in select x.cc, x.name, x.coach from public.nt_teams x left join public.players p on p.user_id = x.coach where x.coach is null or p.updated_at < now() - interval '4 days' loop
    select q.user_id into v from public.nt_squad q join public.players p on p.user_id = q.user_id
      where q.cc = t.cc and q.user_id is distinct from t.coach and p.updated_at > now() - interval '4 days' order by public.nt_um(p.pub) desc, p.name limit 1;
    continue when v is null;
    update public.nt_teams set coach = v where cc = t.cc;
    insert into public.rewards(user_id, d) values (v, jsonb_build_object('k', 'info', 't', format('Zostajesz selekcjonerem kadry: %s. Szczegóły w Rozgrywkach, w zakładce Puchar Świata.', t.name)));
  end loop;
end $f$;

-- Co 5 minut: selekcjonerzy, zwolnienie miejsc po 5 dniach nieobecności i nowe przydziały (od 100 um, co najmniej drugi dzień gry), od najmocniejszych.
-- Kadry zamykają się 24 stycznia o 22:00.
create function public.nt_tick() returns int language plpgsql set search_path to '' as $f$
declare x record; v_cc text; n int := 0;
begin
  if not (select open from public.nt_cfg) then return 0; end if;
  perform pg_advisory_xact_lock(7331, 1);
  perform public.nt_coaches();
  if now() >= timestamptz '2027-01-24 22:00 Europe/Warsaw' then return 0; end if;
  for x in select q.user_id from public.nt_squad q join public.players p on p.user_id = q.user_id
           where p.updated_at < now() - interval '5 days' and not exists (select 1 from public.nt_teams t where t.coach = q.user_id) loop
    perform public.nt_out(x.user_id);
  end loop;
  for x in select p.user_id from public.players p
           where public.nt_um(p.pub) >= 100 and p.state->>'pos' is not null and p.updated_at > now() - interval '3 days'
             and (p.updated_at at time zone 'Europe/Warsaw')::date > (p.created_at at time zone 'Europe/Warsaw')::date
             and not exists (select 1 from public.nt_squad q where q.user_id = p.user_id) and not exists (select 1 from public.admins a where a.user_id = p.user_id)
           order by public.nt_pot(p.pub) desc, p.name limit 300 loop
    v_cc := public.nt_pick(x.user_id);
    perform public.nt_put(x.user_id, v_cc);
    insert into public.rewards(user_id, d) values (x.user_id, jsonb_build_object('k', 'info', 't', format('Masz reprezentację: %s. Zagrasz w Pucharze Świata, 25-28 stycznia. Kadrę zobaczysz w Rozgrywkach.', (select t.name from public.nt_teams t where t.cc = v_cc))));
    n := n + 1;
  end loop;
  return n;
end $f$;

-- Start dla graczy (ręcznie, raz): 16 najlepszych z rankingu um grających w ostatnich 4 dniach zostaje selekcjonerami, każdy w innym kraju; stare flagi znikają, reszta dostaje kadry
create or replace function public.nt_start() returns int language plpgsql set search_path to '' as $f$
declare x record;
begin
  perform pg_advisory_xact_lock(7331, 1);
  if (select open from public.nt_cfg) then return 0; end if;
  update public.nt_teams set coach = null where coach is not null; delete from public.nt_squad where true;
  update public.players set state = state - 'nat', pub = pub - 'nat', rev = rev + 1 where state ? 'nat';
  for x in select a.user_id, b.cc, b.name from
      (select p.user_id, row_number() over (order by public.nt_um(p.pub) desc, p.name) as n from public.players p where p.updated_at > now() - interval '4 days' and public.nt_um(p.pub) >= 100
         and p.state->>'pos' is not null and not exists (select 1 from public.admins z where z.user_id = p.user_id)) a
      join (select t.cc, t.name, row_number() over (order by random()) as n from public.nt_teams t) b on b.n = a.n loop
    perform public.nt_put(x.user_id, x.cc);
    update public.nt_teams set coach = x.user_id where cc = x.cc;
    insert into public.rewards(user_id, d) values (x.user_id, jsonb_build_object('k', 'info', 't', format('Jesteś w najlepszej szesnastce rankingu i zostajesz selekcjonerem kadry: %s. Szczegóły w Rozgrywkach, w zakładce Puchar Świata.', x.name)));
  end loop;
  update public.nt_cfg set open = true where id;
  return public.nt_tick();
end $f$;

do $do$
declare s text; n text;
begin
  -- selekcjoner widzi przy graczach swojej kadry znak, że kogoś nie ma od 3 dni
  s := pg_get_functiondef('public.nt_info(uuid)'::regprocedure);
  n := replace(s, 'limit 1) as klub from sq', 'limit 1) as klub, case when p.updated_at < now() - interval ''3 days'' and exists (select 1 from public.nt_teams z where z.cc = sq.cc and z.coach = p_uid) then 1 else 0 end as idl from sq');
  n := replace(n, 'f.pot, f.klub)', 'f.pot, f.klub, f.idl)');
  if n not like '%f.idl)%' or n not like '%as idl from sq%' then raise exception 'nt_info: nie znaleziono miejsca'; end if;
  execute n;
  s := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  n := replace(s, '  if p_op = ''ntdraw'' then', '  if p_op = ''ntkick'' then return public.nt_kick(p_uid, p_arg, p_commit); end if;' || chr(10) || '  if p_op = ''ntdraw'' then');
  if n = s then raise exception 'player_api: nie znaleziono miejsca'; end if;
  execute n;
end $do$;
revoke all on function public.nt_put(uuid, text), public.nt_out(uuid), public.nt_pick(uuid), public.nt_kick(uuid, jsonb, boolean), public.nt_tick() from public, anon, authenticated;
grant execute on function public.nt_put(uuid, text), public.nt_out(uuid), public.nt_pick(uuid), public.nt_kick(uuid, jsonb, boolean), public.nt_tick() to service_role;
select cron.schedule('nt-coaches', '3-59/5 * * * *', 'select public.nt_tick()');
