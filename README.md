# 🏥 MediBIH - Platforma za Online Zakazivanje Zdravstvenih Usluga

> Moderna, sigurna i intuitivna platforma za povezivanje pacijenata sa zdravstvenim stručnjacima u Bosni i Hercegovini

---

## 📋 Pregled Projekta

**MediBIH** je full-stack web aplikacija koja omogućava pacijentima da jednostavno pronalaze i zakažu termine kod doktora i zdravstvenih ustanova širom BiH. Projekat je migriran sa Supabase na Laravel backend za bolju kontrolu, sigurnost i performanse.

### Ključne Funkcionalnosti

- 🔍 **Pretraga doktora** po specijalnosti, gradu i ocjenama
- 📅 **Online booking** sa real-time provjerom dostupnosti
- ⭐ **Sistem ocjenjivanja** doktora
- 👤 **Multi-role sistem** (Admin, Doktor, Pacijent)
- 🗺️ **Google Maps integracija** za lokacije
- 📱 **Responsive design** za sve uređaje
- 🔒 **Sigurno zakazivanje** sa zaštitom od race conditions

---

## 🛠️ Tech Stack

### Backend
- **Framework**: Laravel 11
- **Database**: MySQL
- **Authentication**: Laravel Sanctum (Token-based)
- **Authorization**: Spatie Permission
- **Image Processing**: Intervention Image
- **API**: RESTful architecture

### Frontend  
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS + shadcn/ui
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod
- **Maps**: Leaflet / React-Leaflet

---

## 📁 Struktura Projekta

```
zdravlje-bih-pomoc/
├── backend/                 # Laravel 11 API
│   ├── app/
│   │   ├── Http/Controllers/Api/  # API kontroleri
│   │   ├── Models/                # Eloquent modeli
│   │   └── Services/              # Business logika
│   ├── database/
│   │   ├── migrations/            # Database schema
│   │   └── seeders/               # Test podaci
│   ├── routes/api.php             # API rute
│   └── storage/                   # Uploads
├── src/                     # React frontend
│   ├── components/          # UI komponente
│   ├── pages/               # Stranice
│   ├── contexts/            # React contexts
│   ├── services/            # API servisi
│   └── hooks/               # Custom hooks
├── public/                  # Statički assets
└── docs/                    # Dokumentacija
```

---

## 🚀 Instalacija i Pokretanje

### Preduvjeti
- PHP 8.2+
- Composer
- Node.js 18+
- MySQL 8.0+

### Backend Setup

```bash
# Navigiraj u backend folder
cd backend

# Instaliraj dependencies
composer install

# Kopiraj .env fajl
cp .env.example .env

# Generiši application key
php artisan key:generate

# Konfiguriši .env za MySQL
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=zdravlje_bih
# DB_USERNAME=root
# DB_PASSWORD=

# Pokreni migracije i seedere
php artisan migrate:fresh --seed

# Pokreni backend server
php artisan serve
# Backend dostupan na: http://localhost:8000
```

### Frontend Setup

```bash
# Instaliraj dependencies
npm install --legacy-peer-deps

# Kreiraj .env fajl
echo "VITE_API_URL=http://localhost:8000/api" > .env

# Pokreni development server
npm run dev
# Frontend dostupan na: http://localhost:5173
```

---

## 📚 API Dokumentacija

### Autentikacija

```http
POST /api/register
POST /api/login
POST /api/logout
GET  /api/user
```

### Doktori

```http
GET    /api/doctors              # Lista svih doktora
GET    /api/doctors/{slug}       # Detalji doktora
GET    /api/doctors/{id}/services          # Usluge doktora
GET    /api/doctors/{id}/available-slots   # Slobodni termini
GET    /api/doctors/{id}/booked-slots      # Zauzeti termini
PUT    /api/doctors/me/profile   # Ažuriraj profil (doktor)
```

### Termini

```http
GET    /api/appointments/my      # Moji termini
POST   /api/appointments         # Zakaži termin
POST   /api/appointments/guest   # Guest booking
PUT    /api/appointments/{id}/reschedule
DELETE /api/appointments/{id}    # Otkaži termin
```

### Admin

