function Test-DistOnline {
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][string]$Target,
    [switch]$Detailed
  )

  $ping = Test-Connection -ComputerName $Target -Count 1 -Quiet -ErrorAction SilentlyContinue

  if (-not $Detailed) {
    Write-DistLog -Action "ping" -Target $Target -Data @{ ping = $ping }
    return $ping
  }

  $winrm = $false
  $err = $null
  try {
    Test-WSMan -ComputerName $Target -ErrorAction Stop | Out-Null
    $winrm = $true
  } catch {
    $err = $_.Exception.Message
  }

  $obj = [pscustomobject]@{
    Target = $Target
    Ping   = $ping
    WinRM  = $winrm
    Error  = $err
  }

  Write-DistLog -Action "status" -Target $Target -Data @{ ping = $ping; winrm = $winrm; error = $err }
  $obj
}
