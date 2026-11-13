param([int]$Offset = 0, [int]$Modulo = 4, [int]$Scale = 2)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1' })[0]
function Await($WinRtTask, $ResultType) { $asTask = $asTaskGeneric.MakeGenericMethod($ResultType); $netTask = $asTask.Invoke($null, @($WinRtTask)); $netTask.Wait(-1) | Out-Null; $netTask.Result }
[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataWriter,Windows.Storage.Streams,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapTransform,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapPixelFormat,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapAlphaMode,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.ExifOrientationMode,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.ColorManagementMode,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine,Windows.Media.Ocr,ContentType=WindowsRuntime] | Out-Null
$engine=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
$dir='C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\data\img'
$out='C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\data\ocr-up2-part'+$Offset+'.jsonl'
Remove-Item $out -ErrorAction SilentlyContinue
$files = Get-ChildItem $dir -File | Where-Object { $_.Extension -match '\.(jpg|jpeg|png|webp)$' } | Sort-Object Name
$i=0; $n=0
foreach ($f in $files) {
  if (($i % $Modulo) -ne $Offset) { $i++; continue }
  $i++; $n++
  $rec=@{file=$f.Name; text=''}
  try {
    $bytes=[System.IO.File]::ReadAllBytes($f.FullName)
    $ras=New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
    $w=New-Object Windows.Storage.Streams.DataWriter($ras); $w.WriteBytes($bytes); $null=Await ($w.StoreAsync()) ([uint32]); $ras.Seek(0)
    $dec=Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $tr=New-Object Windows.Graphics.Imaging.BitmapTransform
    $tr.ScaledWidth=[uint32]($dec.PixelWidth * $Scale)
    $tr.ScaledHeight=[uint32]($dec.PixelHeight * $Scale)
    $tr.InterpolationMode=[Windows.Graphics.Imaging.BitmapInterpolationMode]::Fant
    $bmp=Await ($dec.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8, [Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied, $tr, [Windows.Graphics.Imaging.ExifOrientationMode]::IgnoreExifOrientation, [Windows.Graphics.Imaging.ColorManagementMode]::DoNotColorManage)) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $res=Await ($engine.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
    $rec.text=(($res.Text -replace '\s+',' ').Trim())
  } catch { $rec.error=$_.Exception.Message }
  (($rec | ConvertTo-Json -Compress) | Add-Content -Path $out -Encoding UTF8)
  if ($n % 50 -eq 0) { Write-Output ('worker' + $Offset + ' progress ' + $n) }
}
Write-Output ('WORKER' + $Offset + ' DONE ' + $n)
