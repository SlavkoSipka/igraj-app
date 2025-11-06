'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { Event, User } from '@/lib/types'
import { ROUTES, MESSAGES } from '@/lib/constants'
import { formatDate, formatTime, isToday } from '@/lib/utils'

export default function MyEventsPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [createdEvents, setCreatedEvents] = useState<Event[]>([])
  const [joinedEvents, setJoinedEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'created' | 'joined'>('created')

  useEffect(() => {
    async function loadUser() {
      try {
        const { data, error } = await supabase.auth.getUser()
        if (error || !data.user) {
          router.push(ROUTES.AUTH)
          return
        }
        setUser(data.user)
        loadEvents(data.user.id)
      } catch (err) {
        console.error('Error loading user:', err)
        router.push(ROUTES.AUTH)
      }
    }
    loadUser()
  }, [router])

  async function loadEvents(userId: string) {
    setLoading(true)

    // Učitaj kreirane događaje
    const { data: created } = await supabase
      .from('events')
      .select('*')
      .eq('creator_id', userId)
      .order('start_time', { ascending: true })

    if (created) setCreatedEvents(created)

    // Učitaj prijavljene događaje
    const { data: joined } = await supabase
      .from('event_participants')
      .select('event_id')
      .eq('user_id', userId)

    if (joined && joined.length > 0) {
      const eventIds = joined.map(j => j.event_id)
      const { data: joinedEventsData } = await supabase
        .from('events')
        .select('*')
        .in('id', eventIds)
        .order('start_time', { ascending: true })

      if (joinedEventsData) setJoinedEvents(joinedEventsData)
    }

    setLoading(false)
  }

  async function handleCancelEvent(eventId: number) {
    if (!confirm('Da li si siguran da želiš da otkažeš ovaj događaj?')) return

    const { error } = await supabase
      .from('events')
      .update({ is_cancelled: true })
      .eq('id', eventId)

    if (!error) {
      setCreatedEvents(prev => 
        prev.map(e => e.id === eventId ? { ...e, is_cancelled: true } : e)
      )
      alert(MESSAGES.EVENT.CANCEL_SUCCESS)
    } else {
      alert(MESSAGES.EVENT.CANCEL_ERROR)
    }
  }

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto p-4 pt-6">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          <p className="mt-4 text-slate-600">Učitavanje...</p>
        </div>
      </main>
    )
  }

  const displayEvents = activeTab === 'created' ? createdEvents : joinedEvents
  const upcomingEvents = displayEvents.filter(e => new Date(e.start_time) >= new Date() && !e.is_cancelled)
  const pastEvents = displayEvents.filter(e => new Date(e.start_time) < new Date() || e.is_cancelled)

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 pt-4 pb-28 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            🎯 Moji Događaji
          </h1>
          <p className="text-sm text-gray-600 mt-1">Prati sve tvoje aktivnosti</p>
        </div>
        <Link
          href={ROUTES.CREATE}
          className="sport-gradient text-white px-5 py-3 rounded-xl text-sm font-bold hover:shadow-lg transition-all flex items-center gap-2"
        >
          <span className="text-lg">➕</span>
          Novi Događaj
        </Link>
      </div>

      {/* Tab Navigation */}
      <div className="sport-card p-1 flex gap-2">
        <button
          onClick={() => setActiveTab('created')}
          className={`flex-1 px-4 py-3 font-semibold rounded-lg transition-all text-sm sm:text-base ${
            activeTab === 'created'
              ? 'sport-gradient text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <span className="hidden sm:inline">📝 Kreirani </span>
          <span className="sm:hidden">📝 </span>
          ({createdEvents.length})
        </button>
        <button
          onClick={() => setActiveTab('joined')}
          className={`flex-1 px-4 py-3 font-semibold rounded-lg transition-all text-sm sm:text-base ${
            activeTab === 'joined'
              ? 'sport-gradient text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <span className="hidden sm:inline">🎯 Prijavljeni </span>
          <span className="sm:hidden">🎯 </span>
          ({joinedEvents.length})
        </button>
      </div>

      {/* Upcoming Events */}
      {upcomingEvents.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-800">Predstoji</h2>
          {upcomingEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              isCreator={activeTab === 'created'}
              onCancel={handleCancelEvent}
            />
          ))}
        </div>
      )}

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-500">Prošli</h2>
          {pastEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              isCreator={activeTab === 'created'}
              isPast={true}
              onCancel={handleCancelEvent}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {displayEvents.length === 0 && (
        <div className="text-center py-12 sm:py-16 bg-gradient-to-br from-slate-50 to-emerald-50 rounded-2xl border-2 border-dashed border-slate-200">
          <p className="text-5xl sm:text-6xl mb-4">🏀</p>
          <p className="text-base sm:text-lg text-slate-600 mb-2 px-4">
            {activeTab === 'created' 
              ? 'Još nisi kreirao nijedan događaj'
              : 'Još se nisi prijavio ni na jedan događaj'
            }
          </p>
          <p className="text-sm text-slate-500 mb-6">Budi aktivan i uključi se u sportske aktivnosti!</p>
          <Link
            href={activeTab === 'created' ? ROUTES.CREATE : ROUTES.HOME}
            className="inline-block sport-gradient text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg transition-all"
          >
            {activeTab === 'created' ? '➕ Kreiraj događaj' : '🗺️ Pregledaj događaje'}
          </Link>
        </div>
      )}
    </main>
  )
}

