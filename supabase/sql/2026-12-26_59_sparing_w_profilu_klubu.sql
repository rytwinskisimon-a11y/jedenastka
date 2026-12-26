-- Profil klubu: ostatnie sparingi mają numer meczu, żeby dało się otworzyć ich przebieg.
do $d$
declare s text := pg_get_functiondef('public.player_api_tit'::regproc);
  a1 text := 'z.opp_name, z.hg, z.ag) order by'; b1 text := 'z.opp_name, z.hg, z.ag, z.id) order by';
  a2 text := 'select sm.kickoff, sm.club, hc.name as hn,'; b2 text := 'select sm.id, sm.kickoff, sm.club, hc.name as hn,';
begin
  if (length(s) - length(replace(s, a1, ''))) / length(a1) <> 1 or (length(s) - length(replace(s, a2, ''))) / length(a2) <> 1 then raise exception 'player_api_tit: inna treść'; end if;
  execute replace(replace(s, a1, b1), a2, b2);
end $d$;
