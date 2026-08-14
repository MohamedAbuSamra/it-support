import { spawn } from 'node:child_process'

const script = process.argv[2]
if (script !== 'dev' && script !== 'start') {
  console.error('Usage: node scripts/run.mjs <dev|start>')
  process.exit(1)
}

const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const apiPort = process.env.API_PORT ?? '4000'
const apiOrigin = process.env.API_ORIGIN ?? `http://127.0.0.1:${apiPort}`

function childEnv(workspace) {
  if (script !== 'start') return process.env
  if (workspace === '@aumet-help/api') {
    return {
      ...process.env,
      PORT: apiPort,
      HOST: process.env.API_HOST ?? '127.0.0.1',
      WEB_ORIGIN: process.env.WEB_ORIGIN ?? process.env.RENDER_EXTERNAL_URL ?? 'http://127.0.0.1:3000',
    }
  }
  return {
    ...process.env,
    API_ORIGIN: apiOrigin,
  }
}

function startWorkspace(workspace) {
  return spawn(npmBin, ['run', script, '-w', workspace], {
    stdio: 'inherit',
    env: childEnv(workspace),
  })
}

async function waitForApi() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`${apiOrigin}/health`)
      if (response.ok) return
    } catch {
      // API is still booting or running migrations.
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error(`API did not become ready at ${apiOrigin}/health`)
}

const children = []

function shutdown(signal) {
  for (const child of children) child.kill(signal)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

function track(child) {
  children.push(child)
  child.on('exit', (code) => {
    shutdown('SIGTERM')
    process.exit(code ?? 1)
  })
}

if (script === 'dev') {
  track(startWorkspace('@aumet-help/api'))
  track(startWorkspace('@aumet-help/web'))
} else {
  track(startWorkspace('@aumet-help/api'))
  await waitForApi()
  track(startWorkspace('@aumet-help/web'))
}
