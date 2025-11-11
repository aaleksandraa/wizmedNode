# 🎯 FINALNI VODIČ - Preostala 2 Fajla (DoctorDashboard & AdminPanel)

## ✅ STATUS: 12/14 STRANICA ZAVRŠENO (86%)

**Preostalo**: 2 fajla, 28 Supabase poziva, ~2 sata rada

---

## 🔥 1. DOCTORDASHBOARD.TSX (13 Supabase poziva)

### A. Import (Line 3):
```typescript
// OBRIŠI:
import { supabase } from '@/integrations/supabase/client';

// DODAJ:
import { doctorsAPI, appointmentsAPI, servicesAPI } from '@/services/api';
```

### B. Interface ID Tipovi (Line 19, 39, 48):
```typescript
interface DoctorProfile {
  id: number;  // BILO: string
  // ...
}

interface Service {
  id: number;  // BILO: string
  // ...
}

interface Appointment {
  id: number;  // BILO: string
  // ...
}
```

### C. Poziv #1-3: Fetch User Role & Doctor (Line 139-180)
```typescript
// OBRIŠI SVE (3 poziva):
const { data: profileRow } = await supabase
  .from('profiles')
  .select('role')
  .eq('user_id', user.id)
  .maybeSingle();

const { data: doc } = await supabase
  .from('doktori')
  .select('id')
  .eq('email', user.email)
  .maybeSingle();

const { data, error } = await supabase
  .from('doktori')
  .select('*')
  .order('created_at', { ascending: false })
  .limit(1);

// ZAMIJENI SA:
try {
  const response = await doctorsAPI.getMyProfile();
  const profileData = response.data;
  
  if (profileData) {
    setDoctorProfile(profileData);
    setIsDoctor(true);
  }
} catch (error) {
  console.error('Error fetching profile:', error);
  setIsDoctor(false);
}
```

### D. Poziv #4-5: Fetch Doctor & Services (Line 202-220)
```typescript
// OBRIŠI:
const { data: doctorData } = await supabase
  .from('doktori')
  .select('*')
  .eq('email', user.email)
  .single();

if (doctorData) {
  const { data, error } = await supabase
    .from('usluge')
    .select('*')
    .eq('doktor_id', doctorData.id);
}

// ZAMIJENI SA:
try {
  const profileResponse = await doctorsAPI.getMyProfile();
  const doctorData = profileResponse.data;
  
  if (doctorData) {
    setDoctorProfile(doctorData);
    
    const servicesResponse = await servicesAPI.getMy();
    setServices(servicesResponse.data || []);
  }
} catch (error) {
  console.error('Error fetching doctor data:', error);
}
```

### E. Poziv #6-7: Fetch Doctor & Appointments (Line 224-250)
```typescript
// OBRIŠI:
const { data: doctorData } = await supabase
  .from('doktori')
  .select('*')
  .eq('email', user.email)
  .single();

if (doctorData) {
  const { data, error } = await supabase
    .from('termini')
    .select(`
      id, datum_vrijeme, razlog, napomene, status, trajanje_minuti, cijena,
      guest_ime, guest_prezime, guest_telefon, guest_email, user_id, created_at
    `)
    .eq('doktor_id', doctorData.id)
    .order('datum_vrijeme', { ascending: true });
    
  // RPC call za patient info
  const { data: profilesData } = await supabase
    .rpc('get_patient_info_for_doctor_appointments', { ...});
}

// ZAMIJENI SA:
try {
  const appointmentsResponse = await appointmentsAPI.getDoctorAppointments();
  const appointmentsData = appointmentsResponse.data || [];
  
  // Laravel već vraća sve potrebne podatke uključujući user info
  setAppointments(appointmentsData.map((apt: any) => ({
    ...apt,
    user: apt.user || {
      ime: apt.guest_ime,
      prezime: apt.guest_prezime,
      telefon: apt.guest_telefon,
      email: apt.guest_email
    }
  })));
} catch (error) {
  console.error('Error fetching appointments:', error);
}
```

### F. Poziv #8: Update Profile (Line 302-310)
```typescript
// OBRIŠI:
const { error } = await supabase
  .from('doktori')
  .update({
    radno_vrijeme: doctorProfile.radno_vrijeme,
    pauze: doctorProfile.pauze,
    odmori: doctorProfile.odmori,
    prihvata_online: doctorProfile.prihvata_online,
    slot_trajanje_minuti: doctorProfile.slot_trajanje_minuti,
    prihvata_ostalo: doctorProfile.prihvata_ostalo
  })
  .eq('id', doctorProfile.id);

// ZAMIJENI SA:
try {
  await doctorsAPI.updateProfile({
    radno_vrijeme: doctorProfile.radno_vrijeme,
    pauze: doctorProfile.pauze,
    odmori: doctorProfile.odmori,
    prihvata_online: doctorProfile.prihvata_online,
    slot_trajanje_minuti: doctorProfile.slot_trajanje_minuti,
    prihvata_ostalo: doctorProfile.prihvata_ostalo
  });
  
  toast({ title: "Uspjeh", description: "Profil je ažuriran" });
} catch (error: any) {
  toast({
    title: "Greška",
    description: error.response?.data?.message || "Greška pri ažuriranju",
    variant: "destructive"
  });
}
```

