# HealthTrack Flutter App

Flutter version of HealthTrack - Smart Health Tracker & Wellness Platform.

## 🚀 Quick Start

### Prerequisites
- Flutter SDK (3.0 or higher)
- VS Code with Flutter extension
- Android Studio / Xcode (for emulators)

### Installation

1. **Install Flutter:**
   ```bash
   # Download from: https://flutter.dev/docs/get-started/install
   # Or use: winget install Flutter.Flutter
   ```

2. **Verify Flutter:**
   ```bash
   flutter doctor
   ```

3. **Get Dependencies:**
   ```bash
   cd flutter_app
   flutter pub get
   ```

4. **Run in VS Code:**
   - Open `flutter_app` folder in VS Code
   - Press `F5` or click "Run and Debug"
   - Select "Flutter" configuration
   - Choose your device/emulator

### Running the App

**Option 1: VS Code**
- Press `F5` to run
- Or use Run menu → Start Debugging

**Option 2: Command Line**
```bash
cd flutter_app
flutter run
```

**Option 3: Specific Device**
```bash
flutter devices  # List available devices
flutter run -d <device-id>
```

## 📱 Features

- ✅ Login & Registration
- ✅ Dashboard with health stats
- ✅ Health Tracking (steps, distance, calories, water, sleep, heart rate, mood, stress)
- ✅ Analytics with charts
- ✅ Goals management
- ✅ Medical records
- ✅ Profile & badges
- ✅ Beautiful Material Design UI

## 🔧 Configuration

### Update API URL

Edit `lib/services/api_service.dart`:
```dart
static const String baseUrl = 'http://YOUR_IP:5000/api';
```

- **Android Emulator:** `http://10.0.2.2:5000/api`
- **iOS Simulator:** `http://localhost:5000/api`
- **Physical Device:** `http://YOUR_COMPUTER_IP:5000/api`

## 📂 Project Structure

```
flutter_app/
├── lib/
│   ├── main.dart              # App entry point
│   ├── models/                # Data models
│   ├── services/              # API services
│   ├── providers/             # State management
│   ├── screens/               # All screens
│   ├── widgets/               # Reusable widgets
│   └── utils/                 # Utilities
├── assets/                    # Images, fonts
└── pubspec.yaml              # Dependencies
```

## 🎯 VS Code Setup

1. **Install Flutter Extension:**
   - Open VS Code
   - Extensions → Search "Flutter"
   - Install "Flutter" by Dart Code

2. **Configure Launch:**
   - Press `F5`
   - Select "Flutter" or "Dart & Flutter"
   - Choose device

3. **Hot Reload:**
   - Press `r` in terminal for hot reload
   - Press `R` for hot restart
   - Press `q` to quit

## 🐛 Troubleshooting

### "Flutter not found"
```bash
# Add Flutter to PATH
# Or use: flutter doctor
```

### "No devices found"
- Start Android emulator or iOS simulator
- Or connect physical device with USB debugging enabled

### "Package not found"
```bash
flutter pub get
```

## 📖 Documentation

- Flutter Docs: https://flutter.dev/docs
- VS Code Flutter: https://flutter.dev/docs/development/tools/vs-code

---

**Happy coding with Flutter! 🎉**
