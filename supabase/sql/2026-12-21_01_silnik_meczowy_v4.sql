create or replace function public.pick_on(p_off boolean[], p_base integer, p_lo integer, p_hi integer)
 returns integer language plpgsql set search_path to '' as $function$
declare i int; j int;
begin
  -- losowy zawodnik z podanego zakresu jedenastki, który jest jeszcze na boisku
  if p_hi >= p_lo then
    for j in 1..10 loop i := p_lo + floor(random() * (p_hi - p_lo + 1))::int; if not p_off[p_base + i] then return i; end if; end loop;
    for i in p_lo..p_hi loop if not p_off[p_base + i] then return i; end if; end loop;
  end if;
  for j in 1..10 loop i := 2 + floor(random() * 10)::int; if not p_off[p_base + i] then return i; end if; end loop;
  for i in 2..11 loop if not p_off[p_base + i] then return i; end if; end loop;
  return 2;
end $function$;

create or replace function public.synth_team(p_q numeric, p_fm text default '4-4-2', p_tx text default 'nsnm0')
 returns jsonb language plpgsql immutable set search_path to '' as $function$
declare cnt int[] := string_to_array(p_fm, '-')::int[]; xi jsonb := '[]'::jsonb; i int; role text;
begin
  -- drużyna złożona z samych zawodników komputera o podanej sile (sparingi, testy)
  for i in 1..11 loop
    role := case when i = 1 then 'BR' when i - 1 <= cnt[1] then 'OBR' when i - 1 <= cnt[1] + cnt[2] then 'POM' else 'NAP' end;
    xi := xi || jsonb_build_object('b', 1, 'r', round(p_q), 'k', public.role_attrs(role, p_q));
  end loop;
  return jsonb_build_object('id', null, 'own', false, 'man', false, 'fm', p_fm, 'c', to_jsonb(cnt), 'tx', p_tx, 'zg', 60, 'xi', xi,
    'u', to_jsonb(array_fill(null::text, array[11])), 'bench', '[]'::jsonb) || public.team_lines(xi, to_jsonb(cnt), 60);
end $function$;

create or replace function public.match_sim(h jsonb, a jsonb, p_from integer default 0, p_prev jsonb default null)
 returns jsonb language plpgsql set search_path to '' as $function$
declare T jsonb[] := array[h, a]; av numeric[] := array[0, 0]; dv numeric[] := array[0, 0]; mv numeric[] := array[0, 0]; tac text[] := array['n', 'n']; tx text; opp jsonb; rate numeric; tempo numeric := 0;
  mi int; sd int; od int; ph numeric; sc int[] := array[0, 0]; ev jsonb := '[]'::jsonb; tl jsonb := '[]'::jsonb; sh int[] := array[0, 0]; ont int[] := array[0, 0]; tk int[] := array[1, 1];
  sl int; dl int; asl int; nd int; n1 int; n2 int; w numeric[] := array_fill(0::numeric, array[11]); tot numeric; x numeric; i int; j int; cnt jsonb; done boolean[] := array_fill(false, array[22]);
  P jsonb; Dp jsonb; G jsonb; lf double precision; pint numeric; pacc numeric; pg numeric; fin numeric; rs numeric; trap boolean; x_e jsonb; qs int[] := array_fill(0, array[22]);
  off boolean[] := array_fill(false, array[22]); yl int[] := array_fill(0, array[22]); reds int[] := array[0, 0]; pf numeric[] := array[1, 1]; d1 int[] := array[4, 4]; d2 int[] := array[4, 4];
  zn text := ''; pp text := ''; fo int; vi int; s1 int; s2 int; rt int; role int; fk int; pyl numeric; prd numeric; fs int;
