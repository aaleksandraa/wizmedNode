-- Allow doctors to update their own profile in the doktori table
-- This fixes the issue where profile edits (including schedule, breaks, holidays) were not saving

-- Create/replace policy for UPDATE on public.doktori
DROP POLICY IF EXISTS "Doctors can update their own profile" ON public.doktori;
CREATE POLICY "Doctors can update their own profile"
ON public.doktori
FOR UPDATE
TO authenticated
USING (
  email IS NOT NULL 
  AND email = (SELECT u.email::text FROM auth.users u WHERE u.id = auth.uid())
)
WITH CHECK (
  email IS NOT NULL 
  AND email = (SELECT u.email::text FROM auth.users u WHERE u.id = auth.uid())
);
