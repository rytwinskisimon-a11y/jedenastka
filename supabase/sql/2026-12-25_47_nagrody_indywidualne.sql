-- Nagrody indywidualne na koniec sezonu ligi: trzy pierwsze miejsca w golach, asystach, odbiorach i czystych kontach, osobno w każdej lidze.
-- Miejsce liczy się z tych samych tabel, które widać na stronie (league_stats); przy równej liczbie miejsce jest wspólne. Nagrodę dostają tylko gracze,
-- zawodnicy komputera zajmują miejsca, ale nic nie dostają. Kwoty: public.prize('s', p1..p3), te same co PRZ.s w core.js.
do $m$ declare d text; x text[] := array[
  $a$    union all select 'yc', case sd$a$,
  $b$    union all select 'cs', v.club, 0, v.n from public.league_matches m
      cross join lateral (values (m.home, m.ag, m.sim->'lu'->0->0->>'n'), (m.away, m.hg, m.sim->'lu'->1->0->>'n')) v(club, lost, n)
     where m.lg = p_lg and m.season = p_season and m.hg is not null and m.sim is not null and v.lost = 0
    union all select 'yc', case sd$b$];
begin
  select pg_get_functiondef('public.league_stats(text,integer)'::regprocedure) into d;
  if (length(d) - length(replace(d, x[1], ''))) / length(x[1]) <> 1 then raise exception 'league_stats: wzorzec'; end if;
  execute replace(d, x[1], x[2]);
  select pg_get_functiondef('public.prize(text,text)'::regprocedure) into d;
  if (length(d) - length(replace(d, '"f":[400,1100,18,4]}', ''))) / length('"f":[400,1100,18,4]}') <> 1 then raise exception 'prize: wzorzec'; end if;
  execute replace(d, '"f":[400,1100,18,4]}', '"f":[400,1100,18,4]},' || E'\n    ' || '"s":{"p1":[150,0,8,2],"p2":[100,0,5,1],"p3":[60,0,3,1]}');
end $m$;

create or replace function public.league_awards(p_season integer) returns integer language plpgsql set search_path to '' as $f$
declare n int;
begin
  insert into public.rewards(user_id, d)
  select p.user_id, jsonb_build_object('k', 'info', 't', format('Koniec sezonu %s: %s. miejsce w klasyfikacji: %s (%s).', p_season, z.pl, z.nm, z.c),
    'w', z.a[1], 'pot', z.a[3], 'los', z.a[4], 'ind', jsonb_build_object('c', z.code, 'pl', z.pl, 'lg', z.lg))
  from (select l.lg, k.code, k.nm, r.e->>2 as name, (r.e->>3)::int as c, rank() over (partition by l.lg, k.code order by (r.e->>3)::int desc)::int as pl
          from public.leagues l cross join lateral public.league_stats(l.lg, p_season) s
          cross join (values ('g', 'g', 'gole'), ('a', 'a', 'asysty'), ('iv', 'i', 'odbiory'), ('cs', 'c', 'czyste konta')) k(key, code, nm)
          cross join lateral jsonb_array_elements(coalesce(s->k.key, '[]'::jsonb)) r(e)) q
    cross join lateral (select q.lg, q.code, q.nm, q.pl, q.c, public.prize('s', 'p' || q.pl) as a) z
    join public.players p on p.name = q.name
   where q.pl <= 3 and q.name is not null;
  get diagnostics n = row_count; return n;
end $f$;
revoke all on function public.league_awards(integer) from public, anon, authenticated;
grant execute on function public.league_awards(integer) to service_role;

do $m$ declare d text; a text := '    perform public.honours_save(v_season);';
begin
  select pg_get_functiondef('public.league_tick()'::regprocedure) into d;
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'league_tick: wzorzec'; end if;
  execute replace(d, a, E'    perform public.league_awards(v_season);\n' || a);
end $m$;
