import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { doctorsAPI, appointmentsAPI, servicesAPI, uploadAPI, clinicsAPI, specialtiesAPI } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Settings, Clock, DollarSign, Building, Image, Plus, Edit, Trash2, Save, Upload, CalendarClock, XCircle } from 'lucide-react';
import { format, isPast } from 'date-fns';
import { AddAppointmentForm } from '@/components/AddAppointmentForm';
import { Navbar } from '@/components/Navbar';
import { MultiSelectSpecialties } from '@/components/MultiSelectSpecialties';

interface DoctorProfile {
  id: number;
  ime: string;
  prezime: string;
  specijalnost: string;
  telefon: string;
  email?: string;
  grad: string;
  lokacija: string;
  latitude?: number;
  longitude?: number;
  google_maps_link?: string;
  opis?: string;
  slika_profila?: string;
  klinika_id?: number;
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
  id: number;
  naziv: string;
  cijena: number;
  trajanje_minuti: number;
  opis?: string;
  aktivan: boolean;
}

interface Appointment {
  id: number;
  datum_vrijeme: string;
  razlog: string;
  napomene?: string;
  status: string;
  user_id?: string | null;
  guest_telefon?: string;
  guest_email?: string;
  usluga?: {
    naziv: string;
  };
  user: {
    ime?: string;
    prezime?: string;
    telefon?: string;
    email?: string;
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
  const [uploadingImage, setUploadingImage] = useState(false);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [clinics, setClinics] = useState<Array<{id: number; naziv: string; adresa: string}>>([]);
  const [specialties, setSpecialties] = useState<Array<{id: number; naziv: string}>>([]);
  const [selectedSpecialtyIds, setSelectedSpecialtyIds] = useState<number[]>([]);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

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
    četvrtak: { radi: true, od: '08:00', do: '16:00' },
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
      fetchClinics();
      fetchSpecialties();
    }
  }, [isDoctor]);

  // Note: Real-time subscriptions removed - use polling or manual refresh if needed

  const checkDoctorStatus = async () => {
    if (!user) return;

    // Check if user has doctor role (Laravel provides role in user object)
    if (user.role === 'doctor' || user.role === 'admin') {
      setIsDoctor(true);
      return;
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

    try {
      const response = await doctorsAPI.getMyProfile();
      const data = response.data;

      if (data) {
        setProfile(data);
        
        if (data.radno_vrijeme && typeof data.radno_vrijeme === 'object') {
          const transformed: any = {};
          Object.entries(data.radno_vrijeme).forEach(([day, schedule]: [string, any]) => {
            transformed[day] = {
              radi: !schedule.closed,
              od: schedule.open || '08:00',
              do: schedule.close || '16:00'
            };
          });
          setWorkingHours(transformed);
        }
        
        if (data.pauze && Array.isArray(data.pauze)) {
          setBreaks(data.pauze as Array<{ od: string; do: string }>);
        }
        
        if (data.odmori && Array.isArray(data.odmori)) {
          setHolidays(data.odmori as Array<{ od: string; do: string; razlog: string }>);
        }
        
        if (data.specijalnosti && Array.isArray(data.specijalnosti)) {
          setSelectedSpecialtyIds(data.specijalnosti.map((s: any) => s.id));
        }
      }
    } catch (error) {
      console.error('Error fetching doctor profile:', error);
    }
  };

  const fetchServices = async () => {
    if (!user?.email) return;

    try {
      const response = await servicesAPI.getMy();
      if (response.data) {
        setServices(response.data);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const fetchClinics = async () => {
    try {
      const response = await clinicsAPI.getAll();
      const clinicsList = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setClinics(clinicsList.map((clinic: any) => ({
        id: clinic.id,
        naziv: clinic.naziv,
        adresa: clinic.adresa
      })));
    } catch (error) {
      console.error('Error fetching clinics:', error);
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

  const fetchAppointments = async () => {
    if (!user?.email) return;

    try {
      const response = await appointmentsAPI.getDoctorAppointments();
      const data = response.data || [];

      // Laravel already includes user data in the response
      const formattedAppointments = data.map((apt: any) => {
        const isGuest = !apt.user_id || apt.guest_ime;
        
        return {
          ...apt,
          user: isGuest ? {
            ime: apt.guest_ime || '',
            prezime: apt.guest_prezime || ''
          } : {
            ime: apt.user?.ime || '',
            prezime: apt.user?.prezime || ''
          }
        };
      });

      const now = new Date();
      const appointmentsToComplete = formattedAppointments.filter((apt: any) => {
        const aptDate = new Date(apt.datum_vrijeme);
        return isPast(aptDate) && apt.status === 'zakazan';
      });

      if (appointmentsToComplete.length > 0) {
        for (const apt of appointmentsToComplete) {
          try {
            await appointmentsAPI.updateStatus(apt.id, 'završen');
          } catch (error) {
            console.error('Error auto-completing appointment:', error);
          }
        }
        const updatedResponse = await appointmentsAPI.getDoctorAppointments();
        const updatedData = updatedResponse.data || [];
        const updatedFormatted = updatedData.map((apt: any) => {
          const isGuest = !apt.user_id || apt.guest_ime;
          return {
            ...apt,
            user: isGuest ? {
              ime: apt.guest_ime || '',
              prezime: apt.guest_prezime || ''
            } : {
              ime: apt.user?.ime || '',
              prezime: apt.user?.prezime || ''
            }
          };
        });
        setAppointments(updatedFormatted);
      } else {
        setAppointments(formattedAppointments);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const upcomingAppointments = appointments.filter(apt => 
    !isPast(new Date(apt.datum_vrijeme)) && apt.status !== 'otkazan'
  );
  
  const pastAppointments = appointments.filter(apt => 
    isPast(new Date(apt.datum_vrijeme)) && apt.status !== 'otkazan'
  );
  
  const cancelledAppointments = appointments.filter(apt => 
    apt.status === 'otkazan'
  );

  const updateProfile = async () => {
    if (!profile || !user?.email) return;

    const transformedWorkingHours: any = {};
    Object.entries(workingHours).forEach(([day, schedule]) => {
      transformedWorkingHours[day] = {
        closed: !schedule.radi,
        open: schedule.od,
        close: schedule.do
      };
    });

    const updateData = {
      ime: profile.ime,
      prezime: profile.prezime,
      specijalnost: profile.specijalnost,
      telefon: profile.telefon,
      grad: profile.grad,
      lokacija: profile.lokacija,
      latitude: profile.latitude,
      longitude: profile.longitude,
      google_maps_link: profile.google_maps_link,
      opis: profile.opis,
      klinika_id: profile.klinika_id || null,
      specialty_ids: selectedSpecialtyIds,
      prihvata_online: profile.prihvata_online,
      slot_trajanje_minuti: profile.slot_trajanje_minuti,
      radno_vrijeme: transformedWorkingHours,
      pauze: breaks,
      odmori: holidays
    };

    try {
      await doctorsAPI.updateProfile(updateData);
      
      toast({
        title: "Uspjeh",
        description: "Profil je uspješno ažuriran"
      });
      setEditingProfile(false);
      fetchDoctorProfile();
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "Greška",
        description: error.response?.data?.message || "Nije moguće ažurirati profil",
        variant: "destructive"
      });
    }
  };

  const handleProfileImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Greška",
        description: "Molimo izaberite sliku",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Greška",
        description: "Slika ne može biti veća od 5MB",
        variant: "destructive"
      });
      return;
    }

    try {
      setUploadingImage(true);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // Upload image
      const response = await uploadAPI.uploadImage(file, 'doctors');
      
      // Update profile with new image URL
      await doctorsAPI.updateProfile({
        slika_profila: response.data.url
      });

      toast({
        title: "Uspjeh",
        description: "Profilna slika je uspješno ažurirana"
      });

      fetchDoctorProfile();
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast({
        title: "Greška",
        description: error.response?.data?.message || "Nije moguće uploadovati sliku",
        variant: "destructive"
      });
      setProfileImagePreview(null);
    } finally {
      setUploadingImage(false);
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

    try {
      await servicesAPI.create({
        naziv: newService.naziv,
        cijena: newService.cijena,
        trajanje_minuti: newService.trajanje_minuti,
        opis: newService.opis,
        aktivan: newService.aktivan
      });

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
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || "Nije moguće dodati uslugu",
        variant: "destructive"
      });
    }
  };

  const deleteService = async (serviceId: number) => {
    try {
      await servicesAPI.delete(serviceId);

      toast({
        title: "Uspjeh",
        description: "Usluga je uspješno obrisana"
      });
      fetchServices();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || "Nije moguće obrisati uslugu",
        variant: "destructive"
      });
    }
  };

  const openEditService = (service: Service) => {
    setEditingServiceData(service);
    setShowEditService(true);
  };

  const saveEditedService = async () => {
    if (!editingServiceData) return;
    const { id, naziv, cijena, trajanje_minuti, opis, aktivan } = editingServiceData;
    
    try {
      await servicesAPI.update(id, { naziv, cijena, trajanje_minuti, opis, aktivan });

      toast({ title: 'Uspjeh', description: 'Usluga je ažurirana' });
      setShowEditService(false);
      setEditingServiceData(null);
      fetchServices();
    } catch (error: any) {
      toast({
        title: 'Greška',
        description: error.response?.data?.message || 'Nije moguće ažurirati uslugu',
        variant: 'destructive'
      });
    }
  };

  const updateAppointmentStatus = async (appointmentId: number, newStatus: string) => {
    try {
      await appointmentsAPI.updateStatus(appointmentId, newStatus);

      toast({
        title: "Uspjeh",
        description: "Status termina je ažuriran"
      });
      fetchAppointments();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || "Nije moguće ažurirati status termina",
        variant: "destructive"
      });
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
    <>
      <Navbar />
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
                    {/* Profile Image Upload */}
                    <div className="flex items-center gap-6 p-4 bg-muted/50 rounded-lg">
                      <div className="relative">
                        {profileImagePreview || profile.slika_profila ? (
                          <img 
                            src={profileImagePreview || profile.slika_profila} 
                            alt="Profile"
                            className="w-24 h-24 rounded-full object-cover border-4 border-primary"
                          />
                        ) : (
                          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-2xl border-4 border-primary">
                            {profile.ime?.[0]}{profile.prezime?.[0]}
                          </div>
                        )}
                        {uploadingImage && (
                          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <Label htmlFor="profile-image" className="text-sm font-medium mb-2 block">
                          Profilna slika
                        </Label>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={uploadingImage}
                            onClick={() => document.getElementById('profile-image')?.click()}
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            {uploadingImage ? 'Uploadovanje...' : 'Izaberi sliku'}
                          </Button>
                          <input
                            id="profile-image"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleProfileImageUpload}
                            disabled={uploadingImage}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          Maksimalna veličina: 5MB. Podržani formati: JPG, PNG, WebP
                        </p>
                      </div>
                    </div>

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
                      <Label>Specijalnosti</Label>
                      <MultiSelectSpecialties
                        specialties={specialties}
                        selectedIds={selectedSpecialtyIds}
                        onChange={setSelectedSpecialtyIds}
                        placeholder="Izaberite specijalnosti..."
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Možete izabrati više specijalnosti koje praktikujete
                      </p>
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
                    <div className="space-y-4">
                      <div>
                        <Label>Klinika</Label>
                        <Select
                          value={profile.klinika_id?.toString() || ''}
                          onValueChange={(value) => {
                            if (value === 'custom') {
                              // Enable custom clinic name input
                              setProfile({...profile, klinika_id: undefined, klinika_naziv: '', klinika_adresa: ''});
                            } else {
                              const selectedClinic = clinics.find(c => c.id.toString() === value);
                              setProfile({
                                ...profile, 
                                klinika_id: parseInt(value),
                                klinika_naziv: selectedClinic?.naziv || '',
                                klinika_adresa: selectedClinic?.adresa || ''
                              });
                            }
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Izaberite kliniku ili unesite ručno" />
                          </SelectTrigger>
                          <SelectContent>
                            {clinics.map((clinic) => (
                              <SelectItem key={clinic.id} value={clinic.id.toString()}>
                                {clinic.naziv} - {clinic.adresa}
                              </SelectItem>
                            ))}
                            <SelectItem value="custom">Ručno unesi naziv klinike</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {!profile.klinika_id && (
                        <div>
                          <Label>Naziv klinike (ručni unos)</Label>
                          <Input
                            value={profile.klinika_naziv || ''}
                            onChange={(e) => setProfile({...profile, klinika_naziv: e.target.value})}
                            placeholder="Unesite naziv klinike"
                          />
                        </div>
                      )}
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

                    <div className="space-y-4">
                      <div>
                        <Label>Geografska širina (Latitude)</Label>
                        <Input
                          type="number"
                          step="0.000001"
                          value={profile.latitude || ''}
                          onChange={(e) => setProfile({...profile, latitude: parseFloat(e.target.value) || undefined})}
                          placeholder="npr. 43.8563"
                        />
                      </div>
                      <div>
                        <Label>Geografska dužina (Longitude)</Label>
                        <Input
                          type="number"
                          step="0.000001"
                          value={profile.longitude || ''}
                          onChange={(e) => setProfile({...profile, longitude: parseFloat(e.target.value) || undefined})}
                          placeholder="npr. 18.4131"
                        />
                      </div>
                      <div>
                        <Label>Google Maps Link</Label>
                        <Input
                          type="url"
                          value={profile.google_maps_link || ''}
                          onChange={(e) => setProfile({...profile, google_maps_link: e.target.value})}
                          placeholder="https://maps.google.com/..."
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Link sa Google Maps koji će se koristiti za navigaciju do vaše lokacije
                        </p>
                      </div>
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
                    {/* Profile Image Display */}
                    <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                      {profile.slika_profila ? (
                        <img 
                          src={profile.slika_profila} 
                          alt={`Dr. ${profile.ime} ${profile.prezime}`}
                          className="w-20 h-20 rounded-full object-cover border-4 border-primary"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xl border-4 border-primary">
                          {profile.ime?.[0]}{profile.prezime?.[0]}
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-lg">Dr. {profile.ime} {profile.prezime}</p>
                        <p className="text-sm text-muted-foreground">{profile.specijalnost}</p>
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
                      <div>
                        <Label className="text-sm text-muted-foreground">Klinika</Label>
                        <p className="font-medium">{profile.klinika_naziv}</p>
                        {profile.klinika_adresa && (
                          <p className="text-sm text-muted-foreground mt-1">{profile.klinika_adresa}</p>
                        )}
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
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Vaši termini</h2>
                <Dialog open={showAddAppointment} onOpenChange={setShowAddAppointment}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Ručno zakaži termin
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

              <Tabs defaultValue="upcoming" className="space-y-4">
                <TabsList className="grid w-full grid-cols-4 lg:w-[550px]">
                  <TabsTrigger value="calendar" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Kalendar
                  </TabsTrigger>
                  <TabsTrigger value="upcoming" className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4" />
                    Predstoje ({upcomingAppointments.length})
                  </TabsTrigger>
                  <TabsTrigger value="past" className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Prošli ({pastAppointments.length})
                  </TabsTrigger>
                  <TabsTrigger value="cancelled" className="flex items-center gap-2">
                    <XCircle className="h-4 w-4" />
                    Otkazani ({cancelledAppointments.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="calendar" className="space-y-4">
                  <Card>
                    <CardContent className="p-6">
                      <div className="grid grid-cols-7 gap-2">
                        {['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned'].map(day => (
                          <div key={day} className="text-center font-semibold text-sm text-muted-foreground p-2">
                            {day}
                          </div>
                        ))}
                        {Array.from({ length: 35 }, (_, i) => {
                          const today = new Date();
                          const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                          const startOffset = (firstDay.getDay() + 6) % 7;
                          const dayNum = i - startOffset + 1;
                          const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
                          
                          if (dayNum < 1 || dayNum > daysInMonth) {
                            return <div key={i} className="p-2"></div>;
                          }

                          const currentDate = new Date(today.getFullYear(), today.getMonth(), dayNum);
                          const dayAppointments = appointments.filter(apt => {
                            const aptDate = new Date(apt.datum_vrijeme);
                            return aptDate.getDate() === dayNum && 
                                   aptDate.getMonth() === today.getMonth() && 
                                   aptDate.getFullYear() === today.getFullYear() &&
                                   apt.status !== 'otkazan';
                          });

                          return (
                            <div 
                              key={i} 
                              className={`p-2 border rounded cursor-pointer hover:bg-accent transition ${
                                dayNum === today.getDate() ? 'bg-primary/10 border-primary' : 'border-border'
                              } ${dayAppointments.length > 0 ? 'bg-secondary/20' : ''}`}
                              onClick={() => setSelectedDay(currentDate)}
                            >
                              <div className="text-center text-sm font-medium">{dayNum}</div>
                              {dayAppointments.length > 0 && (
                                <div className="mt-1 text-xs text-center">
                                  <Badge variant="secondary" className="text-xs px-1 py-0">
                                    {dayAppointments.length}
                                  </Badge>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {selectedDay ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">
                          Termini za {format(selectedDay, 'dd.MM.yyyy')} ({
                            appointments.filter(apt => {
                              const aptDate = new Date(apt.datum_vrijeme);
                              return aptDate.toDateString() === selectedDay.toDateString() && apt.status !== 'otkazan';
                            }).length
                          })
                        </h3>
                        <Button variant="outline" size="sm" onClick={() => setSelectedDay(null)}>
                          Zatvori
                        </Button>
                      </div>
                      {appointments.filter(apt => {
                        const aptDate = new Date(apt.datum_vrijeme);
                        return aptDate.toDateString() === selectedDay.toDateString() && apt.status !== 'otkazan';
                      }).sort((a, b) => new Date(a.datum_vrijeme).getTime() - new Date(b.datum_vrijeme).getTime()).map(appointment => (
                        <Card key={appointment.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-semibold">
                                    {appointment.user.ime} {appointment.user.prezime}
                                  </h3>
                                  {!appointment.user_id && <Badge variant="outline">Gost</Badge>}
                                  <Badge variant={appointment.status === 'potvrdjen' ? 'default' : 'secondary'}>
                                    {appointment.status}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  <Clock className="w-3 h-3 inline mr-1" />
                                  {format(new Date(appointment.datum_vrijeme), 'HH:mm')}
                                </p>
                                {appointment.usluga && (
                                  <p className="text-sm"><strong>Usluga:</strong> {appointment.usluga.naziv}</p>
                                )}
                                <p className="text-sm"><strong>Razlog:</strong> {appointment.razlog}</p>
                                {(appointment.user?.telefon || appointment.guest_telefon) && (
                                  <p className="text-sm"><strong>Telefon:</strong> {appointment.user?.telefon || appointment.guest_telefon}</p>
                                )}
                                {(appointment.user?.email || appointment.guest_email) && (
                                  <p className="text-sm"><strong>Email:</strong> {appointment.user?.email || appointment.guest_email}</p>
                                )}
                                {appointment.napomene && (
                                  <p className="text-sm"><strong>Napomene:</strong> {appointment.napomene}</p>
                                )}
                              </div>
                              <div className="flex gap-2">
                                {appointment.status !== 'završen' && appointment.status !== 'otkazan' && (
                                  <Button size="sm" variant="secondary" onClick={() => updateAppointmentStatus(appointment.id, 'završen')}>
                                    Završi
                                  </Button>
                                )}
                                {appointment.status !== 'otkazan' && (
                                  <Button size="sm" variant="destructive" onClick={() => updateAppointmentStatus(appointment.id, 'otkazan')}>
                                    Otkaži
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      {appointments.filter(apt => {
                        const aptDate = new Date(apt.datum_vrijeme);
                        return aptDate.toDateString() === selectedDay.toDateString() && apt.status !== 'otkazan';
                      }).length === 0 && (
                        <Card>
                          <CardContent className="p-6 text-center">
                            <p className="text-muted-foreground">Nema termina za ovaj dan</p>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Termini danas ({
                        appointments.filter(apt => {
                          const today = new Date();
                          const aptDate = new Date(apt.datum_vrijeme);
                          return aptDate.toDateString() === today.toDateString() && apt.status !== 'otkazan';
                        }).length
                      })</h3>
                      {appointments.filter(apt => {
                        const today = new Date();
                        const aptDate = new Date(apt.datum_vrijeme);
                        return aptDate.toDateString() === today.toDateString() && apt.status !== 'otkazan';
                      }).map(appointment => (
                        <Card key={appointment.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-semibold">
                                    {appointment.user.ime} {appointment.user.prezime}
                                  </h3>
                                  <Badge variant={appointment.status === 'potvrdjen' ? 'default' : 'secondary'}>
                                    {appointment.status}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  <Clock className="w-3 h-3 inline mr-1" />
                                  {format(new Date(appointment.datum_vrijeme), 'HH:mm')}
                                </p>
                                <p className="text-sm">{appointment.razlog}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="upcoming" className="space-y-4">
                  {upcomingAppointments.length === 0 ? (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <CalendarClock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">Nemate predstojeće termine</p>
                      </CardContent>
                    </Card>
                  ) : (
                    upcomingAppointments.map((appointment) => (
                      <Card key={appointment.id}>
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start">
                            <div className="space-y-2">
                              <div className="flex items-center gap-4">
                                <h3 className="font-semibold">
                                  {appointment.user.ime || 'Gost'} {appointment.user.prezime || ''}
                                </h3>
                                {!appointment.user_id && (
                                  <Badge variant="outline">Gost</Badge>
                                )}
                                <Badge variant={appointment.status === 'potvrdjen' ? 'default' : 'secondary'}>
                                  {appointment.status}
                                </Badge>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                <Calendar className="w-4 h-4 inline mr-1" />
                                {format(new Date(appointment.datum_vrijeme), 'dd.MM.yyyy HH:mm')}
                              </div>
                              {appointment.usluga && (
                                <p className="text-sm"><strong>Usluga:</strong> {appointment.usluga.naziv}</p>
                              )}
                              <p className="text-sm"><strong>Razlog:</strong> {appointment.razlog}</p>
                              {(appointment.user?.telefon || appointment.guest_telefon) && (
                                <p className="text-sm"><strong>Telefon:</strong> {appointment.user?.telefon || appointment.guest_telefon}</p>
                              )}
                              {(appointment.user?.email || appointment.guest_email) && (
                                <p className="text-sm"><strong>Email:</strong> {appointment.user?.email || appointment.guest_email}</p>
                              )}
                              {appointment.napomene && (
                                <p className="text-sm whitespace-pre-line"><strong>Napomene:</strong> {appointment.napomene}</p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              {appointment.status !== 'završen' && appointment.status !== 'otkazan' && (
                                <Button size="sm" variant="secondary" onClick={() => updateAppointmentStatus(appointment.id, 'završen')}>
                                  Završi
                                </Button>
                              )}
                              {appointment.status !== 'otkazan' && (
                                <Button size="sm" variant="destructive" onClick={() => updateAppointmentStatus(appointment.id, 'otkazan')}>
                                  Otkaži
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="past" className="space-y-4">
                  {pastAppointments.length === 0 ? (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">Nemate prošlih termina</p>
                      </CardContent>
                    </Card>
                  ) : (
                    pastAppointments.map((appointment) => (
                      <Card key={appointment.id}>
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start">
                            <div className="space-y-2">
                              <div className="flex items-center gap-4">
                                <h3 className="font-semibold">
                                  {appointment.user.ime || 'Gost'} {appointment.user.prezime || ''}
                                </h3>
                                <Badge variant="outline">{appointment.status}</Badge>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                <Calendar className="w-4 h-4 inline mr-1" />
                                {format(new Date(appointment.datum_vrijeme), 'dd.MM.yyyy HH:mm')}
                              </div>
                              <p className="text-sm"><strong>Razlog:</strong> {appointment.razlog}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>

                <TabsContent value="cancelled" className="space-y-4">
                  {cancelledAppointments.length === 0 ? (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <XCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">Nemate otkazanih termina</p>
                      </CardContent>
                    </Card>
                  ) : (
                    cancelledAppointments.map((appointment) => (
                      <Card key={appointment.id}>
                        <CardContent className="p-6">
                          <div className="space-y-2">
                            <div className="flex items-center gap-4">
                              <h3 className="font-semibold">
                                {appointment.user.ime || 'Gost'} {appointment.user.prezime || ''}
                              </h3>
                              <Badge variant="destructive">Otkazan</Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              <Calendar className="w-4 h-4 inline mr-1" />
                              {format(new Date(appointment.datum_vrijeme), 'dd.MM.yyyy HH:mm')}
                            </div>
                            <p className="text-sm"><strong>Razlog:</strong> {appointment.razlog}</p>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </TabsContent>
              </Tabs>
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
    </>
  );
}