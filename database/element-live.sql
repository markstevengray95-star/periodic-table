-- ELEMENT live-room bootstrap. Run only in the explicitly selected project.
-- Server-only RPC; no anonymous/authenticated table or function access.
begin;
create schema if not exists element_live;
revoke all on schema element_live from public, anon, authenticated;
grant usage on schema element_live to service_role;
create table if not exists element_live.rooms (
 code text primary key check(code ~ '^[A-Z2-9]{8}$'),
 host_hash text not null, questions jsonb not null,
 phase text not null default 'lobby' check(phase in ('lobby','question','reveal','finished')),
 round integer not null default -1, created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '2 hours'),
 locked boolean not null default false
);
create table if not exists element_live.players (
 room_code text not null references element_live.rooms(code) on delete cascade,
 token_hash text not null, number integer not null, score integer not null default 0,
 primary key(room_code,token_hash), unique(room_code,number)
);
create table if not exists element_live.answers (
 room_code text not null, token_hash text not null, round integer not null,
 choice integer not null, correct boolean not null,
 primary key(room_code,token_hash,round),
 foreign key(room_code,token_hash) references element_live.players(room_code,token_hash) on delete cascade
);
alter table element_live.rooms enable row level security;
alter table element_live.players enable row level security;
alter table element_live.answers enable row level security;
revoke all on all tables in schema element_live from public, anon, authenticated;
grant select,insert,update,delete on all tables in schema element_live to service_role;
create or replace function public.element_live_action(p jsonb) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
 a text:=p->>'action'; c text:=p->>'code'; t text:=p->>'token_hash';
 r element_live.rooms%rowtype; pl element_live.players%rowtype;
 host boolean:=false; q jsonb; choice integer; correct boolean;
 players jsonb; answered integer; total integer; own_answer integer; response jsonb;
begin
 if a='create' then
  perform pg_catalog.pg_advisory_xact_lock(7182024);
  delete from element_live.rooms where expires_at<=now();
  if (select count(*) from element_live.rooms)>=20 then return jsonb_build_object('error','Active room limit reached.'); end if;
  if c is null or c !~ '^[A-Z2-9]{8}$' or t is null or length(t)<>64
   or jsonb_typeof(p->'questions') is distinct from 'array' or jsonb_array_length(p->'questions') not between 1 and 15 then return jsonb_build_object('error','Invalid room request.'); end if;
  insert into element_live.rooms(code,host_hash,questions) values(c,t,p->'questions') on conflict do nothing;
  if not found then return jsonb_build_object('error','Room code collision. Please retry.'); end if;
 end if;
 -- Serialise joins, transitions and scoring for the same room.
 select * into r from element_live.rooms where code=c and expires_at>now() for update;
 if not found then return jsonb_build_object('error','Room not found or expired.'); end if;
 host:=t is not null and t=r.host_hash;
 if a='join' then
  if r.phase<>'lobby' or r.locked then return jsonb_build_object('error','This room is not accepting new players.'); end if;
  if t is null or length(t)<>64 then return jsonb_build_object('error','Invalid session.'); end if;
  if not exists(select 1 from element_live.players where room_code=c and token_hash=t) then
   select count(*) into total from element_live.players where room_code=c;
   if total>=40 then return jsonb_build_object('error','Room is full (40 players).'); end if;
   insert into element_live.players(room_code,token_hash,number) values(c,t,total+1);
  end if;
 end if;
 if not host then
  select * into pl from element_live.players where room_code=c and token_hash=t;
  if not found then return jsonb_build_object('error','Invalid room session.'); end if;
 end if;
 if a in ('lock','start','reveal','next','end','delete') and not host then return jsonb_build_object('error','Teacher controls only.'); end if;
 if a='delete' then delete from element_live.rooms where code=c;return jsonb_build_object('deleted',true); end if;
 if a='lock' and r.phase='lobby' then update element_live.rooms set locked=not locked where code=c;
 elsif a='start' and r.phase='lobby' then
  if not exists(select 1 from element_live.players where room_code=c) then return jsonb_build_object('error','At least one player must join.'); end if;
  update element_live.rooms set phase='question',round=0,locked=true where code=c;
 elsif a='reveal' and r.phase='question' then update element_live.rooms set phase='reveal' where code=c;
 elsif a='next' and r.phase='reveal' then
  update element_live.rooms set phase=case when round+1>=jsonb_array_length(questions) then 'finished' else 'question' end,
   round=case when round+1>=jsonb_array_length(questions) then round else round+1 end where code=c;
 elsif a='end' then update element_live.rooms set phase='finished',locked=true where code=c;
 elsif a='answer' then
  if host or r.phase<>'question' or (p->>'round')::integer is distinct from r.round then return jsonb_build_object('error','This question is not open.'); end if;
  q:=r.questions->r.round; choice:=(p->>'choice')::integer;
  if choice is null or choice<0 or choice>=jsonb_array_length(q->'options') then return jsonb_build_object('error','Invalid answer.'); end if;
  correct:=choice=(q->>'correct')::integer;
  insert into element_live.answers(room_code,token_hash,round,choice,correct) values(c,t,r.round,choice,correct) on conflict do nothing;
  if found and correct then update element_live.players set score=score+100 where room_code=c and token_hash=t; end if;
 elsif a not in ('create','join','state') then return jsonb_build_object('error','Action unavailable at this stage.'); end if;
 select * into r from element_live.rooms where code=c;
 select count(*) into total from element_live.players where room_code=c;
 select count(*) into answered from element_live.answers where room_code=c and round=r.round;
 select coalesce(jsonb_agg(jsonb_build_object('name','Player '||number,'score',case when r.phase in ('reveal','finished') then score else null end) order by case when r.phase in ('reveal','finished') then score else 0 end desc,number),'[]'::jsonb) into players from element_live.players where room_code=c;
 if not host then select ar.choice into own_answer from element_live.answers ar where ar.room_code=c and ar.token_hash=t and ar.round=r.round; end if;
 q:=case when r.round>=0 then r.questions->r.round else null end;
 if r.phase='question' then q:=q-'correct'-'feedback'; elsif r.phase not in ('reveal','finished') then q:=null; end if;
 response:=jsonb_build_object('code',c,'role',case when host then 'host' else 'player' end,'name',case when host then 'Teacher' else 'Player '||pl.number end,'phase',r.phase,'round',r.round,'totalRounds',jsonb_array_length(r.questions),'question',q,'players',players,'answered',answered,'playerCount',total,'ownAnswer',own_answer,'locked',r.locked,'expiresAt',r.expires_at);
 return response;
end; $$;
revoke all on function public.element_live_action(jsonb) from public, anon, authenticated;
grant execute on function public.element_live_action(jsonb) to service_role;
commit;
