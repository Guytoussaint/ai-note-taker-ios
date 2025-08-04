import "react-native-url-polyfill/auto"
import { createClient } from "@supabase/supabase-js"
import AsyncStorage from "@react-native-async-storage/async-storage"

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})

// Database types
export interface Database {
  public: {
    Tables: {
      recordings: {
        Row: {
          id: string
          title: string
          duration: number
          timestamp: string
          audio_url: string | null
          transcript: string | null
          transcription_status: "pending" | "completed" | "failed"
          waveform_data: number[]
          user_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          duration: number
          timestamp?: string
          audio_url?: string | null
          transcript?: string | null
          transcription_status?: "pending" | "completed" | "failed"
          waveform_data?: number[]
          user_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          duration?: number
          timestamp?: string
          audio_url?: string | null
          transcript?: string | null
          transcription_status?: "pending" | "completed" | "failed"
          waveform_data?: number[]
          user_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
