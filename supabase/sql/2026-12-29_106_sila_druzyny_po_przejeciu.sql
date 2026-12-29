-- Gracz, który odziedziczył klub, nie ma siły drużyny (pub.cs) do pierwszego logowania. Baza liczyła wtedy zawodników komputera na 1 zamiast co najmniej 220.
-- Przy dziedziczeniu wpisujemy siłę startową: (4 × potencjał + 10 × najwyższe z 220 i 30% potencjału) / 14, tak jak w core.js (strength).
do $m$ declare q text; a text; b text;
begin
  update public.players p set pub = jsonb_set(p.pub, '{cs}', to_jsonb(round((4 * z.pot + 10 * greatest(220, 0.30 * z.pot)) / 14, 1)))
    from (select p2.user_id, coalesce(case when jsonb_typeof(p2.pub->'pot') = 'number' then (p2.pub->>'pot')::numeric end, 0) as pot from public.players p2) z, public.clubs c
   where z.user_id = p.user_id and c.owner = p.user_id and jsonb_typeof(p.pub) = 'object' and coalesce(jsonb_typeof(p.pub->'cs'), 'null') <> 'number';
  select pg_get_functiondef('public.league_sync()'::regprocedure) into q;
  a := 'update public.clubs set owner = r.heir, joined_at = now() where id = r.id;'; if position(a in q)=0 then raise exception 'brak miejsca'; end if;
  b := a || chr(10) || '      update public.players p set pub = jsonb_set(p.pub, ''{cs}'', to_jsonb(round((4 * z.pot + 10 * greatest(220, 0.30 * z.pot)) / 14, 1)))' || chr(10)
    || '        from (select coalesce(case when jsonb_typeof(p2.pub->''pot'') = ''number'' then (p2.pub->>''pot'')::numeric end, 0) as pot from public.players p2 where p2.user_id = r.heir) z' || chr(10)
    || '       where p.user_id = r.heir and jsonb_typeof(p.pub) = ''object'' and coalesce(jsonb_typeof(p.pub->''cs''), ''null'') <> ''number'';';
  execute replace(q, a, b);
end $m$;
