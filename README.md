# 🏀 Igraj - Sportska Aplikacija

Aplikacija za pronalaženje i kreiranje sportskih događaja u blizini.

## 🚀 Features

- 🗺️ Interaktivna mapa sa događajima
- 📋 Feed svih dostupnih događaja
- ➕ Kreiranje novih sportskih događaja
- 👤 Personalizovani profil
- 🎯 Praćenje vaših kreiranih i prijavljenih događaja
- 🔐 Autentifikacija preko Supabase
- 📱 Potpuno responsive i mobile-friendly

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (React 19)
- **Styling:** Tailwind CSS 4
- **Database & Auth:** Supabase
- **Maps:** Leaflet & React-Leaflet
- **TypeScript:** Type-safe development
- **Deployment:** Netlify

## 📦 Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 🔧 Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_MAP_TILES_URL=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
```

## 🌐 Deployment

Aplikacija je spremna za deployment na Netlify sa `netlify.toml` konfiguracijom.

## 📄 License

MIT

## 👨‍💻 Author

Razvijeno sa ❤️ za sportske entuzijaste!
