-- Selekcjoner wybiera kadrę (decyzja właściciela 1.01.2027): najwyżej 18 miejsc, zwolniony gracz zostaje w swoim kraju poza kadrą i może dostać powołanie.
alter table public.nt_squad add column if not exists poza boolean not null default false;
create or replace function public.nt_put(p_uid uuid, p_cc text) returns void language plpgsql set search_path to '' as $$
begin
  insert into public.nt_squad(user_id, cc, poza) values (p_uid, p_cc, (select count(*) >= 18 from public.nt_squad q where q.cc = p_cc and not q.poza));
  update public.players set state = jsonb_set(state, '{nat}', to_jsonb(p_cc)), pub = case when pub is null then null else jsonb_set(pub, '{nat}', to_jsonb(p_cc)) end, rev = rev + 1 where user_id = p_uid;
end $$;
-- p_arg: n = nazwa gracza, in = 1 powołanie, bez tego zwolnienie miejsca. Powiadomienie najwyżej raz na 6 godzin dla jednego gracza.
create or replace function public.nt_kick(p_uid uuid, p_arg jsonb, p_commit boolean) returns jsonb language plpgsql set search_path to '' as $$
declare t record; v uuid; v_out boolean; v_in boolean := coalesce(p_arg->>'in', '') = '1';
begin
  select x.cc, x.name into t from public.nt_teams x where x.coach = p_uid;
  if t.cc is null or not (select c.open from public.nt_cfg c) then return jsonb_build_object('ok', false, 'err', 'Kadrę wybiera selekcjoner.'); end if;
  if now() >= timestamptz '2027-01-24 22:00 Europe/Warsaw' then return jsonb_build_object('ok', false, 'err', 'Kadry są już zamknięte.'); end if;
  if p_commit then perform pg_advisory_xact_lock(7331, 1); end if;
  select q.user_id, q.poza into v, v_out from public.nt_squad q join public.players p on p.user_id = q.user_id where q.cc = t.cc and p.name = p_arg->>'n';
  if v is null then return jsonb_build_object('ok', false, 'err', 'Tego gracza nie ma w Twoim kraju.'); end if;
  if v = p_uid then return jsonb_build_object('ok', false, 'err', 'Selekcjoner zawsze jest w kadrze.'); end if;
  if v_in and not v_out then return jsonb_build_object('ok', false, 'err', 'Ten gracz jest już w kadrze.'); end if;
  if not v_in and v_out then return jsonb_build_object('ok', false, 'err', 'Ten gracz jest już poza kadrą.'); end if;
  if v_in and (select count(*) from public.nt_squad q where q.cc = t.cc and not q.poza) >= 18 then return jsonb_build_object('ok', false, 'err', 'W kadrze jest komplet 18 graczy. Najpierw zwolnij czyjeś miejsce.'); end if;
  if not p_commit then return jsonb_build_object('ok', true); end if;
  update public.nt_squad set poza = not v_in where user_id = v;
  if not v_in then
    update public.nt_teams set lineup = jsonb_set(lineup, '{x}', (select jsonb_agg(case when e.u = to_jsonb(v::text) then 'null'::jsonb else e.u end order by e.i) from jsonb_array_elements(lineup->'x') with ordinality e(u, i))) where cc = t.cc and jsonb_typeof(lineup->'x') = 'array';
  end if;
  if not exists (select 1 from public.rewards r where r.user_id = v and r.d ? 'ntk' and r.at > now() - interval '6 hours') then
    insert into public.rewards(user_id, d) values (v, jsonb_build_object('k', 'info', 'ntk', 1, 't', case when v_in then format('Masz powołanie do kadry: %s.', t.name) else format('Selekcjoner zwolnił Twoje miejsce w kadrze: %s. Nadal jesteś graczem tego kraju i możesz dostać powołanie.', t.name) end));
  end if;
  return public.nt_info(p_uid) || jsonb_build_object('msg', case when v_in then 'Gracz jest w kadrze.' else 'Miejsce w kadrze jest wolne.' end);
end $$;
do $d$ declare s text; n text; begin
  s := pg_get_functiondef('public.nt_info(uuid)'::regprocedure);
  n := replace(replace(s, 'f.klub, f.idl) order by', 'f.klub, f.idl, f.o) order by'), 'then 1 else 0 end as idl from sq join', 'then 1 else 0 end as idl, coalesce((select w.poza from public.nt_squad w where w.user_id = sq.user_id), false)::int as o from sq join');
  if length(n) < length(s) + 100 then raise exception 'nt_info'; end if; execute n;
  s := pg_get_functiondef('public.nt_line(uuid,jsonb,boolean)'::regprocedure);
  n := replace(s, 'where q.cc = v_cc) z', 'where q.cc = v_cc and not q.poza) z'); if n = s then raise exception 'nt_line'; end if; execute n;
  s := pg_get_functiondef('public.nt_coaches()'::regprocedure);
  n := replace(s, 'where q.cc = t.cc and q.user_id', 'where q.cc = t.cc and not q.poza and q.user_id'); if n = s then raise exception 'nt_coaches'; end if; execute n;
end $d$;
revoke all on function public.nt_put(uuid, text), public.nt_kick(uuid, jsonb, boolean), public.nt_info(uuid), public.nt_line(uuid, jsonb, boolean), public.nt_coaches() from public, anon, authenticated;
grant execute on function public.nt_put(uuid, text), public.nt_kick(uuid, jsonb, boolean), public.nt_info(uuid), public.nt_line(uuid, jsonb, boolean), public.nt_coaches() to service_role;
