'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { Event, User } from '@/lib/types'
import { ROUTES, MESSAGES } from '@/lib/constants'
import { formatDateTime } from '@/lib/utils'
import 'leaflet/dist/leaflet.css'

const MapContainer = dynamic(() => import('react-leaflet').then((m) => m.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then((m) => m.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then((m) => m.Marker), { ssr: false })

export default function EventPage() {
  const { id } = useParams()
  const [event, setEvent] = useState<Event | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [joined, setJoined] = useState(false)
  const [participants, setParticipants] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Inicijalizuj Leaflet ikone samo u browseru
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('@/lib/leafletConfig').then((m) => m.initLeafletIcons())
    }
  }, [])

  // Učitaj korisnika
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user)
    })
  }, [])

  // Učitaj događaj i učesnike
  useEffect(() => {
    async function loadData() {
      if (!id) return
      setLoading(true)

      const { data: eventData } = await supabase
        .from('events')
        .select('*')
        .eq('id', id)
        .single()

      setEvent(eventData)

      const { data: participantsData } = await supabase
        .from('event_participants')
        .select('user_id')
        .eq('event_id', id)

      const userIds = participantsData?.map((p) => p.user_id) || []
      setParticipants(userIds)
      setJoined(userIds.includes(user?.id))
      setLoading(false)
    }
    loadData()
  }, [id, user])

  async function handleJoin() {
    if (!user) {
      alert('Uloguj se da bi se prijavio.')
      return
    }

    try {
      const { error } = await supabase
        .from('event_participants')
        .insert([{ event_id: Number(id), user_id: user.id }])

      if (error) {
        console.error('Error joining event:', error)
        alert(MESSAGES.EVENT.JOIN_ERROR)
      } else {
        setJoined(true)
        setParticipants((prev) => [...prev, user.id])
        alert(MESSAGES.EVENT.JOIN_SUCCESS)
      }
    } catch (err) {
      console.error('Error joining event:', err)
      alert(MESSAGES.EVENT.JOIN_ERROR)
    }
  }

  async function handleLeave() {
    if (!user) return

    try {
      const { error } = await supabase
        .from('event_participants')
        .delete()
        .match({ event_id: Number(id), user_id: user.id })

      if (error) {
        console.error('Error leaving event:', error)
        alert(MESSAGES.EVENT.LEAVE_ERROR)
      } else {
        setJoined(false)
        setParticipants((prev) => prev.filter((u) => u !== user.id))
        alert(MESSAGES.EVENT.LEAVE_SUCCESS)
      }
    } catch (err) {
      console.error('Error leaving event:', err)
      alert(MESSAGES.EVENT.LEAVE_ERROR)
    }
  }

  if (loading) {
    return (
      <main className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="sport-spinner mx-auto mb-4"></div>
          <p className="text-slate-600">Učitavanje...</p>
        </div>
      </main>
    )
  }
  
  if (!event) {
    return (
      <main className="max-w-3xl mx-auto px-3 sm:px-4 pt-8">
        <div className="sport-card p-8 text-center">
          <p className="text-5xl mb-4">🤷</p>
          <p className="text-lg text-slate-600">Događaj nije pronađen.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 pt-4 pb-28 space-y-4 sm:space-y-5 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
          {event.sport}
        </h1>
        <div className="flex items-center justify-center gap-2 text-sm text-slate-600">
          <span>📅</span>
          <span className="font-medium">{formatDateTime(event.start_time)}</span>
        </div>
      </div>

      {/* Map */}
      <div className="sport-card overflow-hidden p-0">
        <MapContainer
          center={[event.lat, event.lng]}
          zoom={15}
          style={{ height: '40vh', minHeight: '300px', width: '100%' }}
        >
          <TileLayer url={process.env.NEXT_PUBLIC_MAP_TILES_URL!} />
          <Marker position={[event.lat, event.lng]} />
        </MapContainer>
      </div>

      {/* Event Details */}
      <div className="sport-card p-4 sm:p-6 space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 border-b-2 border-emerald-500 pb-2">
          📋 Detalji Događaja
        </h2>
        
        <div className="space-y-3">
          {event.note && (
            <div className="bg-emerald-50 rounded-xl p-4">
              <div className="flex items-start gap-2">
                <span className="text-xl">💬</span>
                <div>
                  <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">Napomena</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{event.note}</p>
                </div>
              </div>
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">👥</span>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Potrebno</p>
              </div>
              <p className="text-2xl font-bold text-slate-900">{event.needed_players || '—'}</p>
            </div>
            
            <div className="bg-emerald-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">✓</span>
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Prijavljeno</p>
              </div>
              <p className="text-2xl font-bold text-emerald-600">{participants.length}</p>
            </div>
          </div>
        </div>

        {/* Join/Leave Button */}
        <div className="pt-2">
          {joined ? (
            <button
              onClick={handleLeave}
              className="w-full py-3.5 sm:py-4 bg-red-50 border-2 border-red-500 text-red-600 rounded-xl font-bold text-base hover:bg-red-100 transition-all flex items-center justify-center gap-2"
            >
              <span>✕</span>
              Odjavi se
            </button>
          ) : (
            <button
              onClick={handleJoin}
              className="w-full py-3.5 sm:py-4 sport-gradient text-white rounded-xl font-bold text-base hover:shadow-xl transition-all flex items-center justify-center gap-2"
            >
              <span>🎯</span>
              Pridruži se događaju
            </button>
          )}
        </div>

        {!user && (
          <p className="text-xs sm:text-sm text-center text-amber-600 bg-amber-50 rounded-lg p-3">
            💡 Uloguj se da bi se prijavio na događaj
          </p>
        )}
      </div>
    </main>
  )
}
