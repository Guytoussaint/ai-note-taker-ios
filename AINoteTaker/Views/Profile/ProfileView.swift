import SwiftUI

struct ProfileView: View {
    @EnvironmentObject var authManager: AuthManager
    @State private var isEditing = false
    @State private var editedName = ""
    @State private var isLoading = false
    @State private var showingAlert = false
    @State private var alertMessage = ""
    @State private var showingSignOutAlert = false
    
    var body: some View {
        NavigationView {
            VStack(spacing: 24) {
                // Profile Picture Section
                VStack(spacing: 16) {
                    Circle()
                        .fill(
                            LinearGradient(
                                colors: [Color.blue, Color.blue.opacity(0.8)],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .frame(width: 96, height: 96)
                        .overlay(
                            Text(authManager.currentUser?.name?.prefix(1).uppercased() ?? "U")
                                .font(.system(size: 36, weight: .bold))
                                .foregroundColor(.white)
                        )
                    
                    if isEditing {
                        Button("Change Photo") {
                            // Photo picker functionality
                        }
                        .font(.subheadline)
                        .foregroundColor(.blue)
                    }
                }
                .padding(.top, 32)
                
                // Profile Information
                VStack(spacing: 16) {
                    // Name Field
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Name")
                            .font(.subheadline)
                            .fontWeight(.medium)
                            .foregroundColor(.secondary)
                        
                        if isEditing {
                            TextField("Enter your name", text: $editedName)
                                .textFieldStyle(RoundedBorderTextFieldStyle())
                        } else {
                            Text(authManager.currentUser?.name ?? "")
                                .font(.body)
                                .padding()
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(Color(.systemGray6))
                                .cornerRadius(8)
                        }
                    }
                    
                    // Email Field (Read-only)
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Email")
                            .font(.subheadline)
                            .fontWeight(.medium)
                            .foregroundColor(.secondary)
                        
                        Text(authManager.currentUser?.email ?? "")
                            .font(.body)
                            .padding()
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(Color(.systemGray6))
                            .cornerRadius(8)
                    }
                    
                    // Member Since Field (Read-only)
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Member Since")
                            .font(.subheadline)
                            .fontWeight(.medium)
                            .foregroundColor(.secondary)
                        
                        Text(formatMemberSince(authManager.currentUser?.createdAt ?? Date()))
                            .font(.body)
                            .padding()
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(Color(.systemGray6))
                            .cornerRadius(8)
                    }
                }
                .padding(.horizontal)
                
                Spacer()
                
                // Action Buttons
                VStack(spacing: 16) {
                    if isEditing {
                        Button(action: saveProfile) {
                            if isLoading {
                                ProgressView()
                                    .progressViewStyle(CircularProgressViewStyle(tint: .white))
                            } else {
                                Text("Save Changes")
                                    .fontWeight(.semibold)
                            }
                        }
                        .frame(maxWidth: .infinity)
                        .frame(height: 50)
                        .background(Color.blue)
                        .foregroundColor(.white)
                        .cornerRadius(12)
                        .disabled(isLoading)
                    }
                    
                    Button("Sign Out") {
                        showingSignOutAlert = true
                    }
                    .frame(maxWidth: .infinity)
                    .frame(height: 50)
                    .background(Color.red)
                    .foregroundColor(.white)
                    .cornerRadius(12)
                }
                .padding(.horizontal)
                
                // App Info
                VStack(spacing: 4) {
                    Text("AI Note Taker")
                        .font(.headline)
                        .fontWeight(.semibold)
                    
                    Text("Version 1.0.0")
                        .font(.caption)
                        .foregroundColor(.secondary)
                    
                    Text("© 2024 Your Company")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
                .padding(.bottom, 32)
            }
            .navigationTitle("Profile")
            .navigationBarTitleDisplayMode(.large)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button(isEditing ? "Cancel" : "Edit") {
                        if isEditing {
                            cancelEditing()
                        } else {
                            startEditing()
                        }
                    }
                    .disabled(isLoading)
                }
            }
        }
        .navigationViewStyle(StackNavigationViewStyle())
        .alert("Success", isPresented: $showingAlert) {
            Button("OK") { }
        } message: {
            Text(alertMessage)
        }
        .alert("Sign Out", isPresented: $showingSignOutAlert) {
            Button("Cancel", role: .cancel) { }
            Button("Sign Out", role: .destructive) {
                authManager.signOut()
            }
        } message: {
            Text("Are you sure you want to sign out?")
        }
    }
    
    private func startEditing() {
        editedName = authManager.currentUser?.name ?? ""
        isEditing = true
    }
    
    private func cancelEditing() {
        editedName = authManager.currentUser?.name ?? ""
        isEditing = false
    }
    
    private func saveProfile() {
        isLoading = true
        
        Task {
            let result = await authManager.updateProfile(name: editedName)
            
            await MainActor.run {
                isLoading = false
                
                switch result {
                case .success:
                    isEditing = false
                    alertMessage = "Profile updated successfully"
                    showingAlert = true
                case .failure(let error):
                    alertMessage = error.localizedDescription
                    showingAlert = true
                }
            }
        }
    }
    
    private func formatMemberSince(_ date: Date) -> String {
        let formatter = DateFormatter()
        formatter.dateStyle = .long
        return formatter.string(from: date)
    }
}

#Preview {
    ProfileView()
        .environmentObject(AuthManager())
}
