-- Kadra każdego klubu liczy 18 zawodników: jedenastka i 7 rezerwowych (bramkarz, 2 obrońców, 2 pomocników, 2 napastników).
-- Miejsca zajmują zawodnicy komputera; gracz, który dołącza, zastępuje najsłabszego zawodnika komputera ze swojej formacji.
-- Skład automatyczny wystawia najmocniejszych na każdej pozycji, więc słabszy gracz zaczyna na ławce i nie obniża składu.
create or replace function public.club_team(p_club smallint, p_ref numeric)
 returns jsonb language plpgsql stable set search_path to '' as $function$
declare c record; o jsonb; v_fm text; cnt int[]; ps text[] := array['BR']; q numeric; zg numeric; zk numeric; tx text; lx bigint[]; r record; e jsonb; i int; k int; li int; lo int; hi int; n int; nreal int := 0;
  xi jsonb[] := array_fill(null::jsonb, array[11]); us text[] := array_fill(null::text, array[11]); bench jsonb := '[]'::jsonb; bots jsonb := '[]'::jsonb; reals jsonb := '[]'::jsonb;
  sel jsonb[] := array['[]'::jsonb, '[]'::jsonb, '[]'::jsonb, '[]'::jsonb]; capn int[]; pn constant text[] := array['BR', 'OBR', 'POM', 'NAP']; used jsonb := '[]'::jsonb;
  rr numeric; gk numeric := 0; df numeric := 0; md numeric := 0; fw numeric := 0; fk numeric;
  fms constant text[] := array['4-4-2','4-3-3','4-5-1','3-5-2','5-3-2','3-4-3','5-4-1','4-2-4','3-6-1','5-2-3','4-6-0','3-3-4'];
