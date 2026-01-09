function Invoke-DistBulk {
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][string]$TargetsFile,
    [int]$Throttle = 10,
    [Parameter(Mandatory)][scriptblock]$Script
  )

  if (!(Test-Path $TargetsFile)) { throw "Targets file not found: $TargetsFile" }

  $targets = Get-Content $TargetsFile | Where-Object { $_ -and $_.Trim() -ne "" } | ForEach-Object { $_.Trim() }
  if ($targets.Count -eq 0) { return @() }

  # Parallel only in PS7; fallback sequential in 5.1
  if ($PSVersionTable.PSVersion.Major -ge 7) {
    $targets | ForEach-Object -Parallel {
      param($t, $sb)
      & $sb $t
    } -ThrottleLimit $Throttle -ArgumentList $Script
  } else {
    foreach ($t in $targets) { & $Script $t }
  }
}
