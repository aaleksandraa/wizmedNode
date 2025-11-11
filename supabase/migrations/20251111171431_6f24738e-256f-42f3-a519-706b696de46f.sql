-- Add latitude and longitude for map locations
ALTER TABLE public.doktori 
ADD COLUMN IF NOT EXISTS latitude numeric(10, 8),
ADD COLUMN IF NOT EXISTS longitude numeric(11, 8),
ADD COLUMN IF NOT EXISTS slika_profila text;

ALTER TABLE public.klinike 
ADD COLUMN IF NOT EXISTS latitude numeric(10, 8),
ADD COLUMN IF NOT EXISTS longitude numeric(11, 8);

-- Add slug fields for SEO-friendly URLs
ALTER TABLE public.doktori 
ADD COLUMN IF NOT EXISTS slug text;

ALTER TABLE public.klinike 
ADD COLUMN IF NOT EXISTS slug text;

-- Create unique indexes for slugs
CREATE UNIQUE INDEX IF NOT EXISTS doktori_slug_idx ON public.doktori(slug);
CREATE UNIQUE INDEX IF NOT EXISTS klinike_slug_idx ON public.klinike(slug);

-- Function to generate slug from doctor name
CREATE OR REPLACE FUNCTION public.generate_doctor_slug()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  base_slug text;
  final_slug text;
  counter integer := 0;
BEGIN
  -- Create base slug from ime and prezime
  base_slug := lower(regexp_replace(
    regexp_replace(NEW.ime || '-' || NEW.prezime, '[^a-zA-Z0-9\s-]', '', 'g'),
    '\s+', '-', 'g'
  ));
  
  final_slug := base_slug;
  
  -- Check for uniqueness and add counter if needed
  WHILE EXISTS (SELECT 1 FROM public.doktori WHERE slug = final_slug AND id != NEW.id) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || counter;
  END LOOP;
  
  NEW.slug := final_slug;
  RETURN NEW;
END;
$$;

-- Function to generate slug from clinic name
CREATE OR REPLACE FUNCTION public.generate_clinic_slug()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  base_slug text;
  final_slug text;
  counter integer := 0;
BEGIN
  base_slug := lower(regexp_replace(
    regexp_replace(NEW.naziv, '[^a-zA-Z0-9\s-]', '', 'g'),
    '\s+', '-', 'g'
  ));
  
  final_slug := base_slug;
  
  WHILE EXISTS (SELECT 1 FROM public.klinike WHERE slug = final_slug AND id != NEW.id) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || counter;
  END LOOP;
  
  NEW.slug := final_slug;
  RETURN NEW;
END;
$$;

-- Create triggers for automatic slug generation
DROP TRIGGER IF EXISTS set_doctor_slug ON public.doktori;
CREATE TRIGGER set_doctor_slug
  BEFORE INSERT OR UPDATE OF ime, prezime ON public.doktori
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_doctor_slug();

DROP TRIGGER IF EXISTS set_clinic_slug ON public.klinike;
CREATE TRIGGER set_clinic_slug
  BEFORE INSERT OR UPDATE OF naziv ON public.klinike
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_clinic_slug();

-- Generate slugs for existing records
UPDATE public.doktori SET slug = lower(regexp_replace(
  regexp_replace(ime || '-' || prezime, '[^a-zA-Z0-9\s-]', '', 'g'),
  '\s+', '-', 'g'
)) WHERE slug IS NULL;

UPDATE public.klinike SET slug = lower(regexp_replace(
  regexp_replace(naziv, '[^a-zA-Z0-9\s-]', '', 'g'),
  '\s+', '-', 'g'
)) WHERE slug IS NULL;