begin
  select id, owner, factor into c from public.clubs where id = p_club;
  if c.id is null then return null; end if;
  if c.owner is not null then select pub into o from public.players where user_id = c.owner; end if;
  o := coalesce(o, '{}'::jsonb);
  v_fm := case when c.owner is null then fms[1 + (p_club * 3) % 7] when o->>'fm' = any(fms) then o->>'fm' else '4-4-2' end;
  cnt := string_to_array(v_fm, '-')::int[]; capn := array[1, cnt[1], cnt[2], cnt[3]];
  for i in 1..cnt[1] loop ps := array_append(ps, 'OBR'); end loop;
  for i in 1..cnt[2] loop ps := array_append(ps, 'POM'); end loop;
  for i in 1..cnt[3] loop ps := array_append(ps, 'NAP'); end loop;
  q := case when c.owner is null then c.factor * p_ref
       else greatest(1, (14 * coalesce(case when jsonb_typeof(o->'cs') = 'number' then (o->>'cs')::numeric end, 100)
                        - 4 * coalesce(case when jsonb_typeof(o->'pot') = 'number' then (o->>'pot')::numeric end, 0)) / 10) end;
  -- zawodnicy komputera: numery 0-10 to jedenastka według ustawienia, 20-26 to ławka; każdy ma trochę inną siłę (od -7% do +7%), ławka jest o 7% słabsza
  for i in 1..11 loop
    bots := bots || jsonb_build_object('id', i - 1, 'p', ps[i], 'r', round(q * 0.96 * (0.93 + 0.14 * (abs(hashtext(p_club::text || ':' || (i - 1)::text)) % 1000) / 999.0), 1));
  end loop;
  for i in 0..6 loop
    bots := bots || jsonb_build_object('id', 20 + i, 'p', (array['BR','OBR','OBR','POM','POM','NAP','NAP'])[i + 1],
      'r', round(q * 0.96 * 0.93 * (0.93 + 0.14 * (abs(hashtext(p_club::text || ':' || (20 + i)::text)) % 1000) / 999.0), 1));
  end loop;
  -- ręcznie wybrana jedenastka właściciela: numery graczy w kolejności wyboru; bez niej skład układa się sam
  if jsonb_typeof(o->'lx') = 'array' and jsonb_array_length(o->'lx') > 0 then
    lx := array(select x::bigint from jsonb_array_elements_text(o->'lx') x where x ~ '^[0-9]{1,12}$');
    if cardinality(lx) = 0 then lx := null; end if;
  end if;
  -- gracze klubu: każdy zajmuje miejsce najsłabszego zawodnika komputera ze swojej formacji
  if c.owner is not null then
    for r in select y.*, y.pot * (0.5 + 0.005 * y.f) as rt from (
        select z.user_id, z.name, z.pid, z.pub->>'pos' as p, case when jsonb_typeof(z.pub->'pot') = 'number' then (z.pub->>'pot')::numeric else 0 end as pot,
               public.player_form(z.user_id, z.pub) as f, z.pub->'sk' as sk
          from (select p.user_id, p.name, p.pid, coalesce(p.pub, '{}'::jsonb) as pub from public.players p where p.user_id = c.owner
                union all select p.user_id, p.name, p.pid, coalesce(p.pub, '{}'::jsonb) from public.club_members cm join public.players p on p.user_id = cm.user_id where cm.club_id = c.id) z) y where not exists(select 1 from public.bans bn where bn.club = c.id and bn.pkey = y.user_id::text)
        order by 8 desc limit 18 loop
      continue when not (r.p = any(pn));
      nreal := nreal + 1;
      reals := reals || jsonb_build_object('u', r.user_id, 'n', r.name, 'i', r.pid, 'p', r.p, 'rt', r.rt, 'f', r.f,
        'sk', case when jsonb_typeof(r.sk) = 'array' and jsonb_array_length(r.sk) >= 8 then r.sk end, 'ord', case when lx is not null then array_position(lx, r.pid) end);
      k := (select (b->>'id')::int from jsonb_array_elements(bots) b where b->>'p' = r.p order by (b->>'r')::numeric, (b->>'id')::int desc limit 1);
      if k is not null then bots := (select coalesce(jsonb_agg(b), '[]'::jsonb) from jsonb_array_elements(bots) b where (b->>'id')::int <> k); end if;
    end loop;
    while jsonb_array_length(bots) + nreal > 18 and jsonb_array_length(bots) > 0 loop
      k := (select (b->>'id')::int from jsonb_array_elements(bots) b order by (b->>'r')::numeric, (b->>'id')::int desc limit 1);
      bots := (select coalesce(jsonb_agg(b), '[]'::jsonb) from jsonb_array_elements(bots) b where (b->>'id')::int <> k);
    end loop;
  end if;
  -- kto gra w której formacji
  if lx is null then
    -- skład automatyczny: najmocniejsi na swojej pozycji, gracz i zawodnik komputera na równych prawach
    for li in 1..4 loop
      sel[li] := (select coalesce(jsonb_agg(z.x order by z.s desc, z.t, z.id), '[]'::jsonb) from (
        select y.x, y.s, y.t, y.id from (
          select x || jsonb_build_object('t', 0) as x, (x->>'rt')::numeric as s, 0 as t, (x->>'i')::bigint as id from jsonb_array_elements(reals) x where x->>'p' = pn[li]
          union all select b || jsonb_build_object('t', 1), (b->>'r')::numeric, 1, (b->>'id')::bigint from jsonb_array_elements(bots) b where b->>'p' = pn[li]) y
        order by y.s desc, y.t, y.id limit capn[li]) z);
    end loop;
  else
    -- skład ręczny: grają gracze wybrani przez właściciela (poza pozycją ze stratą jednej czwartej siły), resztę miejsc zajmują najmocniejsi zawodnicy komputera
    for e in select x from jsonb_array_elements(reals) x where x->>'ord' is not null order by (x->>'ord')::int loop
      li := array_position(pn, e->>'p'); k := null;
      if jsonb_array_length(sel[li]) < capn[li] then k := li;
      else for i in 2..4 loop if jsonb_array_length(sel[i]) < capn[i] then k := i; exit; end if; end loop; end if;
      if k is not null then sel[k] := sel[k] || jsonb_build_array(e || jsonb_build_object('t', 0) || (case when k = li then '{}'::jsonb else '{"x":1}'::jsonb end)); end if;
    end loop;
    for li in 1..4 loop
      n := capn[li] - jsonb_array_length(sel[li]);
      if n > 0 then
        sel[li] := sel[li] || (select coalesce(jsonb_agg(z.x order by z.s desc, z.id), '[]'::jsonb) from (
          select b || jsonb_build_object('t', 1) as x, (b->>'r')::numeric as s, (b->>'id')::int as id from jsonb_array_elements(bots) b where b->>'p' = pn[li] order by 2 desc, 3 limit n) z);
      end if;
    end loop;
  end if;
  -- ustawienie na boisku: zawodnik komputera z jedenastki stoi na swoim numerze, pozostali zajmują wolne miejsca formacji
  lo := 1;
  for li in 1..4 loop
    hi := lo + capn[li] - 1;
    for e in select x from jsonb_array_elements(sel[li]) x where (x->>'t')::int = 1 and (x->>'id')::int <= 10 loop
      i := (e->>'id')::int + 1;
      if i between lo and hi and xi[i] is null then
        xi[i] := jsonb_build_object('b', 1, 'r', round((e->>'r')::numeric), 'k', public.role_attrs(pn[li], (e->>'r')::numeric)); used := used || jsonb_build_array('b' || (e->>'id'));
      end if;
    end loop;
    for e in select x from jsonb_array_elements(sel[li]) with ordinality t(x, ord) where not ((x->>'t')::int = 1 and (x->>'id')::int <= 10) order by (x->>'t')::int, ord loop
      k := null;
      for i in lo..hi loop if xi[i] is null then k := i; exit; end if; end loop;
      continue when k is null;
      if (e->>'t')::int = 1 then
        xi[k] := jsonb_build_object('b', 1, 'q', (e->>'id')::int, 'r', round((e->>'r')::numeric), 'k', public.role_attrs(pn[li], (e->>'r')::numeric)); used := used || jsonb_build_array('b' || (e->>'id'));
      else
        fk := (0.5 + 0.005 * (e->>'f')::numeric) * (case when e ? 'x' then 0.75 else 1 end); rr := (e->>'rt')::numeric * (case when e ? 'x' then 0.75 else 1 end);
        xi[k] := jsonb_build_object('n', e->>'n', 'i', (e->>'i')::bigint, 'p', e->>'p', 'r', round(rr), 'f', (e->>'f')::int,
          'k', case when jsonb_typeof(e->'sk') = 'array' then public.sk_attrs(e->'sk', fk) else public.role_attrs(pn[li], rr) end) || (case when e ? 'x' then '{"x":1}'::jsonb else '{}'::jsonb end);
        us[k] := e->>'u'; used := used || jsonb_build_array('r' || (e->>'i'));
      end if;
    end loop;
    lo := hi + 1;
  end loop;
  -- gdyby na jakiejś pozycji zabrakło ludzi: gra najmocniejszy wolny gracz poza pozycją, a w ostateczności junior
  for i in 1..11 loop
    if xi[i] is null then
      e := (select x from jsonb_array_elements(reals) x where not used @> jsonb_build_array('r' || (x->>'i')) and (i > 1 or x->>'p' = 'BR') and (lx is null or x->>'ord' is not null) order by (x->>'rt')::numeric desc limit 1);
      if e is not null then
        fk := (0.5 + 0.005 * (e->>'f')::numeric) * (case when e->>'p' = ps[i] then 1 else 0.75 end); rr := (e->>'rt')::numeric * (case when e->>'p' = ps[i] then 1 else 0.75 end);
        xi[i] := jsonb_build_object('n', e->>'n', 'i', (e->>'i')::bigint, 'p', e->>'p', 'r', round(rr), 'f', (e->>'f')::int,
          'k', case when jsonb_typeof(e->'sk') = 'array' then public.sk_attrs(e->'sk', fk) else public.role_attrs(ps[i], rr) end) || (case when e->>'p' = ps[i] then '{}'::jsonb else '{"x":1}'::jsonb end);
        us[i] := e->>'u'; used := used || jsonb_build_array('r' || (e->>'i'));
      else
        e := (select b from jsonb_array_elements(bots) b where not used @> jsonb_build_array('b' || (b->>'id')) and (b->>'id')::int >= 20 and (i > 1 or b->>'p' = 'BR') order by (b->>'r')::numeric desc limit 1);
        if e is not null then
          xi[i] := jsonb_build_object('b', 1, 'q', (e->>'id')::int, 'r', round((e->>'r')::numeric * (case when e->>'p' = ps[i] then 1 else 0.75 end)), 'k', public.role_attrs(ps[i], (e->>'r')::numeric * (case when e->>'p' = ps[i] then 1 else 0.75 end)));
          used := used || jsonb_build_array('b' || (e->>'id'));
        else xi[i] := jsonb_build_object('b', 1, 'q', 30 + i, 'r', round(q * 0.8), 'k', public.role_attrs(ps[i], q * 0.8)); end if;
      end if;
    end if;
    rr := (xi[i]->>'r')::numeric;
    if ps[i] = 'BR' then gk := gk + rr; elsif ps[i] = 'OBR' then df := df + rr; elsif ps[i] = 'POM' then md := md + rr; else fw := fw + rr; end if;
  end loop;
  -- ławka: gracze spoza jedenastki i zawodnicy komputera, którzy nie zmieścili się w składzie.
  -- Zawodnik komputera z numerem jedenastki dostaje na ławce numer o 30 wyższy, żeby w protokole meczu nie pomylił się z graczem, który gra na jego miejscu
  bench := (select coalesce(jsonb_agg(jsonb_build_object('n', x->>'n', 'i', (x->>'i')::bigint, 'p', x->>'p', 'r', round((x->>'rt')::numeric), 'f', (x->>'f')::int) order by array_position(pn, x->>'p'), (x->>'rt')::numeric desc), '[]'::jsonb)
              from jsonb_array_elements(reals) x where not used @> jsonb_build_array('r' || (x->>'i')))
        || (select coalesce(jsonb_agg(jsonb_build_object('b', 1, 'q', case when (b->>'id')::int <= 10 then 30 + (b->>'id')::int else (b->>'id')::int end, 'p', b->>'p', 'r', round((b->>'r')::numeric)) order by array_position(pn, b->>'p'), (b->>'r')::numeric desc), '[]'::jsonb)
              from jsonb_array_elements(bots) b where not used @> jsonb_build_array('b' || (b->>'id')));
  -- zgranie: od 80% siły przy zerowym do 100% przy pełnym
  zg := case when c.owner is null then 60 else least(100, greatest(0, coalesce(case when jsonb_typeof(o->'zg') = 'number' then (o->>'zg')::numeric end, 20))) end;
  zk := 0.80 + 0.002 * zg;
  tx := case when c.owner is not null and o->>'tx' ~ '^[nod][nsw][wns][smc][01]$' then o->>'tx' else 'nsnm0' end;
  return jsonb_build_object('id', p_club, 'own', c.owner is not null, 'man', lx is not null, 'fm', v_fm, 'c', to_jsonb(cnt), 'tx', tx, 'zg', zg, 'xi', to_jsonb(xi), 'u', to_jsonb(us), 'bench', bench,
    'ban', coalesce((select jsonb_agg(jsonb_build_object('n', bn.n, 'w', bn.why) order by bn.at) from public.bans bn where bn.club = p_club), '[]'::jsonb),
    'A', round(((fw + 0.25 * md) / 3.75 + (gk + df + md + fw) / 11) * zk / 2, 1), 'D', round(((df + 0.25 * md + 1.2 * gk) / 5.95 + (gk + df + md + fw) / 11) * zk / 2, 1),
    'M', round(((md + 0.2 * (df + fw)) / 4.4 + (gk + df + md + fw) / 11) * zk / 2, 1));
