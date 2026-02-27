# Build APK from Web App with Java Detection
Write-Host "`n=== Building APK from Web App ===" -ForegroundColor Green
Write-Host "No Flutter, No Android Studio UI - Just command line!" -ForegroundColor Cyan

# Step 1: Find Java
Write-Host "`nStep 1: Finding Java JDK..." -ForegroundColor Yellow
$javaHome = $null

# Check JAVA_HOME
if ($env:JAVA_HOME -and (Test-Path $env:JAVA_HOME)) {
    $javaHome = $env:JAVA_HOME
    Write-Host "✅ Using JAVA_HOME: $javaHome" -ForegroundColor Green
} else {
    # Search for Java
    $locations = @(
        "C:\Program Files\Eclipse Adoptium\jdk-17.0.14.7-hotspot",
        "C:\Program Files\Java\jdk-17",
        "C:\Program Files\Java\jdk-21",
        "C:\Program Files\Java\jdk-11"
    )
    
    foreach ($loc in $locations) {
        if (Test-Path $loc) {
            $javaExe = Join-Path $loc "bin\java.exe"
            if (Test-Path $javaExe) {
                $javaHome = $loc
                Write-Host "✅ Found Java: $javaHome" -ForegroundColor Green
                break
            }
        }
    }
    
    # Search in Program Files
    if (-not $javaHome) {
        $javaDirs = Get-ChildItem "C:\Program Files" -Directory -ErrorAction SilentlyContinue | Where-Object {
            $_.Name -like "jdk*" -or $_.Name -like "*Eclipse*"
        }
        
        foreach ($dir in $javaDirs) {
            $javaExe = Join-Path $dir.FullName "bin\java.exe"
            if (Test-Path $javaExe) {
                $javaHome = $dir.FullName
                Write-Host "✅ Found Java: $javaHome" -ForegroundColor Green
                break
            }
        }
    }
}

if (-not $javaHome) {
    Write-Host "`n❌ Java JDK not found!" -ForegroundColor Red
    Write-Host "`nPlease install Java JDK:" -ForegroundColor Yellow
    Write-Host "   1. Download: https://adoptium.net/" -ForegroundColor White
    Write-Host "   2. Install JDK 17 or higher" -ForegroundColor White
    Write-Host "   3. Set JAVA_HOME or run this script again" -ForegroundColor White
    exit 1
}

# Set JAVA_HOME
$env:JAVA_HOME = $javaHome
$env:PATH = "$javaHome\bin;$env:PATH"

Write-Host "`nJava version:" -ForegroundColor Cyan
& "$javaHome\bin\java.exe" -version

# Step 2: Build React App
Write-Host "`nStep 2: Building React app..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    exit 1
}

# Step 3: Sync Capacitor
Write-Host "`nStep 3: Syncing with Capacitor..." -ForegroundColor Yellow
npx cap sync
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Sync failed!" -ForegroundColor Red
    exit 1
}

# Step 4: Build APK
Write-Host "`nStep 4: Building APK (this may take a few minutes)..." -ForegroundColor Yellow
cd android
.\gradlew.bat assembleRelease

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host "  ✅ APK BUILT SUCCESSFULLY!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "`n📦 APK Location:" -ForegroundColor Cyan
    Write-Host "   android\app\build\outputs\apk\release\app-release.apk" -ForegroundColor White
    Write-Host "`n📱 Next Steps:" -ForegroundColor Cyan
    Write-Host "   1. Transfer APK to your phone" -ForegroundColor White
    Write-Host "   2. Enable 'Install from Unknown Sources'" -ForegroundColor White
    Write-Host "   3. Install the APK!" -ForegroundColor White
} else {
    Write-Host "`n❌ APK build failed!" -ForegroundColor Red
    exit 1
}
