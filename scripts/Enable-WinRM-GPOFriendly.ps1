Enable-PSRemoting -Force
Set-Service WinRM -StartupType Automatic
Enable-NetFirewallRule -DisplayGroup "Windows Remote Management"

# Optional: timeouts for longer installs
winrm set winrm/config @{MaxTimeoutms="1800000"} | Out-Null
winrm set winrm/config/winrs @{MaxMemoryPerShellMB="1024"} | Out-Null

Write-Host "WinRM enabled and firewall rules applied."
