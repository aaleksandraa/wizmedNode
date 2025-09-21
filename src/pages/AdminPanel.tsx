import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Edit, Trash2, Users, Building2, Stethoscope, MapPin, Upload, Clock } from 'lucide-react';

interface Doctor {
  id: string;
  ime: string;
  prezime: string;
  email: string;
  telefon: string;
  specijalnost: string;
  opis?: string;
  klinika_id?: string;
  specijalnost_id?: string;
  slika_url?: string;
  grad: string;
  lokacija: string;
}

interface Clinic {
  id: string;
  naziv: string;
  opis?: string;
  adresa: string;
  grad: string;
  telefon: string;
  email?: string;
  website?: string;
  slike: any[];
  radno_vrijeme: any;
  aktivan: boolean;
}

interface Specialty {
  id: string;
  naziv: string;
  parent_id?: string;
  opis?: string;
  children?: Specialty[];
}

export default function AdminPanel() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
  const [editingSpecialty, setEditingSpecialty] = useState<Specialty | null>(null);
  
  // Form states
  const [doctorForm, setDoctorForm] = useState({
    ime: '',
    prezime: '',
    email: '',
    password: '',
    telefon: '',
    specijalnost: '',
    specijalnost_id: '',
    klinika_id: '',
    opis: '',
    grad: '',
    lokacija: ''
  });
  
  const [clinicForm, setClinicForm] = useState({
    naziv: '',
    opis: '',
    adresa: '',
    grad: '',
    telefon: '',
    email: '',
    website: '',
    radno_vrijeme: {
      ponedeljak: { open: '08:00', close: '20:00', closed: false },
      utorak: { open: '08:00', close: '20:00', closed: false },
      sreda: { open: '08:00', close: '20:00', closed: false },
      četvrtak: { open: '08:00', close: '20:00', closed: false },
      petak: { open: '08:00', close: '20:00', closed: false },
      subota: { open: '09:00', close: '15:00', closed: false },
      nedelja: { open: '09:00', close: '15:00', closed: true }
    }
  });
  
  const [specialtyForm, setSpecialtyForm] = useState({
    naziv: '',
    parent_id: '',
    opis: ''
  });

  const [uploadingImages, setUploadingImages] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [doctorsRes, clinicsRes, specialtiesRes] = await Promise.all([
        supabase.from('doktori').select('*'),
        supabase.from('klinike').select('*'),
        supabase.from('specijalnosti').select('*').order('naziv')
      ]);

      if (doctorsRes.data) setDoctors(doctorsRes.data);
      if (clinicsRes.data) setClinics(clinicsRes.data as any[]);
      if (specialtiesRes.data) {
        const organized = organizeSpecialties(specialtiesRes.data);
        setSpecialties(organized);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const organizeSpecialties = (specs: any[]): Specialty[] => {
    const map = new Map();
    const roots: Specialty[] = [];

    specs.forEach(spec => {
      map.set(spec.id, { ...spec, children: [] });
    });

    specs.forEach(spec => {
      if (spec.parent_id) {
        const parent = map.get(spec.parent_id);
        if (parent) {
          parent.children.push(map.get(spec.id));
        }
      } else {
        roots.push(map.get(spec.id));
      }
    });

    return roots;
  };

  const uploadImage = async (file: File, bucket: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { data: result, error: functionError } = await supabase.functions.invoke('create-doctor-account', {
        body: doctorForm
      });

      if (functionError) {
        throw new Error(functionError.message || 'Error creating doctor account');
      }

      toast({
        title: "Uspjeh",
        description: "Doktor je uspješno kreiran"
      });

      setDoctorForm({
        ime: '', prezime: '', email: '', password: '', telefon: '', 
        specijalnost: '', specijalnost_id: '', klinika_id: '', opis: '',
        grad: '', lokacija: ''
      });
      
      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleUpdateDoctor = async () => {
    if (!editingDoctor) return;
    
    try {
      const { error } = await supabase
        .from('doktori')
        .update({
          ime: doctorForm.ime,
          prezime: doctorForm.prezime,
          email: doctorForm.email,
          telefon: doctorForm.telefon,
          specijalnost: doctorForm.specijalnost,
          specijalnost_id: doctorForm.specijalnost_id || null,
          klinika_id: doctorForm.klinika_id || null,
          opis: doctorForm.opis,
          grad: doctorForm.grad,
          lokacija: doctorForm.lokacija
        })
        .eq('id', editingDoctor.id);

      if (error) throw error;

      toast({
        title: "Uspjeh",
        description: "Doktor je uspješno ažuriran"
      });

      setEditingDoctor(null);
      setDoctorForm({
        ime: '', prezime: '', email: '', password: '', telefon: '', 
        specijalnost: '', specijalnost_id: '', klinika_id: '', opis: '',
        grad: '', lokacija: ''
      });
      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleDeleteDoctor = async (doctorId: string) => {
    try {
      const { error } = await supabase
        .from('doktori')
        .delete()
        .eq('id', doctorId);

      if (error) throw error;

      toast({
        title: "Uspjeh",
        description: "Doktor je uspješno obrisan"
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleCreateClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from('klinike')
        .insert([{
          ...clinicForm,
          radno_vrijeme: clinicForm.radno_vrijeme
        }]);

      if (error) throw error;

      toast({
        title: "Uspjeh",
        description: "Klinika je uspješno kreirana"
      });

      setClinicForm({
        naziv: '', opis: '', adresa: '', grad: '', telefon: '', email: '', website: '',
        radno_vrijeme: {
          ponedeljak: { open: '08:00', close: '20:00', closed: false },
          utorak: { open: '08:00', close: '20:00', closed: false },
          sreda: { open: '08:00', close: '20:00', closed: false },
          četvrtak: { open: '08:00', close: '20:00', closed: false },
          petak: { open: '08:00', close: '20:00', closed: false },
          subota: { open: '09:00', close: '15:00', closed: false },
          nedelja: { open: '09:00', close: '15:00', closed: true }
        }
      });
      
      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleUpdateClinic = async () => {
    if (!editingClinic) return;
    
    try {
      const { error } = await supabase
        .from('klinike')
        .update({
          naziv: clinicForm.naziv,
          opis: clinicForm.opis,
          adresa: clinicForm.adresa,
          grad: clinicForm.grad,
          telefon: clinicForm.telefon,
          email: clinicForm.email,
          website: clinicForm.website,
          radno_vrijeme: clinicForm.radno_vrijeme
        })
        .eq('id', editingClinic.id);

      if (error) throw error;

      toast({
        title: "Uspjeh",
        description: "Klinika je uspješno ažurirana"
      });

      setEditingClinic(null);
      setClinicForm({
        naziv: '', opis: '', adresa: '', grad: '', telefon: '', email: '', website: '',
        radno_vrijeme: {
          ponedeljak: { open: '08:00', close: '20:00', closed: false },
          utorak: { open: '08:00', close: '20:00', closed: false },
          sreda: { open: '08:00', close: '20:00', closed: false },
          četvrtak: { open: '08:00', close: '20:00', closed: false },
          petak: { open: '08:00', close: '20:00', closed: false },
          subota: { open: '09:00', close: '15:00', closed: false },
          nedelja: { open: '09:00', close: '15:00', closed: true }
        }
      });
      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleDeleteClinic = async (clinicId: string) => {
    try {
      const { error } = await supabase
        .from('klinike')
        .delete()
        .eq('id', clinicId);

      if (error) throw error;

      toast({
        title: "Uspjeh",
        description: "Klinika je uspješno obrisana"
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleImageUpload = async (files: FileList, clinicId: string) => {
    if (!files.length) return;

    setUploadingImages(true);
    try {
      const uploadPromises = Array.from(files).map(file => 
        uploadImage(file, 'clinic-images')
      );
      
      const imageUrls = await Promise.all(uploadPromises);
      
      // Get current clinic images
      const { data: clinic } = await supabase
        .from('klinike')
        .select('slike')
        .eq('id', clinicId)
        .single();

      const currentImages = Array.isArray(clinic?.slike) ? clinic.slike : [];
      const newImages = [...currentImages, ...imageUrls];

      const { error } = await supabase
        .from('klinike')
        .update({ slike: newImages })
        .eq('id', clinicId);

      if (error) throw error;

      toast({
        title: "Uspjeh",
        description: "Slike su uspješno dodane"
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setUploadingImages(false);
    }
  };

  const startEditDoctor = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setDoctorForm({
      ime: doctor.ime,
      prezime: doctor.prezime,
      email: doctor.email || '',
      password: '',
      telefon: doctor.telefon,
      specijalnost: doctor.specijalnost,
      specijalnost_id: doctor.specijalnost_id || '',
      klinika_id: doctor.klinika_id || '',
      opis: doctor.opis || '',
      grad: doctor.grad,
      lokacija: doctor.lokacija
    });
  };

  const startEditClinic = (clinic: Clinic) => {
    setEditingClinic(clinic);
    setClinicForm({
      naziv: clinic.naziv,
      opis: clinic.opis || '',
      adresa: clinic.adresa,
      grad: clinic.grad,
      telefon: clinic.telefon,
      email: clinic.email || '',
      website: clinic.website || '',
      radno_vrijeme: clinic.radno_vrijeme || {
        ponedeljak: { open: '08:00', close: '20:00', closed: false },
        utorak: { open: '08:00', close: '20:00', closed: false },
        sreda: { open: '08:00', close: '20:00', closed: false },
        četvrtak: { open: '08:00', close: '20:00', closed: false },
        petak: { open: '08:00', close: '20:00', closed: false },
        subota: { open: '09:00', close: '15:00', closed: false },
        nedelja: { open: '09:00', close: '15:00', closed: true }
      }
    });
  };

  const handleCreateSpecialty = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from('specijalnosti')
        .insert([{
          naziv: specialtyForm.naziv,
          parent_id: specialtyForm.parent_id || null,
          opis: specialtyForm.opis
        }]);

      if (error) throw error;

      toast({
        title: "Uspjeh",
        description: "Specijalnost je uspješno kreirana"
      });

      setSpecialtyForm({ naziv: '', parent_id: '', opis: '' });
      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const getAllSpecialties = (specs: Specialty[]): Specialty[] => {
    let result: Specialty[] = [];
    specs.forEach(spec => {
      result.push(spec);
      if (spec.children) {
        result = result.concat(getAllSpecialties(spec.children));
      }
    });
    return result;
  };

  const renderWorkingHours = (radno_vrijeme: any) => {
    if (!radno_vrijeme) return null;

    const days = ['ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota', 'nedelja'];
    const dayNames = {
      ponedeljak: 'Pon',
      utorak: 'Uto', 
      sreda: 'Sre',
      četvrtak: 'Čet',
      petak: 'Pet',
      subota: 'Sub',
      nedelja: 'Ned'
    };

    return (
      <div className="grid grid-cols-7 gap-1 text-xs">
        {days.map(day => {
          const hours = radno_vrijeme[day];
          return (
            <div key={day} className="text-center">
              <div className="font-medium">{dayNames[day as keyof typeof dayNames]}</div>
              <div className="text-muted-foreground">
                {hours?.closed ? 'Zatvoreno' : `${hours?.open}-${hours?.close}`}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-gradient-primary p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Users className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">Admin Panel</h1>
        </div>

        <Tabs defaultValue="doctors" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="doctors" className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4" />
              Doktori
            </TabsTrigger>
            <TabsTrigger value="clinics" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Klinike
            </TabsTrigger>
            <TabsTrigger value="specialties" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Specijalnosti
            </TabsTrigger>
          </TabsList>

          <TabsContent value="doctors" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Plus className="h-5 w-5" />
                {editingDoctor ? 'Uredi doktora' : 'Dodaj novog doktora'}
              </h2>
              
              <form onSubmit={editingDoctor ? (e) => { e.preventDefault(); handleUpdateDoctor(); } : handleCreateDoctor} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Ime"
                    value={doctorForm.ime}
                    onChange={(e) => setDoctorForm({ ...doctorForm, ime: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Prezime"
                    value={doctorForm.prezime}
                    onChange={(e) => setDoctorForm({ ...doctorForm, prezime: e.target.value })}
                    required
                  />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={doctorForm.email}
                    onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })}
                    required
                  />
                  {!editingDoctor && (
                    <Input
                      type="password"
                      placeholder="Lozinka"
                      value={doctorForm.password}
                      onChange={(e) => setDoctorForm({ ...doctorForm, password: e.target.value })}
                      required
                    />
                  )}
                  <Input
                    placeholder="Telefon"
                    value={doctorForm.telefon}
                    onChange={(e) => setDoctorForm({ ...doctorForm, telefon: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Grad"
                    value={doctorForm.grad}
                    onChange={(e) => setDoctorForm({ ...doctorForm, grad: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Lokacija"
                    value={doctorForm.lokacija}
                    onChange={(e) => setDoctorForm({ ...doctorForm, lokacija: e.target.value })}
                    required
                  />
                  <Select value={doctorForm.specijalnost_id} onValueChange={(value) => {
                    const selected = getAllSpecialties(specialties).find(s => s.id === value);
                    setDoctorForm({ 
                      ...doctorForm, 
                      specijalnost_id: value,
                      specijalnost: selected?.naziv || ''
                    });
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Specijalnost" />
                    </SelectTrigger>
                    <SelectContent>
                      {specialties.map(category => (
                        <div key={category.id}>
                          <SelectItem value={category.id} className="font-semibold">
                            {category.naziv}
                          </SelectItem>
                          {category.children?.map(sub => (
                            <SelectItem key={sub.id} value={sub.id} className="ml-4">
                              {sub.naziv}
                            </SelectItem>
                          ))}
                        </div>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={doctorForm.klinika_id} onValueChange={(value) => 
                    setDoctorForm({ ...doctorForm, klinika_id: value })
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Klinika" />
                    </SelectTrigger>
                    <SelectContent>
                      {clinics.map(clinic => (
                        <SelectItem key={clinic.id} value={clinic.id}>
                          {clinic.naziv}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Textarea
                  placeholder="Opis doktora"
                  value={doctorForm.opis}
                  onChange={(e) => setDoctorForm({ ...doctorForm, opis: e.target.value })}
                />
                <div className="flex gap-2">
                  <Button type="submit" variant="medical">
                    {editingDoctor ? 'Ažuriraj doktora' : 'Kreiraj doktora'}
                  </Button>
                  {editingDoctor && (
                    <Button type="button" variant="outline" onClick={() => {
                      setEditingDoctor(null);
                      setDoctorForm({
                        ime: '', prezime: '', email: '', password: '', telefon: '', 
                        specijalnost: '', specijalnost_id: '', klinika_id: '', opis: '',
                        grad: '', lokacija: ''
                      });
                    }}>
                      Otkaži
                    </Button>
                  )}
                </div>
              </form>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Postojeći doktori</h3>
              <div className="space-y-2">
                {doctors.map(doctor => (
                  <div key={doctor.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">Dr. {doctor.ime} {doctor.prezime}</p>
                      <p className="text-sm text-muted-foreground">{doctor.specijalnost} • {doctor.email}</p>
                      <p className="text-xs text-muted-foreground">{doctor.grad}, {doctor.lokacija}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => startEditDoctor(doctor)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteDoctor(doctor.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="clinics" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Plus className="h-5 w-5" />
                {editingClinic ? 'Uredi kliniku' : 'Dodaj novu kliniku'}
              </h2>
              
              <form onSubmit={editingClinic ? (e) => { e.preventDefault(); handleUpdateClinic(); } : handleCreateClinic} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Naziv klinike"
                    value={clinicForm.naziv}
                    onChange={(e) => setClinicForm({ ...clinicForm, naziv: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Grad"
                    value={clinicForm.grad}
                    onChange={(e) => setClinicForm({ ...clinicForm, grad: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Adresa"
                    value={clinicForm.adresa}
                    onChange={(e) => setClinicForm({ ...clinicForm, adresa: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Telefon"
                    value={clinicForm.telefon}
                    onChange={(e) => setClinicForm({ ...clinicForm, telefon: e.target.value })}
                    required
                  />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={clinicForm.email}
                    onChange={(e) => setClinicForm({ ...clinicForm, email: e.target.value })}
                  />
                  <Input
                    placeholder="Website"
                    value={clinicForm.website}
                    onChange={(e) => setClinicForm({ ...clinicForm, website: e.target.value })}
                  />
                </div>
                <Textarea
                  placeholder="Opis klinike"
                  value={clinicForm.opis}
                  onChange={(e) => setClinicForm({ ...clinicForm, opis: e.target.value })}
                />
                
                {/* Working Hours */}
                <div className="space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Radno vrijeme
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
                    {Object.entries(clinicForm.radno_vrijeme).map(([day, hours]) => (
                      <div key={day} className="space-y-2">
                        <label className="text-sm font-medium capitalize">{day}</label>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={!hours.closed}
                              onChange={(e) => setClinicForm({
                                ...clinicForm,
                                radno_vrijeme: {
                                  ...clinicForm.radno_vrijeme,
                                  [day]: { ...hours, closed: !e.target.checked }
                                }
                              })}
                            />
                            <span className="text-xs">Otvoreno</span>
                          </div>
                          {!hours.closed && (
                            <>
                              <Input
                                type="time"
                                value={hours.open}
                                onChange={(e) => setClinicForm({
                                  ...clinicForm,
                                  radno_vrijeme: {
                                    ...clinicForm.radno_vrijeme,
                                    [day]: { ...hours, open: e.target.value }
                                  }
                                })}
                                className="text-xs"
                              />
                              <Input
                                type="time"
                                value={hours.close}
                                onChange={(e) => setClinicForm({
                                  ...clinicForm,
                                  radno_vrijeme: {
                                    ...clinicForm.radno_vrijeme,
                                    [day]: { ...hours, close: e.target.value }
                                  }
                                })}
                                className="text-xs"
                              />
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button type="submit" variant="medical">
                    {editingClinic ? 'Ažuriraj kliniku' : 'Kreiraj kliniku'}
                  </Button>
                  {editingClinic && (
                    <Button type="button" variant="outline" onClick={() => {
                      setEditingClinic(null);
                      setClinicForm({
                        naziv: '', opis: '', adresa: '', grad: '', telefon: '', email: '', website: '',
                        radno_vrijeme: {
                          ponedeljak: { open: '08:00', close: '20:00', closed: false },
                          utorak: { open: '08:00', close: '20:00', closed: false },
                          sreda: { open: '08:00', close: '20:00', closed: false },
                          četvrtak: { open: '08:00', close: '20:00', closed: false },
                          petak: { open: '08:00', close: '20:00', closed: false },
                          subota: { open: '09:00', close: '15:00', closed: false },
                          nedelja: { open: '09:00', close: '15:00', closed: true }
                        }
                      });
                    }}>
                      Otkaži
                    </Button>
                  )}
                </div>
              </form>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Postojeće klinike</h3>
              <div className="space-y-4">
                {clinics.map(clinic => (
                  <div key={clinic.id} className="p-4 bg-muted rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-medium">{clinic.naziv}</p>
                        <p className="text-sm text-muted-foreground">{clinic.adresa}, {clinic.grad}</p>
                        <p className="text-xs text-muted-foreground">{clinic.telefon} • {clinic.email}</p>
                      </div>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Upload className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Dodaj slike za {clinic.naziv}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <Input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={(e) => e.target.files && handleImageUpload(e.target.files, clinic.id)}
                                disabled={uploadingImages}
                              />
                              {clinic.slike && clinic.slike.length > 0 && (
                                <div className="grid grid-cols-3 gap-2">
                                  {clinic.slike.map((img, idx) => (
                                    <img key={idx} src={img} alt={`${clinic.naziv} ${idx + 1}`} className="w-full h-20 object-cover rounded" />
                                  ))}
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button variant="outline" size="sm" onClick={() => startEditClinic(clinic)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDeleteClinic(clinic.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {clinic.radno_vrijeme && (
                      <div className="mt-3">
                        <p className="text-xs font-medium mb-2">Radno vrijeme:</p>
                        {renderWorkingHours(clinic.radno_vrijeme)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="specialties" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Dodaj specijalnost
              </h2>
              
              <form onSubmit={handleCreateSpecialty} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Naziv specijalnosti"
                    value={specialtyForm.naziv}
                    onChange={(e) => setSpecialtyForm({ ...specialtyForm, naziv: e.target.value })}
                    required
                  />
                  <Select value={specialtyForm.parent_id} onValueChange={(value) => 
                    setSpecialtyForm({ ...specialtyForm, parent_id: value === "none" ? "" : value })
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Glavna kategorija (opcionalno)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Glavna kategorija</SelectItem>
                      {specialties.map(category => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.naziv}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Textarea
                  placeholder="Opis specijalnosti"
                  value={specialtyForm.opis}
                  onChange={(e) => setSpecialtyForm({ ...specialtyForm, opis: e.target.value })}
                />
                <Button type="submit" variant="medical">
                  Dodaj specijalnost
                </Button>
              </form>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Postojeće specijalnosti</h3>
              <div className="space-y-4">
                {specialties.map(category => (
                  <div key={category.id} className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                      <div>
                        <p className="font-semibold">{category.naziv}</p>
                        <p className="text-sm text-muted-foreground">{category.opis}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {category.children?.map(sub => (
                      <div key={sub.id} className="flex items-center justify-between p-3 bg-muted rounded-lg ml-6">
                        <div>
                          <p className="font-medium">{sub.naziv}</p>
                          <p className="text-sm text-muted-foreground">{sub.opis}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="destructive" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}