import SwiftUI

struct TranscriptView: View {
    @EnvironmentObject var recordingManager: RecordingManager
    let recording: Recording
    
    @State private var isPlaying = false
    @State private var playbackTime: TimeInterval = 12
    @State private var totalTime: TimeInterval = 35
    @State private var selectedText = "For example, the launch event"
    @State private var showingExportSheet = false
    
    var body: some View {
        VStack(spacing: 0) {
            // Navigation Header
            HStack {
                Button(action: {}) {
                    HStack(spacing: 4) {
                        Image(systemName: "chevron.left")
                            .font(.system(size: 16, weight: .medium))
                        Text("AK")
                            .font(.system(size: 17, weight: .medium))
                    }
                    .foregroundColor(.black)
                }
                
                Spacer()
                
                Text("Transcript")
                    .font(.system(size: 17, weight: .semibold))
                    .foregroundColor(.black)
                
                Spacer()
                
                Button(action: { showingExportSheet = true }) {
                    Image(systemName: "square.and.arrow.up")
                        .font(.system(size: 18, weight: .medium))
                        .foregroundColor(.black)
                }
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 12)
            .background(Color(.systemBackground))
            
            // Transcript Content
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    TranscriptLine(time: "0:00", text: "Alright, let's get started with today's meeting,")
                    TranscriptLine(time: "0:05", text: "First, I wanted to review the notes from our last discussion.")
                    TranscriptLine(time: "0:12", text: "I've highlighted a few things here that we should focus on,")
                    
                    // Selected text with highlight
                    HStack(alignment: .top, spacing: 16) {
                        Text("0:19")
                            .font(.system(size: 15, weight: .medium, design: .monospaced))
                            .foregroundColor(.gray)
                            .frame(width: 40, alignment: .leading)
                        
                        ZStack {
                            Text("For example, the launch event")
                                .font(.system(size: 17))
                                .foregroundColor(.black)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 4)
                                .background(
                                    RoundedRectangle(cornerRadius: 6)
                                        .fill(Color.blue.opacity(0.3))
                                )
                            
                            // Selection handles
                            HStack {
                                Circle()
                                    .fill(Color.blue)
                                    .frame(width: 8, height: 8)
                                Spacer()
                                Circle()
                                    .fill(Color.blue)
                                    .frame(width: 8, height: 8)
                            }
                            .offset(y: -2)
                        }
                        
                        Spacer()
                    }
                    .padding(.horizontal, 20)
                    
                    TranscriptLine(time: "0:24", text: "How are we progressing on that?")
                    TranscriptLine(time: "0:20", text: "I think we're making good headway in that area.")
                    TranscriptLine(time: "0:34", text: "That's great to hear. I also wanted to discuss")
                    
                    Spacer(minLength: 100)
                }
                .padding(.top, 20)
            }
            
            // Audio Controls
            VStack(spacing: 12) {
                // Progress Bar
                VStack(spacing: 8) {
                    HStack {
                        Text(formatTime(playbackTime))
                            .font(.system(size: 13, weight: .medium, design: .monospaced))
                            .foregroundColor(.black)
                        
                        Spacer()
                        
                        Text(formatTime(totalTime))
                            .font(.system(size: 13, weight: .medium, design: .monospaced))
                            .foregroundColor(.black)
                    }
                    .padding(.horizontal, 20)
                    
                    // Progress Bar
                    GeometryReader { geometry in
                        ZStack(alignment: .leading) {
                            Rectangle()
                                .fill(Color.gray.opacity(0.3))
                                .frame(height: 4)
                                .cornerRadius(2)
                            
                            Rectangle()
                                .fill(Color.black)
                                .frame(width: geometry.size.width * CGFloat(playbackTime / totalTime), height: 4)
                                .cornerRadius(2)
                        }
                    }
                    .frame(height: 4)
                    .padding(.horizontal, 20)
                }
                
                // Control Buttons
                HStack(spacing: 60) {
                    Button(action: {}) {
                        Image(systemName: "backward.fill")
                            .font(.system(size: 28, weight: .bold))
                            .foregroundColor(.black)
                    }
                    
                    Button(action: { isPlaying.toggle() }) {
                        Image(systemName: isPlaying ? "pause.fill" : "play.fill")
                            .font(.system(size: 32, weight: .bold))
                            .foregroundColor(.black)
                    }
                    
                    Button(action: {}) {
                        Image(systemName: "forward.fill")
                            .font(.system(size: 28, weight: .bold))
                            .foregroundColor(.black)
                    }
                }
                .padding(.bottom, 20)
            }
            .background(Color(.systemBackground))
        }
        .background(Color(.systemBackground))
        .navigationBarHidden(true)
        .sheet(isPresented: $showingExportSheet) {
            ExportView()
        }
    }
    
    private func formatTime(_ seconds: TimeInterval) -> String {
        let minutes = Int(seconds) / 60
        let secs = Int(seconds) % 60
        return String(format: "%d:%02d", minutes, secs)
    }
}

struct TranscriptLine: View {
    let time: String
    let text: String
    
    var body: some View {
        HStack(alignment: .top, spacing: 16) {
            Text(time)
                .font(.system(size: 15, weight: .medium, design: .monospaced))
                .foregroundColor(.gray)
                .frame(width: 40, alignment: .leading)
            
            Text(text)
                .font(.system(size: 17))
                .foregroundColor(.black)
                .fixedSize(horizontal: false, vertical: true)
            
            Spacer()
        }
        .padding(.horizontal, 20)
    }
}

#Preview {
    TranscriptView(recording: Recording.mockRecordings[0])
        .environmentObject(RecordingManager())
}
