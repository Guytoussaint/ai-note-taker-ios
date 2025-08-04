import SwiftUI

struct ContentView: View {
    @StateObject private var authManager = AuthManager()
    @StateObject private var recordingManager = RecordingManager()
    
    var body: some View {
        Group {
            if authManager.isLoading {
                LoadingView()
            } else if authManager.currentUser == nil {
                AuthView()
                    .environmentObject(authManager)
            } else if !authManager.currentUser!.emailConfirmed {
                EmailConfirmationView()
                    .environmentObject(authManager)
            } else {
                MainTabView()
                    .environmentObject(authManager)
                    .environmentObject(recordingManager)
            }
        }
        .onAppear {
            authManager.checkAuthState()
        }
    }
}

struct LoadingView: View {
    var body: some View {
        VStack {
            ProgressView()
                .scaleEffect(1.5)
                .progressViewStyle(CircularProgressViewStyle(tint: .blue))
            
            Text("Loading...")
                .foregroundColor(.secondary)
                .padding(.top)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(.systemGroupedBackground))
    }
}

#Preview {
    ContentView()
}
