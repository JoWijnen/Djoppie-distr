function Restart-DistComputer {
  [CmdletBinding()]
  param([Parameter(Mandatory)][string]$Target, [switch]$Force)

  Write-DistLog -Action "reboot" -Target $Target -Data @{ force = [bool]$Force }

  $sb = { param($force) Restart-Computer -Force:$force -ErrorAction Stop }
  Invoke-DistRemote -Target $Target -ScriptBlock $sb -ArgumentList @([bool]$Force) | Out-Null
}
