"use client"

import { useState, useEffect } from "react"
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Alert } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import type { Recording } from "../types"
import { WaveformVisualizer } from "./WaveformVisualizer"

interface RecordingViewProps {
  isRecording: boolean
  recordingTime: number
  currentRecording: Recording | null
  onStopRecording: () => void
  onUpdateRecordingTime: (time: number) => void
  onUpdateTitle: (title: string) => void
  onBack: () => void
}

export function RecordingView({
  isRecording,
  recordingTime,
  currentRecording,
  onStopRecording,
  onUpdateRecordingTime,
  onUpdateTitle,
  onBack,
}: RecordingViewProps) {
  const [isPaused, setIsPaused] = useState(false)
  const [title, setTitle] = useState(currentRecording?.title || "")

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        onUpdateRecordingTime(recordingTime + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRecording, isPaused, recordingTime, onUpdateRecordingTime])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handlePause = () => {
    setIsPaused(!isPaused)
  }

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle)
    onUpdateTitle(newTitle)
  }

  const handleStop = () => {
    Alert.alert("Stop Recording", "Are you sure you want to stop recording?", [
      { text: "Cancel", style: "cancel" },
      { text: "Stop", style: "destructive", onPress: onStopRecording },
    ])
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Recording</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Title Input */}
      <View style={styles.titleContainer}>
        <TextInput
          style={styles.titleInput}
          value={title}
          onChangeText={handleTitleChange}
          placeholder="Recording Title"
          placeholderTextColor="rgba(255,255,255,0.7)"
          textAlign="center"
        />
      </View>

      {/* Timer */}
      <View style={styles.timerContainer}>
        <Text style={styles.timer}>{formatTime(recordingTime)}</Text>
      </View>

      {/* Waveform */}
      <View style={styles.waveformContainer}>
        <WaveformVisualizer isActive={isRecording && !isPaused} width={300} height={120} />
      </View>

      {/* Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity style={styles.pauseButton} onPress={handlePause}>
          <Text style={styles.controlIcon}>{isPaused ? "▶️" : "⏸️"}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.stopButton, isRecording && !isPaused && styles.stopButtonActive]}
          onPress={handleStop}
        >
          <View style={styles.stopButtonInner} />
        </TouchableOpacity>
      </View>

      {/* Status */}
      <View style={styles.statusContainer}>
        <View
          style={[
            styles.statusDot,
            { backgroundColor: isRecording && !isPaused ? "#FF3B30" : "rgba(255,255,255,0.5)" },
          ]}
        />
        <Text style={styles.statusText}>{isPaused ? "Paused" : isRecording ? "Recording..." : "Ready to Record"}</Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "linear-gradient(135deg, #007AFF 0%, #0056CC 100%)",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonText: {
    color: "white",
    fontSize: 24,
    fontWeight: "300",
  },
  headerTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  placeholder: {
    width: 40,
  },
  titleContainer: {
    paddingHorizontal: 16,
    marginBottom: 32,
  },
  titleInput: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 12,
    padding: 16,
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  timerContainer: {
    alignItems: "center",
    marginBottom: 32,
  },
  timer: {
    color: "white",
    fontSize: 48,
    fontWeight: "bold",
    fontVariant: ["tabular-nums"],
  },
  waveformContainer: {
    alignItems: "center",
    marginBottom: 48,
  },
  controlsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 32,
    marginBottom: 48,
  },
  pauseButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  controlIcon: {
    fontSize: 24,
  },
  stopButton: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#FF3B30",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF3B30",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  stopButtonActive: {
    transform: [{ scale: 1.05 }],
  },
  stopButtonInner: {
    width: 32,
    height: 32,
    backgroundColor: "white",
    borderRadius: 4,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
  },
})
