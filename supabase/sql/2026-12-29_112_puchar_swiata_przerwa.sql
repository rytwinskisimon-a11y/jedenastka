-- Puchar Świata w czterodniowej przerwie po sezonie 2 (25-28 stycznia): bez ligi, więc mecze wieczorem. Sezon 3 od 29 stycznia.
-- Poniedziałek i wtorek: kolejki 1 i 2, osiem meczów co pół godziny od 18:00. Środa: kolejka 3 (oba mecze grupy naraz) i ćwierćfinały. Czwartek: półfinały i finał.
with g as (select id, rnd, grp, row_number() over (partition by rnd, grp order by id) as k from public.nt_matches where st = 'g'),
o as (select id, rnd, grp, row_number() over (partition by rnd order by k, grp) - 1 as n from g)
update public.nt_matches m set kickoff = ((date '2027-01-25' + (o.rnd - 1)) + time '18:00' + (case when o.rnd < 3 then o.n else ascii(o.grp) - 65 end) * interval '30 minutes') at time zone 'Europe/Warsaw'
from o where o.id = m.id;
update public.nt_matches set kickoff = (case when id <= 28 then timestamp '2027-01-27 20:30' + (id - 25) * interval '30 minutes' when id = 29 then timestamp '2027-01-28 19:00' when id = 30 then timestamp '2027-01-28 19:30' else timestamp '2027-01-28 21:00' end) at time zone 'Europe/Warsaw' where st = 'k';
with o as (select id, row_number() over (order by kickoff, grp, id) as n from public.nt_matches)
update public.nt_matches m set city = case when m.id = 31 then 'Warszawa' else (array['Warszawa', 'Kraków', 'Gdańsk', 'Poznań', 'Wrocław', 'Chorzów', 'Łódź', 'Lublin'])[1 + (o.n - 1) % 8] end from o where o.id = m.id;
