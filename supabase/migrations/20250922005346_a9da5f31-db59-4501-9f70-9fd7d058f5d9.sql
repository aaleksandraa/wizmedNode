-- Fix remaining functions to set search_path for security
CREATE OR REPLACE FUNCTION public.create_doctor_auth_account(doctor_email text, doctor_password text, doctor_ime text, doctor_prezime text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  new_user_id UUID;
BEGIN
  -- This function would need to be called from an edge function
  -- as we cannot directly create auth users from SQL
  RETURN 'Use admin panel to create doctor accounts';
END;
$function$;