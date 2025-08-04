"use client"

import { useState } from "react"
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import type { Recording } from "../types"

interface TranscriptViewProps {
  recording: Recording | null
  onBack: () => void
  onUpdateTranscript: (transcript: string) => void
  onExport?: () => void
}

export function TranscriptView({ recording, onBack, onUpdateTranscript, onExport }: TranscriptViewProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTranscript, setEditedTranscript] = useState(recording?.transcript || "")
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackTime, setPlaybackTime] = useState(0)

  if (!recording) return null

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleSave = () => {
    onUpdateTranscript(editedTranscript)
    setIsEditing(false)
    Alert.alert("Success", "Transcript updated successfully")
  }

  const handleCancel = () => {
    setEditedTranscript(recording.transcript || "")
    setIsEditing(false)
  }

  const togglePlayback = () => {
    setIsPlaying(!isPlaying)
    // In a real app, this would control audio playback
  }

  const renderTranscriptContent = () => {
    if (recording.transcriptionStatus === "completed") {
      if (isEditing) {
        return (
          <View style={styles.editContainer}>
            <TextInput
              style={styles.editInput}
              value={editedTranscript}
              onChangeText={setEditedTranscript}
              multiline
              placeholder="Edit transcript..."
              placeholderTextColor="#8E8E93"
            />
            <View style={styles.editActions}>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )
      } else {
        return (
          <ScrollView style={styles.transcriptScroll} showsVerticalScrollIndicator={false}>
            <Text style={styles.transcriptText}>{recording.transcript}</Text>
          </ScrollView>
        )
      }
    } else if (recording.transcriptionStatus === "pending") {
      return (
        <View style={styles.statusContainer}>
          <View style={styles.loadingSpinner}>
            <Text style={styles.loadingEmoji}>⏳</Text>
          </View>
          <Text style={styles.statusTitle}>Processing Audio</Text>
          <Text style={styles.statusText}>Your transcript will be ready shortly...</Text>
        </View>
      )
    } else {
      return (
        <View style={styles.statusContainer}>
          <View style={styles.errorIcon}>
            <Text style={styles.errorEmoji}>⚠️</Text>
          </View>
          <Text style={styles.statusTitle}>Transcription Failed</Text>
          <Text style={styles.statusText}>Unable to process this recording</Text>
          <TouchableOpacity style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {recording.title}
        </Text>
        <View style={styles.headerActions}>
          {onExport && (
            <TouchableOpacity style={styles.actionButton} onPress={onExport}>
              <Text style={styles.actionButtonText}>📤</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.actionButton} onPress={() => setIsEditing(!isEditing)}>
            <Text style={styles.actionButtonText}>✏️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recording Info */}
      <View style={styles.infoContainer}>
        <View style={styles.infoLeft}>
          <Text style={styles.infoText}>Duration: {formatDuration(recording.duration)}</Text>
          <Text style={styles.infoText}>
            {recording.timestamp.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                recording.transcriptionStatus === "completed"
                  ? "#E8F5E8"
                  : recording.transcriptionStatus === "pending"
                    ? "#FFF3E0"
                    : "#FFEBEE",
            },
          ]}
        >
          <Text
            style={[
              styles.statusBadgeText,
              {
                color:
                  recording.transcriptionStatus === "completed"
                    ? "#2E7D32"
                    : recording.transcriptionStatus === "pending"
                      ? "#F57C00"
                      : "#C62828",
              },
            ]}
          >
            {recording.transcriptionStatus === "completed"
              ? "Transcribed"
              : recording.transcriptionStatus === "pending"
                ? "Processing..."
                : "Failed"}
          </Text>
        </View>
      </View>

      {/* Transcript Content */}
      <View style={styles.contentContainer}>{renderTranscriptContent()}</View>

      {/* Audio Controls */}
      <View style={styles.audioControls}>
        <TouchableOpacity style={styles.playButton} onPress={togglePlayback}>
          <Text style={styles.playButtonText}>{isPlaying ? "⏸️" : "▶️"}</Text>
        </TouchableOpacity>

        <View style={styles.progressContainer}>
          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>{formatDuration(playbackTime)}</Text>
            <Text style={styles.progressText}>{formatDuration(recording.duration)}</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(playbackTime / recording.duration) * 100}%` }]} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonText: {
    fontSize: 24,
    fontWeight: "300",
    color: "#000",
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
    textAlign: "center",
    marginHorizontal: 16,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonText: {
    fontSize: 18,
  },
  infoContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
  },
  infoLeft: {
    flex: 1,
  },
  infoText: {
    fontSize: 14,
    color: "#8E8E93",
    marginBottom: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  transcriptScroll: {
    flex: 1,
  },
  transcriptText: {
    fontSize: 16,
    lineHeight: 24,
    color: "#000",
  },
  editContainer: {
    flex: 1,
  },
  editInput: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    lineHeight: 24,
    color: "#000",
    textAlignVertical: "top",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  editActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  saveButton: {
    flex: 1,
    backgroundColor: "#007AFF",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#F2F2F7",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#8E8E93",
    fontSize: 16,
    fontWeight: "600",
  },
  statusContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingSpinner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E3F2FD",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  loadingEmoji: {
    fontSize: 24,
  },
  errorIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFEBEE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  errorEmoji: {
    fontSize: 24,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  statusText: {
    fontSize: 16,
    color: "#8E8E93",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  retryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  audioControls: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#E5E5EA",
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  playButtonText: {
    fontSize: 20,
  },
  progressContainer: {
    flex: 1,
  },
  progressInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: "#8E8E93",
  },
  progressBar: {
    height: 4,
    backgroundColor: "#E5E5EA",
    borderRadius: 2,
  },
  progressFill: {
    height: 4,
    backgroundColor: "#007AFF",
    borderRadius: 2,
  },
})
