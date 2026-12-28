-- Skład ustawiony ręcznie: każdy zawodnik stoi dokładnie tam, gdzie postawił go właściciel. Lista lx ma 11 numerów w kolejności miejsc na boisku.
-- Wcześniej najpierw stawali zawodnicy komputera na swoich stałych numerach, a gracz trafiał na pierwsze wolne miejsce w linii, czyli zwykle na bok.
-- Zawodnik komputera przestawiony na inne miejsce dostaje numer o 30 wyższy (tak jak na ławce), żeby w protokole meczu nie pomylił się z tym, kto stoi na jego miejscu.
do $m$
declare d text := pg_get_functiondef('public.club_team_try(smallint,numeric,jsonb)'::regprocedure);
  a1 text := $a$    for e in select x from jsonb_array_elements(sel[li]) x where (x->>'t')::int = 1 and (x->>'id')::int <= 10 loop$a$;
  a2 text := $a$    for e in select x from jsonb_array_elements(sel[li]) with ordinality t(x, ord) where not ((x->>'t')::int = 1 and (x->>'id')::int <= 10) order by (x->>'t')::int, ord loop
      k := null;
      for i in lo..hi loop if xi[i] is null then k := i; exit; end if; end loop;$a$;
  a3 text := $a$'q', (e->>'id')::int, 'r', round((e->>'r')::numeric), 'k', public.role_attrs(pn[li], (e->>'r')::numeric)) || coalesce(e->'sgx', '{}'::jsonb); used := used || jsonb_build_array('b' || (e->>'id'));
      else$a$;
begin
  if position(a1 in d) = 0 or position(a2 in d) = 0 or position(a3 in d) = 0 then raise exception 'club_team_try: nie znaleziono miejsca'; end if;
  -- zawodnik komputera na swoim stałym numerze: tylko gdy przy składzie ręcznym nikt inny nie ma tu stać i on sam nie ma wskazanego innego miejsca
  d := replace(d, a1, $n$    for e in select x from jsonb_array_elements(sel[li]) x where (x->>'t')::int = 1 and (x->>'id')::int <= 10
      and (lx is null or cardinality(lx) <> 11 or lx[(x->>'id')::int + 1] = 999999000 + (x->>'id')::int) loop$n$);
  -- pozostali: najpierw ci, którzy mają wskazane miejsce w tej linii, potem reszta na wolne miejsca
  d := replace(d, a2, $n$    for e in select z.x from (select x, ord, case when lx is not null and cardinality(lx) = 11 then array_position(lx, case when (x->>'t')::int = 1 then 999999000 + (x->>'id')::bigint else (x->>'i')::bigint end) end as pp
      from jsonb_array_elements(sel[li]) with ordinality t(x, ord) where not ((x->>'t')::int = 1 and used @> jsonb_build_array('b' || (x->>'id')))) z order by coalesce(z.pp between lo and hi, false) desc, (z.x->>'t')::int, z.ord loop
      k := null;
      if lx is not null and cardinality(lx) = 11 then
        i := array_position(lx, case when (e->>'t')::int = 1 then 999999000 + (e->>'id')::bigint else (e->>'i')::bigint end);
        if i between lo and hi and xi[i] is null then k := i; end if;
      end if;
      if k is null then for i in lo..hi loop if xi[i] is null then k := i; exit; end if; end loop; end if;$n$);
  d := replace(d, a3, $n$'q', (e->>'id')::int + (case when (e->>'id')::int <= 10 then 30 else 0 end), 'r', round((e->>'r')::numeric), 'k', public.role_attrs(pn[li], (e->>'r')::numeric)) || coalesce(e->'sgx', '{}'::jsonb); used := used || jsonb_build_array('b' || (e->>'id'));
      else$n$);
  execute d;
end $m$;
