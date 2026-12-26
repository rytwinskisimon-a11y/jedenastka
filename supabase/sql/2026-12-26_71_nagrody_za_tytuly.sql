-- Wyższe nagrody za tytuły i miejsca na koniec sezonu. Te same liczby są w PRZ w core.js (tam piąta liczba to klasa pewnej karty, daje ją gra).
create or replace function public.prize(p_comp text, p_stage text) returns integer[]
language sql immutable set search_path to '' as $f$
  select array(select jsonb_array_elements_text(coalesce('{"l":{"p1":[1500,4000,100,20],"p2":[900,2400,65,12],"p3":[600,1600,45,8],"p4":[400,1200,30,5],"p5":[240,700,16,4],"p9":[120,400,7,2],"p13":[50,200,0,0]},"k":{"r1":[60,60,3,0],"r2":[80,100,5,0],"r3":[110,150,8,0],"r4":[900,2000,60,14],"f":[350,700,25,6],"x":[10,0,0,0]},"e":{"in":[50,150,5,1],"w":[50,40,3,0],"d":[20,15,1,0],"x":[8,0,0,0],"r1":[90,100,6,0],"r2":[130,170,10,0],"r3":[180,280,14,0],"r4":[1400,2500,80,16],"f":[600,1100,40,8]},"m":{"in":[100,400,10,2],"w":[80,100,4,0],"d":[32,40,2,0],"x":[12,0,0,0],"r1":[150,250,9,0],"r2":[220,450,14,0],"r3":[300,700,20,0],"r4":[3000,6000,140,25],"f":[1300,2800,70,12]},"s":{"p1":[150,0,8,2],"p2":[100,0,5,1],"p3":[60,0,3,1]}}'::jsonb->p_comp->p_stage, '[0,0,0,0]'::jsonb))::int)
$f$;
-- Finał pucharu przekazuje grze numer sezonu, żeby tytuł przy nazwie gasł we właściwym dniu
do $m$ declare d text := pg_get_functiondef('public.match_reward'::regproc); begin
  if position('''s'', (select lm.season' in d) = 0 then
    if position('''ok'', exists(' in d) = 0 then raise exception 'match_reward: brak miejsca na sezon'; end if;
    execute replace(d, '''ok'', exists(', '''s'', (select lm.season from public.league_meta lm), ''ok'', exists(');
  end if;
end $m$;
