param([Parameter(Mandatory)][string]$Setup)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes,System.Drawing
Add-Type -ReferencedAssemblies System.Drawing.Common -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class SyntaxQaWindow {
    [StructLayout(LayoutKind.Sequential)]
    public struct Rect { public int Left,Top,Right,Bottom; }
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr handle,out Rect rect);
    [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr handle,IntPtr hdc,uint flags);
}
'@
$process = Start-Process -FilePath $Setup -PassThru
$bitmapFolder = New-Item -Path 'qa-output' -ItemType Directory -Force
function Find-Button($ExactLabel, $MaxSeconds=20) {
  $until = [DateTime]::UtcNow.AddSeconds($MaxSeconds)
  while ([DateTime]::UtcNow -lt $until) {
    $process.Refresh()
    if ($process.HasExited) { throw "Setup exited before showing $ExactLabel" }
    if ($process.MainWindowHandle -ne [IntPtr]::Zero) {
      $root = [Windows.Automation.AutomationElement]::FromHandle($process.MainWindowHandle)
      $condition = [Windows.Automation.PropertyCondition]::new([Windows.Automation.AutomationElement]::ControlTypeProperty,[Windows.Automation.ControlType]::Button)
      foreach ($button in $root.FindAll([Windows.Automation.TreeScope]::Descendants,$condition)) {
        $props = $button.Current
        if ($props.IsEnabled -and !$props.IsOffscreen -and ($props.Name -replace '&','' -replace '[<>]','').Trim() -eq $ExactLabel) { return $button }
      }
    }
    Start-Sleep -Milliseconds 400
  }
  throw "Setup did not show an enabled $ExactLabel button"
}
function Snap-Wizard($Label) {
  $rect = [SyntaxQaWindow+Rect]::new()
  $handle = $process.MainWindowHandle
  if (![SyntaxQaWindow]::GetWindowRect($handle,[ref]$rect)) { throw 'Could not size the Setup window' }
  $bmp = [System.Drawing.Bitmap]::new(($rect.Right-$rect.Left),($rect.Bottom-$rect.Top));
  $canvas = [System.Drawing.Graphics]::FromImage($bmp)
  $dc = $canvas.GetHdc()
  try {
    if (![SyntaxQaWindow]::PrintWindow($handle,$dc,2)) { throw 'Could not capture the native Setup window' }
  } finally { $canvas.ReleaseHdc($dc); $canvas.Dispose() }
  try { $bmp.Save((Join-Path $bitmapFolder.FullName "Syntax-Windows-Setup-$Label.png"),[System.Drawing.Imaging.ImageFormat]::Png) }
  finally { $bmp.Dispose() }
}
function Invoke-Button($Button) {
  $Button.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke()
  Start-Sleep -Milliseconds 650
}
try {
  $next = Find-Button 'Next'
  Snap-Wizard 'Welcome'
  Invoke-Button $next
  $next = Find-Button 'Next'
  Invoke-Button $next
  $install = Find-Button 'Install'
  Snap-Wizard 'Install'
  Invoke-Button $install
  $finish = Find-Button 'Finish' 120
  Snap-Wizard 'Finish'
  Invoke-Button $finish
  if (!$process.WaitForExit(25000) -or $process.ExitCode -ne 0) { throw 'Setup did not finish cleanly' }
  for ($i=0;$i -lt 30;$i++) {
    $app = Get-Process -Name Syntax -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero } | Select-Object -First 1
    if ($app) { break }
    Start-Sleep -Milliseconds 500
  }
  if (!$app) { throw 'Finish did not open the app' }
  $null = $app.CloseMainWindow()
  if (!$app.WaitForExit(12000)) { throw 'Syntax did not close after Finish test' }
  Write-Host 'Native Setup passed: Welcome, Next, Install, Finish, then Syntax opened.'
} finally {
  if (!$process.HasExited) { Stop-Process -Id $process.Id -Force }
}
