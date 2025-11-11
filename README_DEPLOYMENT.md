# Zdravlje BiH - Laravel Backend Deployment Guide

## Pregled Projekta

Projekat je uspješno migriran sa Supabase na Laravel 12 backend sa MySQL bazom podataka. Frontend ostaje React/TypeScript sa shadcn/ui komponentama.

## ✅ Što je implementirano

### Backend (Laravel 12)
- ✅ Kompletna Laravel 12 instalacija sa svim dependency-ima
- ✅ MySQL database struktura sa migracijama
- ✅ Eloquent modeli sa relationships, casts, scopes, i observers
- ✅ Laravel Sanctum API autentifikacija
- ✅ Spatie Permission za role management (admin, doctor, patient)
- ✅ Intervention Image za image processing
- ✅ Svi API endpoints:
  - Auth (register, login, logout, password reset)
  - Doctors (lista, detalji, profil, schedule, available slots)
  - Appointments (booking, guest booking, reschedule, cancel)
  - Reviews (create, update, get by doctor)
  - Services (CRUD za doktorske usluge)
  - Admin (CRUD za sve resurse)
  - Cities, Clinics, Specialties (lookup data)
  - Upload (image upload sa optimizacijom)
- ✅ Database seederi sa testnim podacima
- ✅ Concurrent booking protection sa database locks
- ✅ Automatic rating calculation sa observers
- ✅ CORS konfiguracija
- ✅ Error handling i validation

### Frontend
- ✅ API client servis (axios) sa token management
- ✅ Migrirani AuthContext na Laravel API
- ✅ Dokumentacija za migraciju ostalih komponenti

## 🚀 Quick Start

### Preduslovi

- PHP 8.2+
- Composer
- MySQL 8.0+
- Node.js 20.19.0+
- NPM

### 1. Backend Setup

```bash
# Navigiraj u backend folder
cd backend

# Instaliraj PHP dependencies (već gotovo)
composer install

# Kreiraj MySQL bazu
mysql -u root -p
CREATE DATABASE zdravlje_bih CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# .env file je već konfigurisan, samo provjeri/ažuriraj DB credentials ako je potrebno
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=zdravlje_bih
# DB_USERNAME=root
# DB_PASSWORD=tvoja_lozinka

# Generiši app key (već gotovo, ali možeš ponovo ako treba)
php artisan key:generate

# Pokreni migracije i seedere
php artisan migrate:fresh --seed

# Kreiraj symlink za storage (za slike)
php artisan storage:link

# Pokreni Laravel development server
php artisan serve
```

Backend će biti dostupan na: **http://localhost:8000**

### 2. Frontend Setup

```bash
# Vrati se u root folder
cd ..

# Instaliraj dependencies (axios je već instaliran)
npm install

# Kreiraj .env.local file
echo "VITE_API_URL=http://localhost:8000/api" > .env.local

# Pokreni development server
npm run dev
```

Frontend će biti dostupan na: **http://localhost:5173**

## 👥 Default Test Korisnici

Nakon seeda, možeš koristiti sljedeće naloge:

### Admin
- **Email:** admin@medibih.ba
- **Password:** password
- **Role:** Admin
- **Pristup:** Sve admin funkcije, CRUD operacije

### Patient
- **Email:** patient@example.com
- **Password:** password
- **Role:** Patient
- **Pristup:** Booking appointments, view own appointments

### Doctors (4 test doktora)
- **Email:** amir.hodzic@example.com (Kardiolog - Sarajevo)
- **Email:** amina.softic@example.com (Pedijatrija - Sarajevo)
- **Email:** emir.dzeko@example.com (Stomatolog - Banja Luka)
- **Email:** selma.softic@example.com (Ginekologija - Tuzla)
- **Password:** password (za sve)
- **Role:** Doctor
- **Pristup:** Doctor dashboard, appointments, services

## 📚 API Dokumentacija

Svi API endpoints su dostupni na `http://localhost:8000/api`

### Autentifikacija

```bash
# Register
POST /api/register
Body: { email, password, password_confirmation, ime, prezime, telefon?, grad? }

# Login
POST /api/login
Body: { email, password }

# Logout
POST /api/logout
Headers: { Authorization: Bearer {token} }

# Get Current User
GET /api/user
Headers: { Authorization: Bearer {token} }
```

### Doctors

```bash
# Get All Doctors (sa filterima)
GET /api/doctors?grad=Sarajevo&specijalnost=Kardiologija&search=Amir

# Get Doctor by Slug
GET /api/doctors/{slug}

# Get Available Slots
GET /api/doctors/{id}/available-slots?date=2025-11-15

# Get My Profile (Doctor only)
GET /api/doctors/me/profile
Headers: { Authorization: Bearer {token} }
```

### Appointments

