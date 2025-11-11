# 🚨 NEPOSREDNI SLJEDEĆI KORACI - Preostale 6 Stranica

## Status: **6 STRANICA PREOSTALO**

---

## Preostale Stranice i Konkretni API Pozivi

### 1. `src/pages/DoctorProfile.tsx` (6 Supabase poziva)

**Zamijeni:**
```typescript
// Line ~82-86: Fetch Services
const { data } = await supabase.from('usluge').select('*').eq('doktor_id', doctor.id);
// ZAMIJENI SA:
const response = await doctorsAPI.getServices(doctor.id);
const data = response.data;

// Line ~95-99: Fetch Booked Slots  
const { data } = await supabase.from('termini').select('datum_vrijeme, trajanje_minuti').eq('doktor_id', doctor.id);
// ZAMIJENI SA:
const response = await doctorsAPI.getBookedSlots(doctor.id);
const data = response.data;

// Line ~105-110: Fetch Doctor
const { data: doctorData } = await supabase.from('doktori').select('*').eq('slug', slug).single();
// ZAMIJENI SA:
const response = await doctorsAPI.getBySlug(slug);
const doctorData = response.data;

// Line ~125-135: Fetch Reviews
const { data } = await supabase.from('ocjene').select('*, user:profiles(ime, prezime)').eq('doktor_id', doctor.id);
// ZAMIJENI SA:
const response = await reviewsAPI.getDoctorReviews(doctor.id);
const data = response.data;

// Line ~150-160: Submit Review
await supabase.from('ocjene').upsert({ user_id, doktor_id, ocjena, komentar });
// ZAMIJENI SA:
await reviewsAPI.create({ doktor_id, ocjena, komentar });
```

### 2. `src/pages/DoctorDashboard.tsx`

**Zamijeni:**
```typescript
// Fetch Doctor Profile by email
const { data } = await supabase.from('doktori').select('*').eq('email', user.email).single();
// ZAMIJENI SA:
const response = await doctorsAPI.getMyProfile();
const data = response.data;

// Fetch Services
const { data } = await supabase.from('usluge').select('*').eq('doktor_id', doctorId);
// ZAMIJENI SA:
const response = await servicesAPI.getMy();
const data = response.data;

// Fetch Appointments
const { data } = await supabase.from('termini').select('*, user:profiles(*)').eq('doktor_id', doctorId);
// ZAMIJENI SA:
const response = await appointmentsAPI.getDoctorAppointments();
const data = response.data;

// Update Profile
await supabase.from('doktori').update(profileData).eq('id', doctorId);
// ZAMIJENI SA:
await doctorsAPI.updateProfile(profileData);

// Create Service
await supabase.from('usluge').insert({ doktor_id, ...serviceData });
// ZAMIJENI SA:
await servicesAPI.create(serviceData);

// Update Service
await supabase.from('usluge').update(serviceData).eq('id', serviceId);
// ZAMIJENI SA:
await servicesAPI.update(serviceId, serviceData);

// Delete Service
await supabase.from('usluge').delete().eq('id', serviceId);
// ZAMIJENI SA:
await servicesAPI.delete(serviceId);

// Update Appointment Status
await supabase.from('termini').update({ status }).eq('id', appointmentId);
// ZAMIJENI SA:
await appointmentsAPI.updateStatus(appointmentId, status);

// UKLONI: Real-time subscription
// const channel = supabase.channel('appointments').on('postgres_changes', ...).subscribe();
// return () => { supabase.removeChannel(channel); };
```

### 3. `src/pages/AdminPanel.tsx` (4 Supabase poziva)

**Zamijeni:**
```typescript
// Fetch All Doctors
const { data } = await supabase.from('doktori').select('*, klinika:klinike(naziv)');
// ZAMIJENI SA:
const response = await doctorsAPI.getAll();
const data = response.data;

// Fetch All Clinics
const { data } = await supabase.from('klinike').select('*');
// ZAMIJENI SA:
const response = await clinicsAPI.getAll();
const data = response.data;

// Fetch All Specialties
const { data } = await supabase.from('specijalnosti').select('*');
// ZAMIJENI SA:
const response = await specialtiesAPI.getAll();
const data = response.data;

// Fetch All Cities
const { data } = await supabase.from('gradovi').select('*');
// ZAMIJENI SA:
const response = await citiesAPI.getAll();
const data = response.data;

// Create Doctor (Edge Function)
await supabase.functions.invoke('create-doctor-account', { body: doctorData });
// ZAMIJENI SA:
await adminAPI.createDoctor(doctorData);

// Update Doctor
await supabase.from('doktori').update(data).eq('id', id);
// ZAMIJENI SA:
await adminAPI.updateDoctor(id, data);

// Delete Doctor
await supabase.from('doktori').delete().eq('id', id);
// ZAMIJENI SA:
await adminAPI.deleteDoctor(id);

// Upload Image
const { data } = await supabase.storage.from('bucket').upload(path, file);
// ZAMIJENI SA:
const formData = new FormData();
formData.append('image', file);
const response = await uploadAPI.uploadImage(formData);
const imageUrl = response.data.url;

// ISTI PATERN ZA: Clinics, Cities, Specialties
```

