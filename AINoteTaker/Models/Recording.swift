import Foundation
import SwiftUI

struct Recording: Codable, Identifiable, Equatable {
    let id: String
    var title: String
    var duration: TimeInterval
    let timestamp: Date
    var audioURL: URL?
    var transcript: String?
    var transcriptionStatus: TranscriptionStatus
    var waveformData: [Float]
    
    enum TranscriptionStatus: String, Codable, CaseIterable {
        case pending = "pending"
        case completed = "completed"
        case failed = "failed"
        
        var displayName: String {
            switch self {
            case .pending: return "Processing..."
            case .completed: return "Transcribed"
            case .failed: return "Failed"
            }
        }
        
        var color: Color {
            switch self {
            case .pending: return .orange
            case .completed: return .green
            case .failed: return .red
            }
        }
    }
    
    enum CodingKeys: String, CodingKey {
        case id, title, duration, timestamp, transcript
        case audioURL = "audio_url"
        case transcriptionStatus = "transcription_status"
        case waveformData = "waveform_data"
    }
}

// MARK: - Helpers
extension Recording {
    static let mockRecordings: [Recording] = [
        Recording(
            id: UUID().uuidString,
            title: "Team Meeting Notes",
            duration: 1847,
            timestamp: Date().addingTimeInterval(-2 * 3600),
            audioURL: URL(string: "recording1.m4a"),
            transcript: "Welcome everyone to today's team meeting...",
            transcriptionStatus: .completed,
            waveformData: generateMockWaveform()
        ),
        Recording(
            id: UUID().uuidString,
            title: "Interview with Sarah",
            duration: 2156,
            timestamp: Date().addingTimeInterval(-24 * 3600),
            audioURL: URL(string: "recording2.m4a"),
            transcript: "Thank you for taking the time...",
            transcriptionStatus: .completed,
            waveformData: generateMockWaveform()
        ),
        Recording(
            id: UUID().uuidString,
            title: "Lecture Notes - AI Ethics",
            duration: 3245,
            timestamp: Date().addingTimeInterval(-3 * 24 * 3600),
            audioURL: URL(string: "recording3.m4a"),
            transcript: "Today's lecture focuses on...",
            transcriptionStatus: .completed,
            waveformData: generateMockWaveform()
        ),
        Recording(
            id: UUID().uuidString,
            title: "Voice Memo - Ideas",
            duration: 456,
            timestamp: Date().addingTimeInterval(-5 * 24 * 3600),
            audioURL: URL(string: "recording4.m4a"),
            transcriptionStatus: .pending,
            waveformData: generateMockWaveform()
        )
    ]
    
    private static func generateMockWaveform() -> [Float] {
        Array(0..<50).map { _ in Float.random(in: 0.1...1.0) }
    }
}

// MARK: - Formatting
extension TimeInterval {
    var formattedDuration: String {
        let formatter = DateComponentsFormatter()
        formatter.allowedUnits = [.hour, .minute, .second]
        formatter.unitsStyle = .positional
        formatter.zeroFormattingBehavior = .pad
        return formatter.string(from: self) ?? "0:00"
    }
}

extension Date {
    var formattedTimestamp: String {
        let formatter = DateFormatter()
        formatter.dateStyle = .medium
        formatter.timeStyle = .short
        return formatter.string(from: self)
    }
}
