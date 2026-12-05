$ErrorActionPreference = "Stop"
npm ci
$root = $env:ROOT_WORKTREE_PATH
if ([string]::IsNullOrWhiteSpace($root)) {
  return
}
foreach ($name in @(".env.local", ".env")) {
  $source = Join-Path $root $name
  if (Test-Path $source) {
    Copy-Item $source (Join-Path (Get-Location) $name) -Force
  }
}
