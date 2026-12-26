-- Ogłoszenia dla wszystkich, gdy ktoś zdobędzie kartę legendarną. Wyzwalacz działa tylko wtedy, gdy zmieniły się karty gracza, i nigdy nie blokuje zapisu gry.
-- Lista legend musi być taka jak CARD_LEG w core.js. Po dodaniu nowych legend trzeba ją tu uzupełnić.
create table public.feats (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  k text not null check (k in ('leg')),
  c text not null,
  at timestamptz not null default now()
);
create index feats_at_idx on public.feats (at desc);
create index feats_user_idx on public.feats (user_id);
alter table public.feats enable row level security;
revoke all on table public.feats from public, anon, authenticated;
grant select, insert, update, delete on table public.feats to service_role;

create function public.feat_cards() returns trigger
language plpgsql security definer set search_path to '' as $f$
declare x text;
begin
  foreach x in array array['k10', 'k25', 'k45', 'k50'] loop
    if coalesce((new.state->'cards'->>x)::numeric, 0) > coalesce((old.state->'cards'->>x)::numeric, 0)
       and not exists (select 1 from public.admins a where a.user_id = new.user_id) then
      insert into public.feats (user_id, k, c) values (new.user_id, 'leg', x);
    end if;
  end loop;
  return null;
exception when others then return null;
end $f$;
create trigger players_feat_cards after update of state on public.players for each row
  when ((old.state->'cards') is distinct from (new.state->'cards')) execute function public.feat_cards();

create function public.feats_new(p_after bigint) returns jsonb
language sql stable security definer set search_path to '' as $f$
  select case when auth.uid() is null then null else jsonb_build_object(
    'id', coalesce((select max(id) from public.feats), 0),
    'l', (select coalesce(jsonb_agg(jsonb_build_array(q.id, q.name, q.c, q.me) order by q.id), '[]'::jsonb) from (
      select f.id, p.name, f.c, (case when f.user_id = auth.uid() then 1 else 0 end) as me
        from public.feats f join public.players p on p.user_id = f.user_id
       where f.id > coalesce(p_after, 0) and f.at > now() - interval '10 minutes' order by f.id desc limit 3) q)) end
$f$;
revoke all on function public.feat_cards(), public.feats_new(bigint) from public, anon;
revoke all on function public.feat_cards() from authenticated;
grant execute on function public.feats_new(bigint) to authenticated;
