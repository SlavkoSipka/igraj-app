'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { Profile } from '@/lib/types'
import { AVAILABLE_SPORTS, ROUTES, MESSAGES, VALIDATION } from '@/lib/constants'

export default function ProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [email, setEmail] = useState<string>('')
  const [stats, setStats] = useState({ createdEvents: 0, joinedEvents: 0 })
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [form, setForm] = useState({ 
    username: '', 
    full_name: '', 
    bio: '',
    home_city: '',
    sports: [] as string[]
  })

  // učitavanje teme iz localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
      if (savedTheme) {
        setTheme(savedTheme)
      }
    }
  }, [])

  // učitavanje profila, email-a i statistika
  useEffect(() => {
    async function fetchProfileData() {
      try {
        const { data: userData, error: userError } = await supabase.auth.getUser()
        if (userError || !userData.user) {
          router.push(ROUTES.AUTH)
          return
        }

        // Email
        setEmail(userData.user.email || '')

        // Profile
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userData.user.id)
          .single()

        if (error) {
          console.error('Error fetching profile:', error)
        } else if (data) {
          setProfile(data)
          setForm({
            username: data.username || '',
            full_name: data.full_name || '',
            bio: data.bio || '',
            home_city: data.home_city || '',
            sports: data.sports || []
          })
        }

        // Stats - broj kreiranih događaja
        const { count: createdCount } = await supabase
          .from('events')
          .select('*', { count: 'exact', head: true })
          .eq('creator_id', userData.user.id)

        // Stats - broj prijavljenih događaja
        const { count: joinedCount } = await supabase
          .from('event_participants')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userData.user.id)

        setStats({
          createdEvents: createdCount || 0,
          joinedEvents: joinedCount || 0
        })

      } catch (err) {
        console.error('Error in fetchProfileData:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchProfileData()
  }, [router])

  // snimanje izmena u bazu
  async function handleSave() {
    if (!profile) return

    // Validacija
    if (form.username && form.username.length < VALIDATION.MIN_USERNAME_LENGTH) {
      alert(MESSAGES.VALIDATION.USERNAME_TOO_SHORT)
      return
    }

    setSaving(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          username: form.username || null,
          full_name: form.full_name,
          bio: form.bio,
          home_city: form.home_city,
          sports: form.sports,
          updated_at: new Date().toISOString()
        })
        .eq('id', profile.id)

      if (error) {
        console.error('Profile update error:', error)
        alert(MESSAGES.PROFILE.UPDATE_ERROR + ' ' + error.message)
      } else {
        setProfile({ ...profile, ...form })
        setEditing(false)
        alert(MESSAGES.PROFILE.UPDATE_SUCCESS)
      }
    } catch (err) {
      console.error('Error updating profile:', err)
      alert(MESSAGES.PROFILE.UPDATE_ERROR)
    } finally {
      setSaving(false)
    }
  }

  function toggleSport(sport: string) {
    if (form.sports.includes(sport)) {
      setForm({ ...form, sports: form.sports.filter(s => s !== sport) })
    } else {
      setForm({ ...form, sports: [...form.sports, sport] })
    }
  }

  function handleThemeToggle() {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', newTheme)
      document.documentElement.setAttribute('data-theme', newTheme)
    }
  }

  async function handleLogout() {
    const confirmed = confirm('Da li si siguran da želiš da se odjaviš?')
    if (!confirmed) return
    
    try {
      await supabase.auth.signOut()
      router.push(ROUTES.AUTH)
    } catch (error) {
      console.error('Logout error:', error)
      alert('Greška pri odjavi.')
    }
  }

  if (loading) {
    return (
      <main className="max-w-2xl mx-auto p-4 pt-6">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          <p className="mt-4 text-slate-600">Učitavanje profila...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 pt-4 pb-28 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header sa Avatar */}
      <div className="text-center space-y-4">
        {/* Avatar */}
        <div className="flex justify-center">
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-4xl sm:text-5xl font-bold shadow-xl avatar-glow">
            {profile?.username ? profile.username.charAt(0).toUpperCase() : '👤'}
          </div>
        </div>
        
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {profile?.full_name || profile?.username || 'Korisnik'}
          </h1>
          {email && (
            <p className="text-sm text-slate-500 mt-1">✉️ {email}</p>
          )}
          
          {/* Activity Badge */}
          <div className="flex flex-wrap justify-center gap-2 mt-3">
            {stats.createdEvents > 0 && (
              <span className="badge-success">
                ⚡ Kreator
              </span>
            )}
            {stats.joinedEvents > 0 && (
              <span className="badge-info">
                🎯 Aktivan igrač
              </span>
            )}
            {stats.createdEvents === 0 && stats.joinedEvents === 0 && (
              <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-semibold border border-amber-200">
                🌟 Novi član
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Statistike */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="sport-card p-4 text-center">
          <div className="text-3xl sm:text-4xl font-bold text-emerald-600 mb-1">
            {stats.createdEvents}
          </div>
          <div className="text-xs sm:text-sm text-slate-600 font-medium">
            📝 Kreirano
          </div>
        </div>
        <div className="sport-card p-4 text-center">
          <div className="text-3xl sm:text-4xl font-bold text-teal-600 mb-1">
            {stats.joinedEvents}
          </div>
          <div className="text-xs sm:text-sm text-slate-600 font-medium">
            🎯 Prijavljeno
          </div>
        </div>
      </div>

      {/* Profil Info Card */}
      <div className="sport-card p-4 sm:p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">📋 Informacije</h2>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2.5 sport-gradient text-white rounded-xl hover:shadow-lg transition-all font-semibold text-sm"
            >
              ✏️ Uredi
            </button>
          )}
        </div>

        {!editing ? (
          <div className="space-y-4">
            {/* Email - samo prikaz */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border-2 border-blue-200">
              <label className="block text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">
                ✉️ Email (ne može se menjati)
              </label>
              <p className="text-sm sm:text-base font-semibold text-slate-900">{email || '—'}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 rounded-xl p-4">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                  👤 Korisničko ime
                </label>
                <p className="text-sm sm:text-base font-semibold text-slate-900">{profile?.username || '—'}</p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                  📝 Ime i prezime
                </label>
                <p className="text-sm sm:text-base font-semibold text-slate-900">{profile?.full_name || '—'}</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
                📍 Grad
              </label>
              <p className="text-sm sm:text-base font-semibold text-slate-900">{profile?.home_city || '—'}</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                💬 O meni
              </label>
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-wrap leading-relaxed">
                {profile?.bio || 'Još nisam dodao opis...'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">⚽ Omiljeni sportovi</label>
              {profile?.sports && profile.sports.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.sports.map((sport) => (
                    <span
                      key={sport}
                      className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl text-sm font-semibold shadow-md"
                    >
                      {sport}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="bg-amber-50 rounded-xl p-4 text-center">
                  <p className="text-sm text-amber-700">
                    💡 Dodaj omiljene sportove da te drugi lakše pronađu!
                  </p>
                </div>
              )}
            </div>

            {/* Datum registracije */}
            {profile?.created_at && (
              <div className="bg-emerald-50 rounded-xl p-3 text-center border border-emerald-200">
                <p className="text-xs text-emerald-700">
                  ⭐ Član od {new Date(profile.created_at).toLocaleDateString('sr-RS', { 
                    year: 'numeric', 
                    month: 'long' 
                  })}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                👤 Korisničko ime <span className="text-slate-400 font-normal text-xs">(min. 3 karaktera)</span>
              </label>
              <input
                placeholder="Npr. jovan123"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">📝 Ime i prezime</label>
              <input
                placeholder="Npr. Jovan Jovanović"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">📍 Grad</label>
              <input
                placeholder="Npr. Beograd"
                value={form.home_city}
                onChange={(e) => setForm({ ...form, home_city: e.target.value })}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">💬 Bio</label>
              <textarea
                placeholder="Napiši nešto o sebi..."
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                rows={4}
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 resize-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                ⚽ Omiljeni sportovi <span className="text-slate-400 font-normal text-xs">(odaberi sve koje voliš)</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AVAILABLE_SPORTS.map((sport) => (
                  <button
                    key={sport}
                    type="button"
                    onClick={() => toggleSport(sport)}
                    className={`px-3 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                      form.sports.includes(sport)
                        ? 'sport-gradient text-white shadow-md scale-105'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {sport}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 sport-gradient text-white py-3.5 rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <span className="sport-spinner w-5 h-5 border-2"></span>
                    Čuvam...
                  </>
                ) : (
                  <>
                    ✓ Sačuvaj Promene
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setEditing(false)
                  if (profile) {
                    setForm({
                      username: profile.username || '',
                      full_name: profile.full_name || '',
                      bio: profile.bio || '',
                      home_city: profile.home_city || '',
                      sports: profile.sports || []
                    })
                  }
                }}
                disabled={saving}
                className="px-6 py-3.5 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition disabled:opacity-50"
              >
                Otkaži
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Account Actions */}
      <div className="sport-card p-4 sm:p-6 space-y-3">
        <h3 className="text-lg font-bold text-slate-900 border-b-2 border-slate-200 pb-2">
          ⚙️ Podešavanja Naloga
        </h3>
        
        <button
          onClick={handleThemeToggle}
          className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{theme === 'dark' ? '☀️' : '🌙'}</span>
            <div className="text-left">
              <p className="font-semibold text-slate-900">Tema</p>
              <p className="text-xs text-slate-600">{theme === 'dark' ? 'Svetla' : 'Tamna'} tema</p>
            </div>
          </div>
          <span className="text-sm text-emerald-600 font-semibold">Promeni</span>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-between p-3 bg-red-50 hover:bg-red-100 border-2 border-red-200 rounded-xl transition-all"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">🚪</span>
            <div className="text-left">
              <p className="font-semibold text-red-700">Odjavi se</p>
              <p className="text-xs text-red-600">Izađi iz aplikacije</p>
            </div>
          </div>
          <span className="text-sm text-red-700 font-semibold">→</span>
        </button>
      </div>
    </main>
  )
}
