param(
  [Parameter(Position=0)][string]$Command,
  [Parameter(ValueFromRemainingArguments=$true)][string[]]$Args
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Import-Module (Join-Path $root "src\DistCtl\DistCtl.psd1") -Force

function Show-Help {
  Write-Host ""
  Write-Host "DistCtl usage:"
  Write-Host "  .\distctl.ps1 ping <HOST>"
  Write-Host "  .\distctl.ps1 status <HOST>"
  Write-Host "  .\distctl.ps1 software <HOST>"
  Write-Host "  .\distctl.ps1 exec <HOST> -- ""<PowerShell command>"""
  Write-Host "  .\distctl.ps1 reboot <HOST> [--force]"
  Write-Host "  .\distctl.ps1 shutdown <HOST> [--force]"
  Write-Host "  .\distctl.ps1 connect <HOST>"
  Write-Host ""
  Write-Host "Profiles:"
  Write-Host "  .\distctl.ps1 profile list"
  Write-Host "  .\distctl.ps1 profile show <PROFILE>"
  Write-Host ""
  Write-Host "Assignments:"
  Write-Host "  .\distctl.ps1 assign <HOST> <PROFILE>"
  Write-Host "  .\distctl.ps1 unassign <HOST> <PROFILE>"
  Write-Host "  .\distctl.ps1 assigned <HOST>"
  Write-Host ""
  Write-Host "Enforce:"
  Write-Host "  .\distctl.ps1 enforce <HOST>"
  Write-Host ""
  Write-Host "Bulk:"
  Write-Host "  .\distctl.ps1 bulk status <targets.txt> [--throttle 10]"
  Write-Host "  .\distctl.ps1 bulk enforce <targets.txt> [--throttle 10]"
  Write-Host ""
}

if (-not $Command) { Show-Help; exit 0 }

switch ($Command.ToLowerInvariant()) {

  "ping" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    Test-DistOnline -Target $Args[0] | Out-Host
  }

  "status" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    Test-DistOnline -Target $Args[0] -Detailed | Format-Table -AutoSize
  }

  "software" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    Get-DistInstalledSoftware -Target $Args[0] | Sort-Object Name | Format-Table -AutoSize
  }

  "exec" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    $target = $Args[0]
    $cmdIndex = [Array]::IndexOf($Args, "--")
    if ($cmdIndex -lt 0 -or -not $Args[$cmdIndex + 1]) {
      throw "Use: .\distctl.ps1 exec <HOST> -- ""<PowerShell command>"""
    }
    $ps = $Args[$cmdIndex + 1]
    Invoke-DistRemote -Target $target -ScriptBlock ([scriptblock]::Create($ps))
  }

  "reboot" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    $force = $Args -contains "--force"
    Restart-DistComputer -Target $Args[0] -Force:$force
  }

  "shutdown" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    $force = $Args -contains "--force"
    Stop-DistComputer -Target $Args[0] -Force:$force
  }

  "connect" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    Connect-DistComputer -Target $Args[0]
  }

  "profile" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    $sub = $Args[0].ToLowerInvariant()
    if ($sub -eq "list") {
      Get-DistProfile -List | Format-Table -AutoSize
    } elseif ($sub -eq "show") {
      if (-not $Args[1]) { throw "Use: .\distctl.ps1 profile show <PROFILE>" }
      Get-DistProfile -Name $Args[1] | ConvertTo-Json -Depth 10
    } else {
      Show-Help
    }
  }

  "assign" {
    if (-not $Args[0] -or -not $Args[1]) { Show-Help; exit 1 }
    Add-DistAssignment -Target $Args[0] -ProfileName $Args[1]
  }

  "unassign" {
    if (-not $Args[0] -or -not $Args[1]) { Show-Help; exit 1 }
    Remove-DistAssignment -Target $Args[0] -ProfileName $Args[1]
  }

  "assigned" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    Get-DistAssignment -Target $Args[0] | ConvertTo-Json -Depth 10
  }

  "enforce" {
    if (-not $Args[0]) { Show-Help; exit 1 }
    Invoke-DistEnforceProfile -Target $Args[0] | Format-Table -AutoSize
  }

  "bulk" {
    if (-not $Args[0] -or -not $Args[1]) { Show-Help; exit 1 }
    $action = $Args[0].ToLowerInvariant()
    $file = $Args[1]
    $th = 10
    $thIndex = [Array]::IndexOf($Args, "--throttle")
    if ($thIndex -ge 0 -and $Args[$thIndex + 1]) { $th = [int]$Args[$thIndex + 1] }

    if ($action -eq "status") {
      Invoke-DistBulk -TargetsFile $file -Throttle $th -Script {
        param($t) Test-DistOnline -Target $t -Detailed
      } | Format-Table -AutoSize
    }
    elseif ($action -eq "enforce") {
      Invoke-DistBulk -TargetsFile $file -Throttle $th -Script {
        param($t) Invoke-DistEnforceProfile -Target $t
      } | Format-Table -AutoSize
    }
    else {
      throw "Unknown bulk action. Use: status|enforce"
    }
  }

  default { Show-Help }
}
