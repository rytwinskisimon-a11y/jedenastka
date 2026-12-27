-- Nick asystenta w danych ligi, do profilu klubu (tylko kluby z właścicielem).
do $m$ declare d text := pg_get_functiondef('public.league_info(text)'::regprocedure); a text := $a$'o', (select p.name from public.players p where p.user_id = c.owner),$a$;
begin
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'liga'; end if;
  -- nick asystenta do profilu klubu; klub bez właściciela go nie ma
  execute replace(d, a, a || $b$ 'as', (select p.name from public.club_members cm join public.players p on p.user_id = cm.user_id where cm.club_id = c.id and cm.asst and c.owner is not null order by cm.joined_at limit 1),$b$);
end $m$;
