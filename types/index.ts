export interface Recording {
  id: string
  title: string
  duration: number
  timestamp: Date
  audioUrl?: string
  transcript?: string
  transcriptionStatus: "pending" | "completed" | "failed"
  waveformData: number[]
}

export interface AppState {
  recordings: Recording[]
  currentRecording: Recording | null
  isRecording: boolean
  recordingTime: number
}

export interface AuthUser {
  id: string
  email: string
  name?: string
  avatar?: string
  createdAt: Date
  emailConfirmed: boolean
}
