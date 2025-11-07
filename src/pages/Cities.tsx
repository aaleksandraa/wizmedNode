import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Users, Building2, ArrowRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const cities = [
  {
    slug: 'sarajevo',
    naziv: 'Sarajevo',
    opis: 'Glavni grad Bosne i Hercegovine sa najrazvijenijom zdravstvenom infrastrukturom',
    population: '~275,000',
    doctors: '200+',
    clinics: '12+'
  },
  {
    slug: 'banja-luka',
    naziv: 'Banja Luka',
    opis: 'Glavni grad Republike Srpske sa modernom zdravstvenom infrastrukturom',
    population: '~185,000',
    doctors: '150+',
    clinics: '8+'
  },
  {
    slug: 'tuzla',
    naziv: 'Tuzla',
    opis: 'Industrijski i zdravstveni centar sjeveroistočne Bosne',
    population: '~110,000',
    doctors: '80+',
    clinics: '6+'
  },
  {
    slug: 'mostar',
    naziv: 'Mostar',
    opis: 'Glavni grad Hercegovine sa kvalitetnom zdravstvenom zaštitom',
    population: '~105,000',
    doctors: '60+',
    clinics: '5+'
  },
  {
    slug: 'zenica',
    naziv: 'Zenica',
    opis: 'Industrijski grad sa razvijenom zdravstvenom infrastrukturom',
    population: '~110,000',
    doctors: '50+',
    clinics: '5+'
  },
  {
    slug: 'doboj',
    naziv: 'Doboj',
    opis: 'Regionalni centar sa kvalitetnom zdravstvenom zaštitom',
    population: '~70,000',
    doctors: '30+',
    clinics: '3+'
  }
];

export default function Cities() {
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>Gradovi - Doktori i klinike po gradovima BiH | MediBIH</title>
        <meta name="description" content="Pronađite doktore i klinike u svim većim gradovima Bosne i Hercegovine. Sarajevo, Banja Luka, Tuzla, Mostar, Zenica i drugi." />
        <meta name="keywords" content="doktori BiH, klinike BiH, zdravstvo po gradovima, ljekari Sarajevo, ljekari Banja Luka" />
        <link rel="canonical" href={window.location.href} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />
        
        <main className="container mx-auto px-4 py-8">
          <header className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4 text-foreground">
              Zdravstvo po gradovima
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Pronađite doktore i klinike u svim većim gradovima Bosne i Hercegovine
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cities.map((city) => (
              <Card 
                key={city.slug}
                className="hover:shadow-strong transition-all duration-300 cursor-pointer group"
                onClick={() => navigate(`/grad/${city.slug}`)}
              >
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-2xl">{city.naziv}</CardTitle>
                  </div>
                  <p className="text-muted-foreground">
                    {city.opis}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="w-4 h-4" />
                        <span className="text-sm">Stanovništvo</span>
                      </div>
                      <span className="font-semibold text-foreground">{city.population}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="w-4 h-4" />
                        <span className="text-sm">Doktora</span>
                      </div>
                      <span className="font-semibold text-foreground">{city.doctors}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Building2 className="w-4 h-4" />
                        <span className="text-sm">Klinika</span>
                      </div>
                      <span className="font-semibold text-foreground">{city.clinics}</span>
                    </div>
                  </div>
                  
                  <Button 
                    variant="medical" 
                    className="w-full group-hover:bg-primary-dark transition-colors"
                    onClick={() => navigate(`/grad/${city.slug}`)}
                  >
                    Pogledaj doktore
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </>
  );
}
