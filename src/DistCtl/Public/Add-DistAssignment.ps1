function Add-DistAssignment {
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][string]$Target,
    [Parameter(Mandatory)][string]$ProfileName
  )

  $p = Get-DistPaths
  $assign = Read-DistJson -Path $p.AssignmentsPath
  if (-not $assign) { $assign = [pscustomobject]@{} }

  # Ensure array
  if (-not $assign.PSObject.Properties.Name -contains $Target) {
    $assign | Add-Member -NotePropertyName $Target -NotePropertyValue @() -Force
  }

  if ($assign.$Target -notcontains $ProfileName) {
    $assign.$Target += $ProfileName
    Write-DistLog -Action "assign" -Target $Target -Data @{ profile = $ProfileName }
  }

  Write-DistJson -Path $p.AssignmentsPath -Object $assign -Depth 10
  Write-Host "Assigned $Target -> $ProfileName"
}
