# 兼容原快捷方式，不再调用旧模型。
& (Join-Path $PSScriptRoot 'astra.ps1') @args
exit $LASTEXITCODE
