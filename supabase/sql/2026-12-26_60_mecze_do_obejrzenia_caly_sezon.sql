-- Przebieg rozegranego meczu można obejrzeć przez cały sezon, a nie tylko 26 godzin.
-- match_pub: jeden mecz na żądanie. match_pub_l: znacznik w terminarzu ([1] = jest przebieg, pełne dane tylko w trakcie i 40 minut od startu).
do $d$
declare s text := pg_get_functiondef('public.match_pub'::regproc); l text := pg_get_functiondef('public.match_pub_l'::regproc);
  a text := 'case when p_sim is null or p_kickoff < now() - interval ''26 hours'' then null';
  b text := 'case when p_kickoff > now() - interval ''26 hours'' then 1 else 0 end'; c text := 'when p_kickoff > now() - interval ''26 hours'' then ''[1]''::jsonb end';
begin
  if position(a in s) = 0 or position(b in l) = 0 or position(c in l) = 0 then raise exception 'match_pub: inna treść'; end if;
  execute replace(s, a, 'case when p_sim is null then null');
  execute replace(replace(l, b, '1'), c, 'else ''[1]''::jsonb end');
end $d$;
