-- Create cities table for dynamic management
CREATE TABLE public.gradovi (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  naziv TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  opis TEXT NOT NULL,
  detaljni_opis TEXT NOT NULL,
  populacija TEXT,
  broj_bolnica INTEGER DEFAULT 0,
  broj_doktora INTEGER DEFAULT 0,
  broj_klinika INTEGER DEFAULT 0,
  hitna_pomoc TEXT DEFAULT '124',
  kljucne_tacke JSONB DEFAULT '[]'::jsonb,
  aktivan BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.gradovi ENABLE ROW LEVEL SECURITY;

-- Allow everyone to view active cities
CREATE POLICY "Anyone can view active cities"
ON public.gradovi
FOR SELECT
USING (aktivan = true);

-- Allow admins to manage cities
CREATE POLICY "Admins can manage cities"
ON public.gradovi
FOR ALL
USING (is_admin(auth.uid()));

-- Create index for faster lookups
CREATE INDEX idx_gradovi_slug ON public.gradovi(slug);
CREATE INDEX idx_gradovi_aktivan ON public.gradovi(aktivan);

-- Create trigger for updating updated_at
CREATE TRIGGER update_gradovi_updated_at
BEFORE UPDATE ON public.gradovi
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert initial cities data
INSERT INTO public.gradovi (naziv, slug, opis, detaljni_opis, populacija, broj_bolnica, hitna_pomoc, kljucne_tacke) VALUES
('Sarajevo', 'sarajevo', 'Glavni grad Bosne i Hercegovine sa razvijenom zdravstvenom infrastrukturom', 'Sarajevo je glavni grad Bosne i Hercegovine i predstavlja centralni medicinski hub zemlje. Grad posjeduje najrazvijeniju zdravstvenu infrastrukturu sa kliničkim centrima, specijalizovanim bolnicama i brojnim privatnim klinikama. Medicinski fakultet Univerziteta u Sarajevu education najkvalitetnije zdravstvene radnike, a grad ima pristup najmodernijoj medicinskoj opremi i tretmanima.', '275,524', 12, '124', '["Klinički centar Univerziteta u Sarajevu", "Opća bolnica Prim. dr. Abdulah Nakaš", "Privatne specijalizovane klinike", "24/7 hitna služba", "Moderna dijagnostička oprema", "Međunarodne medicinskestandarde"]'),
('Banja Luka', 'banja-luka', 'Administrativni centar Republike Srpske sa savremenim zdravstvenim ustanovama', 'Banja Luka je administrativni centar Republike Srpske i drugi po veličini grad u BiH. Grad ima razvijen zdravstveni sistem sa Univerzitetskim kliničkim centrom Republike Srpske koji nudi širok spektar medicinskih usluga. Prisutne su i brojne privatne klinike sa modernom opremom, kao i medicinski fakultet koji obrazuje nove generacije zdravstvenih radnika.', '185,042', 8, '124', '["Univerzitetski klinički centar RS", "Dom zdravlja Banja Luka", "Privatne specijalizovane klinike", "Kardiološki centri", "Moderna laboratorijska dijagnostika", "24/7 hitna pomoć"]'),
('Tuzla', 'tuzla', 'Industrijski i univerzitetski centar sa kvalitetnom zdravstvenom zaštitom', 'Tuzla je industrijski i univerzitetski grad na sjeveroistoku BiH. Univerzitetski klinički centar Tuzla je vodeća zdravstvena ustanova u regiji koja pruža kompleksne medicinske usluge. Grad ima razvijenu mrežu domova zdravlja i privatnih ordinacija, a posebno je poznat po kvalitetu urgentne medicine i traumatologije.', '110,979', 6, '124', '["Univerzitetski klinički centar Tuzla", "Specijalizovana hirurgija", "Traumatološki centar", "Dom zdravlja Tuzla", "Privatne poliklinike", "Moderna radiološka dijagnostika"]'),
('Mostar', 'mostar', 'Povijesni grad sa razvijenom medicinskom infrastrukturom', 'Mostar je kulturno-povijesni centar Hercegovine sa dobro razvijenom zdravstvenom infrastrukturom. Univerzitetski klinički centar Mostar je centralna zdravstvena ustanova koja pokriva Hercegovačko-neretvansku regiju. Grad ima nekoliko modernih privatnih klinika i specijalističkih ordinacija.', '105,797', 5, '124', '["Univerzitetski klinički centar Mostar", "Kardiološki centar", "Privatne klinike", "Dom zdravlja Mostar", "Specijalistički pregledi", "Rehabilitacioni centar"]'),
('Zenica', 'zenica', 'Industrijski centar sa solidnim zdravstvenim kapacitetima', 'Zenica je industrijski grad u centralnoj BiH sa razvijenim zdravstvenim sistemom. Kantonalna bolnica Zenica pruža širok spektar medicinskih usluga, a grad ima i nekoliko privatnih klinika i ordinacija. Posebno je razvijena medicina rada i profesionalna zdravstvena zaštita.', '110,663', 4, '124', '["Kantonalna bolnica Zenica", "Dom zdravlja Zenica", "Privatne ordinacije", "Medicina rada", "Specijalistički pregledi", "Hitna medicinska pomoć"]'),
('Doboj', 'doboj', 'Strateški centar sa kvalitetnim zdravstvenim uslugama', 'Doboj je grad u sjevernoj BiH sa razvijenim zdravstvenim kapacitetima. Opća bolnica Doboj pruža osnovne i specijalizovane zdravstvene usluge, a grad ima i nekoliko privatnih klinika. Dobra geografska pozicija čini ga pristupačnim za pacijente iz okolnih opština.', '71,441', 3, '124', '["Opća bolnica Doboj", "Dom zdravlja", "Privatne klinike", "Ambulante porodične medicine", "Stomatološke ordinacije", "Apoteke"]'),
('Modriča', 'modrica', 'Industrijski grad sa osnovnim zdravstvenim uslugama', 'Modriča je industrijski grad u sjeveroistočnoj BiH. Grad ima Dom zdravlja koji pruža osnovnu zdravstvenu zaštitu i nekoliko privatnih ordinacija. Za specijalizovane usluge, pacijenti obično putuju u Doboj ili Bijeljinu.', '30,100', 1, '124', '["Dom zdravlja Modriča", "Porodična medicina", "Privatne ordinacije", "Stomatologija", "Laboratorijska dijagnostika", "Apoteke"]');