-- Dywizje w pojedynkach na karty: karta gracza dla rywali niesie też punkty dywizji (state.kdv); numer dywizji liczy serwer gry (kpub)
do $m$ declare d text; a text := '''deck'', q.deck))'; b text := 'p.state->''deck'' as deck from'; begin
  d := pg_get_functiondef('public.card_duel_info(uuid,text)'::regprocedure);
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 or (length(d) - length(replace(d, b, ''))) / length(b) <> 1 then raise exception 'inny kod card_duel_info'; end if;
  d := replace(d, a, '''deck'', q.deck, ''kdv'', q.kdv))'); d := replace(d, b, 'p.state->''deck'' as deck, p.state->''kdv'' as kdv from');
  execute d;
end $m$;
