function Get-DistInstalledSoftware {
  [CmdletBinding()]
  param([Parameter(Mandatory)][string]$Target)

  $sb = {
    $paths = @(
      "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*",
      "HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*"
    )

    $items = foreach ($p in $paths) {
      Get-ItemProperty $p -ErrorAction SilentlyContinue |
        Where-Object { $_.DisplayName -and $_.DisplayName.Trim() -ne "" } |
        Select-Object @{
          n="Name"; e={$_.DisplayName}
        }, @{
          n="Version"; e={$_.DisplayVersion}
        }, @{
          n="Publisher"; e={$_.Publisher}
        }, @{
          n="InstallDate"; e={$_.InstallDate}
        }
    }

    $items | Sort-Object Name -Unique
  }

  Write-DistLog -Action "software" -Target $Target -Data @{}
  Invoke-DistRemote -Target $Target -ScriptBlock $sb
}
