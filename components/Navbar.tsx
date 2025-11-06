'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { useEffect, useState } from 'react'
import { User } from '@/lib/types'
import { ROUTES } from '@/lib/constants'

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function getUser() {
      try {
        const { data, error } = await supabase.auth.getUser()
        if (!error && data.user) {
          setUser(data.user)
        }
      } catch (error) {
        console.error('Error fetching user:', error)
      } finally {
        setIsLoading(false)
      }
    }
    getUser()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  // Theme init: read saved preference or system
  useEffect(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem('theme') : null
    let initial: 'light' | 'dark' = 'light'
    if (stored === 'light' || stored === 'dark') {
      initial = stored
    } else if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      initial = 'dark'
    }
    setTheme(initial)
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', initial)
    }
  }, [])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', next)
    }
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', next)
    }
  }

  // sakrij navbar na auth i landing stranici
  if (pathname === ROUTES.AUTH || pathname === ROUTES.LANDING) return null

  async function handleLogout() {
    const confirmed = confirm('Da li si siguran da želiš da se odjaviš?')
    if (!confirmed) return
    
    try {
      await supabase.auth.signOut()
      router.push(ROUTES.AUTH)
    } catch (error) {
      console.error('Logout error:', error)
      alert('Greška pri odjavi. Pokušaj ponovo.')
    }
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass-effect border-t border-foreground/10 text-foreground z-[1000] safe-area-bottom shadow-2xl">
      <div className="max-w-screen-xl mx-auto px-1 sm:px-2">
        <div className="flex justify-around items-center py-2 sm:py-2.5">
          {/* Home */}
          <Link
            href={ROUTES.HOME}
            className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-all ${
              pathname === ROUTES.HOME 
                ? 'text-emerald-500 font-semibold scale-105' 
                : 'text-foreground/70 hover:text-foreground hover:bg-foreground/5'
            }`}
          >
            <span className="text-lg sm:text-xl">🏠</span>
            <span className="text-[10px] sm:text-xs font-medium">Home</span>
          </Link>

          {/* Feed */}
          <Link
            href={ROUTES.FEED}
            className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-all ${
              pathname === ROUTES.FEED 
                ? 'text-emerald-500 font-semibold scale-105' 
                : 'text-foreground/70 hover:text-foreground hover:bg-foreground/5'
            }`}
          >
            <span className="text-lg sm:text-xl">📋</span>
            <span className="text-[10px] sm:text-xs font-medium">Feed</span>
          </Link>

          {/* Create - Highlight button */}
          <Link
            href={ROUTES.CREATE}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all shadow-md -mt-2 ${
              pathname === ROUTES.CREATE 
                ? 'sport-gradient text-white scale-110 shadow-lg' 
                : 'bg-emerald-500 text-white hover:bg-emerald-600 hover:scale-105'
            }`}
          >
            <span className="text-xl sm:text-2xl">➕</span>
            <span className="text-[10px] sm:text-xs font-bold">Create</span>
          </Link>

          {/* My Events (if logged in) */}
          {user && !isLoading ? (
            <Link
              href={ROUTES.MY_EVENTS}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-all ${
                pathname === ROUTES.MY_EVENTS 
                  ? 'text-emerald-500 font-semibold scale-105' 
                  : 'text-foreground/70 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <span className="text-lg sm:text-xl">🎯</span>
              <span className="text-[10px] sm:text-xs font-medium">Events</span>
            </Link>
          ) : (
            <div className="w-12" />
          )}

          {/* Profile Menu */}
          {user ? (
            <Link
              href={ROUTES.PROFILE}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-all ${
                pathname === ROUTES.PROFILE 
                  ? 'text-emerald-500 font-semibold scale-105' 
                  : 'text-foreground/70 hover:text-foreground hover:bg-foreground/5'
              }`}
            >
              <span className="text-lg sm:text-xl">⚙️</span>
              <span className="text-[10px] sm:text-xs font-medium">Menu</span>
            </Link>
          ) : (
            !isLoading && (
              <Link
                href={ROUTES.AUTH}
                className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-emerald-500 hover:text-emerald-600 transition-all"
              >
                <span className="text-lg sm:text-xl">🔐</span>
                <span className="text-[10px] sm:text-xs font-semibold">Login</span>
              </Link>
            )
          )}
        </div>
      </div>
    </nav>
  )
}



