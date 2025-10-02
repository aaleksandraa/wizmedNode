-- Fix RLS policies for usluge table to allow doctors to insert their own services
DROP POLICY IF EXISTS "Doctors can manage their services" ON public.usluge;

-- Create separate policies for INSERT and UPDATE/DELETE
CREATE POLICY "Doctors can insert their own services"
ON public.usluge
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.doktori d
    WHERE d.id = doktor_id 
    AND d.email = (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

CREATE POLICY "Doctors can update their own services"
ON public.usluge
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.doktori d
    WHERE d.id = usluge.doktor_id 
    AND d.email = (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

CREATE POLICY "Doctors can delete their own services"
ON public.usluge
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.doktori d
    WHERE d.id = usluge.doktor_id 
    AND d.email = (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);