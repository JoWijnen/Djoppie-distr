New-Item -ItemType Directory -Path "C:\ProgramData\DistCtl" -Force | Out-Null

# Copy Agent-Enforce.ps1 to ProgramData (place it there via Intune/Win32 app ideally)
# Example assumes you already placed Agent-Enforce.ps1 in C:\ProgramData\DistCtl\
$agentPath = "C:\ProgramData\DistCtl\Agent-Enforce.ps1"
if (!(Test-Path $agentPath)) {
  throw "Agent script not found at $agentPath. Copy scripts\Agent-Enforce.ps1 to that location first."
}

$action    = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File $agentPath"
$trigger   = New-ScheduledTaskTrigger -AtStartup
$principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -RunLevel Highest

Register-ScheduledTask -TaskName "DistCtl-EnforceOnBoot" -Action $action -Trigger $trigger -Principal $principal -Force
Write-Host "Scheduled task installed: DistCtl-EnforceOnBoot"
