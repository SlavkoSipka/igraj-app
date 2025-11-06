'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { ROUTES, MESSAGES } from '@/lib/constants'

export default function AuthPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  // LOGIN (email + password)
  async function handleEmailSignIn(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(MESSAGES.AUTH.LOGIN_ERROR)
    } else {
      router.push(ROUTES.HOME)
    }

    setLoading(false)
  }

  // SIGNUP (email + password)
  async function handleEmailSignUp(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)

    const { error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setError(error.message)
    } else {
      setMessage(MESSAGES.AUTH.SIGNUP_SUCCESS)
    }

    setLoading(false)
  }

  // GOOGLE login
  async function handleGoogleSignIn() {
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) setError(error.message)
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold text-center text-black">Prijava</h1>

        <form onSubmit={handleEmailSignIn} className="space-y-3">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500"
          />
          <input
            type="password"
            placeholder="Lozinka"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full border rounded-lg px-3 py-2 text-black placeholder:text-gray-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-2 rounded-lg hover:bg-gray-800 transition"
          >
            {loading ? 'Prijavljivanje...' : 'Prijavi se'}
          </button>
        </form>

        <button
          onClick={handleEmailSignUp}
          className="w-full bg-gray-200 text-black py-2 rounded-lg hover:bg-gray-300 transition"
        >
          Kreiraj nalog
        </button>

        <div className="flex items-center justify-center">
          <span className="text-gray-400 text-sm">ili</span>
        </div>

        <button
          onClick={handleGoogleSignIn}
          className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition font-semibold"
        >
          Nastavi putem Google-a
        </button>

        {error && <p className="text-red-600 text-center">{error}</p>}
        {message && <p className="text-green-600 text-center font-medium">{message}</p>}
      </div>
    </main>
  )
}

