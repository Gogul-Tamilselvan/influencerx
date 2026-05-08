-- Add creator_budget column to campaigns table
-- Run this in Supabase SQL Editor → New Query

ALTER TABLE public.campaigns 
  ADD COLUMN IF NOT EXISTS creator_budget numeric(12, 2) default null;

-- Optional: set existing campaigns' creator_budget to same as brand budget
-- UPDATE public.campaigns SET creator_budget = budget WHERE creator_budget IS NULL;
