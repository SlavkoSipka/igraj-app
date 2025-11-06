'use client'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Event } from '@/lib/types'
import { DEFAULT_MAP_CENTER } from '@/lib/constants'
import 'leaflet/dist/leaflet.css'

// Dinamički import Leaflet komponenti (samo na klijentu)
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false })

export default function MapView() {
  const [events, setEvents] = useState<Event[]>([])
  const [position, setPosition] = useState<[number, number]>(DEFAULT_MAP_CENTER)
  const [L, setLeaflet] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  // Učitavamo Leaflet samo u browseru
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Učitaj Leaflet library
      import('leaflet').then((leaflet) => {
        setLeaflet(leaflet.default)
      })
      // Inicijalizuj ikone
      import('@/lib/leafletConfig').then((m) => m.initLeafletIcons())
    }
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setPosition([pos.coords.latitude, pos.coords.longitude]),
        () => console.log('Geolocation not allowed')
      )
    }

    async function fetchEvents() {
      try {
        const { data, error } = await supabase.rpc('nearby_events', {
          in_lat: position[0],
          in_lng: position[1],
          in_radius_km: 10,
          in_from: new Date().toISOString(),
          in_to: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        })
        if (!error && data) {
          setEvents(data)
        } else if (error) {
          console.error('Greška pri učitavanju događaja:', error)
          setError('Greška pri učitavanju događaja')
        }
      } catch (err) {
        console.error('Error fetching events:', err)
        setError('Greška pri učitavanju događaja')
      }
    }

    fetchEvents()
  }, [position])

  if (!L) {
    return (
      <div className="flex items-center justify-center h-[80vh] bg-slate-50 rounded-xl">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-3"></div>
          <p className="text-gray-600">Učitavanje mape...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[80vh] bg-red-50 rounded-xl">
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  const markerIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  })

  return (
    <div className="w-full h-[80vh] rounded-xl overflow-hidden shadow-md">
      <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer url={process.env.NEXT_PUBLIC_MAP_TILES_URL!} />
        {events.map((e) => (
          <Marker key={e.id} position={[e.lat, e.lng]} icon={markerIcon}>
            <Popup>
              <b>{e.sport}</b> <br />
              {new Date(e.start_time).toLocaleString()} <br />
              {e.note || 'Bez opisa'}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
