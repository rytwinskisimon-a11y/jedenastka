-- Karty taktyczne w silniku meczu. Właściciel wybiera kartę przed meczem ligi albo pucharu (pole tc w wizytówce), klub AI zagrywa losową w co piątym meczu.
-- Karta działa przez cały mecz, jest zapisana w protokole (tc) i w przebiegu (wpis 'k' w 1. minucie). Po meczu serwer zdejmuje ją z wizytówki, a gracz traci jedną sztukę.
do $patch$
declare d text; n text;
begin
  -- 1. club_team: karta właściciela
  d := pg_get_functiondef('public.club_team(smallint,numeric)'::regprocedure);
  n := replace(d, $a$return jsonb_build_object('id', p_club, 'own', c.owner is not null,$a$, $b$return jsonb_build_object('id', p_club, 'own', c.owner is not null, 'tc', case when c.owner is not null and o->>'tc' ~ '^[a-z]{3,12}$' then o->>'tc' end,$b$);
  if n = d then raise exception 'club_team: brak miejsca na kartę'; end if; execute n;
  -- 2. league_info: wybrana karta nie jest widoczna dla innych przed meczem
  d := pg_get_functiondef('public.league_info(text)'::regprocedure);
  n := replace(d, $a$'tm', tm.t - 'u',$a$, $b$'tm', tm.t - 'u' - 'tc',$b$);
  if n = d then raise exception 'league_info: brak tm'; end if; execute n;
  -- 3. sparing: kart taktycznych właściciela nie zużywamy
  d := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  n := replace(d, $a$      h := public.club_team(c.id, ref);
      if v_opp > 0 then$a$, $b$      h := public.club_team(c.id, ref) - 'tc';
      if v_opp > 0 then$b$);
  if n = d then raise exception 'player_api: brak sparingu'; end if; execute n;
  -- 4. match_sim
  d := pg_get_functiondef('public.match_sim(jsonb,jsonb,integer,jsonb)'::regprocedure);
  n := replace(d, $a$lo int; hi int; ub int[] := '{}'; px0 jsonb;$a$, $b$lo int; hi int; ub int[] := '{}'; px0 jsonb; tcd text[] := array[null::text, null::text];$b$);
  if n = d then raise exception 'match_sim: krok 1'; end if; d := n;
  n := replace(d, $a$  -- skład z początku tego przeliczenia; zmiany zawodników komputera odtwarzają się z protokołu meczu$a$, $b$  -- karty taktyczne: właściciel wybiera kartę przed meczem, klub AI zagrywa losową w co piątym meczu
  for i in 1..2 loop
    tcd[i] := case when p_prev is not null then p_prev->'tc'->>(i - 1)
                   when coalesce((T[i]->>'own')::boolean, false) then T[i]->>'tc'
                   when random() < 0.2 then (array['sedzia', 'prowokator', 'taran', 'rakieta', 'strzelec'])[1 + floor(random() * 5)::int] end;
    if tcd[i] is not null and not (tcd[i] = any(array['sedzia', 'prowokator', 'stalowe', 'taran', 'sauna', 'rakieta', 'strzelec', 'snajper'])) then tcd[i] := null; end if;
  end loop;
  for i in 1..2 loop
    if tcd[i] is not null and p_prev is null then tl := tl || jsonb_build_array(jsonb_build_array(1, i - 1, 'k', tcd[i])); end if;
    if tcd[i] = 'taran' then dv[3 - i] := dv[3 - i] * 0.85; end if;
    if tcd[i] = 'rakieta' and p_from >= 61 then av[3 - i] := av[3 - i] * 0.9; dv[3 - i] := dv[3 - i] * 0.9; end if;
    if tcd[i] = 'stalowe' then
      x := (select coalesce(sum((e->>'r')::numeric / (0.5 + 0.005 * coalesce((e->>'f')::numeric, 100))) / nullif(sum((e->>'r')::numeric), 0), 1) from jsonb_array_elements(T[i]->'xi') e);
      av[i] := av[i] * x; dv[i] := dv[i] * x; mv[i] := mv[i] * power(x::double precision, 0.6)::numeric;
    end if;
  end loop;
  -- skład z początku tego przeliczenia; zmiany zawodników komputera odtwarzają się z protokołu meczu$b$);
  if n = d then raise exception 'match_sim: krok 2'; end if; d := n;
  n := replace(d, $a$    if mi in (60, 75) then
      for i in 1..2 loop$a$, $b$    if mi = 61 then
      for i in 1..2 loop if tcd[i] = 'rakieta' then av[3 - i] := av[3 - i] * 0.9; dv[3 - i] := dv[3 - i] * 0.9; end if; end loop;
    end if;
    if mi in (60, 75) then
      for i in 1..2 loop$b$);
  if n = d then raise exception 'match_sim: krok 3'; end if; d := n;
  n := replace(d, $a$    if fo is not null then
      x := random(); i := (od - 1) * 11 + fo;$a$, $b$    if fo is not null then
      if tcd[od] = 'sedzia' then pyl := 0; prd := 0; elsif tcd[sd] = 'prowokator' then pyl := pyl * 1.25; prd := prd * 1.25; end if;
      x := random(); i := (od - 1) * 11 + fo;$b$);
  if n = d then raise exception 'match_sim: krok 4'; end if; d := n;
  n := replace(d, $a$* power(lf, 0.8) * (case when trap then 1.10 else 1 end)));$a$, $b$* power(lf, 0.8) * (case when trap then 1.10 else 1 end) * (case tcd[sd] when 'strzelec' then 1.05 when 'snajper' then 1.10 else 1 end)));$b$);
  if n = d then raise exception 'match_sim: krok 5'; end if; d := n;
  n := replace(d, $a$'own', jsonb_build_array(coalesce((h->>'own')::boolean, false), coalesce((a->>'own')::boolean, false)),$a$, $b$'own', jsonb_build_array(coalesce((h->>'own')::boolean, false), coalesce((a->>'own')::boolean, false)), 'tc', to_jsonb(tcd),$b$);
  if n = d then raise exception 'match_sim: krok 6'; end if;
  execute n;
  -- 5. match_reward: właściciel dowiaduje się, że karta została zagrana; sauna zmniejsza zmęczenie; karta schodzi z wizytówki
  d := pg_get_functiondef((select oid from pg_proc where proname = 'match_reward' and pronamespace = 'public'::regnamespace)::regprocedure);
  n := replace(d, $a$'fat', case when sl is null then 0 else 8 end));$a$, $b$'fat', case when sl is null then 0 when v_sim->'tc'->>sd = 'sauna' then 6 else 8 end,
      'tc', case when s.uid = (select k.owner from public.clubs k where k.id = s.id) then v_sim->'tc'->>sd end));$b$);
  if n = d then raise exception 'match_reward: krok 1'; end if; d := n;
  n := replace(d, $a$  end loop;
end$a$, $b$  end loop;
  update public.players p set pub = p.pub - 'tc' from public.clubs k
    where k.id in (p_home, p_away) and p.user_id = k.owner and p.pub ? 'tc' and v_sim->'tc'->>(case when k.id = p_home then 0 else 1 end) is not null;
end$b$);
  if n = d then raise exception 'match_reward: krok 2'; end if;
  execute n;
end $patch$;

-- Siła klubów AI: punkt odniesienia to prawdziwa siła drużyn właścicieli w tej lidze (pierwsza jedenastka, tak jak w meczu), a nie lokalna liczba z wizytówki.
-- Wcześniej klub właściciela słabł względem klubów AI, im mocniejszy był sam właściciel. Teraz przeciętny klub właściciela jest trochę powyżej środka stawki AI.
create or replace function public.league_ref(p_lg text) returns numeric language sql stable set search_path to '' as $f$
  select greatest(300, coalesce((select percentile_cont(0.5) within group (order by y.s) from (
      select ((z.t->>'A')::numeric + (z.t->>'D')::numeric + (z.t->>'M')::numeric) / 3 as s
        from (select public.club_team(c.id, 300) as t from public.clubs c where c.lg = p_lg and c.owner is not null) z) y), 0) * 0.98)::numeric
$f$;
