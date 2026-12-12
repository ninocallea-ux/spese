# Avvia l'app sul computer per provarla: poi apri http://localhost:8080 nel browser.
# Per fermarla premi Ctrl+C.
$porta = 8080
$cartella = Join-Path $PSScriptRoot 'app'
$tipi = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8';
           '.json'='application/manifest+json'; '.png'='image/png'; '.svg'='image/svg+xml' }

$server = New-Object System.Net.HttpListener
$server.Prefixes.Add("http://localhost:$porta/")
$server.Start()
Write-Host "App avviata: apri http://localhost:$porta (Ctrl+C per fermare)"

while ($server.IsListening) {
  $ctx = $server.GetContext()
  $percorso = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
  if ($percorso -eq '') { $percorso = 'index.html' }
  $file = Join-Path $cartella $percorso
  $pieno = [IO.Path]::GetFullPath($file)
  if ($pieno.StartsWith($cartella) -and (Test-Path $pieno -PathType Leaf)) {
    $byte = [IO.File]::ReadAllBytes($pieno)
    $est = [IO.Path]::GetExtension($pieno).ToLower()
    $ctx.Response.ContentType = if ($tipi[$est]) { $tipi[$est] } else { 'application/octet-stream' }
    $ctx.Response.OutputStream.Write($byte, 0, $byte.Length)
  } else {
    $ctx.Response.StatusCode = 404
  }
  $ctx.Response.Close()
}
