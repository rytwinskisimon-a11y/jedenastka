-- Skład przed meczem: właściciel może postawić każdego zawodnika z pola na dowolnym miejscu w polu, także zawodnika komputera. Nie na swojej pozycji gra z 75% siły.
-- pub.lx: zwykły numer = gra na swojej pozycji. Świadomy wybór innej linii (1 obrona, 2 pomoc, 3 atak) jest zapisany w numerze:
--   zawodnik komputera 999999000 + linia*100 + numer, gracz 900000000 + linia*10000000 + pid. Dzięki temu zmiana ustawienia nie robi z pomocnika napastnika przez przypadek.
do $p$ declare s text; n text; begin
  s := pg_get_functiondef((select oid from pg_proc where proname = 'club_team_try' and pronamespace = 'public'::regnamespace));
  n := replace(s, $a$declare c record;$a$, $a$declare lr int[]; exn int[] := '{}'; pu bigint[] := '{}'; c record;$a$);
  if n = s then raise exception 'brak 1'; end if; s := n;
  n := replace(s, $a$    lx := array(select x::bigint from jsonb_array_elements_text(o->'lx') x where x ~ '^[0-9]{1,12}$');$a$,
    $a$    lx := array(select x::bigint from jsonb_array_elements_text(o->'lx') x where x ~ '^[0-9]{1,12}$');
    lr := array(select case when y between 910000000 and 939999999 then (y - 900000000) / 10000000 when y between 999999100 and 999999399 then (y - 999999000) / 100 end from unnest(lx) with ordinality t(y, w) order by w);
    lx := array(select case when y between 910000000 and 939999999 then y % 10000000 when y between 999999100 and 999999399 then 999999000 + (y - 999999000) % 100 else y end from unnest(lx) with ordinality t(y, w) order by w);$a$);
  if n = s then raise exception 'brak 2'; end if; s := n;
  n := replace(s, $a$    for e in select x from jsonb_array_elements(reals) x where x->>'ord' is not null order by (x->>'ord')::int loop$a$,
    $a$    for e in select x from jsonb_array_elements(reals) x where x->>'ord' is not null and lr[(x->>'ord')::int] is null order by (x->>'ord')::int loop
      li := array_position(pn, e->>'p');
      if jsonb_array_length(sel[li]) < capn[li] then sel[li] := sel[li] || jsonb_build_array(e || jsonb_build_object('t', 0)); pu := pu || (e->>'i')::bigint; end if;
    end loop;
    -- wybrani świadomie na inną linię
    for i in 1..cardinality(lx) loop
      continue when lr[i] is null or jsonb_array_length(sel[lr[i] + 1]) >= capn[lr[i] + 1];
      li := lr[i] + 1;
      if lx[i] >= 999999000 then
        e := (select b from jsonb_array_elements(bots) b where (b->>'id')::int = lx[i] - 999999000 and b->>'p' <> 'BR' and not ((b->>'id')::int = any(exn)) limit 1);
        continue when e is null;
        exn := exn || (e->>'id')::int;
        sel[li] := sel[li] || jsonb_build_array(e || jsonb_build_object('t', 1) || (case when e->>'p' = pn[li] then '{}'::jsonb else jsonb_build_object('x', 1, 'r', round((e->>'r')::numeric * 0.75, 1)) end));
      else
        e := (select x from jsonb_array_elements(reals) x where (x->>'i')::bigint = lx[i] and x->>'p' <> 'BR' and not ((x->>'i')::bigint = any(pu)) limit 1);
        continue when e is null;
        pu := pu || (e->>'i')::bigint;
        sel[li] := sel[li] || jsonb_build_array(e || jsonb_build_object('t', 0) || (case when e->>'p' = pn[li] then '{}'::jsonb else '{"x":1}'::jsonb end));
      end if;
    end loop;
    for e in select x from jsonb_array_elements(reals) x where x->>'ord' is not null and not ((x->>'i')::bigint = any(pu)) order by (x->>'ord')::int loop$a$);
  if n = s then raise exception 'brak 3'; end if; s := n;
  n := replace(s, $a$from jsonb_array_elements(bots) b where b->>'p' = pn[li] order by ((999999000$a$, $a$from jsonb_array_elements(bots) b where b->>'p' = pn[li] and not ((b->>'id')::int = any(exn)) order by ((999999000$a$);
  if n = s then raise exception 'brak 4'; end if; s := n;
  n := replace(s, $a$where (x->>'t')::int = 1 and (x->>'id')::int <= 10$a$, $a$where (x->>'t')::int = 1 and (x->>'id')::int <= 10 and not (x ? 'x')$a$);
  if n = s then raise exception 'brak 5'; end if; s := n;
  n := replace(s, $a$'k', public.role_attrs(pn[li], (e->>'r')::numeric)) || coalesce(e->'sgx', '{}'::jsonb); used :=$a$,
    $a$'k', public.role_attrs(pn[li], (e->>'r')::numeric)) || coalesce(e->'sgx', '{}'::jsonb) || (case when e ? 'x' then jsonb_build_object('x', 1, 'p', e->>'p') else '{}'::jsonb end); used :=$a$);
  if n = s then raise exception 'brak 6'; end if; execute n;
end $p$;