begin
  -- komputer ustawia się pod rywala: słabszy gra defensywnie i wolno, mocniejszy ofensywnie i szybko; atakuje tam, gdzie rywal ma mniej ludzi
  for i in 1..2 loop
    if p_prev is null and not coalesce((T[i]->>'own')::boolean, false) then
      opp := T[3 - i];
      x := ((T[i]->>'A')::numeric + (T[i]->>'D')::numeric + (T[i]->>'M')::numeric) / greatest(1, (opp->>'A')::numeric + (opp->>'D')::numeric + (opp->>'M')::numeric);
      T[i] := T[i] || jsonb_build_object('tx', (case when x < 0.9 then 'dnw' when x > 1.1 then 'ows' else 'nsn' end)
        || (case when (opp->'c'->>0)::int <= 3 then 's' when (opp->'c'->>1)::int <= 3 then 'c' else 'm' end) || '0');
      if x < 0.9 or x > 1.1 then tl := tl || jsonb_build_array(jsonb_build_array(1, i - 1, 't', case when x < 0.9 then 'd' else 'o' end)); end if;
    end if;
  end loop;
  for i in 1..2 loop
    tx := T[i]->>'tx'; opp := T[3 - i]; tac[i] := substr(tx, 1, 1); d1[i] := (T[i]->'c'->>0)::int; d2[i] := (T[i]->'c'->>1)::int;
    av[i] := (T[i]->>'A')::numeric * (case tac[i] when 'o' then 1.12 when 'd' then 0.88 else 1 end) * (case when i = 1 then 1.08 else 1 end)
           * (case substr(tx, 4, 1) when 's' then 1 + 0.03 * (4 - (opp->'c'->>0)::int) when 'c' then 1 + 0.03 * (4 - (opp->'c'->>1)::int) else 1 end);
    dv[i] := (T[i]->>'D')::numeric * (case tac[i] when 'o' then 0.90 when 'd' then 1.12 else 1 end) * (case substr(tx, 2, 1) when 'w' then 0.93 when 'n' then 1.06 else 1 end);
    mv[i] := power(greatest(1, (T[i]->>'M')::numeric * (case substr(tx, 2, 1) when 'w' then 1.10 when 'n' then 0.92 else 1 end) * (case when i = 1 then 1.08 else 1 end))::double precision, 0.6)::numeric;
    tempo := tempo + (case substr(tx, 3, 1) when 's' then 1 when 'w' then -1 else 0 end);
    -- wysoki pressing to więcej fauli, niski mniej
    pf[i] := case substr(tx, 2, 1) when 'w' then 1.35 when 'n' then 0.75 else 1 end;
    -- stałe fragmenty wykonuje zawodnik z najlepszymi dośrodkowaniami w jedenastce
    x := -1;
    for j in 1..11 loop
      if coalesce((T[i]->'xi'->(j - 1)->'k'->>'d')::numeric, 0) > x then x := coalesce((T[i]->'xi'->(j - 1)->'k'->>'d')::numeric, 0); tk[i] := j; end if;
    end loop;
  end loop;
  -- numer zawodnika w protokole meczu: rezerwowy dostaje własny numer, więc gole i odbiory zostają przy tym, kto je zrobił
  for i in 1..2 loop for j in 1..11 loop qs[(i - 1) * 11 + j] := coalesce((T[i]->'xi'->(j - 1)->>'q')::int, j - 1); end loop; end loop;
  -- przeliczenie od środka meczu: wszystko, co stało się do tej minuty, zostaje (wynik, kartki, wykluczenia)
  if p_prev is not null then
    zn := rpad(left(coalesce(p_prev->>'zn', ''), p_from), p_from, '2'); pp := rpad(left(coalesce(p_prev->>'pp', ''), p_from), p_from, '0');
    for x_e in select e from jsonb_array_elements(p_prev->'tl') e where (e->>0)::int <= p_from loop
      tl := tl || jsonb_build_array(x_e); i := (x_e->>1)::int + 1; fo := null;
      if x_e->>2 in ('y', 'r', 'c') then
        for j in 1..11 loop if qs[(i - 1) * 11 + j] = (x_e->>3)::int then fo := j; exit; end if; end loop;
      end if;
      if x_e->>2 = 'g' then
        sc[i] := sc[i] + 1; ont[i] := ont[i] + 1; sh[i] := sh[i] + 1; ev := ev || jsonb_build_array(jsonb_build_array((x_e->>0)::int, i - 1, (x_e->>3)::int));
      elsif x_e->>2 = 's' then ont[i] := ont[i] + 1; sh[i] := sh[i] + 1;
      elsif x_e->>2 = 'm' then sh[i] := sh[i] + 1;
      elsif x_e->>2 = 'c' then
        av[i] := av[i] * 1.01; dv[i] := dv[i] * 1.01;
        if fo is not null then done[(i - 1) * 11 + fo] := true; yl[(i - 1) * 11 + fo] := 0; end if;
      elsif x_e->>2 = 'y' and fo is not null then yl[(i - 1) * 11 + fo] := yl[(i - 1) * 11 + fo] + 1;
      elsif x_e->>2 = 'r' and fo is not null then
        off[(i - 1) * 11 + fo] := true; reds[i] := reds[i] + 1; role := case when fo - 1 <= d1[i] then 1 when fo - 1 <= d1[i] + d2[i] then 2 else 3 end;
        av[i] := av[i] * (case role when 1 then 0.97 when 2 then 0.95 else 0.85 end); dv[i] := dv[i] * (case role when 1 then 0.86 when 2 then 0.95 else 0.99 end);
        mv[i] := mv[i] * (case role when 1 then 0.98 when 2 then 0.92 else 0.97 end);
      elsif x_e->>2 = 't' and (x_e->>0)::int > 1 and not coalesce((T[i]->>'own')::boolean, false) then
        tac[i] := x_e->>3;
        if tac[i] = 'o' then av[i] := av[i] * 1.12; dv[i] := dv[i] * 0.90; else av[i] := av[i] * 0.88; dv[i] := dv[i] * 1.12; end if;
      end if;
    end loop;
    for i in 1..2 loop
      if off[(i - 1) * 11 + tk[i]] then
        x := -1;
        for j in 2..11 loop
          if not off[(i - 1) * 11 + j] and coalesce((T[i]->'xi'->(j - 1)->'k'->>'d')::numeric, 0) > x then x := coalesce((T[i]->'xi'->(j - 1)->'k'->>'d')::numeric, 0); tk[i] := j; end if;
        end loop;
      end if;
    end loop;
  end if;
  ph := mv[1] / (mv[1] + mv[2]); rate := 0.36 * (1 + 0.06 * tempo);
  for mi in (p_from + 1)..90 loop
    if mi in (58, 67, 76) then
      for i in 1..2 loop
        for j in 1..6 loop
          sl := 2 + floor(random() * 10)::int;
          if (T[i]->'xi'->(sl - 1)->>'b') = '1' and not done[(i - 1) * 11 + sl] and not off[(i - 1) * 11 + sl] then
            done[(i - 1) * 11 + sl] := true; yl[(i - 1) * 11 + sl] := 0; av[i] := av[i] * 1.01; dv[i] := dv[i] * 1.01;
            tl := tl || jsonb_build_array(jsonb_build_array(mi, i - 1, 'c', qs[(i - 1) * 11 + sl])); exit;
          end if;
        end loop;
      end loop;
    end if;
    if mi in (60, 75) then
      for i in 1..2 loop
        if not coalesce((T[i]->>'own')::boolean, false) then
          if mi = 60 and sc[i] < sc[3 - i] and tac[i] <> 'o' then
            tac[i] := 'o'; av[i] := av[i] * 1.12; dv[i] := dv[i] * 0.90; tl := tl || jsonb_build_array(jsonb_build_array(mi, i - 1, 't', 'o'));
          elsif mi = 75 and sc[i] > sc[3 - i] and tac[i] <> 'd' then
            tac[i] := 'd'; av[i] := av[i] * 0.88; dv[i] := dv[i] * 1.12; tl := tl || jsonb_build_array(jsonb_build_array(mi, i - 1, 't', 'd'));
          end if;
        end if;
      end loop;
    end if;
    -- każda minuta ma swoją drużynę przy piłce i strefę boiska (0 pole karne gospodarzy ... 4 pole karne gości)
    sd := case when random() < ph then 1 else 2 end; od := 3 - sd; pp := pp || (sd - 1)::text;
    n1 := d1[sd]; n2 := d2[sd]; nd := d1[od]; fo := null; fk := null;
    if random() >= rate then
      x := random(); fs := case when x < 0.5 then 2 when x < 0.8 then 1 else 3 end;
      zn := zn || (case when sd = 1 then fs else 4 - fs end)::text;
      continue when random() >= 0.10 * pf[od];
      -- faul w środku pola
      fo := public.pick_on(off, (od - 1) * 11, 2, 1 + d1[od] + d2[od]); vi := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); pyl := 0.20; prd := 0.006;
      tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'u', qs[(od - 1) * 11 + fo], qs[(sd - 1) * 11 + vi], 0));
    else
      trap := substr(T[od]->>'tx', 5, 1) = '1';
      if trap and random() < 0.10 then
        tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'o')); zn := zn || (case when sd = 1 then 3 else 1 end)::text; continue;
      end if;
      -- początek akcji: kto wyprowadza piłkę, kto rozgrywa i którędy idzie atak
      rt := case when random() < (case substr(T[sd]->>'tx', 4, 1) when 's' then 0.75 when 'c' then 0.25 else 0.5 end) then 1 else 0 end;
      s1 := case when random() < 0.25 then 1 else public.pick_on(off, (sd - 1) * 11, 2, 1 + n1) end; s2 := public.pick_on(off, (sd - 1) * 11, 2 + n1, 1 + n1 + n2);
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'b', rt, qs[(sd - 1) * 11 + s1], qs[(sd - 1) * 11 + s2]));
      dl := public.pick_on(off, (od - 1) * 11, 2, 1 + nd);
      x := random();
      if x < 0.11 * pf[od] then
        -- faul przed polem karnym: rzut wolny
        fk := 1; fo := dl; vi := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); pyl := 0.30; prd := 0.015;
        tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'u', qs[(od - 1) * 11 + fo], qs[(sd - 1) * 11 + vi], 1));
      elsif x < 0.11 * pf[od] + 0.11 then fk := 0;
      end if;
    end if;
    -- kartka za faul: druga żółta to czerwona, za brutalny faul czerwona od razu; drużyna gra do końca w osłabieniu
    if fo is not null then
      x := random(); i := (od - 1) * 11 + fo;
      if reds[od] < 2 and (x < prd or (x < prd + pyl and yl[i] >= 1)) then
        off[i] := true; reds[od] := reds[od] + 1; role := case when fo - 1 <= d1[od] then 1 when fo - 1 <= d1[od] + d2[od] then 2 else 3 end;
        tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'r', qs[i], case when x < prd then 1 else 2 end));
        av[od] := av[od] * (case role when 1 then 0.97 when 2 then 0.95 else 0.85 end); dv[od] := dv[od] * (case role when 1 then 0.86 when 2 then 0.95 else 0.99 end);
        mv[od] := mv[od] * (case role when 1 then 0.98 when 2 then 0.92 else 0.97 end); ph := mv[1] / (mv[1] + mv[2]);
        if tk[od] = fo then
          x := -1;
          for j in 2..11 loop
            if not off[(od - 1) * 11 + j] and coalesce((T[od]->'xi'->(j - 1)->'k'->>'d')::numeric, 0) > x then x := coalesce((T[od]->'xi'->(j - 1)->'k'->>'d')::numeric, 0); tk[od] := j; end if;
          end loop;
        end if;
        if fk is not null then dl := public.pick_on(off, (od - 1) * 11, 2, 1 + nd); end if;
      elsif x < prd + pyl then
        yl[i] := yl[i] + 1; tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'y', qs[i]));
      end if;
      continue when fk is null;
    end if;
    lf := power(greatest(1, av[sd])::double precision / greatest(1, dv[od])::double precision, 0.5);
    Dp := T[od]->'xi'->(dl - 1)->'k'; G := T[od]->'xi'->0->'k';
    if fk is not null then
      -- stały fragment gry (rzut rożny albo wolny): im lepsze dośrodkowania wykonawcy przy obronie rywala, tym większa szansa na gola
      zn := zn || (case when sd = 1 then 4 else 0 end)::text;
      sl := tk[sd]; P := T[sd]->'xi'->(sl - 1)->'k'; tot := 0;
      for j in 2..nd + 1 loop tot := tot + coalesce((T[od]->'xi'->(j - 1)->'k'->>'o')::numeric, 0); end loop;
      pg := least(0.25, greatest(0.03, 0.10 * power((greatest(1, coalesce((P->>'d')::numeric, 0)) / greatest(1, 0.44 * tot / nd))::double precision, 0.7) * lf));
      tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'f', qs[(sd - 1) * 11 + sl], fk)); sh[sd] := sh[sd] + 1;
      if random() < pg then
        asl := sl; sl := null;
        for j in 1..12 loop i := 2 + floor(random() * 10)::int; if i <> asl and not off[(sd - 1) * 11 + i] and (i > 1 + n1 + n2 or i <= 1 + n1 or random() < 0.4) then sl := i; exit; end if; end loop;
        if sl is null then sl := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); end if;
        sc[sd] := sc[sd] + 1; ont[sd] := ont[sd] + 1;
        ev := ev || jsonb_build_array(jsonb_build_array(mi, sd - 1, qs[(sd - 1) * 11 + sl])); tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], qs[(sd - 1) * 11 + asl]));
      else tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'i', qs[(od - 1) * 11 + dl])); end if;
      continue;
    end if;
    -- akcja z gry: kto kończy akcję
    tot := 0;
    for i in 2..11 loop
      w[i] := case when off[(sd - 1) * 11 + i] then 0 else (T[sd]->'xi'->(i - 1)->>'r')::numeric * (case when i - 1 <= n1 then 0.35 when i - 1 <= n1 + n2 then 1.3 else 3 end) end; tot := tot + w[i];
    end loop;
    x := random() * tot; sl := null;
    for i in 2..11 loop x := x - w[i]; if x <= 0 and w[i] > 0 then sl := i; exit; end if; end loop;
    if sl is null then sl := public.pick_on(off, (sd - 1) * 11, 2 + n1, 11); end if;
    P := T[sd]->'xi'->(sl - 1)->'k'; rs := (T[sd]->'xi'->(sl - 1)->>'r')::numeric;
    -- pojedynek z obrońcą: obrona obrońcy przeciw atakowi kończącego
    pint := least(0.6, greatest(0.08, 0.34 * power((greatest(1, coalesce((Dp->>'o')::numeric, 0)) / 1.5 / greatest(1, coalesce((P->>'a')::numeric, 0), 0.1 * rs))::double precision, 0.8) / lf));
    if random() < pint then
      tl := tl || jsonb_build_array(jsonb_build_array(mi, od - 1, 'i', qs[(od - 1) * 11 + dl], qs[(sd - 1) * 11 + sl])); zn := zn || (case when sd = 1 then 3 else 1 end)::text; continue;
    end if;
    sh[sd] := sh[sd] + 1; zn := zn || (case when sd = 1 then 4 else 0 end)::text;
    -- celność strzału: celność i strzały kończącego
    pacc := least(0.8, greatest(0.25, 0.55 * power(((coalesce((P->>'c')::numeric, 0) + coalesce((P->>'s')::numeric, 0) + 1) / greatest(1, 0.175 * rs))::double precision, 0.5)));
    if random() >= pacc then tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 'm', qs[(sd - 1) * 11 + sl])); continue; end if;
    ont[sd] := ont[sd] + 1;
    -- strzał celny: skuteczność i strzały kończącego przeciw bronieniu bramkarza
    fin := greatest(coalesce((P->>'f')::numeric, 0) + 0.5 * coalesce((P->>'s')::numeric, 0), 0.06 * rs) / 0.35;
    x := greatest(1, coalesce((G->>'b')::numeric, 0)) / 0.6;
    pg := least(0.75, greatest(0.08, 0.74 * power(fin::double precision, 1.2) / (power(fin::double precision, 1.2) + power(x::double precision, 1.2)) * power(lf, 0.8) * (case when trap then 1.10 else 1 end)));
    if random() < pg then
      -- asysta: najczęściej pomocnik z dobrymi podaniami
      asl := null;
      if random() < 0.7 then
        tot := 0;
        for i in 2..11 loop
          w[i] := case when i = sl or off[(sd - 1) * 11 + i] then 0 else (coalesce((T[sd]->'xi'->(i - 1)->'k'->>'p')::numeric, 0) + 1) * (case when i - 1 <= n1 then 0.3 when i - 1 <= n1 + n2 then 1.5 else 0.6 end) end; tot := tot + w[i];
        end loop;
        x := random() * tot;
        for i in 2..11 loop x := x - w[i]; if x <= 0 and w[i] > 0 then asl := i; exit; end if; end loop;
      end if;
      sc[sd] := sc[sd] + 1;
      ev := ev || jsonb_build_array(jsonb_build_array(mi, sd - 1, qs[(sd - 1) * 11 + sl]));
      tl := tl || jsonb_build_array(case when asl is null then jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl]) else jsonb_build_array(mi, sd - 1, 'g', qs[(sd - 1) * 11 + sl], qs[(sd - 1) * 11 + asl]) end);
    else tl := tl || jsonb_build_array(jsonb_build_array(mi, sd - 1, 's', qs[(sd - 1) * 11 + sl])); end if;
  end loop;
  return jsonb_build_object('hg', sc[1], 'ag', sc[2], 'ev', ev, 'tl', tl, 'zn', zn, 'pp', pp,
    'st', jsonb_build_object('p', jsonb_build_array(round(ph * 100), 100 - round(ph * 100)), 's', to_jsonb(sh), 't', to_jsonb(ont)),
    'fm', jsonb_build_array(h->>'fm', a->>'fm'), 'tx', jsonb_build_array(T[1]->>'tx', T[2]->>'tx'), 'zg', jsonb_build_array(h->'zg', a->'zg'), 'tk', jsonb_build_array(qs[tk[1]], qs[11 + tk[2]]),
    'ln', jsonb_build_array(jsonb_build_array(h->'A', h->'D', h->'M'), jsonb_build_array(a->'A', a->'D', a->'M')),
    'lu', coalesce(p_prev->'lu', jsonb_build_array(h->'xi', a->'xi')), 'u', coalesce(p_prev->'u', jsonb_build_array(h->'u', a->'u')), 'px', jsonb_build_array(T[1]->'xi', T[2]->'xi'),
    'own', jsonb_build_array(coalesce((h->>'own')::boolean, false), coalesce((a->>'own')::boolean, false)), 'chg', coalesce(p_prev->'chg', '[0,0]'::jsonb), 'sb', coalesce(p_prev->'sb', '[0,0]'::jsonb),
    'pw', round(((h->>'A')::numeric + (h->>'D')::numeric + (h->>'M')::numeric) / greatest(1, (h->>'A')::numeric + (h->>'D')::numeric + (h->>'M')::numeric + (a->>'A')::numeric + (a->>'D')::numeric + (a->>'M')::numeric), 3));
end $function$;

create or replace function public.match_pub(p_sim jsonb, p_hg integer, p_kickoff timestamp with time zone)
 returns jsonb language sql stable set search_path to '' as $function$
  select case when p_sim is null or p_kickoff < now() - interval '26 hours' then null
    when p_hg is not null then p_sim - 'u' - 'pw' - 'px'
    else (p_sim - 'u' - 'pw' - 'px' - 'hg' - 'ag' - 'ev' - 'st') || jsonb_build_object('live', true, 'p', p_sim->'st'->'p',
      'zn', left(coalesce(p_sim->>'zn', ''), greatest(0, floor(extract(epoch from now() - p_kickoff) / 10)::int + 3)),
      'pp', left(coalesce(p_sim->>'pp', ''), greatest(0, floor(extract(epoch from now() - p_kickoff) / 10)::int + 3)),
      'tl', coalesce((select jsonb_agg(e) from jsonb_array_elements(p_sim->'tl') e where (e->>0)::int <= floor(extract(epoch from now() - p_kickoff) / 10) + 3), '[]'::jsonb)) end
$function$;
