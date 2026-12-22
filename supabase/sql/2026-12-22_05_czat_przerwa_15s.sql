-- Czat: przerwa między wiadomościami jednego gracza skrócona z 60 do 15 sekund.
do $do$
declare src text; n int;
begin
  select pg_get_functiondef(p.oid) into src from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace where ns.nspname = 'public' and p.proname = 'player_api_chat';
  n := (length(src) - length(replace(src, 'interval ''60 seconds''', ''))) / length('interval ''60 seconds''');
  if n = 0 and position('interval ''15 seconds''' in src) > 0 then return; end if;
  if n <> 2 then raise exception 'przerwa 60 s występuje % razy, oczekiwano 2', n; end if;
  if position('jest minuta przerwy' in src) = 0 then raise exception 'brak komunikatu o minucie przerwy'; end if;
  src := replace(src, 'interval ''60 seconds''', 'interval ''15 seconds''');
  src := replace(src, 'jest minuta przerwy', 'jest 15 sekund przerwy');
  execute src;
end $do$;
