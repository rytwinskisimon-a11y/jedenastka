-- Mocniejsze nagrody tygodniowe w Typerze i w Topie tygodnia (aktywny gracz zdobywa około 170 talentu dziennie):
-- 1. talent 200 i 12 losowań, 2. 120 i 8, 3. 80 i 5, miejsca 4-10: 40 i 2. Strzał tygodnia: 3 losowania.
-- Do typera dochodzi lista najlepszych trafień tygodnia (pole bt).
do $m$
declare d text;
  o1 text := $a$tal int[] := array[30, 20, 10]; los int[] := array[5, 3, 2]; lt text[] := array['5 losowań', '3 losowania', '2 losowania'];$a$;
  n1 text := $a$tal int[] := array[200, 120, 80, 40, 40, 40, 40, 40, 40, 40]; los int[] := array[12, 8, 5, 2, 2, 2, 2, 2, 2, 2]; lt text[] := array['12 losowań', '8 losowań', '5 losowań', '2 losowania', '2 losowania', '2 losowania', '2 losowania', '2 losowania', '2 losowania', '2 losowania'];$a$;
  t2 text := $a$b.name limit 3 loop$a$;
  t3 text := $a$        insert into public.tip_awards (user_id, wk, pl, pts) values (r.user_id, pw, v_n, r.pts);$a$;
  t4 text := $a$'los', 1,$a$;
  t5 text := $a$Nagroda: 1 losowanie kart.$a$;
  u2 text := $a$    limit 3$a$;
  i2 text := $a$    'aw', public.tip_aw(u),$a$;
begin
  d := pg_get_functiondef('public.tip_tick()'::regprocedure);
  if position(o1 in d) = 0 or position(t2 in d) = 0 or position(t3 in d) = 0 or position(t4 in d) = 0 or position(t5 in d) = 0 then raise exception 'tip_tick: nie znaleziono miejsca'; end if;
  d := replace(replace(replace(replace(replace(d, o1, n1), t2, 'b.name limit 10 loop'), t3, $n$        if v_n <= 3 then insert into public.tip_awards (user_id, wk, pl, pts) values (r.user_id, pw, v_n, r.pts); end if;$n$), t4, $n$'los', 3,$n$), t5, 'Nagroda: 3 losowania kart.');
  execute d;
  d := pg_get_functiondef('public.um_week_pay()'::regprocedure);
  if position(o1 in d) = 0 or position(u2 in d) = 0 then raise exception 'um_week_pay: nie znaleziono miejsca'; end if;
  execute replace(replace(d, o1, n1), u2, '    limit 10');
  d := pg_get_functiondef('public.tip_info()'::regprocedure);
  if position(i2 in d) = 0 then raise exception 'tip_info: nie znaleziono miejsca'; end if;
  execute replace(d, i2, i2 || $n$
    'bt', (select coalesce(jsonb_agg(z.x order by z.g desc, z.at, z.nm), '[]'::jsonb) from (
      select jsonb_build_array(p.name, m.lg, hc.name, ac.name, m.hg, m.ag, t.v, g.g, m.round, m.slot, extract(epoch from m.kickoff)::bigint) as x, g.g, t.at, p.name as nm
      from public.tips t join public.tip_matches m on m.day = t.day and m.n = t.n and m.res = t.v join public.players p on p.user_id = t.user_id
      join public.clubs hc on hc.id = m.home join public.clubs ac on ac.id = m.away
      cross join lateral (select case t.v when '1' then m.p1 when 'x' then m.px else m.p2 end as g) g
      where t.day between v_wk and v_wk + 6 and not exists (select 1 from public.admins a where a.user_id = t.user_id)
      order by g.g desc, t.at, p.name limit 15) z),$n$);
end $m$;
-- Numer kolejki i meczu w zestawie, żeby z typera dało się otworzyć przebieg meczu
do $m$ declare d text := pg_get_functiondef('public.tip_info()'::regprocedure); a text := 'm.res, m.hg, m.ag, t.v) order by m.kickoff'; begin
 if position(a in d) = 0 then raise exception 'tip_info: nie znaleziono miejsca'; end if;
 execute replace(d, a, 'm.res, m.hg, m.ag, t.v, m.round, m.slot) order by m.kickoff'); end $m$;
