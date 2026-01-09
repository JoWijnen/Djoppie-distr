function Invoke-DistEnforceProfile {
  [CmdletBinding()]
  param([Parameter(Mandatory)][string]$Target)

  $p = Get-DistPaths

  $profiles = Get-DistAssignment -Target $Target
  if (-not $profiles -or $profiles.Count -eq 0) {
    throw "No profiles assigned to $Target. Use: distctl assign $Target <Profile>"
  }

  $catalog = Read-DistJson -Path $p.PackagesPath
  if (-not $catalog) { throw "packages.json not found or empty." }

  $packages = Merge-DistProfilePackages -ProfileNames $profiles

  Write-DistLog -Action "enforce" -Target $Target -Data @{ profiles = $profiles; packages = $packages }

  $sb = {
    param($packages, $catalog)

    # Helpers inside remote session
    function Ensure-Choco {
      if (Get-Command choco -ErrorAction SilentlyContinue) { return }
      Set-ExecutionPolicy Bypass -Scope Process -Force
      [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
      iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
    }
    function Ensure-Winget {
      if (Get-Command winget -ErrorAction SilentlyContinue) { return }
      throw "winget not found on endpoint. Deploy App Installer / winget."
    }

    $results = @()

    foreach ($key in $packages) {
      $item = $catalog.$key
      if (-not $item) {
        $results += [pscustomobject]@{ Target=$env:COMPUTERNAME; Package=$key; Engine=""; Status="Unknown"; Detail="Not in catalog" }
        continue
      }

      $type = [string]$item.type
      $id   = [string]$item.id

      try {
        if ($type -eq "choco") {
          Ensure-Choco
          $out = (choco list --local-only --exact $id) -join "`n"
          if ($out -match ("^" + [regex]::Escape($id) + "\s")) {
            $results += [pscustomobject]@{ Target=$env:COMPUTERNAME; Package=$key; Engine="choco"; Status="AlreadyInstalled"; Detail=$id }
          } else {
            choco install $id -y --no-progress | Out-Null
            $results += [pscustomobject]@{ Target=$env:COMPUTERNAME; Package=$key; Engine="choco"; Status="Installed"; Detail=$id }
          }
        }
        elseif ($type -eq "winget") {
          Ensure-Winget
          $out = (winget list --id $id --exact) -join "`n"
          if ($out -match [regex]::Escape($id)) {
            $results += [pscustomobject]@{ Target=$env:COMPUTERNAME; Package=$key; Engine="winget"; Status="AlreadyInstalled"; Detail=$id }
          } else {
            winget install --id $id --exact --silent --accept-package-agreements --accept-source-agreements | Out-Null
            $results += [pscustomobject]@{ Target=$env:COMPUTERNAME; Package=$key; Engine="winget"; Status="Installed"; Detail=$id }
          }
        }
        else {
          $results += [pscustomobject]@{ Target=$env:COMPUTERNAME; Package=$key; Engine=$type; Status="Unsupported"; Detail=$id }
        }
      }
      catch {
        $results += [pscustomobject]@{ Target=$env:COMPUTERNAME; Package=$key; Engine=$type; Status="Failed"; Detail=$_.Exception.Message }
      }
    }

    $results
  }

  Invoke-DistRemote -Target $Target -ScriptBlock $sb -ArgumentList @($packages, $catalog)
}
