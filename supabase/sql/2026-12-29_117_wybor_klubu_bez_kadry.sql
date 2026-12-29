-- Wybór klubu nie zależy już od flagi gracza: flaga to przydzielona kadra na Puchar Świata, więc pierwsza jest zawsze liga polska.
do $$ declare f text; n text; begin
  f := pg_get_functiondef('public.club_pick_in()'::regprocedure);
  n := replace(f, 'coalesce(p.state->>''nat'', ''PL'') as nat', '''PL''::text as nat');
  if n = f then raise exception 'brak miejsca do zmiany'; end if;
  execute n;
end $$;
