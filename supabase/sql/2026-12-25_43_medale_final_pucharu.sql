-- Finał pucharu przekazuje obu drużynom pole 'fin': rozgrywki, miejsce (1 albo 2), kraj i czy zawodnik zagrał w tej edycji choć raz ('ok').
-- Z tego gra robi trofeum (zwycięzca) i medal (obie drużyny). Medale ligowe liczy sama gra z pola 'sez'.
do $m$ declare d text; a text := $a$      'tro', case when p_cup and won and p_round = 4 then 1 end,$a$; begin
  select pg_get_functiondef('public.match_reward(boolean,integer,smallint,smallint,integer,integer,smallint)'::regprocedure) into d;
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'inna wersja match_reward'; end if;
  execute replace(d, a, a || $b$
      'fin', case when p_cup and p_round = 4 then jsonb_build_object('c', 'k', 'pl', case when won then 1 else 2 end, 'lg', (select k.lg from public.clubs k where k.id = s.id),
        'ok', exists(select 1 from public.cup_matches q where q.season = (select lm.season from public.league_meta lm) and s.id in (q.home, q.away)
                       and jsonb_exists(q.sim->'u'->(case when q.home = s.id then 0 else 1 end), s.uid::text))) end,$b$);
end $m$;
