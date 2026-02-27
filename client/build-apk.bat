@echo off
echo ========================================
echo HealthTrack - Build APK from Web App
echo ========================================
echo.

echo Step 1: Building React app...
call npm run build
if errorlevel 1 (
    echo Build failed!
    pause
    exit /b 1
)

echo.
echo Step 2: Syncing with Capacitor...
call npx cap sync
if errorlevel 1 (
    echo Sync failed!
    pause
    exit /b 1
)

echo.
echo Step 3: Building APK...
cd android

REM Set Java Home if needed
if "%JAVA_HOME%"=="" (
    echo Setting JAVA_HOME...
    REM Try common Java locations
    if exist "C:\Program Files\Eclipse Adoptium\jdk-17.0.14.7-hotspot" (
        set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.14.7-hotspot"
    ) else if exist "C:\Program Files\Java\jdk-17" (
        set "JAVA_HOME=C:\Program Files\Java\jdk-17"
    ) else (
        echo ERROR: JAVA_HOME not set and Java not found in common locations!
        echo Please install Java JDK and set JAVA_HOME environment variable.
        cd ..
        pause
        exit /b 1
    )
)

call gradlew.bat assembleRelease
if errorlevel 1 (
    echo APK build failed!
    cd ..
    pause
    exit /b 1
)

cd ..
echo.
echo ========================================
echo SUCCESS! APK Built!
echo ========================================
echo.
echo APK Location:
echo android\app\build\outputs\apk\release\app-release.apk
echo.
echo Transfer this file to your phone and install!
echo.
pause
