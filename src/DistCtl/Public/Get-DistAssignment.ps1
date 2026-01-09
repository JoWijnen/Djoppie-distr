function Get-DistAssignment {
  [CmdletBinding()]
  param([Parameter(Mandatory)][string]$Target)

  $p = Get-DistPaths
  $assign = Read-DistJson -Path $p.AssignmentsPath
  if (-not $assign) { return @() }
  if (-not ($assign.PSObject.Properties.Name -contains $Target)) { return @() }
  return @($assign.$Target)
}
