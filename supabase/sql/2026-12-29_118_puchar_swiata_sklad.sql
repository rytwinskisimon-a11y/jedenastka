-- Puchar Świata: selekcjoner ustawia skład. nt_teams.lineup = {"f":"4-4-2","x":[11 miejsc: user_id albo null]}, kolejność: bramkarz, obrona, pomoc, atak.
-- Brak składu (null) znaczy, że gra układa go sama. Wolne miejsca i miejsca po graczach, których nie ma już w kadrze, uzupełnia ta sama zasada co w ui.js (ntXI).
alter table public.nt_teams add column if not exists lineup jsonb;

create or replace function public.nt_line(p_uid uuid, p_arg jsonb, p_commit boolean) returns jsonb language plpgsql set search_path to '' as $f$
declare v_cc text := (select t.cc from public.nt_teams t where t.coach = p_uid); v_f text := p_arg->>'f'; v_x jsonb := p_arg->'x'; v_ids jsonb; v_n int; v_ok int; v_d int;
begin
  if v_cc is null or not (select c.open from public.nt_cfg c) then return jsonb_build_object('ok', false, 'err', 'Skład ustawia selekcjoner kadry.'); end if;
  if p_arg->>'auto' = '1' then
    if not p_commit then return jsonb_build_object('ok', true); end if;
    update public.nt_teams set lineup = null where cc = v_cc;
    return public.nt_info(p_uid) || jsonb_build_object('msg', 'Skład układa się teraz sam, według potencjału.');
  end if;
  if v_f is null or v_f not in ('4-4-2', '4-3-3', '4-5-1', '3-5-2', '3-4-3', '5-3-2', '5-4-1') or jsonb_typeof(v_x) is distinct from 'array' then return jsonb_build_object('ok', false, 'err', 'Nieprawidłowy skład.'); end if;
  if jsonb_array_length(v_x) <> 11 or exists (select 1 from jsonb_array_elements(v_x) e where jsonb_typeof(e) not in ('string', 'null')) then return jsonb_build_object('ok', false, 'err', 'Nieprawidłowy skład.'); end if;
  select count(*), count(distinct e) into v_n, v_d from jsonb_array_elements_text(v_x) e where e is not null;
  if v_n = 0 or v_n <> v_d then return jsonb_build_object('ok', false, 'err', 'Każdy gracz może zająć tylko jedno miejsce.'); end if;
  select jsonb_agg(z.user_id order by e.i), count(z.user_id) into v_ids, v_ok from jsonb_array_elements_text(v_x) with ordinality e(n, i)
    left join (select q.user_id, p.name from public.nt_squad q join public.players p on p.user_id = q.user_id where q.cc = v_cc) z on z.name = e.n;
  if v_ok <> v_n then return jsonb_build_object('ok', false, 'err', 'Ktoś z tego składu nie jest już w kadrze. Otwórz kadrę jeszcze raz.'); end if;
  if not p_commit then return jsonb_build_object('ok', true); end if;
  update public.nt_teams set lineup = jsonb_build_object('f', v_f, 'x', v_ids) where cc = v_cc;
  return public.nt_info(p_uid) || jsonb_build_object('msg', 'Skład zapisany.');
end $f$;
revoke all on function public.nt_line(uuid, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.nt_line(uuid, jsonb, boolean) to service_role;

do $$ declare s text; n text; begin
  -- składy w odpowiedzi: {"PL":["4-4-2",[nazwy albo null]]}
  s := pg_get_functiondef('public.nt_info(uuid)'::regprocedure);
  n := replace(s, '''me'', (select q.cc', '''l'', (select coalesce(jsonb_object_agg(t.cc, jsonb_build_array(t.lineup->>''f'', (select jsonb_agg((select p.name from public.nt_squad q join public.players p on p.user_id = q.user_id where q.cc = t.cc and q.user_id::text = e.u) order by e.i) from jsonb_array_elements_text(t.lineup->''x'') with ordinality e(u, i)))), ''{}''::jsonb) from public.nt_teams t where t.lineup is not null and v_open),' || chr(10) || '    ''me'', (select q.cc');
  if n = s then raise exception 'nt_info: brak miejsca'; end if; execute n;
  s := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  n := replace(s, '  if p_op = ''ntkick'' then', '  if p_op = ''ntline'' then return public.nt_line(p_uid, p_arg, p_commit); end if;' || chr(10) || '  if p_op = ''ntkick'' then');
  if n = s then raise exception 'player_api: brak miejsca'; end if; execute n;
end $$;
