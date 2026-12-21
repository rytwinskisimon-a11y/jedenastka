-- ławka w składzie klubu pokazuje umiejętności meczowe każdego zawodnika (tak jak jedenastka)
do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.club_team(smallint,numeric)'::regprocedure);
  n := replace(d, $a$'r', round((x->>'rt')::numeric), 'f', (x->>'f')::int) order by array_position(pn, x->>'p')$a$,
    $b$'r', round((x->>'rt')::numeric), 'f', (x->>'f')::int, 'k', case when jsonb_typeof(x->'sk') = 'array' then public.sk_attrs(x->'sk', 0.5 + 0.005 * (x->>'f')::numeric) else public.role_attrs(x->>'p', (x->>'rt')::numeric) end) order by array_position(pn, x->>'p')$b$);
  if n = d then raise exception 'club_team: brak ławki graczy'; end if; d := n;
  n := replace(d, $a$'p', b->>'p', 'r', round((b->>'r')::numeric)) order by array_position(pn, b->>'p')$a$, $b$'p', b->>'p', 'r', round((b->>'r')::numeric), 'k', public.role_attrs(b->>'p', (b->>'r')::numeric)) order by array_position(pn, b->>'p')$b$);
  if n = d then raise exception 'club_team: brak ławki komputera'; end if;
  execute n;
end $patch$;
