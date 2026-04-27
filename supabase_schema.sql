-- ============================================================
-- UniConnect — Supabase Database Schema
-- ============================================================
-- Run this in your Supabase Dashboard > SQL Editor
-- (Project > SQL Editor > + New query > Paste > Run)
-- ============================================================

-- 1) Create Users Table
create table if not exists public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  email text not null unique,
  role text default 'student',
  bio text default '',
  year text default '',
  branch text default '',
  skills text[] default '{}',
  cv_path text,
  cv_raw_text text,
  avatar text default '',
  social_links jsonb default '{"linkedin": "", "github": "", "instagram": "", "twitter": ""}'::jsonb,
  is_profile_complete boolean default false,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 2) Create Connections Table
create table if not exists public.connections (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  connected_user_id uuid references public.users(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  unique(user_id, connected_user_id)
);

-- 3) Create Referrals Table
create table if not exists public.referrals (
  id uuid default gen_random_uuid() primary key,
  referrer_id uuid references public.users(id) on delete cascade not null,
  referred_id uuid references public.users(id) on delete cascade not null,
  company text not null,
  status text default 'pending',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- 4) Set up Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.connections enable row level security;
alter table public.referrals enable row level security;

-- Policies for Users
create policy "Users can view all users"
  on public.users for select
  using (true);

create policy "Users can insert own profile"
  on public.users for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

create policy "Users can delete own profile"
  on public.users for delete
  using (auth.uid() = id);

-- Policies for Connections
create policy "Users can view own connections"
  on public.connections for select
  using (auth.uid() = user_id or auth.uid() = connected_user_id);

create policy "Users can create connections"
  on public.connections for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own connections"
  on public.connections for delete
  using (auth.uid() = user_id);

-- Policies for Referrals
create policy "Users can view related referrals"
  on public.referrals for select
  using (auth.uid() = referrer_id or auth.uid() = referred_id);

create policy "Users can insert referrals"
  on public.referrals for insert
  with check (auth.uid() = referrer_id or auth.uid() = referred_id);

create policy "Users can update related referrals"
  on public.referrals for update
  using (auth.uid() = referrer_id or auth.uid() = referred_id);

-- 5) Trigger to create user profile on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, name, email, role)
  values (
    new.id, 
    new.raw_user_meta_data->>'name', 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'role', 'student')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Done!
