-- „Pobierz moje dane”: bez wewnętrznych pól technicznych gry
do $m$ declare d text := pg_get_functiondef('public.player_api_acc(uuid,text,jsonb,boolean)'::regprocedure); a text := '''stan_gry'', p.state)'; begin
  if position(a in d) > 0 then
    execute replace(d, a, '''stan_gry'', (p.state - ''trSeed'') #- ''{tf,nx}'' #- ''{match}'')');
  elsif position('trSeed' in d) = 0 then raise exception 'player_api_acc: brak miejsca do zmiany'; end if;
end $m$;
