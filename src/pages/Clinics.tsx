import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { ClinicCard } from '@/components/ClinicCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2, Search } from 'lucide-react';

interface Clinic {
  id: string;
  naziv: string;
  opis?: string;
  adresa: string;
  grad: string;
  telefon: string;
  email?: string;
  website?: string;
  slike: any[];
  radno_vrijeme: any;
  doktori?: any[];
}

export default function Clinics() {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [filteredClinics, setFilteredClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('');

  useEffect(() => {
    fetchClinics();
  }, []);

  useEffect(() => {
    filterClinics();
  }, [clinics, searchTerm, selectedCity]);

  const fetchClinics = async () => {
    try {
      const { data: clinicsData, error } = await supabase
        .from('klinike')
        .select(`
          *,
          doktori (
            id,
            ime,
            prezime,
            specijalnost,
            email
          )
        `)
        .eq('aktivan', true);

      if (error) throw error;

      setClinics(clinicsData as any[] || []);
    } catch (error) {
      console.error('Error fetching clinics:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterClinics = () => {
    let filtered = clinics;

    if (searchTerm) {
      filtered = filtered.filter(clinic =>
        clinic.naziv.toLowerCase().includes(searchTerm.toLowerCase()) ||
        clinic.opis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        clinic.adresa.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCity && selectedCity !== 'all') {
      filtered = filtered.filter(clinic => clinic.grad === selectedCity);
    }

    setFilteredClinics(filtered);
  };

  const uniqueCities = [...new Set(clinics.map(clinic => clinic.grad))];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Building2 className="h-10 w-10 text-primary" />
            <h1 className="text-4xl font-bold text-foreground">Naše klinike</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Pronađite najbližu kliniku sa stručnim osobljem i modernom opremom
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pretražite klinike..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={selectedCity} onValueChange={setSelectedCity}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Svi gradovi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Svi gradovi</SelectItem>
              {uniqueCities.filter(city => city && city.trim() !== '').map(city => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Results */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            Pronađeno {filteredClinics.length} od {clinics.length} klinika
          </p>
        </div>

        {/* Clinics Grid */}
        {filteredClinics.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredClinics.map(clinic => (
              <ClinicCard key={clinic.id} clinic={clinic} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Building2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Nema rezultata
            </h3>
            <p className="text-muted-foreground">
              Probajte sa drugim kriterijumima pretrage
            </p>
          </div>
        )}
      </main>
    </div>
  );
}