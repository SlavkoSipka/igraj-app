# 🚀 IGRAJ APP - Setup Uputstvo

Dobrodošao! Evo kompletan vodič za postavljanje aplikacije.

---

## 📋 **KORAK 1: Pokreni Database Migration**

Prvo moraš ažurirati Supabase bazu podataka.

### **Način 1: Preko Supabase Dashboard-a (preporučeno)**

1. Idi na [Supabase Dashboard](https://supabase.com/dashboard)
2. Otvori svoj projekat
3. Idi na **SQL Editor** (leva strana)
4. Klikni **New query**
5. Otvori fajl `database-migration-fix.sql` iz root-a projekta
6. Kopiraj **SVE** iz tog fajla i zalepi u SQL Editor
7. Klikni **Run** (ili pritisni Ctrl+Enter)
8. Proveri da nema error-a u Output-u

### **Način 2: Preko Supabase CLI**

```bash
# Instaliraj Supabase CLI ako već nemaš
npm install -g supabase

# Login
supabase login

# Link projekat (zameni sa svojim project ref)
supabase link --project-ref nozrklclkdqizabzccvq

# Pokreni migration
supabase db push --file database-migration-fix.sql
```

---

## 📦 **KORAK 2: Instaliraj Dependencies**

```bash
npm install
```

---

## 🔐 **KORAK 3: Proveri Environment Variables**

Tvoj `.env.local` fajl već postoji i ima:

```env
NEXT_PUBLIC_SUPABASE_URL=https://nozrklclkdqizabzccvq.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_MAP_TILES_URL=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
```

✅ **Ovo je već OK!**

---

## 🎯 **KORAK 4: Pokreni Aplikaciju**

```bash
npm run dev
```

Otvori browser na: **http://localhost:3000**

---

## 🗂️ **Što je novo dodato:**

### ✅ **Nova funkcionalnost:**

1. **Landing Stranica** (`/landing`)
   - Moderna, minimalistička
   - Animacije
   - Feature showcase

2. **Moji Događaji** (`/my-events`)
   - Vidi sve događaje koje si kreirao
   - Vidi sve događaje kojima si se prijavio
   - Mogućnost otkazivanja događaja

3. **Search & Filter na Feed-u** (`/feed`)
   - Pretraži po sportu ili napomeni
   - Filtriraj po sportu
   - Filtriraj po vremenu (danas/ova nedelja)

4. **Poboljšan Profil** (`/profile`)
   - Multi-select za sportove
   - Polje za grad
   - Bolji UX

5. **Validacija na formama**
   - Create Event forma ima validaciju
   - Profile forma ima validaciju
   - Error messages sa emojima

6. **Loading States**
   - Spinner animacije
   - Bolja UX dok se učitava

---

## 🗄️ **Baza podataka - što je fiksirano:**

✅ **Konsolidovana `participants` i `event_participants` tabela** (ostala samo `event_participants`)  
✅ **Fiksirano `username` NOT NULL issue** (sad može biti NULL)  
✅ **Ažurirana `create_event` funkcija** (radi sa tačnim parametrima)  
✅ **Fiksirano `handle_new_user` trigger** (automatski kreira profil sa email-om kao username)  
✅ **Dodati indeksi za performanse**  
✅ **Dodane utility funkcije:** `get_user_created_events`, `get_user_joined_events`  

---

## 🎨 **Struktura Stranica:**

```
/                   - Home (mapa sa svim događajima)
/landing            - Landing stranica (marketing)
/auth               - Prijava/Registracija
/feed               - Lista događaja sa search/filter
/create             - Kreiranje novog događaja
/event/[id]         - Detalji događaja
/my-events          - Moji događaji (kreirani + prijavljeni)
/profile            - Korisnički profil
```

---

## 🔧 **Testiranje:**

### **1. Testiranje registracije:**
1. Idi na `/auth`
2. Kreiraj nalog sa email + lozinkom
3. Proveri da li se automatski kreira profil u `profiles` tabeli

### **2. Testiranje kreiranja događaja:**
1. Uloguj se
2. Idi na `/create`
3. Klikni na mapu da postaviš lokaciju
4. Popuni formu
5. Submit
6. Proveri da se događaj pojavljuje na mapi (`/`)

### **3. Testiranje search/filter:**
1. Idi na `/feed`
2. Kreiraj nekoliko događaja sa različitim sportovima
3. Testiraj search bar
4. Testiraj sport filter
5. Testiraj time filter

### **4. Testiranje profila:**
1. Idi na `/profile`
2. Klikni "Uredi"
3. Dodaj username, sportove, grad
4. Sačuvaj
5. Proveri da se promene reflektuju

---

## ❓ **Česta pitanja:**

### **Q: Aplikacija ne radi, dobijam "Failed to fetch"**
A: Proveri da li si pokrenuo SQL migration iz `database-migration-fix.sql` fajla.

### **Q: Ne mogu da kreiram događaj**
A: Proveri da:
- Si ulogovan
- Si kliknuo na mapu da postaviš lokaciju
- Datum je u budućnosti
- Sport ima najmanje 2 karaktera

### **Q: Profil se ne kreira automatski**
A: Pokreni SQL migration ponovo. Trigger `handle_new_user` bi trebao automatski da kreira profil.

### **Q: Mapa ne učitava**
A: Proveri da imaš ispravan `NEXT_PUBLIC_MAP_TILES_URL` u `.env.local`

---

## 📝 **ŠTO OSTAJE ZA BUDUĆNOST:**

- [ ] Upload avatara (Supabase Storage)
- [ ] Real-time updates (Supabase Subscriptions)
- [ ] Push notifikacije
- [ ] Chat između učesnika
- [ ] Rating sistem
- [ ] Email notifikacije
- [ ] PWA (Progressive Web App)
- [ ] Clustering markers na mapi

---

## 🐛 **Kako prijaviti bug:**

Ako nešto ne radi:
1. Proveri konzolu u browseru (F12)
2. Proveri Supabase logs (Dashboard → Logs)
3. Proveri da li je SQL migration prošao bez error-a

---

## ✅ **Završili smo!**

Aplikacija je sada potpuno funkcionalna! 🎉

Pokreni `npm run dev` i uživaj!

---

**Napravili smo zajedno:**
- ✅ Landing stranicu
- ✅ Kompletnu autentifikaciju
- ✅ CRUD za događaje
- ✅ Interaktivne mape
- ✅ Search i filtering
- ✅ Profil management
- ✅ "Moji događaji" sekciju
- ✅ Validaciju formi
- ✅ Loading states
- ✅ Dark/Light mode

**Srećno! 🚀**

