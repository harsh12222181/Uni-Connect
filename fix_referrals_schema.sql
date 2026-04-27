-- Fix the referrals table to match the Job Board concept

DROP TABLE IF EXISTS public.referrals;

CREATE TABLE public.referrals (
  id uuid default gen_random_uuid() primary key,
  posted_by uuid references public.users(id) on delete cascade not null,
  company text not null,
  role text not null,
  description text not null,
  apply_link text default '',
  deadline timestamptz default null,
  skills text[] default '{}',
  location text default 'Remote',
  type text default 'full-time',
  is_active boolean default true,
  applicants uuid[] default '{}',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all active referrals"
  ON public.referrals FOR SELECT
  USING (true);

CREATE POLICY "Users can insert referrals"
  ON public.referrals FOR INSERT
  WITH CHECK (auth.uid() = posted_by);

CREATE POLICY "Users can update own referrals"
  ON public.referrals FOR UPDATE
  USING (auth.uid() = posted_by);

CREATE POLICY "Users can delete own referrals"
  ON public.referrals FOR DELETE
  USING (auth.uid() = posted_by);
