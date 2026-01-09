function Invoke-DistRemote {
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][string]$Target,
    [Parameter(Mandatory)][scriptblock]$ScriptBlock,
    [object[]]$ArgumentList
  )

  Write-DistLog -Action "exec" -Target $Target -Data @{ script = $ScriptBlock.ToString() }

  Invoke-Command -ComputerName $Target -ScriptBlock $ScriptBlock -ArgumentList $ArgumentList -ErrorAction Stop
}
