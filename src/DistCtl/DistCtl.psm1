$ErrorActionPreference = "Stop"

# Load Private helpers first
$private = Join-Path $PSScriptRoot "Private"
Get-ChildItem -Path $private -Filter *.ps1 -File | ForEach-Object { . $_.FullName }

# Load Public functions
$public = Join-Path $PSScriptRoot "Public"
Get-ChildItem -Path $public -Filter *.ps1 -File | ForEach-Object { . $_.FullName }
