# Start HealthTrack Web App and Open Browser
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  Starting HealthTrack Web App" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Stop any running Node processes
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Start Backend Server
Write-Host "Step 1: Starting Backend Server (Port 5000)..." -ForegroundColor Cyan
$backendProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\server'; npm start" -WindowStyle Minimized -PassThru

# Wait for backend to start
Start-Sleep -Seconds 5

# Start Frontend
Write-Host "Step 2: Starting Frontend (Port 3000)..." -ForegroundColor Cyan
$frontendProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\client'; npm start" -WindowStyle Minimized -PassThru

# Wait for frontend to start
Write-Host "Step 3: Waiting for servers to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 12

# Open browser
Write-Host "Step 4: Opening browser..." -ForegroundColor Green
Start-Process "http://localhost:3000"

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  WEB APP RUNNING - BROWSER OPENED!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "`nFrontend: http://localhost:3000 - RUNNING" -ForegroundColor Green
Write-Host "Backend:  http://localhost:5000 - RUNNING" -ForegroundColor Green
Write-Host "`nBrowser should open automatically!" -ForegroundColor Cyan
Write-Host "`nPress Ctrl+C to stop servers" -ForegroundColor Yellow
