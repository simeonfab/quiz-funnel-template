-- Quiz funnel template: Supabase setup.
-- Run once in the SQL editor of a fresh Supabase project.

create table public.quiz_responses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  answers jsonb,
  archetype text,
  scores jsonb,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer text
);

create table public.quiz_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  response_id uuid references public.quiz_responses (id),
  email text,
  consent boolean not null,
  archetype text
);

alter table public.quiz_responses enable row level security;
alter table public.quiz_leads enable row level security;

-- Insert-only for anon. No select, update or delete policies exist,
-- so RLS denies everything else.
create policy "anon can insert responses"
  on public.quiz_responses
  for insert
  to anon
  with check (true);

create policy "anon can insert leads"
  on public.quiz_leads
  for insert
  to anon
  with check (true);

-- Rarity stat: aggregate counts per archetype only, callable by anon.
-- Security definer so it can read past RLS; never exposes row data.
create or replace function public.archetype_counts()
returns table (archetype text, count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select archetype, count(*)::bigint
  from public.quiz_responses
  where archetype is not null
  group by archetype;
$$;

revoke all on function public.archetype_counts() from public;
grant execute on function public.archetype_counts() to anon;
