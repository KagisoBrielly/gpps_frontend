#!/usr/bin/env node
const { execSync, spawnSync } = require('child_process')
const os = require('os')

const ports = [3000, 5000, 8333, 18333, 18080]
const platform = os.platform()

function killPid(pid) {
  if (!pid || !/^\d+$/.test(String(pid))) return false

  if (platform === 'win32') {
    try {
      spawnSync('taskkill', ['/PID', String(pid), '/F', '/T'], { stdio: 'ignore' })
      return true
    } catch {
      return false
    }
  }

  try {
    process.kill(Number(pid), 'SIGTERM')
    return true
  } catch (error) {
    if (error.code === 'ESRCH') return false
  }

  try {
    process.kill(Number(pid), 'SIGKILL')
    return true
  } catch {
    return false
  }
}

function findPidsByPort(port) {
  const pids = new Set()

  if (platform === 'win32') {
    try {
      const output = spawnSync('netstat', ['-ano'], { encoding: 'utf8', stdio: 'pipe' }).stdout
      for (const line of output.split(/\r?\n/)) {
        if (!line.includes(`:${port}`)) continue
        const parts = line.trim().split(/\s+/)
        if (parts.length >= 5) {
          const pid = parts[4]
          if (/^\d+$/.test(pid)) pids.add(pid)
        }
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const output = spawnSync('lsof', ['-nP', '-iTCP:' + port, '-sTCP:LISTEN', '-t'], { encoding: 'utf8', stdio: 'pipe' }).stdout
      for (const pid of output.split(/\r?\n/).filter(Boolean)) {
        if (/^\d+$/.test(pid)) pids.add(pid)
      }
    } catch {
      try {
        const output = spawnSync('netstat', ['-ltnp'], { encoding: 'utf8', stdio: 'pipe' }).stdout
        for (const line of output.split(/\r?\n/)) {
          if (!line.includes(`:${port}`)) continue
          const parts = line.trim().split(/\s+/)
          const pidPart = parts[parts.length - 1]
          const pid = pidPart.split('/')[0]
          if (/^\d+$/.test(pid)) pids.add(pid)
        }
      } catch {
        // ignore
      }
    }
  }

  return [...pids]
}

function stopServices() {
  const pids = new Set()
  for (const port of ports) {
    const found = findPidsByPort(port)
    for (const pid of found) pids.add(pid)
  }

  if (pids.size === 0) {
    console.log('✓ No local dev services running on ports:', ports.join(', '))
    return
  }

  console.log('Stopping local dev services on ports:', ports.join(', '))
  for (const pid of [...pids]) {
    const ok = killPid(pid)
    console.log(ok ? `  ✓ Stopped PID ${pid}` : `  ✗ Failed to stop PID ${pid}`)
  }
}

stopServices()

