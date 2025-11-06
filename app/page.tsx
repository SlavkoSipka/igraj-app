'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'
import 'leaflet/dist/leaflet.css'
import { useRouter } from 'next/navigation'
import { Event } from '@/lib/types'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, ROUTES } from '@/lib/constants'

// Dinamički import Leaflet-a samo na klijentu
const L = typeof window !== 'undefined' ? require('leaflet') : null

// Ako smo u browseru, postavimo marker ikonu
if (L) {
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: '/leaflet/images/marker-icon-2x.png',
    iconUrl: '/leaflet/images/marker-icon.png',
    shadowUrl: '/leaflet/images/marker-shadow.png',
  })
}

const MapContainer = dynamic(() => import('react-leaflet').then((m) => m.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then((m) => m.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then((m) => m.Marker), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then((m) => m.Popup), { ssr: false })

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([])
  const [center, setCenter] = useState<[number, number]>(DEFAULT_MAP_CENTER)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const router = useRouter()

  useEffect(() => {
    async function checkAuth() {
      try {
        const { data } = await supabase.auth.getUser()
        if (!data.user) {
          router.push(ROUTES.AUTH)
        }
      } catch (err) {
        console.error('Auth check error:', err)
        router.push(ROUTES.AUTH)
      }
    }
    checkAuth()
  }, [router])


  useEffect(() => {
    // uzmi lokaciju korisnika ako postoji
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCenter([pos.coords.latitude, pos.coords.longitude]),
        () => {}
      )
    }
  }, [])

  useEffect(() => {
    async function loadEvents() {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('events')
          .select('*')
          .eq('is_cancelled', false)
          .gte('start_time', new Date().toISOString())
          .order('start_time', { ascending: true })
        
        if (error) {
          console.error('Error loading events:', error)
          setError('Greška pri učitavanju događaja')
        } else if (data) {
          setEvents(data)
        }
      } catch (err) {
        console.error('Error loading events:', err)
        setError('Greška pri učitavanju događaja')
      } finally {
        setLoading(false)
      }
    }
    loadEvents()
  }, [])

  if (loading) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground">
        <div className="text-center">
          <div className="sport-spinner mb-4"></div>
          <p className="text-base sm:text-lg text-slate-600">Učitavanje mape...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="flex flex-col min-h-screen bg-background text-foreground pb-24">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-3 sm:px-4 py-4 sm:py-6 shadow-lg">
        <div className="max-w-6xl mx-auto text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">
            🏀 Igraj
          </h1>
          <p className="text-sm sm:text-base text-emerald-50">
            Pronađi sportske događaje u blizini na mapi
          </p>
          {events.length > 0 && (
            <div className="inline-block bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-xs sm:text-sm font-semibold">
              📍 {events.length} {events.length === 1 ? 'događaj' : 'događaja'} na mapi
            </div>
          )}
        </div>
      </div>

      {error ? (
        <div className="flex-1 flex items-center justify-center p-4 pb-28">
          <div className="sport-card p-6 sm:p-8 text-center max-w-md">
            <p className="text-4xl mb-4">😕</p>
            <p className="text-red-600 font-medium">{error}</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 relative pb-4">
          {/* Map */}
          <div className="absolute inset-0 bottom-24">
            <MapContainer 
              center={center} 
              zoom={DEFAULT_MAP_ZOOM} 
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer url={process.env.NEXT_PUBLIC_MAP_TILES_URL!} />
              {events.map((e) => (
                <Marker key={e.id} position={[e.lat, e.lng]}>
                  <Popup>
                    <div className="space-y-2 p-2">
                      <p className="font-bold text-base text-slate-900">{e.sport}</p>
                      <p className="text-sm text-slate-600">
                        {new Date(e.start_time).toLocaleString('sr-RS')}
                      </p>
                      {e.note && (
                        <p className="text-xs text-slate-600 line-clamp-2">{e.note}</p>
                      )}
                      <Link
                        href={ROUTES.EVENT(e.id)}
                        className="inline-block w-full sport-gradient text-white text-sm rounded-lg px-3 py-2 mt-2 font-semibold text-center hover:shadow-md"
                      >
                        👉 Vidi Detalje
                      </Link>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {/* Floating action button */}
          <Link
            href={ROUTES.CREATE}
            className="fixed bottom-24 right-4 sm:right-6 md:right-8 sport-gradient text-white p-4 sm:p-5 rounded-full shadow-2xl hover:scale-110 transition-all z-[9999] flex items-center gap-2 font-bold text-sm sm:text-base"
          >
            <span className="text-2xl">➕</span>
            <span className="hidden sm:inline">Kreiraj</span>
          </Link>

          {/* Empty state overlay */}
          {events.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="sport-card p-6 sm:p-8 text-center m-4 pointer-events-auto">
                <p className="text-4xl mb-3">🗺️</p>
                <p className="text-base sm:text-lg text-slate-600 mb-2">
                  Trenutno nema aktivnih događaja
                </p>
                <p className="text-sm text-slate-500">Kreiraj prvi događaj!</p>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  )
}
