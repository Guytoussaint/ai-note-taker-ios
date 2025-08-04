import SwiftUI  // <-- Add this import at the top

struct WaveformView: View {
    let data: [Float]
    
    var body: some View {
        HStack(spacing: 2) {
            ForEach(0..<min(data.count, 30), id: \.self) { index in
                Capsule()
                    .fill(Color.blue)  // <-- Added color modifier
                    .frame(width: 2, height: max(CGFloat(data[index]) * 30, 1))  // <-- Added minimum height
            }
        }
        .frame(height: 30)  // <-- Added fixed container height
    }
}

// Preview Provider
struct WaveformView_Previews: PreviewProvider {
    static var previews: some View {
        WaveformView(data: Array(stride(from: 0.1, through: 1.0, by: 0.1)))
            .padding()
    }
}
