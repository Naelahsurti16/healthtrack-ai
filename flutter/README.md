# HealthTrack Flutter App

Flutter mobile application for HealthTrack - can be run directly in VS Code!

## 🚀 Quick Start

### Prerequisites

1. **Flutter SDK** - Install from https://flutter.dev/docs/get-started/install
2. **VS Code** with Flutter extension
3. **Android Studio** (for Android emulator) or Xcode (for iOS - Mac only)

### Installation

1. **Install Flutter:**
   ```bash
   # Download Flutter SDK and add to PATH
   # Verify installation:
   flutter doctor
   ```

2. **Install VS Code Extensions:**
   - Flutter
   - Dart

3. **Get Dependencies:**
   ```bash
   cd flutter
   flutter pub get
   ```

### Running in VS Code

1. **Open Flutter folder in VS Code:**
   - File → Open Folder → Select `flutter` folder

2. **Select Device:**
   - Press `F5` or click Run → Start Debugging
   - Or use Command Palette: `Flutter: Select Device`
   - Choose Android emulator, iOS simulator, or physical device

3. **Run the App:**
   - Press `F5` to start debugging
   - Or click the Run button in VS Code
   - Or use terminal: `flutter run`

### Running from Terminal

```bash
cd flutter

# List available devices
flutter devices

# Run on specific device
flutter run -d <device-id>

# Run on Android emulator
flutter run -d android

# Run on iOS simulator (Mac only)
flutter run -d ios
```

## 📱 Features

- ✅ Login & Registration
- ✅ Dashboard with health stats
- ✅ Health Tracking (steps, distance, calories, water, mood, stress)
- ✅ Analytics with charts
- ✅ Goals management
- ✅ Medical records
- ✅ Profile & badges

## 🔧 Configuration

### Update API URL

Edit `lib/services/api_service.dart`:

```dart
// For Android emulator:
static const String baseUrl = 'http://10.0.2.2:5000/api';

// For iOS simulator:
static const String baseUrl = 'http://localhost:5000/api';

// For physical device:
static const String baseUrl = 'http://YOUR_IP:5000/api';
```

## 📁 Project Structure

```
flutter/
├── lib/
│   ├── main.dart              # App entry point
│   ├── providers/             # State management
│   │   └── auth_provider.dart
│   ├── services/              # API services
│   │   └── api_service.dart
│   └── screens/               # All screens
│       ├── login_screen.dart
│       ├── register_screen.dart
│       ├── dashboard_screen.dart
│       ├── health_tracking_screen.dart
│       ├── analytics_screen.dart
│       ├── goals_screen.dart
│       ├── medical_screen.dart
│       └── profile_screen.dart
├── pubspec.yaml               # Dependencies
└── .vscode/                   # VS Code configuration
    └── launch.json
```

## 🎯 VS Code Features

- **Hot Reload:** Press `r` in terminal or save file
- **Hot Restart:** Press `R` in terminal
- **Debugging:** Set breakpoints and debug
- **Device Selection:** Easy device switching
- **Flutter DevTools:** Built-in performance tools

## 🔍 Troubleshooting

### "Flutter not found"
```bash
# Add Flutter to PATH
# Or use: flutter doctor
```

### "No devices found"
- Start Android emulator: Android Studio → Device Manager
- Or connect physical device via USB

### "Cannot connect to backend"
- Make sure backend is running: `cd server && npm run dev`
- Update API URL in `api_service.dart`
- Check firewall settings

## 📖 Documentation

- Flutter Docs: https://flutter.dev/docs
- VS Code Flutter: https://flutter.dev/docs/development/tools/vs-code

---

**Happy coding with Flutter! 🚀**
