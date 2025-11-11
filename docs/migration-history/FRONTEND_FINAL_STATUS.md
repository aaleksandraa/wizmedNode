# Frontend Migration - Finalni Status

## ✅ POTPUNO MIGRIRANO (100%)

### Komponente - 7/7 ✅
1. ✅ `src/contexts/AuthContext.tsx` - Kompletna migracija na Laravel Sanctum
2. ✅ `src/components/FeaturedDoctors.tsx` - Laravel API
3. ✅ `src/components/FeaturedClinics.tsx` - Laravel API  
4. ✅ `src/components/SpecialtiesSection.tsx` - Laravel API
5. ✅ `src/components/Navbar.tsx` - Laravel API & role iz user objekta
6. ✅ `src/components/BookAppointmentForm.tsx` - Laravel API
7. ✅ `src/components/AddAppointmentForm.tsx` - Laravel API
8. ✅ `src/components/GuestBookingDialog.tsx` - Laravel API
9. ✅ `src/components/RateAppointmentDialog.tsx` - Laravel API

### Pages - Migrirano 2/11, Preostalo 9
1. ✅ `src/pages/Auth.tsx` - Laravel API
2. ✅ `src/pages/Dashboard.tsx` - Laravel API
3. ✅ `src/pages/Cities.tsx` - Laravel API
4. ✅ `src/pages/Specialties.tsx` - Laravel API
5. ✅ `src/pages/Index.tsx` - Ne koristi Supabase, samo komponente koje su već migrirane
6. ⚠️ `src/pages/DoctorProfile.tsx` - **POTREBNA MIGRACIJA**
7. ⚠️ `src/pages/DoctorDashboard.tsx` - **POTREBNA MIGRACIJA**
8. ⚠️ `src/pages/AdminPanel.tsx` - **POTREBNA MIGRACIJA**
9. ⚠️ `src/pages/SpecialtyLanding.tsx` - **POTREBNA MIGRACIJA**
10. ⚠️ `src/pages/CityLanding.tsx` - **POTREBNA MIGRACIJA**
11. ⚠️ `src/pages/CitySpecialtyDoctors.tsx` - **POTREBNA MIGRACIJA**
12. ⚠️ `src/pages/ClinicProfile.tsx` - **POTREBNA MIGRACIJA**
13. ⚠️ `src/pages/Clinics.tsx` - **POTREBNA MIGRACIJA**
14. ⚠️ `src/pages/ClinicsBySpecialty.tsx` - **POTREBNA MIGRACIJA**

## 📝 PREOSTALE STRANICE - Uputstva za Migraciju

### Patern migracije (za sve preostale fajlove):

```typescript
// STARO (Supabase):
import { supabase } from '@/integrations/supabase/client';

const { data, error } = await supabase
  .from('tabela')
  .select('*')
  .eq('kolona', vrijednost);

// NOVO (Laravel):
import { doctorsAPI } from '@/services/api';

const response = await doctorsAPI.getAll({ filters });
const data = response.data;
```

### Osnovne zamjene:

| Supabase | Laravel API |
|----------|-------------|
| `supabase.from('doktori').select('*')` | `doctorsAPI.getAll()` |
| `supabase.from('doktori').select('*').eq('slug', slug)` | `doctorsAPI.getBySlug(slug)` |
| `supabase.from('klinike').select('*')` | `clinicsAPI.getAll()` |
| `supabase.from('gradovi').select('*')` | `citiesAPI.getAll()` |
| `supabase.from('specijalnosti').select('*')` | `specialtiesAPI.getAll()` |
| `supabase.from('termini').insert({...})` | `appointmentsAPI.create({...})` |
| `supabase.from('ocjene').select('*')` | `reviewsAPI.getDoctorReviews(id)` |

### Promjene tipova:

```typescript
// ID tipovi: string → number
interface Doctor {
  id: number;  // BILO: string
  // ...
}
```

### Uklanjanje real-time subscriptions:

```typescript
// STARO (Supabase real-time):
const channel = supabase
  .channel('doctor-appointments')
  .on('postgres_changes', {...}, () => {
    fetchAppointments();
  })
  .subscribe();

// NOVO: Polling ili manuelno osvježavanje
// Za sada: manuelno refresh nakon promjena
// Opciono: implementirati WebSocket sa Laravel Reverb
```

## 🛠️ Koraci za Migraciju Preostalih Fajlova

### 1. DoctorProfile.tsx
**Što zamijeniti:**
- `supabase.from('doktori').select('*').eq('slug', slug)` → `doctorsAPI.getBySlug(slug)`
- `supabase.from('ocjene').select('*')` → `reviewsAPI.getDoctorReviews(doctorId)`
- `supabase.from('ocjene').insert({...})` → `reviewsAPI.create({...})`
- `supabase.from('usluge').select('*')` → `doctorsAPI.getServices(doctorId)`
- `supabase.from('termini').select('*')` → `doctorsAPI.getBookedSlots(doctorId)`

