-- lista graczy klubu w lidze podaje też um ze sprzętu (suma), żeby kolumna Um w składach pokazywała trening razem ze sprzętem
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.league_info(text)'::regprocedure);
  n := replace(d, $a$'um', z.pub->'um', 'sk', z.pub->'sk', 'own', z.own)$a$, $b$'um', z.pub->'um', 'ui', z.pub->'ui', 'sk', z.pub->'sk', 'own', z.own)$b$);
  if n = d then raise exception 'league_info: brak listy graczy'; end if;
  execute n;
end $patch$;
