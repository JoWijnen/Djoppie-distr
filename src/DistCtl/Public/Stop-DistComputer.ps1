function Stop-DistComputer {
  [CmdletBinding()]
  param([Parameter(Mandatory)][string]$Target, [switch]$Force)

  Write-DistLog -Action "shutdown" -Target $Target -Data @{ force = [bool]$Force }

  $sb = { param($force) Stop-Computer -Force:$force -ErrorAction Stop }
  Invoke-DistRemote -Target $Target -ScriptBlock $sb -ArgumentList @([bool]$Force) | Out-Null
}
