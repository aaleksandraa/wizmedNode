import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DoctorCard } from "@/components/DoctorCard";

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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFeaturedDoctors() {
      try {
        const { data, error } = await supabase
          .from('doktori')
          .select('*')
          .order('ocjena', { ascending: false })
          .limit(3);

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
      } catch (error) {
        console.error('Error fetching doctors:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchFeaturedDoctors();
  }, []);

  if (loading) {
    return (
      <section className="py-16 px-4 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Izdvojeni doktori
            </h2>
            <p className="text-xl text-muted-foreground">
              Najcjenjeniji stručnjaci sa najvišim ocjenama pacijenata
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
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Izdvojeni doktori
          </h2>
          <p className="text-xl text-muted-foreground">
            Najcjenjeniji stručnjaci sa najvišim ocjenama pacijenata
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      </div>
    </section>
  );
}