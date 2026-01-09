# DistCtl Cheatsheet (Diepenbeek)

## Connectivity

- Test-Connection PC-0123 -Count 1
- Test-WSMan PC-0123

## Remote PowerShell

- Enter-PSSession PC-0123
- Invoke-Command -ComputerName PC-0123 -ScriptBlock { hostname; whoami }
- Invoke-Command -ComputerName PC-0123 -ScriptBlock { Get-ComputerInfo | select OsName,OsVersion }

## Services / Processes

- Invoke-Command PC-0123 { Get-Service WinRM }
- Invoke-Command PC-0123 { Restart-Service Spooler -Force }
- Invoke-Command PC-0123 { Get-Process | sort CPU -desc | select -first 10 }

## Inventory

- Get-CimInstance -ClassName Win32_ComputerSystem -ComputerName PC-0123
- Get-CimInstance -ClassName Win32_OperatingSystem -ComputerName PC-0123

## Installed software keys

- HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall
- HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall

## winget

- winget list
- winget list --id Google.Chrome --exact
- winget install --id Google.Chrome --exact --silent --accept-package-agreements --accept-source-agreements

## choco

- choco list --local-only
- choco install notepadplusplus -y --no-progress
- choco upgrade all -y --no-progress

## Reboot / Shutdown

- Restart-Computer -ComputerName PC-0123 -Force
- Stop-Computer -ComputerName PC-0123 -Force

## DistCtl CLI

- .\distctl.ps1 status PC-0123
- .\distctl.ps1 software PC-0123
- .\distctl.ps1 assign PC-0123 Core-Client
- .\distctl.ps1 assign PC-0123 IT-Tools
- .\distctl.ps1 enforce PC-0123
- .\distctl.ps1 bulk status .\targets.txt --throttle 10
- .\distctl.ps1 bulk enforce .\targets.txt --throttle 10
