# Sigurnosne Mjere - MediBIH Projekat

## Implementirane Sigurnosne Mjere

### 1. Autentifikacija i Autorizacija
- ✅ Laravel Sanctum za API token autentifikaciju
- ✅ Spatie Permission za role-based access control (RBAC)
- ✅ Middleware zaštita za sve zaštićene rute
- ✅ Frontend ProtectedRoute komponenta za zaštitu stranica

### 2. Route Protection

#### Backend (Laravel)
- **Admin rute**: Zaštićene sa `role:admin` middleware
  - `/api/admin/*` - Samo admin korisnici
- **Doctor rute**: Zaštićene sa `doctor` middleware
  - `/api/doctors/me/*` - Samo doktori i admini
  - `/api/appointments/doctor` - Samo doktori
  - `/api/services/*` - Samo doktori
- **Clinic rute**: Zaštićene sa `role:clinic` middleware
  - `/api/clinic/*` - Samo klinike
- **User rute**: Zaštićene sa `auth:sanctum` middleware
  - `/api/appointments/my` - Samo prijavljeni korisnici
  - `/api/reviews` - Samo prijavljeni korisnici

#### Frontend (React)
- **Admin stranice**: 
  - `/admin` - Samo admin (ProtectedRoute sa requiredRole="admin")
  - `/admin/*` - Sve admin sub-rute zaštićene
- **Doctor stranice**:
  - `/doctor-dashboard` - Samo doktori (ProtectedRoute sa allowedRoles=['doctor'])
- **User stranice**:
  - `/dashboard` - Samo prijavljeni korisnici (ProtectedRoute)

### 3. Logging i Monitoring
- ✅ Logovanje svih neovlaštenih pokušaja pristupa
- ✅ Tracking IP adresa i URL-ova
- ✅ Logovanje forbidden access pokušaja sa detaljima korisnika

### 4. Rate Limiting
- ✅ API rate limiting (60 zahtjeva po minuti)
- ✅ Throttling na API rutama

### 5. CORS Protection
- ✅ Ograničeni izvori (localhost:8080, localhost:3000)
- ✅ Ograničeni HTTP metodi
- ✅ Ograničeni header-i
- ✅ Credentials support za Sanctum

### 6. Input Sanitization
- ✅ SanitizeInput middleware za čišćenje input-a
- ✅ Zaštita od XSS napada
- ✅ Strip tags i htmlspecialchars

### 7. Database Security
- ✅ Prepared statements (Eloquent ORM)
- ✅ SQL injection zaštita
- ✅ Database transactions za kritične operacije
- ✅ Soft deletes za podatke

### 8. Password Security
- ✅ Bcrypt hashing za lozinke
- ✅ Minimum 8 karaktera za lozinke
- ✅ Laravel hashed cast za password polje

### 9. API Security
- ✅ Token-based authentication
- ✅ HTTPS only (u produkciji)
- ✅ Proper HTTP status codes (401, 403, 404)
- ✅ Error handling bez otkrivanja osjetljivih podataka

## Preporuke za Produkciju

### 1. Environment Variables
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

CORS_ALLOWED_ORIGINS=https://your-domain.com
SANCTUM_STATEFUL_DOMAINS=your-domain.com

# Jaki ključ
APP_KEY=base64:...strong-key-here...
```

### 2. Server Configuration
- Omogućiti HTTPS (SSL certificate)
- Konfigurirati firewall
- Redovno ažurirati dependencies
- Postaviti log rotation
- Backup baze podataka

### 3. Additional Security Headers
```apache
# Apache .htaccess
Header set X-Content-Type-Options "nosniff"
Header set X-Frame-Options "SAMEORIGIN"
Header set X-XSS-Protection "1; mode=block"
Header set Referrer-Policy "strict-origin-when-cross-origin"
```

### 4. Database
- Koristiti jaku lozinku za database
- Ograničiti database pristup samo sa app servera
- Redovno praviti backup
- Enkriptovati osjetljive podatke

### 5. Monitoring
- Postaviti log monitoring (sentry, bugsnag)
- Praćenje neobičnih aktivnosti
- Alerte za multiple failed login pokušaje
- Praćenje API usage

## Security Checklist

- [x] Frontend route protection
- [x] Backend middleware protection
- [x] Role-based access control
- [x] Input sanitization
- [x] CORS configuration
- [x] Rate limiting
- [x] Logging unauthorized attempts
- [x] Password hashing
- [x] SQL injection protection
- [ ] SSL certificate (produkcija)
- [ ] Environment variables secured (produkcija)
- [ ] Security headers (produkcija)
- [ ] Database backups scheduled (produkcija)
- [ ] Monitoring setup (produkcija)

## Kontakt za Sigurnosne Probleme
Ako pronađete sigurnosni problem, molimo vas da ne otvarate javni issue.
Kontaktirajte nas direktno na: security@medibih.ba