end $function$;

create or replace function public.synth_team(p_q numeric, p_fm text default '4-4-2', p_tx text default 'nsnm0')
 returns jsonb language plpgsql immutable set search_path to '' as $function$
declare cnt int[] := string_to_array(p_fm, '-')::int[]; xi jsonb := '[]'::jsonb; bench jsonb := '[]'::jsonb; i int; role text;
begin
  -- drużyna złożona z samych zawodników komputera o podanej sile (sparingi, testy): jedenastka i 7 rezerwowych
  for i in 1..11 loop
    role := case when i = 1 then 'BR' when i - 1 <= cnt[1] then 'OBR' when i - 1 <= cnt[1] + cnt[2] then 'POM' else 'NAP' end;
    xi := xi || jsonb_build_object('b', 1, 'r', round(p_q), 'k', public.role_attrs(role, p_q));
  end loop;
  for i in 0..6 loop
    bench := bench || jsonb_build_object('b', 1, 'q', 20 + i, 'p', (array['BR','OBR','OBR','POM','POM','NAP','NAP'])[i + 1], 'r', round(p_q * 0.93));
  end loop;
  return jsonb_build_object('id', null, 'own', false, 'man', false, 'fm', p_fm, 'c', to_jsonb(cnt), 'tx', p_tx, 'zg', 60, 'xi', xi,
    'u', to_jsonb(array_fill(null::text, array[11])), 'bench', bench) || public.team_lines(xi, to_jsonb(cnt), 60);
