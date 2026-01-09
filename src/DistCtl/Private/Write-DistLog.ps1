function Write-DistLog {
  param(
    [Parameter(Mandatory)][string]$Action,
    [string]$Target,
    [hashtable]$Data
  )

  $p = Get-DistPaths
  if (!(Test-Path $p.LogsRoot)) { New-Item -ItemType Directory -Path $p.LogsRoot -Force | Out-Null }

  $stamp = (Get-Date).ToString("yyyyMMdd")
  $file = Join-Path $p.LogsRoot "distctl-$stamp.jsonl"

  $entry = [ordered]@{
    ts     = (Get-Date).ToString("o")
    action = $Action
    target = $Target
    data   = $Data
    user   = "$env:USERDOMAIN\$env:USERNAME"
  }

  ($entry | ConvertTo-Json -Depth 10 -Compress) + "`n" | Add-Content -Path $file -Encoding UTF8
}
