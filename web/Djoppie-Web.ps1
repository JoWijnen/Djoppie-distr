#requires -Version 5.1
<#
.SYNOPSIS
  Djoppie Web Dashboard - Modern web interface for DistCtl
.DESCRIPTION
  Lightweight HTTP server providing a web UI for managing software distribution
#>

param(
  [string]$Port = "8080",
  [string]$ListenAddress = "localhost"
)

$ErrorActionPreference = "Stop"

# Load DistCtl module
$root = Split-Path -Parent $PSScriptRoot
Import-Module (Join-Path $root "src\DistCtl\DistCtl.psd1") -Force

Write-Host ""
Write-Host "  ____  _                   _      " -ForegroundColor Cyan
Write-Host " |  _ \(_) ___  _ __  _ __ (_) ___ " -ForegroundColor Cyan
Write-Host " | | | | |/ _ \| '_ \| '_ \| |/ _ \" -ForegroundColor Cyan
Write-Host " | |_| | | (_) | |_) | |_) | |  __/" -ForegroundColor Cyan
Write-Host " |____// |\___/| .__/| .__/|_|\___|" -ForegroundColor Cyan
Write-Host "     |__/      |_|   |_|            " -ForegroundColor Cyan
Write-Host ""
Write-Host " Web Dashboard - Diepenbeek Software Distribution" -ForegroundColor Yellow
Write-Host ""

# Create HTTP listener
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://${ListenAddress}:${Port}/")
$listener.Start()

Write-Host " [OK] Server started at http://${ListenAddress}:${Port}/" -ForegroundColor Green
Write-Host " [INFO] Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""

function Get-ContentType {
  param([string]$Path)

  switch -Regex ($Path) {
    '\.html?$' { 'text/html; charset=utf-8' }
    '\.css$' { 'text/css; charset=utf-8' }
    '\.js$' { 'application/javascript; charset=utf-8' }
    '\.json$' { 'application/json; charset=utf-8' }
    '\.png$' { 'image/png' }
    '\.jpg$' { 'image/jpeg' }
    '\.svg$' { 'image/svg+xml' }
    '\.ico$' { 'image/x-icon' }
    default { 'text/plain; charset=utf-8' }
  }
}

function Send-Response {
  param(
    [System.Net.HttpListenerContext]$Context,
    [string]$Content,
    [int]$StatusCode = 200,
    [string]$ContentType = 'text/html; charset=utf-8'
  )

  $Context.Response.StatusCode = $StatusCode
  $Context.Response.ContentType = $ContentType
  $buffer = [System.Text.Encoding]::UTF8.GetBytes($Content)
  $Context.Response.ContentLength64 = $buffer.Length
  $Context.Response.OutputStream.Write($buffer, 0, $buffer.Length)
  $Context.Response.Close()
}

function Invoke-ApiRequest {
  param(
    [System.Net.HttpListenerContext]$Context,
    [string]$Path
  )

  try {
    switch -Regex ($Path) {

      '^/api/profiles$' {
        $profiles = Get-DistProfile -List
        $json = $profiles | ConvertTo-Json -Depth 10
        Send-Response -Context $Context -Content $json -ContentType 'application/json'
      }

      '^/api/profile/(.+)$' {
        $name = $Matches[1]
        $distProfile = Get-DistProfile -Name $name
        $json = $distProfile | ConvertTo-Json -Depth 10
        Send-Response -Context $Context -Content $json -ContentType 'application/json'
      }

      '^/api/assignments/(.+)$' {
        $target = $Matches[1]
        $assignments = Get-DistAssignment -Target $target
        $json = @{ target = $target; profiles = $assignments } | ConvertTo-Json -Depth 10
        Send-Response -Context $Context -Content $json -ContentType 'application/json'
      }

      '^/api/status/(.+)$' {
        $target = $Matches[1]
        $status = Test-DistOnline -Target $target -Detailed
        $json = $status | ConvertTo-Json -Depth 10
        Send-Response -Context $Context -Content $json -ContentType 'application/json'
      }

      '^/api/software/(.+)$' {
        $target = $Matches[1]
        $software = Get-DistInstalledSoftware -Target $target
        $json = $software | ConvertTo-Json -Depth 10
        Send-Response -Context $Context -Content $json -ContentType 'application/json'
      }

      '^/api/assign$' {
        if ($Context.Request.HttpMethod -eq 'POST') {
          $reader = New-Object System.IO.StreamReader($Context.Request.InputStream)
          $body = $reader.ReadToEnd() | ConvertFrom-Json
          Add-DistAssignment -Target $body.target -ProfileName $body.profile
          $json = @{ success = $true; message = "Assigned $($body.profile) to $($body.target)" } | ConvertTo-Json
          Send-Response -Context $Context -Content $json -ContentType 'application/json'
        }
      }

      '^/api/unassign$' {
        if ($Context.Request.HttpMethod -eq 'POST') {
          $reader = New-Object System.IO.StreamReader($Context.Request.InputStream)
          $body = $reader.ReadToEnd() | ConvertFrom-Json
          Remove-DistAssignment -Target $body.target -ProfileName $body.profile
          $json = @{ success = $true; message = "Unassigned $($body.profile) from $($body.target)" } | ConvertTo-Json
          Send-Response -Context $Context -Content $json -ContentType 'application/json'
        }
      }

      '^/api/enforce/(.+)$' {
        $target = $Matches[1]
        $result = Invoke-DistEnforceProfile -Target $target
        $json = $result | ConvertTo-Json -Depth 10
        Send-Response -Context $Context -Content $json -ContentType 'application/json'
      }

      '^/api/assignments-all$' {
        $p = Get-DistPaths
        $assignments = Read-DistJson -Path $p.AssignmentsPath
        if (-not $assignments) { $assignments = @{} }
        $json = $assignments | ConvertTo-Json -Depth 10
        Send-Response -Context $Context -Content $json -ContentType 'application/json'
      }

      default {
        Send-Response -Context $Context -Content '{"error":"Not found"}' -StatusCode 404 -ContentType 'application/json'
      }
    }
  }
  catch {
    $errorResponse = @{ error = $_.Exception.Message } | ConvertTo-Json
    Send-Response -Context $Context -Content $errorResponse -StatusCode 500 -ContentType 'application/json'
  }
}

# Main request loop
try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $path = $request.Url.LocalPath

    Write-Host "[$(Get-Date -Format 'HH:mm:ss')] $($request.HttpMethod) $path" -ForegroundColor Gray

    # Handle API requests
    if ($path -match '^/api/') {
      Handle-ApiRequest -Context $context -Path $path
      continue
    }

    # Serve static files
    if ($path -eq '/' -or $path -eq '/index.html') {
      $path = '/index.html'
    }

    $filePath = Join-Path $PSScriptRoot $path.TrimStart('/')

    if (Test-Path $filePath -PathType Leaf) {
      $content = Get-Content $filePath -Raw -Encoding UTF8
      $contentType = Get-ContentType -Path $filePath
      Send-Response -Context $context -Content $content -ContentType $contentType
    }
    else {
      Send-Response -Context $context -Content "404 - Not Found" -StatusCode 404
    }
  }
}
finally {
  $listener.Stop()
  $listener.Close()
  Write-Host ""
  Write-Host " [INFO] Server stopped" -ForegroundColor Yellow
}
