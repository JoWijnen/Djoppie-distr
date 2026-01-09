function Get-DistProfile {
  [CmdletBinding(DefaultParameterSetName="List")]
  param(
    [Parameter(ParameterSetName="List")][switch]$List,
    [Parameter(ParameterSetName="One", Mandatory)][string]$Name
  )

  $p = Get-DistPaths

  if ($PSCmdlet.ParameterSetName -eq "List") {
    Get-ChildItem -Path $p.ProfilesRoot -Filter *.json -File |
      ForEach-Object {
        $obj = Read-DistJson -Path $_.FullName
        [pscustomobject]@{
          Name = $obj.name
          Type = $obj.type
          Packages = ($obj.packages | Measure-Object).Count
        }
      }
    return
  }

  $path = Join-Path $p.ProfilesRoot "$Name.json"
  if (!(Test-Path $path)) { throw "Profile not found: $Name" }
  Read-DistJson -Path $path
}
