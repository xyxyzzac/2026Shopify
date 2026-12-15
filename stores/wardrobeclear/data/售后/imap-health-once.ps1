# sharemail IMAP 收信口健康探测（单次执行版，给 Windows 计划任务用）
# 每 30 分钟由计划任务 sharemail-imap-health 调起，跑一次就退出
# 日志：stores/wardrobeclear/data/售后/inbox/通道健康-YYYY-MM-DD.log（保留 14 天）
# 规则：上一次 FAIL、这一次 OK → 自动补采两店各一份快照并记 total

$node = "C:\Users\zachary.liu\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
$root = "C:\Users\zachary.liu\Desktop\6\2026shopify"
$logDir = Join-Path $root "stores\wardrobeclear\data\售后\inbox"

# 1) 日志保留 14 天
Get-ChildItem $logDir -Filter "通道健康-*.log" -ErrorAction SilentlyContinue |
    Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-14) } |
    ForEach-Object { Remove-Item $_.FullName -Force -ErrorAction SilentlyContinue }

$now = Get-Date
$log = Join-Path $logDir ("通道健康-" + $now.ToString("yyyy-MM-dd") + ".log")
$ts = $now.ToString("yyyy-MM-dd HH:mm:ss")

# 2) 空档检测：找最近一条历史日志行的时间，超过 90 分钟就记一行异常
$prevLine = $null
foreach ($f in (Get-ChildItem $logDir -Filter "通道健康-*.log" | Sort-Object Name -Descending)) {
    $last = Get-Content $f.FullName -Tail 1 -ErrorAction SilentlyContinue
    if ($last -match '^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})') {
        $prevLine = @{ time = [datetime]::ParseExact($Matches[1], 'yyyy-MM-dd HH:mm:ss', $null); line = $last }
        break
    }
}
if ($prevLine) {
    $gapMin = [math]::Round(($now - $prevLine.time).TotalMinutes, 0)
    if ($gapMin -gt 90) {
        Add-Content -Path $log -Value "$ts GAP  探测空档 $gapMin 分钟（上次 $($prevLine.time.ToString('yyyy-MM-dd HH:mm:ss'))，视为异常）" -Encoding utf8
    }
}

# 3) 探测 993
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

$previousWasFail = $prevLine -and ($prevLine.line -match '\bFAIL\b')
$ok = Test-Imap

if ($ok) {
    Add-Content -Path $log -Value "$ts OK   imap.share-email.com:993 可连" -Encoding utf8
    if ($previousWasFail) {
        $stamp = $now.ToString("yyyy-MM-dd-HHmm")
        $snapW = Join-Path $root "stores\wardrobeclear\data\售后\inbox\$stamp.json"
        $rW = Pull-One "support@wardrobeclear.com" $snapW
        Add-Content -Path $log -Value "$ts RECAP WC $rW -> $snapW" -Encoding utf8
        $snapG = Join-Path $root "stores\tz10ag-fj\data\售后\inbox\$stamp.json"
        $rG = Pull-One "support@glomyx.com" $snapG
        Add-Content -Path $log -Value "$ts RECAP GM $rG -> $snapG" -Encoding utf8
    }
    exit 0
} else {
    Add-Content -Path $log -Value "$ts FAIL imap.share-email.com:993 超时" -Encoding utf8
    exit 0
}
