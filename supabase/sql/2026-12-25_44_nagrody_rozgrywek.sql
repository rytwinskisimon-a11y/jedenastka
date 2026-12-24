-- Nagrody za rozgrywki w jednym miejscu. Zwraca [stawki dla gracza, stawki do budżetu klubu, talent, losowania kart].
-- Te same liczby pokazuje strona (PRZ w core.js); zmieniać w obu miejscach naraz.
-- Rozgrywki: l liga, k puchar kraju, e Puchar Europejski, m Puchar Mistrzów. Etapy: p1..p13 miejsce w lidze (próg), in udział, w/d/x mecz, r1..r4 wygrana runda, f przegrany finał.
create or replace function public.prize(p_comp text, p_stage text) returns integer[] language sql immutable set search_path to '' as $f$
  select array(select jsonb_array_elements_text(coalesce('{
    "l":{"p1":[700,1800,35,5],"p2":[450,1200,22,3],"p3":[300,850,15,2],"p4":[200,600,10,1],"p5":[120,350,5,1],"p9":[60,200,0,0],"p13":[30,120,0,0]},
    "k":{"r1":[60,60,2,0],"r2":[80,100,3,0],"r3":[110,150,5,0],"r4":[350,700,15,5],"f":[150,300,8,2],"x":[10,0,0,0]},
    "e":{"in":[0,150,0,0],"w":[50,40,3,0],"d":[20,15,1,0],"x":[8,0,0,0],"r1":[90,100,4,0],"r2":[130,170,6,0],"r3":[180,280,8,0],"r4":[500,800,22,6],"f":[230,400,11,3]},
    "m":{"in":[0,400,0,0],"w":[80,100,4,0],"d":[32,40,2,0],"x":[12,0,0,0],"r1":[150,250,6,0],"r2":[220,450,9,0],"r3":[300,700,12,0],"r4":[850,2200,35,8],"f":[400,1100,18,4]}
  }'::jsonb->p_comp->p_stage, '[0,0,0,0]'::jsonb))::int) $f$;
revoke all on function public.prize(text, text) from public, anon, authenticated;
grant execute on function public.prize(text, text) to service_role;

-- Puchar kraju: premia gracza (właściciel i zawodnik z drużyny) i premia klubu ('kb', tylko u właściciela).
do $m$ declare d text; r text[]; x text[] := array[
  $a$      'w', case when p_cup then (case when not won then 10 when p_round = 4 then 400 else 40 + 20 * p_round end) else$a$,
  $b$      'w', case when p_cup then pz[1] else$b$,
  $a$      'pot', case when p_cup then (case when not won then 0 when p_round = 4 then 10 else 2 end) else$a$,
  $b$      'pot', case when p_cup then pz[3] else$b$,
  $a$      'los', case when p_cup and won and p_round = 4 then 5 else 0 end,$a$,
  $b$      'los', case when p_cup then pz[4] else 0 end,
      'kb', case when p_cup and pz[2] > 0 and s.uid = s.own then pz[2] end,$b$,
  $a$    gf := case when s.id = p_home then p_hg else p_ag end;$a$,
  $b$    gf := case when s.id = p_home then p_hg else p_ag end;
    pz := case when p_cup then public.prize('k', case when won then 'r' || p_round when p_round = 4 then 'f' else 'x' end) end;$b$,
  $a$ps text; tl jsonb;$a$, $b$ps text; tl jsonb; pz int[];$b$,
  $a$for s in select c.id, u.uid from public.clubs c$a$, $b$for s in select c.id, c.owner as own, u.uid from public.clubs c$b$]; i int;
begin
  select pg_get_functiondef('public.match_reward(boolean,integer,smallint,smallint,integer,integer,smallint)'::regprocedure) into d;
  for i in 1 .. array_length(x, 1) / 2 loop
    if (length(d) - length(replace(d, x[2*i-1], ''))) / length(x[2*i-1]) <> 1 then raise exception 'inna wersja match_reward: %', i; end if;
    d := replace(d, x[2*i-1], x[2*i]);
  end loop;
  execute d;
end $m$;

-- Koniec sezonu ligi: premia także dla zawodnika z drużyny. Pełna od 15 meczów w klubie (pół sezonu), za krótszy czas proporcjonalnie.
do $m$ declare d text; a int; b int; begin
  select pg_get_functiondef('public.league_tick()'::regprocedure) into d;
  a := position('    -- Nagrody za miejsce w tabeli na koniec sezonu' in d); b := position('    perform public.honours_save(v_season);' in d);
  if a = 0 or b < a or b - a > 2500 then raise exception 'inna wersja league_tick % %', a, b; end if;
  d := left(d, a - 1) || $n$    -- Nagrody za miejsce w tabeli na koniec sezonu: kwoty z public.prize. Premię dostaje właściciel i zawodnik z drużyny, budżet klubu osobno ('kb')
    insert into public.rewards(user_id, d)
    select u.uid, jsonb_build_object('t', format('Koniec sezonu %s: %s kończy na %s. miejscu w lidze.%s', v_season, c.name, t.place, case when q.p < 1 then format(' Premia za część sezonu w klubie: %s%%.', round(q.p * 100)) else '' end), 'k', 'info',
      'w', round(z.a[1] * q.p), 'pot', round(z.a[3] * q.p), 'los', round(z.a[4] * q.p), 'kb', case when u.uid = c.owner then round(z.a[2] * q.p) end,
      'sez', jsonb_build_object('s', v_season, 'pl', t.place, 'lg', lg.lg))
    from public.leagues lg cross join lateral public.league_table(lg.lg, v_season) t join public.clubs c on c.id = t.club
      cross join lateral (select c.owner as uid, c.joined_at as j union all select cm.user_id, cm.joined_at from public.club_members cm where cm.club_id = c.id) u
      cross join lateral (select least(1, count(*) / 15.0) as p from public.league_matches lm where lm.season = v_season and c.id in (lm.home, lm.away) and lm.kickoff >= coalesce(u.j, '-infinity'::timestamptz)) q
      cross join lateral (select public.prize('l', case when t.place <= 4 then 'p' || t.place when t.place <= 8 then 'p5' when t.place <= 12 then 'p9' else 'p13' end) as a) z
    where c.owner is not null;
$n$ || substr(d, b);
  execute d;
end $m$;
