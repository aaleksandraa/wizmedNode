-- Create specialties table with categories and subcategories
CREATE TABLE IF NOT EXISTS public.specijalnosti (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  naziv TEXT NOT NULL,
  parent_id UUID REFERENCES public.specijalnosti(id),
  opis TEXT,
  aktivan BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.specijalnosti ENABLE ROW LEVEL SECURITY;

-- Create policies for specialties
CREATE POLICY "Anyone can view specialties" ON public.specijalnosti
FOR SELECT USING (true);

CREATE POLICY "Admins can manage specialties" ON public.specijalnosti
FOR ALL USING (is_admin(auth.uid()));

-- Create clinics table
CREATE TABLE IF NOT EXISTS public.klinike (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  naziv TEXT NOT NULL,
  opis TEXT,
  adresa TEXT NOT NULL,
  grad TEXT NOT NULL,
  telefon TEXT NOT NULL,
  email TEXT,
  website TEXT,
  slike JSONB DEFAULT '[]',
  radno_vrijeme JSONB DEFAULT '{}',
  aktivan BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS for clinics
ALTER TABLE public.klinike ENABLE ROW LEVEL SECURITY;

-- Create policies for clinics
CREATE POLICY "Anyone can view clinics" ON public.klinike
FOR SELECT USING (true);

CREATE POLICY "Admins can manage clinics" ON public.klinike
FOR ALL USING (is_admin(auth.uid()));

-- Add clinic reference to doctors table
ALTER TABLE public.doktori 
ADD COLUMN IF NOT EXISTS klinika_id UUID REFERENCES public.klinike(id),
ADD COLUMN IF NOT EXISTS specijalnost_id UUID REFERENCES public.specijalnosti(id);

-- Create trigger for specialties updated_at
CREATE TRIGGER update_specijalnosti_updated_at
  BEFORE UPDATE ON public.specijalnosti
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for clinics updated_at  
CREATE TRIGGER update_klinike_updated_at
  BEFORE UPDATE ON public.klinike
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some default specialties
INSERT INTO public.specijalnosti (naziv, parent_id, opis) VALUES
-- Main categories
('Opšta medicina', NULL, 'Osnovna medicinska zaštita'),
('Interna medicina', NULL, 'Unutrašnje bolesti'),
('Hirurgija', NULL, 'Hirurške intervencije'),
('Ginekologija i akušerstvo', NULL, 'Ženske bolesti i porođaj'),
('Pedijatrija', NULL, 'Dečje bolesti'),
('Psihijatrija', NULL, 'Mentalno zdravlje'),
('Oftalmologija', NULL, 'Bolesti očiju'),
('ORL', NULL, 'Uvo, grlo, nos'),
('Dermatologija', NULL, 'Kožne bolesti'),
('Neurologija', NULL, 'Nervni sistem');

-- Insert subcategories (will be added after main categories are created)
INSERT INTO public.specijalnosti (naziv, parent_id, opis) VALUES
-- Internal medicine subcategories
('Kardiologija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Interna medicina'), 'Srčane bolesti'),
('Gastroenterologija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Interna medicina'), 'Probavni sistem'),
('Pulmologija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Interna medicina'), 'Bolesti pluća'),
('Endokrinologija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Interna medicina'), 'Hormoni i žljezde'),
('Nefrologija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Interna medicina'), 'Bolesti bubrega'),

-- Surgery subcategories
('Opšta hirurgija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Hirurgija'), 'Opšte hirurške intervencije'),
('Ortopedija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Hirurgija'), 'Kosti i zglobovi'),
('Urologija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Hirurgija'), 'Urogenitalni sistem'),
('Plastična hirurgija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Hirurgija'), 'Estetska i rekonstruktivna hirurgija'),

-- Pediatrics subcategories
('Dečja kardiologija', (SELECT id FROM public.specijalnosti WHERE naziv = 'Pedijatrija'), 'Srčane bolesti kod djece'),
('Dečja neurologIja', (SELECT id FROM public.specijalnosti WHERE naziv = 'Pedijatrija'), 'Nervni sistem kod djece');

-- Function to create doctor auth account
CREATE OR REPLACE FUNCTION public.create_doctor_auth_account(
  doctor_email TEXT,
  doctor_password TEXT,
  doctor_ime TEXT,
  doctor_prezime TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_user_id UUID;
BEGIN
  -- This function would need to be called from an edge function
  -- as we cannot directly create auth users from SQL
  RETURN 'Use admin panel to create doctor accounts';
END;
$$;