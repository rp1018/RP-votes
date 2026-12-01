-- RP Project Vote — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor before deploying.

create extension if not exists pgcrypto;

-- 1. Voting settings (single-row config)
create table if not exists public.voting_settings (
  id integer primary key default 1 check (id = 1),
  is_open boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.voting_settings (id, is_open)
values (1, true)
on conflict (id) do nothing;

-- 2. Votes table (private to server-side service_role only)
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  voter_name text not null check (char_length(trim(voter_name)) between 2 and 80),
  normalized_name text not null,
  choice text not null check (choice in ('studioflow', 'freelance_video')),
  voter_token_hash text not null unique,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_votes_created_at on public.votes (created_at desc);
create index if not exists idx_votes_choice on public.votes (choice);
create index if not exists idx_votes_norm_name_ip on public.votes (normalized_name, ip_hash);

-- 3. Row Level Security (RLS)
-- Strictly lock down `votes` so ordinary visitors cannot query names or timestamps.
alter table public.votes enable row level security;
alter table public.voting_settings enable row level security;

-- Drop any permissive policies if re-running
drop policy if exists "Public can read voting status" on public.voting_settings;
create policy "Public can read voting status"
  on public.voting_settings
  for select
  to anon, authenticated
  using (true);

-- Note: No SELECT/INSERT/UPDATE/DELETE policies on `votes` for `anon` or `authenticated`.
-- All reads and writes to `votes` go through Netlify Functions using `SUPABASE_SERVICE_ROLE_KEY`.

-- 4. Aggregate summary function (safe for public results)
create or replace function public.get_vote_summary()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'total_votes', (select count(*) from public.votes),
    'studioflow_votes', (select count(*) from public.votes where choice = 'studioflow'),
    'freelance_video_votes', (select count(*) from public.votes where choice = 'freelance_video'),
    'is_open', coalesce((select is_open from public.voting_settings where id = 1), true)
  );
$$;

grant execute on function public.get_vote_summary() to anon, authenticated, service_role;