end $function$;

-- zmiany zawodników komputera w meczu: z ławki wchodzi konkretny rezerwowy z tej samej formacji, ze swoim numerem i swoją siłą
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.match_sim(jsonb,jsonb,integer,jsonb)'::regprocedure);
  n := replace(d, $a$lo int; hi int;$a$, $b$lo int; hi int; ub int[] := '{}'; px0 jsonb;$b$); if n = d then raise exception 'match_sim: krok 1'; end if; d := n;
  n := replace(d, $a$qs[(i - 1) * 11 + j] := coalesce((T[i]->'xi'->(j - 1)->>'q')::int, j - 1); end loop; end loop;$a$, $b$qs[(i - 1) * 11 + j] := coalesce((T[i]->'xi'->(j - 1)->>'q')::int, j - 1); end loop; end loop;
  -- skład z początku tego przeliczenia; zmiany zawodników komputera odtwarzają się z protokołu meczu
  px0 := jsonb_build_array(T[1]->'xi', T[2]->'xi');$b$); if n = d then raise exception 'match_sim: krok 2'; end if; d := n;
  n := replace(d, $a$if fo is not null then done[(i - 1) * 11 + fo] := true; yl[(i - 1) * 11 + fo] := 0; end if;$a$, $b$if fo is not null then done[(i - 1) * 11 + fo] := true; yl[(i - 1) * 11 + fo] := 0; end if;
        if fo is not null and jsonb_array_length(x_e) >= 5 then
          ub := ub || (i * 100 + (x_e->>4)::int); qs[(i - 1) * 11 + fo] := (x_e->>4)::int;
          T[i] := jsonb_set(T[i], array['xi', (fo - 1)::text], coalesce((select jsonb_build_object('b', 1, 'q', (b->>'q')::int, 'r', b->'r', 'k', public.role_attrs(b->>'p', (b->>'r')::numeric))
            from jsonb_array_elements(coalesce(T[i]->'bench', '[]'::jsonb)) b where b->>'b' = '1' and (b->>'q')::int = (x_e->>4)::int limit 1), (T[i]->'xi'->(fo - 1)) || jsonb_build_object('q', (x_e->>4)::int)));
        end if;$b$); if n = d then raise exception 'match_sim: krok 3'; end if; d := n;
  n := replace(d, $a$and not done[(i - 1) * 11 + sl] and not off[(i - 1) * 11 + sl] then$a$, $b$and not done[(i - 1) * 11 + sl] and not off[(i - 1) * 11 + sl] and not (i = bs and sl = bh) then$b$); if n = d then raise exception 'match_sim: krok 4'; end if; d := n;
  n := replace(d, $a$            done[(i - 1) * 11 + sl] := true; yl[(i - 1) * 11 + sl] := 0; av[i] := av[i] * 1.01; dv[i] := dv[i] * 1.01;$a$, $b$            x_e := (select b from jsonb_array_elements(coalesce(T[i]->'bench', '[]'::jsonb)) b where b->>'b' = '1' and jsonb_typeof(b->'q') = 'number'
                      and b->>'p' = (case when sl - 1 <= d1[i] then 'OBR' when sl - 1 <= d1[i] + d2[i] then 'POM' else 'NAP' end) and not ((i * 100 + (b->>'q')::int) = any(ub)) order by (b->>'r')::numeric desc limit 1);
            continue when x_e is null;
            done[(i - 1) * 11 + sl] := true; yl[(i - 1) * 11 + sl] := 0; av[i] := av[i] * 1.01; dv[i] := dv[i] * 1.01;
            tl := tl || jsonb_build_array(jsonb_build_array(mi, i - 1, 'c', qs[(i - 1) * 11 + sl], (x_e->>'q')::int)); ub := ub || (i * 100 + (x_e->>'q')::int); qs[(i - 1) * 11 + sl] := (x_e->>'q')::int;
            T[i] := jsonb_set(T[i], array['xi', (sl - 1)::text], jsonb_build_object('b', 1, 'q', (x_e->>'q')::int, 'r', x_e->'r', 'k', public.role_attrs(x_e->>'p', (x_e->>'r')::numeric))); exit;$b$); if n = d then raise exception 'match_sim: krok 5'; end if; d := n;
  n := replace(d, $a$            tl := tl || jsonb_build_array(jsonb_build_array(mi, i - 1, 'c', qs[(i - 1) * 11 + sl])); exit;
$a$, $b$$b$); if n = d then raise exception 'match_sim: krok 6'; end if; d := n;
  n := replace(d, $a$      ps := ps || substr(abc, qs[(p0 - 1) * 11 + bh] + 1, 1) || substr(abc, qs[(p0 - 1) * 11 + rc] + 1, 1) || 'k'; bh := rc;$a$, $b$      if rc = bh then rc := public.pick_on(off, (p0 - 1) * 11, 2, 11); end if;
      if rc = bh then rc := public.pick_on(off, (p0 - 1) * 11, 2, 11); end if;
      ps := ps || substr(abc, qs[(p0 - 1) * 11 + bh] + 1, 1) || substr(abc, qs[(p0 - 1) * 11 + rc] + 1, 1) || 'k'; bh := rc;$b$); if n = d then raise exception 'match_sim: krok 7'; end if; d := n;
  n := replace(d, $a$'px', jsonb_build_array(T[1]->'xi', T[2]->'xi'),$a$, $b$'px', px0,
    'bb', jsonb_build_array((select coalesce(jsonb_agg(b), '[]'::jsonb) from jsonb_array_elements(coalesce(T[1]->'bench', '[]'::jsonb)) b where b->>'b' = '1'), (select coalesce(jsonb_agg(b), '[]'::jsonb) from jsonb_array_elements(coalesce(T[2]->'bench', '[]'::jsonb)) b where b->>'b' = '1')),$b$); if n = d then raise exception 'match_sim: krok 8'; end if; d := n;
  execute d;
  d := pg_get_functiondef('public.club_owner_trg()'::regprocedure);
  n := replace(d, 'new.cap := 11', 'new.cap := 18');
  if n = d then raise exception 'club_owner_trg: brak limitu kadry'; end if;
  execute n;
  d := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  n := replace(d, $a$for i in 1..10 loop if coalesce((coalesce(s->'px'->sd, s->'lu'->sd)->i->>'q')::int, i) = v_out then pos := i; exit; end if; end loop;$a$, $b$pos := public.match_pos(s, sd, v_out, cur);$b$);
  if n = d then raise exception 'player_api: brak wyszukiwania zawodnika'; end if;
  execute n;
