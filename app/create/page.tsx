'use client'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, VALIDATION, MESSAGES, ROUTES } from '@/lib/constants'
import { isEmpty } from '@/lib/utils'
import 'leaflet/dist/leaflet.css'

// Dinamički importujemo SVE React Leaflet komponente i CSS
const MapContainer = dynamic(() => import('react-leaflet').then((m) => m.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then((m) => m.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then((m) => m.Marker), { ssr: false })

// ClickToSet komponenta mora biti dinamički importovana jer koristi useMapEvents
const ClickToSet = dynamic(
  () => import('@/components/MapClickHandler').then((m) => m.MapClickHandler),
  { ssr: false }
)

export default function CreateEventPage() {
  const router = useRouter()
  const [center, setCenter] = useState<[number, number]>(DEFAULT_MAP_CENTER)
  const [marker, setMarker] = useState<{ lat: number; lng: number } | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Inicijalizuj Leaflet ikone samo u browseru
    if (typeof window !== 'undefined') {
      import('@/lib/leafletConfig').then((m) => m.initLeafletIcons())
    }
    
    supabase.auth.getUser().then(({ data }) => {
      console.log('Ulogovani korisnik:', data.user)
    })
  }, [])

  useEffect(() => {
    // Provera da li smo u browseru
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCenter([pos.coords.latitude, pos.coords.longitude]),
        () => {}
      )
    }
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setMessage(null)

    const formData = new FormData(e.currentTarget)
    const sport = String(formData.get('sport')).trim()
    const start_time = String(formData.get('start_time'))
    const needed_players = Number(formData.get('needed_players') || 0)
    const note = String(formData.get('note') || '').trim()

    // VALIDACIJA
    if (isEmpty(sport) || sport.length < VALIDATION.MIN_SPORT_LENGTH) {
      setError(MESSAGES.VALIDATION.SPORT_TOO_SHORT)
      return
    }

    if (!start_time) {
      setError(MESSAGES.VALIDATION.START_TIME_REQUIRED)
      return
    }

    const selectedDate = new Date(start_time)
    const now = new Date()
    if (selectedDate <= now) {
      setError(MESSAGES.VALIDATION.START_TIME_PAST)
      return
    }

    if (needed_players && (needed_players < VALIDATION.MIN_PLAYERS || needed_players > VALIDATION.MAX_PLAYERS)) {
      setError(MESSAGES.VALIDATION.PLAYERS_INVALID)
      return
    }

    if (!marker) {
      setError(MESSAGES.VALIDATION.LOCATION_REQUIRED)
      return
    }

    setLoading(true)

    const { data, error } = await supabase.rpc('create_event', {
      in_sport: sport,
      in_start_time: start_time,
      in_needed_players: needed_players,
      in_note: note,
      in_lat: marker.lat,
      in_lng: marker.lng,
      in_place_id: null,
    })

    setLoading(false)

    if (error) {
      setError(MESSAGES.EVENT.CREATE_ERROR + ' ' + error.message)
    } else {
      setMessage(MESSAGES.EVENT.CREATE_SUCCESS)
      if (e.currentTarget) (e.currentTarget as HTMLFormElement).reset()
      setMarker(null)
      
      // Redirect nakon 2 sekunde
      setTimeout(() => {
        router.push(ROUTES.HOME)
      }, 2000)
    }
  }

  return (
    <main className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 pt-4 pb-28 space-y-4 sm:space-y-5 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
          ➕ Kreiraj Događaj
        </h1>
        <p className="text-sm text-gray-600">Postavi lokaciju na mapi i unesi detalje</p>
      </div>

      {/* Map */}
      <div className="sport-card overflow-hidden p-0">
        <MapContainer center={center} zoom={DEFAULT_MAP_ZOOM} style={{ height: '50vh', minHeight: '300px', width: '100%' }}>
          <TileLayer url={process.env.NEXT_PUBLIC_MAP_TILES_URL!} />
          <ClickToSet onPick={(lat, lng) => setMarker({ lat, lng })} />
          {marker && <Marker position={[marker.lat, marker.lng]} />}
        </MapContainer>
        {marker && (
          <div className="px-3 py-2 bg-emerald-50 text-emerald-700 text-xs sm:text-sm font-medium text-center">
            ✓ Lokacija postavljena na mapi
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="sport-card p-4 sm:p-6 space-y-4">
        <div className="space-y-4">
          {/* Sport */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              ⚽ Sport <span className="text-red-500">*</span>
            </label>
            <input
              name="sport"
              placeholder="Npr. Basket, Fudbal, Tenis..."
              required
              className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
          </div>

          {/* Grid for datetime and players */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                📅 Datum i vreme <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                name="start_time"
                required
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                👥 Potrebno igrača
              </label>
              <input
                type="number"
                name="needed_players"
                placeholder="Npr. 6"
                min="1"
                max="100"
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
              />
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              💬 Napomena (opciono)
            </label>
            <textarea
              name="note"
              rows={3}
              placeholder="Npr. 3x3, opušteno, svako donosi loptu 🏀"
              className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all resize-none"
            />
          </div>
        </div>

        {/* Messages */}
        {message && (
          <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 text-emerald-700 text-sm font-medium text-center animate-slide-up">
            {message}
          </div>
        )}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 text-red-700 text-sm font-medium text-center animate-slide-up">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 sm:py-4 sport-gradient text-white rounded-xl font-bold text-base sm:text-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="sport-spinner w-5 h-5 border-2"></span>
              Kreiram...
            </>
          ) : (
            <>
              <span>🎯</span>
              Kreiraj Događaj
            </>
          )}
        </button>

        {/* Helper text */}
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-3 text-amber-800 text-xs sm:text-sm text-center">
          💡 <strong>Podsetnik:</strong> Klikni na mapu da postaviš lokaciju događaja
        </div>
      </form>
    </main>
  )
}


