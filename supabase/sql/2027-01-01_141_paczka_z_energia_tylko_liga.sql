-- Paczka z energią tylko za wygraną w lidze, bez pucharu (decyzja właściciela)
do $M$ declare d text := pg_get_functiondef('public.match_reward(boolean,integer,smallint,smallint,integer,integer,smallint)'::regprocedure);
  a text := $q$'wd', case when res = 'w' and now() >=$q$;
begin
  if length(d) - length(replace(d, a, '')) <> length(a) then raise exception 'match_reward: nie ten tekst'; end if;
  execute replace(d, a, $q$'wd', case when not p_cup and res = 'w' and now() >=$q$);
end $M$;
