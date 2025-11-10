import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { DoctorCard } from '@/components/DoctorCard';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Stethoscope, Users, Award, Clock } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

// Helper function to convert URL slug back to specialty name
const slugToName = (slug: string): string => {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
    .replace(/Opsta/g, 'Opšta')
    .replace(/Decja/g, 'Dečja')
    .replace(/Zenska/g, 'Ženska');
};

interface Doctor {
  id: string;
  ime: string;
  prezime: string;
  specijalnost: string;
  grad: string;
  lokacija: string;
  telefon: string;
  ocjena?: number;
  broj_ocjena?: number;
  prihvata_online?: boolean;
  opis?: string;
}

const specialtyData: Record<string, {
  naziv: string;
  opis: string;
  detaljniOpis: string;
  faqs: Array<{ question: string; answer: string }>;
  keyPoints: string[];
}> = {
  'kardiologija': {
    naziv: 'Kardiologija',
    opis: 'Dijagnostika i liječenje bolesti srca i krvnih sudova',
    detaljniOpis: 'Kardiologija je grana medicine koja se bavi dijagnosticiranjem i liječenjem bolesti srca i krvnih sudova. Naši kardiolozi su specijalizirani za tretman različitih stanja uključujući aritmije, srčanu insuficijenciju, koronarnu bolest srca i hipertenziju.',
    keyPoints: [
      'EKG i Holter monitoring',
      'Ultrazvuk srca (ehokardiografija)',
      'Test opterećenja',
      'Preventivne kontrole',
      'Liječenje visokog krvnog pritiska',
      'Rehabilitacija nakon infarkta'
    ],
    faqs: [
      {
        question: 'Kada trebam posjetiti kardiologa?',
        answer: 'Trebali biste posjetiti kardiologa ako imate bol u grudima, otežano disanje, nepravilan rad srca, visok krvni pritisak ili pozitivnu porodičnu istoriju srčanih bolesti.'
      },
      {
        question: 'Kako se pripremiti za kardiološki pregled?',
        answer: 'Ponesите listu svih lijekova koje uzimate, rezultate prethodnih pregleda, i budite spremni razgovarati o vašim simptomima i životnim navikama.'
      },
      {
        question: 'Koliko često trebam ići na kontrole?',
        answer: 'Frekvencija kontrola zavisi od vašeg stanja. Osobe sa dijagnosticiranim srčanim problemima obično trebaju kontrole svakih 3-6 mjeseci.'
      }
    ]
  },
  'pedijatrija': {
    naziv: 'Pedijatrija',
    opis: 'Zdravstvena zaštita djece od rođenja do adolescencije',
    detaljniOpis: 'Pedijatrija se bavi sveukupnim zdravljem, razvojem i liječenjem djece. Naši pedijatri pružaju preventivnu njegu, dijagnostiku i liječenje akutnih i hroničnih bolesti kod djece.',
    keyPoints: [
      'Redovne kontrole razvoja',
      'Vakcinacija',
      'Liječenje akutnih infekcija',
      'Praćenje rasta i razvoja',
      'Savjetovanje o ishrani',
      'Liječenje hroničnih stanja kod djece'
    ],
    faqs: [
      {
        question: 'Kada dijete treba prvu kontrolu?',
        answer: 'Prva kontrola kod pedijatra obično je u prvoj sedmici života. Nakon toga slijede redovne kontrole prema kalendaru razvoja djeteta.'
      },
      {
        question: 'Kako često dijete treba dolaziti na kontrole?',
        answer: 'U prvoj godini života preporučuju se mjesečne kontrole, zatim kontrole svakih 3-6 mjeseci do treće godine, i godišnje nakon toga.'
      },
      {
        question: 'Šta da ponesem na kontrolu?',
        answer: 'Ponesите zdravstvenu knjižicu djeteta, listu pitanja koja imate, i evidenciju o ishrani i spavanju ako je dijete mlado.'
      }
    ]
  },
  'ortopedija': {
    naziv: 'Ortopedija',
    opis: 'Dijagnostika i liječenje bolesti i povreda mišićno-koštanog sistema',
    detaljniOpis: 'Ortopedija se bavi prevencijom, dijagnozom i liječenjem poremećaja kostiju, zglobova, ligamenata, tetiva i mišića. Naši ortopedi liječe sportske povrede, artritis, prelome i druge muskuloskeletalne probleme.',
    keyPoints: [
      'Liječenje preloma',
      'Artoskopske operacije',
      'Zamjena zglobova',
      'Liječenje sportskih povreda',
      'Korekcija deformiteta',
      'Fizikalna terapija'
    ],
    faqs: [
      {
        question: 'Koje su najčešće ortopedske povrede?',
        answer: 'Najčešće su prelomi kostiju, istegnuća, iščašenja zglobova, sportske povrede ligamenata i artritične promjene.'
      },
      {
        question: 'Da li je potrebna operacija za sve ortopedske probleme?',
        answer: 'Ne, mnogi ortopedski problemi se mogu riješiti konzervativnim liječenjem kao što su fizikalna terapija, lijekovi i odmor.'
      },
      {
        question: 'Koliko traje oporavak nakon ortopedske operacije?',
        answer: 'Vrijeme oporavka varira od nekoliko sedmica do nekoliko mjeseci, zavisno od tipa operacije i vašeg općeg zdravlja.'
      }
    ]
  },
  'oftalmologija': {
    naziv: 'Oftalmologija',
    opis: 'Dijagnostika i liječenje bolesti oka i vida',
    detaljniOpis: 'Oftalmologija je medicinska specijalnost koja se bavi prevencijom, dijagnostikom i liječenjem bolesti oka. Naši oftalmolozi koriste najmoderniju opremu za preglede vida, dijagnostiku i tretman različitih očnih oboljenja.',
    keyPoints: [
      'Pregled vida i propisivanje naočara',
      'Dijagnostika i liječenje katarakte',
      'Tretman glaukoma',
      'Laserske korekcije vida',
      'Tretman retinalnih bolesti',
      'Dječja oftalmologija'
    ],
    faqs: [
      {
        question: 'Koliko često treba kontrolisati vid?',
        answer: 'Odrasli bi trebali kontrolisati vid svakih 2 godine, ili češće ako nose naočare ili imaju dijagnostikovane probleme sa vidom.'
      },
      {
        question: 'Šta je katarakta i kako se liječi?',
        answer: 'Katarakta je zamućenje sočiva oka koje uzrokuje zamućen vid. Liječi se hiruškim putem zamjenom zamućenog sočiva umjetnim.'
      },
      {
        question: 'Da li je laserska korekcija vida bezbjedna?',
        answer: 'Moderna laserska hirurgija je vrlo bezbjedna i efikasna. Vaš oftalmolog će odrediti da li ste dobar kandidat za proceduru.'
      }
    ]
  },
  'opsta-medicina': {
    naziv: 'Opšta medicina',
    opis: 'Osnovna zdravstvena zaštita i prevencija',
    detaljniOpis: 'Opšta medicina pruža sveobuhvatnu zdravstvenu zaštitu za sve uzraste. Ljekari opšte medicine su prvi kontakt za većinu zdravstvenih problema i koordiniraju dalju specijalističku njegu kada je potrebno.',
    keyPoints: [
      'Preventivni pregledi',
      'Dijagnostika akutnih bolesti',
      'Hronične bolesti (dijabetes, hipertenzija)',
      'Vakcinacija',
      'Izdavanje recepata',
      'Upućivanje specijalistima'
    ],
    faqs: [
      {
        question: 'Šta uključuje preventivni pregled?',
        answer: 'Preventivni pregled uključuje mjerenje pritiska, pregled krvi i urina, EKG, i fizikalni pregled. Za određene uzraste mogu biti potrebni dodatni testovi.'
      },
      {
        question: 'Koliko često treba ići na sistematski pregled?',
        answer: 'Preporučuje se godišnji sistematski pregled, ili češće za osobe sa hroničnim bolestima.'
      },
      {
        question: 'Šta donijeti na prvi pregled?',
        answer: 'Donesite listu lijekova koje koristite, rezultate prethodnih pregleda, i informacije o alergijama i prethodnim operacijama.'
      }
    ]
  }
};

