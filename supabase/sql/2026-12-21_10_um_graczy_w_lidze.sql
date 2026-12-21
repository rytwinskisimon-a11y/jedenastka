-- lista graczy klubu w lidze pokazuje też sumę umiejętności gracza
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.league_info(text)'::regprocedure);
  n := replace(d, $a$jsonb_build_object('n', z.name, 'pos', z.pub->>'pos', 'pot', z.pub->'pot', 'own', z.own)$a$, $b$jsonb_build_object('n', z.name, 'pos', z.pub->>'pos', 'pot', z.pub->'pot', 'um', z.pub->'um', 'own', z.own)$b$);
  if n = d then raise exception 'league_info: brak listy graczy'; end if;
  execute n;
end $patch$;
