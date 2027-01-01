-- Reprezentacja dla każdego od 100 um, od razu (decyzja właściciela 1.01.2027). Bez warunku drugiego dnia i aktywności, nikt nie wypada za nieobecność.
-- Kadra kraju jest bez limitu; osiemnastkę na turniej wybierze selekcjoner. Jednorazowo: 74 graczy rozdzielonych po pozycjach i sile, dotychczasowi zostali w swoich krajach.
do $r$ declare x record; v text; best numeric; ba uuid; bb uuid; i int := 0; begin
  perform pg_advisory_xact_lock(7331, 1);
  create temp table g on commit drop as select p.user_id, p.state->>'pos' as pos, public.nt_pot(p.pub) as pot, q.cc, q.cc is null as nowy from public.players p left join public.nt_squad q on q.user_id = p.user_id
    where public.nt_um(p.pub) >= 100 and p.state->>'pos' is not null and not exists (select 1 from public.admins a where a.user_id = p.user_id);
  for x in select * from g where nowy order by array_position(array['BR', 'OBR', 'POM', 'NAP'], pos), pot desc loop
    select t.cc into v from public.nt_teams t left join g on g.cc = t.cc group by t.cc order by count(*) filter (where g.pos = x.pos), coalesce(sum(g.pot), 0), t.cc limit 1;
    update g set cc = v where user_id = x.user_id;
  end loop;
  loop i := i + 1; exit when i > 300;
    select a.user_id, b.user_id, (a.pot - b.pot) * (sa.s - sb.s - (a.pot - b.pot)) into ba, bb, best from g a join g b on a.pos = b.pos and a.cc <> b.cc and a.nowy and b.nowy and a.pot > b.pot
      join (select cc, sum(pot) as s from g group by cc) sa on sa.cc = a.cc join (select cc, sum(pot) as s from g group by cc) sb on sb.cc = b.cc order by 3 desc limit 1;
    exit when best is null or best < 100;
    select cc into v from g where user_id = ba; update g set cc = (select cc from g where user_id = bb) where user_id = ba; update g set cc = v where user_id = bb;
  end loop;
  for x in select g.user_id, g.cc, t.name from g join public.nt_teams t on t.cc = g.cc where g.nowy loop
    perform public.nt_put(x.user_id, x.cc);
    insert into public.rewards(user_id, d) values (x.user_id, jsonb_build_object('k', 'info', 't', format('Masz reprezentację: %s. Puchar Świata gramy od 25 do 28 stycznia. Swoją reprezentację zobaczysz w zakładce Kadra.', x.name)));
  end loop;
end $r$;
create or replace function public.nt_tick() returns integer language plpgsql set search_path to '' as $$
declare x record; v_cc text; n int := 0;
begin
  if not (select open from public.nt_cfg) then return 0; end if;
  perform pg_advisory_xact_lock(7331, 1);
  perform public.nt_coaches();
  if now() >= timestamptz '2027-01-24 22:00 Europe/Warsaw' then return 0; end if;
  for x in select p.user_id from public.players p
           where public.nt_um(p.pub) >= 100 and p.state->>'pos' is not null
             and not exists (select 1 from public.nt_squad q where q.user_id = p.user_id) and not exists (select 1 from public.admins a where a.user_id = p.user_id)
           order by public.nt_pot(p.pub) desc, p.name limit 300 loop
    v_cc := public.nt_pick(x.user_id);
    perform public.nt_put(x.user_id, v_cc);
    insert into public.rewards(user_id, d) values (x.user_id, jsonb_build_object('k', 'info', 't', format('Masz reprezentację: %s. Puchar Świata gramy od 25 do 28 stycznia. Swoją reprezentację zobaczysz w zakładce Kadra.', (select t.name from public.nt_teams t where t.cc = v_cc))));
    n := n + 1;
  end loop;
  return n;
end $$;
-- Nikt nie wypada z kadry, więc selekcjoner nie zwalnia miejsc, tylko wybiera skład
create or replace function public.nt_kick(p_uid uuid, p_arg jsonb, p_commit boolean) returns jsonb language plpgsql set search_path to '' as $$
begin return jsonb_build_object('ok', false, 'err', 'Gracze zostają w swojej kadrze. Zmień skład i wystaw lepszego.'); end $$;
do $d$ declare s text := pg_get_functiondef('public.nt_draw(uuid,jsonb,boolean)'::regprocedure); n text; begin
  n := replace(s, 'Kadrę dostajesz automatycznie, gdy masz 100 um i grasz co najmniej drugi dzień.', 'Kadrę dostajesz automatycznie, gdy masz 100 um.');
  if n = s then raise exception 'nt_draw'; end if; execute n; end $d$;
select cron.alter_job((select jobid from cron.job where jobname = 'nt-coaches'), schedule := '* * * * *');
revoke all on function public.nt_tick(), public.nt_kick(uuid, jsonb, boolean), public.nt_draw(uuid, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.nt_tick(), public.nt_kick(uuid, jsonb, boolean), public.nt_draw(uuid, jsonb, boolean) to service_role;
