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
import { AddAppointmentForm } from '@/components/AddAppointmentForm';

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
  slot_trajanje_minuti?: number;
  prihvata_ostalo?: boolean;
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
  user_id?: string | null;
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
  const [showAddAppointment, setShowAddAppointment] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  const [newService, setNewService] = useState({
    naziv: '',
    cijena: null as number | null,
    trajanje_minuti: 30,
    opis: '',
    aktivan: true
  });

  // Service edit dialog state
  const [showEditService, setShowEditService] = useState(false);
  const [editingServiceData, setEditingServiceData] = useState<Service | null>(null);

  const [workingHours, setWorkingHours] = useState({
    ponedjeljak: { radi: true, od: '08:00', do: '16:00' },
    utorak: { radi: true, od: '08:00', do: '16:00' },
    srijeda: { radi: true, od: '08:00', do: '16:00' },
    cetvrtak: { radi: true, od: '08:00', do: '16:00' },
    petak: { radi: true, od: '08:00', do: '16:00' },
    subota: { radi: false, od: '08:00', do: '16:00' },
    nedjelja: { radi: false, od: '08:00', do: '16:00' }
  });

  const [breaks, setBreaks] = useState<Array<{ od: string; do: string }>>([]);
  const [holidays, setHolidays] = useState<Array<{ od: string; do: string; razlog: string }>>([]);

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

  // Real-time subscription for appointments
  useEffect(() => {
    if (!profile?.id) return;

    const channel = supabase
      .channel('doctor-appointments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'termini',
          filter: `doktor_id=eq.${profile.id}`
        },
        () => {
          fetchAppointments();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile?.id]);

  const checkDoctorStatus = async () => {
    if (!user) return;

    // Primary: read role from profiles (RLS allows own profile)
    const { data: profileRow } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    if (profileRow?.role === 'doctor') {
      setIsDoctor(true);
      return;
    }

    // Fallback: if doctor exists with this email, treat as doctor (UI access only; RLS still protects data)
    if (user.email) {
      const { data: doc } = await supabase
        .from('doktori')
        .select('id')
        .eq('email', user.email)
        .maybeSingle();

      if (doc) {
        setIsDoctor(true);
        return;
      }
    }

    setLoading(false);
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
      if (data.pauze && Array.isArray(data.pauze)) {
        setBreaks(data.pauze as Array<{ od: string; do: string }>);
      }
      if (data.odmori && Array.isArray(data.odmori)) {
        setHolidays(data.odmori as Array<{ od: string; do: string; razlog: string }>);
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
        .select('*')
        .eq('doktor_id', doctorData.id)
        .order('datum_vrijeme', { ascending: true });

      if (data && !error) {
        // Use security definer function to fetch patient profiles
        let profilesMap: Record<string, any> = {};
        
        if (user.email) {
          const { data: profilesData } = await supabase
            .rpc('get_patient_info_for_doctor_appointments', {
              doctor_email_param: user.email
            });
          
          if (profilesData) {
            profilesMap = profilesData.reduce((acc: Record<string, any>, profile: any) => {
              acc[profile.user_id] = profile;
              return acc;
            }, {} as Record<string, any>);
          }
        }

        const formattedAppointments = data.map(apt => {
          // Extract guest info from notes if user_id is null
          let guestName = '';
          let guestSurname = '';
          
          if (!apt.user_id && apt.napomene) {
            const nameMatch = apt.napomene.match(/Ime:\s*(.+)/);
            const surnameMatch = apt.napomene.match(/Prezime:\s*(.+)/);
            if (nameMatch) guestName = nameMatch[1].trim();
            if (surnameMatch) guestSurname = surnameMatch[1].trim();
          }

          return {
            ...apt,
            user: apt.user_id ? (profilesMap[apt.user_id] || {}) : {
              ime: guestName,
              prezime: guestSurname
            }
          };
        });
        
        setAppointments(formattedAppointments);
      }
    }
  };

  const updateProfile = async () => {
    if (!profile || !user?.email) return;

    const updateData = {
      ime: profile.ime,
      prezime: profile.prezime,
      specijalnost: profile.specijalnost,
      telefon: profile.telefon,
      grad: profile.grad,
      lokacija: profile.lokacija,
      opis: profile.opis,
      klinika_naziv: profile.klinika_naziv,
      klinika_adresa: profile.klinika_adresa,
      prihvata_online: profile.prihvata_online,
      slot_trajanje_minuti: profile.slot_trajanje_minuti,
      prihvata_ostalo: profile.prihvata_ostalo,
      radno_vrijeme: workingHours,
      pauze: breaks,
      odmori: holidays
    };

    const { error } = await supabase
      .from('doktori')
      .update(updateData)
      .eq('email', user.email);

    if (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Greška",
        description: error.message || "Nije moguće ažurirati profil",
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

  const addBreak = () => {
    setBreaks([...breaks, { od: '12:00', do: '13:00' }]);
  };

  const removeBreak = (index: number) => {
    setBreaks(breaks.filter((_, i) => i !== index));
  };

  const addHoliday = () => {
    const today = new Date().toISOString().split('T')[0];
    setHolidays([...holidays, { od: today, do: today, razlog: '' }]);
  };

  const removeHoliday = (index: number) => {
    setHolidays(holidays.filter((_, i) => i !== index));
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

  const openEditService = (service: Service) => {
    setEditingServiceData(service);
    setShowEditService(true);
  };

  const saveEditedService = async () => {
    if (!editingServiceData) return;
    const { id, naziv, cijena, trajanje_minuti, opis, aktivan } = editingServiceData;
    const { error } = await supabase
      .from('usluge')
      .update({ naziv, cijena, trajanje_minuti, opis, aktivan })
      .eq('id', id);

    if (error) {
      toast({
        title: 'Greška',
        description: 'Nije moguće ažurirati uslugu',
        variant: 'destructive'
      });
    } else {
      toast({ title: 'Uspjeh', description: 'Usluga je ažurirana' });
      setShowEditService(false);
      setEditingServiceData(null);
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
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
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

                    <div className="space-y-2">
                      <Label htmlFor="slot_trajanje">Trajanje slota (minuta)</Label>
                      <select
                        id="slot_trajanje"
                        value={profile.slot_trajanje_minuti || 30}
                        onChange={(e) => setProfile({ ...profile, slot_trajanje_minuti: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border rounded-md"
                      >
                        <option value="15">15 minuta</option>
                        <option value="30">30 minuta</option>
                        <option value="45">45 minuta</option>
                        <option value="60">60 minuta</option>
                      </select>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={profile.prihvata_ostalo ?? true}
                        onCheckedChange={(checked) => setProfile({ ...profile, prihvata_ostalo: checked })}
                      />
                      <Label>Dozvoli "Ostalo" kao opciju za uslugu</Label>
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
                  <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-xl font-semibold">Dodaj novu uslugu</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-6 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="naziv" className="text-sm font-medium">Naziv usluge *</Label>
                        <Input
                          id="naziv"
                          value={newService.naziv}
                          onChange={(e) => setNewService({...newService, naziv: e.target.value})}
                          placeholder="Npr. Opšti pregled, Dijagnostika..."
                          className="w-full"
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="cijena" className="text-sm font-medium">
                            Cijena (KM)
                            <span className="text-xs text-muted-foreground ml-1">opcionalno</span>
                          </Label>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              id="cijena"
                              type="number"
                              step="0.01"
                              min="0"
                              value={newService.cijena || ''}
                              onChange={(e) => setNewService({...newService, cijena: e.target.value ? parseFloat(e.target.value) : null})}
                              placeholder="0.00"
                              className="pl-10"
                            />
                          </div>
                          <p className="text-xs text-muted-foreground">Ostavite prazno ako ne želite prikazati cijenu</p>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="trajanje" className="text-sm font-medium">Trajanje (minuti) *</Label>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              id="trajanje"
                              type="number"
                              min="5"
                              step="5"
                              value={newService.trajanje_minuti}
                              onChange={(e) => setNewService({...newService, trajanje_minuti: parseInt(e.target.value) || 30})}
                              className="pl-10"
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="opis" className="text-sm font-medium">Opis usluge</Label>
                        <Textarea
                          id="opis"
                          value={newService.opis}
                          onChange={(e) => setNewService({...newService, opis: e.target.value})}
                          placeholder="Detaljan opis usluge..."
                          rows={4}
                          className="resize-none"
                        />
                      </div>
                      
                      <Button 
                        onClick={addService} 
                        className="w-full"
                        disabled={!newService.naziv || newService.trajanje_minuti < 5}
                      >
                        <Plus className="w-4 h-4 mr-2" />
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
                      <div className="flex justify-between items-start w-full">
                        <CardTitle className="text-lg">{service.naziv}</CardTitle>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditService(service)}
                            aria-label="Uredi uslugu"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteService(service.id)}
                            aria-label="Obriši uslugu"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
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

              {/* Edit Service Dialog */}
              <Dialog open={showEditService} onOpenChange={setShowEditService}>
                <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">Uredi uslugu</DialogTitle>
                  </DialogHeader>
                  {editingServiceData && (
                    <div className="space-y-6 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="edit-naziv" className="text-sm font-medium">Naziv usluge *</Label>
                        <Input
                          id="edit-naziv"
                          value={editingServiceData.naziv}
                          onChange={(e) => setEditingServiceData({ ...editingServiceData, naziv: e.target.value })}
                          placeholder="Npr. Opšti pregled, Dijagnostika..."
                          className="w-full"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="edit-cijena" className="text-sm font-medium">
                            Cijena (KM)
                            <span className="text-xs text-muted-foreground ml-1">opcionalno</span>
                          </Label>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              id="edit-cijena"
                              type="number"
                              step="0.01"
                              min="0"
                              value={editingServiceData.cijena ?? ''}
                              onChange={(e) => setEditingServiceData({ ...editingServiceData, cijena: e.target.value ? parseFloat(e.target.value) : null as any })}
                              placeholder="0.00"
                              className="pl-10"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="edit-trajanje" className="text-sm font-medium">Trajanje (minuti) *</Label>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              id="edit-trajanje"
                              type="number"
                              min="5"
                              step="5"
                              value={editingServiceData.trajanje_minuti}
                              onChange={(e) => setEditingServiceData({ ...editingServiceData, trajanje_minuti: parseInt(e.target.value) || 30 })}
                              className="pl-10"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="edit-opis" className="text-sm font-medium">Opis usluge</Label>
                        <Textarea
                          id="edit-opis"
                          value={editingServiceData.opis || ''}
                          onChange={(e) => setEditingServiceData({ ...editingServiceData, opis: e.target.value })}
                          placeholder="Detaljan opis usluge..."
                          rows={4}
                          className="resize-none"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <Switch
                          checked={editingServiceData.aktivan}
                          onCheckedChange={(checked) => setEditingServiceData({ ...editingServiceData, aktivan: checked })}
                        />
                        <Label>Usluga aktivna</Label>
                      </div>

                      <Button
                        onClick={saveEditedService}
                        className="w-full"
                        disabled={!editingServiceData.naziv || editingServiceData.trajanje_minuti < 5}
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Sačuvaj izmjene
                      </Button>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </TabsContent>

          <TabsContent value="appointments">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Vaši termini</h2>
                <Dialog open={showAddAppointment} onOpenChange={setShowAddAppointment}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Dodaj termin
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Ručno zakazivanje termina</DialogTitle>
                    </DialogHeader>
                    {profile && (
                      <AddAppointmentForm
                        doctorId={profile.id}
                        services={services}
                        workingHours={workingHours}
                        breaks={breaks}
                        holidays={holidays}
                        bookedSlots={appointments.map(apt => ({
                          datum_vrijeme: apt.datum_vrijeme,
                          trajanje_minuti: 30
                        }))}
                        slotDuration={profile.slot_trajanje_minuti || 30}
                        onSuccess={() => {
                          setShowAddAppointment(false);
                          fetchAppointments();
                        }}
                      />
                    )}
                  </DialogContent>
                </Dialog>
              </div>
              
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <Card key={appointment.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-4">
                            <h3 className="font-semibold">
                              {appointment.user.ime || 'Gost'} {appointment.user.prezime || ''}
                            </h3>
                            {!appointment.user_id && (
                              <Badge variant="outline">Gost termin</Badge>
                            )}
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
                            <p className="text-sm whitespace-pre-line">
                              <strong>Napomene:</strong> {appointment.napomene}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex gap-2">
                          {appointment.status !== 'otkazan' && appointment.status !== 'zavrshen' && (
                            <>
                              {appointment.status !== 'potvrdjen' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateAppointmentStatus(appointment.id, 'potvrdjen')}
                                >
                                  Potvrdi
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => updateAppointmentStatus(appointment.id, 'otkazan')}
                              >
                                Otkaži
                              </Button>
                            </>
                          )}
                          {appointment.status !== 'zavrshen' && appointment.status !== 'otkazan' && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => updateAppointmentStatus(appointment.id, 'zavrshen')}
                            >
                              Završi
                            </Button>
                          )}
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
            <div className="space-y-6">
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
                      <div key={day} className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b pb-4 gap-2">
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
                          <div className="flex items-center space-x-2 sm:ml-0 ml-28">
                            <Input
                              type="time"
                              value={schedule.od}
                              onChange={(e) => 
                                setWorkingHours({
                                  ...workingHours,
                                  [day]: { ...schedule, od: e.target.value }
                                })
                              }
                              className="w-28"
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
                              className="w-28"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Dnevne pauze
                    </CardTitle>
                    <Button onClick={addBreak} size="sm" variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      Dodaj pauzu
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {breaks.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Nema definisanih pauza
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {breaks.map((breakItem, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 border rounded-lg">
                          <Input
                            type="time"
                            value={breakItem.od}
                            onChange={(e) => {
                              const newBreaks = [...breaks];
                              newBreaks[index].od = e.target.value;
                              setBreaks(newBreaks);
                            }}
                            className="w-28"
                          />
                          <span className="text-muted-foreground">do</span>
                          <Input
                            type="time"
                            value={breakItem.do}
                            onChange={(e) => {
                              const newBreaks = [...breaks];
                              newBreaks[index].do = e.target.value;
                              setBreaks(newBreaks);
                            }}
                            className="w-28"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeBreak(index)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Neradni dani / Godišnji odmor
                    </CardTitle>
                    <Button onClick={addHoliday} size="sm" variant="outline">
                      <Plus className="w-4 h-4 mr-2" />
                      Dodaj period
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {holidays.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Nema definisanih neradnih dana
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {holidays.map((holiday, index) => (
                        <div key={index} className="p-4 border rounded-lg space-y-3">
                          <div className="flex flex-col sm:flex-row gap-3">
                            <div className="flex-1">
                              <Label className="text-xs mb-1">Od datuma</Label>
                              <Input
                                type="date"
                                value={holiday.od}
                                onChange={(e) => {
                                  const newHolidays = [...holidays];
                                  newHolidays[index].od = e.target.value;
                                  setHolidays(newHolidays);
                                }}
                              />
                            </div>
                            <div className="flex-1">
                              <Label className="text-xs mb-1">Do datuma</Label>
                              <Input
                                type="date"
                                value={holiday.do}
                                onChange={(e) => {
                                  const newHolidays = [...holidays];
                                  newHolidays[index].do = e.target.value;
                                  setHolidays(newHolidays);
                                }}
                              />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Input
                              placeholder="Razlog (npr. Godišnji odmor, Državni praznik...)"
                              value={holiday.razlog}
                              onChange={(e) => {
                                const newHolidays = [...holidays];
                                newHolidays[index].razlog = e.target.value;
                                setHolidays(newHolidays);
                              }}
                              className="flex-1"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeHoliday(index)}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Button
                onClick={updateProfile}
                className="w-full"
                size="lg"
              >
                <Save className="w-4 h-4 mr-2" />
                Sačuvaj sve izmjene rasporeda
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}