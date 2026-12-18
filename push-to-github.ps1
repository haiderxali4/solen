# SOLĒN - Push to GitHub Script
# Run this script after creating a repository on GitHub

Write-Host "🚀 SOLĒN - GitHub Push Helper" -ForegroundColor Cyan
Write-Host ""

# Check if remote already exists
$remoteExists = git remote | Select-String "origin"

if ($remoteExists) {
    Write-Host "✅ Remote 'origin' already configured" -ForegroundColor Green
    git remote -v
} else {
    Write-Host "📝 Enter your GitHub repository URL:" -ForegroundColor Yellow
    Write-Host "   Example: https://github.com/haiderxali4/solen-footwear.git" -ForegroundColor Gray
    Write-Host ""
    $repoUrl = Read-Host "Repository URL"
    
    if ($repoUrl) {
        Write-Host ""
        Write-Host "🔗 Adding remote..." -ForegroundColor Cyan
        git remote add origin $repoUrl
        Write-Host "✅ Remote added successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ No URL provided. Exiting." -ForegroundColor Red
        exit
    }
}

Write-Host ""
Write-Host "📤 Pushing to GitHub..." -ForegroundColor Cyan
Write-Host ""

# Push to GitHub
git push -u origin master

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🎉 Your SOLĒN platform is now on GitHub!" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "  1. Go to your repository on GitHub" -ForegroundColor White
    Write-Host "  2. Set up deployment on Vercel" -ForegroundColor White
    Write-Host "  3. Add environment variables in Vercel dashboard" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "❌ Push failed. Common issues:" -ForegroundColor Red
    Write-Host "  1. Use a Personal Access Token instead of password" -ForegroundColor Yellow
    Write-Host "     Get one: https://github.com/settings/tokens" -ForegroundColor Gray
    Write-Host "  2. Make sure the repository exists on GitHub" -ForegroundColor Yellow
    Write-Host "  3. Check your internet connection" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "💡 See PUSH_TO_GITHUB.md for detailed instructions" -ForegroundColor Cyan
}
