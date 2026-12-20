create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  alias text check (char_length(alias) <= 18),
  grade smallint not null check (grade between 4 and 8),
  created_at timestamptz not null default now(),
  unique (owner_id)
);
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  source_group text not null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages(id) on delete cascade,
  region jsonb not null,
  shared_refs text[] not null default '{}',
  subject text,
  topic text,
  created_at timestamptz not null default now()
);
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  response text,
  assistance text check (assistance in ('independent','assisted','unknown')),
  created_at timestamptz not null default now()
);
create table public.analyses (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  version text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  unique (attempt_id, version)
);
create table public.observations (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  skill text not null,
  evidence jsonb not null,
  status text not null,
  created_at timestamptz not null default now()
);
create table public.checks (
  id uuid primary key default gen_random_uuid(),
  observation_id uuid not null references public.observations(id) on delete cascade,
  outcome text not null check (outcome in ('correct','incorrect','pending')),
  assistance text not null check (assistance in ('independent','assisted','unknown')),
  created_at timestamptz not null default now()
);

create index on public.pages(profile_id);
create index on public.questions(page_id);
create index on public.attempts(question_id);
create index on public.observations(attempt_id);
create index on public.checks(observation_id);

-- Parent visibility is enforced by the parent's own RLS policy.
do $$
declare
  entry record;
begin
  for entry in select * from (values
    ('profiles', '(select auth.uid()) = owner_id', true),
    ('pages', 'exists (select 1 from public.profiles p where p.id = profile_id)', true),
    ('questions', 'exists (select 1 from public.pages p where p.id = page_id)', false),
    ('attempts', 'exists (select 1 from public.questions q where q.id = question_id)', true),
    ('analyses', 'exists (select 1 from public.attempts a where a.id = attempt_id)', false),
    ('observations', 'exists (select 1 from public.attempts a where a.id = attempt_id)', false),
    ('checks', 'exists (select 1 from public.observations o where o.id = observation_id)', true)
  ) as policies(table_name, predicate, writable)
  loop
    execute format('alter table public.%I enable row level security', entry.table_name);
    execute format('revoke all on public.%I from anon, authenticated', entry.table_name);
    execute format('grant select on public.%I to authenticated', entry.table_name);
    if entry.writable then
      execute format('grant insert, update, delete on public.%I to authenticated', entry.table_name);
      execute format('create policy owner_access on public.%I for all to authenticated using (%s) with check (%s)',
        entry.table_name, entry.predicate, entry.predicate);
    else
      execute format('create policy owner_read on public.%I for select to authenticated using (%s)',
        entry.table_name, entry.predicate);
    end if;
  end loop;
end
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('askora-pages','askora-pages', false, 10485760, array['image/jpeg','image/png','image/webp']);

create policy askora_page_owner on storage.objects
  for all to authenticated
  using (bucket_id = 'askora-pages' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'askora-pages' and (storage.foldername(name))[1] = (select auth.uid())::text);