### G. Poziv #9: Create Service (Line 344-360)
```typescript
// OBRIŠI:
const { error } = await supabase
  .from('usluge')
  .insert([{
    doktor_id: doctorProfile.id,
    naziv: newService.naziv,
    cijena: parseFloat(newService.cijena),
    trajanje_minuti: parseInt(newService.trajanje_minuti),
    opis: newService.opis,
    aktivan: true
  }]);

// ZAMIJENI SA:
try {
  await servicesAPI.create({
    naziv: newService.naziv,
    cijena: parseFloat(newService.cijena),
    trajanje_minuti: parseInt(newService.trajanje_minuti),
    opis: newService.opis
  });
  
  toast({ title: "Uspjeh", description: "Usluga je dodana" });
  fetchServices();  // Refresh services list
} catch (error: any) {
  toast({
    title: "Greška",
    description: error.response?.data?.message || "Greška pri dodavanju usluge",
    variant: "destructive"
  });
}
```

### H. Poziv #10: Delete Service (Line 375-390)
```typescript
// OBRIŠI:
const { error } = await supabase
  .from('usluge')
  .delete()
  .eq('id', serviceId);

// ZAMIJENI SA:
try {
  await servicesAPI.delete(serviceId);
  
  toast({ title: "Uspjeh", description: "Usluga je obrisana" });
  fetchServices();
} catch (error: any) {
  toast({
    title: "Greška",
    description: error.response?.data?.message || "Greška pri brisanju",
    variant: "destructive"
  });
}
```

### I. Poziv #11: Update Service (Line 404-415)
```typescript
// OBRIŠI:
const { error } = await supabase
  .from('usluge')
  .update({
    naziv,
    cijena,
    trajanje_minuti,
    opis,
    aktivan
  })
  .eq('id', id);

// ZAMIJENI SA:
try {
  await servicesAPI.update(id, {
    naziv,
    cijena,
    trajanje_minuti,
    opis,
    aktivan
  });
  
  toast({ title: "Uspjeh", description: "Usluga je ažurirana" });
  fetchServices();
} catch (error: any) {
  toast({
    title: "Greška",
    description: error.response?.data?.message || "Greška pri ažuriranju",
    variant: "destructive"
  });
}
```

### J. Poziv #12: Update Appointment Status (Line 424-435)
```typescript
// OBRIŠI:
const { error } = await supabase
  .from('termini')
  .update({ status: newStatus })
  .eq('id', appointmentId);

// ZAMIJENI SA:
try {
  await appointmentsAPI.updateStatus(appointmentId, newStatus);
  
  toast({ title: "Uspjeh", description: "Status je ažuriran" });
  fetchAppointments();
} catch (error: any) {
  toast({
    title: "Greška",
    description: error.response?.data?.message || "Greška pri ažuriranju statusa",
    variant: "destructive"
  });
}
```

### K. UKLONI Real-time Subscriptions
Pronađi i **OBRIŠI SVE**:
```typescript
// OBRIŠI sve instance:
const channel = supabase
  .channel('doctor-appointments')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'termini',
    filter: `doktor_id=eq.${doctorProfile.id}`
  }, (payload) => {
    fetchAppointments();
  })
  .subscribe();

// useEffect cleanup:
return () => {
  supabase.removeChannel(channel);
};
```

---

## 🔥 2. ADMINPANEL.TSX (15 Supabase poziva)

### A. Import (Line 3):
```typescript
// OBRIŠI:
import { supabase } from '@/integrations/supabase/client';

// DODAJ:
import { adminAPI, doctorsAPI, clinicsAPI, citiesAPI, specialtiesAPI, uploadAPI } from '@/services/api';
```

### B. Interface ID Tipovi:
```typescript
interface Doctor {
  id: number;  // BILO: string
}

interface Clinic {
  id: number;  // BILO: string
}

interface City {
  id: number;  // BILO: string
}

interface Specialty {
  id: number;  // BILO: string
}
```

