-- Wiadomość o nadaniu roli wspomina o rozbudowie klubu (same uprawnienia są w zasadach gry, core.js).
do $m$ declare d text := pg_get_functiondef('public.club_asst(uuid,jsonb,boolean)'::regprocedure); a text := 'umawiasz sparingi i decydujesz o prośbach graczy.';
begin
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'asst'; end if;
  execute replace(d, a, 'umawiasz sparingi, rozbudowujesz klub za pieniądze z jego budżetu i decydujesz o prośbach graczy.');
end $m$;
