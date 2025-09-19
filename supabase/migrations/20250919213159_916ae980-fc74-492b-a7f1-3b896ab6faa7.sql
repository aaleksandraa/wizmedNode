-- Add missing columns for enhanced doctor and clinic management
ALTER TABLE public.doktori 
ADD COLUMN IF NOT EXISTS usluge JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS cjenovnik JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS pauze JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS odmori JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS klinika_naziv TEXT,
ADD COLUMN IF NOT EXISTS klinika_adresa TEXT,
ADD COLUMN IF NOT EXISTS klinika_slike JSONB DEFAULT '[]';

-- Create a table for appointment services and pricing
CREATE TABLE IF NOT EXISTS public.usluge (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doktor_id UUID REFERENCES public.doktori(id) ON DELETE CASCADE,
  naziv TEXT NOT NULL,
  cijena DECIMAL(10,2) NOT NULL,
  trajanje_minuti INTEGER NOT NULL DEFAULT 30,
  opis TEXT,
  aktivan BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS for usluge table
ALTER TABLE public.usluge ENABLE ROW LEVEL SECURITY;

-- Create policies for usluge table
CREATE POLICY "Anyone can view services" ON public.usluge
FOR SELECT USING (true);

CREATE POLICY "Doctors can manage their services" ON public.usluge
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.doktori d 
    WHERE d.id = doktor_id 
    AND d.email = (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

CREATE POLICY "Admins can manage all services" ON public.usluge
FOR ALL USING (is_admin(auth.uid()));

-- Add trigger for usluge updated_at
CREATE TRIGGER update_usluge_updated_at
  BEFORE UPDATE ON public.usluge
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Update termini table to support service selection
ALTER TABLE public.termini 
ADD COLUMN IF NOT EXISTS usluga_id UUID REFERENCES public.usluge(id),
ADD COLUMN IF NOT EXISTS cijena DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS trajanje_minuti INTEGER DEFAULT 30;