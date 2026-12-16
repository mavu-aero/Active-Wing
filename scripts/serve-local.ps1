param(
    [int]$Port = 8765
)

$Root = Resolve-Path (Join-Path $PSScriptRoot "../docs")
$Listener = New-Object System.Net.HttpListener
$Prefix = "http://localhost:$Port/"
$Listener.Prefixes.Add($Prefix)
$Listener.Start()
Write-Host "Serving Active Rear Wing dashboard at $Prefix (Ctrl+C to stop)"

$MimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".png"  = "image/png"
    ".ico"  = "image/x-icon"
}

try {
    while ($Listener.IsListening) {
        $Context = $Listener.GetContext()
        $RelPath = $Context.Request.Url.AbsolutePath.TrimStart('/')
        if ([string]::IsNullOrWhiteSpace($RelPath)) { $RelPath = "index.html" }
        $FullPath = Join-Path $Root $RelPath

        if ((Test-Path $FullPath) -and -not (Get-Item $FullPath).PSIsContainer) {
            $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
            $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
            $Context.Response.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
            $Context.Response.StatusCode = 200
            $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
        } else {
            $Context.Response.StatusCode = 404
        }
        $Context.Response.Close()
    }
} finally {
    $Listener.Stop()
}
