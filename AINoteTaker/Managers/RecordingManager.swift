import Foundation
import AVFoundation
import Combine

@MainActor
final class RecordingManager: NSObject, ObservableObject {
    // MARK: - Published Properties
    @Published var recordings: [Recording] = []
    @Published var isRecording = false
    @Published var recordingTime: TimeInterval = 0
    @Published var currentRecording: Recording?
    @Published var isLoading = false
    @Published var errorMessage: String?
    
    // MARK: - Private Properties
    private var audioRecorder: AVAudioRecorder?
    private var recordingTimer: Timer?
    private let recordingSession = AVAudioSession.sharedInstance()
    private var transcriptionTask: Task<Void, Never>?
    
    // MARK: - Lifecycle
    override init() {
        super.init()
        setupAudioSession()
        loadInitialRecordings()
    }
    
    deinit {
        transcriptionTask?.cancel()
        Task { @MainActor in
            stopTimer()
        }
    }
    
    // MARK: - Audio Setup
    private func setupAudioSession() {
        do {
            try recordingSession.setCategory(.playAndRecord, mode: .default)
            try recordingSession.setActive(true)
        } catch {
            handleError(error, message: "Audio setup failed")
        }
    }
    
    // MARK: - Data Loading
    private func loadInitialRecordings() {
        Task {
            await MainActor.run {
                isLoading = true
            }
            
            // Simulate network/database loading
            try? await Task.sleep(nanoseconds: 500_000_000)
            
            await MainActor.run {
                recordings = Recording.mockRecordings
                isLoading = false
            }
        }
    }
    
    // MARK: - Recording Control
    func startRecording() async -> Bool {
        guard await verifyMicrophoneAccess() else { return false }
        
        let audioFilename = getNewRecordingURL()
        let settings = getAudioSettings()
        
        do {
            try await beginRecording(at: audioFilename, settings: settings)
            return true
        } catch {
            handleError(error, message: "Recording failed")
            return false
        }
    }
    
    func stopRecording() {
        audioRecorder?.stop()
        audioRecorder = nil
        
        Task { @MainActor in
            isRecording = false
            stopTimer()
            saveCurrentRecording()
            currentRecording = nil
            recordingTime = 0
        }
    }
    
    // MARK: - Recording Management
    func deleteRecording(_ recording: Recording) {
        Task { @MainActor in
            recordings.removeAll { $0.id == recording.id }
            
            // Delete associated audio file
            if let audioURL = recording.audioURL {
                try? FileManager.default.removeItem(at: audioURL)
            }
        }
    }
    
    // MARK: - Private Helpers
    private func verifyMicrophoneAccess() async -> Bool {
        let hasPermission = await requestMicrophonePermission()
        
        if !hasPermission {
            await MainActor.run {
                errorMessage = "Microphone access required. Please enable in Settings."
            }
        }
        return hasPermission
    }
    
    private func getNewRecordingURL() -> URL {
        getDocumentsDirectory()
            .appendingPathComponent("recording_\(Date().timeIntervalSince1970).m4a")
    }
    
    private func getAudioSettings() -> [String: Any] {
        [
            AVFormatIDKey: kAudioFormatMPEG4AAC,
            AVSampleRateKey: 12000,
            AVNumberOfChannelsKey: 1,
            AVEncoderAudioQualityKey: AVAudioQuality.high.rawValue
        ]
    }
    
    private func beginRecording(at url: URL, settings: [String: Any]) async throws {
        let recorder = try AVAudioRecorder(url: url, settings: settings)
        audioRecorder = recorder
        recorder.delegate = self
        
        await MainActor.run {
            currentRecording = Recording(
                id: UUID().uuidString,
                title: "Recording \(recordings.count + 1)",
                duration: 0,
                timestamp: Date(),
                audioURL: url,
                transcriptionStatus: .pending,
                waveformData: []
            )
            isRecording = true
            recordingTime = 0
            startTimer()
        }
        
        recorder.record()
    }
    
    private func saveCurrentRecording() {
        guard let recording = currentRecording else { return }
        
        let updatedRecording = Recording(
            id: recording.id,
            title: recording.title,
            duration: recordingTime,
            timestamp: recording.timestamp,
            audioURL: recording.audioURL,
            transcriptionStatus: recording.transcriptionStatus,
            waveformData: generateWaveformData()
        )
        
        recordings.insert(updatedRecording, at: 0)
        startTranscription(for: updatedRecording)
    }
    
    private func startTranscription(for recording: Recording) {
        transcriptionTask?.cancel()
        
        transcriptionTask = Task {
            await simulateTranscription(for: recording)
        }
    }
    
    private func simulateTranscription(for recording: Recording) async {
        // Simulate processing delay
        try? await Task.sleep(nanoseconds: 3_000_000_000)
        
        guard !Task.isCancelled else { return }
        
        let mockTranscripts = [
            "This is a sample transcription...",
            "Welcome to today's meeting...",
            "Thank you for the interview..."
        ]
        
        var updatedRecording = recording
        updatedRecording.transcript = mockTranscripts.randomElement()
        updatedRecording.transcriptionStatus = .completed
        
        await MainActor.run {
            if let index = recordings.firstIndex(where: { $0.id == recording.id }) {
                recordings[index] = updatedRecording
            }
        }
    }
    
    private func generateWaveformData() -> [Float] {
        (0..<50).map { _ in Float.random(in: 0.1...1.0) } // More realistic waveform
    }
    
    private func getDocumentsDirectory() -> URL {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
    }
    
    private func handleError(_ error: Error, message: String) {
        Task { @MainActor in
            errorMessage = "\(message): \(error.localizedDescription)"
        }
    }
    
    // MARK: - Permission Handling
    func requestMicrophonePermission() async -> Bool {
        if #available(iOS 17.0, *) {
            return await AVAudioApplication.requestRecordPermission()
        } else {
            return await withCheckedContinuation { continuation in
                recordingSession.requestRecordPermission { granted in
                    continuation.resume(returning: granted)
                }
            }
        }
    }
    
    // MARK: - Timer Handling
    private func startTimer() {
        stopTimer()
        recordingTimer = Timer.scheduledTimer(
            withTimeInterval: 1.0,
            repeats: true
        ) { [weak self] _ in
            Task { @MainActor in
                self?.recordingTime += 1
            }
        }
    }
    
    private func stopTimer() {
        recordingTimer?.invalidate()
        recordingTimer = nil
    }
}

// MARK: - AVAudioRecorderDelegate
extension RecordingManager: @preconcurrency AVAudioRecorderDelegate {
    nonisolated func audioRecorderDidFinishRecording(_ recorder: AVAudioRecorder, successfully flag: Bool) {
        Task { @MainActor in
            if !flag {
                self.errorMessage = "Recording failed - audio file may be corrupted"
            }
        }
    }
}
