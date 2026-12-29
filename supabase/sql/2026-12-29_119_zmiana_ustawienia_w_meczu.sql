-- Zmiana ustawienia (np. 4-4-2 na 4-3-3) w trakcie meczu. Liczy się razem ze zmianą taktyki: najwyżej trzy w meczu, działa od tej samej minuty.
-- Zapis w protokole: [minuta, strona, 'fm', nowe ustawienie, [numery jedenastki w nowej kolejności], poprzednie ustawienie]. sim.fm to zawsze ustawienie obowiązujące na końcu.

-- Kto na które miejsce po zmianie: najpierw każdy na swoją pozycję, reszta na najbliższą. Wykluczeni zajmują to, co zostanie. Nie na swojej pozycji: 0,75 siły.
create or replace function public.match_refm(p_xi jsonb, p_old int[], p_new int[], p_off int[]) returns jsonb language plpgsql immutable set search_path to '' as $f$
declare pn constant text[] := array['OBR', 'POM', 'NAP']; res jsonb[] := array_fill(null::jsonb, array[11]); us boolean[] := array_fill(false, array[11]); np int[] := array_fill(0, array[11]); r0 numeric[] := array_fill(0::numeric, array[11]);
  e jsonb; i int; j int; li int; k int; b int; d int; bd int; nw numeric; ro int; f numeric;
begin
  for j in 1..11 loop
    e := p_xi->(j - 1); e := e || jsonb_build_object('q', coalesce((e->>'q')::int, j - 1)); p_xi := jsonb_set(p_xi, array[(j - 1)::text], e);
    if j > 1 then
      ro := case when j - 1 <= p_old[1] then 1 when j - 1 <= p_old[1] + p_old[2] then 2 else 3 end;
      np[j] := coalesce(array_position(pn, coalesce(e->>'np', e->>'p')), ro);
      r0[j] := (e->>'r')::numeric / (case when np[j] <> ro then 0.75 else 1 end);
    end if;
  end loop;
  res[1] := p_xi->0;
  -- 1: grający na swojej pozycji, 2: grający na najbliższej wolnej, 3: wykluczeni
  for i in 1..3 loop
    k := 1;
    for li in 1..3 loop for j in 1..p_new[li] loop
      k := k + 1; continue when res[k] is not null; b := null; bd := 9;
      for d in 2..11 loop
        continue when us[d];
        continue when i < 3 and (p_xi->(d - 1)->>'q')::int = any(p_off);
        continue when i = 1 and np[d] <> li;
        if abs(np[d] - li) < bd or (i > 1 and abs(np[d] - li) = bd and r0[d] > r0[b]) then b := d; bd := abs(np[d] - li); end if;
      end loop;
      continue when b is null;
      us[b] := true; e := p_xi->(b - 1); nw := round(r0[b] * (case when np[b] = li then 1 else 0.75 end));
      f := nw / greatest(1, (e->>'r')::numeric);
      e := (e - 'x') || jsonb_build_object('r', nw, 'np', pn[np[b]]) || (case when np[b] = li then '{}'::jsonb else '{"x":1}'::jsonb end);
      if jsonb_typeof(e->'k') = 'object' and f <> 1 then e := e || jsonb_build_object('k', (select jsonb_object_agg(z.key, round(z.value::text::numeric * f, 1)) from jsonb_each(e->'k') z)); end if;
      res[k] := e;
    end loop; end loop;
  end loop;
  return to_jsonb(res);
end $f$;
revoke all on function public.match_refm(jsonb, int[], int[], int[]) from public, anon, authenticated;
grant execute on function public.match_refm(jsonb, int[], int[], int[]) to service_role;

