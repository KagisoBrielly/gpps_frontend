$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$root = Resolve-Path (Join-Path $scriptDir '..')
$binPath = Join-Path $root '.seaweed\bin\weed.exe'
$dataDir = Join-Path $root '.seaweed\data'

if (-not (Test-Path $binPath)) {
  throw 'Seaweed binary not found. Run .\scripts\install-seaweed.ps1 first.'
}

Write-Host "Starting SeaweedFS on http://localhost:8333"
& $binPath server -dir=$dataDir -s3 -s3.port=8333