```http
GET    /api/admin/users
POST   /api/admin/doctors
PUT    /api/admin/doctors/{id}
DELETE /api/admin/doctors/{id}
POST   /api/admin/clinics
# ... i više
```

Detaljnu dokumentaciju pogledaj u `backend/README.md`

---

## 👥 Korisničke Role

### 1. **Pacijent** (Patient)
- Pretraga doktora
- Online booking
- Upravljanje terminima
- Ocjenjivanje doktora

### 2. **Doktor** (Doctor)
- Upravljanje profilom
- Definisanje usluga
- Pregled termina
- Upravljanje rasporedom

### 3. **Administrator** (Admin)
- CRUD za doktore, klinike
- CRUD za gradove, specijalnosti
- Upravljanje korisnicima
- System management

---

## 🔐 Sigurnost

- ✅ Laravel Sanctum token authentication
- ✅ CORS protection
- ✅ Rate limiting
- ✅ Input validation
- ✅ SQL injection protection (Eloquent ORM)
- ✅ XSS protection
- ✅ CSRF tokens
- ✅ Password hashing (bcrypt)
- ✅ Database transactions
- ✅ Pessimistic locking (race condition prevention)

---

## 🎯 Napredne Funkcionalnosti

### Race Condition Protection
Booking sistem koristi database locks i transakcije:

```php
DB::beginTransaction();
try {
    $overlappingAppointment = Termin::where('doktor_id', $doktorId)
        ->whereIn('status', ['zakazan', 'potvrden'])
        ->where(/* overlap logic */)
        ->lockForUpdate()  // Pessimistic lock
        ->first();
    
    if (!$overlappingAppointment) {
        Termin::create($data);
        DB::commit();
    }
} catch (\Exception $e) {
    DB::rollBack();
}
```

### Guest Booking
Omogućava zakazivanje termina bez registracije:
- Informacije se čuvaju u `guest_*` poljima
- Email notifikacije (opciono)
- Tracking preko telefona

---

## 📊 Database Schema

### Glavne Tabele

- `users` - Korisnički nalozi
- `doktori` - Doktori i njihovi profili
- `klinike` - Zdravstvene ustanove
- `termini` - Zakazani termini
- `usluge` - Medicinske usluge
- `ocjene` - Recenzije i ocjene
- `specijalnosti` - Medicinske specijalnosti
- `gradovi` - Gradovi sa zdravstvenom infrastrukturom

---

## 📱 Responsive Design

Projekat je potpuno responzivan sa breakpoints:
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

---

## 🧪 Testiranje

```bash
# Backend tests
cd backend
php artisan test

# Frontend tests (kada budu dodati)
npm run test
```

---

## 📦 Deployment

Pogledaj detaljne deployment upute u `README_DEPLOYMENT.md`

### Production Checklist
- [ ] Set `APP_ENV=production` u .env
- [ ] Set `APP_DEBUG=false`
- [ ] Konfiguriraj production database
- [ ] Setup queue workers
- [ ] Configure cache
- [ ] Setup SSL certificate
- [ ] Configure domain
- [ ] Setup monitoring

---

## 📄 Dokumentacija

- `PROJECT_SUMMARY.md` - Detaljan pregled projekta
- `README_DEPLOYMENT.md` - Deployment vodič
- `docs/migration-history/` - Kompletna historija migracije
- `backend/README.md` - Laravel API dokumentacija

---

## 🤝 Doprinos

Projekat je u aktivnom razvoju. Za bilo kakva pitanja ili prijedloge:

1. Otvori Issue
2. Fork projekat
3. Kreiraj Feature Branch
4. Commit izmjene
5. Push na Branch
6. Otvori Pull Request

---

## 📝 License

Ovaj projekat je privatna web aplikacija za zdravstveni sistem BiH.

---

## 👨‍💻 Autor

**Tim MediBIH**

- Email: podrska@medibih.ba
- Website: https://medibih.ba (kada bude live)

---

## 🎉 Status Projekta

**Backend**: ✅ Production Ready (Laravel 11 + MySQL)  
**Frontend**: ✅ 100% Complete (React 18 + TypeScript)  
**Deployment**: ✅ Spremno za produkciju
**Migration**: ✅ 100% Migrovano sa Supabase na Laravel

---

*Posljednje ažurirano: 11. Novembar 2025*
