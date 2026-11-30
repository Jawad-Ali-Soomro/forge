$ErrorActionPreference = 'Stop'
$pkgs = @(
  '@forge-express/router',
  '@forge-express/core',
  '@forge-express/auth',
  '@forge-express/validation',
  '@forge-express/cli',
  'forge-express',
  'create-forge-express'
)

npm run build
foreach ($p in $pkgs) {
  Write-Host "`n===== PUBLISH $p =====" -ForegroundColor Cyan
  npm publish --workspace=$p --access public
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Failed: $p — approve the browser URL npm printed, then re-run this script." -ForegroundColor Red
    exit $LASTEXITCODE
  }
}
Write-Host "`nAll packages published." -ForegroundColor Green
