-- Zgranie na start to 40 (było 20). Gdy wizytówka właściciela nie ma jeszcze zgrania, silnik przyjmuje 40
-- (w club_team: coalesce(..., 20) zmienione na coalesce(..., 40)).
-- Właściciele sprzed zmiany dostają brakujące 20 w zasadach gry przy najbliższym wejściu; żeby najbliższa kolejka
-- policzyła się już z nową wartością także tym, którzy do tego czasu nie wejdą, wizytówka dostała +20 od razu:
update public.players p set pub = jsonb_set(p.pub, '{zg}', to_jsonb(least(100, (p.pub->>'zg')::numeric + 20)))
 where exists (select 1 from public.clubs c where c.owner = p.user_id) and jsonb_typeof(p.pub->'zg') = 'number' and (p.state->'club'->>'zgb') is null;
