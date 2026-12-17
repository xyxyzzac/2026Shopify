# 把截图 PNG 转成入库用的 JPG（宽度 ≤ MaxWidth，JPEG 质量 Quality），原 PNG 保留在本机不动。
# 背景：stores/*/data/ 下的 PNG 已在 .gitignore 中排除（2026-12-17 仓库瘦身），
#       需要作为证据入库的截图请先用本脚本转换，再提交同名 .jpg。
#
# 用法（在仓库根目录）：
#   powershell -NoProfile -File tools\shrink-shots.ps1 stores\wardrobeclear\data\live-audit-2026-12-20
#   powershell -NoProfile -File tools\shrink-shots.ps1 -ListFile list.txt      # 每行一个 PNG 路径（UTF-8）
#   可选：-MaxWidth 1920 -Quality 80 -Force（覆盖已存在的 .jpg）
param(
  [Parameter(Position = 0)][string[]]$Path,
  [string]$ListFile,
  [int]$MaxWidth = 1920,
  [long]$Quality = 80,
  [switch]$Force
)

Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

$files = @()
if ($ListFile) { $files += Get-Content -LiteralPath $ListFile -Encoding UTF8 | Where-Object { $_.Trim() } }
foreach ($p in $Path) {
  if (Test-Path -LiteralPath $p -PathType Container) {
    $files += Get-ChildItem -LiteralPath $p -Recurse -Filter *.png -File |
      Where-Object { $_.FullName -notmatch '\\_(chrome|edge)profile\\' } |
      ForEach-Object { $_.FullName }
  } elseif ($p) { $files += $p }
}

$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$params = New-Object System.Drawing.Imaging.EncoderParameters 1
$params.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $Quality)

$ok = 0; $skip = 0; $fail = 0; [long]$before = 0; [long]$after = 0
foreach ($f in $files) {
  $src = (Resolve-Path -LiteralPath $f).ProviderPath
  $dst = [System.IO.Path]::ChangeExtension($src, '.jpg')
  if ((Test-Path -LiteralPath $dst) -and -not $Force) { $skip++; continue }
  $img = $null; $bmp = $null; $g = $null
  try {
    $img = [System.Drawing.Image]::FromFile($src)
    $w = $img.Width; $h = $img.Height
    if ($w -gt $MaxWidth) { $h = [int][Math]::Round($h * $MaxWidth / $w); $w = $MaxWidth }
    # 先铺白底再绘制：PNG 透明区域转 JPG 时不会变黑
    $bmp = New-Object System.Drawing.Bitmap $w, $h
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::White)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($img, 0, 0, $w, $h)
    $bmp.Save($dst, $codec, $params)
    $before += (Get-Item -LiteralPath $src).Length
    $after += (Get-Item -LiteralPath $dst).Length
    $ok++
  } catch {
    $fail++
    Write-Warning "转换失败：$src — $($_.Exception.Message)"
  } finally {
    if ($g) { $g.Dispose() }; if ($bmp) { $bmp.Dispose() }; if ($img) { $img.Dispose() }
  }
}
'{0} 张已转换，{1} 张跳过（已有 .jpg），{2} 张失败；{3:N1} MB → {4:N1} MB' -f $ok, $skip, $fail, ($before / 1MB), ($after / 1MB)
