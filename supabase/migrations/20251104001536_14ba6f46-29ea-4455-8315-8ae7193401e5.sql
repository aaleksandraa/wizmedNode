-- Create a security definer function to fetch patient info for doctor's appointments
-- This avoids RLS recursion issues
CREATE OR REPLACE FUNCTION public.get_patient_info_for_doctor_appointments(doctor_email_param text)
RETURNS TABLE (
  user_id uuid,
  ime text,
  prezime text
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT p.user_id, p.ime, p.prezime
  FROM public.profiles p
  WHERE p.user_id IN (
    SELECT t.user_id 
    FROM public.termini t
    JOIN public.doktori d ON d.id = t.doktor_id
    WHERE d.email = doctor_email_param
    AND t.user_id IS NOT NULL
  )
$$;