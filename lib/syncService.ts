import { db } from "./database"
import { supabase } from "./supabase"
import type { Recording } from "@/types"

interface PendingSync {
  id: string
  action: "create" | "update" | "delete"
  data?: Recording
  timestamp: number
}

export class SyncService {
  private pendingSyncs: PendingSync[] = []
  private isOnline = true
  private syncInProgress = false

  constructor() {
    // Monitor online/offline status
    if (typeof window !== "undefined") {
      window.addEventListener("online", this.handleOnline.bind(this))
      window.addEventListener("offline", this.handleOffline.bind(this))
      this.isOnline = navigator.onLine
    }

    // Load pending syncs from localStorage
    this.loadPendingSyncs()
  }

  // Handle online event
  private handleOnline() {
    this.isOnline = true
    this.syncPendingChanges()
  }

  // Handle offline event
  private handleOffline() {
    this.isOnline = false
  }

  // Get current user with retry logic
  private async getCurrentUserWithRetry(maxRetries = 3): Promise<string | null> {
    for (let i = 0; i < maxRetries; i++) {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (user?.email_confirmed_at) {
          return user.id
        }

        // If user exists but email not confirmed, return null
        if (user && !user.email_confirmed_at) {
          return null
        }

        // If no user, wait a bit and retry
        if (i < maxRetries - 1) {
          await new Promise((resolve) => setTimeout(resolve, 200))
        }
      } catch (error) {
        console.error(`Auth check attempt ${i + 1} failed:`, error)
        if (i < maxRetries - 1) {
          await new Promise((resolve) => setTimeout(resolve, 200))
        }
      }
    }
    return null
  }

  // Add a sync operation to the queue
  private addPendingSync(sync: PendingSync) {
    this.pendingSyncs.push(sync)
    this.savePendingSyncs()
  }

  // Save pending syncs to localStorage (user-specific)
  private async savePendingSyncs() {
    if (typeof window !== "undefined") {
      const userId = await this.getCurrentUserWithRetry(1) // Single attempt for saving
      if (userId) {
        localStorage.setItem(`pendingSyncs_${userId}`, JSON.stringify(this.pendingSyncs))
      }
    }
  }

  // Load pending syncs from localStorage (user-specific)
  private async loadPendingSyncs() {
    if (typeof window !== "undefined") {
      const userId = await this.getCurrentUserWithRetry(1) // Single attempt for loading
      if (userId) {
        const saved = localStorage.getItem(`pendingSyncs_${userId}`)
        if (saved) {
          this.pendingSyncs = JSON.parse(saved)
        }
      }
    }
  }

  // Create recording with sync
  async createRecording(recording: Omit<Recording, "id">): Promise<Recording> {
    const userId = await this.getCurrentUserWithRetry()
    if (!userId) {
      throw new Error("User not authenticated or email not confirmed")
    }

    const tempId = `temp_${Date.now()}`
    const recordingWithId = { ...recording, id: tempId }

    if (this.isOnline) {
      try {
        const savedRecording = await db.createRecording(recording)
        return savedRecording
      } catch (error) {
        console.error("Failed to create recording online:", error)
        // If online sync fails, queue for later
        this.addPendingSync({
          id: tempId,
          action: "create",
          data: recordingWithId,
          timestamp: Date.now(),
        })
        return recordingWithId
      }
    } else {
      // Offline: queue for sync
      this.addPendingSync({
        id: tempId,
        action: "create",
        data: recordingWithId,
        timestamp: Date.now(),
      })
      return recordingWithId
    }
  }

  // Update recording with sync
  async updateRecording(id: string, updates: Partial<Recording>): Promise<Recording> {
    const userId = await this.getCurrentUserWithRetry()
    if (!userId) {
      throw new Error("User not authenticated or email not confirmed")
    }

    if (this.isOnline) {
      try {
        return await db.updateRecording(id, updates)
      } catch (error) {
        // Queue for later sync
        this.addPendingSync({
          id,
          action: "update",
          data: updates as Recording,
          timestamp: Date.now(),
        })
        throw error
      }
    } else {
      // Offline: queue for sync
      this.addPendingSync({
        id,
        action: "update",
        data: updates as Recording,
        timestamp: Date.now(),
      })
      throw new Error("Offline: Changes will sync when online")
    }
  }

  // Delete recording with sync
  async deleteRecording(id: string): Promise<void> {
    const userId = await this.getCurrentUserWithRetry()
    if (!userId) {
      throw new Error("User not authenticated or email not confirmed")
    }

    if (this.isOnline) {
      try {
        await db.deleteRecording(id)
      } catch (error) {
        // Queue for later sync
        this.addPendingSync({
          id,
          action: "delete",
          timestamp: Date.now(),
        })
        throw error
      }
    } else {
      // Offline: queue for sync
      this.addPendingSync({
        id,
        action: "delete",
        timestamp: Date.now(),
      })
    }
  }

  // Get recordings with offline support
  async getRecordings(): Promise<Recording[]> {
    // Check if user is authenticated and confirmed
    const userId = await this.getCurrentUserWithRetry()
    if (!userId) {
      throw new Error("User not authenticated or email not confirmed")
    }

    if (this.isOnline) {
      try {
        const recordings = await db.getRecordings()
        // Cache recordings locally for offline access
        await this.cacheRecordings(recordings)
        return recordings
      } catch (error) {
        console.error("Failed to fetch from server, using local cache:", error)
        return await this.getLocalRecordings()
      }
    } else {
      return await this.getLocalRecordings()
    }
  }

  // Get local recordings from cache (user-specific)
  private async getLocalRecordings(): Promise<Recording[]> {
    if (typeof window !== "undefined") {
      const userId = await this.getCurrentUserWithRetry(1)
      if (userId) {
        const cached = localStorage.getItem(`cachedRecordings_${userId}`)
        return cached ? JSON.parse(cached) : []
      }
    }
    return []
  }

  // Cache recordings locally (user-specific)
  private async cacheRecordings(recordings: Recording[]) {
    if (typeof window !== "undefined") {
      const userId = await this.getCurrentUserWithRetry(1)
      if (userId) {
        localStorage.setItem(`cachedRecordings_${userId}`, JSON.stringify(recordings))
      }
    }
  }

  // Sync pending changes
  async syncPendingChanges() {
    if (!this.isOnline || this.syncInProgress || this.pendingSyncs.length === 0) {
      return
    }

    // Check if user is authenticated
    const userId = await this.getCurrentUserWithRetry()
    if (!userId) {
      console.error("Cannot sync: User not authenticated or email not confirmed")
      return
    }

    this.syncInProgress = true

    try {
      const syncsToProcess = [...this.pendingSyncs]
      this.pendingSyncs = []

      for (const sync of syncsToProcess) {
        try {
          switch (sync.action) {
            case "create":
              if (sync.data) {
                await db.createRecording(sync.data)
              }
              break
            case "update":
              if (sync.data) {
                await db.updateRecording(sync.id, sync.data)
              }
              break
            case "delete":
              await db.deleteRecording(sync.id)
              break
          }
        } catch (error) {
          // If sync fails, add back to queue
          this.pendingSyncs.push(sync)
          console.error(`Failed to sync ${sync.action} for ${sync.id}:`, error)
        }
      }

      await this.savePendingSyncs()
    } finally {
      this.syncInProgress = false
    }
  }

  // Clear user-specific cache (call on logout)
  async clearUserCache() {
    if (typeof window !== "undefined") {
      const userId = await this.getCurrentUserWithRetry(1)
      if (userId) {
        localStorage.removeItem(`cachedRecordings_${userId}`)
        localStorage.removeItem(`pendingSyncs_${userId}`)
      }
    }
    this.pendingSyncs = []
  }

  // Get sync status
  getSyncStatus() {
    return {
      isOnline: this.isOnline,
      pendingSyncs: this.pendingSyncs.length,
      syncInProgress: this.syncInProgress,
    }
  }
}

export const syncService = new SyncService()
