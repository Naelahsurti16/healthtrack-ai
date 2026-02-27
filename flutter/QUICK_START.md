# 🚀 Quick Start - Flutter App in VS Code

## Step 1: Install Flutter

### Windows:
1. Download Flutter SDK: https://docs.flutter.dev/get-started/install/windows
2. Extract to `C:\src\flutter` (or any location)
3. Add to PATH: `C:\src\flutter\bin`
4. Verify: Open new terminal and run `flutter doctor`

### Or use Chocolatey:
```bash
choco install flutter
```

## Step 2: Install VS Code Extensions

1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Install:
   - **Flutter** (by Dart Code)
   - **Dart** (by Dart Code)

## Step 3: Setup Flutter App

```bash
cd flutter
flutter pub get
```

## Step 4: Run in VS Code

### Method 1: Using VS Code UI
1. Open `flutter` folder in VS Code
2. Press `F5` or click Run → Start Debugging
3. Select device (Android emulator, iOS simulator, or physical device)
4. App launches!

### Method 2: Using Terminal
```bash
cd flutter
flutter devices          # List available devices
flutter run             # Run on first available device
flutter run -d android  # Run on Android emulator
```

## Step 5: Update API URL (Important!)

Edit `lib/services/api_service.dart`:

```dart
// For Android emulator:
static const String baseUrl = 'http://10.0.2.2:5000/api';

// For iOS simulator:
static const String baseUrl = 'http://localhost:5000/api';

// For physical device (use your computer's IP):
static const String baseUrl = 'http://192.168.0.103:5000/api';
```

## ✅ That's It!

Your Flutter app is ready to run in VS Code!

---

## 🎯 VS Code Features

- **Hot Reload:** Press `r` in debug console or save file
- **Hot Restart:** Press `R` in debug console
- **Debugging:** Set breakpoints, inspect variables
- **Device Selection:** Bottom-right corner shows current device

---

## 📱 Features Available

- ✅ Login & Registration
- ✅ Dashboard
- ✅ Health Tracking
- ✅ Analytics with Charts
- ✅ Goals
- ✅ Medical Records
- ✅ Profile & Badges

---

**Happy coding! 🎉**
