-- Paczka z energią: nagroda za wygrany mecz niesie dzień meczu (wd). Paczkę przyznaje gra, pierwszą w danym dniu. Start: 2 stycznia 2027
do $M$ declare d text := pg_get_functiondef('public.match_reward(boolean,integer,smallint,smallint,integer,integer,smallint)'::regprocedure);
  a text := $q$'k', case res when 'w' then 'win'$q$;
  b text := $q$'wd', case when res = 'w' and now() >= timestamptz '2027-01-02 00:00 Europe/Warsaw' then to_char(now() at time zone 'Europe/Warsaw', 'YYYY-MM-DD') end,
      'k', case res when 'w' then 'win'$q$;
begin
  if length(d) - length(replace(d, a, '')) <> length(a) then raise exception 'match_reward: nie ten tekst'; end if;
  execute replace(d, a, b);
end $M$;
