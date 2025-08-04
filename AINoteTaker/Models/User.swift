import Foundation

struct User: Codable, Identifiable {
    let id: String
    let email: String
    var name: String?
    var avatar: String?
    let createdAt: Date
    var emailConfirmed: Bool
    
    enum CodingKeys: String, CodingKey {
        case id, email, name, avatar
        case createdAt = "created_at"
        case emailConfirmed = "email_confirmed"
    }
}
