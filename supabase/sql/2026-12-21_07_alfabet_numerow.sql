-- numery zawodników w zapisie posiadania piłki: alfabet obejmuje też rezerwowych z numerami powyżej 35
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.match_sim(jsonb,jsonb,integer,jsonb)'::regprocedure);
  n := replace(d, $a$abc constant text := '0123456789abcdefghijklmnopqrstuvwxyz';$a$, $b$abc constant text := '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';$b$);
  if n = d then raise exception 'match_sim: brak alfabetu'; end if;
  execute n;
  d := pg_get_functiondef('public.league_stats(text,integer)'::regprocedure);
  n := replace(d, $a$in '0123456789abcdefghijklmnopqrstuvwxyz')$a$, $b$in '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ')$b$);
  if n = d then raise exception 'league_stats: brak alfabetu'; end if;
  execute n;
end $patch$;
