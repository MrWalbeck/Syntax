param([Parameter(Mandatory)][string]$Setup)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public static class SyntaxQaWindow {
    [StructLayout(LayoutKind.Sequential)]
    public struct Rect { public int Left,Top,Right,Bottom; }
    private delegate bool Enumerator(IntPtr handle, IntPtr data);
    [DllImport("user32.dll")] private static extern bool EnumWindows(Enumerator callback,IntPtr data);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr handle,out uint process);
    [DllImport("user32.dll")] public static extern bool IsWindowEnabled(IntPtr handle);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr handle);
    [DllImport("user32.dll")] public static extern IntPtr GetDlgItem(IntPtr handle,int childId);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] private static extern IntPtr SendMessageTimeout(IntPtr handle,uint msg,IntPtr size,StringBuilder buffer,uint flags,uint timeout,out IntPtr result);
    [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr handle,uint message,IntPtr wParam,IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr handle,out Rect rect);
    [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr handle,IntPtr hdc,uint flags);
    public static IntPtr[] WindowsFor(uint pid) {
        var results = new List<IntPtr>();
        EnumWindows((handle,data) => {uint owner; GetWindowThreadProcessId(handle,out owner); if(owner == pid) results.Add(handle); return true;},IntPtr.Zero);
        return results.ToArray();
    }
    public static string Caption(IntPtr handle) {
        var text = new StringBuilder(512); IntPtr result;
        SendMessageTimeout(handle,0x000D,(IntPtr)text.Capacity,text,2,600,out result);
        return text.ToString();
    }
}
'@
$process = Start-Process -FilePath $Setup -PassThru
$bitmapFolder = New-Item -Path 'qa-output' -ItemType Directory -Force
function Find-Button($ExactLabel, $MaxSeconds=30) {
  $until = [DateTime]::UtcNow.AddSeconds($MaxSeconds)
  $seen = ''
  while ([DateTime]::UtcNow -lt $until) {
    if ($process.HasExited) { throw "Setup exited before showing $ExactLabel" }
    foreach ($handle in [SyntaxQaWindow]::WindowsFor([uint32]$process.Id)) {
      $button = [SyntaxQaWindow]::GetDlgItem($handle,1)
      if ($button -eq [IntPtr]::Zero) { continue }
      $name = ([SyntaxQaWindow]::Caption($button) -replace '&','' -replace '[<>]','').Trim()
      $visible = [SyntaxQaWindow]::IsWindowVisible($handle)
      $enabled = [SyntaxQaWindow]::IsWindowEnabled($button)
      $seen = "title=$([SyntaxQaWindow]::Caption($handle)) button=$name visible=$visible enabled=$enabled"
      if ($name -eq $ExactLabel -and $enabled) { return @{ handle=$handle; button=$button } }
    }
    Start-Sleep -Milliseconds 400
  }
  throw "Setup did not show enabled $ExactLabel. Last observed: $seen"
}
function Snap-Wizard($Label,$Handle) {
  $rect = [SyntaxQaWindow+Rect]::new()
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
  if (![SyntaxQaWindow]::PostMessage($Button.handle,0x0111,[IntPtr]1,$Button.button)) { throw 'Could not press Setup button' }
  Start-Sleep -Milliseconds 650
}
try {
  $next = Find-Button 'Next'
  Snap-Wizard 'Welcome' $next.handle
  Invoke-Button $next
  $next = Find-Button 'Next'
  Invoke-Button $next
  $install = Find-Button 'Install'
  Snap-Wizard 'Install' $install.handle
  Invoke-Button $install
  $finish = Find-Button 'Finish' 120
  Snap-Wizard 'Finish' $finish.handle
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
