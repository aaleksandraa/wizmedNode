-- Fix search_path for functions to improve security
CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT public.has_role(_user_id, 'admin')
$function$;

CREATE OR REPLACE FUNCTION public.update_doctor_rating()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.doktori 
  SET ocjena = (
    SELECT ROUND(AVG(ocjena::numeric), 1)
    FROM public.ocjene 
    WHERE doktor_id = COALESCE(NEW.doktor_id, OLD.doktor_id)
  ),
  broj_ocjena = (
    SELECT COUNT(*)
    FROM public.ocjene 
    WHERE doktor_id = COALESCE(NEW.doktor_id, OLD.doktor_id)
  )
  WHERE id = COALESCE(NEW.doktor_id, OLD.doktor_id);
  RETURN COALESCE(NEW, OLD);
END;
$function$;