-- Lista meczów na żywo podaje siłę obu drużyn (średnia ataku, pomocy i obrony zapisana w meczu), z niej gra rysuje gwiazdki nad herbem.
create or replace function public.match_str(p_sim jsonb) returns jsonb language sql immutable set search_path to '' as $f$
  select case when jsonb_typeof(p_sim->'ln'->0) = 'array' and jsonb_typeof(p_sim->'ln'->1) = 'array' then
    jsonb_build_array((select round(avg(x::numeric)) from jsonb_array_elements_text(p_sim->'ln'->0) x), (select round(avg(x::numeric)) from jsonb_array_elements_text(p_sim->'ln'->1) x)) end
$f$;
revoke all on function public.match_str(jsonb) from public, anon, authenticated;
grant execute on function public.match_str(jsonb) to service_role;
do $m$ declare d text; v text; a text;
begin
  select pg_get_functiondef('public.player_api_solo_in(uuid,text,jsonb,boolean)'::regprocedure) into d;
  foreach v in array array['lm', 'km', 'sm'] loop
    a := '''sc'', public.match_score(' || v || '.sim, ' || v || '.kickoff)';
    if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'live %', v; end if;
    d := replace(d, a, a || ', ''st'', public.match_str(' || v || '.sim)');
  end loop;
  execute d;
end $m$;
