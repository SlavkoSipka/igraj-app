// Centralizovane type definicije za celu aplikaciju

export interface Event {
  id: number
  sport: string
  start_time: string
  needed_players: number
  note: string | null
  lat: number
  lng: number
  creator_id: string
  is_cancelled: boolean
  created_at?: string
  updated_at?: string
}

export interface Profile {
  id: string
  username: string | null
  full_name: string | null
  bio: string | null
  avatar_url: string | null
  sports: string[]
  home_city: string | null
  created_at?: string
  updated_at?: string
}

export interface EventParticipant {
  id: number
  event_id: number
  user_id: string
  joined_at: string
}

export interface User {
  id: string
  email?: string
  user_metadata?: Record<string, any>
}

