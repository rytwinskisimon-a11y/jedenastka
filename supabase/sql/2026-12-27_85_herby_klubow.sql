-- Herby wgrane przez graczy dla całej gry: lista [klub, nazwa, skrót] i same obrazy tylko tam, gdzie przeglądarka ma starszy skrót.
create or replace function public.club_crests(p_have jsonb) returns jsonb language plpgsql security definer set search_path to '' as $f$
declare r jsonb;
begin
  if not public.rpc_ok('cr', 60) then return null; end if;
  with c as (select k.id, k.name, k.crest, left(md5(k.crest), 10) as h from public.clubs k where k.owner is not null and k.crest is not null and length(k.crest) <= 120000)
  select jsonb_build_object('l', coalesce((select jsonb_agg(jsonb_build_array(c.id, c.name, c.h) order by c.id) from c), '[]'::jsonb),
    'd', coalesce((select jsonb_object_agg(z.id::text, z.crest) from (select c.id, c.crest from c where jsonb_typeof(p_have) is distinct from 'object' or (p_have->>c.id::text) is distinct from c.h order by c.id limit 40) z), '{}'::jsonb)) into r;
  return r;
end $f$;
revoke all on function public.club_crests(jsonb) from public, anon;
grant execute on function public.club_crests(jsonb) to authenticated;
