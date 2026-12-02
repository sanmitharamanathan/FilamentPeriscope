<#
.SYNOPSIS
  Lightweight zero-dependency static HTTP server for local Filament Periscope development.
.DESCRIPTION
  Serves the repository root over 127.0.0.1 using .NET TcpListener so ES modules
  (<script type="module">) load properly without requiring Node.js or Python.
#>
param(
  [int]$Port = 8080,
  [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path,
  [int]$IdleTimeoutSeconds = 0
)

$ErrorActionPreference = "Stop"

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".mjs"  = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".ico"  = "image/x-icon"
  ".wav"  = "audio/wav"
  ".mp3"  = "audio/mpeg"
}

$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$listener.Start()
$boundPort = $listener.LocalEndpoint.Port
Write-Host "Serving $Root at http://127.0.0.1:$boundPort/ (Press Ctrl+C to stop)"

$lastActivity = Get-Date

try {
  while ($true) {
    if (-not $listener.Pending()) {
      if ($IdleTimeoutSeconds -gt 0 -and ((Get-Date) - $lastActivity).TotalSeconds -ge $IdleTimeoutSeconds) {
        break
      }
      Start-Sleep -Milliseconds 15
      continue
    }

    $lastActivity = Get-Date
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $requestLine = $reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($requestLine)) {
        continue
      }

      while ($true) {
        $line = $reader.ReadLine()
        if ([string]::IsNullOrEmpty($line)) { break }
      }

      $parts = $requestLine.Split(" ")
      $method = if ($parts.Length -ge 1) { $parts[0] } else { "GET" }
      $rawTarget = if ($parts.Length -ge 2) { $parts[1] } else { "/" }
      $pathPart = ($rawTarget.Split("?")[0]).TrimStart("/")
      if ([string]::IsNullOrEmpty($pathPart)) {
        $pathPart = "index.html"
      }

      $decodedPath = [System.Uri]::UnescapeDataString($pathPart)
      $candidate = [System.IO.Path]::GetFullPath((Join-Path $Root ($decodedPath -replace "/", "\")))
      $rootFull = [System.IO.Path]::GetFullPath($Root)
      if (-not $rootFull.EndsWith("\")) { $rootFull += "\" }

      if (-not $candidate.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase)) {
        $status = "403 Forbidden"
        $body = [System.Text.Encoding]::UTF8.GetBytes("Forbidden")
        $contentType = "text/plain; charset=utf-8"
      } elseif (Test-Path -LiteralPath $candidate -PathType Leaf) {
        $status = "200 OK"
        $ext = [System.IO.Path]::GetExtension($candidate).ToLowerInvariant()
        $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
        $body = [System.IO.File]::ReadAllBytes($candidate)
      } else {
        $status = "404 Not Found"
        $body = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
        $contentType = "text/plain; charset=utf-8"
      }

      $headerText = "HTTP/1.1 $status`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nConnection: close`r`nCache-Control: no-store`r`n`r`n"
      $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
      $stream.Write($headerBytes, 0, $headerBytes.Length)
      if ($method -ne "HEAD" -and $body.Length -gt 0) {
        $stream.Write($body, 0, $body.Length)
      }
      $stream.Flush()
    } finally {
      $client.Close()
    }
  }
} finally {
  $listener.Stop()
}
