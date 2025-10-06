-- Allow user_id to be NULL for walk-in appointments
ALTER TABLE public.termini 
ALTER COLUMN user_id DROP NOT NULL;