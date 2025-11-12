import { useState, useEffect } from 'react';
import { clinicsAPI, specialtiesAPI } from '@/services/api';
import { Navbar } from '@/components/Navbar';
import { ClinicCard } from '@/components/ClinicCard';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building2, Search, MapPin, Navigation } from 'lucide-react';

interface Clinic {
  id: number;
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
  latitude?: number;
  longitude?: number;
  slug?: string;
}

export default function Clinics() {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [filteredClinics, setFilteredClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [userLocation, setUserLocation] = useState<{lat: number; lng: number} | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  useEffect(() => {
    fetchClinics();
    fetchSpecialties();
  }, []);

  useEffect(() => {
    filterClinics();
  }, [clinics, searchTerm, selectedCity, selectedSpecialty, userLocation]);

  const fetchClinics = async () => {
    try {
      const response = await clinicsAPI.getAll();
      const clinicsList = Array.isArray(response.data) 
        ? response.data 
        : (response.data?.data || []);
      setClinics(clinicsList);
    } catch (error) {
      console.error('Error fetching clinics:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecialties = async () => {
    try {
      const response = await specialtiesAPI.getAll();
      setSpecialties(response.data || []);
    } catch (error) {
      console.error('Error fetching specialties:', error);
    }
  };

  const getUserLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Nije moguće pristupiti vašoj lokaciji. Molimo dozvolite pristup lokaciji u podešavanjima browsera.');
        }
      );
    } else {
      alert('Vaš browser ne podržava geolokaciju.');
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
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

    if (selectedSpecialty && selectedSpecialty !== 'all') {
      // Filter by specialty - would need clinic.specijalnosti data from backend
      // For now, this is a placeholder
    }

    // Sort by distance if user location is available
    if (userLocation) {
      filtered = filtered
        .filter(clinic => clinic.latitude && clinic.longitude)
        .map(clinic => ({
          ...clinic,
          distance: calculateDistance(
            userLocation.lat,
            userLocation.lng,
            clinic.latitude!,
            clinic.longitude!
          )
        }))
        .sort((a, b) => (a.distance || 0) - (b.distance || 0));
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
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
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

            <Select value={selectedSpecialty} onValueChange={setSelectedSpecialty}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Sve specijalnosti" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Sve specijalnosti</SelectItem>
                {specialties.map(spec => (
                  <SelectItem key={spec.id} value={spec.naziv}>
                    {spec.naziv}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button 
              onClick={getUserLocation}
              variant="outline"
              className="w-full md:w-auto"
            >
              <Navigation className="h-4 w-4 mr-2" />
              Blizu mene
            </Button>
          </div>
        </div>

        {/* Results */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-muted-foreground">
            Pronađeno {filteredClinics.length} od {clinics.length} klinika
            {userLocation && ' • Sortirano po udaljenosti'}
          </p>
        </div>

        {/* View Tabs */}
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'list' | 'map')} className="space-y-6">
          <TabsList className="grid w-full max-w-[400px] grid-cols-2">
            <TabsTrigger value="list">
              <Building2 className="h-4 w-4 mr-2" />
              Lista
            </TabsTrigger>
            <TabsTrigger value="map">
              <MapPin className="h-4 w-4 mr-2" />
              Mapa
            </TabsTrigger>
          </TabsList>

          {/* List View */}
          <TabsContent value="list">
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
          </TabsContent>

          {/* Map View */}
          <TabsContent value="map">
            <div className="bg-muted/30 rounded-lg p-8 text-center min-h-[500px] flex flex-col items-center justify-center">
              <MapPin className="h-16 w-16 mx-auto mb-4 text-primary" />
              <p className="text-lg font-medium mb-2">Prikaz mape</p>
              <p className="text-muted-foreground mb-4">
                Mapa sa lokacijama klinika će biti dostupna uskoro.
              </p>
              <p className="text-sm text-muted-foreground">
                Za sada možete koristiti list view da vidite sve klinike.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
