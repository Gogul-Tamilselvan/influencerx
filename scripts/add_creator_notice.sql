-- Add notice column to users table
-- Run this in Supabase SQL Editor
alter table public.users
  add column if not exists notice text default null,
  add column if not exists notice_title text default null;
