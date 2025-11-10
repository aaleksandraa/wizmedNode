import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { DoctorCard } from '@/components/DoctorCard';
import { ClinicCard } from '@/components/ClinicCard';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Hospital, PhoneCall, Users, Building2, Stethoscope } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

interface City {
  id: string;
  naziv: string;
  slug: string;
  opis: string;
  detaljni_opis: string;
  populacija?: string;
  broj_bolnica: number;
  broj_doktora: number;
  broj_klinika: number;
  hitna_pomoc: string;
  kljucne_tacke: string[];
}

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

export default function CityLanding() {
  const { grad } = useParams<{ grad: string }>();
  const navigate = useNavigate();
  const [city, setCity] = useState<City | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (grad) {
      fetchCityData();
    }
  }, [grad]);

  const fetchCityData = async () => {
    try {
      // Fetch city info
      const { data: cityData, error: cityError } = await supabase
        .from('gradovi')
        .select('*')
        .eq('slug', grad)
        .eq('aktivan', true)
        .maybeSingle();

      if (cityError || !cityData) {
        console.error('City not found:', cityError);
        setLoading(false);
        return;
      }

      // Format city data to handle kljucne_tacke
      const formattedCity: City = {
        ...cityData,
        kljucne_tacke: Array.isArray(cityData.kljucne_tacke)
          ? cityData.kljucne_tacke.filter((item): item is string => typeof item === 'string')
          : []
      };

      setCity(formattedCity);

      // Fetch doctors
      const { data: doctorsData, error: doctorsError } = await supabase
        .from('doktori')
        .select('*')
        .ilike('grad', `%${formattedCity.naziv}%`)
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
        .ilike('grad', `%${formattedCity.naziv}%`);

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

  if (!city && !loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Grad nije pronađen</h1>
          <Button onClick={() => navigate('/gradovi')}>Nazad na gradove</Button>
        </div>
      </div>
    );
  }

  if (loading || !city) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "City",
    "name": city.naziv,
    "description": city.opis,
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
        <meta name="description" content={`${city.detaljni_opis} Pronađite ${doctors.length} doktora i ${clinics.length} klinika u {city.naziv}u. Zakažite pregled online.`} />
        <meta name="keywords" content={`doktor ${city.naziv}, klinika ${city.naziv}, pregled ${city.naziv}, zdravstvo ${city.naziv}, ljekari ${city.naziv}`} />
        <meta property="og:title" content={`Doktori i klinike u ${city.naziv}u`} />
        <meta property="og:description" content={city.opis} />
        <link rel="canonical" href={window.location.href} />
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />
        
        <main className="container mx-auto px-4 py-8">
          <Breadcrumb items={[
            { label: 'Gradovi', href: '/gradovi' },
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
                  {city.opis}
                </p>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <Users className="w-10 h-10 text-primary" />
                  <div>
                    <p className="text-3xl font-bold text-foreground">{city.populacija || 'N/A'}</p>
                    <p className="text-muted-foreground">Stanovnika</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <Hospital className="w-10 h-10 text-medical-error" />
                  <div>
                    <p className="text-3xl font-bold text-foreground">{city.broj_bolnica}</p>
                    <p className="text-muted-foreground">Bolnica</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <Stethoscope className="w-10 h-10 text-accent" />
                  <div>
                    <p className="text-3xl font-bold text-foreground">{doctors.length}+</p>
                    <p className="text-muted-foreground">Doktora</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6 flex items-center gap-4">
                  <Building2 className="w-10 h-10 text-medical-success" />
                  <div>
                    <p className="text-3xl font-bold text-foreground">{clinics.length}+</p>
                    <p className="text-muted-foreground">Klinika</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </header>

          {/* About City */}
          <Card className="mb-12">
            <CardHeader>
              <CardTitle>O zdravstvu u {city.naziv}u</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6 text-lg leading-relaxed">
                {city.detaljni_opis}
              </p>
              
              {city.kljucne_tacke && city.kljucne_tacke.length > 0 && (
                <>
                  <h3 className="font-semibold text-lg mb-4">Ključne zdravstvene institucije i usluge:</h3>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {city.kljucne_tacke.map((point, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                        <span className="text-muted-foreground">{point}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="mt-6 p-4 bg-medical-error/10 rounded-lg flex items-start gap-3">
                <PhoneCall className="w-6 h-6 text-medical-error mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground">Hitna medicinska pomoć</p>
                  <p className="text-medical-error text-2xl font-bold">{city.hitna_pomoc}</p>
                  <p className="text-sm text-muted-foreground">Dostupno 24/7</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Specialties Filter */}
          {specialties.length > 0 && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Specijalnosti dostupne u {city.naziv}u</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {specialties.map((specialty, index) => (
                    <Badge
                      key={index}
                      variant="outline"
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