```bash
# Get My Appointments
GET /api/appointments/my?filter=upcoming
Headers: { Authorization: Bearer {token} }

# Create Appointment
POST /api/appointments
Headers: { Authorization: Bearer {token} }
Body: { doktor_id, datum_vrijeme, razlog, trajanje_minuti, usluga_id?, cijena? }

# Guest Booking (no auth required)
POST /api/appointments/guest
Body: { doktor_id, datum_vrijeme, razlog, guest_ime, guest_prezime, guest_telefon, ... }

# Reschedule
PUT /api/appointments/{id}/reschedule
Body: { datum_vrijeme }

# Cancel
DELETE /api/appointments/{id}
```

### Admin Endpoints

```bash
# Create Doctor
POST /api/admin/doctors
Headers: { Authorization: Bearer {token} }
Body: { ime, prezime, email, telefon, specijalnost, grad, ... }

# Create Clinic
POST /api/admin/clinics
Body: { naziv, adresa, grad, telefon, ... }

# Ostali admin CRUD endpoints...
```

Za kompletan pregled svih endpoints, pogledaj `backend/routes/api.php`

## 🔧 Konfiguracioni Fajlovi

### Backend .env (backend/.env)
```env
APP_NAME=MediBIH
APP_URL=http://localhost:8000
DB_CONNECTION=mysql
DB_DATABASE=zdravlje_bih
SANCTUM_STATEFUL_DOMAINS=localhost,localhost:5173,127.0.0.1
```

### Frontend .env.local (.env.local)
```env
VITE_API_URL=http://localhost:8000/api
```

## 📝 Preostali Rad - Frontend Migracija

AuthContext je potpuno migriran, ali pojedinačne komponente još koriste Supabase. Za detalje kako završiti migraciju, pogledaj **MIGRATION_GUIDE.md** fajl.

### Prioritet komponente za migraciju:
1. **Dashboard.tsx** - Patient dashboard
2. **DoctorDashboard.tsx** - Doctor dashboard
3. **BookAppointmentForm.tsx** - Booking functionality
4. **AdminPanel.tsx** - Admin operations
5. **DoctorProfile.tsx** - Doctor profile view
6. Ostale komponente...

Svaka komponenta treba samo zamijeniti Supabase pozive sa odgovarajućim axios pozivima iz `src/services/api.ts`.

## 🧪 Testiranje

### Backend Testing

```bash
cd backend

# Test autentifikacija
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@medibih.ba","password":"password"}'

# Test doctors endpoint
curl http://localhost:8000/api/doctors

# Test cities
curl http://localhost:8000/api/cities
```

### Database Inspection

```bash
cd backend
php artisan tinker

# Check users
User::with('roles')->get();

# Check doctors
Doktor::with('specijalnostModel')->get();

# Check appointments
Termin::with(['doktor', 'user'])->get();
```

## 🛠️ Troubleshooting

### Problem: CORS errors
**Rješenje:** Ažuriraj `backend/config/cors.php` i dodaj frontend URL u `allowed_origins`

### Problem: 401 Unauthorized
**Rješenje:** Provjeri da li je token validan u localStorage i da li je Sanctum pravilno konfigurisan

### Problem: Slike se ne prikazuju
**Rješenje:** Pokreni `php artisan storage:link` u backend folderu

### Problem: Database connection failed
**Rješenje:** Provjeri MySQL credentials u `backend/.env` i osiguraj da je MySQL server pokrenut

### Problem: Migration errors
**Rješenje:** 
```bash
cd backend
php artisan migrate:fresh --seed
```

## 📦 Production Deployment

Za production deployment, dodatno:

1. **Backend:**
   ```bash
   cd backend
   composer install --optimize-autoloader --no-dev
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   php artisan optimize
   ```

2. **Database:**
   - Kreiraj backup strategiju
   - Konfiguriši MySQL indekse za optimizaciju

3. **Security:**
   - Set `APP_DEBUG=false` u `.env`
   - Konfiguriši HTTPS
   - Set strong `APP_KEY`
   - Konfiguriši production CORS settings

4. **Frontend:**
   ```bash
   npm run build
   ```

## 📞 Kontakt & Support

Za dodatne informacije ili probleme:
- Konsultuj Laravel dokumentaciju: https://laravel.com/docs/12.x
- Pogledaj `MIGRATION_GUIDE.md` za detalje o frontend migraciji
- Check `backend/routes/api.php` za sve dostupne endpoints

## ✨ Implementirane Funkcionalnosti

- ✅ Full REST API backend sa Laravel
- ✅ JWT/Sanctum autentifikacija
- ✅ Role-based access control (Admin, Doctor, Patient)
- ✅ Complete appointment booking system
- ✅ Guest booking support
- ✅ Concurrent booking protection
- ✅ Doctor profile management
- ✅ Admin panel CRUD operations
- ✅ Image upload i optimization
- ✅ Rating system sa automatic calculations
- ✅ Database seeders sa test podacima
- ✅ API client servis sa interceptors
- ✅ Migrirani AuthContext
- ✅ Dokumentacija za frontend migraciju

---

**Projekat je spreman za razvoj i testiranje! 🎉**

Pokreni `php artisan serve` u backend folderu i `npm run dev` u root folderu za start.

