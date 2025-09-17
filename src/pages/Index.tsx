import heroImage from "@/assets/hero-medical.jpg";
import { HeroSection } from "@/components/HeroSection";
import { SpecialtiesSection } from "@/components/SpecialtiesSection";
import { FeaturedDoctors } from "@/components/FeaturedDoctors";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Phone, Mail, MapPin, Clock } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white shadow-soft border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-hero rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">M</span>
            </div>
            <span className="text-xl font-bold text-primary">MediBIH</span>
          </div>
          
          <nav className="hidden md:flex space-x-6">
            <a href="#" className="text-foreground hover:text-primary transition-colors">Doktori</a>
            <a href="#" className="text-foreground hover:text-primary transition-colors">Specijalnosti</a>
            <a href="#" className="text-foreground hover:text-primary transition-colors">O nama</a>
            <a href="#" className="text-foreground hover:text-primary transition-colors">Kontakt</a>
          </nav>
          
          <Button variant="medical" className="hidden md:block">
            Za doktore
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <HeroSection />

      {/* Specialties */}
      <SpecialtiesSection />

      {/* Featured Doctors */}
      <FeaturedDoctors />

      {/* How It Works */}
      <section className="py-16 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Kako funkcionira
            </h2>
            <p className="text-xl text-muted-foreground">
              Jednostavan proces rezervacije u 3 koraka
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="p-8 text-center bg-gradient-card shadow-medium">
              <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-semibold mb-3">Pretražite doktore</h3>
              <p className="text-muted-foreground">
                Koristite našu pretragu da pronađete doktore po specijalnosti, lokaciji ili imenu
              </p>
            </Card>
            
            <Card className="p-8 text-center bg-gradient-card shadow-medium">
              <div className="w-16 h-16 bg-accent text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-semibold mb-3">Odaberite termin</h3>
              <p className="text-muted-foreground">
                Pregledajte dostupne termine i odaberite onaj koji vam odgovara
              </p>
            </Card>
            
            <Card className="p-8 text-center bg-gradient-card shadow-medium">
              <div className="w-16 h-16 bg-medical-success text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-semibold mb-3">Potvrdite rezervaciju</h3>
              <p className="text-muted-foreground">
                Dobijte potvrdu putem SMS-a ili poziva i dođite na vrijeme
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 px-4 bg-muted/10">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
                Potrebna vam je pomoć?
              </h2>
              <p className="text-xl text-muted-foreground mb-8">
                Naš tim je tu za vas 24/7. Kontaktirajte nas putem telefona, email-a ili dođite u naš ured.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold">Telefon podrška</p>
                    <p className="text-muted-foreground">+387 33 123 456</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-accent text-white rounded-full flex items-center justify-center">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold">Email podrška</p>
                    <p className="text-muted-foreground">podrska@medibih.ba</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-medical-success text-white rounded-full flex items-center justify-center">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold">Adresa ureda</p>
                    <p className="text-muted-foreground">Zmaja od Bosne bb, 71000 Sarajevo</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-medical-warning text-white rounded-full flex items-center justify-center">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold">Radno vrijeme</p>
                    <p className="text-muted-foreground">Ponedjeljak - Petak: 08:00 - 20:00</p>
                  </div>
                </div>
              </div>
            </div>
            
            <Card className="p-8 bg-gradient-card shadow-strong">
              <h3 className="text-2xl font-bold mb-6 text-foreground">Pošaljite nam poruku</h3>
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Vaše ime" 
                  className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <input 
                  type="email" 
                  placeholder="Email adresa" 
                  className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <textarea 
                  placeholder="Vaša poruka" 
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                ></textarea>
                <Button variant="medical" size="lg" className="w-full">
                  Pošaljite poruku
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-white text-primary rounded-lg flex items-center justify-center">
                  <span className="font-bold">M</span>
                </div>
                <span className="text-xl font-bold">MediBIH</span>
              </div>
              <p className="text-white/80">
                Vaš pouzdan partner za zdravstvene usluge u Bosni i Hercegovini
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Brzi linkovi</h4>
              <ul className="space-y-2 text-white/80">
                <li><a href="#" className="hover:text-white">Pretraga doktora</a></li>
                <li><a href="#" className="hover:text-white">Specijalnosti</a></li>
                <li><a href="#" className="hover:text-white">Hitna pomoć</a></li>
                <li><a href="#" className="hover:text-white">O nama</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Za doktore</h4>
              <ul className="space-y-2 text-white/80">
                <li><a href="#" className="hover:text-white">Registracija</a></li>
                <li><a href="#" className="hover:text-white">Prijava</a></li>
                <li><a href="#" className="hover:text-white">Upravljanje terminima</a></li>
                <li><a href="#" className="hover:text-white">Podrška</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Kontakt</h4>
              <ul className="space-y-2 text-white/80">
                <li>+387 33 123 456</li>
                <li>podrska@medibih.ba</li>
                <li>Zmaja od Bosne bb</li>
                <li>71000 Sarajevo, BiH</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-white/20 mt-8 pt-8 text-center text-white/60">
            <p>&copy; 2024 MediBIH. Sva prava zadržana.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;