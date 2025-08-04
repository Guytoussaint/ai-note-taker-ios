import Foundation
import Combine

@MainActor
class AuthManager: ObservableObject {
    @Published var currentUser: User?
    @Published var isLoading = true
    @Published var errorMessage: String?
    
    private var cancellables = Set<AnyCancellable>()
    
    init() {
        checkAuthState()
    }
    
    func checkAuthState() {
        isLoading = true
        
        // Simulate auth check delay
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
            // For demo purposes, load mock user or nil
            if let userData = UserDefaults.standard.data(forKey: "currentUser"),
               let user = try? JSONDecoder().decode(User.self, from: userData) {
                self.currentUser = user
            }
            self.isLoading = false
        }
    }
    
    func signIn(email: String, password: String) async -> Result<User, Error> {
        do {
            // Simulate API call
            try await Task.sleep(nanoseconds: 1_000_000_000)
            
            let user = User(
                id: UUID().uuidString,
                email: email,
                name: email.components(separatedBy: "@").first,
                createdAt: Date(),
                emailConfirmed: true
            )
            
            // Save to UserDefaults for demo
            if let userData = try? JSONEncoder().encode(user) {
                UserDefaults.standard.set(userData, forKey: "currentUser")
            }
            
            self.currentUser = user
            return .success(user)
        } catch {
            return .failure(error)
        }
    }
    
    func signUp(email: String, password: String, name: String?) async -> Result<(User, Bool), Error> {
        do {
            // Simulate API call
            try await Task.sleep(nanoseconds: 1_000_000_000)
            
            let user = User(
                id: UUID().uuidString,
                email: email,
                name: name ?? email.components(separatedBy: "@").first,
                createdAt: Date(),
                emailConfirmed: false // Requires email confirmation
            )
            
            // Save to UserDefaults for demo
            if let userData = try? JSONEncoder().encode(user) {
                UserDefaults.standard.set(userData, forKey: "currentUser")
            }
            
            self.currentUser = user
            return .success((user, true)) // true = needs confirmation
        } catch {
            return .failure(error)
        }
    }
    
    func signOut() {
        UserDefaults.standard.removeObject(forKey: "currentUser")
        currentUser = nil
    }
    
    func updateProfile(name: String) async -> Result<Void, Error> {
        guard var user = currentUser else {
            return .failure(NSError(domain: "AuthError", code: 0, userInfo: [NSLocalizedDescriptionKey: "No user logged in"]))
        }
        
        do {
            // Simulate API call
            try await Task.sleep(nanoseconds: 500_000_000)
            
            user.name = name
            
            // Save to UserDefaults for demo
            if let userData = try? JSONEncoder().encode(user) {
                UserDefaults.standard.set(userData, forKey: "currentUser")
            }
            
            self.currentUser = user
            return .success(())
        } catch {
            return .failure(error)
        }
    }
    
    func resendConfirmation(email: String) async -> Result<Void, Error> {
        do {
            // Simulate API call
            try await Task.sleep(nanoseconds: 1_000_000_000)
            return .success(())
        } catch {
            return .failure(error)
        }
    }
    
    func confirmEmail() {
        guard var user = currentUser else { return }
        user.emailConfirmed = true
        
        // Save to UserDefaults for demo
        if let userData = try? JSONEncoder().encode(user) {
            UserDefaults.standard.set(userData, forKey: "currentUser")
        }
        
        self.currentUser = user
    }
}
