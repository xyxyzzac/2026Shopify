$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1' })[0]
function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  $netTask.Result
}
[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataWriter,Windows.Storage.Streams,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine,Windows.Media.Ocr,ContentType=WindowsRuntime] | Out-Null
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if ($engine -eq $null) { Write-Output 'ENGINE_NULL'; exit 2 }
$dir = 'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\data\img'
$out = 'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\data\ocr-results.jsonl'
Remove-Item $out -ErrorAction SilentlyContinue
$i = 0
Get-ChildItem $dir -File | Where-Object { $_.Extension -match '\.(jpg|jpeg|png|webp)$' } | Sort-Object Name | ForEach-Object {
  $i++
  $rec = @{ file = $_.Name; text = '' }
  try {
    $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
    $ras = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
    $w = New-Object Windows.Storage.Streams.DataWriter($ras)
    $w.WriteBytes($bytes)
    $null = Await ($w.StoreAsync()) ([uint32])
    $ras.Seek(0)
    $dec = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $bmp = Await ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $res = Await ($engine.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
    $rec.text = (($res.Text -replace '\s+', ' ').Trim())
  } catch { $rec.error = $_.Exception.Message }
  (($rec | ConvertTo-Json -Compress) | Add-Content -Path $out -Encoding UTF8)
  if ($i % 100 -eq 0) { Write-Output ('progress ' + $i) }
}
Write-Output ('OCR_DONE ' + $i)
