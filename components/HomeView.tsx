import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import type { Recording, AuthUser } from "../types"
import { WaveformThumbnail } from "./WaveformThumbnail"

interface HomeViewProps {
  recordings: Recording[]
  onStartRecording: () => void
  onViewFileManager: () => void
  onViewRecording: (recording: Recording) => void
  onViewProfile: () => void
  loading?: boolean
  error?: string | null
  onRefresh?: () => void
  user: AuthUser | null
}

export function HomeView({
  recordings,
  onStartRecording,
  onViewFileManager,
  onViewRecording,
  onViewProfile,
  loading = false,
  error = null,
  onRefresh,
  user,
}: HomeViewProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 48) return "Yesterday"
    return `${Math.floor(diffInHours / 24)}d ago`
  }

  if (user && !user.emailConfirmed) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <View style={styles.warningIcon}>
            <Text style={styles.warningEmoji}>📧</Text>
          </View>
          <Text style={styles.warningTitle}>Email Confirmation Required</Text>
          <Text style={styles.warningText}>Please confirm your email to access recordings</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.avatar} onPress={onViewProfile}>
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0).toUpperCase() || user?.email.charAt(0).toUpperCase()}
              </Text>
            </TouchableOpacity>
            <View style={styles.headerText}>
              <Text style={styles.title}>AI Note Taker</Text>
              <Text style={styles.subtitle}>Welcome back, {user?.name || user?.email.split("@")[0]}</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            {onRefresh && (
              <TouchableOpacity style={styles.iconButton} onPress={onRefresh} disabled={loading}>
                <Text style={styles.iconText}>🔄</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.iconButton} onPress={onViewFileManager}>
              <Text style={styles.iconText}>📁</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Record Button */}
        <View style={styles.recordButtonContainer}>
          <TouchableOpacity style={styles.recordButton} onPress={onStartRecording}>
            <View style={styles.recordButtonInner}>
              <View style={styles.recordButtonDot} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Recent Recordings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Recordings</Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>Loading recordings...</Text>
            </View>
          ) : recordings.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateEmoji}>🎙️</Text>
              <Text style={styles.emptyStateTitle}>No recordings yet</Text>
              <Text style={styles.emptyStateText}>Tap the record button to get started</Text>
            </View>
          ) : (
            <View style={styles.recordingsList}>
              {recordings.slice(0, 3).map((recording) => (
                <TouchableOpacity
                  key={recording.id}
                  style={styles.recordingItem}
                  onPress={() => onViewRecording(recording)}
                >
                  <View style={styles.recordingThumbnail}>
                    <WaveformThumbnail data={recording.waveformData} width={32} height={24} />
                  </View>
                  <View style={styles.recordingInfo}>
                    <Text style={styles.recordingTitle}>{recording.title}</Text>
                    <View style={styles.recordingMeta}>
                      <Text style={styles.recordingMetaText}>{formatDuration(recording.duration)}</Text>
                      <Text style={styles.recordingMetaText}> • </Text>
                      <Text style={styles.recordingMetaText}>{formatTimestamp(recording.timestamp)}</Text>
                    </View>
                  </View>
                  <View style={styles.recordingStatus}>
                    {recording.transcriptionStatus === "completed" && (
                      <View style={[styles.statusDot, { backgroundColor: "#34C759" }]} />
                    )}
                    {recording.transcriptionStatus === "pending" && (
                      <View style={[styles.statusDot, { backgroundColor: "#FF9500" }]} />
                    )}
                    <Text style={styles.chevron}>›</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* View All Button */}
        <TouchableOpacity style={styles.viewAllButton} onPress={onViewFileManager}>
          <Text style={styles.viewAllText}>View All Recordings</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
  },
  subtitle: {
    fontSize: 14,
    color: "#8E8E93",
  },
  headerRight: {
    flexDirection: "row",
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  iconText: {
    fontSize: 18,
  },
  errorContainer: {
    backgroundColor: "#FFEBEE",
    borderColor: "#FFCDD2",
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: "#C62828",
    fontSize: 14,
  },
  recordButtonContainer: {
    alignItems: "center",
    marginVertical: 32,
  },
  recordButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  recordButtonInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  recordButtonDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#007AFF",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
    marginBottom: 16,
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 32,
  },
  loadingText: {
    color: "#8E8E93",
    marginTop: 8,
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
  },
  recordingsList: {
    gap: 12,
  },
  recordingItem: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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
  chevron: {
    fontSize: 18,
    color: "#8E8E93",
  },
  viewAllButton: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  viewAllText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  warningIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFF3CD",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  warningEmoji: {
    fontSize: 32,
  },
  warningTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  warningText: {
    fontSize: 16,
    color: "#8E8E93",
    textAlign: "center",
  },
})
