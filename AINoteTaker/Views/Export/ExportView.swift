import SwiftUI

struct ExportView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var selectedFormat: ExportFormat = .txt
    @State private var showingShareSheet = false
    
    enum ExportFormat: String, CaseIterable {
        case txt = "TXT"
        case pdf = "PDF"
        case docx = "DOCX"
        case mp3 = "MP3"
    }
    
    var body: some View {
        NavigationView {
            VStack(spacing: 0) {
                // Navigation Header
                HStack {
                    Button("Cancel") {
                        dismiss()
                    }
                    .font(.system(size: 17))
                    .foregroundColor(.blue)
                    
                    Spacer()
                    
                    Text("Export")
                        .font(.system(size: 17, weight: .semibold))
                        .foregroundColor(.black)
                    
                    Spacer()
                    
                    Button("Done") {
                        // Export action
                        dismiss()
                    }
                    .font(.system(size: 17, weight: .semibold))
                    .foregroundColor(.blue)
                }
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
                
                ScrollView {
                    VStack(alignment: .leading, spacing: 24) {
                        // Format Section
                        VStack(alignment: .leading, spacing: 16) {
                            Text("Format")
                                .font(.system(size: 22, weight: .bold))
                                .foregroundColor(.black)
                                .padding(.horizontal, 20)
                            
                            VStack(spacing: 0) {
                                ForEach(ExportFormat.allCases, id: \.self) { format in
                                    FormatOptionRow(
                                        format: format,
                                        isSelected: selectedFormat == format,
                                        onSelect: { selectedFormat = format }
                                    )
                                    
                                    if format != ExportFormat.allCases.last {
                                        Divider()
                                            .padding(.leading, 60)
                                    }
                                }
                            }
                        }
                        
                        // Preview Section
                        VStack(alignment: .leading, spacing: 16) {
                            Text("Preview")
                                .font(.system(size: 22, weight: .bold))
                                .foregroundColor(.black)
                                .padding(.horizontal, 20)
                            
                            // File Preview
                            VStack(spacing: 16) {
                                // File Icon
                                VStack(spacing: 8) {
                                    RoundedRectangle(cornerRadius: 8)
                                        .fill(Color(.systemGray6))
                                        .frame(width: 80, height: 100)
                                        .overlay(
                                            VStack {
                                                Spacer()
                                                
                                                Text(selectedFormat.rawValue)
                                                    .font(.system(size: 18, weight: .bold))
                                                    .foregroundColor(.black)
                                                
                                                Spacer()
                                                
                                                // Folded corner
                                                HStack {
                                                    Spacer()
                                                    Path { path in
                                                        path.move(to: CGPoint(x: 0, y: 0))
                                                        path.addLine(to: CGPoint(x: 15, y: 0))
                                                        path.addLine(to: CGPoint(x: 0, y: 15))
                                                        path.closeSubpath()
                                                    }
                                                    .fill(Color(.systemGray4))
                                                    .frame(width: 15, height: 15)
                                                }
                                                .padding(.trailing, 8)
                                                .padding(.top, 8)
                                            }
                                        )
                                }
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 40)
                        }
                        
                        Spacer(minLength: 100)
                    }
                    .padding(.top, 20)
                }
                
                // Bottom Actions
                HStack(spacing: 20) {
                    ShareActionButton(
                        icon: "envelope",
                        title: "Mail",
                        color: .blue
                    ) {
                        // Mail action
                    }
                    
                    ShareActionButton(
                        icon: "link",
                        title: "Copy Link",
                        color: .gray
                    ) {
                        // Copy link action
                    }
                    
                    ShareActionButton(
                        icon: "qrcode",
                        title: "QR Code",
                        color: .black
                    ) {
                        // QR code action
                    }
                    
                    ShareActionButton(
                        icon: "square.and.arrow.up",
                        title: "Share",
                        color: .blue
                    ) {
                        showingShareSheet = true
                    }
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 30)
            }
            .background(Color(.systemBackground))
        }
        .sheet(isPresented: $showingShareSheet) {
            // Share sheet would go here
        }
    }
}

struct FormatOptionRow: View {
    let format: ExportView.ExportFormat
    let isSelected: Bool
    let onSelect: () -> Void
    
    var body: some View {
        Button(action: onSelect) {
            HStack(spacing: 16) {
                // Radio Button
                Circle()
                    .stroke(isSelected ? Color.blue : Color.gray, lineWidth: 2)
                    .frame(width: 20, height: 20)
                    .overlay(
                        Circle()
                            .fill(Color.blue)
                            .frame(width: 12, height: 12)
                            .opacity(isSelected ? 1 : 0)
                    )
                
                Text(format.rawValue)
                    .font(.system(size: 17))
                    .foregroundColor(.black)
                
                Spacer()
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 16)
            .contentShape(Rectangle())
        }
        .buttonStyle(PlainButtonStyle())
    }
}

struct ShareActionButton: View {
    let icon: String
    let title: String
    let color: Color
    let action: () -> Void
    
    var body: some View {
        Button(action: action) {
            VStack(spacing: 8) {
                Image(systemName: icon)
                    .font(.system(size: 24, weight: .medium))
                    .foregroundColor(color)
                    .frame(width: 40, height: 40)
                
                Text(title)
                    .font(.system(size: 12))
                    .foregroundColor(.black)
            }
        }
        .frame(maxWidth: .infinity)
    }
}

#Preview {
    ExportView()
}
