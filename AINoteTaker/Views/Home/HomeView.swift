import SwiftUI

struct HomeView: View {
    @EnvironmentObject var authManager: AuthManager
    @EnvironmentObject var recordingManager: RecordingManager
    @State private var searchText = ""
    @State private var showingRecordingView = false
    
    var body: some View {
        NavigationView {
            VStack(spacing: 0) {
                // Custom Navigation Bar
                VStack(spacing: 0) {
                    // Status Bar Space
                    Rectangle()
                        .fill(Color.clear)
                        .frame(height: 0)
                    
                    // Title
                    HStack {
                        Text("AI Note Taker")
                            .font(.system(size: 34, weight: .bold))
                            .foregroundColor(.black)
                        Spacer()
                    }
                    .padding(.horizontal, 20)
                    .padding(.top, 10)
                    .padding(.bottom, 20)
                }
                
                ScrollView {
                    VStack(spacing: 32) {
                        // Search Bar
                        HStack {
                            Image(systemName: "magnifyingglass")
                                .foregroundColor(.gray)
                                .font(.system(size: 18))
                            
                            Text("Search")
                                .foregroundColor(.gray)
                                .font(.system(size: 17))
                            
                            Spacer()
                        }
                        .padding(.horizontal, 16)
                        .padding(.vertical, 12)
                        .background(Color(.systemGray6))
                        .cornerRadius(10)
                        .padding(.horizontal, 20)
                        
                        // Start Recording Button
                        Button(action: {
                            showingRecordingView = true
                        }) {
                            ZStack {
                                Circle()
                                    .fill(
                                        LinearGradient(
                                            colors: [
                                                Color(red: 0.2, green: 0.6, blue: 1.0),
                                                Color(red: 0.0, green: 0.4, blue: 0.9)
                                            ],
                                            startPoint: .topLeading,
                                            endPoint: .bottomTrailing
                                        )
                                    )
                                    .frame(width: 200, height: 200)
                                    .shadow(color: Color.blue.opacity(0.3), radius: 20, x: 0, y: 10)
                                
                                VStack(spacing: 8) {
                                    Text("Start")
                                        .font(.system(size: 28, weight: .semibold))
                                        .foregroundColor(.white)
                                    Text("Recording")
                                        .font(.system(size: 28, weight: .semibold))
                                        .foregroundColor(.white)
                                }
                            }
                        }
                        .padding(.vertical, 20)
                        
                        // Recent Recordings Section
                        VStack(alignment: .leading, spacing: 20) {
                            HStack {
                                Text("Recent Recordings")
                                    .font(.system(size: 22, weight: .bold))
                                    .foregroundColor(.black)
                                Spacer()
                            }
                            .padding(.horizontal, 20)
                            
                            VStack(spacing: 0) {
                                // Recording Items
                                RecordingHomeItem(
                                    title: "Meeting with Team",
                                    time: "3:41 AM",
                                    waveformData: generateWaveformData()
                                )
                                
                                Divider()
                                    .padding(.leading, 80)
                                
                                RecordingHomeItem(
                                    title: "Project Discussion",
                                    time: "8:22 AM",
                                    waveformData: generateWaveformData()
                                )
                                
                                Divider()
                                    .padding(.leading, 80)
                                
                                RecordingHomeItem(
                                    title: "Interview with Sarah",
                                    time: "Yesterday 5:67 PM",
                                    waveformData: generateWaveformData()
                                )
                            }
                        }
                        
                        Spacer(minLength: 100)
                    }
                }
            }
            .background(Color(.systemBackground))
            .navigationBarHidden(true)
        }
        .navigationViewStyle(StackNavigationViewStyle())
        .sheet(isPresented: $showingRecordingView) {
            RecordingView()
                .environmentObject(recordingManager)
        }
    }
    
    private func generateWaveformData() -> [Float] {
        return Array(0..<20).map { _ in Float.random(in: 0.3...1.0) }
    }
}

struct RecordingHomeItem: View {
    let title: String
    let time: String
    let waveformData: [Float]
    
    var body: some View {
        HStack(spacing: 16) {
            // Waveform
            WaveformHomeView(data: waveformData)
                .frame(width: 48, height: 32)
            
            VStack(alignment: .leading, spacing: 4) {
                Text(title)
                    .font(.system(size: 17, weight: .medium))
                    .foregroundColor(.black)
                
                Text(time)
                    .font(.system(size: 15))
                    .foregroundColor(.gray)
            }
            
            Spacer()
            
            Image(systemName: "chevron.right")
                .font(.system(size: 14, weight: .medium))
                .foregroundColor(.gray)
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 16)
        .contentShape(Rectangle())
        .onTapGesture {
            // Navigate to transcript
        }
    }
}

struct WaveformHomeView: View {
    let data: [Float]
    
    var body: some View {
        HStack(alignment: .center, spacing: 2) {
            ForEach(0..<min(data.count, 16), id: \.self) { index in
                RoundedRectangle(cornerRadius: 1)
                    .fill(Color.blue)
                    .frame(width: 2, height: CGFloat(data[index]) * 28)
            }
        }
    }
}

#Preview {
    HomeView()
        .environmentObject(AuthManager())
        .environmentObject(RecordingManager())
}
