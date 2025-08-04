import SwiftUI

struct RecordingView: View {
    @EnvironmentObject var recordingManager: RecordingManager
    @Environment(\.dismiss) private var dismiss
    
    @State private var title = "Recording 2"
    @State private var isPaused = false
    @State private var showingStopAlert = false
    @State private var recordingTime: TimeInterval = 3
    
    var body: some View {
        ZStack {
            // Gradient Background - matching the screenshot exactly
            LinearGradient(
                colors: [
                    Color(red: 0.4, green: 0.7, blue: 1.0),
                    Color(red: 0.6, green: 0.5, blue: 0.9),
                    Color(red: 0.8, green: 0.4, blue: 0.7)
                ],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()
            
            VStack(spacing: 0) {
                // Header with title card
                VStack(spacing: 40) {
                    HStack {
                        Button(action: { dismiss() }) {
                            Image(systemName: "chevron.left")
                                .font(.system(size: 18, weight: .medium))
                                .foregroundColor(.black)
                        }
                        
                        Spacer()
                        
                        Text("AI Note Taker")
                            .font(.system(size: 17, weight: .semibold))
                            .foregroundColor(.black)
                        
                        Spacer()
                        
                        // Invisible spacer for balance
                        Color.clear
                            .frame(width: 18, height: 18)
                    }
                    .padding(.horizontal, 20)
                    .padding(.top, 10)
                    
                    // Title Card
                    Text(title)
                        .font(.system(size: 32, weight: .bold))
                        .foregroundColor(.black)
                        .padding(.horizontal, 24)
                        .padding(.vertical, 16)
                        .background(
                            RoundedRectangle(cornerRadius: 16)
                                .fill(Color.white.opacity(0.9))
                        )
                        .padding(.horizontal, 40)
                }
                
                Spacer()
                
                // Recording Button
                VStack(spacing: 60) {
                    Button(action: { showingStopAlert = true }) {
                        ZStack {
                            // Outer glow circles
                            Circle()
                                .fill(Color.red.opacity(0.2))
                                .frame(width: 200, height: 200)
                            
                            Circle()
                                .fill(Color.red.opacity(0.3))
                                .frame(width: 160, height: 160)
                            
                            // Main button
                            Circle()
                                .fill(Color.red)
                                .frame(width: 120, height: 120)
                        }
                    }
                    
                    // Waveform
                    RecordingWaveformView(isActive: !isPaused)
                        .frame(height: 60)
                        .padding(.horizontal, 40)
                    
                    // Timer
                    Text(formatTime(recordingTime))
                        .font(.system(size: 48, weight: .bold, design: .monospaced))
                        .foregroundColor(.white)
                }
                
                Spacer()
                
                // Control Buttons
                HStack(spacing: 60) {
                    Button(action: { isPaused.toggle() }) {
                        RoundedRectangle(cornerRadius: 16)
                            .fill(Color.white.opacity(0.3))
                            .frame(width: 80, height: 60)
                            .overlay(
                                Image(systemName: isPaused ? "play.fill" : "pause.fill")
                                    .font(.system(size: 24, weight: .bold))
                                    .foregroundColor(.black)
                            )
                    }
                    
                    Button(action: { showingStopAlert = true }) {
                        RoundedRectangle(cornerRadius: 16)
                            .fill(Color.white.opacity(0.3))
                            .frame(width: 80, height: 60)
                            .overlay(
                                RoundedRectangle(cornerRadius: 4)
                                    .fill(Color.red)
                                    .frame(width: 20, height: 20)
                            )
                    }
                }
                .padding(.bottom, 60)
            }
        }
        .onAppear {
            startRecording()
        }
        .alert("Stop Recording", isPresented: $showingStopAlert) {
            Button("Cancel", role: .cancel) { }
            Button("Stop", role: .destructive) {
                stopRecording()
            }
        } message: {
            Text("Are you sure you want to stop recording?")
        }
    }
    
    private func startRecording() {
        Task {
            let success = await recordingManager.startRecording()
            if !success {
                dismiss()
            }
        }
    }
    
    private func stopRecording() {
        recordingManager.currentRecording?.title = title
        recordingManager.stopRecording()
        dismiss()
    }
    
    private func formatTime(_ seconds: TimeInterval) -> String {
        let minutes = Int(seconds) / 60
        let secs = Int(seconds) % 60
        return String(format: "%02d:%02d", minutes, secs)
    }
}

struct RecordingWaveformView: View {
    let isActive: Bool
    @State private var waveformData: [Float] = Array(0..<40).map { _ in Float.random(in: 0.2...1.0) }
    @State private var animationTimer: Timer?
    
    var body: some View {
        HStack(alignment: .center, spacing: 3) {
            ForEach(0..<waveformData.count, id: \.self) { index in
                RoundedRectangle(cornerRadius: 2)
                    .fill(Color.white)
                    .frame(width: 4, height: CGFloat(waveformData[index]) * 50)
                    .opacity(isActive ? 1.0 : 0.6)
                    .animation(.easeInOut(duration: 0.1), value: waveformData[index])
            }
        }
        .onAppear {
            if isActive {
                startAnimation()
            }
        }
        .onChange(of: isActive) { active in
            if active {
                startAnimation()
            } else {
                stopAnimation()
            }
        }
        .onDisappear {
            stopAnimation()
        }
    }
    
    private func startAnimation() {
        animationTimer = Timer.scheduledTimer(withTimeInterval: 0.1, repeats: true) { _ in
            // Update random bars
            for i in 0..<5 {
                let randomIndex = Int.random(in: 0..<waveformData.count)
                waveformData[randomIndex] = Float.random(in: 0.2...1.0)
            }
        }
    }
    
    private func stopAnimation() {
        animationTimer?.invalidate()
        animationTimer = nil
    }
}

#Preview {
    RecordingView()
        .environmentObject(RecordingManager())
}
