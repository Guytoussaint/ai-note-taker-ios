"use client"

import { useState, useEffect, useCallback } from "react"
import { useAuth } from "../contexts/AuthContext"
import type { Recording } from "../types"

export function useRecordings() {
  const { user, loading: authLoading } = useAuth()
  const [recordings, setRecordings] = useState<Recording[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadRecordings = useCallback(async () => {
    if (!user || !user.emailConfirmed) {
      setRecordings([])
      setLoading(false)
      setError(null)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Mock data for demo - in real app, load from Supabase
      const mockRecordings: Recording[] = [
        {
          id: "1",
          title: "Team Meeting Notes",
          duration: 1847,
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          transcriptionStatus: "completed",
          waveformData: Array.from({ length: 50 }, () => Math.random() * 100),
          transcript:
            "Welcome everyone to today's team meeting. Let's start by reviewing our quarterly goals and discussing the upcoming product launch. I'd like to begin with Sarah's presentation on market research findings.",
        },
        {
          id: "2",
          title: "Interview with Sarah",
          duration: 2156,
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
          transcriptionStatus: "completed",
          waveformData: Array.from({ length: 50 }, () => Math.random() * 100),
          transcript:
            "Thank you for taking the time to speak with me today. Could you start by telling me about your background and what led you to your current role in the company?",
        },
        {
          id: "3",
          title: "Lecture Notes - AI Ethics",
          duration: 3245,
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          transcriptionStatus: "completed",
          waveformData: Array.from({ length: 50 }, () => Math.random() * 100),
          transcript:
            "Today's lecture focuses on the ethical implications of artificial intelligence in modern society. We'll explore questions about privacy, bias in algorithms, and the responsibility of developers in creating fair AI systems.",
        },
        {
          id: "4",
          title: "Voice Memo - Ideas",
          duration: 456,
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          transcriptionStatus: "pending",
          waveformData: Array.from({ length: 50 }, () => Math.random() * 100),
        },
      ]

      setRecordings(mockRecordings)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load recordings"
      console.error("Failed to load recordings:", err)
      setError(errorMessage)
      setRecordings([])
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!authLoading) {
      loadRecordings()
    }
  }, [authLoading, loadRecordings])

  const createRecording = async (recording: Omit<Recording, "id">): Promise<Recording> => {
    if (!user || !user.emailConfirmed) {
      throw new Error("User not authenticated or email not confirmed")
    }

    const newRecording: Recording = {
      ...recording,
      id: `recording_${Date.now()}`,
    }

    setRecordings((prev) => [newRecording, ...prev])
    return newRecording
  }

  const updateRecording = async (id: string, updates: Partial<Recording>): Promise<void> => {
    if (!user || !user.emailConfirmed) {
      throw new Error("User not authenticated or email not confirmed")
    }

    setRecordings((prev) => prev.map((r) => (r.id === id ? { ...r, ...updates } : r)))
  }

  const deleteRecording = async (id: string): Promise<void> => {
    if (!user || !user.emailConfirmed) {
      throw new Error("User not authenticated or email not confirmed")
    }

    setRecordings((prev) => prev.filter((r) => r.id !== id))
  }

  const refreshRecordings = async () => {
    if (user && user.emailConfirmed) {
      await loadRecordings()
    }
  }

  return {
    recordings,
    loading: loading || authLoading,
    error,
    createRecording,
    updateRecording,
    deleteRecording,
    refreshRecordings,
  }
}
