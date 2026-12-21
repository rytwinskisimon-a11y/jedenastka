-- 1) Ręczny skład: właściciel może wskazać także zawodników AI. Numer 999999000 + numer zawodnika AI (0-10 jedenastka, 20-26 ławka)
--    w liście lx daje temu zawodnikowi pierwszeństwo przy obsadzaniu wolnych miejsc jego formacji.
-- 2) Lista graczy klubu w lidze podaje też umiejętności gracza (te same, które widać na jego profilu).
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.club_team(smallint,numeric)'::regprocedure);
  n := replace(d, $a$from jsonb_array_elements(bots) b where b->>'p' = pn[li] order by 2 desc, 3 limit n) z);$a$,
                  $b$from jsonb_array_elements(bots) b where b->>'p' = pn[li] order by ((999999000 + (b->>'id')::int)::bigint = any(lx)) desc, 2 desc, 3 limit n) z);$b$);
  if n = d then raise exception 'club_team: brak miejsca na wybór zawodników AI'; end if;
  execute n;
  d := pg_get_functiondef('public.league_info(text)'::regprocedure);
  n := replace(d, $a$'pot', z.pub->'pot', 'um', z.pub->'um', 'own', z.own)$a$, $b$'pot', z.pub->'pot', 'um', z.pub->'um', 'sk', z.pub->'sk', 'own', z.own)$b$);
  if n = d then raise exception 'league_info: brak listy graczy'; end if;
  execute n;
end $patch$;
