# KinkXKnow 本地静态服务：只监听 127.0.0.1，不对外、不上传
$ErrorActionPreference = 'Stop'
$port = 8911
$root = $PSScriptRoot

if (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue) {
    Write-Host ""
    Write-Host "  端口 $port 已被占用，可能已经开着一个窗口。" -ForegroundColor Yellow
    Write-Host "  先关掉那个黑色窗口再双击本脚本。" -ForegroundColor Yellow
    Write-Host ""
    exit 1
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

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$port/")
$listener.Start()

Write-Host ""
Write-Host "  KinkXKnow 已启动" -ForegroundColor Green
Write-Host "  地址  http://127.0.0.1:$port/index.html" -ForegroundColor Cyan
Write-Host "  只在本机运行，不对外开放。关掉这个窗口即停止服务。"
Write-Host ""
Start-Process "http://127.0.0.1:$port/index.html"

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
