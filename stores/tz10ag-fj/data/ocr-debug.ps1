$ErrorActionPreference = 'Continue'
try {
  Add-Type -AssemblyName System.Runtime.WindowsRuntime
  Write-Output "STEP1 runtime loaded"
  $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation' + [char]96 + '1' })[0]
  Write-Output ("STEP2 astask=" + ($asTaskGeneric -ne $null))
  function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
  }
  [Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime] | Out-Null
  Write-Output "STEP3 storagefile type loaded"
  $path = 'C:\Users\zachary.liu\Desktop\6\2026shopify\stores\tz10ag-fj\data\img-test\3.png'
  $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($path)) ([Windows.Storage.StorageFile])
  Write-Output ("STEP4 file=" + $file.Name)
  $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  Write-Output "STEP5 stream ok"
  [Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
  $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  Write-Output ("STEP6 decoder ok " + $decoder.PixelWidth + "x" + $decoder.PixelHeight)
  $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  Write-Output "STEP7 bitmap ok"
  [Windows.Media.Ocr.OcrEngine,Windows.Media.Ocr,ContentType=WindowsRuntime] | Out-Null
  $langs = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages
  Write-Output ("STEP8 langs=" + (($langs | ForEach-Object { $_.LanguageTag }) -join ','))
  $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
  Write-Output ("STEP9 engine=" + ($engine -eq $null))
  if ($engine -ne $null) {
    $result = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
    Write-Output ("TEXT_START")
    Write-Output $result.Text
    Write-Output ("TEXT_END")
  }
} catch {
  Write-Output ("OCR_FAIL: " + $_.Exception.Message + " | " + $_.InvocationInfo.PositionMessage)
}
