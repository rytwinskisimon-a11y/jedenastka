-- Nowa nazwa w powiadomieniu: Drużyna dnia (wcześniej Jedenastka dnia)
create or replace function public.xi_tick() returns int language plpgsql set search_path to ''
as $function$
declare v_today date := (now() at time zone 'Europe/Warsaw')::date; m record; d record; n int := 0;
begin
  perform pg_advisory_xact_lock(7317);
  insert into public.xi_act (user_id, day)
    select p.user_id, v_today from public.players p
     where (p.updated_at at time zone 'Europe/Warsaw')::date = v_today
        or exists (select 1 from public.presence r where r.user_id = p.user_id and (r.at at time zone 'Europe/Warsaw')::date = v_today)
    on conflict do nothing;
  for m in select l.season, l.lg, l.round, l.slot, (l.kickoff at time zone 'Europe/Warsaw')::date as day from public.league_matches l
            where l.hg is not null and l.sim is not null and not exists (select 1 from public.xi_done x where x.season = l.season and x.lg = l.lg and x.round = l.round and x.slot = l.slot)
            order by l.kickoff loop
    insert into public.xi_games (season, round, user_id, day, lg, pos, pts, g, a, iv, sv, cs, w)
      select m.season, m.round, x.user_id, m.day, m.lg, x.pos, 4 * x.g + 3 * x.a + x.iv + x.sv + 4 * x.cs, x.g, x.a, x.iv, x.sv, x.cs, x.w
        from public.xi_match(m.season, m.lg, m.round, m.slot) x
      on conflict do nothing;
    insert into public.xi_done values (m.season, m.lg, m.round, m.slot);
    n := n + 1;
  end loop;
  -- dzień zamykamy po ostatnim meczu; nagrody od ogłoszenia, wcześniejsze dni są tylko historią
  for d in select g.day, max(g.season) as season from public.xi_games g where not exists (select 1 from public.xi_days y where y.day = g.day)
            group by g.day having not exists (select 1 from public.league_matches l where l.hg is null and (l.kickoff at time zone 'Europe/Warsaw')::date = g.day) order by g.day loop
    insert into public.xi_days (day, season) values (d.day, d.season);
    insert into public.xi_day (day, user_id, pos, n, pts, lg, g, a, iv, sv, cs)
      select d.day, r.user_id, r.pos, r.rn, r.pts, r.lg, r.g, r.a, r.iv, r.sv, r.cs from public.xi_rank(d.season, d.day) r where r.pts > 0 and r.rn <= public.xi_slots(r.pos);
    if d.day >= date '2026-12-30' then
      insert into public.rewards (user_id, d)
        select x.user_id, jsonb_build_object('k', 'info', 'pot', 15, 'los', 1, 't', format('Jesteś w Drużynie dnia! %s pkt w dzisiejszych meczach. Nagroda: talent +15 i losowanie karty.', x.pts))
          from public.xi_day x where x.day = d.day;
    end if;
  end loop;
  return n;
end $function$;
