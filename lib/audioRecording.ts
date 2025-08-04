import { Audio } from "expo-av"

export class AudioRecorder {
  private recording: Audio.Recording | null = null
  private isRecording = false

  async startRecording(): Promise<void> {
    try {
      // Request permissions
      const { status } = await Audio.requestPermissionsAsync()
      if (status !== "granted") {
        throw new Error("Audio recording permission denied")
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      })

      // Create and start recording
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY)

      this.recording = recording
      this.isRecording = true
    } catch (error) {
      console.error("Failed to start recording:", error)
      throw new Error("Microphone access denied or not available")
    }
  }

  async stopRecording(): Promise<string> {
    if (!this.recording) {
      throw new Error("No active recording")
    }

    try {
      await this.recording.stopAndUnloadAsync()
      const uri = this.recording.getURI()

      this.recording = null
      this.isRecording = false

      if (!uri) {
        throw new Error("Failed to get recording URI")
      }

      return uri
    } catch (error) {
      console.error("Failed to stop recording:", error)
      throw new Error("Failed to stop recording")
    }
  }

  async pauseRecording(): Promise<void> {
    if (this.recording && this.isRecording) {
      await this.recording.pauseAsync()
    }
  }

  async resumeRecording(): Promise<void> {
    if (this.recording && !this.isRecording) {
      await this.recording.startAsync()
    }
  }

  getIsRecording(): boolean {
    return this.isRecording
  }

  // Get audio level for waveform visualization (mock implementation)
  getAudioLevel(): number {
    return Math.random() * 100
  }
}
