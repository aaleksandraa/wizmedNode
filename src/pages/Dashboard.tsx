import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, MapPin, User, Phone, FileText, X, CalendarClock, Star, CheckCircle2, XCircle, History } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, isPast, isFuture } from 'date-fns';
import { Link } from 'react-router-dom';
import { TimeSlotPicker } from '@/components/TimeSlotPicker';
import { RateAppointmentDialog } from '@/components/RateAppointmentDialog';

interface Appointment {
  id: string;
  datum_vrijeme: string;
  razlog: string;
  napomene?: string;
  status: string;
  doktor_id: string;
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
  
  // Reschedule dialog state
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleAppointment, setRescheduleAppointment] = useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState<Date | null>(null);
  const [newTime, setNewTime] = useState<string>('');
  const [doctorData, setDoctorData] = useState<any>(null);
  const [bookedSlots, setBookedSlots] = useState<Array<{ datum_vrijeme: string; trajanje_minuti: number }>>([]);
  
  // Rating dialog state
  const [showRating, setShowRating] = useState(false);
  const [ratingAppointment, setRatingAppointment] = useState<Appointment | null>(null);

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
        doktor_id,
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

  const openReschedule = async (appointment: Appointment) => {
    setRescheduleAppointment(appointment);
    setNewDate(null);
    setNewTime('');
    
    // Fetch doctor data
    const { data: doctor } = await supabase
      .from('doktori')
      .select('*')
      .eq('id', appointment.doktor_id)
      .single();
    
    if (doctor) {
      setDoctorData(doctor);
      
      // Fetch booked slots for this doctor
      const { data: slots } = await supabase
        .from('termini')
        .select('datum_vrijeme, trajanje_minuti')
        .eq('doktor_id', appointment.doktor_id)
        .neq('id', appointment.id) // Exclude current appointment
        .in('status', ['zakazan', 'potvrdjen']);
      
      setBookedSlots(slots || []);
    }
    
    setShowReschedule(true);
  };

  const handleReschedule = async () => {
    if (!rescheduleAppointment || !newDate || !newTime) {
      toast({
        title: "Greška",
        description: "Morate odabrati novi datum i vrijeme",
        variant: "destructive"
      });
      return;
    }

    const [hours, minutes] = newTime.split(':');
    const newDateTime = new Date(newDate);
    newDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const { error } = await supabase
      .from('termini')
      .update({ 
        datum_vrijeme: newDateTime.toISOString(),
        status: 'zakazan' // Reset status to scheduled
      })
      .eq('id', rescheduleAppointment.id);

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće promijeniti termin",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Termin je uspješno promijenjen"
      });
      setShowReschedule(false);
      setRescheduleAppointment(null);
      fetchAppointments();
    }
  };

  const openRatingDialog = (appointment: Appointment) => {
    setRatingAppointment(appointment);
    setShowRating(true);
  };

  const getFilteredAppointments = (filter: 'upcoming' | 'past' | 'cancelled') => {
    const now = new Date();
    
    switch (filter) {
      case 'upcoming':
        return appointments.filter(apt => 
          (apt.status === 'zakazan' || apt.status === 'potvrden') && 
          isFuture(new Date(apt.datum_vrijeme))
        );
      case 'past':
        return appointments.filter(apt => 
          apt.status === 'zavrshen' || 
          (isPast(new Date(apt.datum_vrijeme)) && apt.status !== 'otkazan')
        );
      case 'cancelled':
        return appointments.filter(apt => apt.status === 'otkazan');
      default:
        return appointments;
    }
  };

  const upcomingCount = getFilteredAppointments('upcoming').length;
  const pastCount = getFilteredAppointments('past').length;
  const cancelledCount = getFilteredAppointments('cancelled').length;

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
          <Tabs defaultValue="upcoming" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="upcoming" className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Nadolazeći ({upcomingCount})
              </TabsTrigger>
              <TabsTrigger value="past" className="flex items-center gap-2">
                <History className="w-4 h-4" />
                Prošli ({pastCount})
              </TabsTrigger>
              <TabsTrigger value="cancelled" className="flex items-center gap-2">
                <XCircle className="w-4 h-4" />
                Otkazani ({cancelledCount})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming">
              {upcomingCount === 0 ? (
                <Card className="text-center py-12">
                  <CardContent>
                    <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Nemate nadolazećih termina</h3>
                    <p className="text-muted-foreground mb-6">
                      Zakažite novi termin kod svog doktora
                    </p>
                    <Link to="/">
                      <Button variant="medical">Zakaži termin</Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6">
                  {getFilteredAppointments('upcoming').map((appointment) => (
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
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openReschedule(appointment)}
                                >
                                  <CalendarClock className="w-4 h-4 mr-1" />
                                  Promijeni
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => cancelAppointment(appointment.id)}
                                  className="text-destructive hover:text-destructive"
                                >
                                  <X className="w-4 h-4 mr-1" />
                                  Otkaži
                                </Button>
                              </>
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
            </TabsContent>

            <TabsContent value="past">
              {pastCount === 0 ? (
                <Card className="text-center py-12">
                  <CardContent>
                    <History className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Nemate prošlih termina</h3>
                    <p className="text-muted-foreground">
                      Vaši završeni termini će se prikazati ovdje
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6">
                  {getFilteredAppointments('past').map((appointment) => (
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
                            {appointment.status === 'zavrshen' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openRatingDialog(appointment)}
                                className="text-yellow-600 hover:text-yellow-700"
                              >
                                <Star className="w-4 h-4 mr-1" />
                                Ocijenite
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
            </TabsContent>

            <TabsContent value="cancelled">
              {cancelledCount === 0 ? (
                <Card className="text-center py-12">
                  <CardContent>
                    <XCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Nemate otkazanih termina</h3>
                    <p className="text-muted-foreground">
                      Vaši otkazani termini će se prikazati ovdje
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6">
                  {getFilteredAppointments('cancelled').map((appointment) => (
                    <Card key={appointment.id} className="shadow-medium hover:shadow-strong transition-shadow opacity-75">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-xl">
                              Dr. {appointment.doktor.ime} {appointment.doktor.prezime}
                            </CardTitle>
                            <p className="text-muted-foreground">{appointment.doktor.specijalnost}</p>
                          </div>
                          <Badge variant={getStatusVariant(appointment.status)}>
                            {getStatusText(appointment.status)}
                          </Badge>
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
            </TabsContent>
          </Tabs>
        )}
      </div>

      {/* Reschedule Dialog */}
      <Dialog open={showReschedule} onOpenChange={setShowReschedule}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Promijeni termin</DialogTitle>
          </DialogHeader>
          
          {rescheduleAppointment && doctorData && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Trenutni termin:</p>
                <p className="font-semibold">
                  {format(new Date(rescheduleAppointment.datum_vrijeme), 'dd.MM.yyyy. HH:mm')}
                </p>
                <p className="text-sm mt-2">
                  Dr. {rescheduleAppointment.doktor.ime} {rescheduleAppointment.doktor.prezime}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Odaberite novi datum i vrijeme:</h3>
                <TimeSlotPicker
                  selectedDate={newDate}
                  selectedTime={newTime}
                  onDateSelect={setNewDate}
                  onTimeSelect={setNewTime}
                  workingHours={doctorData.radno_vrijeme || {}}
                  breaks={doctorData.pauze || []}
                  holidays={doctorData.odmori || []}
                  bookedSlots={bookedSlots}
                  slotDuration={doctorData.slot_trajanje_minuti || 30}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleReschedule}
                  disabled={!newDate || !newTime}
                  className="flex-1"
                >
                  Potvrdi novu rezervaciju
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowReschedule(false)}
                  className="flex-1"
                >
                  Otkaži
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Rating Dialog */}
      {ratingAppointment && user && (
        <RateAppointmentDialog
          open={showRating}
          onOpenChange={setShowRating}
          doctorId={ratingAppointment.doktor_id}
          doctorName={`Dr. ${ratingAppointment.doktor.ime} ${ratingAppointment.doktor.prezime}`}
          userId={user.id}
          appointmentId={ratingAppointment.id}
          onSuccess={fetchAppointments}
        />
      )}
    </div>
  );
}