-- Additive toolkit schema for the existing Track Supabase participant registry.
-- NOT APPLIED. Review and test in an isolated environment before activation.
-- No participant data or access grants are seeded. No existing tables are changed.
begin;
create table public.toolkit_content (
 module_id text not null,
 version text not null,
 framework_id text not null check (framework_id ~ '^F(0[1-9]|1[0-2])$'),
 rubric_version text not null,
 generic_content jsonb not null,
 primary key(module_id,version),
 unique(module_id,version,framework_id,rubric_version)
);
create table public.toolkit_access (
 participant_id uuid not null references public.participants(id),
 user_id uuid not null references auth.users(id),
 can_record boolean not null default false,
 primary key(participant_id,user_id)
);
create table public.toolkit_assignments (
 id uuid primary key default gen_random_uuid(),
 participant_id uuid not null references public.participants(id),
 framework_id text not null,
 module_id text not null,
 content_version text not null,
 rubric_version text not null,
 created_by uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now(),
 unique(id,participant_id),
 unique(participant_id,module_id,content_version),
 foreign key(module_id,content_version,framework_id,rubric_version)
   references public.toolkit_content(module_id,version,framework_id,rubric_version)
);
create table public.toolkit_attempts (
 id uuid primary key default gen_random_uuid(),
 participant_id uuid not null,
 assignment_id uuid not null,
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=50000),
 created_by uuid not null default auth.uid() references auth.users(id),
 created_at timestamptz not null default now(),
 foreign key(assignment_id,participant_id) references public.toolkit_assignments(id,participant_id)
);
create index toolkit_attempts_participant_time on public.toolkit_attempts(participant_id,created_at,id);
create index toolkit_assignments_participant on public.toolkit_assignments(participant_id);
alter table public.toolkit_content enable row level security;
alter table public.toolkit_access enable row level security;
alter table public.toolkit_assignments enable row level security;
alter table public.toolkit_attempts enable row level security;

-- An administrator must explicitly enable each toolkit clinician. Existing
-- participant membership alone never grants toolkit access. Every policy also
-- rechecks the current clinician membership, so revocation affects later calls.
create policy toolkit_own_access on public.toolkit_access for select to authenticated
 using (user_id=(select auth.uid()) and exists (
 select 1 from public.participant_access pa join public.participants p on p.id=pa.participant_id
 where pa.participant_id=toolkit_access.participant_id and pa.user_id=(select auth.uid())
 and pa.access_role='clinician' and pa.can_view and p.active));
create policy toolkit_content_read on public.toolkit_content for select to authenticated using(true);
create policy toolkit_assignment_read on public.toolkit_assignments for select to authenticated
 using(exists(select 1 from public.toolkit_access a where a.participant_id=toolkit_assignments.participant_id and a.user_id=(select auth.uid())));
create policy toolkit_assignment_insert on public.toolkit_assignments for insert to authenticated
 with check(created_by=(select auth.uid()) and exists(select 1 from public.toolkit_access a
 join public.participant_access pa on pa.participant_id=a.participant_id and pa.user_id=a.user_id
 where a.participant_id=toolkit_assignments.participant_id and a.user_id=(select auth.uid()) and a.can_record and pa.can_write));
create policy toolkit_attempt_read on public.toolkit_attempts for select to authenticated
 using(exists(select 1 from public.toolkit_access a where a.participant_id=toolkit_attempts.participant_id and a.user_id=(select auth.uid())));
create policy toolkit_attempt_insert on public.toolkit_attempts for insert to authenticated
 with check(created_by=(select auth.uid()) and exists(select 1 from public.toolkit_access a
 join public.participant_access pa on pa.participant_id=a.participant_id and pa.user_id=a.user_id
 where a.participant_id=toolkit_attempts.participant_id and a.user_id=(select auth.uid()) and a.can_record and pa.can_write));
revoke all on public.toolkit_content,public.toolkit_access,public.toolkit_assignments,public.toolkit_attempts from public,anon,authenticated;
grant select on public.toolkit_content,public.toolkit_access to authenticated;
grant select,insert on public.toolkit_assignments,public.toolkit_attempts to authenticated;

