do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.match_sim(jsonb,jsonb,integer,jsonb)'::regprocedure);
  n := replace(d, $a$fs int;$a$, $b$fs int; bs int := 1; bh int := 2; p0 int; rc int; ic int; q numeric; ex numeric; ps text := ''; pe text := ''; lo int; hi int; abc constant text := '0123456789abcdefghijklmnopqrstuvwxyz';$b$); if n = d then raise exception 'match_sim: krok 1'; end if; d := n;
  n := replace(d, $a$pp := rpad(left(coalesce(p_prev->>'pp', ''), p_from), p_from, '0');$a$, $b$pp := rpad(left(coalesce(p_prev->>'pp', ''), p_from), p_from, '0'); ps := rpad(left(coalesce(p_prev->>'ps', ''), 3 * p_from), 3 * p_from, '0'); pe := rpad(left(coalesce(p_prev->>'pe', ''), 2 * p_from), 2 * p_from, '0');$b$); if n = d then raise exception 'match_sim: krok 2'; end if; d := n;
  n := replace(d, $a$rate := 0.36 * (1 + 0.06 * tempo);$a$, $b$rate := 0.36 * (1 + 0.06 * tempo);
  -- po przeliczeniu od środka meczu piłkę ma ten, kto miał ją w tej minucie
  if p_prev is not null and p_from >= 1 and length(coalesce(p_prev->>'pe', '')) >= 2 * p_from then
    bs := (substr(pe, 2 * p_from - 1, 1) = '1')::int + 1; bh := null;
    for j in 1..11 loop if qs[(bs - 1) * 11 + j] = position(substr(pe, 2 * p_from, 1) in abc) - 1 then bh := j; exit; end if; end loop;
    if bh is null or off[(bs - 1) * 11 + bh] then bh := public.pick_on(off, (bs - 1) * 11, 2, 11); end if;
  end if;$b$); if n = d then raise exception 'match_sim: krok 3'; end if; d := n;
  n := replace(d, $a$    if mi in (58, 67, 76) then$a$, $b$    if mi > p_from + 1 then pe := pe || (bs - 1)::text || substr(abc, qs[(bs - 1) * 11 + bh] + 1, 1); end if;
    if mi in (58, 67, 76) then$b$); if n = d then raise exception 'match_sim: krok 4'; end if; d := n;
  n := replace(d, $a$      x := random(); fs := case when x < 0.5 then 2 when x < 0.8 then 1 else 3 end;
$a$, $b$$b$); if n = d then raise exception 'match_sim: krok 5'; end if; d := n;
  n := replace(d, $a$zn := zn || (case when sd = 1 then fs else 4 - fs end)::text;$a$, $b$zn := zn || (case when p0 = 1 then fs else 4 - fs end)::text;$b$); if n = d then raise exception 'match_sim: krok 6'; end if; d := n;
  n := replace(d, $a$vi := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); pyl := 0.20; prd := 0.006;$a$, $b$vi := bh; pyl := 0.20; prd := 0.006;$b$); if n = d then raise exception 'match_sim: krok 7'; end if; d := n;
  n := replace(d, $a$    sd := case when random() < ph then 1 else 2 end; od := 3 - sd; pp := pp || (sd - 1)::text;$a$, $b$    -- kto ma piłkę przy nodze: mecz zaczynają gospodarze, drugą połowę goście; dalej piłkę ma ten, kto skończył z nią poprzednią minutę
    if mi = 1 or mi = 46 then bs := case when mi = 1 then 1 else 2 end; bh := public.pick_on(off, (bs - 1) * 11, 2 + d1[bs] + d2[bs], 11); end if;
    if off[(bs - 1) * 11 + bh] then bh := public.pick_on(off, (bs - 1) * 11, 2, 11); end if;
    p0 := bs; x := random(); fs := case when x < 0.5 then 2 when x < 0.8 then 1 else 3 end;
    -- podanie: im lepsze Podania zawodnika z piłką i im słabsza Obrona rywala, który go naciska, tym rzadziej strata.
    -- Drużyna z mocniejszą pomocą traci piłkę rzadziej, więc częściej ją ma i częściej atakuje
    -- o piłkę walczy rywal z tej strefy; częściej ten, kto ma lepszą Obronę, więc jeden dobry odbierający w linii robi różnicę
    lo := case fs when 1 then 2 + d1[3 - p0] + d2[3 - p0] when 2 then 2 + d1[3 - p0] else 2 end; hi := case fs when 1 then 11 when 2 then 1 + d1[3 - p0] + d2[3 - p0] else 1 + d1[3 - p0] end; tot := 0; ic := null;
    for i in lo..hi loop
      w[i] := case when off[(2 - p0) * 11 + i] then 0 else coalesce((T[3 - p0]->'xi'->(i - 1)->'k'->>'o')::numeric, 0) + 0.05 * (T[3 - p0]->'xi'->(i - 1)->>'r')::numeric + 1 end; tot := tot + w[i];
    end loop;
    x := random() * tot;
    for i in lo..hi loop x := x - w[i]; if x <= 0 and w[i] > 0 then ic := i; exit; end if; end loop;
    if ic is null then ic := public.pick_on(off, (2 - p0) * 11, lo, hi); end if;
    rs := (T[p0]->'xi'->(bh - 1)->>'r')::numeric; ex := rs * (case when bh = 1 then 0.075 when bh - 1 <= d1[p0] then 0.10 when bh - 1 <= d1[p0] + d2[p0] then 0.15 else 0.05 end);
    q := least(1.8, greatest(0.5, power(((ex + 1) / (coalesce((T[p0]->'xi'->(bh - 1)->'k'->>'p')::numeric, ex) + 1))::double precision, 0.75)::numeric));
    rs := (T[3 - p0]->'xi'->(ic - 1)->>'r')::numeric; ex := rs * (case when ic - 1 <= d1[3 - p0] then 0.225 when ic - 1 <= d1[3 - p0] + d2[3 - p0] then 0.075 else 0.03 end);
    q := q * least(1.8, greatest(0.5, power(((coalesce((T[3 - p0]->'xi'->(ic - 1)->'k'->>'o')::numeric, ex) + 1) / (ex + 1))::double precision, 0.75)::numeric));
    q := least(0.75, greatest(0.04, q * least(0.6, greatest(0.03, (case when p0 = 1 then 1 - ph else ph end) * 1.0 - 0.34))));
    if random() < q then
      ps := ps || substr(abc, qs[(p0 - 1) * 11 + bh] + 1, 1) || substr(abc, qs[(2 - p0) * 11 + ic] + 1, 1) || 'x'; bs := 3 - p0; bh := ic;
    else
      rc := case fs when 1 then (case when random() < 0.15 then 1 else public.pick_on(off, (p0 - 1) * 11, 2, 1 + d1[p0]) end) when 2 then public.pick_on(off, (p0 - 1) * 11, 2 + d1[p0], 1 + d1[p0] + d2[p0]) else public.pick_on(off, (p0 - 1) * 11, 2 + d1[p0], 11) end;
      ps := ps || substr(abc, qs[(p0 - 1) * 11 + bh] + 1, 1) || substr(abc, qs[(p0 - 1) * 11 + rc] + 1, 1) || 'k'; bh := rc;
    end if;
    sd := bs; od := 3 - sd; pp := pp || (sd - 1)::text;
    -- zawodnik z piłką, który dobrze podaje, częściej zawiązuje akcję pod bramką rywala
    rs := (T[sd]->'xi'->(bh - 1)->>'r')::numeric; ex := rs * (case when bh = 1 then 0.075 when bh - 1 <= d1[sd] then 0.10 when bh - 1 <= d1[sd] + d2[sd] then 0.15 else 0.05 end);
    q := least(1.25, greatest(0.8, power(((coalesce((T[sd]->'xi'->(bh - 1)->'k'->>'p')::numeric, ex) + 1) / (ex + 1))::double precision, 0.3)::numeric));$b$); if n = d then raise exception 'match_sim: krok 8'; end if; d := n;
  n := replace(d, $a$if random() >= rate then$a$, $b$if random() >= rate * q then$b$); if n = d then raise exception 'match_sim: krok 9'; end if; d := n;
  n := replace(d, $a$s1 := case when random() < 0.25 then 1 else public.pick_on(off, (sd - 1) * 11, 2, 1 + n1) end; s2 :=$a$, $b$s1 := bh; s2 :=$b$); if n = d then raise exception 'match_sim: krok 10'; end if; d := n;
  n := replace(d, $a$tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'o')); zn := zn || (case when sd = 1 then 3 else 1 end)::text; continue;$a$, $b$tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'o')); zn := zn || (case when sd = 1 then 3 else 1 end)::text; bs := od; bh := public.pick_on(off, (od - 1) * 11, 2, 1 + nd); continue;$b$); if n = d then raise exception 'match_sim: krok 11'; end if; d := n;
  n := replace(d, $a$tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], qs[(sd - 1) * 11 + asl]));$a$, $b$tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], qs[(sd - 1) * 11 + asl])); bs := od; bh := public.pick_on(off, (od - 1) * 11, 2 + d1[od] + d2[od], 11);$b$); if n = d then raise exception 'match_sim: krok 12'; end if; d := n;
  n := replace(d, $a$else tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'i', qs[(od - 1) * 11 + dl])); end if;$a$, $b$else tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'i', qs[(od - 1) * 11 + dl])); bs := od; bh := dl; end if;$b$); if n = d then raise exception 'match_sim: krok 13'; end if; d := n;
  n := replace(d, $a$qs[(sd - 1) * 11 + sl])); zn := zn || (case when sd = 1 then 3 else 1 end)::text; continue;$a$, $b$qs[(sd - 1) * 11 + sl])); zn := zn || (case when sd = 1 then 3 else 1 end)::text; bs := od; bh := dl; continue;$b$); if n = d then raise exception 'match_sim: krok 14'; end if; d := n;
  n := replace(d, $a$'m', qs[(sd - 1) * 11 + sl])); continue; end if;$a$, $b$'m', qs[(sd - 1) * 11 + sl])); bs := od; bh := 1; continue; end if;$b$); if n = d then raise exception 'match_sim: krok 15'; end if; d := n;
  n := replace(d, $a$qs[(sd - 1) * 11 + asl]) end);$a$, $b$qs[(sd - 1) * 11 + asl]) end); bs := od; bh := public.pick_on(off, (od - 1) * 11, 2 + d1[od] + d2[od], 11);$b$); if n = d then raise exception 'match_sim: krok 16'; end if; d := n;
  n := replace(d, $a$'s', qs[(sd - 1) * 11 + sl])); end if;$a$, $b$'s', qs[(sd - 1) * 11 + sl])); bs := od; bh := 1; end if;$b$); if n = d then raise exception 'match_sim: krok 17'; end if; d := n;
  n := replace(d, $a$  return jsonb_build_object('hg', sc[1], 'ag', sc[2], 'ev', ev, 'tl', tl, 'zn', zn, 'pp', pp,$a$, $b$  if p_from < 90 then pe := pe || (bs - 1)::text || substr(abc, qs[(bs - 1) * 11 + bh] + 1, 1); end if;
  return jsonb_build_object('hg', sc[1], 'ag', sc[2], 'ev', ev, 'tl', tl, 'zn', zn, 'pp', pp, 'ps', ps, 'pe', pe,$b$); if n = d then raise exception 'match_sim: krok 18'; end if; d := n;
  n := replace(d, $a$'p', jsonb_build_array(round(ph * 100), 100 - round(ph * 100))$a$, $b$'p', jsonb_build_array(round(100.0 * length(replace(pp, '1', '')) / greatest(1, length(pp))), 100 - round(100.0 * length(replace(pp, '1', '')) / greatest(1, length(pp))))$b$); if n = d then raise exception 'match_sim: krok 19'; end if; d := n;
  execute d;
end $patch$;

create or replace function public.match_pub(p_sim jsonb, p_hg integer, p_kickoff timestamp with time zone)
 returns jsonb language sql stable set search_path to '' as $function$
  select case when p_sim is null or p_kickoff < now() - interval '26 hours' then null
    when p_hg is not null then p_sim - 'u' - 'pw' - 'px'
    else (p_sim - 'u' - 'pw' - 'px' - 'hg' - 'ag' - 'ev' - 'st') || jsonb_build_object('live', true, 'p', p_sim->'st'->'p',
      'zn', left(coalesce(p_sim->>'zn', ''), greatest(0, floor(extract(epoch from now() - p_kickoff) / 10)::int + 3)),
      'pp', left(coalesce(p_sim->>'pp', ''), greatest(0, floor(extract(epoch from now() - p_kickoff) / 10)::int + 3)),
      'ps', left(coalesce(p_sim->>'ps', ''), 3 * greatest(0, floor(extract(epoch from now() - p_kickoff) / 10)::int + 3)),
      'pe', left(coalesce(p_sim->>'pe', ''), 2 * greatest(0, floor(extract(epoch from now() - p_kickoff) / 10)::int + 3)),
      'tl', coalesce((select jsonb_agg(e) from jsonb_array_elements(p_sim->'tl') e where (e->>0)::int <= floor(extract(epoch from now() - p_kickoff) / 10) + 3), '[]'::jsonb)) end
$function$;

do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.league_stats(text,integer)'::regprocedure);
  n := replace(d, 'union all select ''rc'', case sd when 0 then home else away end, sl, sim->''lu''->sd->sl->>''n'' from e where ty = ''r''),',
    'union all select ''rc'', case sd when 0 then home else away end, sl, sim->''lu''->sd->sl->>''n'' from e where ty = ''r''
    union all select v.k, case v.sd when 0 then mm.home else mm.away end, v.sl, mm.lu->v.sd->v.sl->>''n''
      from (select m.home, m.away, m.sim->>''ps'' as ps, m.sim->>''pp'' as pp, m.sim->''lu'' as lu from public.league_matches m
             where m.lg = p_lg and m.season = p_season and m.hg is not null and length(coalesce(m.sim->>''ps'', '''')) = 270) mm
      cross join generate_series(1, 90) g
      cross join lateral (select case when substr(mm.ps, 3 * g, 1) = ''k'' then ''pa'' else ''px'' end as k, (substr(mm.pp, g, 1) = ''1'')::int as sd,
        position(substr(mm.ps, case when substr(mm.ps, 3 * g, 1) = ''k'' then 3 * g - 2 else 3 * g - 1 end, 1) in ''0123456789abcdefghijklmnopqrstuvwxyz'') - 1 as sl) v),');
  if n = d then raise exception 'league_stats: brak miejsca na podania'; end if;
  execute n;
end $patch$;
