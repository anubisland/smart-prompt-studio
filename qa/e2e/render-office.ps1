# Renders every QA_DIR\out\*.pptx and *.docx with the installed PowerPoint and
# Word, so a person can look at what users will actually see. Produces one
# contact sheet per deck (sheet-<name>.png) and page images per document.
# Usage:  powershell -File qa\e2e\render-office.ps1 -QaDir <dir>
param([Parameter(Mandatory = $true)][string]$QaDir)

$out = Join-Path $QaDir 'out'
Add-Type -AssemblyName System.Drawing

function New-ContactSheet([string]$folder, [string]$target) {
  $files = Get-ChildItem $folder -Filter *.PNG | Sort-Object { [int]($_.BaseName -replace '\D', '') }
  if (-not $files) { return }
  $cols = 3; $tw = 700; $th = 394; $rows = [Math]::Ceiling($files.Count / $cols)
  $bmp = New-Object System.Drawing.Bitmap ($cols * $tw), ($rows * $th)
  $g = [System.Drawing.Graphics]::FromImage($bmp); $g.Clear([System.Drawing.Color]::Gray)
  $i = 0
  foreach ($f in $files) {
    $img = [System.Drawing.Image]::FromFile($f.FullName)
    $g.DrawImage($img, ($i % $cols) * $tw + 2, [Math]::Floor($i / $cols) * $th + 2, $tw - 4, $th - 4)
    $img.Dispose(); $i++
  }
  $bmp.Save($target); $g.Dispose(); $bmp.Dispose()
}

# PowerPoint: SaveCopyAs PNG (18) is more reliable than per-slide Export.
$pp = New-Object -ComObject PowerPoint.Application
try {
  Get-ChildItem "$out\*.pptx" | ForEach-Object {
    $dir = Join-Path $out "png-$($_.BaseName)"
    if (Test-Path $dir) { Remove-Item -Recurse -Force $dir }
    $pres = $pp.Presentations.Open($_.FullName, $true, $false, $false)
    $pres.SaveCopyAs($dir, 18); $pres.Close()
    New-ContactSheet $dir (Join-Path $out "sheet-$($_.BaseName).png")
  }
} finally { $pp.Quit(); [System.Runtime.InteropServices.Marshal]::ReleaseComObject($pp) | Out-Null }

# Word: export to PDF. One Word process per file, each with a time limit: a
# single long-lived instance once hung on a hidden recovery prompt and
# blocked the whole run. A file that times out is reported by name.
foreach ($doc in Get-ChildItem "$out\*.docx") {
  $pdf = Join-Path $out "$($doc.BaseName).pdf"
  $job = Start-Job -ArgumentList $doc.FullName, $pdf {
    param($in, $target)
    $w = New-Object -ComObject Word.Application; $w.Visible = $false; $w.DisplayAlerts = 0
    try { $d = $w.Documents.Open($in, $false, $true, $false); $d.ExportAsFixedFormat($target, 17); $d.Close($false) } finally { $w.Quit() }
  }
  if (-not (Wait-Job $job -Timeout 90)) { "TIMEOUT (Word): $($doc.Name)"; Stop-Job $job }
  Remove-Job $job -Force
  Get-CimInstance Win32_Process -Filter "Name='WINWORD.EXE'" | Where-Object { $_.CommandLine -like '*/Automation*' } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -Confirm:$false }
}

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asTaskA = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' })[0]
function Wait-Op($op, [Type]$t) { $m = $asTask.MakeGenericMethod($t); $task = $m.Invoke($null, @($op)); $task.Wait(); $task.Result }

$folder = Wait-Op ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($out)) ([Windows.Storage.StorageFolder])
Get-ChildItem "$out\*.pdf" | ForEach-Object {
  $file = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($_.FullName)) ([Windows.Storage.StorageFile])
  $pdf = Wait-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
  for ($p = 0; $p -lt [Math]::Min(3, $pdf.PageCount); $p++) {
    $png = Wait-Op ($folder.CreateFileAsync("doc-$($_.BaseName)-p$($p + 1).png", [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
    $stream = Wait-Op ($png.OpenAsync([Windows.Storage.FileAccessMode]::ReadWrite)) ([Windows.Storage.Streams.IRandomAccessStream])
    $asTaskA.Invoke($null, @($pdf.GetPage($p).RenderToStreamAsync($stream))).Wait(); $stream.Dispose()
  }
}
"rendered: $((Get-ChildItem "$out\sheet-*.png").Count) decks, $((Get-ChildItem "$out\doc-*.png").Count) document pages"
