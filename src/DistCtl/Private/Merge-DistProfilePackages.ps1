function Merge-DistProfilePackages {
  param(
    [Parameter(Mandatory)][string[]]$ProfileNames
  )

  $p = Get-DistPaths
  $all = New-Object System.Collections.Generic.List[string]

  foreach ($name in $ProfileNames) {
    $path = Join-Path $p.ProfilesRoot "$name.json"
    if (!(Test-Path $path)) { throw "Profile not found: $name ($path)" }
    $prof = Read-DistJson -Path $path
    foreach ($pkg in $prof.packages) { $all.Add([string]$pkg) }
  }

  $all | Sort-Object -Unique
}
