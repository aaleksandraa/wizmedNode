-- Add role system for admin functionality
CREATE TYPE public.app_role AS ENUM ('admin', 'doctor', 'patient');

-- Add role column to profiles table
ALTER TABLE public.profiles ADD COLUMN role public.app_role DEFAULT 'patient';

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'admin')
$$;

-- Add admin policies for managing doctors
CREATE POLICY "Admins can manage doctors" 
ON public.doktori 
FOR ALL 
USING (public.is_admin(auth.uid()));

-- Add admin policies for viewing all appointments
CREATE POLICY "Admins can view all appointments" 
ON public.termini 
FOR SELECT 
USING (public.is_admin(auth.uid()));

-- Add admin policies for managing appointments
CREATE POLICY "Admins can manage all appointments" 
ON public.termini 
FOR ALL 
USING (public.is_admin(auth.uid()));

-- Add doctor policies for viewing their own appointments
CREATE POLICY "Doctors can view their appointments" 
ON public.termini 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.user_id = auth.uid() 
    AND p.role = 'doctor'
  ) 
  AND doktor_id IN (
    SELECT d.id FROM public.doktori d 
    JOIN public.profiles p ON p.user_id = auth.uid() 
    WHERE d.email = (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- Update existing policies to be more specific
DROP POLICY IF EXISTS "Users can view their own appointments" ON public.termini;
CREATE POLICY "Patients can view their own appointments" 
ON public.termini 
FOR SELECT 
USING (
  auth.uid() = user_id 
  AND EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.user_id = auth.uid() 
    AND p.role = 'patient'
  )
);

-- Create default admin user (first registered user becomes admin)
CREATE OR REPLACE FUNCTION public.check_first_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If this is the first user (no other profiles exist), make them admin
  IF NOT EXISTS (SELECT 1 FROM public.profiles LIMIT 1) THEN
    NEW.role = 'admin';
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger to check for first user
CREATE TRIGGER check_first_user_trigger
  BEFORE INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.check_first_user();