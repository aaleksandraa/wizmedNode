-- Fix user registration by creating the missing trigger
-- First, let's make sure the handle_new_user function exists and is correct
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, ime, prezime)
  VALUES (
    NEW.id, 
    NEW.raw_user_meta_data ->> 'ime',
    NEW.raw_user_meta_data ->> 'prezime'
  );
  RETURN NEW;
END;
$$;

-- Create the trigger to automatically create profile when user signs up
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Also ensure the profiles table has proper RLS policy for the trigger
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

-- Allow authenticated users to insert profiles (needed for the trigger)
CREATE POLICY "Users can insert their own profile"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Allow the system to insert profiles during user creation (for the trigger)
CREATE POLICY "System can insert profiles during signup"
ON public.profiles
FOR INSERT
WITH CHECK (true);