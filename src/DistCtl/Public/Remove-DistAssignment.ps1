function Remove-DistAssignment {
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][string]$Target,
    [Parameter(Mandatory)][string]$ProfileName
  )

  $p = Get-DistPaths
  $assign = Read-DistJson -Path $p.AssignmentsPath
  if (-not $assign) { throw "No assignments.json found/loaded." }

  if (-not ($assign.PSObject.Properties.Name -contains $Target)) {
    Write-Host "No assignments for $Target"
    return
  }

  $new = @($assign.$Target | Where-Object { $_ -ne $ProfileName })
  $assign | Add-Member -NotePropertyName $Target -NotePropertyValue $new -Force

  Write-DistLog -Action "unassign" -Target $Target -Data @{ profile = $ProfileName }
  Write-DistJson -Path $p.AssignmentsPath -Object $assign -Depth 10
  Write-Host "Unassigned $Target -> $ProfileName"
}
