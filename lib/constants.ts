// Aplikacione konstante

// Default koordinate (Beograd)
export const DEFAULT_MAP_CENTER: [number, number] = [44.817, 20.456]

export const DEFAULT_MAP_ZOOM = 13

// Dostupni sportovi
export const AVAILABLE_SPORTS = [
  '🏀 Basket',
  '⚽ Fudbal',
  '🎾 Tenis',
  '🏐 Odbojka',
  '🏓 Stoni tenis',
  '🏸 Badminton',
  '🏃 Trčanje',
  '🚴 Biciklizam',
  '🏋️ Teretana',
  '⛳ Golf',
  '🏊 Plivanje',
  '🥊 Boks',
] as const

// Validacije
export const VALIDATION = {
  MIN_USERNAME_LENGTH: 3,
  MAX_USERNAME_LENGTH: 30,
  MIN_SPORT_LENGTH: 2,
  MAX_SPORT_LENGTH: 50,
  MIN_PLAYERS: 1,
  MAX_PLAYERS: 100,
  MAX_BIO_LENGTH: 500,
  MAX_NOTE_LENGTH: 300,
} as const

// Poruke
export const MESSAGES = {
  AUTH: {
    LOGIN_SUCCESS: 'Uspešno si se prijavio!',
    LOGIN_ERROR: 'Pogrešan email ili lozinka.',
    SIGNUP_SUCCESS: '✅ Nalog je kreiran! Proveri svoj email i potvrdi registraciju pre prijave.',
    LOGOUT_SUCCESS: 'Uspešno si se odjavio.',
  },
  EVENT: {
    CREATE_SUCCESS: '✅ Događaj uspešno kreiran!',
    CREATE_ERROR: '❌ Greška pri kreiranju događaja.',
    CANCEL_SUCCESS: '✅ Događaj je otkazan.',
    CANCEL_ERROR: '❌ Greška pri otkazivanju događaja.',
    JOIN_SUCCESS: '✅ Uspešno si se prijavio na događaj!',
    JOIN_ERROR: '❌ Greška pri prijavi na događaj.',
    LEAVE_SUCCESS: '✅ Uspešno si se odjavio sa događaja.',
    LEAVE_ERROR: '❌ Greška pri odjavi sa događaja.',
  },
  PROFILE: {
    UPDATE_SUCCESS: '✅ Profil uspešno ažuriran!',
    UPDATE_ERROR: '❌ Greška pri čuvanju profila.',
  },
  VALIDATION: {
    SPORT_TOO_SHORT: '❌ Sport mora imati najmanje 2 karaktera.',
    START_TIME_REQUIRED: '❌ Molimo te izaberi datum i vreme događaja.',
    START_TIME_PAST: '❌ Vreme događaja mora biti u budućnosti.',
    PLAYERS_INVALID: '❌ Broj igrača mora biti između 1 i 100.',
    LOCATION_REQUIRED: '❌ Klikni na mapu da postaviš lokaciju događaja.',
    USERNAME_TOO_SHORT: '❌ Korisničko ime mora imati najmanje 3 karaktera.',
  },
} as const

// Rute
export const ROUTES = {
  HOME: '/',
  AUTH: '/auth',
  LANDING: '/landing',
  FEED: '/feed',
  CREATE: '/create',
  PROFILE: '/profile',
  MY_EVENTS: '/my-events',
  EVENT: (id: number | string) => `/event/${id}`,
} as const

