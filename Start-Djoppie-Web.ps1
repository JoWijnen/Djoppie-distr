#requires -Version 5.1
<#
.SYNOPSIS
  Start Djoppie Web Dashboard
.DESCRIPTION
  Launches the Djoppie web dashboard and opens it in your default browser
#>

param(
  [string]$Port = "8080",
  [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Starting Djoppie Web Dashboard 🐾   " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if port is available
try {
  $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)
  $listener.Start()
  $listener.Stop()
}
catch {
  Write-Host " [ERROR] Port $Port is already in use!" -ForegroundColor Red
  Write-Host " [TIP] Try a different port: .\Start-Djoppie-Web.ps1 -Port 8081" -ForegroundColor Yellow
  exit 1
}

# Start web server in new window
$webScript = Join-Path $PSScriptRoot "web\Djoppie-Web.ps1"
$url = "http://localhost:$Port"

Write-Host " [OK] Starting web server on port $Port..." -ForegroundColor Green
Write-Host ""

# Launch browser after short delay
if (-not $NoBrowser) {
  Start-Job -ScriptBlock {
    param($url)
    Start-Sleep -Seconds 2
    Start-Process $url
  } -ArgumentList $url | Out-Null
  Write-Host " [INFO] Browser will open automatically at $url" -ForegroundColor Gray
  Write-Host ""
}
else {
  Write-Host " [INFO] Navigate to $url in your browser" -ForegroundColor Gray
  Write-Host ""
}

# Run web server (blocking)
& $webScript -Port $Port -ListenAddress "localhost"
