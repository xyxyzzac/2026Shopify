# IMAP 收信口健康重试（每 30 分钟一行日志）
# 用途：share-email 收信服务器不稳定期间，按 CEO 要求每 30 分钟重试一次、只记一行
# 日志：stores/wardrobeclear/data/售后/inbox/通道健康-YYYY-MM-DD.log
# 恢复后自动补采一次，并记录 total（只与新基线比净增，不改写旧快照）

$node = "C:\Users\zachary.liu\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
$root = "C:\Users\zachary.liu\Desktop\6\2026shopify"
$logDir = Join-Path $root "stores\wardrobeclear\data\售后\inbox"
$recapDone = $false

function Test-Imap {
    $c = New-Object Net.Sockets.TcpClient
    try {
        $r = $c.BeginConnect("imap.share-email.com", 993, $null, $null)
        if ($r.AsyncWaitHandle.WaitOne(10000)) { $c.EndConnect($r); return $true }
        return $false
    } catch { return $false } finally { $c.Close() }
}

function Pull-One($mailbox, $outPath) {
    $raw = & $node (Join-Path $root "tools\wc-mail-pull.cjs") $mailbox $outPath 2>&1
    $code = $LASTEXITCODE
    $txt = ($raw | Out-String)
    $m = [regex]::Match($txt, '"total"\s*:\s*(\d+)')
    if ($m.Success) { return "total=$($m.Groups[1].Value) exit=$code" }
    $err = ($txt -split "`r?`n" | Where-Object { $_ -match 'Error|error|ETIMEDOUT|ECONNRESET' } | Select-Object -First 1)
    if (-not $err) { $err = ($txt -split "`r?`n" | Where-Object { $_.Trim() } | Select-Object -Last 1) }
    return "FAILED exit=$code $($err.Trim())"
}

while ($true) {
    $now = Get-Date
    $log = Join-Path $logDir ("通道健康-" + $now.ToString("yyyy-MM-dd") + ".log")
    $ts = $now.ToString("yyyy-MM-dd HH:mm:ss")
    $stamp = $now.ToString("yyyy-MM-dd-HHmm")
    $ok = Test-Imap
    if ($ok) {
        Add-Content -Path $log -Value "$ts OK   imap.share-email.com:993 可连" -Encoding utf8
        if (-not $recapDone) {
            $snapW = Join-Path $root "stores\wardrobeclear\data\售后\inbox\$stamp.json"
            $rW = Pull-One "support@wardrobeclear.com" $snapW
            Add-Content -Path $log -Value "$ts RECAP WC $rW -> $snapW" -Encoding utf8
            $snapG = Join-Path $root "stores\tz10ag-fj\data\售后\inbox\$stamp.json"
            $rG = Pull-One "support@glomyx.com" $snapG
            Add-Content -Path $log -Value "$ts RECAP GM $rG -> $snapG" -Encoding utf8
            if ($rW -match '^total=' -and $rG -match '^total=') { $recapDone = $true }
        }
    } else {
        Add-Content -Path $log -Value "$ts FAIL imap.share-email.com:993 超时" -Encoding utf8
    }
    Start-Sleep -Seconds 1800
}
