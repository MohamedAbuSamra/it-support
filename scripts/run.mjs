import { spawn } from 'node:child_process'

const script = process.argv[2]
if (script !== 'dev' && script !== 'start') {
  console.error('Usage: node scripts/run.mjs <dev|start>')
  process.exit(1)
}

const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const workspaces = ['@aumet-help/api', '@aumet-help/web']

const children = workspaces.map((workspace) =>
  spawn(npmBin, ['run', script, '-w', workspace], {
    stdio: 'inherit',
    env: process.env,
  }),
)

function shutdown(signal) {
  for (const child of children) child.kill(signal)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
