-- Powiadomienie o przydziale do kadry: kieruje do zakładki Kadra w menu
do $m$
declare f text; g text;
begin
  f := pg_get_functiondef('public.nt_tick'::regproc);
  g := replace(f, 'Zagrasz w Pucharze Świata, 25-28 stycznia. Kadrę zobaczysz w Rozgrywkach.', 'Zagrasz w Pucharze Świata od 25 do 28 stycznia. Swoją reprezentację zobaczysz w zakładce Kadra.');
  if f = g then raise exception 'brak tekstu do zamiany'; end if;
  execute g;
end $m$;
