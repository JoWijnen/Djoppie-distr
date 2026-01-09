# Minimal boot-time agent: runs enforce on itself using repo location (share or local path)
$RepoRoot = "\\fileserver\distctl"   # <-- PAS AAN
$Module   = Join-Path $RepoRoot "src\DistCtl\DistCtl.psd1"

New-Item -ItemType Directory -Path "C:\ProgramData\DistCtl" -Force | Out-Null

try {
  Import-Module $Module -Force
  $me = $env:COMPUTERNAME
  Invoke-DistEnforceProfile -Target $me | Out-File "C:\ProgramData\DistCtl\agent-last-run.txt" -Append
} catch {
  $_ | Out-File "C:\ProgramData\DistCtl\agent-last-error.txt" -Append
}
