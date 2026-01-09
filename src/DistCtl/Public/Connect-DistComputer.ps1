function Connect-DistComputer {
  [CmdletBinding()]
  param([Parameter(Mandatory)][string]$Target)

  Write-DistLog -Action "connect" -Target $Target -Data @{ tool = "mstsc" }
  Start-Process "mstsc.exe" -ArgumentList "/v:$Target"
}
