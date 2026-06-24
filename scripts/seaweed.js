#!/usr/bin/env node
const { spawn, spawnSync } = require('child_process')
const fs = require('fs')
const fsPromises = require('fs/promises')
const os = require('os')
const path = require('path')
const https = require('https')
const { pipeline } = require('stream')
const { promisify } = require('util')

const streamPipeline = promisify(pipeline)
const ROOT = path.resolve(__dirname, '..')
const SEAWEED_DIR = path.join(ROOT, '.seaweed')
const BIN_DIR = path.join(SEAWEED_DIR, 'bin')
const DATA_DIR = path.join(SEAWEED_DIR, 'data')
const GO_ROOT = path.join(ROOT, '.go')
const GO_BIN = path.join(GO_ROOT, 'bin', os.platform() === 'win32' ? 'go.exe' : 'go')
const GO_VERSION = '1.26.4'
const SEAWEED_REPO = 'https://github.com/seaweedfs/seaweedfs.git'

function getPlatformInfo() {
  const platform = os.platform()
  let arch = os.arch()
  if (arch === 'x64') arch = 'x86_64'
  if (arch === 'aarch64') arch = 'arm64'

  const key = `${platform}:${arch}`
  switch (key) {
    case 'linux:x86_64':
      return { asset: 'linux_amd64.tar.gz', archiveType: 'tar.gz', exeName: 'weed' }
    case 'linux:arm64':
      return { asset: 'linux_arm64.tar.gz', archiveType: 'tar.gz', exeName: 'weed' }
    case 'darwin:x86_64':
      return { asset: 'darwin_amd64.tar.gz', archiveType: 'tar.gz', exeName: 'weed' }
    case 'darwin:arm64':
      return { asset: 'darwin_arm64.tar.gz', archiveType: 'tar.gz', exeName: 'weed' }
    case 'win32:x86_64':
      return { asset: 'windows_amd64.zip', archiveType: 'zip', exeName: 'weed.exe' }
    case 'win32:arm64':
      return { asset: 'windows_arm64.zip', archiveType: 'zip', exeName: 'weed.exe' }
    default:
      throw new Error(`Unsupported platform: ${platform}/${arch}`)
  }
}

function getGoAsset() {
  const platform = os.platform()
  let arch = os.arch()
  if (arch === 'x64') arch = 'amd64'
  if (arch === 'aarch64') arch = 'arm64'

  switch (platform) {
    case 'linux':
      return `go${GO_VERSION}.linux-${arch}.tar.gz`
    case 'darwin':
      return `go${GO_VERSION}.darwin-${arch}.tar.gz`
    case 'win32':
      return `go${GO_VERSION}.windows-${arch}.zip`
    default:
      throw new Error(`Unsupported Go platform: ${platform}/${arch}`)
  }
}

function hasCommand(command) {
  try {
    const result = spawnSync(command, ['--version'], { stdio: 'ignore' })
    return result.status === 0
  } catch {
    return false
  }
}

function runCommandSync(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} exited with code ${result.status}`)
  }
}

function download(url, destination) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, response => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        return download(response.headers.location, destination).then(resolve).catch(reject)
      }
      if (response.statusCode !== 200) {
        return reject(new Error(`Download failed: ${url} returned ${response.statusCode}`))
      }
      const file = fs.createWriteStream(destination)
      streamPipeline(response, file).then(resolve).catch(reject)
    })
    request.on('error', reject)
  })
}

function extractArchive(archive, type, destination) {
  if (type === 'tar.gz') {
    if (!hasCommand('tar')) {
      throw new Error('tar is required to extract tar.gz archives.')
    }
    runCommandSync('tar', ['-xzf', archive, '-C', destination])
    return
  }

  if (type === 'zip') {
    if (hasCommand('unzip')) {
      runCommandSync('unzip', ['-q', archive, '-d', destination])
      return
    }
    if (hasCommand('tar')) {
      runCommandSync('tar', ['-xf', archive, '-C', destination])
      return
    }
    throw new Error('unzip or tar is required to extract zip archives.')
  }

  throw new Error(`Unsupported archive type: ${type}`)
}

async function findBinary(rootDir, name) {
  const entries = await fsPromises.readdir(rootDir, { withFileTypes: true })
  for (const entry of entries) {
    const entryPath = path.join(rootDir, entry.name)
    if (entry.isFile() && entry.name === name) {
      return entryPath
    }
    if (entry.isDirectory()) {
      const result = await findBinary(entryPath, name)
      if (result) return result
    }
  }
  return null
}

async function installGo(tempDir) {
  if (hasCommand('go')) return
  if (fs.existsSync(GO_BIN)) return

  console.log(`Go not found, installing Go ${GO_VERSION} locally...`)
  const goAsset = getGoAsset()
  const goUrl = `https://go.dev/dl/${goAsset}`
  const goArchive = path.join(tempDir, goAsset)
  await download(goUrl, goArchive)
  extractArchive(goArchive, goAsset.endsWith('.zip') ? 'zip' : 'tar.gz', tempDir)

  const extractedGoDir = path.join(tempDir, 'go')
  if (!fs.existsSync(extractedGoDir)) {
    throw new Error('Go archive did not extract correctly.')
  }

  fs.rmSync(GO_ROOT, { recursive: true, force: true })
  fs.renameSync(extractedGoDir, GO_ROOT)
}

