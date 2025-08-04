import SwiftUI

struct RecordingsListView: View {
    @EnvironmentObject private var recordingManager: RecordingManager
    @State private var searchText = ""
    @State private var recordingToDelete: Recording?
    
    private var filteredRecordings: [Recording] {
        if searchText.isEmpty {
            return recordingManager.recordings
        } else {
            return recordingManager.recordings.filter { recording in
                recording.title.localizedCaseInsensitiveContains(searchText) ||
                (recording.transcript?.localizedCaseInsensitiveContains(searchText) ?? false)
            }
        }
    }

    var body: some View {
        NavigationStack {
            List {
                ForEach(filteredRecordings) { recording in
                    RecordingRow(recording: recording)
                        .swipeActions {
                            Button(role: .destructive) {
                                recordingToDelete = recording
                            } label: {
                                Label("Delete", systemImage: "trash")
                            }
                        }
                }
            }
            .navigationTitle("Recordings")
            .searchable(text: $searchText)
            .alert("Delete Recording",
                   isPresented: Binding<Bool>(
                    get: { recordingToDelete != nil },
                    set: { if !$0 { recordingToDelete = nil } }
                   )) {
                Button("Delete", role: .destructive) {
                    if let recording = recordingToDelete {
                        recordingManager.deleteRecording(recording)
                    }
                }
                Button("Cancel", role: .cancel) {}
            } message: {
                Text("Are you sure you want to delete this recording?")
            }
        }
    }
}

struct RecordingRow: View {
    let recording: Recording
    
    var body: some View {
        HStack {
            WaveformVisualizerView(isActive: false, width: 60, height: 30) // Fixed to use correct view name
            
            VStack(alignment: .leading) {
                Text(recording.title)
                    .font(.headline)
                Text(recording.duration.formattedDuration)
                    .font(.subheadline)
                    .foregroundColor(.secondary)
                Text(recording.transcriptionStatus.displayName)
                    .font(.caption)
                    .foregroundColor(recording.transcriptionStatus.color)
            }
        }
    }
}

struct RecordingsListView_Previews: PreviewProvider {
    static var previews: some View {
        RecordingsListView()
            .environmentObject(RecordingManager())
    }
}
