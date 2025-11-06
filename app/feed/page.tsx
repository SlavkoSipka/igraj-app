// app/feed/page.tsx — Stranica sa listom aktivnih događaja

'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabaseClient'
import { Event } from '@/lib/types'
import { ROUTES } from '@/lib/constants'
import { formatDate, formatTime } from '@/lib/utils'

export default function FeedPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sportFilter, setSportFilter] = useState<string>('all')
  const [timeFilter, setTimeFilter] = useState<string>('all')

  useEffect(() => {
    async function fetchEvents() {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('events')
          .select('*')
          .eq('is_cancelled', false)
          .gte('start_time', new Date().toISOString())
          .order('start_time', { ascending: true })

        if (error) {
          console.error('Error fetching events:', error)
          setError('Greška pri učitavanju događaja')
        } else if (data) {
          setEvents(data)
          setFilteredEvents(data)
        }
      } catch (err) {
        console.error('Error fetching events:', err)
        setError('Greška pri učitavanju događaja')
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [])

  // Filter logic
  useEffect(() => {
    let result = [...events]

    // Search filter
    if (searchQuery.trim()) {
      result = result.filter(e => 
        e.sport.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.note?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Sport filter
    if (sportFilter !== 'all') {
      result = result.filter(e => 
        e.sport.toLowerCase() === sportFilter.toLowerCase()
      )
    }

    // Time filter
    const now = new Date()
    if (timeFilter === 'today') {
      result = result.filter(e => {
        const eventDate = new Date(e.start_time)
        return eventDate.toDateString() === now.toDateString()
      })
    } else if (timeFilter === 'week') {
      const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      result = result.filter(e => {
        const eventDate = new Date(e.start_time)
        return eventDate >= now && eventDate <= weekLater
      })
    }

    setFilteredEvents(result)
  }, [searchQuery, sportFilter, timeFilter, events])

  // Get unique sports for filter
  const availableSports = Array.from(new Set(events.map(e => e.sport)))

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto p-4 pt-6">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          <p className="mt-4 text-slate-600">Učitavanje događaja...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 pt-4 pb-28 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
          🏅 Sportski Događaji
        </h1>
        <p className="text-sm sm:text-base text-gray-600">Pronađi svoj sledeći događaj</p>
      </div>

      {/* Search & Filters */}
      <div className="sport-card p-3 sm:p-4 space-y-3 sm:space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Pretraži po sportu ili opisu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 pl-11 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl">
            🔍
          </span>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          {/* Sport Filter */}
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            className="flex-1 px-3 sm:px-4 py-2.5 border-2 border-slate-200 rounded-xl bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
          >
            <option value="all">🏃 Svi sportovi</option>
            {availableSports.map(sport => (
              <option key={sport} value={sport}>{sport}</option>
            ))}
          </select>

          {/* Time Filter */}
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="flex-1 px-3 sm:px-4 py-2.5 border-2 border-slate-200 rounded-xl bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
          >
            <option value="all">📅 Sva vremena</option>
            <option value="today">⚡ Danas</option>
            <option value="week">📆 Ova nedelja</option>
          </select>

          {/* Clear Filters */}
          {(searchQuery || sportFilter !== 'all' || timeFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('')
                setSportFilter('all')
                setTimeFilter('all')
              }}
              className="px-4 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all font-medium text-sm"
            >
              ✕ Obriši
            </button>
          )}
        </div>

        <div className="flex items-center justify-between text-xs sm:text-sm">
          <p className="text-slate-500">
            Pronađeno <strong className="text-emerald-600">{filteredEvents.length}</strong> od <strong>{events.length}</strong>
          </p>
          {filteredEvents.length > 0 && (
            <span className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold">
              ✓ Aktivno
            </span>
          )}
        </div>
      </div>

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <div className="text-center py-12 sm:py-16 bg-gradient-to-br from-slate-50 to-emerald-50 rounded-2xl border-2 border-dashed border-slate-200">
          <p className="text-5xl sm:text-6xl mb-4">🤷</p>
          <p className="text-base sm:text-lg text-slate-600 mb-2 px-4">
            {events.length === 0 
              ? 'Trenutno nema aktivnih događaja'
              : 'Nema događaja koji odgovaraju filterima'
            }
          </p>
          <p className="text-sm text-slate-500 mb-4">Pokušaj sa drugim filterima ili kreiraj novi događaj</p>
          {(searchQuery || sportFilter !== 'all' || timeFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('')
                setSportFilter('all')
                setTimeFilter('all')
              }}
              className="mt-4 px-6 py-3 sport-gradient text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              ✕ Obriši filtere
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2 animate-slide-up">
          {filteredEvents.map((e) => (
            <div key={e.id} className="sport-card p-4 sm:p-5 group">
              <div className="flex flex-col h-full gap-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-lg sm:text-xl text-slate-900 truncate mb-1">
                      {e.sport}
                    </h2>
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                        Aktivno
                      </span>
                      {e.needed_players && (
                        <span className="text-xs text-slate-500">
                          👥 {e.needed_players} igrača
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-2xl sm:text-3xl">⚽</span>
                </div>
                
                {/* Info */}
                <div className="flex-1 space-y-2 text-sm">
                  <div className="flex items-start gap-2 text-slate-600">
                    <span className="text-base">📅</span>
                    <span className="flex-1 leading-tight">{formatDate(e.start_time, { 
                      weekday: 'short', 
                      day: 'numeric', 
                      month: 'short' 
                    })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className="text-base">🕐</span>
                    <span className="font-medium text-emerald-600">{formatTime(e.start_time)}</span>
                  </div>
                  {e.note && (
                    <div className="flex items-start gap-2 text-slate-600 pt-1">
                      <span className="text-base">💬</span>
                      <span className="flex-1 text-xs sm:text-sm line-clamp-2">{e.note}</span>
                    </div>
                  )}
                </div>

                {/* Button */}
                <Link
                  href={ROUTES.EVENT(e.id)}
                  className="w-full py-2.5 sm:py-3 sport-gradient text-white rounded-xl text-sm font-semibold text-center hover:shadow-lg transition-all group-hover:scale-105"
                >
                  👉 Vidi Detalje
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
