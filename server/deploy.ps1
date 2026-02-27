# HealthTrack Backend Deployment Script
# This script helps you deploy to Railway.app

Write-Host "`n=== HealthTrack Backend Deployment ===" -ForegroundColor Green
Write-Host "`nThis script will help you deploy to Railway.app" -ForegroundColor Cyan
Write-Host "`nPrerequisites:" -ForegroundColor Yellow
Write-Host "  1. Railway CLI installed (npm install -g @railway/cli)" -ForegroundColor White
Write-Host "  2. Railway account created (https://railway.app)" -ForegroundColor White
Write-Host "  3. MongoDB Atlas connection string ready" -ForegroundColor White
Write-Host "`nPress Enter to continue or Ctrl+C to cancel..." -ForegroundColor Cyan
Read-Host

# Check if Railway CLI is installed
$railwayInstalled = Get-Command railway -ErrorAction SilentlyContinue
if (-not $railwayInstalled) {
    Write-Host "`n⚠️ Railway CLI not found!" -ForegroundColor Yellow
    Write-Host "Installing Railway CLI..." -ForegroundColor Cyan
    npm install -g @railway/cli
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install Railway CLI" -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Railway CLI installed!" -ForegroundColor Green
}

# Check if logged in
Write-Host "`nChecking Railway login..." -ForegroundColor Cyan
$loginCheck = railway whoami 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "`n⚠️ Not logged in to Railway!" -ForegroundColor Yellow
    Write-Host "Please run: railway login" -ForegroundColor Cyan
    railway login
}

# Get MongoDB connection string
Write-Host "`n📋 MongoDB Connection String:" -ForegroundColor Yellow
Write-Host "Format: mongodb+srv://username:password@cluster.mongodb.net/healthtrack" -ForegroundColor White
Write-Host "Get it from: https://cloud.mongodb.com" -ForegroundColor Gray
$mongoUri = Read-Host "`nEnter your MongoDB connection string"

# Get JWT Secret
Write-Host "`n📋 JWT Secret (random string, at least 32 characters):" -ForegroundColor Yellow
$jwtSecret = Read-Host "Enter JWT secret (or press Enter to generate)"

if ([string]::IsNullOrWhiteSpace($jwtSecret)) {
    # Generate random secret
    $jwtSecret = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})
    Write-Host "Generated JWT Secret: $jwtSecret" -ForegroundColor Green
}

# Set environment variables
Write-Host "`n📦 Setting environment variables..." -ForegroundColor Cyan
railway variables set MONGODB_URI=$mongoUri
railway variables set JWT_SECRET=$jwtSecret
railway variables set NODE_ENV=production

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Environment variables set!" -ForegroundColor Green
} else {
    Write-Host "⚠️ Make sure you've run: railway link" -ForegroundColor Yellow
}

# Deploy
Write-Host "`n🚀 Deploying to Railway..." -ForegroundColor Cyan
railway up

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Deployment successful!" -ForegroundColor Green
    Write-Host "`n📋 Next steps:" -ForegroundColor Yellow
    Write-Host "  1. Get your backend URL from Railway dashboard" -ForegroundColor White
    Write-Host "  2. Update DEPLOYED_BACKEND_URL in client/src/services/api.ts" -ForegroundColor White
    Write-Host "  3. Rebuild APK: cd ../client && npm run build && npx cap sync android" -ForegroundColor White
} else {
    Write-Host "`n❌ Deployment failed. Check the errors above." -ForegroundColor Red
}
