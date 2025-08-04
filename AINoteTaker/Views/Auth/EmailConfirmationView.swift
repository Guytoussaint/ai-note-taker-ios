import SwiftUI

struct EmailConfirmationView: View {
    @EnvironmentObject var authManager: AuthManager
    @State private var isLoading = false
    @State private var showingAlert = false
    @State private var alertMessage = ""
    @State private var showingSuccess = false
    
    var body: some View {
        VStack(spacing: 32) {
            Spacer()
            
            // Icon
            Circle()
                .fill(Color.orange.opacity(0.2))
                .frame(width: 80, height: 80)
                .overlay(
                    Text("📧")
                        .font(.system(size: 40))
                )
            
            // Content
            VStack(spacing: 16) {
                Text("Confirm Your Email")
                    .font(.largeTitle)
                    .fontWeight(.bold)
                
                VStack(spacing: 8) {
                    Text("Hi \(authManager.currentUser?.name ?? "there")! We've sent a confirmation link to:")
                        .foregroundColor(.secondary)
                        .multilineTextAlignment(.center)
                    
                    Text(authManager.currentUser?.email ?? "")
                        .fontWeight(.semibold)
                    
                    Text("Please check your email and click the confirmation link to access all features of the app.")
                        .font(.caption)
                        .foregroundColor(.secondary)
                        .multilineTextAlignment(.center)
                        .padding(.top, 8)
                }
            }
            
            Spacer()
            
            // Success Message
            if showingSuccess {
                Text("Confirmation email sent! Please check your inbox.")
                    .foregroundColor(.green)
                    .padding()
                    .background(Color.green.opacity(0.1))
                    .cornerRadius(8)
            }
            
            // Actions
            VStack(spacing: 16) {
                Button(action: resendConfirmation) {
                    if isLoading {
                        ProgressView()
                            .progressViewStyle(CircularProgressViewStyle(tint: .white))
                    } else {
                        Text("Resend Confirmation Email")
                            .fontWeight(.semibold)
                    }
                }
                .frame(maxWidth: .infinity)
                .frame(height: 50)
                .background(Color.blue)
                .foregroundColor(.white)
                .cornerRadius(12)
                .disabled(isLoading)
                
                Button("Sign Out") {
                    authManager.signOut()
                }
                .frame(maxWidth: .infinity)
                .frame(height: 50)
                .background(Color(.systemGray6))
                .foregroundColor(.primary)
                .cornerRadius(12)
                
                // Demo button to simulate email confirmation
                Button("✨ Simulate Email Confirmed (Demo)") {
                    authManager.confirmEmail()
                }
                .font(.caption)
                .foregroundColor(.blue)
                .padding(.top)
            }
            
            // Help Text
            VStack(spacing: 4) {
                Text("Didn't receive the email?")
                    .font(.caption)
                    .foregroundColor(.secondary)
                
                Text("• Check your spam/junk folder")
                    .font(.caption2)
                    .foregroundColor(.secondary)
                
                Text("• Make sure \(authManager.currentUser?.email ?? "") is correct")
                    .font(.caption2)
                    .foregroundColor(.secondary)
                
                Text("• Try resending the confirmation email")
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
            .padding(.top)
            
            Spacer()
        }
        .padding(24)
        .alert("Error", isPresented: $showingAlert) {
            Button("OK") { }
        } message: {
            Text(alertMessage)
        }
    }
    
    private func resendConfirmation() {
        guard let email = authManager.currentUser?.email else { return }
        
        isLoading = true
        showingSuccess = false
        
        Task {
            let result = await authManager.resendConfirmation(email: email)
            
            await MainActor.run {
                isLoading = false
                
                switch result {
                case .success:
                    showingSuccess = true
                    DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
                        showingSuccess = false
                    }
                case .failure(let error):
                    alertMessage = error.localizedDescription
                    showingAlert = true
                }
            }
        }
    }
}

#Preview {
    EmailConfirmationView()
        .environmentObject(AuthManager())
}
