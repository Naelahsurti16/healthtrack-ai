# MongoDB Setup Script for HealthTrack
Write-Host "`n=== HealthTrack MongoDB Setup ===" -ForegroundColor Cyan
Write-Host "`nThis script will help you set up MongoDB for HealthTrack.`n" -ForegroundColor White

Write-Host "Option 1: MongoDB Atlas (FREE Cloud Database - Recommended)" -ForegroundColor Green
Write-Host "  This is the easiest option - no installation needed!`n" -ForegroundColor Gray

Write-Host "Steps to set up MongoDB Atlas:" -ForegroundColor Yellow
Write-Host "  1. Go to: https://www.mongodb.com/cloud/atlas/register" -ForegroundColor White
Write-Host "  2. Sign up for a FREE account" -ForegroundColor White
Write-Host "  3. Create a FREE cluster (M0 - Free tier)" -ForegroundColor White
Write-Host "  4. Create a database user:" -ForegroundColor White
Write-Host "     - Go to Database Access" -ForegroundColor Gray
Write-Host "     - Click 'Add New Database User'" -ForegroundColor Gray
Write-Host "     - Choose 'Password' authentication" -ForegroundColor Gray
Write-Host "     - Create username and password (save these!)" -ForegroundColor Gray
Write-Host "  5. Whitelist your IP:" -ForegroundColor White
Write-Host "     - Go to Network Access" -ForegroundColor Gray
Write-Host "     - Click 'Add IP Address'" -ForegroundColor Gray
Write-Host "     - Click 'Allow Access from Anywhere' (for development)" -ForegroundColor Gray
Write-Host "  6. Get connection string:" -ForegroundColor White
Write-Host "     - Go to Clusters" -ForegroundColor Gray
Write-Host "     - Click 'Connect' on your cluster" -ForegroundColor Gray
Write-Host "     - Choose 'Connect your application'" -ForegroundColor Gray
Write-Host "     - Copy the connection string" -ForegroundColor Gray
Write-Host "`n  7. Update the connection string:" -ForegroundColor Yellow
Write-Host "     Replace <password> with your database user password" -ForegroundColor Gray
Write-Host "     Replace <dbname> with 'healthtrack'" -ForegroundColor Gray
Write-Host "`nExample connection string:" -ForegroundColor Cyan
Write-Host "   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/healthtrack?retryWrites=true&w=majority" -ForegroundColor Gray

Write-Host "`n`nWould you like to enter your MongoDB Atlas connection string now? (Y/N)" -ForegroundColor Yellow
$response = Read-Host

if ($response -eq 'Y' -or $response -eq 'y') {
    Write-Host "`nEnter your MongoDB Atlas connection string:" -ForegroundColor Cyan
    $connectionString = Read-Host
    
    if ($connectionString) {
        $envContent = @"
PORT=5000
MONGODB_URI=$connectionString
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
"@
        $envContent | Out-File -FilePath "server\.env" -Encoding utf8 -Force
        Write-Host "`n✓ MongoDB connection string saved to server/.env" -ForegroundColor Green
        Write-Host "`nYou can now restart the server with: npm run dev" -ForegroundColor Cyan
    }
} else {
    Write-Host "`nYou can manually update server/.env with your MongoDB connection string." -ForegroundColor Yellow
    Write-Host "Set MONGODB_URI to your MongoDB Atlas connection string." -ForegroundColor Gray
}

Write-Host "`n=== Setup Complete ===" -ForegroundColor Cyan
