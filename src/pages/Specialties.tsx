import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { specialtiesAPI, doctorsAPI } from '@/services/api';
import { Navbar } from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Stethoscope, ChevronRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

interface Specialty {
  id: number;
  naziv: string;
  opis?: string;
  parent_id?: number;
  children?: Specialty[];
  doctorCount?: number;
}

export default function Specialties() {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSpecialties();
  }, []);

  const fetchSpecialties = async () => {
    try {
      const [specialtiesResponse, doctorsResponse] = await Promise.all([
        specialtiesAPI.getAll(),
        doctorsAPI.getAll({ per_page: 1000 }) // Get all doctors without pagination for counting
      ]);

      const specialtiesData = specialtiesResponse.data || [];
      // Handle paginated response from doctors API
      const doctorsData = Array.isArray(doctorsResponse.data) 
        ? doctorsResponse.data 
        : (doctorsResponse.data?.data || []);

      const doctorCounts: { [key: string]: number } = {};
      doctorsData.forEach((doc: any) => {
        doctorCounts[doc.specijalnost] = (doctorCounts[doc.specijalnost] || 0) + 1;
      });

      // Organize specialties with counts
      const organized = organizeSpecialties(specialtiesData);
      const withCounts = organized.map(spec => ({
        ...spec,
        doctorCount: doctorCounts[spec.naziv] || 0
      }));

      setSpecialties(withCounts);
    } catch (error) {
      console.error('Error fetching specialties:', error);
    } finally {
      setLoading(false);
    }
  };

  const organizeSpecialties = (specs: any[]): Specialty[] => {
    const map: { [key: string]: Specialty } = {};
    const roots: Specialty[] = [];

    specs.forEach(spec => {
      map[spec.id] = { ...spec, children: [] };
    });

    specs.forEach(spec => {
      if (spec.parent_id && map[spec.parent_id]) {
        map[spec.parent_id].children?.push(map[spec.id]);
      } else {
        roots.push(map[spec.id]);
      }
    });

    return roots;
  };

  const handleSpecialtyClick = (specialtyName: string) => {
    navigate(`/?specialty=${encodeURIComponent(specialtyName)}`);
  };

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
    <>
      <Helmet>
        <title>Medicinske specijalnosti - MediBIH</title>
        <meta name="description" content="Pretražite sve medicinske specijalnosti dostupne u BiH. Pronađite doktore po specijalnosti - kardiologija, pedijatrija, neurologija i više." />
        <link rel="canonical" href={window.location.href} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />
        
        <main className="max-w-7xl mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Stethoscope className="h-10 w-10 text-primary" />
              <h1 className="text-4xl font-bold text-foreground">Medicinske specijalnosti</h1>
            </div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Pretražite sve medicinske specijalnosti i pronađite pravog stručnjaka za vaše potrebe
            </p>
          </div>

          {/* Specialties Grid */}
          <div className="space-y-8">
            {specialties.map(category => (
              <div key={category.id}>
                <h2 className="text-2xl font-bold mb-4 text-foreground">{category.naziv}</h2>
                {category.opis && (
                  <p className="text-muted-foreground mb-4">{category.opis}</p>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Main Category Card */}
                  <Card 
                    className="p-6 hover:shadow-medium transition-all cursor-pointer group"
                    onClick={() => handleSpecialtyClick(category.naziv)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                        {category.naziv}
                      </h3>
                      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                    {category.doctorCount !== undefined && category.doctorCount > 0 && (
                      <Badge variant="secondary">
                        {category.doctorCount} {category.doctorCount === 1 ? 'doktor' : 'doktora'}
                      </Badge>
                    )}
                  </Card>

                  {/* Sub-specialties */}
                  {category.children?.map(subspec => (
                    <Card 
                      key={subspec.id}
                      className="p-6 hover:shadow-medium transition-all cursor-pointer group"
                      onClick={() => handleSpecialtyClick(subspec.naziv)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold group-hover:text-primary transition-colors">
                          {subspec.naziv}
                        </h3>
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      </div>
                      {subspec.opis && (
                        <p className="text-sm text-muted-foreground mb-2">{subspec.opis}</p>
                      )}
                      {subspec.doctorCount !== undefined && subspec.doctorCount > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {subspec.doctorCount} {subspec.doctorCount === 1 ? 'doktor' : 'doktora'}
                        </Badge>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {specialties.length === 0 && (
            <div className="text-center py-16">
              <Stethoscope className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Nema dostupnih specijalnosti
              </h3>
              <p className="text-muted-foreground">
                Trenutno nema aktivnih specijalnosti u sistemu
              </p>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
