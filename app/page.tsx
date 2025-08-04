"use client"

import { useState, useEffect } from "react"
import { AuthProvider, useAuth } from "@/contexts/AuthContext"
import { AuthScreen } from "@/components/auth/AuthScreen"
import { EmailConfirmationView } from "@/components/auth/EmailConfirmationView"
import { ProfileView } from "@/components/auth/ProfileView"
import { HomeView } from "@/components/HomeView"
import { RecordingView } from "@/components/RecordingView"
import { FileManagerView } from "@/components/FileManagerView"
import { TranscriptView } from "@/components/TranscriptView"
import { ExportShareView } from "@/components/ExportShareView"
import { SyncStatusIndicator } from "@/components/SyncStatusIndicator"
import type { Recording } from "@/types"
import { AudioRecorder } from "@/lib/audioRecording"
import { transcribeAudio, enhanceTranscript } from "@/lib/transcription"
import { useRecordings } from "@/hooks/useRecordings"

function AppContent() {
  const { user, loading: authLoading, signOut } = useAuth()
  const [currentView, setCurrentView] = useState<
    "home" | "recording" | "fileManager" | "transcript" | "export" | "profile"
  >("home")
  const [selectedRecording, setSelectedRecording] = useState<Recording | null>(null)
  const [currentRecording, setCurrentRecording] = useState<Recording | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)

  const {
    recordings,
    loading,
    error,
    syncStatus,
    createRecording,
    updateRecording,
    deleteRecording,
    refreshRecordings,
  } = useRecordings()

  const [audioRecorder] = useState(() => new AudioRecorder())

  // Timer for recording
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRecording])

  // Show loading screen while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F2F2F7] font-sf-pro flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#8E8E93]">Loading...</p>
        </div>
      </div>
    )
  }

  // Show auth screen if not logged in
  if (!user) {
    return <AuthScreen />
  }

  // Show email confirmation screen if email is not confirmed
  if (!user.emailConfirmed) {
    return <EmailConfirmationView user={user} onSignOut={signOut} />
  }

  const startRecording = async () => {
    try {
      await audioRecorder.startRecording()
      const newRecording: Recording = {
        id: `temp_${Date.now()}`,
        title: "New Recording",
        duration: 0,
        timestamp: new Date(),
        transcriptionStatus: "pending",
        waveformData: [],
      }

      setCurrentRecording(newRecording)
      setIsRecording(true)
      setRecordingTime(0)
      setCurrentView("recording")
    } catch (error) {
      console.error("Failed to start recording:", error)
      alert("Unable to access microphone. Please check permissions.")
    }
  }

  const stopRecording = async () => {
    if (currentRecording) {
      try {
        setIsRecording(false)
        const audioBlob = await audioRecorder.stopRecording()

        const completedRecording = {
          ...currentRecording,
          duration: recordingTime,
          waveformData: Array.from({ length: 50 }, () => Math.random() * 100),
          audioUrl: URL.createObjectURL(audioBlob),
        }

        // Save to cloud storage
        const savedRecording = await createRecording(completedRecording)

        // Start transcription process
        try {
          const transcriptionResult = await transcribeAudio(audioBlob)
          const enhancedTranscript = await enhanceTranscript(transcriptionResult.text)

          await updateRecording(savedRecording.id, {
            transcript: enhancedTranscript,
            transcriptionStatus: "completed",
          })
        } catch (error) {
          console.error("Transcription failed:", error)
          await updateRecording(savedRecording.id, {
            transcriptionStatus: "failed",
          })
        }

        setCurrentRecording(null)
        setRecordingTime(0)
      } catch (error) {
        console.error("Failed to stop recording:", error)
        alert("Failed to save recording. Please try again.")
      }
    }
    setCurrentView("home")
  }

  const viewRecording = (recording: Recording) => {
    setSelectedRecording(recording)
    setCurrentView("transcript")
  }

  const viewExport = (recording: Recording) => {
    setSelectedRecording(recording)
    setCurrentView("export")
  }

  const handleDeleteRecording = async (id: string) => {
    try {
      await deleteRecording(id)
    } catch (error) {
      console.error("Failed to delete recording:", error)
      alert("Failed to delete recording. Please try again.")
    }
  }

  const handleUpdateTranscript = async (transcript: string) => {
    if (selectedRecording) {
      try {
        await updateRecording(selectedRecording.id, { transcript })
        setSelectedRecording({ ...selectedRecording, transcript })
      } catch (error) {
        console.error("Failed to update transcript:", error)
        alert("Failed to update transcript. Please try again.")
      }
    }
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case "home":
        return (
          <HomeView
            recordings={recordings}
            onStartRecording={startRecording}
            onViewFileManager={() => setCurrentView("fileManager")}
            onViewRecording={viewRecording}
            onViewProfile={() => setCurrentView("profile")}
            loading={loading}
            error={error}
            onRefresh={refreshRecordings}
            user={user}
          />
        )
      case "recording":
        return (
          <RecordingView
            isRecording={isRecording}
            recordingTime={recordingTime}
            currentRecording={currentRecording}
            onStopRecording={stopRecording}
            onUpdateRecordingTime={setRecordingTime}
            onUpdateTitle={(title) => setCurrentRecording((prev) => (prev ? { ...prev, title } : null))}
            onBack={() => setCurrentView("home")}
          />
        )
      case "fileManager":
        return (
          <FileManagerView
            recordings={recordings}
            onBack={() => setCurrentView("home")}
            onViewRecording={viewRecording}
            onDeleteRecording={handleDeleteRecording}
          />
        )
      case "transcript":
        return (
          <TranscriptView
            recording={selectedRecording}
            onBack={() => setCurrentView("fileManager")}
            onExport={() => viewExport(selectedRecording!)}
            onUpdateTranscript={handleUpdateTranscript}
          />
        )
      case "export":
        return <ExportShareView recording={selectedRecording} onBack={() => setCurrentView("transcript")} />
      case "profile":
        return <ProfileView onBack={() => setCurrentView("home")} />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-[#F2F2F7] font-sf-pro">
      <div className="max-w-sm mx-auto bg-[#F2F2F7] min-h-screen relative overflow-hidden">
        {/* Status Bar Simulation */}
        <div className="h-11 bg-transparent flex items-center justify-between px-6 pt-2">
          <span className="text-sm font-semibold">9:41</span>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-2 bg-black rounded-sm"></div>
            <div className="w-6 h-3 border border-black rounded-sm">
              <div className="w-4 h-1.5 bg-black rounded-sm m-0.5"></div>
            </div>
          </div>
        </div>

        {/* Sync Status Indicator */}
        <SyncStatusIndicator
          isOnline={syncStatus.isOnline}
          pendingSyncs={syncStatus.pendingSyncs}
          syncInProgress={syncStatus.syncInProgress}
        />

        {renderCurrentView()}
      </div>
    </div>
  )
}

export default function AINoteTakerApp() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
