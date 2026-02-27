# Find Java JDK Installation
Write-Host "`n=== Finding Java JDK ===" -ForegroundColor Cyan

# Check common locations
$locations = @(
    "C:\Program Files\Eclipse Adoptium",
    "C:\Program Files\Java",
    "C:\Program Files (x86)\Java",
    "${env:ProgramFiles}\Java",
    "${env:ProgramFiles(x86)}\Java"
)

$found = $false
foreach ($location in $locations) {
    if (Test-Path $location) {
        Write-Host "`nChecking: $location" -ForegroundColor Yellow
        $jdkDirs = Get-ChildItem $location -Directory -ErrorAction SilentlyContinue | Where-Object {
            $_.Name -like "jdk*" -or $_.Name -like "*jdk*"
        }
        
        foreach ($jdk in $jdkDirs) {
            $javaExe = Join-Path $jdk.FullName "bin\java.exe"
            if (Test-Path $javaExe) {
                Write-Host "✅ Found JDK: $($jdk.FullName)" -ForegroundColor Green
                Write-Host "   Java version:" -ForegroundColor Gray
                & $javaExe -version 2>&1 | Select-Object -First 1
                Write-Host "`nSet JAVA_HOME to:" -ForegroundColor Cyan
                Write-Host "   $($jdk.FullName)" -ForegroundColor White
                $found = $true
            }
        }
    }
}

if (-not $found) {
    Write-Host "`n❌ Java JDK not found in common locations!" -ForegroundColor Red
    Write-Host "`nPlease install Java JDK:" -ForegroundColor Yellow
    Write-Host "   1. Download from: https://adoptium.net/" -ForegroundColor White
    Write-Host "   2. Install JDK 17 or higher" -ForegroundColor White
    Write-Host "   3. Set JAVA_HOME environment variable" -ForegroundColor White
}
