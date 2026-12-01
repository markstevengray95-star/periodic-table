-- Run against disposable PostgreSQL only; production records are never used.
begin;
set local role service_role;
do $$
declare c text:='TEST2345'; h text:=repeat('a',64); p text:=repeat('b',64); r jsonb;
begin
 r:=public.element_live_action(jsonb_build_object('action','create','code',c,'token_hash',h,'questions',jsonb_build_array(jsonb_build_object('prompt','Atomic number?','options',jsonb_build_array('Neutrons','Protons','Electrons'),'correct',1,'feedback','Proton number'))));
 if r->>'role'<>'host' or r->>'phase'<>'lobby' then raise exception 'create failed: %',r;end if;
 r:=public.element_live_action(jsonb_build_object('action','join','code',c,'token_hash',p));
 if r->>'role'<>'player' or r->>'name'<>'Player 1' then raise exception 'join failed';end if;
 r:=public.element_live_action(jsonb_build_object('action','start','code',c,'token_hash',p));
 if r->>'error' is distinct from 'Teacher controls only.' then raise exception 'player was authorised to start';end if;
 r:=public.element_live_action(jsonb_build_object('action','start','code',c,'token_hash',h));
 if r->>'phase'<>'question' or (r->'question')?'correct' then raise exception 'answer leaked';end if;
 r:=public.element_live_action(jsonb_build_object('action','answer','code',c,'token_hash',p,'round',0,'choice',1));
 if (r->>'ownAnswer')::int<>1 or (r->>'answered')::int<>1 then raise exception 'answer not recorded';end if;
 r:=public.element_live_action(jsonb_build_object('action','answer','code',c,'token_hash',p,'round',0,'choice',0));
 if (r->>'ownAnswer')::int<>1 or (r->>'answered')::int<>1 then raise exception 'duplicate changed answer';end if;
 r:=public.element_live_action(jsonb_build_object('action','reveal','code',c,'token_hash',h));
 if (r->'question'->>'correct')::int<>1 or (r->'players'->0->>'score')::int<>100 then raise exception 'scoring failed: %',r;end if;
 r:=public.element_live_action(jsonb_build_object('action','next','code',c,'token_hash',h));
 if r->>'phase'<>'finished' then raise exception 'finish failed';end if;
 update element_live.rooms set expires_at=now()-interval '1 minute' where code=c;
 r:=public.element_live_action(jsonb_build_object('action','state','code',c,'token_hash',p));
 if r->>'error' is distinct from 'Room not found or expired.' then raise exception 'expiry failed';end if;
 raise notice 'PASS room lifecycle, host authorisation, answer secrecy, duplicate scoring and expiry';
end;$$;
reset role;
do $$ begin
 if has_function_privilege('anon','public.element_live_action(jsonb)','EXECUTE') or has_function_privilege('authenticated','public.element_live_action(jsonb)','EXECUTE') or has_schema_privilege('anon','element_live','USAGE') then raise exception 'Public role can access private room data';end if;
 raise notice 'PASS public role access restrictions';
end;$$;
rollback;
