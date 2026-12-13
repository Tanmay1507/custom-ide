# PowerShell Diagnostic Runner for MyCode IDE (Code - OSS)
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   MyCode IDE (Code - OSS) Prerequisites Diagnostic Tool   " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

node "$PSScriptRoot\check-prerequisites.js"
