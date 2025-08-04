# AI Note Taker - Native iOS App

A native iOS app built with SwiftUI for recording, transcribing, and managing audio notes with AI-powered features.

## Features

### 🎙️ **Audio Recording**
- High-quality audio recording with AVFoundation
- Real-time waveform visualization
- Pause/resume functionality
- Custom recording titles

### 📝 **AI Transcription**
- Automatic speech-to-text conversion
- Transcript editing capabilities
- Multiple transcription states (pending, completed, failed)
- AI-enhanced transcript formatting

### 📱 **Native iOS Experience**
- SwiftUI-based modern interface
- iOS design patterns and conventions
- Haptic feedback and animations
- Native navigation and gestures

### 🔐 **User Authentication**
- Email/password authentication
- Email confirmation flow
- User profile management
- Secure session handling

### 📊 **Recording Management**
- Search and filter recordings
- Sort by date, duration, or title
- Delete recordings with confirmation
- Waveform thumbnails

## Requirements

- iOS 16.0+
- Xcode 15.0+
- Swift 5.9+

## Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd ai-note-taker-ios-swift
   \`\`\`

2. **Open in Xcode**
   \`\`\`bash
   open AINoteTaker.xcodeproj
   \`\`\`

3. **Configure Bundle Identifier**
   - Select the project in Xcode
   - Update the Bundle Identifier in the General tab
   - Configure signing certificates

4. **Add Microphone Permission**
   - The app already includes `NSMicrophoneUsageDescription` in Info.plist
   - Customize the permission message if needed

5. **Build and Run**
   - Select your target device or simulator
   - Press Cmd+R to build and run

## Architecture

### **MVVM Pattern**
- **Models**: `User`, `Recording` with proper data structures
- **ViewModels**: `AuthManager`, `RecordingManager` as ObservableObjects
- **Views**: SwiftUI views with proper state management

### **Key Components**

#### **Managers**
- `AuthManager`: Handles authentication, user sessions
- `RecordingManager`: Manages audio recording, playback, storage

#### **Views**
- `AuthView`: Login/signup flow
- `HomeView`: Main dashboard with recent recordings
- `RecordingView`: Real-time recording interface
- `TranscriptView`: Transcript viewing and editing
- `ProfileView`: User profile management

#### **Models**
- `User`: User account information
- `Recording`: Audio recording metadata and content

## Usage

### **Recording Audio**
1. Tap the record button on the home screen
2. Grant microphone permission when prompted
3. Speak into the device microphone
4. Use pause/resume controls as needed
5. Tap stop to save the recording

### **Managing Recordings**
1. View all recordings in the Recordings tab
2. Search recordings by title
3. Sort by date, duration, or title
4. Tap a recording to view its transcript
5. Edit transcripts by tapping the Edit button

### **User Profile**
1. Access profile from the Profile tab
2. Edit your name and other details
3. Sign out when needed

## Customization

### **Colors and Styling**
- Modify colors in SwiftUI views
- Update the app icon and launch screen
- Customize fonts and spacing

### **Audio Settings**
- Adjust recording quality in `RecordingManager`
- Modify audio session configuration
- Update file formats and compression

### **Mock Data**
- Replace mock recordings in `Recording.mockRecordings`
- Implement real backend integration
- Add cloud storage for recordings

## Backend Integration

To connect to a real backend:

1. **Replace Mock Authentication**
   - Update `AuthManager` methods
   - Integrate with your authentication service
   - Handle real API responses

2. **Add Cloud Storage**
   - Implement audio file upload
   - Store recordings in cloud storage
   - Sync across devices

3. **Real Transcription Service**
   - Integrate with speech-to-text APIs
   - Handle transcription webhooks
   - Implement retry logic

## Deployment

### **App Store Preparation**
1. Update app metadata in Info.plist
2. Add app icons for all required sizes
3. Create launch screens
4. Test on physical devices
5. Configure App Store Connect

### **TestFlight Distribution**
1. Archive the app in Xcode
2. Upload to App Store Connect
3. Configure TestFlight settings
4. Invite beta testers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on device
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

---

**Built with ❤️ using SwiftUI and native iOS technologies**