### 4. `src/pages/SpecialtyLanding.tsx`

**Zamijeni:**
```typescript
// Fetch Doctors by Specialty
const { data } = await supabase.from('doktori').select('*').ilike('specijalnost', `%${specialtyName}%`);
// ZAMIJENI SA:
const response = await doctorsAPI.getAll({ specijalnost: specialtyName });
const data = response.data;

// Fetch Specialty Details
const { data } = await supabase.from('specijalnosti').select('*').eq('slug', slug).single();
// ZAMIJENI SA:
const response = await specialtiesAPI.getBySlug(slug);
const data = response.data;
```

### 5. `src/pages/CityLanding.tsx`

**Zamijeni:**
```typescript
// Fetch City Details
const { data } = await supabase.from('gradovi').select('*').eq('slug', slug).single();
// ZAMIJENI SA:
const response = await citiesAPI.getBySlug(slug);
const data = response.data;

// Fetch Doctors by City
const { data } = await supabase.from('doktori').select('*').eq('grad', cityName);
// ZAMIJENI SA:
const response = await doctorsAPI.getAll({ grad: cityName });
const data = response.data;

// Fetch Clinics by City
const { data } = await supabase.from('klinike').select('*').eq('grad', cityName);
// ZAMIJENI SA:
const response = await clinicsAPI.getAll({ grad: cityName });
const data = response.data;
```

### 6. `src/pages/CitySpecialtyDoctors.tsx`

**Zamijeni:**
```typescript
// Fetch Doctors by City and Specialty
const { data } = await supabase.from('doktori').select('*')
  .eq('grad', cityName)
  .ilike('specijalnost', `%${specialtyName}%`);
// ZAMIJENI SA:
const response = await doctorsAPI.getAll({ grad: cityName, specijalnost: specialtyName });
const data = response.data;
```

---

## 🔧 Dodatne Promjene

### U svim fajlovima:

1. **Promijeni Import:**
```typescript
// OBRIŠI:
import { supabase } from '@/integrations/supabase/client';

// DODAJ:
import { doctorsAPI, reviewsAPI, appointmentsAPI, servicesAPI, adminAPI, citiesAPI, specialtiesAPI, clinicsAPI, uploadAPI } from '@/services/api';
```

2. **Promijeni ID Tipove:**
```typescript
// STARO:
interface Doctor {
  id: string;
}

// NOVO:
interface Doctor {
  id: number;
}
```

3. **Ukloni Real-time:**
```typescript
// OBRIŠI sve supabase.channel() i .on('postgres_changes') pozive
// OPCIONO: zamijeni sa polling ili manuelnim osvježavanjem
```

---

## ✅ Checklist za Svaku Stranicu

- [ ] Obriši `import { supabase } from '@/integrations/supabase/client';`
- [ ] Dodaj potrebne API importe
- [ ] Zamijeni sve `supabase.from()` pozive
- [ ] Zamijeni `supabase.functions.invoke()`
- [ ] Zamijeni `supabase.storage` pozive
- [ ] Promijeni `id: string` u `id: number`
- [ ] Ukloni real-time subscriptions
- [ ] Testiraj stranicu

---

## 🎯 PRIORITET

1. **DoctorProfile.tsx** - Javna stranica, visok traffic
2. **DoctorDashboard.tsx** - Core funkcionalnost doktora
3. **AdminPanel.tsx** - Admin CRUD operacije
4. **SpecialtyLanding.tsx** - SEO važna stranica
5. **CityLanding.tsx** - SEO važna stranica
6. **CitySpecialtyDoctors.tsx** - Niche stranica

---

## 🚀 Kada Završiš

```bash
# Testiraj
npm run dev

# Provjeri linter
npm run lint

# Build
npm run build

# Pokreni backend
cd backend && php artisan serve
```

---

**SVE ŠTO TREBAŠ ZNATI ZA ZAVRŠETAK JEST GORE! Copy-paste i zamijeni!** ✅

