import { supabase } from "./supabase"
import type { Recording } from "@/types"

export class DatabaseService {
  // Create a new recording
  async createRecording(recording: Omit<Recording, "id">): Promise<Recording> {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      throw new Error("User not authenticated")
    }

    const { data, error } = await supabase
      .from("recordings")
      .insert({
        title: recording.title,
        duration: recording.duration,
        timestamp: recording.timestamp.toISOString(),
        transcript: recording.transcript,
        transcription_status: recording.transcriptionStatus,
        waveform_data: recording.waveformData,
        audio_url: recording.audioUrl,
        user_id: user.id,
      })
      .select()
      .single()

    if (error) {
      console.error("Failed to create recording:", error)
      throw new Error("Failed to save recording")
    }

    return this.mapDatabaseRecording(data)
  }

  // Get all recordings for the current user
  async getRecordings(): Promise<Recording[]> {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      throw new Error("User not authenticated")
    }

    const { data, error } = await supabase
      .from("recordings")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Failed to fetch recordings:", error)
      throw new Error("Failed to load recordings")
    }

    return data.map(this.mapDatabaseRecording)
  }

  // Update a recording
  async updateRecording(id: string, updates: Partial<Recording>): Promise<Recording> {
    const updateData: any = {}

    if (updates.title) updateData.title = updates.title
    if (updates.duration !== undefined) updateData.duration = updates.duration
    if (updates.transcript) updateData.transcript = updates.transcript
    if (updates.transcriptionStatus) updateData.transcription_status = updates.transcriptionStatus
    if (updates.waveformData) updateData.waveform_data = updates.waveformData
    if (updates.audioUrl) updateData.audio_url = updates.audioUrl

    updateData.updated_at = new Date().toISOString()

    const { data, error } = await supabase.from("recordings").update(updateData).eq("id", id).select().single()

    if (error) {
      console.error("Failed to update recording:", error)
      throw new Error("Failed to update recording")
    }

    return this.mapDatabaseRecording(data)
  }

  // Delete a recording
  async deleteRecording(id: string): Promise<void> {
    const { error } = await supabase.from("recordings").delete().eq("id", id)

    if (error) {
      console.error("Failed to delete recording:", error)
      throw new Error("Failed to delete recording")
    }
  }

  // Search recordings for the current user
  async searchRecordings(query: string): Promise<Recording[]> {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      throw new Error("User not authenticated")
    }

    const { data, error } = await supabase
      .from("recordings")
      .select("*")
      .eq("user_id", user.id)
      .or(`title.ilike.%${query}%,transcript.ilike.%${query}%`)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Failed to search recordings:", error)
      throw new Error("Failed to search recordings")
    }

    return data.map(this.mapDatabaseRecording)
  }

  // Map database record to Recording type
  private mapDatabaseRecording(data: any): Recording {
    return {
      id: data.id,
      title: data.title,
      duration: data.duration,
      timestamp: new Date(data.timestamp),
      audioUrl: data.audio_url,
      transcript: data.transcript,
      transcriptionStatus: data.transcription_status,
      waveformData: data.waveform_data || [],
    }
  }
}

export const db = new DatabaseService()
