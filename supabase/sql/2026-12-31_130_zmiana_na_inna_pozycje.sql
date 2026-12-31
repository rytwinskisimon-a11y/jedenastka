-- Zawodnik komputera z ławki może wejść za każdego zawodnika z pola, także na nie swoją pozycję. Wtedy gra z 75% siły, tak samo jak gracz.
-- Bramkarz: bez zmian (nie schodzi i nie wchodzi w pole).
create or replace function public.bench_in(b jsonb, p_role text) returns jsonb language sql immutable set search_path to '' as $f$
  select jsonb_build_object('b', 1, 'q', (b->>'q')::int, 'r', case when b->>'p' = p_role then b->'r' else to_jsonb(round((b->>'r')::numeric * 0.75)) end,
    'k', public.role_attrs(p_role, case when b->>'p' = p_role then (b->>'r')::numeric else round((b->>'r')::numeric * 0.75) end)) || (case when b->>'p' = p_role then '{}'::jsonb else '{"x":1}'::jsonb end)
$f$;
revoke all on function public.bench_in(jsonb, text) from public, anon, authenticated;
grant execute on function public.bench_in(jsonb, text) to service_role;

do $p$ declare s text; n text; begin
  -- silnik: rezerwowy wchodzący nie na swoją pozycję (decyzja prowadzącego albo kontuzja) dostaje stratę siły i umiejętności pozycji, na której gra
  s := pg_get_functiondef((select oid from pg_proc where proname = 'match_sim' and pronamespace = 'public'::regnamespace));
  n := replace(s, $a$(select jsonb_build_object('b', 1, 'q', (b->>'q')::int, 'r', b->'r', 'k', public.role_attrs(b->>'p', (b->>'r')::numeric))$a$,
    $a$(select public.bench_in(b, case when fo - 1 <= d1[i] then 'OBR' when fo - 1 <= d1[i] + d2[i] then 'POM' else 'NAP' end)$a$);
  if n = s then raise exception 'brak 1'; end if; s := n;
  n := replace(s, $a$jsonb_build_object('b', 1, 'q', (x_e->>'q')::int, 'r', x_e->'r', 'k', public.role_attrs(x_e->>'p', (x_e->>'r')::numeric))$a$,
    $a$public.bench_in(x_e, case when sl - 1 <= d1[i] then 'OBR' when sl - 1 <= d1[i] + d2[i] then 'POM' else 'NAP' end)$a$);
  if n = s then raise exception 'brak 2'; end if; s := n;
  n := replace(s, $a$rr[(i - 1) * 11 + sl] := (x_e->>'r')::numeric;$a$, $a$rr[(i - 1) * 11 + sl] := (T[i]->'xi'->(sl - 1)->>'r')::numeric;$a$);
  if n = s then raise exception 'brak 3'; end if; execute n;
  -- zmiana ustawienia po zmianie zawodnika: liczy się pozycja tego, kto teraz gra, a nie tego, kto zszedł (obrońca wpuszczony za napastnika przejdzie do obrony)
  s := pg_get_functiondef((select oid from pg_proc where proname = 'match_resim' and pronamespace = 'public'::regnamespace));
  n := replace(s, $a$    xi := public.match_refm(T[p_side + 1]->'xi', c0, c1, v_off);$a$,
    $a$    xi := T[p_side + 1]->'xi';
    for j in 2..11 loop
      nq := coalesce((xi->(j - 1)->>'q')::int, j - 1); pos := nq;
      for e in select z from jsonb_array_elements(s->'tl') with ordinality y(z, o) where z->>2 = 'c' and (z->>1)::int = p_side and jsonb_array_length(z) >= 5 and (z->>0)::int <= p_min order by o loop
        if (e->>3)::int = nq then nq := (e->>4)::int; end if;
      end loop;
      if nq <> pos then
        e := (select b from jsonb_array_elements(T[p_side + 1]->'bench') b where b->>'b' = '1' and (b->>'q')::int = nq limit 1);
        if e is not null then xi := jsonb_set(xi, array[(j - 1)::text], (xi->(j - 1)) || jsonb_build_object('np', e->>'p', 'r',
          public.bench_in(e, case when j - 1 <= c0[1] then 'OBR' when j - 1 <= c0[1] + c0[2] then 'POM' else 'NAP' end)->'r')); end if;
      end if;
    end loop;
    xi := public.match_refm(xi, c0, c1, v_off);$a$);
  if n = s then raise exception 'brak 6'; end if; execute n;
  -- akcja prowadzącego
  s := pg_get_functiondef((select oid from pg_proc where proname = 'player_api_solo_in' and pronamespace = 'public'::regnamespace));
  n := replace(s, $a$if pin->>'p' <> role then return jsonb_build_object('ok', false, 'err', 'Zawodnik komputera może wejść tylko na swoją pozycję.'); end if;$a$,
    $a$if pin->>'p' = 'BR' then return jsonb_build_object('ok', false, 'err', 'Bramkarz z ławki nie może zagrać w polu.'); end if;$a$);
  if n = s then raise exception 'brak 4'; end if; s := n;
  n := replace(s, $a$msg := format('Zmiana w %s. minucie. Zmiany w tym meczu: %s z 3.', public.match_label(cur, coalesce((s->'at'->>0)::int, 0)), s->'sb'->>sd);$a$,
    $a$msg := format('Zmiana w %s. minucie. Zmiany w tym meczu: %s z 3.', public.match_label(cur, coalesce((s->'at'->>0)::int, 0)), s->'sb'->>sd) || (case when pin->>'p' <> role then ' Zawodnik gra nie na swojej pozycji, z 75% siły.' else '' end);$a$);
  if n = s then raise exception 'brak 5'; end if; execute n;
end $p$;
