# KinkXKnow 本地静态服务：只监听 127.0.0.1，不对外、不上传
# 端口从 8911 开始逐个尝试（8911-8920），被占用就自动换下一个
param(
    [int]$StartPort = 8911,
    [int]$MaxPort = 8920,
    [switch]$NoBrowser
)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

function Test-PortBusy([int]$p) {
    try {
        $c = Get-NetTCPConnection -State Listen -LocalPort $p -ErrorAction SilentlyContinue
        if ($c) { return $true }
    } catch { }
    return $false
}

$mime = @{
    '.html' = 'text/html; charset=utf-8'; '.htm' = 'text/html; charset=utf-8'
    '.js' = 'application/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'; '.txt' = 'text/plain; charset=utf-8'
    '.md' = 'text/plain; charset=utf-8'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'
    '.jpeg' = 'image/jpeg'; '.gif' = 'image/gif'; '.webp' = 'image/webp'
    '.svg' = 'image/svg+xml'; '.ico' = 'image/x-icon'
    '.woff' = 'font/woff'; '.woff2' = 'font/woff2'; '.ttf' = 'font/ttf'
}

$listener = $null
$port = 0
for ($p = $StartPort; $p -le $MaxPort; $p++) {
    if (Test-PortBusy $p) { continue }
    $try = New-Object System.Net.HttpListener
    try {
        $try.Prefixes.Add("http://127.0.0.1:$p/")
        $try.Start()
        $listener = $try
        $port = $p
        break
    }
    catch {
        try { $try.Close() } catch { }
    }
}

if (-not $listener) {
    Write-Host ""
    Write-Host "  $StartPort-$MaxPort 端口全部被占用，无法启动。" -ForegroundColor Red
    Write-Host "  请先关闭占用端口的窗口后重试。" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

$url = "http://127.0.0.1:$port/index.html"
Write-Host ""
Write-Host "  KinkXKnow 已启动" -ForegroundColor Green
Write-Host "  地址  $url" -ForegroundColor Cyan
if ($port -ne $StartPort) {
    Write-Host "  （端口 $StartPort 被占用，已自动改用 $port）" -ForegroundColor Yellow
}
Write-Host "  只在本机运行，不对外开放。关掉这个窗口即停止服务。"
Write-Host ""
if (-not $NoBrowser) { Start-Process $url }

try {
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $res = $ctx.Response
        try {
            $rel = [System.Uri]::UnescapeDataString($ctx.Request.Url.LocalPath).TrimStart('/')
            if ([string]::IsNullOrWhiteSpace($rel)) { $rel = 'index.html' }
            $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
            if (-not $full.StartsWith([System.IO.Path]::GetFullPath($root), [System.StringComparison]::OrdinalIgnoreCase)) {
                $res.StatusCode = 403
            }
            elseif (Test-Path -LiteralPath $full -PathType Leaf) {
                $bytes = [System.IO.File]::ReadAllBytes($full)
                $ext = [System.IO.Path]::GetExtension($full).ToLower()
                $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
                $res.Headers['Cache-Control'] = 'no-store'
                $res.ContentLength64 = $bytes.Length
                $res.OutputStream.Write($bytes, 0, $bytes.Length)
            }
            else {
                $res.StatusCode = 404
                $msg = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
                $res.ContentType = 'text/plain; charset=utf-8'
                $res.OutputStream.Write($msg, 0, $msg.Length)
            }
        }
        catch { $res.StatusCode = 500 }
        finally { $res.OutputStream.Close() }
    }
}
finally {
    $listener.Stop()
    $listener.Close()
    Write-Host ""
    Write-Host "  服务已停止，端口 $port 已释放。" -ForegroundColor Yellow
}