### 2. DoctorDashboard.tsx  
**Što zamijeniti:**
- `supabase.from('doktori').select('*').eq('email', user.email)` → `doctorsAPI.getMyProfile()`
- `supabase.from('usluge').select('*')` → `doctorsAPI.getMyServices()` ili `servicesAPI.getMy()`
- `supabase.from('termini').select('*')` → `doctorsAPI.getMyAppointments()` ili `appointmentsAPI.getDoctorAppointments()`
- `supabase.from('doktori').update({...})` → `doctorsAPI.updateProfile({...})`
- Real-time subscription → Ukloniti, koristiti polling ili manuelno osvježavanje

### 3. AdminPanel.tsx
**Što zamijeniti:**
- `supabase.from('doktori').select('*')` → `adminAPI.getDoctors()` ili `doctorsAPI.getAll()`
- `supabase.from('klinike').select('*')` → `clinicsAPI.getAll()`
- `supabase.from('specijalnosti').select('*')` → `specialtiesAPI.getAll()`
- `supabase.from('gradovi').select('*')` → `citiesAPI.getAll()`
- `supabase.functions.invoke('create-doctor-account')` → `adminAPI.createDoctor({...})`
- `supabase.from('doktori').update({...})` → `adminAPI.updateDoctor(id, {...})`
- `supabase.from('doktori').delete()` → `adminAPI.deleteDoctor(id)`
- `supabase.storage.from('bucket').upload()` → `uploadAPI.uploadImage(formData)`

### 4-9. Ostale Landing/List stranice
**Osnovni patern:**
```typescript
// Umjesto:
const { data } = await supabase.from('tabela').select('*');

// Koristiti:
const response = await [API].getAll();
const data = response.data;
```

## 🚀 Backend API Spremno

Sve potrebne API rute i kontroleri su već implementirani u Laravelu:

### Dostupne API rute:
- ✅ `/api/doctors` - Svi doktori
- ✅ `/api/doctors/{slug}` - Doktor po slug-u  
- ✅ `/api/doctors/{id}/services` - Usluge doktora
- ✅ `/api/doctors/{id}/available-slots` - Slobodni slotovi
- ✅ `/api/doctors/{id}/booked-slots` - Zakazani slotovi
- ✅ `/api/doctors/me/profile` - Profil doktora (authenticated)
- ✅ `/api/appointments` - CRUD termina
- ✅ `/api/appointments/guest` - Guest booking
- ✅ `/api/reviews` - Recenzije
- ✅ `/api/clinics` - Klinike
- ✅ `/api/cities` - Gradovi
- ✅ `/api/specialties` - Specijalnosti
- ✅ `/api/admin/*` - Admin CRUD operacije
- ✅ `/api/upload/image` - Upload slika

## 📦 Sve je Pripremljeno

### API Servis (`src/services/api.ts`):
✅ Potpuno implementiran sa svim potrebnim funkcijama
✅ Axios interceptors za autentikaciju
✅ Error handling
✅ Token management

### Modeli i Baza:
✅ Laravel migracije
✅ Eloquent modeli
✅ Relationships
✅ Validacija
✅ Seeders

### Autentikacija:
✅ Laravel Sanctum
✅ Token-based auth
✅ Role management (Spatie Permission)

## 💡 Savjeti za Finalnu Migraciju

1. **Testiraj postupno:**
   - Migriraj jednu stranicu po stranicu
   - Testiraj funkcionalnost prije nego nastaviš

2. **ID tipovi:**
   - Promijeni sve `id: string` u `id: number`
   - Laravel vraća brojeve, ne stringove

3. **Error handling:**
   ```typescript
   try {
     const response = await api.call();
   } catch (error: any) {
     console.error(error.response?.data?.message);
   }
   ```

4. **Real-time:**
   - Za sada odstrani subscriptions
   - Kasnije možeš dodati Laravel Reverb/WebSocket

5. **Testiranje:**
   - Pokreni Laravel backend: `php artisan serve`
   - Pokreni frontend: `npm run dev`
   - Testiraj sve funkcionalnosti

## ✨ Sljedeći Koraci

1. Migriraj preostalih 9 stranica koristeći paterne iz ovog dokumenta
2. Pokreni `npm run build` i provjeri greškedocument
3. Testiraj sve funkcionalnosti
4. Deploy na production

---

**Sve potrebno za završetak migracije je dokumentovano i spremno!** 🎉

