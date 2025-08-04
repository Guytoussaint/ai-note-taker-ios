"use client"

import { useState, useEffect } from "react"
import { StatusBar } from "expo-status-bar"
import { View, StyleSheet, ActivityIndicator, Alert } from "react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { AuthProvider, useAuth } from "./contexts/AuthContext"
import { AuthScreen } from "./components/auth/AuthScreen"
import { HomeView } from "./components/HomeView"
import { RecordingView } from "./components/RecordingView"
import { FileManagerView } from "./components/FileManagerView"
import { TranscriptView } from "./components/TranscriptView"
import { ProfileView } from "./components/ProfileView"
import type { Recording } from "./types"
import { AudioRecorder } from "./lib/audioRecording"
import { transcribeAudio, enhanceTranscript } from "./lib/transcription"
import { useRecordings } from "./hooks/useRecordings"

type Screen = "home" | "recording" | "fileManager" | "transcript" | "profile"

function AppContent() {
  const { user, loading: authLoading } = useAuth()
  const [currentScreen, setCurrentScreen] = useState<Screen>("home")
  const [selectedRecording, setSelectedRecording] = useState<Recording | null>(null)
  const [currentRecording, setCurrentRecording] = useState<Recording | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)

  const { recordings, loading, error, createRecording, updateRecording, deleteRecording, refreshRecordings } =
    useRecordings()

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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    )
  }

  // Show auth screen if not logged in
  if (!user) {
    return <AuthScreen />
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
      setCurrentScreen("recording")
    } catch (error) {
      console.error("Failed to start recording:", error)
      Alert.alert("Error", "Unable to access microphone. Please check permissions.")
    }
  }

  const stopRecording = async () => {
    if (currentRecording) {
      try {
        setIsRecording(false)
        const audioUri = await audioRecorder.stopRecording()

        const completedRecording = {
          ...currentRecording,
          duration: recordingTime,
          waveformData: Array.from({ length: 50 }, () => Math.random() * 100),
          audioUrl: audioUri,
        }

        // Save recording
        const savedRecording = await createRecording(completedRecording)

        // Start transcription process
        try {
          const transcriptionResult = await transcribeAudio(audioUri)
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
        Alert.alert("Success", "Recording saved successfully!")
      } catch (error) {
        console.error("Failed to stop recording:", error)
        Alert.alert("Error", "Failed to save recording. Please try again.")
      }
    }
    setCurrentScreen("home")
  }

  const viewRecording = (recording: Recording) => {
    setSelectedRecording(recording)
    setCurrentScreen("transcript")
  }

  const handleDeleteRecording = async (id: string) => {
    try {
      await deleteRecording(id)
      Alert.alert("Success", "Recording deleted successfully")
    } catch (error) {
      console.error("Failed to delete recording:", error)
      Alert.alert("Error", "Failed to delete recording. Please try again.")
    }
  }

  const handleUpdateTranscript = async (transcript: string) => {
    if (selectedRecording) {
      try {
        await updateRecording(selectedRecording.id, { transcript })
        setSelectedRecording({ ...selectedRecording, transcript })
      } catch (error) {
        console.error("Failed to update transcript:", error)
        Alert.alert("Error", "Failed to update transcript. Please try again.")
      }
    }
  }

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case "home":
        return (
          <HomeView
            recordings={recordings}
            onStartRecording={startRecording}
            onViewFileManager={() => setCurrentScreen("fileManager")}
            onViewRecording={viewRecording}
            onViewProfile={() => setCurrentScreen("profile")}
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
            onBack={() => setCurrentScreen("home")}
          />
        )
      case "fileManager":
        return (
          <FileManagerView
            recordings={recordings}
            onBack={() => setCurrentScreen("home")}
            onViewRecording={viewRecording}
            onDeleteRecording={handleDeleteRecording}
          />
        )
      case "transcript":
        return (
          <TranscriptView
            recording={selectedRecording}
            onBack={() => setCurrentScreen("fileManager")}
            onUpdateTranscript={handleUpdateTranscript}
          />
        )
      case "profile":
        return <ProfileView onBack={() => setCurrentScreen("home")} />
      default:
        return null
    }
  }

  return <View style={styles.container}>{renderCurrentScreen()}</View>
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <View style={styles.container}>
          <StatusBar style="dark" />
          <AppContent />
        </View>
      </AuthProvider>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F2F2F7",
  },
})
