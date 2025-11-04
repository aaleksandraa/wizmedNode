-- Allow guests (unauthenticated users) to create appointments with null user_id
CREATE POLICY "Guests can create appointments"
ON public.termini
FOR INSERT
TO anon
WITH CHECK (user_id IS NULL);

-- Also allow authenticated users to create guest appointments (for walk-ins via doctor dashboard)
CREATE POLICY "Authenticated users can create guest appointments"
ON public.termini
FOR INSERT
TO authenticated
WITH CHECK (user_id IS NULL);