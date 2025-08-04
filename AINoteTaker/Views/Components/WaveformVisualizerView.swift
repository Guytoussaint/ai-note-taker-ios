import SwiftUI

struct WaveformVisualizerView: View {
    let isActive: Bool
    let width: CGFloat
    let height: CGFloat
    
    @State private var waveformData: [Float] = Array(0..<60).map { _ in Float.random(in: 0...1) }
    @State private var animationTimer: Timer?
    
    var body: some View {
        HStack(alignment: .center, spacing: 2) {
            ForEach(0..<waveformData.count, id: \.self) { index in
                RoundedRectangle(cornerRadius: 2)
                    .fill(Color.white)
                    .frame(width: 4, height: max(CGFloat(waveformData[index]) * height, 4))
                    .opacity(isActive ? 1.0 - (Double(index) / Double(waveformData.count)) * 0.7 : 0.3)
                    .animation(.easeInOut(duration: 0.1), value: waveformData[index])
            }
        }
        .frame(width: width, height: height)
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
            // Shift array left and add new random value
            waveformData.removeFirst()
            waveformData.append(Float.random(in: 0...1))
        }
    }
    
    private func stopAnimation() {
        animationTimer?.invalidate()
        animationTimer = nil
    }
}

struct WaveformThumbnailView: View {
    let data: [Float]
    
    var body: some View {
        HStack(alignment: .center, spacing: 1) {
            ForEach(0..<min(data.count, 16), id: \.self) { index in
                RoundedRectangle(cornerRadius: 0.5)
                    .fill(Color.blue)
                    .frame(width: 1.5, height: max(CGFloat(data[index]) * 20, 2))
            }
        }
    }
}

#Preview {
    VStack {
        WaveformVisualizerView(isActive: true, width: 300, height: 120)
            .background(Color.blue)
        
        WaveformThumbnailView(data: Array(0..<16).map { _ in Float.random(in: 0...1) })
            .padding()
    }
}
