-- Zamiana miejscami dwóch zawodników na boisku w trakcie meczu (prośba gracza, 1.01.2027).
-- Zapis w protokole: [minuta, drużyna, 'fm', ustawienie, [numery], poprzednie ustawienie, [a, b]]; ustawienie przed i po jest to samo,
-- więc wszystko, co czyta przebieg meczu, działa jak przy zmianie ustawienia. Limit: 3 zamiany na mecz, osobno od taktyki i zmian z ławki.
create or replace function public.match_swp(p_xi jsonb, p_c integer[], p_a integer, p_b integer) returns jsonb
language plpgsql immutable set search_path to '' as $f$
declare pn constant text[] := array['OBR', 'POM', 'NAP']; e jsonb; np int; ro int; li int; r0 numeric; nw numeric; f numeric; res jsonb; x int[];
begin
  -- numer z protokołu wpisujemy każdemu, tak jak przy zmianie ustawienia
  for li in 0..10 loop p_xi := jsonb_set(p_xi, array[li::text], (p_xi->li) || jsonb_build_object('q', coalesce((p_xi->li->>'q')::int, li))); end loop;
  res := p_xi;
  foreach x slice 1 in array array[[p_a, p_b], [p_b, p_a]] loop
    e := p_xi->x[1];
    ro := case when x[1] <= p_c[1] then 1 when x[1] <= p_c[1] + p_c[2] then 2 else 3 end;
    li := case when x[2] <= p_c[1] then 1 when x[2] <= p_c[1] + p_c[2] then 2 else 3 end;
    if li <> ro then
      np := coalesce(array_position(pn, coalesce(e->>'np', e->>'p')), ro);
      r0 := (e->>'r')::numeric / (case when np <> ro then public.off_pos() else 1 end);
      nw := round(r0 * (case when np = li then 1 else public.off_pos() end)); f := nw / greatest(1, (e->>'r')::numeric);
      e := (e - 'x') || jsonb_build_object('r', nw, 'np', pn[np]) || (case when np = li then '{}'::jsonb else '{"x":1}'::jsonb end);
      -- zawodnik komputera dostaje umiejętności pozycji, na której staje; gracz zachowuje swoje, pomniejszone o stratę
      if e->>'b' = '1' then e := e || jsonb_build_object('k', public.role_attrs(pn[li], nw));
      elsif jsonb_typeof(e->'k') = 'object' and f <> 1 then e := e || jsonb_build_object('k', (select jsonb_object_agg(z.key, round(z.value::text::numeric * f, 1)) from jsonb_each(e->'k') z)); end if;
    end if;
    res := jsonb_set(res, array[x[2]::text], e);
  end loop;
  return res;
end $f$;
revoke all on function public.match_swp(jsonb, integer[], integer, integer) from public, anon, authenticated;
grant execute on function public.match_swp(jsonb, integer[], integer, integer) to service_role;
do $D$
declare d text; n text; r text[];
begin
  d := pg_get_functiondef('public.match_resim(jsonb,integer,integer,text,integer,jsonb,text,text)'::regprocedure); n := d;
  foreach r slice 1 in array array[
    ['p_fm text DEFAULT NULL::text)', 'p_fm text DEFAULT NULL::text, p_sw integer[] DEFAULT NULL::integer[])'],
    [E'if p_fm is not null then\n    v_fm :=', E'if p_fm is not null or p_sw is not null then\n    v_fm :='],
    ['c1 := string_to_array(p_fm, ''-'')::int[];', 'c1 := string_to_array(coalesce(p_fm, v_fm), ''-'')::int[];'],
    ['xi := public.match_refm(xi, c0, c1, v_off);', E'if p_fm is not null then xi := public.match_refm(xi, c0, c1, v_off);\n    else\n      j := public.match_pos(s, p_side, p_sw[1], p_min); i := public.match_pos(s, p_side, p_sw[2], p_min);\n      if j is null or i is null or i = j then return null; end if;\n      xi := public.match_swp(xi, c1, j, i);\n    end if;'],
    ['''fm'', p_fm, ''c'', to_jsonb(c1))', '''fm'', coalesce(p_fm, v_fm), ''c'', to_jsonb(c1))'],
    ['jsonb_build_array(jsonb_build_array(p_min, p_side, ''fm'', p_fm, to_jsonb(q), v_fm))', 'jsonb_build_array(jsonb_build_array(p_min, p_side, ''fm'', coalesce(p_fm, v_fm), to_jsonb(q), v_fm) || (case when p_sw is null then ''[]''::jsonb else jsonb_build_array(to_jsonb(p_sw)) end))']
  ] loop
    if (length(n) - length(replace(n, r[1], ''))) / length(r[1]) <> 1 then raise exception 'match_resim: %', r[1]; end if;
    n := replace(n, r[1], r[2]);
  end loop;
  drop function public.match_resim(jsonb,integer,integer,text,integer,jsonb,text,text);
  execute n;
  d := pg_get_functiondef('public.player_api_solo_in(uuid,text,jsonb,boolean)'::regprocedure); n := d;
  r := array[E'  else\n    return jsonb_build_object(''ok'', false, ''err'', ''Nieznana zmiana.'');', $S$  elsif p_arg->>'t' = 'swap' then
    -- dwóch zawodników z pola zamienia się miejscami, najwyżej trzy razy w meczu, osobno od taktyki i zmian z ławki
    v_out := case when (p_arg->>'a') ~ '^[0-9]{1,2}$' then (p_arg->>'a')::int end;
    f := case when (p_arg->>'b') ~ '^[0-9]{1,2}$' then (p_arg->>'b')::int end;
    select count(*) into i from jsonb_array_elements(s->'tl') e where e->>2 = 'fm' and (e->>1)::int = sd and (e->>0)::int <= cur and jsonb_array_length(e) >= 7;
    if i >= 3 then return jsonb_build_object('ok', false, 'err', 'W tym meczu zamieniłeś już zawodników miejscami trzy razy.'); end if;
    pos := null; played := null;
    pos := public.match_pos(s, sd, v_out, cur); played := public.match_pos(s, sd, f, cur);
    if v_out is null or f is null or v_out = f or pos is null or played is null then return jsonb_build_object('ok', false, 'err', 'Wybierz dwóch zawodników z pola, którzy są teraz na boisku.'); end if;
    if exists(select 1 from jsonb_array_elements(s->'tl') e where e->>2 = 'r' and (e->>1)::int = sd and (e->>3)::int in (v_out, f) and (e->>0)::int <= cur + 1) then
      return jsonb_build_object('ok', false, 'err', 'Jeden z tych zawodników dostał czerwoną kartkę.');
    end if;
    if not p_commit then return jsonb_build_object('ok', true); end if;
    ns := public.match_resim(s, cur, sd, null, null, null, null, null, array[v_out, f]);
    msg := format('Zawodnicy zamienią się miejscami w %s. minucie. Zamiany w tym meczu: %s z 3.', public.match_label(cur + 1, coalesce((s->'at'->>0)::int, 0)), i + 1);
  else
    return jsonb_build_object('ok', false, 'err', 'Nieznana zmiana.');$S$];
  if (length(n) - length(replace(n, r[1], ''))) / length(r[1]) <> 1 then raise exception 'player_api_solo_in'; end if;
  execute replace(n, r[1], r[2]);
end $D$;
revoke all on function public.match_resim(jsonb,integer,integer,text,integer,jsonb,text,text,integer[]) from public, anon, authenticated;
grant execute on function public.match_resim(jsonb,integer,integer,text,integer,jsonb,text,text,integer[]) to service_role;
