-- Pułapka ofsajdowa: większe ryzyko (2026-12-22).
-- Pomiar na 400 meczach pokazał, że pułapka zawsze się opłacała: rywal tracił co dziesiątą akcję (-1,1 strzału),
-- a kara za nieudaną pułapkę (strzał rywala x1,10) tego nie równoważyła. Teraz nieudana pułapka daje rywalowi x1,30.
-- Po zmianie (1200 meczów, ta sama drużyna po obu stronach): gole 3,25 / 3,25, stracone 2,97 bez pułapki i 3,09 z pułapką.
do $mig$
declare d text; a text := $q$* (case when trap then 1.10 else 1 end)$q$; b text := $q$* (case when trap then 1.30 else 1 end)$q$; n int;
begin
  d := pg_get_functiondef('public.match_sim(jsonb,jsonb,integer,jsonb)'::regprocedure);
  n := (length(d) - length(replace(d, a, ''))) / length(a);
  if n <> 1 then raise exception 'pułapka: wzorzec występuje % razy, oczekiwano 1', n; end if;
  execute replace(d, a, b);
end $mig$;
