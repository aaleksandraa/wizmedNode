import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { DoctorCard } from '@/components/DoctorCard';
import { ClinicCard } from '@/components/ClinicCard';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { MapPin, Building2, Users, Award, Phone, Globe } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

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
}

interface Clinic {
  id: string;
  naziv: string;
  opis?: string;
  adresa: string;
  grad: string;
  telefon: string;
  email?: string;
  website?: string;
  slike: string[];
  radno_vrijeme: any;
  doktori?: any[];
}

const cityData: Record<string, {
  naziv: string;
  description: string;
  detailedInfo: string;
  population: string;
  hospitals: number;
  emergencyNumber: string;
  keyPoints: string[];
}> = {
  'sarajevo': {
    naziv: 'Sarajevo',
    description: 'Glavni grad Bosne i Hercegovine sa najrazvijenijom zdravstvenom infrastrukturom',
    detailedInfo: 'Sarajevo je zdravstveni centar Bosne i Hercegovine sa najvećim brojem specijalističkih ustanova, kliničkih centara i privatnih ordinacija. Grad nudi najširi spektar medicinskih usluga u zemlji, od osnovne zdravstvene zaštite do najsloženijih medicinskih intervencija.',
    population: '~275,000',
    hospitals: 12,
    emergencyNumber: '124',
    keyPoints: [
      'Klinički centar Univerziteta u Sarajevu',
      'Opća bolnica "Prim. dr. Abdulah Nakaš"',
      'Bolnica "Koševo"',
      'Više od 200 privatnih ordinacija',
      '24/7 hitna pomoć',
      'Specijalizovani centri za kardiovaskularnu hirurgiju'
    ]
  },
  'banja-luka': {
    naziv: 'Banja Luka',
    description: 'Glavni grad Republike Srpske sa modernom zdravstvenom infrastrukturom',
    detailedInfo: 'Banja Luka predstavlja glavni zdravstveni centar Republike Srpske sa razvijenom mrežom zdravstvenih ustanova. Grad ima bogatu tradiciju u pružanju kvalitetne zdravstvene zaštite i konstantno ulaže u modernizaciju zdravstvenog sistema.',
    population: '~185,000',
    hospitals: 8,
    emergencyNumber: '124',
    keyPoints: [
      'Univerzitetski klinički centar Republike Srpske',
      'Specijalna bolnica za dijabetes',
      'Psihijatrijska bolnica',
      'Preko 150 privatnih ordinacija',
      'Moderna dijagnostička oprema',
      'Rehabilitacioni centri'
    ]
  },
  'tuzla': {
    naziv: 'Tuzla',
    description: 'Industrijski i zdravstveni centar sjeveroistočne Bosne',
    detailedInfo: 'Tuzla je važan zdravstveni centar sjeveroistočne Bosne sa dugom tradicijom u pružanju kvalitetne zdravstvene njege. Grad ima razvijenu mrežu javnih i privatnih zdravstvenih ustanova koje pokrivaju širok spektar medicinskih usluga.',
    population: '~110,000',
    hospitals: 6,
    emergencyNumber: '124',
    keyPoints: [
      'Univerzitetski klinički centar Tuzla',
      'Opća bolnica',
      'Specijalistička dijabetološka ambulanta',
      'Preko 80 privatnih ordinacija',
      'Savremena oprema za dijagnostiku',
      'Onkološko odjeljenje'
    ]
  },
  'mostar': {
    naziv: 'Mostar',
    description: 'Glavni grad Hercegovine sa kvalitetnom zdravstvenom zaštitom',
    detailedInfo: 'Mostar je zdravstveni centar Hercegovine koji nudi sveobuhvatnu zdravstvenu zaštitu stanovnicima šireg regiona. Grad ima razvijene zdravstvene ustanove sa modernom opremom i stručnim kadrom.',
    population: '~105,000',
    hospitals: 5,
    emergencyNumber: '124',
    keyPoints: [
      'Univerzitetski klinički centar Mostar',
      'Opća bolnica',
      'Kardiološki centar',
      'Preko 60 privatnih ordinacija',
      'Fizikalna medicina i rehabilitacija',
      'Laboratorije za dijagnostiku'
    ]
  },
  'zenica': {
    naziv: 'Zenica',
    description: 'Industrijski grad sa razvijenom zdravstvenom infrastrukturom',
    detailedInfo: 'Zenica je značajan zdravstveni centar centralne Bosne sa dugom tradicijom u pružanju zdravstvenih usluga. Grad kontinuirano ulaže u modernizaciju zdravstvenog sistema i poboljšanje kvalitete usluga.',
    population: '~110,000',
    hospitals: 5,
    emergencyNumber: '124',
    keyPoints: [
      'Kantonalna bolnica Zenica',
      'Dom zdravlja',
      'Specijalistička poliklinika',
      'Preko 50 privatnih ordinacija',
      'Moderna oprema za dijagnostiku',
      'Urgentni centar'
    ]
  },
  'doboj': {
    naziv: 'Doboj',
    description: 'Regionalni centar sa kvalitetnom zdravstvenom zaštitom',
    detailedInfo: 'Doboj predstavlja važan zdravstveni centar sjevernog dijela Republike Srpske. Grad ima razvijenu mrežu zdravstvenih ustanova koje pružaju kvalitetnu zdravstvenu zaštitu stanovnicima šireg regiona.',
    population: '~70,000',
    hospitals: 3,
    emergencyNumber: '124',
    keyPoints: [
      'Opća bolnica Doboj',
      'Dom zdravlja',
      'Privatne ordinacije',
      'Savremena dijagnostička oprema',
      'Urgentni prijem',
      'Stomatološke ordinacije'
    ]
  },
  'modrica': {
    naziv: 'Modrica',
    description: 'Grad sa razvijenom osnovnom zdravstvenom zaštitom',
    detailedInfo: 'Modrica pruža kvalitetnu osnovnu i specijalističku zdravstvenu zaštitu svojim građanima. Grad ima dobro organizovan zdravstveni sistem sa modernim pristupom pacijentima.',
    population: '~30,000',
    hospitals: 2,
    emergencyNumber: '124',
    keyPoints: [
      'Dom zdravlja Modrica',
      'Privatne ordinacije',
      'Stomatološke ordinacije',
      'Apoteke',
      'Laboratorija za dijagnostiku',
      'Hitna medicinska pomoć'
    ]
  }
};