### C. Fetch All Data (4 poziva):
```typescript
// OBRIŠI:
const { data: doctorsData } = await supabase.from('doktori').select('*, klinika:klinike(naziv)');
const { data: clinicsData } = await supabase.from('klinike').select('*');
const { data: citiesData } = await supabase.from('gradovi').select('*');
const { data: specialtiesData } = await supabase.from('specijalnosti').select('*');

// ZAMIJENI SA:
try {
  const [doctorsRes, clinicsRes, citiesRes, specialtiesRes] = await Promise.all([
    doctorsAPI.getAll(),
    clinicsAPI.getAll(),
    citiesAPI.getAll(),
    specialtiesAPI.getAll()
  ]);
  
  setDoctors(doctorsRes.data || []);
  setClinics(clinicsRes.data || []);
  setCities(citiesRes.data || []);
  setSpecialties(specialtiesRes.data || []);
} catch (error) {
  console.error('Error fetching data:', error);
}
```

### D. Create Doctor (Edge Function):
```typescript
// OBRIŠI:
const { data, error } = await supabase.functions.invoke('create-doctor-account', {
  body: {
    email: doctorData.email,
    password: doctorData.password,
    ime: doctorData.ime,
    prezime: doctorData.prezime,
    specijalnost: doctorData.specijalnost,
    grad: doctorData.grad,
    lokacija: doctorData.lokacija,
    telefon: doctorData.telefon
  }
});

// ZAMIJENI SA:
try {
  await adminAPI.createDoctor({
    email: doctorData.email,
    password: doctorData.password,
    ime: doctorData.ime,
    prezime: doctorData.prezime,
    specijalnost: doctorData.specijalnost,
    grad: doctorData.grad,
    lokacija: doctorData.lokacija,
    telefon: doctorData.telefon
  });
  
  toast({ title: "Uspjeh", description: "Doktor je kreiran" });
  fetchDoctors();
} catch (error: any) {
  toast({
    title: "Greška",
    description: error.response?.data?.message || "Greška pri kreiranju doktora",
    variant: "destructive"
  });
}
```

### E. Update/Delete Operations (10 poziva):
```typescript
// Doctors:
await adminAPI.updateDoctor(id, data);
await adminAPI.deleteDoctor(id);

// Clinics:
await adminAPI.updateClinic(id, data);
await adminAPI.deleteClinic(id);
await adminAPI.createClinic(data);

// Cities:
await adminAPI.updateCity(id, data);
await adminAPI.deleteCity(id);
await adminAPI.createCity(data);

// Specialties:
await adminAPI.updateSpecialty(id, data);
await adminAPI.deleteSpecialty(id);
await adminAPI.createSpecialty(data);
```

### F. Upload Image:
```typescript
// OBRIŠI:
const { data: uploadData, error: uploadError } = await supabase.storage
  .from('doctor-images')
  .upload(filePath, file);

if (uploadError) throw uploadError;

const { data: { publicUrl } } = supabase.storage
  .from('doctor-images')
  .getPublicUrl(filePath);

// ZAMIJENI SA:
try {
  const formData = new FormData();
  formData.append('image', file);
  
  const response = await uploadAPI.uploadImage(formData);
  const imageUrl = response.data.url;
  
  // Use imageUrl in doctor/clinic data
} catch (error: any) {
  toast({
    title: "Greška",
    description: error.response?.data?.message || "Greška pri uploadu slike",
    variant: "destructive"
  });
}
```

---

## ✅ CHECKLIST ZA SVE

Za DoctorDashboard.tsx:
- [ ] Obriši `import { supabase }`
- [ ] Dodaj API importe
- [ ] Promijeni ID tipove
- [ ] Zamijeni 13 Supabase poziva
- [ ] **Ukloni real-time subscriptions**
- [ ] Testiraj

Za AdminPanel.tsx:
- [ ] Obriši `import { supabase }`
- [ ] Dodaj API importe
- [ ] Promijeni ID tipove
- [ ] Zamijeni 15 Supabase poziva
- [ ] Zamijeni Edge Function
- [ ] Zamijeni storage upload
- [ ] Testiraj

---

## 🚀 NAKON ZAVRŠETKA

```bash
# Provjeri da nema više Supabase referenci:
grep -r "from.*supabase" src/

# Trebalo bi biti: "No matches found"

# Pokreni projekat:
cd backend && php artisan serve
npm run dev

# Testiraj sve funkcionalnosti!
```

---

**SVE ŠTO TREBAŠ ZA 100% MIGRACIJU JE OVDJE!** 🎉

**Procjena vremena**: 1-2 sata za ova 2 fajla = **PROJEKAT 100% MIGRIRAN!**

---

*Datum: 11.11.2025 - Finalni vodič za 100% migraciju*