create function public.toolkit_validate_attempt() returns trigger
language plpgsql security invoker set search_path='' as $$
declare a public.toolkit_assignments; k text; count_value numeric; rating jsonb; p jsonb:=new.payload; pilot jsonb:=p->'pilot';
begin
 select * into a from public.toolkit_assignments where id=new.assignment_id and participant_id=new.participant_id;
 if not found then raise exception 'Assignment unavailable'; end if;
 if p->>'schemaVersion' is distinct from '2' or p->>'frameworkId' is distinct from a.framework_id
 or p->>'moduleId' is distinct from a.module_id or p->>'contentVersion' is distinct from a.content_version
 or p->>'rubricVersion' is distinct from a.rubric_version then raise exception 'Version mismatch'; end if;
 if coalesce(p->>'phase','') not in ('first','teaching','transfer') or coalesce(p->>'performance','') not in ('independent','supported','not-observed')
 or coalesce(p->>'mode','') not in ('organiser','teach-me','investigate') then raise exception 'Invalid conditions'; end if;
 if coalesce(p->>'entryType','response') not in ('response','wonder') then raise exception 'Invalid entry type'; end if;
 if p->>'entryType'='wonder' and (length(btrim(coalesce(p->'responses'->>'question','')))=0 or p->>'performance'<>'not-observed') then raise exception 'Question collection entry is not an outcome'; end if;
 if p->>'wonderId' is not null and not exists(select 1 from public.toolkit_attempts t where t.id=(p->>'wonderId')::uuid and t.participant_id=new.participant_id and t.payload->>'entryType'='wonder') then raise exception 'Invalid question link'; end if;
 if p->>'continuationOf' is not null and not exists(select 1 from public.toolkit_attempts t where t.id=(p->>'continuationOf')::uuid and t.participant_id=new.participant_id and t.assignment_id=new.assignment_id and t.payload->>'mode'='investigate' and coalesce(t.payload->>'entryType','response')='response') then raise exception 'Invalid continuation'; end if;
 if p ? 'measures' then
  if coalesce(p->'measures'->>'version','')<>'0.2.0' or coalesce(p->'measures'->>'target','') not in ('','question','shared','differentiation','reflection','flexibility','agency','strategy','generalisation') then raise exception 'Invalid measurement version or target'; end if;
  if p->'measures'->'accuracy' is distinct from 'null'::jsonb then
   if coalesce(p->'measures'->>'target','')='' or jsonb_typeof(p->'measures'->'accuracy'->'successful') is distinct from 'number' or jsonb_typeof(p->'measures'->'accuracy'->'applicable') is distinct from 'number' then raise exception 'Invalid accuracy'; end if;
   if (p->'measures'->'accuracy'->>'successful')::numeric<0 or (p->'measures'->'accuracy'->>'applicable')::numeric<1 or (p->'measures'->'accuracy'->>'applicable')::numeric>100 or (p->'measures'->'accuracy'->>'successful')::numeric>(p->'measures'->'accuracy'->>'applicable')::numeric then raise exception 'Invalid denominator'; end if;
   foreach k in array array['successful','applicable'] loop
    count_value:=(p->'measures'->'accuracy'->>k)::numeric;
    if count_value<>trunc(count_value) then raise exception 'Accuracy must count whole opportunities'; end if;
   end loop;
  end if;
 end if;
 if coalesce(p->>'sessionDate','') !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Session date required'; end if;
 perform (p->>'sessionDate')::date;
 if coalesce(jsonb_typeof(p->'responses'),'')<>'object' or p->'responses'='{}'::jsonb then raise exception 'Response required'; end if;
 if coalesce(jsonb_typeof(p->'support'),'')<>'object' or coalesce(p->'support'->>'visual','') not in ('none','independent','prompted','not-observed') then raise exception 'Visual support required'; end if;
 foreach k in array array['verbal','specific','modelling'] loop
  if coalesce(jsonb_typeof(p->'support'->k),'')<>'number' then raise exception 'Support count required'; end if;
  count_value:=(p->'support'->>k)::numeric;
  if count_value<0 or count_value>100 or count_value<>trunc(count_value) then raise exception 'Invalid support count'; end if;
  if p->>'performance'='independent' and count_value>0 then raise exception 'Prompted response is not independent'; end if;
 end loop;
 if p->>'performance'='independent' and p->'support'->>'visual'='prompted' then raise exception 'Prompted scaffold'; end if;
 if p->>'phase'='first' and (coalesce(p->>'modelViewed','')<>'false' or coalesce(p->>'backgroundRevealed','')<>'false'
 or p->>'stage' in ('Watch a model','Try together') or p->>'performance'='supported'
 or (p->'support'->>'verbal')::numeric+(p->'support'->>'specific')::numeric+(p->'support'->>'modelling')::numeric>0
 or p->'support'->>'visual'='prompted') then raise exception 'First response must precede teaching'; end if;
 if p ? 'pilot' then
  if jsonb_typeof(pilot) is distinct from 'object' or pilot->>'version' is distinct from '1'
   or coalesce(p->>'entryType','response')<>'response'
   or a.module_id not in ('F02.2','F04.3','F07','F01.3','F09.1','F09.2')
   or coalesce(pilot->>'series','') !~ '^[a-z][a-z0-9-]{0,31}$'
   or coalesce(pilot->>'item','') !~ '^[a-z][a-z0-9-]{0,31}$'
   or coalesce(pilot->>'exposure','') not in ('unseen','practised','unknown')
   or coalesce(pilot->>'result','') not in ('met','not-met','not-sampled')
   or p->>'phase' is distinct from case pilot->>'phase' when 'baseline' then 'first' when 'practice' then 'teaching'
     when 'transfer' then 'transfer' when 'maintenance' then 'transfer' end
  then raise exception 'Invalid pilot record'; end if;
  if pilot->>'result'<>'not-sampled' and pilot->>'phase' in ('baseline','transfer') and pilot->>'exposure'<>'unseen'
  then raise exception 'Pilot baseline and transfer require an unpracticed item'; end if;
  if (pilot->>'result'='not-sampled') is distinct from (p->>'performance'='not-observed')
   or (pilot->>'result'<>'not-sampled' and p->'support'->>'visual'='not-observed')
  then raise exception 'Pilot result and observed conditions disagree'; end if;
  if pilot->>'phase'<>'practice' and (p->>'performance'='supported'
   or coalesce(p->>'modelViewed','')<>'false' or coalesce(p->>'backgroundRevealed','')<>'false'
   or p->>'stage' in ('Watch a model','Try together') or p->'support'->>'visual'='prompted'
   or (p->'support'->>'verbal')::numeric+(p->'support'->>'specific')::numeric+(p->'support'->>'modelling')::numeric>0)
  then raise exception 'Pilot probes must precede teaching'; end if;
 end if;
 if p->>'firstResponseId' is not null then
  if p->>'phase'='first' then raise exception 'First response cannot link another first response'; end if;
  if not exists(select 1 from public.toolkit_attempts t where t.id=(p->>'firstResponseId')::uuid and t.assignment_id=a.id and t.participant_id=new.participant_id and t.payload->>'phase'='first') then raise exception 'Invalid first response link'; end if;
 end if;
 foreach k in array array['context','specificity','structure','listener'] loop
  rating:=p->'ratings'->k;
  if rating is null or (rating<>'null'::jsonb and rating not in ('0'::jsonb,'1'::jsonb,'2'::jsonb)) then raise exception 'Invalid rubric rating'; end if;
 end loop;
 new.created_at:=now();
 return new;
end $$;
revoke all on function public.toolkit_validate_attempt() from public,anon,authenticated;
create trigger toolkit_attempt_validate before insert on public.toolkit_attempts
for each row execute function public.toolkit_validate_attempt();
commit;

-- Apply generated content-seed.sql separately in the isolated test environment.
-- Provision toolkit_access only through an administrator; no self-service grants.
-- Append-only v1: corrections require a later reviewed amendment workflow.
-- Do not alter historical content versions or reuse an assignment for a new version.
