do $patch$
declare d text; n text;
begin
  d := pg_get_functiondef('public.player_api(uuid,text,jsonb,boolean)'::regprocedure);
  n := replace(d, 'if played >= 1 then return', 'if played >= 1 and not exists(select 1 from public.admins ad where ad.user_id = p_uid) then return');
  if n = d then raise exception 'player_api: brak limitu sparingów'; end if; d := n;
  n := replace(d, '''left'', greatest(0, 1 - played),', '''left'', case when exists(select 1 from public.admins ad where ad.user_id = p_uid) then 1 else greatest(0, 1 - played) end,');
  if n = d then raise exception 'player_api: brak licznika sparingów'; end if;
  execute n;
end $patch$;