export default function CityLanding() {
  const { grad } = useParams<{ grad: string }>();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [specialties, setSpecialties] = useState<string[]>([]);

  const cityKey = grad?.toLowerCase() || '';
  const city = cityData[cityKey];

  useEffect(() => {
    if (city) {
      fetchData();
    }
  }, [grad]);

  const fetchData = async () => {
    if (!city) return;
    
    try {
      // Fetch doctors
      const { data: doctorsData, error: doctorsError } = await supabase
        .from('doktori')
        .select('*')
        .ilike('grad', `%${city.naziv}%`)
        .order('ocjena', { ascending: false });

      if (doctorsError) throw doctorsError;

      const formattedDoctors: Doctor[] = doctorsData?.map(doctor => ({
        id: doctor.id,
        ime: doctor.ime,
        prezime: doctor.prezime,
        specijalnost: doctor.specijalnost,
        grad: doctor.grad,
        lokacija: doctor.lokacija,
        telefon: doctor.telefon,
        ocjena: doctor.ocjena || 0,
        broj_ocjena: doctor.broj_ocjena || 0,
        prihvata_online: doctor.prihvata_online || false
      })) || [];

      setDoctors(formattedDoctors);

      // Extract unique specialties
      const uniqueSpecialties = [...new Set(formattedDoctors.map(d => d.specijalnost))];
      setSpecialties(uniqueSpecialties);

      // Fetch clinics
      const { data: clinicsData, error: clinicsError } = await supabase
        .from('klinike')
        .select(`
          *,
          doktori:doktori(id, ime, prezime, specijalnost)
        `)
        .eq('aktivan', true)
        .ilike('grad', `%${city.naziv}%`);

      if (clinicsError) throw clinicsError;

      const formattedClinics: Clinic[] = clinicsData?.map(clinic => ({
        ...clinic,
        slike: Array.isArray(clinic.slike) ? clinic.slike.filter((s): s is string => typeof s === 'string') : []
      })) || [];

      setClinics(formattedClinics);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!city) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Grad nije pronađen</h1>
          <Button onClick={() => navigate('/')}>Nazad na početnu</Button>
        </div>
      </div>
    );
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "City",
    "name": city.naziv,
    "description": city.description,
    "containsPlace": doctors.map(doctor => ({
      "@type": "Physician",
      "name": `Dr. ${doctor.ime} ${doctor.prezime}`,
      "medicalSpecialty": doctor.specijalnost
    }))
  };

  const avgRating = doctors.length > 0 
    ? (doctors.reduce((sum, d) => sum + (d.ocjena || 0), 0) / doctors.length).toFixed(1)
    : '0.0';

  return (
    <>
      <Helmet>
        <title>Doktori i klinike u {city.naziv}u - Zakažite pregled online | MediBIH</title>
        <meta name="description" content={`${city.detailedInfo} Pronađite ${doctors.length} doktora i ${clinics.length} klinika u ${city.naziv}u. Zakažite pregled online.`} />
        <meta name="keywords" content={`doktor ${city.naziv}, klinika ${city.naziv}, pregled ${city.naziv}, zdravstvo ${city.naziv}, ljekari ${city.naziv}`} />
        <meta property="og:title" content={`Doktori i klinike u ${city.naziv}u`} />
        <meta property="og:description" content={city.description} />
        <link rel="canonical" href={window.location.href} />
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />
        
        <main className="container mx-auto px-4 py-8">
          <Breadcrumb items={[
            { label: 'Gradovi', href: '/' },
            { label: city.naziv }
          ]} />

          {/* Hero Section */}
          <header className="mb-12">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center">
                <MapPin className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-foreground mb-2">
                  Zdravstvo u {city.naziv}u
                </h1>
                <p className="text-xl text-muted-foreground">
                  {city.description}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="pt-6 text-center">
                  <Users className="w-8 h-8 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground">{doctors.length}</p>
                  <p className="text-sm text-muted-foreground">Doktora</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <Building2 className="w-8 h-8 text-accent mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground">{clinics.length}</p>
                  <p className="text-sm text-muted-foreground">Klinika</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <Award className="w-8 h-8 text-medical-warning mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground">{avgRating}</p>
                  <p className="text-sm text-muted-foreground">Prosječna ocjena</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 text-center">
                  <Phone className="w-8 h-8 text-medical-success mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground">{city.emergencyNumber}</p>
                  <p className="text-sm text-muted-foreground">Hitna pomoć</p>
                </CardContent>
              </Card>
            </div>
          </header>

          {/* City Info */}
          <Card className="mb-12">
            <CardHeader>
              <CardTitle>O zdravstvu u {city.naziv}u</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    {city.detailedInfo}
                  </p>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Globe className="w-5 h-5 text-primary" />
                      <span className="text-muted-foreground">
                        Stanovništvo: <strong className="text-foreground">{city.population}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-primary" />
                      <span className="text-muted-foreground">
                        Bolnica/Klinika: <strong className="text-foreground">{city.hospitals}+</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-primary" />
                      <span className="text-muted-foreground">
                        Hitna pomoć: <strong className="text-foreground">{city.emergencyNumber}</strong>
                      </span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-lg mb-4">Ključne zdravstvene ustanove:</h3>
                  <ul className="space-y-2">
                    {city.keyPoints.map((point, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                        <span className="text-muted-foreground">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Specialties Filter */}
          {specialties.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Dostupne specijalnosti u {city.naziv}u</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {specialties.map((specialty) => (
                    <Badge
                      key={specialty}
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                      onClick={() => navigate(`/doktori/${grad}/${specialty.toLowerCase().replace(/\s+/g, '-')}`)}
                    >
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Doctors & Clinics Tabs */}
          <Tabs defaultValue="doctors" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
              <TabsTrigger value="doctors" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Doktori ({doctors.length})
              </TabsTrigger>
              <TabsTrigger value="clinics" className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Klinike ({clinics.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="doctors">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="h-96 bg-muted rounded-lg animate-pulse"></div>
                  ))}
                </div>
              ) : doctors.length === 0 ? (
                <Card className="p-12 text-center">
                  <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold mb-2">
                    Nema registrovanih doktora
                  </h3>
                  <p className="text-muted-foreground">
                    Trenutno nemamo doktora u {city.naziv}u
                  </p>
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
            </TabsContent>

            <TabsContent value="clinics">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-96 bg-muted rounded-lg animate-pulse"></div>
                  ))}
                </div>
              ) : clinics.length === 0 ? (
                <Card className="p-12 text-center">
                  <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold mb-2">
                    Nema registrovanih klinika
                  </h3>
                  <p className="text-muted-foreground">
                    Trenutno nemamo klinika u {city.naziv}u
                  </p>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {clinics.map(clinic => (
                    <ClinicCard key={clinic.id} clinic={clinic} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
}