export default function SpecialtyLanding() {
  const { naziv } = useParams<{ naziv: string }>();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [specialtyInfo, setSpecialtyInfo] = useState<any>(null);

  const specialtyKey = naziv?.toLowerCase() || '';
  const hardcodedSpecialty = specialtyData[specialtyKey];
  const specialtyName = hardcodedSpecialty?.naziv || slugToName(naziv || '');

  useEffect(() => {
    fetchDoctors();
  }, [naziv]);

  const fetchDoctors = async () => {
    try {
      // Fetch specialty info from database
      const { data: specialtyData } = await supabase
        .from('specijalnosti')
        .select('*')
        .ilike('naziv', specialtyName)
        .single();

      if (specialtyData) {
        setSpecialtyInfo(specialtyData);
      }

      // Fetch doctors for this specialty
      const { data, error } = await supabase
        .from('doktori')
        .select('*')
        .ilike('specijalnost', `%${specialtyName}%`)
        .order('ocjena', { ascending: false })
        .limit(12);

      if (error) throw error;

      const doctorsData: Doctor[] = data?.map(doctor => ({
        id: doctor.id,
        ime: doctor.ime,
        prezime: doctor.prezime,
        specijalnost: doctor.specijalnost,
        grad: doctor.grad,
        lokacija: doctor.lokacija,
        telefon: doctor.telefon,
        ocjena: doctor.ocjena || 0,
        broj_ocjena: doctor.broj_ocjena || 0,
        prihvata_online: doctor.prihvata_online || false,
        opis: doctor.opis
      })) || [];

      setDoctors(doctorsData);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  // Use hardcoded data if available, otherwise use database data or defaults
  const specialty = hardcodedSpecialty || {
    naziv: specialtyInfo?.naziv || specialtyName,
    opis: specialtyInfo?.opis || `Dijagnostika i liječenje u oblasti ${specialtyName.toLowerCase()}`,
    detaljniOpis: specialtyInfo?.opis || `Pronađite kvalifikovane ${specialtyName.toLowerCase()} specijaliste u BiH. Naši doktori pružaju profesionalnu zdravstvenu zaštitu sa modernom opremom i pristupom.`,
    keyPoints: [
      'Stručni pregledi',
      'Moderna dijagnostika',
      'Individualni pristup',
      'Online zakazivanje',
      'Brzi termini',
      'Kvalitetna usluga'
    ],
    faqs: [
      {
        question: `Kada trebam posjetiti ${specialtyName.toLowerCase()} specijalista?`,
        answer: 'Preporučujemo posetu kod specijaliste ako imate specifične simptome ili na preporuku vašeg ljekara opšte prakse.'
      },
      {
        question: 'Kako se pripremiti za pregled?',
        answer: 'Ponesите prethodne medicinske nalaze, listu lijekova koje koristite i zdravstvenu knjižicu.'
      },
      {
        question: 'Koliko traje pregled?',
        answer: 'Trajanje pregleda zavisi od vrste pregleda, ali obično traje između 20-45 minuta.'
      }
    ]
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "MedicalSpecialty",
    "name": specialty.naziv,
    "description": specialty.opis,
    "relevantSpecialty": specialty.detaljniOpis
  };

  return (
    <>
      <Helmet>
        <title>{specialty.naziv} - Specijalisti i pregledi | MediBIH</title>
        <meta name="description" content={`${specialty.detaljniOpis} Pronađite najbolje ${specialty.naziv.toLowerCase()} specijaliste u BiH i zakažite pregled online.`} />
        <meta name="keywords" content={`${specialty.naziv}, ${specialty.naziv.toLowerCase()} specijalista, ${specialty.naziv.toLowerCase()} pregled, zdravstvo BiH`} />
        <meta property="og:title" content={`${specialty.naziv} - Specijalisti`} />
        <meta property="og:description" content={specialty.opis} />
        <link rel="canonical" href={window.location.href} />
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />
        
        <main className="container mx-auto px-4 py-8">
          <Breadcrumb items={[
            { label: 'Specijalnosti', href: '/specijalnosti' },
            { label: specialty.naziv }
          ]} />

          {/* Hero Section */}
          <header className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center">
                <Stethoscope className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-foreground mb-2">
                  {specialty.naziv}
                </h1>
                <p className="text-xl text-muted-foreground">
                  {specialty.opis}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <Users className="w-10 h-10 text-primary" />
                  <div>
                    <p className="text-3xl font-bold text-foreground">{doctors.length}+</p>
                    <p className="text-muted-foreground">Specijalista</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <Award className="w-10 h-10 text-accent" />
                  <div>
                    <p className="text-3xl font-bold text-foreground">4.7</p>
                    <p className="text-muted-foreground">Prosječna ocjena</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <Clock className="w-10 h-10 text-medical-success" />
                  <div>
                    <p className="text-3xl font-bold text-foreground">24/7</p>
                    <p className="text-muted-foreground">Online zakazivanje</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </header>

          {/* About Specialty */}
          <Card className="mb-12">
            <CardHeader>
              <CardTitle>O specijalnosti</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6 text-lg leading-relaxed">
                {specialty.detaljniOpis}
              </p>
              
              <h3 className="font-semibold text-lg mb-4">Usluge koje pružamo:</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {specialty.keyPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                    <span className="text-muted-foreground">{point}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* FAQs */}
          <Card className="mb-12">
            <CardHeader>
              <CardTitle>Često postavljana pitanja</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {specialty.faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>

          {/* Clinics Link */}
          <section className="mb-12">
            <Card className="p-6 bg-gradient-card">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Klinike sa {specialty.naziv} uslugama</h3>
                  <p className="text-muted-foreground">
                    Pogledajte sve klinike koje nude usluge {specialty.naziv.toLowerCase()} specijalnosti
                  </p>
                </div>
                <Button 
                  variant="medical"
                  onClick={() => {
                    const slug = naziv?.toLowerCase() || '';
                    navigate(`/klinike/specijalnost/${slug}`);
                  }}
                >
                  Pogledajte klinike
                </Button>
              </div>
            </Card>
          </section>

          {/* Doctors List */}
          <section>
            <h2 className="text-3xl font-bold mb-6 text-foreground">
              Naši {specialty.naziv} specijalisti
            </h2>
            
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="h-96 bg-muted rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : doctors.length === 0 ? (
              <Card className="p-12 text-center">
                <Stethoscope className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-semibold mb-2">
                  Trenutno nemamo registrovanih specijalista
                </h3>
                <p className="text-muted-foreground mb-6">
                  Radimo na dodavanju novih {specialty.naziv.toLowerCase()} specijalista
                </p>
                <Button variant="medical" onClick={() => navigate('/')}>
                  Nazad na početnu
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {doctors.map(doctor => (
                  <DoctorCard
                    key={doctor.id}
                    doctor={{
                      id: doctor.id,
                      name: `${doctor.ime} ${doctor.prezime}`,
                      specialty: doctor.specijalnost,
                      location: doctor.grad,
                      rating: doctor.ocjena || 0,
                      reviewCount: doctor.broj_ocjena || 0,
                      acceptsOnline: doctor.prihvata_online || false,
                      phone: doctor.telefon,
                      nextAvailable: 'Provjerite dostupnost',
                      image: ''
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
}
