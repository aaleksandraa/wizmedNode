-- Allow doctors to view patient profiles for their appointments
CREATE POLICY "Doctors can view patient profiles for their appointments"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  -- Doctor can see profiles of patients who have appointments with them
  EXISTS (
    SELECT 1 
    FROM public.termini t
    JOIN public.doktori d ON d.id = t.doktor_id
    WHERE t.user_id = profiles.user_id
    AND d.email = public.current_user_email()
  )
);

-- Allow doctors to insert appointments for patients
-- This creates a new policy allowing doctors to create appointments on behalf of patients
CREATE POLICY "Doctors can create appointments for patients"
ON public.termini
FOR INSERT
TO authenticated
WITH CHECK (
  -- User must be a doctor
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.user_id = auth.uid() AND p.role = 'doctor'
  )
  AND
  -- The doktor_id must belong to the current doctor
  doktor_id IN (
    SELECT d.id FROM public.doktori d
    WHERE d.email = public.current_user_email()
  )
);

-- Allow doctors to update appointments (for status changes)
CREATE POLICY "Doctors can update their appointments"
ON public.termini
FOR UPDATE
TO authenticated
USING (
  -- User must be a doctor
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.user_id = auth.uid() AND p.role = 'doctor'
  )
  AND
  -- The doktor_id must belong to the current doctor
  doktor_id IN (
    SELECT d.id FROM public.doktori d
    WHERE d.email = public.current_user_email()
  )
);