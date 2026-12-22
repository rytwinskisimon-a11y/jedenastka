-- Górny limit pensji, którą właściciel może zaproponować zawodnikowi: 2 € dziennie za każdy punkt um zawodnika (najmniej 10 €).
-- Taki sam limit ma już pensja właściciela. Bez niego budżet klubu dało się przelać na dowolne konto jako „pensję”.
do $do$
declare src text; a text; b text; n int;
begin
  select pg_get_functiondef(p.oid) into src from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace where ns.nspname = 'public' and p.proname = 'player_api_ko';
  if position('Najwyższa pensja dla tego zawodnika' in src) > 0 then return; end if;
  a := 'select cm.user_id, cm.signed, p.name into m from public.club_members cm join public.players p on p.user_id = cm.user_id';
  b := 'select cm.user_id, cm.signed, p.name, greatest(10, round(2 * greatest(0, coalesce(case when jsonb_typeof(p.pub->''um'') = ''number'' then (p.pub->>''um'')::numeric end, 0)))) as cap into m from public.club_members cm join public.players p on p.user_id = cm.user_id';
  n := (length(src) - length(replace(src, a, ''))) / length(a);
  if n <> 1 then raise exception 'wzorzec 1 występuje % razy', n; end if;
  src := replace(src, a, b);
  a := 'if m.signed then';
  n := (length(src) - length(replace(src, a, ''))) / length(a);
  if n < 1 then raise exception 'brak wzorca 2'; end if;
  b := 'if v_amt > m.cap then return jsonb_build_object(''ok'', false, ''err'', format(''Najwyższa pensja dla tego zawodnika to %s € dziennie (2 € za każdy punkt jego um).'', m.cap)); end if; if m.signed then';
  src := overlay(src placing b from position(a in src) for length(a));
  execute src;
end $do$;
