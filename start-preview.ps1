$projectRoot = $PSScriptRoot
$bundledPython = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
Set-Location -LiteralPath $projectRoot
Write-Host 'REIPOR preview: http://localhost:4173/'
if (Test-Path -LiteralPath $bundledPython) {
    & $bundledPython -m http.server 4173 --bind 127.0.0.1
} else {
    python -m http.server 4173 --bind 127.0.0.1
}
