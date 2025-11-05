import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, User, Phone, FileText, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

interface Appointment {
  id: string;
  datum_vrijeme: string;
  razlog: string;
  napomene?: string;
  status: string;
  doktor: {
    ime: string;
    prezime: string;
    specijalnost: string;
    telefon: string;
    lokacija: string;
  };
}

interface Profile {
  ime?: string;
  prezime?: string;
  role?: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchAppointments();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from('profiles')
      .select('ime, prezime, role')
      .eq('user_id', user.id)
      .single();
    
    setProfile(data);
  };

  const fetchAppointments = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('termini')
      .select(`
        id,
        datum_vrijeme,
        razlog,
        napomene,
        status,
        doktori (
          ime,
          prezime,
          specijalnost,
          telefon,
          lokacija
        )
      `)
      .eq('user_id', user.id)
      .order('datum_vrijeme', { ascending: true });

    if (error) {
      console.error('Error fetching appointments:', error);
    } else {
      setAppointments(data?.map(appointment => ({
        ...appointment,
        doktor: appointment.doktori
      })) || []);
    }
    setLoading(false);
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'zakazan': return 'default';
      case 'potvrden': return 'secondary';
      case 'zavrshen': return 'outline';
      case 'otkazan': return 'destructive';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'zakazan': return 'Zakazan';
      case 'potvrden': return 'Potvrđen';
      case 'zavrshen': return 'Završen';
      case 'otkazan': return 'Otkazan';
      default: return status;
    }
  };

  const cancelAppointment = async (appointmentId: string) => {
    const { error } = await supabase
      .from('termini')
      .update({ status: 'otkazan' })
      .eq('id', appointmentId);

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće otkazati termin",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Termin je uspješno otkazan"
      });
      fetchAppointments();
    }
  };

  const canCancelAppointment = (status: string) => {
    return status !== 'otkazan' && status !== 'zavrshen';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-64 mb-8"></div>
            <div className="grid gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-hero py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 text-white">
            <User className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-bold">
                Dobrodošli, {profile?.ime} {profile?.prezime}
              </h1>
              <p className="text-white/80">Vaš healthcare dashboard</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-foreground">Vaši termini</h2>
          <Link to="/">
            <Button variant="medical">
              <Calendar className="w-4 h-4 mr-2" />
              Zakaži novi termin
            </Button>
          </Link>
        </div>

        {appointments.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Nemate zakazane termine</h3>
              <p className="text-muted-foreground mb-6">
                Pronađite doktora i zakažite svoj prvi termin
              </p>
              <Link to="/">
                <Button variant="medical">Pronađi doktora</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {appointments.map((appointment) => (
              <Card key={appointment.id} className="shadow-medium hover:shadow-strong transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">
                        Dr. {appointment.doktor.ime} {appointment.doktor.prezime}
                      </CardTitle>
                      <p className="text-muted-foreground">{appointment.doktor.specijalnost}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusVariant(appointment.status)}>
                        {getStatusText(appointment.status)}
                      </Badge>
                      {canCancelAppointment(appointment.status) && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => cancelAppointment(appointment.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Otkaži
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{format(new Date(appointment.datum_vrijeme), 'dd.MM.yyyy.')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{format(new Date(appointment.datum_vrijeme), 'HH:mm')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span>{appointment.doktor.lokacija}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-primary" />
                        <span>{appointment.doktor.telefon}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-2 text-sm">
                        <FileText className="w-4 h-4 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">Razlog posjete:</p>
                          <p className="text-muted-foreground">{appointment.razlog}</p>
                        </div>
                      </div>
                      {appointment.napomene && (
                        <div className="flex items-start gap-2 text-sm">
                          <FileText className="w-4 h-4 text-primary mt-0.5" />
                          <div>
                            <p className="font-medium">Napomene:</p>
                            <p className="text-muted-foreground">{appointment.napomene}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}