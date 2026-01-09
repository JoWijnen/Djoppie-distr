function Get-DistPaths {
  $moduleRoot = Split-Path -Parent $PSScriptRoot            # ...\DistCtl
  $srcRoot    = Split-Path -Parent $moduleRoot              # ...\src
  $dataRoot   = Join-Path $srcRoot "Data"
  $profiles   = Join-Path $dataRoot "profiles"
  $logsRoot   = Join-Path (Split-Path -Parent $srcRoot) "logs" # repo\logs

  [pscustomobject]@{
    RepoRoot        = Split-Path -Parent $srcRoot
    SrcRoot         = $srcRoot
    DataRoot        = $dataRoot
    ProfilesRoot    = $profiles
    PackagesPath    = Join-Path $dataRoot "packages.json"
    AssignmentsPath = Join-Path $dataRoot "assignments.json"
    LogsRoot        = $logsRoot
  }
}
