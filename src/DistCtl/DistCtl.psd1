@{
  RootModule        = 'DistCtl.psm1'
  ModuleVersion     = '0.1.0'
  GUID              = 'b2f5f2b7-2a65-4e4f-9e42-6d45c2f2d2d1'
  Author            = 'Diepenbeek IT'
  CompanyName       = 'Gemeente Diepenbeek'
  PowerShellVersion = '5.1'
  FunctionsToExport = @(
    'Test-DistOnline',
    'Invoke-DistRemote',
    'Get-DistInstalledSoftware',
    'Restart-DistComputer',
    'Stop-DistComputer',
    'Connect-DistComputer',
    'Get-DistProfile',
    'Add-DistAssignment',
    'Remove-DistAssignment',
    'Get-DistAssignment',
    'Invoke-DistEnforceProfile',
    'Invoke-DistBulk'
  )
  PrivateData = @{
    PSData = @{
      Tags = @('WinRM','SoftwareDistribution','Winget','Chocolatey','CLI')
    }
  }
}
