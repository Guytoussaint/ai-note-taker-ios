"use client"

import { useState } from "react"
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import type { Recording } from "../types"
import { WaveformThumbnail } from "./WaveformThumbnail"

interface FileManagerViewProps {
  recordings: Recording[]
  onBack: () => void
  onViewRecording: (recording: Recording) => void
  onDeleteRecording: (id: string) => void
}

export function FileManagerView({ recordings, onBack, onViewRecording, onDeleteRecording }: FileManagerViewProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"date" | "duration" | "title">("date")

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const filteredAndSortedRecordings = recordings
    .filter((recording) => recording.title.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      switch (sortBy) {
        case "date":
          return b.timestamp.getTime() - a.timestamp.getTime()
        case "duration":
          return b.duration - a.duration
        case "title":
          return a.title.localeCompare(b.title)
        default:
          return 0
      }
    })

  const handleDelete = (recording: Recording) => {
    Alert.alert("Delete Recording", `Are you sure you want to delete "${recording.title}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => onDeleteRecording(recording.id) },
    ])
  }

  const SortButton = ({ type, label }: { type: "date" | "duration" | "title"; label: string }) => (
    <TouchableOpacity
      style={[styles.sortButton, sortBy === type && styles.sortButtonActive]}
      onPress={() => setSortBy(type)}
    >
      <Text style={[styles.sortButtonText, sortBy === type && styles.sortButtonTextActive]}>{label}</Text>
    </TouchableOpacity>
  )

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Recordings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search recordings..."
              placeholderTextColor="#8E8E93"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Sort Options */}
        <View style={styles.sortContainer}>
          <SortButton type="date" label="Date" />
          <SortButton type="duration" label="Duration" />
          <SortButton type="title" label="Title" />
        </View>

        {/* Recordings List */}
        <View style={styles.recordingsList}>
          {filteredAndSortedRecordings.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>🎙️</Text>
              <Text style={styles.emptyStateTitle}>No recordings found</Text>
              <Text style={styles.emptyStateText}>Try adjusting your search or create a new recording</Text>
            </View>
          ) : (
            filteredAndSortedRecordings.map((recording) => (
              <View key={recording.id} style={styles.recordingItem}>
                <TouchableOpacity style={styles.recordingContent} onPress={() => onViewRecording(recording)}>
                  <View style={styles.recordingThumbnail}>
                    <WaveformThumbnail data={recording.waveformData} width={32} height={24} />
                  </View>
                  <View style={styles.recordingInfo}>
                    <Text style={styles.recordingTitle}>{recording.title}</Text>
                    <View style={styles.recordingMeta}>
                      <Text style={styles.recordingMetaText}>{formatDuration(recording.duration)}</Text>
                      <Text style={styles.recordingMetaText}> • </Text>
                      <Text style={styles.recordingMetaText}>{formatDate(recording.timestamp)}</Text>
                    </View>
                    <View style={styles.recordingStatus}>
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor:
                              recording.transcriptionStatus === "completed"
                                ? "#34C759"
                                : recording.transcriptionStatus === "pending"
                                  ? "#FF9500"
                                  : "#FF3B30",
                          },
                        ]}
                      />
                      <Text style={styles.statusText}>
                        {recording.transcriptionStatus === "completed"
                          ? "Transcribed"
                          : recording.transcriptionStatus === "pending"
                            ? "Processing..."
                            : "Failed"}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.recordingActions}>
                    <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(recording)}>
                      <Text style={styles.deleteButtonText}>🗑️</Text>
                    </TouchableOpacity>
                    <Text style={styles.chevron}>›</Text>
                  </View>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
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
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  searchContainer: {
    padding: 16,
  },
  searchBar: {
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#000",
  },
  sortContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#007AFF",
  },
  sortButtonActive: {
    backgroundColor: "#007AFF",
  },
  sortButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#007AFF",
  },
  sortButtonTextActive: {
    color: "white",
  },
  recordingsList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  recordingItem: {
    backgroundColor: "white",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  recordingContent: {
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  recordingThumbnail: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#F2F2F7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  recordingInfo: {
    flex: 1,
  },
  recordingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  recordingMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  recordingMetaText: {
    fontSize: 14,
    color: "#8E8E93",
  },
  recordingStatus: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 12,
    color: "#8E8E93",
  },
  recordingActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  deleteButton: {
    padding: 8,
    marginRight: 8,
  },
  deleteButtonText: {
    fontSize: 16,
  },
  chevron: {
    fontSize: 18,
    color: "#8E8E93",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
  },
  emptyStateEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#8E8E93",
    textAlign: "center",
  },
})
