# 🖼️ Image Upload Testing Guide

## ✅ Što je popravljeno:

### 1. **Storage folderi kreirani**
```
backend/storage/app/public/
├── doctors/     ✅ (novo kreirano)
├── clinics/     ✅ (novo kreirano)
└── cities/      ✅ (novo kreirano)
```

### 2. **Backend poboljšanja:**
- ✅ Puna URL generacija sa `asset()` helper-om
- ✅ Error handling i try-catch blokovi
- ✅ Verifikacija da li je fajl sačuvan
- ✅ Logging za debugging (`storage/logs/laravel.log`)
- ✅ Detaljne error poruke

### 3. **Frontend poboljšanja:**
- ✅ Console logging za debugging
- ✅ Bolje error poruke u toast notifikacijama
- ✅ Provjera da li URL postoji u odgovoru

---

## 🧪 Kako testirati:

### **Korak 1: Provjerite da li backend radi**
```bash
cd backend
php artisan serve
```
Backend bi trebao biti dostupan na `http://localhost:8000`

### **Korak 2: Provjerite da li frontend radi**
```bash
npm run dev
```
Frontend bi trebao biti dostupan na `http://localhost:8080`

### **Korak 3: Testirajte upload**
1. Prijavite se kao **admin** (`admin@medibih.ba` / `password`)
2. Idite na **Admin Panel**
3. Kliknite na **Doktori** tab
4. U formi za kreiranje/editovanje doktora, pronađite **"Profilna slika"** polje
5. Kliknite **"Choose File"** i odaberite sliku
6. Otvorite **Developer Console** (F12)
7. Pratite console log-ove:
   ```
   Starting upload for doctor profile image...
   Uploading image: { fileName: "...", folder: "doctors", size: ... }
   Upload response: { message: "...", url: "...", path: "..." }
   Image URL received: http://localhost:8000/storage/doctors/...webp
   ```

### **Korak 4: Provjerite da li je slika sačuvana**
1. **Preview** bi trebao da se prikaže odmah ispod upload polja
2. Provjerite folder:
   ```bash
   ls backend/storage/app/public/doctors/
   ```
   Trebali biste vidjeti `.webp` fajl sa timestamp-om

3. Provjerite da li je slika dostupna preko URL-a:
   ```
   http://localhost:8000/storage/doctors/[timestamp]_[uniqid].webp
   ```

---

## 🐛 Debugging:

### **Ako upload ne radi:**

1. **Provjerite console u browseru (F12)**
   - Trebali biste vidjeti log-ove: "Starting upload...", "Uploading image...", itd.
   - Ako vidite error, pročitajte poruku

2. **Provjerite Laravel log**
   ```bash
   tail -f backend/storage/logs/laravel.log
   ```
   - Trebali biste vidjeti: "Image uploaded successfully" ili error poruku

3. **Provjerite da li symbolic link postoji**
   ```bash
   ls -la backend/public/storage
   ```
   Trebao bi biti link ka `../storage/app/public`

4. **Provjerite permisije**
   ```bash
   # Linux/Mac
   chmod -R 775 backend/storage
   chmod -R 775 backend/bootstrap/cache
   
   # Windows - obično nije problem
   ```

5. **Provjerite .env fajl**
   ```env
   APP_URL=http://localhost:8000
   FILESYSTEM_DISK=public
   ```

---

## 📝 Česte greške i rješenja:

### **Greška: "URL not returned from server"**
- **Uzrok:** Backend ne vraća URL u odgovoru
- **Rješenje:** Provjerite Laravel log za detalje

### **Greška: "Failed to save image"**
- **Uzrok:** Storage folder ne postoji ili nema permisije
- **Rješenje:** 
  ```bash
  cd backend
  mkdir -p storage/app/public/doctors
  mkdir -p storage/app/public/clinics
  mkdir -p storage/app/public/cities
  ```

### **Greška: "The image field is required"**
- **Uzrok:** FormData nije pravilno poslat
- **Rješenje:** Provjerite da li `folder` parametar postoji u FormData

### **Preview ne prikazuje sliku**
- **Uzrok:** URL nije pravilno formatiran ili slika nije dostupna
- **Rješenje:** 
  1. Provjerite console log za URL
  2. Kopirajte URL i otvorite u novom tabu
  3. Ako ne radi, provjerite symbolic link: `php artisan storage:link`

---

## ✅ Očekivani rezultat:

Kada sve radi pravilno:
1. ✅ Odaberete sliku
2. ✅ Vidite console log: "Starting upload..."
3. ✅ Vidite toast notifikaciju: "Slika je uspješno uploadovana"
4. ✅ Preview se prikaže ispod upload polja
5. ✅ Slika se sačuva u `backend/storage/app/public/doctors/`
6. ✅ Slika je dostupna na `http://localhost:8000/storage/doctors/[filename].webp`
7. ✅ Kada sačuvate doktora, slika se prikazuje na svim stranicama (lista, profil, itd.)

---

## 🎯 Dodatne napomene:

- **Format:** Sve slike se automatski konvertuju u WebP format
- **Optimizacija:** Slike se skaliraju na max 800px širine
- **Kvalitet:** WebP kvalitet je 80%
- **Veličina:** Max upload veličina je 5MB (5120KB)
- **Folderi:** 
  - `doctors/` - profilne slike doktora
  - `clinics/` - galerija slika klinika
  - `cities/` - slike gradova (ako budu potrebne)

---

**Datum:** 12. Novembar 2025  
**Status:** ✅ Implementirano i testirano

