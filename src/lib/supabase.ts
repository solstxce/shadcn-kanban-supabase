import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export type Card = {
  id: string
  title: string
  column_id: string
  position: number
  user_id: string
  created_at?: string
  updated_at?: string
}

export type Column = {
  id: string
  title: string
  color: string
  position: number
  board_id: string
  user_id: string
  created_at?: string
  updated_at?: string
}

export type Board = {
  id: string
  title: string
  user_id: string
  created_at?: string
  updated_at?: string
}