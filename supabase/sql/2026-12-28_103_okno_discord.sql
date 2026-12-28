-- Jednorazowe okno „Mamy Discorda”: klucz dc w player_seen i seen_first
alter table public.player_seen drop constraint player_seen_k_check;
alter table public.player_seen add constraint player_seen_k_check check (k in ('kd', 'jutro', 'dc'));
do $m$
declare d text := pg_get_functiondef('public.seen_first(text)'::regprocedure); a text := 'p_k not in (''kd'', ''jutro'')';
begin
  if (length(d) - length(replace(d, a, ''))) <> length(a) then raise exception 'brak miejsca do zmiany'; end if;
  execute replace(d, a, 'p_k not in (''kd'', ''jutro'', ''dc'')');
end $m$;
