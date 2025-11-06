import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Provera da li su environment varijable postavljene
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Detaljnija provera za debugging
if (!supabaseUrl || !supabaseAnonKey) {
  const isBuildTime = typeof window === 'undefined' && process.env.NODE_ENV === 'production'
  const errorMessage = `
🚨 Missing Supabase environment variables!

Required variables:
- NEXT_PUBLIC_SUPABASE_URL: ${supabaseUrl ? '✅ Set' : '❌ Missing'}
- NEXT_PUBLIC_SUPABASE_ANON_KEY: ${supabaseAnonKey ? '✅ Set' : '❌ Missing'}

${isBuildTime ? 
  '⚠️ Building for production. Make sure to set environment variables in your hosting platform (Netlify/Vercel).' : 
  '⚠️ Check your .env.local file in development.'
}
  `.trim()
  
  throw new Error(errorMessage)
}

// Konfiguracija Supabase klijenta sa auth opcijama
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