function EventCard({ 
  event, 
  isCreator, 
  isPast = false,
  onCancel 
}: { 
  event: Event
  isCreator: boolean
  isPast?: boolean
  onCancel: (id: number) => void
}) {
  const isTodayEvent = isToday(event.start_time)

  return (
    <div className={`sport-card p-4 sm:p-5 group ${
      event.is_cancelled ? 'opacity-60 border-red-200' : ''
    }`}>
      <div className="flex flex-col sm:flex-row items-start gap-4">
        <div className="flex-1 w-full space-y-3">
          {/* Header with badges */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex-1">{event.sport}</h3>
            <div className="flex gap-1.5 flex-wrap justify-end">
              {event.is_cancelled && (
                <span className="px-2.5 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-lg">
                  ✕ OTKAZANO
                </span>
              )}
              {isTodayEvent && !event.is_cancelled && !isPast && (
                <span className="px-2.5 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold rounded-lg animate-pulse">
                  ⚡ DANAS
                </span>
              )}
            </div>
          </div>
          
          {/* Info */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="text-base">📅</span>
              <span className="text-xs sm:text-sm font-medium">{formatDate(event.start_time, { 
                weekday: 'short', 
                day: 'numeric', 
                month: 'short' 
              })}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <span className="text-base">🕐</span>
              <span className="text-xs sm:text-sm font-bold text-emerald-600">{formatTime(event.start_time)}</span>
            </div>
            {event.needed_players && (
              <div className="col-span-2 flex items-center gap-2 text-slate-600">
                <span className="text-base">👥</span>
                <span className="text-xs sm:text-sm">{event.needed_players} igrača</span>
              </div>
            )}
          </div>

          {event.note && (
            <div className="flex items-start gap-2 text-slate-600 pt-1 bg-slate-50 rounded-lg p-2">
              <span className="text-base">💬</span>
              <span className="flex-1 text-xs sm:text-sm line-clamp-2">{event.note}</span>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
          <Link
            href={ROUTES.EVENT(event.id)}
            className="flex-1 sm:flex-none px-4 py-2.5 sport-gradient text-white rounded-xl text-sm font-bold hover:shadow-lg transition-all text-center"
          >
            Detalji
          </Link>
          
          {isCreator && !event.is_cancelled && !isPast && (
            <button
              onClick={() => onCancel(event.id)}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-red-50 border-2 border-red-200 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-all"
            >
              Otkaži
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

