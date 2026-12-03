import { spawn } from 'node:child_process'
import path from 'node:path'

const rootDir = path.resolve(import.meta.dirname, '..')
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm'

function launch(name, prefix) {
  const child = spawn(npmCmd, ['--prefix', prefix, 'run', 'dev'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`)
    }
  })

  return child
}

const serverProc = launch('server', 'server')
const clientProc = launch('client', 'client')

function shutdown() {
  serverProc.kill('SIGTERM')
  clientProc.kill('SIGTERM')
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
