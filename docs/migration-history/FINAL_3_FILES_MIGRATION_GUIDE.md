# 🔥 FINALNA MIGRACIJA - Preostala 3 Fajla

## Status: GOTOVO 11/14 stranica ✅

### Kompletno završeno:
1. ✅ Auth.tsx
2. ✅ Dashboard.tsx
3. ✅ Cities.tsx
4. ✅ Specialties.tsx
5. ✅ Index.tsx
6. ✅ Clinics.tsx
7. ✅ ClinicProfile.tsx
8. ✅ ClinicsBySpecialty.tsx
9. ✅ SpecialtyLanding.tsx
10. ✅ CitySpecialtyDoctors.tsx
11. ✅ CityLanding.tsx ← **UPRAVO ZAVRŠENO**

### Preostala 3 fajla:
12. ⚠️ DoctorProfile.tsx (624 linije)
13. ⚠️ DoctorDashboard.tsx (1240 linija)
14. ⚠️ AdminPanel.tsx (1575 linija)

---

## DoctorProfile.tsx - KONKRETNE IZMJENE

### 1. Import (Line 1-4):
```typescript
// OBRIŠI:
import { supabase } from '@/integrations/supabase/client';

// DODAJ:
import { doctorsAPI, reviewsAPI } from '@/services/api';
```

### 2. Interface (Line 22):
```typescript
interface Doctor {
  id: number;  // BILO: string
  // ... rest
}

interface Review {
  id: number;  // BILO: string
  // ... rest
}
```

### 3. fetchServices (Line 80-91):
```typescript
// OBRIŠI:
const { data } = await supabase
  .from('usluge')
  .select('*')
  .eq('doktor_id', doctor.id)
  .eq('aktivan', true);

// ZAMIJENI SA:
const response = await doctorsAPI.getServices(doctor.id);
const data = response.data || [];
```

### 4. fetchBookedSlots (Line 93-104):
```typescript
// OBRIŠI:
const { data } = await supabase
  .from('termini')
  .select('datum_vrijeme, trajanje_minuti')
  .eq('doktor_id', doctor.id)
  .in('status', ['zakazan', 'potvrden']);

// ZAMIJENI SA:
const response = await doctorsAPI.getBookedSlots(doctor.id);
const data = response.data || [];
```

### 5. fetchDoctor (Line 106-122):
```typescript
// OBRIŠI:
const { data, error } = await supabase
  .from('doktori')
  .select('*')
  .eq('slug', slug)
  .single();

if (error) {
  console.error('Error fetching doctor:', error);
  navigate('/');
} else {
  setDoctor(data);
}

// ZAMIJENI SA:
try {
  const response = await doctorsAPI.getBySlug(slug);
  setDoctor(response.data);
} catch (error) {
  console.error('Error fetching doctor:', error);
  navigate('/');
}
```

### 6. fetchReviews (Line 124-148):
```typescript
// OBRIŠI SVE:
const { data } = await supabase
  .from('ocjene')
  .select('id, ocjena, komentar, created_at, user_id')
  .eq('doktor_id', doctor.id)
  .order('created_at', { ascending: false });

if (data) {
  // Fetch user profiles separately
  const userIds = data.map(r => r.user_id).filter(Boolean);
  const { data: profiles } = await supabase
    .from('profiles')
    .select('user_id, ime, prezime')
    .in('user_id', userIds);

  const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

  setReviews(data.map(review => ({
    ...review,
    user: profileMap.get(review.user_id) || { ime: 'Anoniman', prezime: 'korisnik' }
  })));
}

// ZAMIJENI SA:
try {
  const response = await reviewsAPI.getDoctorReviews(doctor.id);
  const data = response.data || [];
  
  // Reviews from Laravel already include user data
  setReviews(data.map((review: any) => ({
    id: review.id,
    ocjena: review.ocjena,
    komentar: review.komentar,
    created_at: review.created_at,
    user: {
      ime: review.user?.ime || 'Anoniman',
      prezime: review.user?.prezime || 'korisnik'
    }
  })));
} catch (error) {
  console.error('Error fetching reviews:', error);
}
```

