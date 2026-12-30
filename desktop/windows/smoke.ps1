$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$setup = (Get-ChildItem out -Filter '*-Windows-x64-Setup.exe' -File | Select-Object -First 1).FullName
$prof = Join-Path $env:APPDATA 'Syntax'
if (Test-Path $prof) { throw 'Expected a fresh Syntax profile on the runner' }
$programBase = Join-Path $env:LOCALAPPDATA 'Programs'
$installed = Join-Path $programBase 'Syntax\Syntax.exe'
$env:ELECTRON_ENABLE_LOGGING = '1'
$env:ELECTRON_LOG_FILE = Join-Path $env:RUNNER_TEMP 'syntax-electron.log'
function Invoke-CheckedProcess($Exe, $Arguments, $MaxSeconds) {
  $proc = Start-Process -FilePath $Exe -ArgumentList $Arguments -PassThru
  if (!$proc.WaitForExit($MaxSeconds * 1000)) { Stop-Process -Id $proc.Id -Force; throw "$Exe timed out" }
  if ($proc.ExitCode -ne 0) { throw "$Exe exited with $($proc.ExitCode)" }
}
function Run-Smoke($Mode) {
  $arguments = @('--remote-debugging-address=127.0.0.1','--remote-debugging-port=19223')
  $app = Start-Process -FilePath $installed -ArgumentList $arguments -PassThru
  try {
    node smoke.cjs $Mode
    if ($LASTEXITCODE -ne 0) { throw 'Desktop app smoke check failed' }
  } finally {
    if (!$app.HasExited -and $app.CloseMainWindow()) { $null = $app.WaitForExit(10000) }
    if (!$app.HasExited) { Stop-Process -Id $app.Id -Force }
  }
}
./wizard.ps1 $setup
if (!(Test-Path $installed)) { throw "Installer did not create $installed" }
$desktop = [Environment]::GetFolderPath('DesktopDirectory')
$programs = [Environment]::GetFolderPath('Programs')
if (!(Test-Path (Join-Path $desktop 'Syntax.lnk')) -or !(Test-Path (Join-Path $programs 'Syntax.lnk'))) { throw 'Installer did not create both shortcuts' }
Run-Smoke 'clean'
Run-Smoke 'persist'
$uninstaller = Join-Path (Split-Path $installed) 'Uninstall Syntax.exe'
Invoke-CheckedProcess $uninstaller @('/S','/currentuser') 90
for ($i=0; $i -lt 20 -and (Test-Path $installed); $i++) { Start-Sleep -Seconds 1 }
if (Test-Path $installed) { throw 'Uninstall left Syntax.exe in place' }
if (!(Test-Path (Join-Path $prof 'Local Storage'))) { throw 'Uninstall removed the study profile' }
# NSIS removes shortcuts just after the process exits, so give them a moment.
for ($i=0; $i -lt 20 -and ((Test-Path (Join-Path $desktop 'Syntax.lnk')) -or (Test-Path (Join-Path $programs 'Syntax.lnk'))); $i++) { Start-Sleep -Milliseconds 500 }
if ((Test-Path (Join-Path $desktop 'Syntax.lnk')) -or (Test-Path (Join-Path $programs 'Syntax.lnk'))) { throw 'Uninstall left shortcuts in place' }
Get-AuthenticodeSignature -FilePath $setup | Select-Object Status, StatusMessage | Format-List
Get-FileHash -Algorithm SHA256 $setup | Format-List
