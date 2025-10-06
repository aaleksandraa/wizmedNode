-- Drop the problematic recursive policy
DROP POLICY IF EXISTS "Doctors can view their patients profiles" ON public.profiles;

-- Simple approach: Users can only view their own profile
-- Doctors don't need to query profiles directly - they'll get patient info through other means
-- The profiles table only needs basic access for the owner