# 📱 Convert Web App to APK - No Flutter, No Android Studio UI

## 🚀 Quick Method: Build APK from Command Line

### Step 1: Build React App
```bash
cd client
npm run build
```

### Step 2: Sync with Capacitor
```bash
npx cap sync
```

### Step 3: Build APK (Command Line Only!)
```bash
cd android
./gradlew assembleRelease
```

### Step 4: Find Your APK
Location: `client/android/app/build/outputs/apk/release/app-release.apk`

**That's it! You have your APK!** 🎉

---

## 📋 Complete Step-by-Step

### Prerequisites
- Node.js installed
- Java JDK installed
- Android SDK installed (command line tools only)

### Step 1: Install Capacitor
```bash
cd client
npm install @capacitor/core @capacitor/cli @capacitor/android
```

### Step 2: Initialize Capacitor (if not done)
```bash
npx cap init "HealthTrack" "com.healthtrack.app" --web-dir="build"
npx cap add android
```

### Step 3: Build React App
```bash
npm run build
```

### Step 4: Sync Capacitor
```bash
npx cap sync
```

### Step 5: Build APK
```bash
cd android
./gradlew assembleRelease
```

### Step 6: Install APK
- APK location: `android/app/build/outputs/apk/release/app-release.apk`
- Transfer to phone and install!

---

## ⚙️ Configuration

### Update API URL for Production

Edit `client/src/services/api.ts` or create environment variable:

```typescript
const API_URL = process.env.REACT_APP_API_URL || 'http://YOUR_SERVER_IP:5000/api';
```

For production, use your backend server's public URL or IP.

---

## 🔧 Troubleshooting

### "gradlew not found"
- Make sure `npx cap add android` completed successfully
- Check `android` folder exists in `client` directory

### "Java not found"
- Install Java JDK
- Add to PATH: `JAVA_HOME` environment variable

### "Android SDK not found"
- Install Android SDK command line tools
- Set `ANDROID_HOME` environment variable

### "Build failed"
- Make sure React app builds successfully first: `npm run build`
- Check `android` folder has all required files

---

## ✅ Success!

After building, you'll have:
- **APK file**: `android/app/build/outputs/apk/release/app-release.apk`
- **Size**: ~20-30 MB
- **Ready to install**: Transfer to phone and install!

---

**No Android Studio UI needed! Everything via command line!** 🎯
