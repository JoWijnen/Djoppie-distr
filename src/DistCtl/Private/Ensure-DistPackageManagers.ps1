function Ensure-DistChocolatey {
  if (Get-Command choco -ErrorAction SilentlyContinue) { return }

  Set-ExecutionPolicy Bypass -Scope Process -Force
  [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
  iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
}

function Ensure-DistWinget {
  if (Get-Command winget -ErrorAction SilentlyContinue) { return }
  throw "winget not found. Install App Installer / winget via enterprise deployment."
}