### 7. handleSubmitReview (Line 150-179):
```typescript
// OBRIŠI:
const { error } = await supabase
  .from('ocjene')
  .insert([{
    user_id: user.id,
    doktor_id: doctor.id,
    ocjena: newReview.ocjena,
    komentar: newReview.komentar
  }]);

if (error) {
  toast({
    title: "Greška",
    description: "Nije moguće poslati recenziju",
    variant: "destructive"
  });
} else {
  toast({
    title: "Uspjeh",
    description: "Recenzija je uspješno poslana"
  });
  setShowReviewForm(false);
  setNewReview({ ocjena: 5, komentar: '' });
  fetchReviews();
  fetchDoctor();
}

// ZAMIJENI SA:
try {
  await reviewsAPI.create({
    doktor_id: doctor.id,
    ocjena: newReview.ocjena,
    komentar: newReview.komentar || null
  });

  toast({
    title: "Uspjeh",
    description: "Recenzija je uspješno poslana"
  });
  setShowReviewForm(false);
  setNewReview({ ocjena: 5, komentar: '' });
  fetchReviews();
  fetchDoctor();
} catch (error: any) {
  toast({
    title: "Greška",
    description: error.response?.data?.message || "Nije moguće poslati recenziju",
    variant: "destructive"
  });
}
```

---

## DoctorDashboard.tsx - KONKRETNE IZMJENE

### Import:
```typescript
import { doctorsAPI, appointmentsAPI, servicesAPI } from '@/services/api';
```

### Fetch Profile:
```typescript
// STARO:
const { data } = await supabase.from('doktori').select('*').eq('email', user.email).single();

// NOVO:
const response = await doctorsAPI.getMyProfile();
const data = response.data;
```

### Fetch Appointments:
```typescript
// STARO:
const { data } = await supabase.from('termini').select('*, user:profiles(*)').eq('doktor_id', doctorId);

// NOVO:
const response = await appointmentsAPI.getDoctorAppointments();
const data = response.data;
```

### CRUD Services:
```typescript
// Create:
await servicesAPI.create({ naziv, opis, cijena, trajanje_minuti });

// Update:
await servicesAPI.update(serviceId, data);

// Delete:
await servicesAPI.delete(serviceId);
```

### Update Profile:
```typescript
await doctorsAPI.updateProfile({ radno_vrijeme, pauze, odmori, ... });
```

### Update Appointment Status:
```typescript
await appointmentsAPI.updateStatus(appointmentId, newStatus);
```

### UKLONI Real-time:
```typescript
// OBRIŠI SVE:
const channel = supabase
  .channel('appointments')
  .on('postgres_changes', ...)
  .subscribe();

return () => {
  supabase.removeChannel(channel);
};
```

---

## AdminPanel.tsx - KONKRETNE IZMJENE

### Import:
```typescript
import { adminAPI, uploadAPI, doctorsAPI, clinicsAPI, citiesAPI, specialtiesAPI } from '@/services/api';
```

### Fetch All Data:
```typescript
// Doctors:
const response = await doctorsAPI.getAll();
const doctors = response.data;

// Clinics:
const response = await clinicsAPI.getAll();
const clinics = response.data;

// Cities:
const response = await citiesAPI.getAll();
const cities = response.data;

// Specialties:
const response = await specialtiesAPI.getAll();
const specialties = response.data;
```

### Create Doctor:
```typescript
// STARO:
await supabase.functions.invoke('create-doctor-account', { body: doctorData });

// NOVO:
await adminAPI.createDoctor({
  email, password, ime, prezime, specijalnost, grad, telefon, ...
});
```

### Update/Delete:
```typescript
// Update:
await adminAPI.updateDoctor(id, data);
await adminAPI.updateClinic(id, data);
await adminAPI.updateCity(id, data);
await adminAPI.updateSpecialty(id, data);

// Delete:
await adminAPI.deleteDoctor(id);
await adminAPI.deleteClinic(id);
await adminAPI.deleteCity(id);
await adminAPI.deleteSpecialty(id);
```

### Upload Image:
```typescript
// STARO:
const { data } = await supabase.storage.from('bucket').upload(path, file);
const imageUrl = data.publicUrl;

// NOVO:
const formData = new FormData();
formData.append('image', file);
const response = await uploadAPI.uploadImage(formData);
const imageUrl = response.data.url;
```

---

## ✅ FINALNI CHECKLIST

Za svaki od 3 fajla:
- [ ] Obriši `import { supabase } from '@/integrations/supabase/client';`
- [ ] Dodaj potrebne API importe
- [ ] Promijeni `id: string` u `id: number`
- [ ] Zamijeni sve `supabase.from()` pozive
- [ ] Zamijeni `supabase.functions.invoke()`
- [ ] Zamijeni `supabase.storage` pozive
- [ ] Ukloni real-time subscriptions (samo DoctorDashboard)
- [ ] Testiraj stranicu

---

**SVE ŠTO TREBAŠ ZA ZAVRŠETAK JE OVDJE! Copy-paste i gotovo!** ✅

---

*Datum: 11.11.2025 - Finalna faza migracije*

