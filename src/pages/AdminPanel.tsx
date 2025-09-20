import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Edit, Trash2, Users, Building2, Stethoscope, MapPin } from 'lucide-react';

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
    opis: ''
  });
  
  const [clinicForm, setClinicForm] = useState({
    naziv: '',
    opis: '',
    adresa: '',
    grad: '',
    telefon: '',
    email: '',
    website: ''
  });
  
  const [specialtyForm, setSpecialtyForm] = useState({
    naziv: '',
    parent_id: '',
    opis: ''
  });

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
        // Organize specialties in hierarchy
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

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-doctor-account`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        },
        body: JSON.stringify(doctorForm)
      });

      const result = await response.json();

      if (result.error) {
        throw new Error(result.error);
      }

      toast({
        title: "Uspjeh",
        description: "Doktor je uspješno kreiran"
      });

      setDoctorForm({
        ime: '', prezime: '', email: '', password: '', telefon: '', 
        specijalnost: '', specijalnost_id: '', klinika_id: '', opis: ''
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
        .insert([clinicForm]);

      if (error) throw error;

      toast({
        title: "Uspjeh",
        description: "Klinika je uspješno kreirana"
      });

      setClinicForm({
        naziv: '', opis: '', adresa: '', grad: '', telefon: '', email: '', website: ''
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
          <TabsList className="grid w-full grid-cols-4">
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
            <TabsTrigger value="appointments" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Termini
            </TabsTrigger>
          </TabsList>

          <TabsContent value="doctors" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Dodaj novog doktora
              </h2>
              
              <form onSubmit={handleCreateDoctor} className="space-y-4">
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
                  <Input
                    type="password"
                    placeholder="Lozinka"
                    value={doctorForm.password}
                    onChange={(e) => setDoctorForm({ ...doctorForm, password: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Telefon"
                    value={doctorForm.telefon}
                    onChange={(e) => setDoctorForm({ ...doctorForm, telefon: e.target.value })}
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
                <Button type="submit" variant="medical">
                  Kreiraj doktora
                </Button>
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
            </Card>
          </TabsContent>

          <TabsContent value="clinics" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Dodaj novu kliniku
              </h2>
              
              <form onSubmit={handleCreateClinic} className="space-y-4">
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
                <Button type="submit" variant="medical">
                  Kreiraj kliniku
                </Button>
              </form>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Postojeće klinike</h3>
              <div className="space-y-2">
                {clinics.map(clinic => (
                  <div key={clinic.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{clinic.naziv}</p>
                      <p className="text-sm text-muted-foreground">{clinic.adresa}, {clinic.grad}</p>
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
                    setSpecialtyForm({ ...specialtyForm, parent_id: value })
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Glavna kategorija (opcionalno)" />
                    </SelectTrigger>
                    <SelectContent>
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

          <TabsContent value="appointments">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Upravljanje terminima</h2>
              <p>Ovdje možete upravljati terminima...</p>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}