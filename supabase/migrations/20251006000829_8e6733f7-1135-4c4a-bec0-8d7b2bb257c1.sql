-- Fix RLS policies to allow users to see their own profile and doctors to access their data

-- Drop the restrictive policy that was causing issues
DROP POLICY IF EXISTS "Doctors can view patient profiles for their appointments" ON public.profiles;

-- Allow users to view their own profile (this was working before)
-- Just making sure it exists and is correct
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Allow doctors to view profiles of their patients (those with appointments)
CREATE POLICY "Doctors can view their patients profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  -- Either it's the user's own profile OR
  auth.uid() = user_id
  OR
  -- User is a doctor and viewing a patient who has appointments with them
  (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid() AND p.role = 'doctor'
    )
    AND
    EXISTS (
      SELECT 1 
      FROM public.termini t
      JOIN public.doktori d ON d.id = t.doktor_id
      WHERE t.user_id = profiles.user_id
      AND d.email = public.current_user_email()
    )
  )
);