import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { adminAPI, doctorsAPI, clinicsAPI, citiesAPI, specialtiesAPI, uploadAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Edit, Trash2, Users, Building2, Stethoscope, MapPin, Upload, Clock } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

interface Doctor {
  id: number;
  ime: string;
  prezime: string;
  email: string;
  telefon: string;
  specijalnost: string;
  opis?: string;
  klinika_id?: number;
  specijalnost_id?: number;
  slika_url?: string;
  slika_profila?: string;
  grad: string;
  lokacija: string;
  latitude?: number;
  longitude?: number;
  google_maps_link?: string;
  radno_vrijeme?: any;
}

interface Clinic {
  id: number;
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
  latitude?: number;
  longitude?: number;
  google_maps_link?: string;
}

interface Specialty {
  id: number;
  naziv: string;
  parent_id?: number;
  opis?: string;
  children?: Specialty[];
}

interface City {
  id: number;
  naziv: string;
  slug: string;
  opis: string;
  detaljni_opis: string;
  populacija?: string;
  broj_bolnica: number;
  broj_doktora: number;
  broj_klinika: number;
  hitna_pomoc: string;
  kljucne_tacke: string[];
  aktivan: boolean;
}

export default function AdminPanel() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
  const [editingSpecialty, setEditingSpecialty] = useState<Specialty | null>(null);
  const [editingCity, setEditingCity] = useState<City | null>(null);
  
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
    lokacija: '',
    latitude: '',
    longitude: '',
    google_maps_link: '',
    slika_profila: '',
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
  
  const [clinicForm, setClinicForm] = useState({
    naziv: '',
    opis: '',
    adresa: '',
    grad: '',
    telefon: '',
    email: '',
    password: '',
    contact_email: '',
    website: '',
    latitude: '',
    longitude: '',
    google_maps_link: '',
    slike: [] as string[],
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

  const [cityForm, setCityForm] = useState({
    naziv: '',
    slug: '',
    opis: '',
    detaljni_opis: '',
    populacija: '',
    broj_bolnica: 0,
    broj_doktora: 0,
    broj_klinika: 0,
    hitna_pomoc: '124',
    kljucne_tacke: [] as string[],
    aktivan: true
  });

  const [newKeyPoint, setNewKeyPoint] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [doctorsRes, clinicsRes, specialtiesRes, citiesRes] = await Promise.all([
        doctorsAPI.getAll(),
        clinicsAPI.getAll(),
        specialtiesAPI.getAll(),
        citiesAPI.getAll()
      ]);

      // Handle paginated responses from Laravel
      if (doctorsRes.data) {
        const doctorsList = doctorsRes.data.data || doctorsRes.data;
        setDoctors(Array.isArray(doctorsList) ? doctorsList : []);
      }
      
      if (clinicsRes.data) {
        const clinicsList = clinicsRes.data.data || clinicsRes.data;
        setClinics(Array.isArray(clinicsList) ? clinicsList : []);
      }
      
      if (specialtiesRes.data) {
        const specialtiesList = specialtiesRes.data.data || specialtiesRes.data;
        const organized = organizeSpecialties(Array.isArray(specialtiesList) ? specialtiesList : []);
        setSpecialties(organized);
      }
      
      if (citiesRes.data) {
        const citiesList = citiesRes.data.data || citiesRes.data;
        const formattedCities = (Array.isArray(citiesList) ? citiesList : []).map((city: any) => ({
          ...city,
          kljucne_tacke: Array.isArray(city.kljucne_tacke) 
            ? city.kljucne_tacke.filter((item): item is string => typeof item === 'string')
            : []
        }));
        setCities(formattedCities);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Greška",
        description: "Nije moguće učitati podatke. Provjerite da li je backend pokrenut.",
        variant: "destructive"
      });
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

  const uploadImage = async (file: File, folder: 'doctors' | 'clinics' | 'cities') => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', folder);

      console.log('Uploading image:', { fileName: file.name, folder, size: file.size });

      const response = await uploadAPI.uploadImage(formData);
      
      console.log('Upload response:', response.data);

      if (!response.data.url) {
        throw new Error('URL not returned from server');
      }

      return response.data.url;
    } catch (error: any) {
      console.error('Upload error:', error);
      console.error('Error response:', error.response?.data);
      throw error;
    }
  };

  const handleCreateDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await adminAPI.createDoctor({
        ime: doctorForm.ime,
        prezime: doctorForm.prezime,
        email: doctorForm.email,
        password: doctorForm.password,
        telefon: doctorForm.telefon,
        specijalnost: doctorForm.specijalnost,
        specijalnost_id: doctorForm.specijalnost_id ? parseInt(doctorForm.specijalnost_id) : null,
        klinika_id: doctorForm.klinika_id ? parseInt(doctorForm.klinika_id) : null,
        opis: doctorForm.opis,
        grad: doctorForm.grad,
        lokacija: doctorForm.lokacija,
        latitude: doctorForm.latitude ? parseFloat(doctorForm.latitude) : null,
        longitude: doctorForm.longitude ? parseFloat(doctorForm.longitude) : null,
        google_maps_link: doctorForm.google_maps_link || null,
        slika_profila: doctorForm.slika_profila || null,
        radno_vrijeme: doctorForm.radno_vrijeme
      });

      toast({
        title: "Uspjeh",
        description: "Doktor je uspješno kreiran"
      });

      setDoctorForm({
        ime: '', prezime: '', email: '', password: '', telefon: '', 
        specijalnost: '', specijalnost_id: '', klinika_id: '', opis: '',
        grad: '', lokacija: '', latitude: '', longitude: '', google_maps_link: '', slika_profila: '',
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
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleUpdateDoctor = async () => {
    if (!editingDoctor) return;
    
    try {
      await adminAPI.updateDoctor(editingDoctor.id, {
        ime: doctorForm.ime,
        prezime: doctorForm.prezime,
        email: doctorForm.email,
        telefon: doctorForm.telefon,
        specijalnost: doctorForm.specijalnost,
        specijalnost_id: doctorForm.specijalnost_id ? parseInt(doctorForm.specijalnost_id) : null,
        klinika_id: doctorForm.klinika_id ? parseInt(doctorForm.klinika_id) : null,
        opis: doctorForm.opis,
        grad: doctorForm.grad,
        lokacija: doctorForm.lokacija,
        latitude: doctorForm.latitude ? parseFloat(doctorForm.latitude) : null,
        longitude: doctorForm.longitude ? parseFloat(doctorForm.longitude) : null,
        google_maps_link: doctorForm.google_maps_link || null,
        slika_profila: doctorForm.slika_profila || null,
        radno_vrijeme: doctorForm.radno_vrijeme
      });

      toast({
        title: "Uspjeh",
        description: "Doktor je uspješno ažuriran"
      });

      setEditingDoctor(null);
      setDoctorForm({
        ime: '', prezime: '', email: '', password: '', telefon: '', 
        specijalnost: '', specijalnost_id: '', klinika_id: '', opis: '',
        grad: '', lokacija: '', latitude: '', longitude: '', google_maps_link: '', slika_profila: '',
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
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleDeleteDoctor = async (doctorId: number) => {
    try {
      await adminAPI.deleteDoctor(doctorId);

      toast({
        title: "Uspjeh",
        description: "Doktor je uspješno obrisan"
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleCreateClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await adminAPI.createClinic({
        naziv: clinicForm.naziv,
        opis: clinicForm.opis,
        adresa: clinicForm.adresa,
        grad: clinicForm.grad,
        telefon: clinicForm.telefon,
        email: clinicForm.email,
        password: clinicForm.password,
        contact_email: clinicForm.contact_email,
        website: clinicForm.website,
        latitude: clinicForm.latitude ? parseFloat(clinicForm.latitude) : null,
        longitude: clinicForm.longitude ? parseFloat(clinicForm.longitude) : null,
        google_maps_link: clinicForm.google_maps_link || null,
        slike: clinicForm.slike,
        radno_vrijeme: clinicForm.radno_vrijeme
      });

      toast({
        title: "Uspjeh",
        description: "Klinika je uspješno kreirana"
      });

      setClinicForm({
        naziv: '', opis: '', adresa: '', grad: '', telefon: '', email: '', password: '', contact_email: '', website: '',
        latitude: '', longitude: '', google_maps_link: '', slike: [],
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
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleUpdateClinic = async () => {
    if (!editingClinic) return;
    
    try {
      const updateData: any = {
        naziv: clinicForm.naziv,
        opis: clinicForm.opis,
        adresa: clinicForm.adresa,
        grad: clinicForm.grad,
        telefon: clinicForm.telefon,
        email: clinicForm.email,
        contact_email: clinicForm.contact_email,
        website: clinicForm.website,
        latitude: clinicForm.latitude ? parseFloat(clinicForm.latitude) : null,
        longitude: clinicForm.longitude ? parseFloat(clinicForm.longitude) : null,
        google_maps_link: clinicForm.google_maps_link || null,
        slike: clinicForm.slike,
        radno_vrijeme: clinicForm.radno_vrijeme
      };

      if (clinicForm.password) {
        updateData.password = clinicForm.password;
      }

      await adminAPI.updateClinic(editingClinic.id, updateData);

      toast({
        title: "Uspjeh",
        description: "Klinika je uspješno ažurirana"
      });

      setEditingClinic(null);
      setClinicForm({
        naziv: '', opis: '', adresa: '', grad: '', telefon: '', email: '', password: '', contact_email: '', website: '',
        latitude: '', longitude: '', google_maps_link: '', slike: [],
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
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleDeleteClinic = async (clinicId: number) => {
    try {
      await adminAPI.deleteClinic(clinicId);

      toast({
        title: "Uspjeh",
        description: "Klinika je uspješno obrisana"
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleImageUpload = async (files: FileList, clinicId: number) => {
    if (!files.length) return;

    setUploadingImages(true);
    try {
      const uploadPromises = Array.from(files).map(file => uploadImage(file, 'clinics'));
      const imageUrls = await Promise.all(uploadPromises);
      
      // Get current clinic
      const clinic = clinics.find(c => c.id === clinicId);
      const currentImages = Array.isArray(clinic?.slike) ? clinic.slike : [];
      const newImages = [...currentImages, ...imageUrls];

      await adminAPI.updateClinic(clinicId, { slike: newImages });

      toast({
        title: "Uspjeh",
        description: "Slike su uspješno dodane"
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || error.message,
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
      lokacija: doctor.lokacija,
      latitude: doctor.latitude?.toString() || '',
      longitude: doctor.longitude?.toString() || '',
      google_maps_link: doctor.google_maps_link || '',
      slika_profila: doctor.slika_profila || '',
      radno_vrijeme: doctor.radno_vrijeme || {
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

  const startEditClinic = (clinic: Clinic) => {
    setEditingClinic(clinic);
    setClinicForm({
      naziv: clinic.naziv,
      opis: clinic.opis || '',
      adresa: clinic.adresa,
      grad: clinic.grad,
      telefon: clinic.telefon,
      email: clinic.email || '',
      password: '',
      contact_email: clinic.contact_email || '',
      website: clinic.website || '',
      latitude: clinic.latitude?.toString() || '',
      longitude: clinic.longitude?.toString() || '',
      google_maps_link: clinic.google_maps_link || '',
      slike: Array.isArray(clinic.slike) ? clinic.slike : [],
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
      await adminAPI.createSpecialty({
        naziv: specialtyForm.naziv,
        parent_id: specialtyForm.parent_id ? parseInt(specialtyForm.parent_id) : null,
        opis: specialtyForm.opis
      });

      toast({
        title: "Uspjeh",
        description: "Specijalnost je uspješno kreirana"
      });

      setSpecialtyForm({ naziv: '', parent_id: '', opis: '' });
      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleUpdateSpecialty = async () => {
    if (!editingSpecialty) return;
    
    try {
      await adminAPI.updateSpecialty(editingSpecialty.id, {
        naziv: specialtyForm.naziv,
        parent_id: specialtyForm.parent_id ? parseInt(specialtyForm.parent_id) : null,
        opis: specialtyForm.opis
      });

      toast({
        title: "Uspjeh",
        description: "Specijalnost je uspješno ažurirana"
      });

      setEditingSpecialty(null);
      setSpecialtyForm({ naziv: '', parent_id: '', opis: '' });
      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleDeleteSpecialty = async (specialtyId: number) => {
    try {
      await adminAPI.deleteSpecialty(specialtyId);

      toast({
        title: "Uspjeh",
        description: "Specijalnost je uspješno obrisana"
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const startEditSpecialty = (specialty: Specialty) => {
    setEditingSpecialty(specialty);
    setSpecialtyForm({
      naziv: specialty.naziv,
      parent_id: specialty.parent_id || '',
      opis: specialty.opis || ''
    });
  };

  // Cities management functions
  const createSlug = (name: string): string => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/č/g, 'c')
      .replace(/ć/g, 'c')
      .replace(/š/g, 's')
      .replace(/ž/g, 'z')
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  };

  const handleCreateCity = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const slug = createSlug(cityForm.naziv);
      
      await adminAPI.createCity({
        ...cityForm,
        slug,
        kljucne_tacke: cityForm.kljucne_tacke
      });

      toast({
        title: "Uspjeh",
        description: "Grad je uspješno kreiran"
      });

      setCityForm({
        naziv: '',
        slug: '',
        opis: '',
        detaljni_opis: '',
        populacija: '',
        broj_bolnica: 0,
        broj_doktora: 0,
        broj_klinika: 0,
        hitna_pomoc: '124',
        kljucne_tacke: [],
        aktivan: true
      });
      setNewKeyPoint('');
      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleUpdateCity = async () => {
    if (!editingCity) return;
    
    try {
      const slug = createSlug(cityForm.naziv);
      
      await adminAPI.updateCity(editingCity.id, {
        ...cityForm,
        slug,
        kljucne_tacke: cityForm.kljucne_tacke
      });

      toast({
        title: "Uspjeh",
        description: "Grad je uspješno ažuriran"
      });

      setEditingCity(null);
      setCityForm({
        naziv: '',
        slug: '',
        opis: '',
        detaljni_opis: '',
        populacija: '',
        broj_bolnica: 0,
        broj_doktora: 0,
        broj_klinika: 0,
        hitna_pomoc: '124',
        kljucne_tacke: [],
        aktivan: true
      });
      setNewKeyPoint('');
      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const handleDeleteCity = async (cityId: number) => {
    try {
      await adminAPI.deleteCity(cityId);

      toast({
        title: "Uspjeh",
        description: "Grad je uspješno obrisan"
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Greška",
        description: error.response?.data?.message || error.message,
        variant: "destructive"
      });
    }
  };

  const startEditCity = (city: City) => {
    setEditingCity(city);
    setCityForm({
      naziv: city.naziv,
      slug: city.slug,
      opis: city.opis,
      detaljni_opis: city.detaljni_opis,
      populacija: city.populacija || '',
      broj_bolnica: city.broj_bolnica,
      broj_doktora: city.broj_doktora,
      broj_klinika: city.broj_klinika,
      hitna_pomoc: city.hitna_pomoc,
      kljucne_tacke: city.kljucne_tacke || [],
      aktivan: city.aktivan
    });
  };

  const addKeyPoint = () => {
    if (newKeyPoint.trim()) {
      setCityForm({
        ...cityForm,
        kljucne_tacke: [...cityForm.kljucne_tacke, newKeyPoint.trim()]
      });
      setNewKeyPoint('');
    }
  };

  const removeKeyPoint = (index: number) => {
    setCityForm({
      ...cityForm,
      kljucne_tacke: cityForm.kljucne_tacke.filter((_, i) => i !== index)
    });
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
    <>
      <Navbar />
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
            <TabsTrigger value="cities" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Gradovi
            </TabsTrigger>
            <TabsTrigger value="specialties" className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4" />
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
                  <Select 
                    value={doctorForm.grad} 
                    onValueChange={(value) => setDoctorForm({ ...doctorForm, grad: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Odaberite grad" />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map(city => (
                        <SelectItem key={city.id} value={city.naziv}>
                          {city.naziv}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Lokacija (adresa)"
                    value={doctorForm.lokacija}
                    onChange={(e) => setDoctorForm({ ...doctorForm, lokacija: e.target.value })}
                    required
                  />
                  <Select value={doctorForm.specijalnost_id.toString()} onValueChange={(value) => {
                    const selected = getAllSpecialties(specialties).find(s => s.id.toString() === value);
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
                          <SelectItem value={category.id.toString()} className="font-semibold">
                            {category.naziv}
                          </SelectItem>
                          {category.children?.map(sub => (
                            <SelectItem key={sub.id} value={sub.id.toString()} className="ml-4">
                              {sub.naziv}
                            </SelectItem>
                          ))}
                        </div>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={doctorForm.klinika_id.toString()} onValueChange={(value) => 
                    setDoctorForm({ ...doctorForm, klinika_id: value })
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Klinika" />
                    </SelectTrigger>
                    <SelectContent>
                      {clinics.map(clinic => (
                        <SelectItem key={clinic.id} value={clinic.id.toString()}>
                          {clinic.naziv}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Latitude</label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="43.8563"
                      value={doctorForm.latitude}
                      onChange={(e) => setDoctorForm({ ...doctorForm, latitude: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Longitude</label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="18.4131"
                      value={doctorForm.longitude}
                      onChange={(e) => setDoctorForm({ ...doctorForm, longitude: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Google Maps Link</label>
                  <Input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={doctorForm.google_maps_link}
                    onChange={(e) => setDoctorForm({ ...doctorForm, google_maps_link: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Link za navigaciju do lokacije doktora</p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Profilna slika</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          console.log('Starting upload for doctor profile image...');
                          const imageUrl = await uploadImage(file, 'doctors');
                          console.log('Image URL received:', imageUrl);
                          setDoctorForm({ ...doctorForm, slika_profila: imageUrl });
                          toast({
                            title: "Uspjeh",
                            description: "Slika je uspješno uploadovana"
                          });
                        } catch (error: any) {
                          console.error('Upload failed:', error);
                          toast({
                            title: "Greška",
                            description: error.response?.data?.message || error.message || "Greška pri upload-u slike",
                            variant: "destructive"
                          });
                        }
                      }
                    }}
                  />
                  {doctorForm.slika_profila && (
                    <div className="mt-2">
                      <img src={doctorForm.slika_profila} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
                    </div>
                  )}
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
                        grad: '', lokacija: '', latitude: '', longitude: '', google_maps_link: '', slika_profila: '',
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
                  <Select 
                    value={clinicForm.grad} 
                    onValueChange={(value) => setClinicForm({ ...clinicForm, grad: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Odaberite grad" />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map(city => (
                        <SelectItem key={city.id} value={city.naziv}>
                          {city.naziv}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                    placeholder="Login Email (za prijavljivanje)"
                    value={clinicForm.email}
                    onChange={(e) => setClinicForm({ ...clinicForm, email: e.target.value })}
                    required
                  />
                  <Input
                    type="password"
                    placeholder={editingClinic ? "Lozinka (ostavite prazno da ne mijenjate)" : "Lozinka"}
                    value={clinicForm.password}
                    onChange={(e) => setClinicForm({ ...clinicForm, password: e.target.value })}
                    required={!editingClinic}
                  />
                  <Input
                    type="email"
                    placeholder="Kontakt Email (za prikaz korisnicima)"
                    value={clinicForm.contact_email}
                    onChange={(e) => setClinicForm({ ...clinicForm, contact_email: e.target.value })}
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
                
                {/* Gallery Images */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Galerija slika</label>
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          console.log('Starting upload for clinic gallery image...');
                          const imageUrl = await uploadImage(file, 'clinics');
                          console.log('Image URL received:', imageUrl);
                          setClinicForm({ ...clinicForm, slike: [...clinicForm.slike, imageUrl] });
                          toast({
                            title: "Uspjeh",
                            description: "Slika je uspješno uploadovana"
                          });
                        } catch (error: any) {
                          console.error('Upload failed:', error);
                          toast({
                            title: "Greška",
                            description: error.response?.data?.message || error.message || "Greška pri upload-u slike",
                            variant: "destructive"
                          });
                        }
                      }
                    }}
                  />
                  {clinicForm.slike.length > 0 && (
                    <div className="mt-3 grid grid-cols-4 gap-2">
                      {clinicForm.slike.map((img, idx) => (
                        <div key={idx} className="relative group">
                          <img src={img} alt={`Slika ${idx + 1}`} className="w-full h-24 object-cover rounded-lg" />
                          <button
                            type="button"
                            onClick={() => {
                              setClinicForm({ ...clinicForm, slike: clinicForm.slike.filter((_, i) => i !== idx) });
                              toast({
                                title: "Uspjeh",
                                description: "Slika je uklonjena"
                              });
                            }}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Latitude (Google Maps)</label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="43.8563"
                      value={clinicForm.latitude}
                      onChange={(e) => setClinicForm({ ...clinicForm, latitude: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Longitude (Google Maps)</label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="18.4131"
                      value={clinicForm.longitude}
                      onChange={(e) => setClinicForm({ ...clinicForm, longitude: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Google Maps Link</label>
                  <Input
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={clinicForm.google_maps_link}
                    onChange={(e) => setClinicForm({ ...clinicForm, google_maps_link: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Link za navigaciju do lokacije klinike</p>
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
        latitude: '', longitude: '', google_maps_link: '',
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
                        <p className="text-xs text-muted-foreground">{clinic.telefon} • {clinic.contact_email || clinic.email || 'Nema email-a'}</p>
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
                {editingSpecialty ? 'Uredi specijalnost' : 'Dodaj specijalnost'}
              </h2>
              
              <form onSubmit={editingSpecialty ? (e) => { e.preventDefault(); handleUpdateSpecialty(); } : handleCreateSpecialty} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Naziv specijalnosti"
                    value={specialtyForm.naziv}
                    onChange={(e) => setSpecialtyForm({ ...specialtyForm, naziv: e.target.value })}
                    required
                  />
                  <Select value={specialtyForm.parent_id.toString()} onValueChange={(value) => 
                    setSpecialtyForm({ ...specialtyForm, parent_id: value === "none" ? "" : value })
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Glavna kategorija (opcionalno)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Glavna kategorija</SelectItem>
                      {specialties.map(category => (
                        <SelectItem key={category.id} value={category.id.toString()}>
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
                  {editingSpecialty ? 'Ažuriraj specijalnost' : 'Dodaj specijalnost'}
                </Button>
                {editingSpecialty && (
                  <Button type="button" variant="outline" onClick={() => {
                    setEditingSpecialty(null);
                    setSpecialtyForm({ naziv: '', parent_id: '', opis: '' });
                  }}>
                    Otkaži
                  </Button>
                )}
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
                        <Button variant="outline" size="sm" onClick={() => startEditSpecialty(category)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDeleteSpecialty(category.id)}>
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

          <TabsContent value="cities" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Plus className="h-5 w-5" />
                {editingCity ? 'Uredi grad' : 'Dodaj novi grad'}
              </h2>
              
              <form onSubmit={editingCity ? (e) => { e.preventDefault(); handleUpdateCity(); } : handleCreateCity} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Naziv grada"
                    value={cityForm.naziv}
                    onChange={(e) => setCityForm({ ...cityForm, naziv: e.target.value })}
                    required
                  />
                  <Input
                    placeholder="Populacija (npr. 275,524)"
                    value={cityForm.populacija}
                    onChange={(e) => setCityForm({ ...cityForm, populacija: e.target.value })}
                  />
                </div>

                <Textarea
                  placeholder="Kratak opis grada"
                  value={cityForm.opis}
                  onChange={(e) => setCityForm({ ...cityForm, opis: e.target.value })}
                  required
                  rows={2}
                />

                <Textarea
                  placeholder="Detaljan opis zdravstvene infrastrukture"
                  value={cityForm.detaljni_opis}
                  onChange={(e) => setCityForm({ ...cityForm, detaljni_opis: e.target.value })}
                  required
                  rows={4}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Broj bolnica</label>
                    <Input
                      type="number"
                      placeholder="Broj bolnica"
                      value={cityForm.broj_bolnica}
                      onChange={(e) => setCityForm({ ...cityForm, broj_bolnica: parseInt(e.target.value) || 0 })}
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Broj doktora (procjena)</label>
                    <Input
                      type="number"
                      placeholder="Broj doktora"
                      value={cityForm.broj_doktora}
                      onChange={(e) => setCityForm({ ...cityForm, broj_doktora: parseInt(e.target.value) || 0 })}
                      min="0"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Broj klinika (procjena)</label>
                    <Input
                      type="number"
                      placeholder="Broj klinika"
                      value={cityForm.broj_klinika}
                      onChange={(e) => setCityForm({ ...cityForm, broj_klinika: parseInt(e.target.value) || 0 })}
                      min="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Broj hitne pomoći</label>
                  <Input
                    placeholder="Broj hitne pomoći (npr. 124)"
                    value={cityForm.hitna_pomoc}
                    onChange={(e) => setCityForm({ ...cityForm, hitna_pomoc: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Ključne tačke (zdravstvene institucije, usluge)</label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      placeholder="Dodaj ključnu tačku"
                      value={newKeyPoint}
                      onChange={(e) => setNewKeyPoint(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addKeyPoint();
                        }
                      }}
                    />
                    <Button type="button" onClick={addKeyPoint} variant="outline">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {cityForm.kljucne_tacke.map((point, index) => (
                      <div key={index} className="flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full">
                        <span className="text-sm">{point}</span>
                        <button
                          type="button"
                          onClick={() => removeKeyPoint(index)}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="aktivan"
                    checked={cityForm.aktivan}
                    onChange={(e) => setCityForm({ ...cityForm, aktivan: e.target.checked })}
                    className="rounded"
                  />
                  <label htmlFor="aktivan" className="text-sm font-medium">Aktivan</label>
                </div>

                <div className="flex gap-2">
                  <Button type="submit" variant="medical">
                    {editingCity ? 'Ažuriraj grad' : 'Dodaj grad'}
                  </Button>
                  {editingCity && (
                    <Button type="button" variant="outline" onClick={() => {
                      setEditingCity(null);
                      setCityForm({
                        naziv: '',
                        slug: '',
                        opis: '',
                        detaljni_opis: '',
                        populacija: '',
                        broj_bolnica: 0,
                        broj_doktora: 0,
                        broj_klinika: 0,
                        hitna_pomoc: '124',
                        kljucne_tacke: [],
                        aktivan: true
                      });
                      setNewKeyPoint('');
                    }}>
                      Otkaži
                    </Button>
                  )}
                </div>
              </form>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Postojeći gradovi</h3>
              <div className="space-y-3">
                {cities.map(city => (
                  <div key={city.id} className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-lg">{city.naziv}</h4>
                        {!city.aktivan && (
                          <span className="text-xs bg-destructive/10 text-destructive px-2 py-1 rounded">
                            Neaktivan
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{city.opis}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                        <div>
                          <span className="font-medium">Populacija:</span> {city.populacija || 'N/A'}
                        </div>
                        <div>
                          <span className="font-medium">Bolnice:</span> {city.broj_bolnica}
                        </div>
                        <div>
                          <span className="font-medium">Doktori:</span> {city.broj_doktora}+
                        </div>
                        <div>
                          <span className="font-medium">Klinike:</span> {city.broj_klinika}+
                        </div>
                      </div>
                      {city.kljucne_tacke && city.kljucne_tacke.length > 0 && (
                        <div className="mt-2">
                          <span className="text-xs font-medium">Ključne tačke:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {city.kljucne_tacke.slice(0, 3).map((point, idx) => (
                              <span key={idx} className="text-xs bg-primary/10 px-2 py-1 rounded">
                                {point}
                              </span>
                            ))}
                            {city.kljucne_tacke.length > 3 && (
                              <span className="text-xs text-muted-foreground">
                                +{city.kljucne_tacke.length - 3} više
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button variant="outline" size="sm" onClick={() => startEditCity(city)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteCity(city.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
        </div>
      </div>
    </>
  );
}