drop function public.match_resim(jsonb, integer, integer, text, integer, jsonb, text);
create function public.match_resim(p_sim jsonb, p_min integer, p_side integer, p_tx text, p_out integer, p_in jsonb, p_uid text, p_fm text default null) returns jsonb language plpgsql set search_path to '' as $f$
declare T jsonb[] := array[null::jsonb, null::jsonb]; s jsonb; i int; v_fm text; xi jsonb; pos int; nq int; q int[]; e jsonb; j int; c0 int[]; c1 int[]; v_off int[];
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
  end if;
  if p_fm is not null then
    v_fm := T[p_side + 1]->>'fm'; c0 := string_to_array(v_fm, '-')::int[]; c1 := string_to_array(p_fm, '-')::int[];
    v_off := array(select (z->>3)::int from jsonb_array_elements(s->'tl') z where z->>2 = 'r' and (z->>1)::int = p_side and (z->>0)::int <= p_min);
    -- px pamięta skład sprzed zmian komputera: wykluczony mógł wejść z ławki, więc szukamy, na czyim jest miejscu
    for e in select z from jsonb_array_elements(s->'tl') with ordinality y(z, o) where z->>2 = 'c' and (z->>1)::int = p_side and jsonb_array_length(z) >= 5 and (z->>0)::int <= p_min order by o desc loop
      v_off := array_replace(v_off, (e->>4)::int, (e->>3)::int);
    end loop;
    xi := public.match_refm(T[p_side + 1]->'xi', c0, c1, v_off);
    T[p_side + 1] := T[p_side + 1] || jsonb_build_object('xi', xi, 'fm', p_fm, 'c', to_jsonb(c1)) || public.team_lines(xi, to_jsonb(c1), (T[p_side + 1]->>'zg')::numeric);
    q := array(select (z->>'q')::int from jsonb_array_elements(xi) with ordinality y(z, o) order by o);
    for e in select z from jsonb_array_elements(s->'tl') with ordinality y(z, o) where z->>2 = 'c' and (z->>1)::int = p_side and jsonb_array_length(z) >= 5 and (z->>0)::int <= p_min order by o loop
      for j in 1..11 loop if q[j] = (e->>3)::int then q[j] := (e->>4)::int; exit; end if; end loop;
    end loop;
    s := jsonb_set(s, array['tl'], (select coalesce(jsonb_agg(z order by o), '[]'::jsonb) from jsonb_array_elements(s->'tl') with ordinality y(z, o) where (z->>0)::int <= p_min) || jsonb_build_array(jsonb_build_array(p_min, p_side, 'fm', p_fm, to_jsonb(q), v_fm)));
  end if;
  if p_tx is not null or p_fm is not null then s := jsonb_set(s, array['chg', p_side::text], to_jsonb(coalesce((s->'chg'->>p_side)::int, 0) + 1)); end if;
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
end $f$;
revoke all on function public.match_resim(jsonb, integer, integer, text, integer, jsonb, text, text) from public, anon, authenticated;
grant execute on function public.match_resim(jsonb, integer, integer, text, integer, jsonb, text, text) to service_role;

do $$ declare s text; n text; begin
  s := pg_get_functiondef((select oid from pg_proc where proname = 'player_api_solo_in' and pronamespace = 'public'::regnamespace));
  n := replace(s, 'if tx = s->''tx''->>sd then return', 'nfm := case when p_arg->>''fm'' = any(array[''4-4-2'',''4-3-3'',''4-5-1'',''3-5-2'',''5-3-2'',''3-4-3'',''5-4-1'',''4-2-4'',''3-6-1'',''5-2-3'',''4-6-0'',''3-3-4'']) and p_arg->>''fm'' <> s->''fm''->>sd then p_arg->>''fm'' end;' || chr(10) || '    if tx = s->''tx''->>sd and nfm is null then return');
  if n = s then raise exception 'brak 1'; end if; s := n;
  n := replace(s, 'ns := public.match_resim(s, cur, sd, tx, null, null, null);', 'ns := public.match_resim(s, cur, sd, nullif(tx, s->''tx''->>sd), null, null, null, nfm);');
  if n = s then raise exception 'brak 2'; end if; s := n;
  n := replace(s, 'msg := format(''Nowa taktyka działa od %s. minuty.', 'msg := format((case when nfm is null then ''Nowa taktyka'' else ''Ustawienie '' || nfm end) || '' działa od %s. minuty.');
  if n = s then raise exception 'brak 3'; end if; s := n;
  n := regexp_replace(s, '\mdeclare\M', 'declare nfm text;');
  if n = s then raise exception 'brak 4'; end if; execute n;
end $$;
