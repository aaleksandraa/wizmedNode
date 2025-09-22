import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Settings, Clock, DollarSign, Building, Image, Plus, Edit, Trash2, Save } from 'lucide-react';
import { format } from 'date-fns';

interface DoctorProfile {
  id: string;
  ime: string;
  prezime: string;
  specijalnost: string;
  telefon: string;
  email?: string;
  grad: string;
  lokacija: string;
  opis?: string;
  klinika_naziv?: string;
  klinika_adresa?: string;
  radno_vrijeme?: any;
  pauze?: any;
  odmori?: any;
  prihvata_online?: boolean;
}

interface Service {
  id: string;
  naziv: string;
  cijena: number;
  trajanje_minuti: number;
  opis?: string;
  aktivan: boolean;
}

interface Appointment {
  id: string;
  datum_vrijeme: string;
  razlog: string;
  napomene?: string;
  status: string;
  user: {
    ime?: string;
    prezime?: string;
  };
}

export default function DoctorDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDoctor, setIsDoctor] = useState(false);
  const [showAddService, setShowAddService] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  const [newService, setNewService] = useState({
    naziv: '',
    cijena: null as number | null,
    trajanje_minuti: 30,
    opis: '',
    aktivan: true
  });

  const [workingHours, setWorkingHours] = useState({
    ponedjeljak: { radi: true, od: '08:00', do: '16:00' },
    utorak: { radi: true, od: '08:00', do: '16:00' },
    srijeda: { radi: true, od: '08:00', do: '16:00' },
    cetvrtak: { radi: true, od: '08:00', do: '16:00' },
    petak: { radi: true, od: '08:00', do: '16:00' },
    subota: { radi: false, od: '08:00', do: '16:00' },
    nedjelja: { radi: false, od: '08:00', do: '16:00' }
  });

  useEffect(() => {
    if (user) {
      checkDoctorStatus();
    }
  }, [user]);

  useEffect(() => {
    if (isDoctor) {
      fetchDoctorData();
    }
  }, [isDoctor]);

  const checkDoctorStatus = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (data?.role === 'doctor') {
      setIsDoctor(true);
    } else {
      setLoading(false);
    }
  };

  const fetchDoctorData = async () => {
    await Promise.all([
      fetchDoctorProfile(),
      fetchServices(),
      fetchAppointments()
    ]);
    setLoading(false);
  };

  const fetchDoctorProfile = async () => {
    if (!user?.email) return;

    const { data, error } = await supabase
      .from('doktori')
      .select('*')
      .eq('email', user.email)
      .single();

    if (data && !error) {
      setProfile(data);
      if (data.radno_vrijeme && typeof data.radno_vrijeme === 'object') {
        setWorkingHours(data.radno_vrijeme as any);
      }
    }
  };

  const fetchServices = async () => {
    if (!user?.email) return;

    const { data: doctorData } = await supabase
      .from('doktori')
      .select('id')
      .eq('email', user.email)
      .single();

    if (doctorData) {
      const { data, error } = await supabase
        .from('usluge')
        .select('*')
        .eq('doktor_id', doctorData.id)
        .order('created_at', { ascending: false });

      if (data && !error) {
        setServices(data);
      }
    }
  };

  const fetchAppointments = async () => {
    if (!user?.email) return;

    const { data: doctorData } = await supabase
      .from('doktori')
      .select('id')
      .eq('email', user.email)
      .single();

    if (doctorData) {
      const { data, error } = await supabase
        .from('termini')
        .select(`
          *,
          profiles!termini_user_id_fkey(ime, prezime)
        `)
        .eq('doktor_id', doctorData.id)
        .order('datum_vrijeme', { ascending: true });

      if (data && !error) {
        const formattedAppointments = data.map(apt => ({
          ...apt,
          user: apt.profiles || {}
        }));
        setAppointments(formattedAppointments);
      }
    }
  };

  const updateProfile = async () => {
    if (!profile || !user?.email) return;

    const updateData = {
      ...profile,
      radno_vrijeme: workingHours
    };

    const { error } = await supabase
      .from('doktori')
      .update(updateData)
      .eq('email', user.email);

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće ažurirati profil",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Profil je uspješno ažuriran"
      });
      setEditingProfile(false);
      fetchDoctorProfile();
    }
  };

  const addService = async () => {
    if (!profile) return;

    const { error } = await supabase
      .from('usluge')
      .insert({
        doktor_id: profile.id,
        ...newService
      });

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće dodati uslugu",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Usluga je uspješno dodana"
      });
      setShowAddService(false);
      setNewService({
        naziv: '',
        cijena: null,
        trajanje_minuti: 30,
        opis: '',
        aktivan: true
      });
      fetchServices();
    }
  };

  const deleteService = async (serviceId: string) => {
    const { error } = await supabase
      .from('usluge')
      .delete()
      .eq('id', serviceId);

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće obrisati uslugu",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Usluga je uspješno obrisana"
      });
      fetchServices();
    }
  };

  const updateAppointmentStatus = async (appointmentId: string, newStatus: string) => {
    const { error } = await supabase
      .from('termini')
      .update({ status: newStatus })
      .eq('id', appointmentId);

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće ažurirati status termina",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Status termina je ažuriran"
      });
      fetchAppointments();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Učitavanje...</p>
        </div>
      </div>
    );
  }

  if (!isDoctor) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-destructive">Nema dozvole</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground">
              Nemate dozvolu za pristup ovoj stranici. Samo doktori mogu pristupiti dashboard-u.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-warning">Profil nije pronađen</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground">
              Vaš profil doktora nije pronađen. Kontaktirajte administratora.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Dashboard za doktore</h1>
          <p className="text-muted-foreground">
            Dobro došli, Dr. {profile.ime} {profile.prezime}
          </p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">Profil</TabsTrigger>
            <TabsTrigger value="services">Usluge</TabsTrigger>
            <TabsTrigger value="appointments">Termini</TabsTrigger>
            <TabsTrigger value="schedule">Raspored</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Profil doktora
                  </CardTitle>
                  <Button
                    onClick={() => setEditingProfile(!editingProfile)}
                    variant="outline"
                  >
                    {editingProfile ? 'Otkaži' : 'Uredi'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {editingProfile ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Ime</Label>
                        <Input
                          value={profile.ime}
                          onChange={(e) => setProfile({...profile, ime: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label>Prezime</Label>
                        <Input
                          value={profile.prezime}
                          onChange={(e) => setProfile({...profile, prezime: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Specijalnost</Label>
                      <Input
                        value={profile.specijalnost}
                        onChange={(e) => setProfile({...profile, specijalnost: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Grad</Label>
                        <Input
                          value={profile.grad}
                          onChange={(e) => setProfile({...profile, grad: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label>Lokacija</Label>
                        <Input
                          value={profile.lokacija}
                          onChange={(e) => setProfile({...profile, lokacija: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Naziv klinike</Label>
                        <Input
                          value={profile.klinika_naziv || ''}
                          onChange={(e) => setProfile({...profile, klinika_naziv: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label>Adresa klinike</Label>
                        <Input
                          value={profile.klinika_adresa || ''}
                          onChange={(e) => setProfile({...profile, klinika_adresa: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Opis</Label>
                      <Textarea
                        value={profile.opis || ''}
                        onChange={(e) => setProfile({...profile, opis: e.target.value})}
                        rows={3}
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={profile.prihvata_online}
                        onCheckedChange={(checked) => setProfile({...profile, prihvata_online: checked})}
                      />
                      <Label>Prihvata online rezervacije</Label>
                    </div>
                    <Button onClick={updateProfile} className="w-full">
                      <Save className="w-4 h-4 mr-2" />
                      Sačuvaj izmjene
                    </Button>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">Ime i prezime</Label>
                        <p className="font-medium">{profile.ime} {profile.prezime}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Specijalnost</Label>
                        <p className="font-medium">{profile.specijalnost}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">Grad</Label>
                        <p className="font-medium">{profile.grad}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Lokacija</Label>
                        <p className="font-medium">{profile.lokacija}</p>
                      </div>
                    </div>
                    {profile.klinika_naziv && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm text-muted-foreground">Klinika</Label>
                          <p className="font-medium">{profile.klinika_naziv}</p>
                        </div>
                        <div>
                          <Label className="text-sm text-muted-foreground">Adresa klinike</Label>
                          <p className="font-medium">{profile.klinika_adresa}</p>
                        </div>
                      </div>
                    )}
                    {profile.opis && (
                      <div>
                        <Label className="text-sm text-muted-foreground">Opis</Label>
                        <p className="font-medium">{profile.opis}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-sm text-muted-foreground">Online rezervacije</Label>
                      <Badge variant={profile.prihvata_online ? "default" : "secondary"}>
                        {profile.prihvata_online ? "Aktivne" : "Neaktivne"}
                      </Badge>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="services">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Vaše usluge</h2>
                <Dialog open={showAddService} onOpenChange={setShowAddService}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Dodaj uslugu
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Dodaj novu uslugu</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Naziv usluge</Label>
                        <Input
                          value={newService.naziv}
                          onChange={(e) => setNewService({...newService, naziv: e.target.value})}
                          placeholder="Npr. Pregled"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Cijena (KM) - opcionalno</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={newService.cijena || ''}
                            onChange={(e) => setNewService({...newService, cijena: e.target.value ? parseFloat(e.target.value) : null})}
                            placeholder="Ostavite prazno ako ne želite prikazati cijenu"
                          />
                        </div>
                        <div>
                          <Label>Trajanje (minuti)</Label>
                          <Input
                            type="number"
                            value={newService.trajanje_minuti}
                            onChange={(e) => setNewService({...newService, trajanje_minuti: parseInt(e.target.value) || 30})}
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Opis usluge</Label>
                        <Textarea
                          value={newService.opis}
                          onChange={(e) => setNewService({...newService, opis: e.target.value})}
                          rows={3}
                        />
                      </div>
                      <Button onClick={addService} className="w-full">
                        Dodaj uslugu
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((service) => (
                  <Card key={service.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{service.naziv}</CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteService(service.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {service.cijena && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Cijena:</span>
                            <span className="font-medium">{service.cijena} KM</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Trajanje:</span>
                          <span className="font-medium">{service.trajanje_minuti} min</span>
                        </div>
                        {service.opis && (
                          <div>
                            <span className="text-sm text-muted-foreground">Opis:</span>
                            <p className="text-sm mt-1">{service.opis}</p>
                          </div>
                        )}
                        <Badge variant={service.aktivan ? "default" : "secondary"}>
                          {service.aktivan ? "Aktivna" : "Neaktivna"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="appointments">
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Vaši termini</h2>
              
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <Card key={appointment.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-4">
                            <h3 className="font-semibold">
                              {appointment.user.ime} {appointment.user.prezime}
                            </h3>
                            <Badge variant={
                              appointment.status === 'zakazan' ? 'default' :
                              appointment.status === 'potvrdjen' ? 'default' :
                              appointment.status === 'otkazan' ? 'destructive' :
                              'secondary'
                            }>
                              {appointment.status}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4 inline mr-1" />
                            {format(new Date(appointment.datum_vrijeme), 'dd.MM.yyyy HH:mm')}
                          </div>
                          <p className="text-sm">
                            <strong>Razlog:</strong> {appointment.razlog}
                          </p>
                          {appointment.napomene && (
                            <p className="text-sm">
                              <strong>Napomene:</strong> {appointment.napomene}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateAppointmentStatus(appointment.id, 'potvrdjen')}
                          >
                            Potvrdi
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => updateAppointmentStatus(appointment.id, 'otkazan')}
                          >
                            Otkaži
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {appointments.length === 0 && (
                  <Card>
                    <CardContent className="p-6 text-center">
                      <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Nemate zakazanih termina</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="schedule">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Radno vrijeme
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(workingHours).map(([day, schedule]) => (
                    <div key={day} className="flex items-center justify-between border-b pb-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-24">
                          <Label className="capitalize">{day}</Label>
                        </div>
                        <Switch
                          checked={schedule.radi}
                          onCheckedChange={(checked) => 
                            setWorkingHours({
                              ...workingHours,
                              [day]: { ...schedule, radi: checked }
                            })
                          }
                        />
                      </div>
                      
                      {schedule.radi && (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="time"
                            value={schedule.od}
                            onChange={(e) => 
                              setWorkingHours({
                                ...workingHours,
                                [day]: { ...schedule, od: e.target.value }
                              })
                            }
                            className="w-24"
                          />
                          <span className="text-muted-foreground">do</span>
                          <Input
                            type="time"
                            value={schedule.do}
                            onChange={(e) => 
                              setWorkingHours({
                                ...workingHours,
                                [day]: { ...schedule, do: e.target.value }
                              })
                            }
                            className="w-24"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                  
                  <Button
                    onClick={updateProfile}
                    className="w-full mt-6"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Sačuvaj raspored
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}