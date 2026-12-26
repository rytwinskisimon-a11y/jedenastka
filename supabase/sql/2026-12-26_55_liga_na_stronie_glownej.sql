-- Liga na stronie przed zalogowaniem: ostatnie wyniki, strzelcy (tylko gracze) i czołówka tabel. Same publiczne nazwy.
create or replace function public.public_league() returns jsonb language sql stable set search_path to 'public' as $f$
  with se as (select season s from league_meta),
  adm as (select p.name from players p join admins a on a.user_id = p.user_id),
  res as (select m.lg, h.name hn, k.name an, m.hg, m.ag, floor(extract(epoch from m.kickoff))::bigint ko from league_matches m join clubs h on h.id = m.home join clubs k on k.id = m.away
           where m.season = (select s from se) and m.hg is not null order by m.kickoff desc, m.lg limit 12),
  sc as (select r.e->>2 n, (r.e->>3)::int g, (select name from clubs where id = (r.e->>0)::int) cl, l.lg from leagues l cross join lateral public.league_stats(l.lg, (select s from se)) st
           cross join lateral jsonb_array_elements(coalesce(st->'g', '[]'::jsonb)) r(e) where jsonb_typeof(r.e->2) = 'string' and r.e->>2 not in (select name from adm) order by 2 desc, 1 limit 20),
  pt as (select m.lg, v.cid, sum(case when v.gf > v.ga then 3 when v.gf = v.ga then 1 else 0 end) p, count(*) n, sum(v.gf - v.ga) d, sum(v.gf) gf
           from league_matches m cross join lateral (values (m.home, m.hg, m.ag), (m.away, m.ag, m.hg)) v(cid, gf, ga) where m.season = (select s from se) and m.hg is not null group by 1, 2),
  tb as (select pt.*, row_number() over (partition by lg order by p desc, d desc, gf desc, cid) i from pt)
  select jsonb_build_object('n', (select count(*) from league_matches m where m.season = (select s from se) and m.hg is not null),
    'last', (select coalesce(jsonb_agg(jsonb_build_array(lg, hn, an, hg, ag, ko) order by ko desc, lg), '[]'::jsonb) from res),
    'sc', (select coalesce(jsonb_agg(jsonb_build_array(n, g, cl, lg) order by g desc, n), '[]'::jsonb) from sc),
    'tb', (select coalesce(jsonb_object_agg(z.lg, z.t), '{}'::jsonb) from (select tb.lg, jsonb_agg(jsonb_build_array(c.name, tb.p, tb.n, tb.d,
        (select p.name from players p where p.user_id = c.owner and p.name not in (select name from adm))) order by tb.i) t from tb join clubs c on c.id = tb.cid where tb.i <= 5 group by tb.lg) z)) $f$;
revoke all on function public.public_league() from public, anon, authenticated;
grant execute on function public.public_league() to service_role;
do $$ declare d text; a text := $q$      'online', o,$q$; b text := $q$'online', o, 'lig', v_l,$q$; begin
  select pg_get_functiondef('public.public_stats_refresh()'::regprocedure) into d;
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'online'; end if;
  d := replace(d, a, '      ' || b);
  d := replace(d, 'o integer;', 'o integer; v_l jsonb; v_n integer;');
  -- liga liczy się tylko wtedy, gdy przybył zakończony mecz; błąd nie zatrzymuje pozostałych liczb
  d := replace(d, '  insert into public_stats_cache(id', '  select body->''lig'' into v_l from public_stats_cache where id = 1;
  select count(*) into v_n from league_matches m where m.season = (select season from league_meta) and m.hg is not null;
  if v_l is null or (v_l->>''n'')::int is distinct from v_n then
    begin v_l := public.public_league(); exception when others then raise warning ''public_league: %'', sqlerrm; end;
  end if;
  insert into public_stats_cache(id');
  if d not like '%v_l jsonb%' or d not like '%public.public_league()%' then raise exception 'zamiana'; end if;
  execute d;
end $$;