end $patch$;

-- na którym miejscu jedenastki stoi w danej minucie zawodnik o tym numerze z protokołu (uwzględnia zmiany zawodników komputera)
create or replace function public.match_pos(p_sim jsonb, p_side integer, p_slot integer, p_min integer)
 returns integer language plpgsql immutable set search_path to '' as $function$
declare xi jsonb := coalesce(p_sim->'px'->p_side, p_sim->'lu'->p_side); q int[] := array_fill(0, array[10]); e jsonb; i int;
begin
  for i in 1..10 loop q[i] := coalesce((xi->i->>'q')::int, i); end loop;
  for e in select x from jsonb_array_elements(coalesce(p_sim->'tl', '[]'::jsonb)) x where x->>2 = 'c' and (x->>1)::int = p_side and jsonb_array_length(x) >= 5 and (x->>0)::int <= p_min loop
    for i in 1..10 loop if q[i] = (e->>3)::int then q[i] := (e->>4)::int; exit; end if; end loop;
  end loop;
  for i in 1..10 loop if q[i] = p_slot then return i; end if; end loop;
  return null;
end $function$;

create or replace function public.match_resim(p_sim jsonb, p_min integer, p_side integer, p_tx text, p_out integer, p_in jsonb, p_uid text)
 returns jsonb language plpgsql set search_path to '' as $function$
