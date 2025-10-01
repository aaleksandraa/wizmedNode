import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { DoctorCard } from "@/components/DoctorCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter } from "lucide-react";

interface Doctor {
  id: string;
  ime: string;
  prezime: string;
  specijalnost: string;
  ocjena: number;
  broj_ocjena: number;
  lokacija: string;
  grad: string;
  telefon: string;
  prihvata_online: boolean;
}

interface DoctorCardProps {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  location: string;
  nextAvailable: string;
  phone: string;
  image: string;
  acceptsOnline: boolean;
}

export function FeaturedDoctors() {
  const [doctors, setDoctors] = useState<DoctorCardProps[]>([]);
  const [filteredDoctors, setFilteredDoctors] = useState<DoctorCardProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchFeaturedDoctors();
  }, []);

  useEffect(() => {
    const specialtyParam = searchParams.get('specialty');
    if (specialtyParam) {
      setSelectedSpecialty(specialtyParam);
    }
  }, [searchParams]);

  useEffect(() => {
    filterDoctors();
  }, [doctors, searchTerm, selectedSpecialty, selectedCity]);

  async function fetchFeaturedDoctors() {
    try {
      const { data, error } = await supabase
        .from('doktori')
        .select('*')
        .order('ocjena', { ascending: false });

      if (error) throw error;

      const formattedDoctors: DoctorCardProps[] = (data || []).map(doctor => ({
        id: doctor.id,
        name: `${doctor.ime} ${doctor.prezime}`,
        specialty: doctor.specijalnost,
        rating: doctor.ocjena || 0,
        reviewCount: doctor.broj_ocjena || 0,
        location: doctor.grad,
        nextAvailable: "Dostupno",
        phone: doctor.telefon,
        image: "/placeholder.svg",
        acceptsOnline: doctor.prihvata_online
      }));

      setDoctors(formattedDoctors);
      setFilteredDoctors(formattedDoctors);

      // Extract unique specialties and cities
      const uniqueSpecs = [...new Set(formattedDoctors.map(d => d.specialty))];
      const uniqueCities = [...new Set(formattedDoctors.map(d => d.location))];
      setSpecialties(uniqueSpecs);
      setCities(uniqueCities);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  }

  function filterDoctors() {
    let filtered = doctors;

    if (searchTerm) {
      filtered = filtered.filter(doctor =>
        doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedSpecialty && selectedSpecialty !== 'all') {
      filtered = filtered.filter(doctor => doctor.specialty === selectedSpecialty);
    }

    if (selectedCity && selectedCity !== 'all') {
      filtered = filtered.filter(doctor => doctor.location === selectedCity);
    }

    setFilteredDoctors(filtered);
  }

  if (loading) {
    return (
      <section className="py-16 px-4 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Pronađite svog doktora
            </h2>
            <p className="text-xl text-muted-foreground">
              Pretražite po specijalnosti, gradu ili imenu
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-card rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-4 bg-muted/20">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Pronađite svog doktora
          </h2>
          <p className="text-xl text-muted-foreground">
            Pretražite po specijalnosti, gradu ili imenu
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pretražite po imenu ili specijalnosti..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
              <SelectTrigger>
                <SelectValue placeholder="Sve specijalnosti" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Sve specijalnosti</SelectItem>
                {specialties.map(spec => (
                  <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger>
                <SelectValue placeholder="Svi gradovi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Svi gradovi</SelectItem>
                {cities.map(city => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results count */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            Pronađeno {filteredDoctors.length} od {doctors.length} doktora
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredDoctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>

        {filteredDoctors.length === 0 && (
          <div className="text-center py-16">
            <Filter className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Nema rezultata
            </h3>
            <p className="text-muted-foreground">
              Probajte sa drugim kriterijumima pretrage
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
