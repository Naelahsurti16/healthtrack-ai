# HealthTrack Desktop App

Standalone desktop application that runs directly without any setup!

## 🚀 Quick Start

### Build Executable (One Time Setup)

1. **Install dependencies:**
   ```bash
   cd desktop
   npm install
   ```

2. **Build the executable:**
   ```bash
   npm run build:win
   ```

3. **Find your .exe file:**
   - Location: `desktop/dist/HealthTrack Setup 1.0.0.exe`
   - This is a standalone installer!

4. **Install and Run:**
   - Double-click the installer
   - Install the app
   - Launch HealthTrack from Start Menu or Desktop shortcut

## 📦 What You Get

After building, you'll have:
- **Installer (.exe)**: `HealthTrack Setup 1.0.0.exe`
- **Portable version**: Can also be built as portable .exe

## 🎯 Features

- ✅ Runs as standalone Windows application
- ✅ No Flutter/React Native/Node.js needed to run
- ✅ Desktop shortcuts
- ✅ Start Menu entry
- ✅ Professional installer
- ✅ Auto-updates ready

## 🔧 Development Mode

To run in development (for testing):

```bash
cd desktop
npm start
```

This opens the app window connected to your React web app.

## 📝 Configuration

### Change App Icon
Replace `assets/icon.ico` with your icon file.

### Change App Name
Edit `package.json` → `build.productName`

### Connect to Backend
The app loads your React web app from `http://localhost:3000`
Make sure your web app and backend are running!

## 🎉 That's It!

Once built, you have a professional desktop app that anyone can install and run!

---

**No development tools needed to run the installed app!** 🚀
