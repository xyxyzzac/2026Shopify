param([string]$Dir, [string]$Out, [double]$Scale = 2.0)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1' })[0]
function Await($WinRtTask, $ResultType) { $asTask = $asTaskGeneric.MakeGenericMethod($ResultType); $netTask = $asTask.Invoke($null, @($WinRtTask)); $netTask.Wait(-1) | Out-Null; $netTask.Result }
[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataWriter,Windows.Storage.Streams,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapTransform,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine,Windows.Media.Ocr,ContentType=WindowsRuntime] | Out-Null
$engine=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
$results = New-Object System.Collections.ArrayList
$files = Get-ChildItem $Dir -File | Where-Object { $_.Extension -match '\.(png|jpg|jpeg|webp)$' } | Sort-Object Name
foreach ($f in $files) {
  $rec = [ordered]@{ file=$f.Name; width=0; height=0; scale=$Scale; words=@(); error=$null }
  try {
    $bytes=[System.IO.File]::ReadAllBytes($f.FullName)
    $ras=New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
    $w=New-Object Windows.Storage.Streams.DataWriter($ras); $w.WriteBytes($bytes); $null=Await ($w.StoreAsync()) ([uint32]); $ras.Seek(0)
    $dec=Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $tr=New-Object Windows.Graphics.Imaging.BitmapTransform
    $tr.ScaledWidth=[uint32][math]::Round($dec.PixelWidth * $Scale)
    $tr.ScaledHeight=[uint32][math]::Round($dec.PixelHeight * $Scale)
    $tr.InterpolationMode=[Windows.Graphics.Imaging.BitmapInterpolationMode]::Fant
    $bmp=Await ($dec.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8, [Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied, $tr, [Windows.Graphics.Imaging.ExifOrientationMode]::IgnoreExifOrientation, [Windows.Graphics.Imaging.ColorManagementMode]::DoNotColorManage)) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $res=Await ($engine.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
    $rec.width=$dec.PixelWidth; $rec.height=$dec.PixelHeight
    $words = New-Object System.Collections.ArrayList
    foreach ($line in $res.Lines) { foreach ($word in $line.Words) {
      $r = $word.BoundingRect
      [void]$words.Add([ordered]@{ t=$word.Text; line=$line.Text; x=[math]::Round($r.X,1); y=[math]::Round($r.Y,1); w=[math]::Round($r.Width,1); h=[math]::Round($r.Height,1) })
    } }
    $rec.words = $words
  } catch { $rec.error = $_.Exception.Message }
  [void]$results.Add([pscustomobject]$rec)
  Write-Host ('done ' + $f.Name + ' words=' + $rec.words.Count)
}
$results | ConvertTo-Json -Depth 6 | Out-File -FilePath $Out -Encoding UTF8
Write-Host ('saved ' + $Out)