declare T jsonb[] := array[null::jsonb, null::jsonb]; s jsonb; i int; v_fm text; xi jsonb; pos int; nq int;
begin
  s := p_sim || jsonb_build_object('chg', coalesce(p_sim->'chg', '[0,0]'::jsonb), 'sb', coalesce(p_sim->'sb', '[0,0]'::jsonb));
  for i in 0..1 loop
    v_fm := s->'fm'->>i;
    T[i + 1] := jsonb_build_object('own', coalesce((s->'own'->>i)::boolean, false), 'fm', v_fm, 'c', to_jsonb(string_to_array(v_fm, '-')::int[]), 'tx', s->'tx'->>i, 'zg', s->'zg'->i,
      'xi', coalesce(s->'px'->i, s->'lu'->i), 'u', s->'u'->i, 'bench', coalesce(s->'bb'->i, '[]'::jsonb), 'A', s->'ln'->i->0, 'D', s->'ln'->i->1, 'M', s->'ln'->i->2);
  end loop;
  if p_tx is not null then
    T[p_side + 1] := T[p_side + 1] || jsonb_build_object('tx', p_tx);
    s := jsonb_set(s, array['tl'], (s->'tl') || jsonb_build_array(jsonb_build_array(p_min, p_side, 't', substr(p_tx, 1, 1), 1)));
    s := jsonb_set(s, array['chg', p_side::text], to_jsonb(coalesce((s->'chg'->>p_side)::int, 0) + 1));
  end if;
  if p_out is not null then
    xi := T[p_side + 1]->'xi'; pos := public.match_pos(s, p_side, p_out, p_min);
    if pos is null then return null; end if;
    nq := jsonb_array_length(s->'lu'->p_side);
    xi := jsonb_set(xi, array[pos::text], p_in || jsonb_build_object('q', nq));
    T[p_side + 1] := T[p_side + 1] || jsonb_build_object('xi', xi) || public.team_lines(xi, T[p_side + 1]->'c', (T[p_side + 1]->>'zg')::numeric);
    s := jsonb_set(s, array['lu', p_side::text], (s->'lu'->p_side) || jsonb_build_array(p_in));
    s := jsonb_set(s, array['u', p_side::text], (s->'u'->p_side) || jsonb_build_array(p_uid));
    s := jsonb_set(s, array['tl'], (s->'tl') || jsonb_build_array(jsonb_build_array(p_min, p_side, 'z', p_out, nq)));
    s := jsonb_set(s, array['sb', p_side::text], to_jsonb(coalesce((s->'sb'->>p_side)::int, 0) + 1));
  end if;
  return public.match_sim(T[1], T[2], p_min, s);
end $function$;

revoke all on function public.match_pos(jsonb, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.match_pos(jsonb, integer, integer, integer) to service_role;

alter table public.clubs alter column cap set default 18;
update public.clubs set cap = 18 where cap is distinct from 18;
