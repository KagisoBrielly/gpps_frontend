$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$root = Resolve-Path (Join-Path $scriptDir '..')
$installDir = Join-Path $root '.seaweed'
$binDir = Join-Path $installDir 'bin'
$dataDir = Join-Path $installDir 'data'
$goRoot = Join-Path $root '.go'
$goBin = Join-Path $goRoot 'bin\go.exe'
$goVersion = '1.26.4'

New-Item -ItemType Directory -Force -Path $binDir, $dataDir, $goRoot | Out-Null

$seaweedRepo = 'https://github.com/seaweedfs/seaweedfs.git'
switch ("$env:OS|$env:PROCESSOR_ARCHITECTURE") {
  'Windows_NT|AMD64' { $asset = 'windows_amd64.zip'; $goAsset = "go$goVersion.windows-amd64.zip" }
  'Windows_NT|ARM64' { $asset = 'windows_arm64.zip'; $goAsset = "go$goVersion.windows-arm64.zip" }
  default { throw "Unsupported platform: $env:OS / $env:PROCESSOR_ARCHITECTURE" }
}

function Invoke-Download($uri, $output) {
  if (Test-Path $output) { Remove-Item -Path $output -Force -ErrorAction SilentlyContinue }
  Write-Host "Downloading $uri"
  Invoke-WebRequest -Uri $uri -OutFile $output -UseBasicParsing
}

function Install-Go {
  if (Get-Command go.exe -ErrorAction SilentlyContinue) {
    return
  }
  if (Test-Path $goBin) {
    return
  }

  $goUrl = "https://go.dev/dl/$goAsset"
  $goArchive = Join-Path $env:TEMP 'go-download.zip'
  Invoke-Download $goUrl $goArchive

  $goExtractDir = Join-Path $env:TEMP "go-extract-$(Get-Random)"
  New-Item -ItemType Directory -Force -Path $goExtractDir | Out-Null
  try {
    Expand-Archive -Path $goArchive -DestinationPath $goExtractDir -Force
    $extractedGo = Get-ChildItem -Path $goExtractDir -Directory | Select-Object -First 1
    if (-not $extractedGo) { throw 'Go archive did not extract correctly.' }
    Remove-Item -Path $goRoot -Recurse -Force -ErrorAction SilentlyContinue
    Move-Item -Path $extractedGo.FullName -Destination $goRoot
  } finally {
    Remove-Item -Path $goArchive -Force -ErrorAction SilentlyContinue
    Remove-Item -Path $goExtractDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}

function Build-Seaweed {
  Install-Go
  $goExe = Get-Command go.exe -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source
  if (-not $goExe -and (Test-Path $goBin)) { $goExe = $goBin }
  if (-not $goExe) { throw 'Go is not available to build SeaweedFS.' }

  Write-Host 'Building SeaweedFS from source with Go...'
  $repoDir = Join-Path $env:TEMP "seaweedfs-$(Get-Random)"
  git clone --depth 1 $seaweedRepo $repoDir

  $env:GOBIN = $binDir
  $env:PATH = "$($goRoot)\bin;$env:PATH"
  Push-Location $repoDir
  try {
    & $goExe build -o (Join-Path $binDir 'weed.exe') .\weed
  } finally {
    Pop-Location
  }
}

function Install-Seaweed {
  $url = "https://github.com/seaweedfs/seaweedfs/releases/latest/download/$asset"
  $tempZip = Join-Path $env:TEMP 'seaweedfs.zip'
  $tempDir = Join-Path $env:TEMP "seaweedfs-$(Get-Random)"
  New-Item -ItemType Directory -Force -Path $tempDir | Out-Null

  try {
    try {
      Invoke-Download $url $tempZip
      Expand-Archive -Path $tempZip -DestinationPath $tempDir -Force
      $source = Get-ChildItem -Path $tempDir -Filter 'weed.exe' -Recurse | Select-Object -First 1
      if (-not $source) { throw 'Could not find weed.exe in downloaded archive.' }
      Move-Item -Path $source.FullName -Destination (Join-Path $binDir 'weed.exe') -Force
      Write-Host "Installed SeaweedFS binary to $binDir\weed.exe"
      return
    } catch {
      Write-Warning "Release binary not available or failed to download: $($_.Exception.Message)"
      Write-Host 'Falling back to building SeaweedFS with Go.'
      Build-Seaweed
    }
  } finally {
    Remove-Item -Path $tempZip -Force -ErrorAction SilentlyContinue
    Remove-Item -Path $tempDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}

Install-Seaweed
Write-Host "Run .\scripts\run-seaweed.ps1 to start the local server."
