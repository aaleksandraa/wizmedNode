-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  ime TEXT,
  prezime TEXT,
  telefon TEXT,
  datum_rodenja DATE,
  adresa TEXT,
  grad TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create doctors table
CREATE TABLE public.doktori (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ime TEXT NOT NULL,
  prezime TEXT NOT NULL,
  specijalnost TEXT NOT NULL,
  ocjena DECIMAL(2,1) DEFAULT 0,
  broj_ocjena INTEGER DEFAULT 0,
  lokacija TEXT NOT NULL,
  grad TEXT NOT NULL,
  telefon TEXT NOT NULL,
  email TEXT,
  slika_url TEXT,
  prihvata_online BOOLEAN DEFAULT true,
  radno_vrijeme JSONB,
  opis TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create appointments table
CREATE TABLE public.termini (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doktor_id UUID NOT NULL REFERENCES public.doktori(id) ON DELETE CASCADE,
  datum_vrijeme TIMESTAMP WITH TIME ZONE NOT NULL,
  razlog TEXT,
  status TEXT DEFAULT 'zakazan' CHECK (status IN ('zakazan', 'potvrdjen', 'otkazan', 'zavrsen')),
  napomene TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reviews table
CREATE TABLE public.ocjene (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doktor_id UUID NOT NULL REFERENCES public.doktori(id) ON DELETE CASCADE,
  ocjena INTEGER NOT NULL CHECK (ocjena >= 1 AND ocjena <= 5),
  komentar TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, doktor_id)
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doktori ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.termini ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ocjene ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for doktori (public read access)
CREATE POLICY "Anyone can view doctors" ON public.doktori
  FOR SELECT USING (true);

-- RLS Policies for termini
CREATE POLICY "Users can view their own appointments" ON public.termini
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own appointments" ON public.termini
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own appointments" ON public.termini
  FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for ocjene
CREATE POLICY "Anyone can view reviews" ON public.ocjene
  FOR SELECT USING (true);
CREATE POLICY "Users can create their own reviews" ON public.ocjene
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own reviews" ON public.ocjene
  FOR UPDATE USING (auth.uid() = user_id);

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_doktori_updated_at
  BEFORE UPDATE ON public.doktori
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_termini_updated_at
  BEFORE UPDATE ON public.termini
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, ime, prezime)
  VALUES (
    NEW.id, 
    NEW.raw_user_meta_data ->> 'ime',
    NEW.raw_user_meta_data ->> 'prezime'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Trigger for automatic profile creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Function to update doctor ratings
CREATE OR REPLACE FUNCTION public.update_doctor_rating()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SET search_path = public;

-- Trigger to update ratings when reviews change
CREATE TRIGGER update_doctor_rating_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.ocjene
  FOR EACH ROW
  EXECUTE FUNCTION public.update_doctor_rating();

-- Insert sample doctors data
INSERT INTO public.doktori (ime, prezime, specijalnost, ocjena, broj_ocjena, lokacija, grad, telefon, email, prihvata_online, opis) VALUES
('Dr. Marko', 'Petrović', 'Kardiologija', 4.8, 125, 'Klinički centar Sarajevo', 'Sarajevo', '+387 33 297 000', 'marko.petrovic@kcus.ba', true, 'Specijalista kardiovaskularne medicine sa 15 godina iskustva.'),
('Dr. Ana', 'Nikolić', 'Pedijatrija', 4.9, 98, 'Dom zdravlja Centar', 'Sarajevo', '+387 33 213 150', 'ana.nikolic@dzcentar.ba', true, 'Pedijatar sa dugogodišnjim iskustvom u radu sa djecom.'),
('Dr. Miloš', 'Jovanović', 'Neurologija', 4.7, 87, 'Univerzitetska bolnica Foča', 'Foča', '+387 58 212 100', 'milos.jovanovic@ubfoca.ba', false, 'Neurolog specijalizovan za tretman glavobolje i epilepsije.'),
('Dr. Jelena', 'Stojanović', 'Oftalmologija', 4.6, 76, 'Poliklinika Svjetlost', 'Banja Luka', '+387 51 234 567', 'jelena.stojanovic@svjetlost.ba', true, 'Oftalmolog sa specijalizacijom za katraktu i refraktivnu hirurgiju.'),
('Dr. Stefan', 'Mladenović', 'Ortopedija', 4.8, 112, 'Ortopedska klinika', 'Tuzla', '+387 35 303 600', 'stefan.mladenovic@ortoklinika.ba', true, 'Ortoped specijalizovan za sportske povrede i artroskopiju.'),
('Dr. Milica', 'Radić', 'Opća medicina', 4.5, 156, 'Dom zdravlja Novi Grad', 'Sarajevo', '+387 33 664 070', 'milica.radic@dzng.ba', true, 'Doktor opće medicine sa iskustvom u preventivnoj medicini.');