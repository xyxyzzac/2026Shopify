# 一键把 2026shopify 推到 GitHub（首次会弹出 GitHub 登录窗口）
# 用法：右键 → 使用 PowerShell 运行；或在本目录执行  .\push-to-github.ps1
Set-Location $PSScriptRoot
git push -u origin main
if ($LASTEXITCODE -eq 0) {
  Write-Host ""
  Write-Host "已推送到 https://github.com/xyxyzzac/2026shopify" -ForegroundColor Green
} else {
  Write-Host ""
  Write-Host "推送失败：若提示仓库不存在，请先在 GitHub 创建 xyxyzzac/2026shopify（Private 即可）后重跑。" -ForegroundColor Yellow
}
Read-Host "按回车关闭"
