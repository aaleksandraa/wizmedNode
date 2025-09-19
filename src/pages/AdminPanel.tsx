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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Users, Calendar, UserPlus, Settings, Trash2, Edit, Phone, MapPin, Clock, Building, Image, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

interface Doctor {
  id: string;
  ime: string;
  prezime: string;
  specijalnost: string;
  telefon: string;
  email?: string;
  grad: string;
  lokacija: string;
  prihvata_online?: boolean;
  ocjena?: number;
  broj_ocjena?: number;
  klinika_naziv?: string;
  klinika_adresa?: string;
  klinika_slike?: any;
  radno_vrijeme?: any;
  pauze?: any;
  odmori?: any;
  opis?: string;
}

interface Appointment {
  id: string;
  datum_vrijeme: string;
  razlog: string;
  napomene?: string;
  status: string;
  user_id: string;
  doktor_id: string;
  doktor: Doctor;
  user: {
    ime?: string;
    prezime?: string;
  };
}

interface User {
  id: string;
  ime?: string;
  prezime?: string;
  role: string;
  telefon?: string;
  grad?: string;
  email?: string;
}

export default function AdminPanel() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  
  const [newDoctor, setNewDoctor] = useState({
    ime: '',
    prezime: '',
    specijalnost: '',
    telefon: '',
    email: '',
    grad: '',
    lokacija: '',
    prihvata_online: true,
    klinika_naziv: '',
    klinika_adresa: '',
    opis: '',
    radno_vrijeme: {
      ponedjeljak: { radi: true, od: '08:00', do: '16:00' },
      utorak: { radi: true, od: '08:00', do: '16:00' },
      srijeda: { radi: true, od: '08:00', do: '16:00' },
      cetvrtak: { radi: true, od: '08:00', do: '16:00' },
      petak: { radi: true, od: '08:00', do: '16:00' },
      subota: { radi: false, od: '08:00', do: '16:00' },
      nedjelja: { radi: false, od: '08:00', do: '16:00' }
    }
  });

  useEffect(() => {
    if (user) {
      checkAdminStatus();
    }
  }, [user]);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const checkAdminStatus = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (data?.role === 'admin') {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
    }
    setLoading(false);
  };

  const fetchData = async () => {
    await Promise.all([
      fetchDoctors(),
      fetchAppointments(),
      fetchUsers()
    ]);
  };

  const fetchDoctors = async () => {
    const { data } = await supabase
      .from('doktori')
      .select('*')
      .order('ime');
    
    setDoctors(data || []);
  };

  const fetchAppointments = async () => {
    const { data } = await supabase
      .from('termini')
      .select(`
        id,
        datum_vrijeme,
        razlog,
        napomene,
        status,
        user_id,
        doktor_id,
        doktori (
          id,
          ime,
          prezime,
          specijalnost,
          telefon,
          grad,
          lokacija,
          email,
          prihvata_online,
          ocjena,
          broj_ocjena
        )
      `)
      .order('datum_vrijeme', { ascending: false });
    
    // Transform data to match interface
    const appointments = data?.map(apt => ({
      ...apt,
      doktor: apt.doktori,
      user: { ime: 'Korisnik', prezime: '' } // Simplified for now
    })) || [];
    
    setAppointments(appointments);
  };

  const fetchUsers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('ime');
    
    setUsers(data || []);
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { error } = await supabase
      .from('doktori')
      .insert([newDoctor]);

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće dodati doktora",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Doktor je uspješno dodan"
      });
      setShowAddDoctor(false);
      setNewDoctor({
        ime: '',
        prezime: '',
        specijalnost: '',
        telefon: '',
        email: '',
        grad: '',
        lokacija: '',
        prihvata_online: true,
        klinika_naziv: '',
        klinika_adresa: '',
        opis: '',
        radno_vrijeme: {
          ponedjeljak: { radi: true, od: '08:00', do: '16:00' },
          utorak: { radi: true, od: '08:00', do: '16:00' },
          srijeda: { radi: true, od: '08:00', do: '16:00' },
          cetvrtak: { radi: true, od: '08:00', do: '16:00' },
          petak: { radi: true, od: '08:00', do: '16:00' },
          subota: { radi: false, od: '08:00', do: '16:00' },
          nedjelja: { radi: false, od: '08:00', do: '16:00' }
        }
      });
      fetchDoctors();
    }
  };

  const handleDeleteDoctor = async (id: string) => {
    const { error } = await supabase
      .from('doktori')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće obrisati doktora",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Doktor je obrisan"
      });
      fetchDoctors();
    }
  };

  const updateAppointmentStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('termini')
      .update({ status })
      .eq('id', id);

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće ažurirati status",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Status je ažuriran"
      });
      fetchAppointments();
    }
  };

  const updateUserRole = async (userId: string, role: 'admin' | 'doctor' | 'patient') => {
    const { error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('user_id', userId);

    if (error) {
      toast({
        title: "Greška",
        description: "Nije moguće ažurirati ulogu",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Uspjeh",
        description: "Uloga je ažurirana"
      });
      fetchUsers();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="text-center py-12">
            <Settings className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Nemate dozvolu</h2>
            <p className="text-muted-foreground">
              Potrebne su admin privilegije za pristup ovoj stranici.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-hero py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 text-white">
            <Settings className="w-8 h-8" />
            <div>
              <h1 className="text-3xl font-bold">Admin Panel</h1>
              <p className="text-white/80">Upravljanje platformom</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="doctors" className="space-y-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="doctors">Doktori</TabsTrigger>
            <TabsTrigger value="appointments">Termini</TabsTrigger>
            <TabsTrigger value="users">Korisnici</TabsTrigger>
            <TabsTrigger value="stats">Statistike</TabsTrigger>
          </TabsList>

          <TabsContent value="doctors" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Upravljanje doktorima</h2>
              <Dialog open={showAddDoctor} onOpenChange={setShowAddDoctor}>
                <DialogTrigger asChild>
                  <Button variant="medical">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Dodaj doktora
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Dodaj novog doktora</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddDoctor} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="ime">Ime</Label>
                        <Input
                          id="ime"
                          value={newDoctor.ime}
                          onChange={(e) => setNewDoctor(prev => ({...prev, ime: e.target.value}))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="prezime">Prezime</Label>
                        <Input
                          id="prezime"
                          value={newDoctor.prezime}
                          onChange={(e) => setNewDoctor(prev => ({...prev, prezime: e.target.value}))}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="specijalnost">Specijalnost</Label>
                      <Input
                        id="specijalnost"
                        value={newDoctor.specijalnost}
                        onChange={(e) => setNewDoctor(prev => ({...prev, specijalnost: e.target.value}))}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="telefon">Telefon</Label>
                        <Input
                          id="telefon"
                          value={newDoctor.telefon}
                          onChange={(e) => setNewDoctor(prev => ({...prev, telefon: e.target.value}))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={newDoctor.email}
                          onChange={(e) => setNewDoctor(prev => ({...prev, email: e.target.value}))}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="grad">Grad</Label>
                        <Input
                          id="grad"
                          value={newDoctor.grad}
                          onChange={(e) => setNewDoctor(prev => ({...prev, grad: e.target.value}))}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="lokacija">Lokacija</Label>
                        <Input
                          id="lokacija"
                          value={newDoctor.lokacija}
                          onChange={(e) => setNewDoctor(prev => ({...prev, lokacija: e.target.value}))}
                          required
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="prihvata_online"
                        checked={newDoctor.prihvata_online}
                        onCheckedChange={(checked) => setNewDoctor(prev => ({...prev, prihvata_online: checked}))}
                      />
                      <Label htmlFor="prihvata_online">Prihvaća online rezervacije</Label>
                    </div>
                    <Button type="submit" variant="medical" className="w-full">
                      Dodaj doktora
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {doctors.map((doctor) => (
                <Card key={doctor.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold">
                          Dr. {doctor.ime} {doctor.prezime}
                        </h3>
                        <p className="text-muted-foreground mb-2">{doctor.specijalnost}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {doctor.telefon}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {doctor.lokacija}
                          </div>
                          {doctor.ocjena && (
                            <Badge variant="secondary">
                              ⭐ {doctor.ocjena} ({doctor.broj_ocjena} ocjena)
                            </Badge>
                          )}
                          <Badge variant={doctor.prihvata_online ? "default" : "outline"}>
                            {doctor.prihvata_online ? "Online rezervacije" : "Samo telefon"}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleDeleteDoctor(doctor.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="appointments" className="space-y-6">
            <h2 className="text-2xl font-bold">Upravljanje terminima</h2>
            
            <div className="grid gap-4">
              {appointments.map((appointment) => (
                <Card key={appointment.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <h3 className="font-semibold">
                            {appointment.user?.ime} {appointment.user?.prezime}
                          </h3>
                          <span className="text-muted-foreground">→</span>
                          <span className="font-medium">
                            Dr. {appointment.doktor.ime} {appointment.doktor.prezime}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {format(new Date(appointment.datum_vrijeme), 'dd.MM.yyyy.')}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {format(new Date(appointment.datum_vrijeme), 'HH:mm')}
                          </div>
                        </div>
                        <p className="text-sm"><strong>Razlog:</strong> {appointment.razlog}</p>
                        {appointment.napomene && (
                          <p className="text-sm text-muted-foreground">
                            <strong>Napomene:</strong> {appointment.napomene}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Select
                          value={appointment.status}
                          onValueChange={(value) => updateAppointmentStatus(appointment.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="zakazan">Zakazan</SelectItem>
                            <SelectItem value="potvrden">Potvrđen</SelectItem>
                            <SelectItem value="zavrshen">Završen</SelectItem>
                            <SelectItem value="otkazan">Otkazan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <h2 className="text-2xl font-bold">Upravljanje korisnicima</h2>
            
            <div className="grid gap-4">
              {users.map((user) => (
                <Card key={user.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold">
                          {user.ime} {user.prezime}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          {user.telefon && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-4 h-4" />
                              {user.telefon}
                            </span>
                          )}
                          {user.grad && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {user.grad}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                          {user.role}
                        </Badge>
                        <Select
                          value={user.role}
                          onValueChange={(value: 'admin' | 'doctor' | 'patient') => updateUserRole(user.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="patient">Patient</SelectItem>
                            <SelectItem value="doctor">Doctor</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <h2 className="text-2xl font-bold">Statistike platforme</h2>
            
            <div className="grid md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Ukupno doktora</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{doctors.length}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Ukupno termina</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{appointments.length}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Aktivni termini</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {appointments.filter(a => a.status === 'zakazan' || a.status === 'potvrden').length}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Ukupno korisnika</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{users.length}</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}