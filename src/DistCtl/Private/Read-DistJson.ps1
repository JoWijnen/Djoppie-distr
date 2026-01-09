function Read-DistJson {
  param([Parameter(Mandatory)][string]$Path)

  if (!(Test-Path $Path)) { return $null }
  $raw = Get-Content $Path -Raw -Encoding UTF8
  if ([string]::IsNullOrWhiteSpace($raw)) { return $null }
  return $raw | ConvertFrom-Json
}