async function buildSeaweed(exeName, tempDir) {
  await installGo(tempDir)
  if (!hasCommand('git')) {
    throw new Error('Git is required to build SeaweedFS from source.')
  }

  const repoDir = path.join(tempDir, 'seaweedfs')
  runCommandSync('git', ['clone', '--depth', '1', SEAWEED_REPO, repoDir])

  const goExe = hasCommand('go') ? 'go' : GO_BIN
  if (!fs.existsSync(goExe)) {
    throw new Error('Go is not available to build SeaweedFS.')
  }

  const env = { ...process.env, GOBIN: BIN_DIR, PATH: `${path.dirname(goExe)}${path.delimiter}${process.env.PATH}` }
  runCommandSync(goExe, ['build', '-o', path.join(BIN_DIR, exeName), './weed'], { cwd: repoDir, env })
  fs.chmodSync(path.join(BIN_DIR, exeName), 0o755)
}

async function installSeaweed() {
  const { asset, archiveType, exeName } = getPlatformInfo()
  const url = `https://github.com/seaweedfs/seaweedfs/releases/latest/download/${asset}`
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seaweed-'))

  try {
    const archivePath = path.join(tempDir, path.basename(url))
    console.log(`Downloading SeaweedFS from ${url}`)
    await download(url, archivePath)
    extractArchive(archivePath, archiveType, tempDir)

    const downloadedBinary = await findBinary(tempDir, exeName)
    if (downloadedBinary) {
      fs.copyFileSync(downloadedBinary, path.join(BIN_DIR, exeName))
      fs.chmodSync(path.join(BIN_DIR, exeName), 0o755)
      console.log(`Installed SeaweedFS binary to ${path.join(BIN_DIR, exeName)}`)
      return
    }

    console.warn('Downloaded archive did not contain the weed binary; falling back to Go build.')
    await buildSeaweed(exeName, tempDir)
  } catch (error) {
    console.warn(error.message)
    console.log('Falling back to building SeaweedFS with Go...')
    await buildSeaweed(exeName, tempDir)
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true })
  }
}

async function ensureSeaweedInstalled() {
  const { exeName } = getPlatformInfo()
  const weedBinary = path.join(BIN_DIR, exeName)
  if (fs.existsSync(weedBinary)) return weedBinary

  fs.mkdirSync(BIN_DIR, { recursive: true })
  fs.mkdirSync(DATA_DIR, { recursive: true })
  fs.mkdirSync(GO_ROOT, { recursive: true })

  await installSeaweed()

  if (!fs.existsSync(weedBinary)) {
    throw new Error('SeaweedFS binary still missing after install')
  }

  return weedBinary
}

async function startSeaweed() {
  const weedBinary = await ensureSeaweedInstalled()
  const args = ['server', `-dir=${DATA_DIR}`, '-s3', '-s3.port=8333', '-filer=true']
  console.log(`Starting SeaweedFS: ${weedBinary} ${args.join(' ')}`)
  const child = spawn(weedBinary, args, { stdio: 'inherit' })

  const stop = () => {
    if (!child.killed) child.kill('SIGINT')
  }

  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)

  child.on('exit', code => process.exit(code))
  child.on('error', error => {
    console.error(error)
    process.exit(1)
  })
}

async function runSeaweed() {
  await startSeaweed()
}

if (require.main === module) {
  runSeaweed().catch(error => {
    console.error(error)
    process.exit(1)
  })
}

module.exports = { runSeaweed }
