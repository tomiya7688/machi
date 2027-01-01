// Captures clean 1920x1080 screenshots for the store page (HUD hidden).
//
// Usage:
//   NODE_PATH=<dir containing playwright> node scripts/store-shots.js [outDir]
//   STORE_CHROMIUM=/path/to/chrome node scripts/store-shots.js [outDir]   (optional browser override)
//   SHOTS=<list.json> SHOT_WIDTH=960 node scripts/store-shots.js [outDir]   (own viewpoints, smaller 16:9 images)
//
// outDir defaults to <repo>/scratchpad/store (git-ignored). Shots are never committed.
// The script serves the repo over a local HTTP server, starts a fresh browser context
// (no saved progress), hides the HUD and loader, and moves the player with the game's
// own top-level state (x, z, yaw, pitch, eyeY) before each capture.
'use strict'
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const { chromium } = require('playwright')

const root = path.resolve(__dirname, '..')
const outDir = path.resolve(process.argv[2] || path.join(root, 'scratchpad', 'store'))
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' }

// Camera presets. Positions come from game.js (memory points, docks, train, deck).
// Each shot stands at (x, z) and looks at (tx, tz). `dy` is the target height above the
// floor the game places the player on (read back at run time, so no floor height is guessed).
// The floor reading is approximate where the game keeps the player above its ground level.
const SHOTS = [
  { file: '01-platform-start.png', x: -3.23, z: 3.35, tx: -3.55, tz: -10, dy: 0.3, name: 'ホームの出発点' },
  { file: '02-train-interior.png', x: -4.6, z: -6, tx: -6.45, tz: -12, dy: 0.6, name: '車内' },
  { file: '03-central-hall.png', x: -1, z: 10, tx: 2, tz: 12, dy: 0.6, name: '中央の広間' },
  { file: '04-departure-lobby.png', x: -46, z: 16, tx: -49, tz: 18, dy: 1.0, name: '出発ロビー' },
  { file: '05-waterside-view.png', x: -112, z: 19, tx: -115, tz: 22, dy: 1.0, name: '海側の眺め' },
  { file: '06-platform-train-side.png', x: -1, z: -4, tx: 1, tz: -10, dy: 0.5, name: 'ホームから見た車両' },
  { file: '07-ticket-gate.png', x: 2, z: 8, tx: 2, tz: 12, dy: 1.4, name: '改札口' },
  { file: '08-dock-sea.png', x: -6.4, z: -38, tx: -8.4, tz: -40, dy: 0.4, name: '桟橋と海' },
]

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname)
      const file = path.join(root, urlPath === '/' ? 'index.html' : urlPath)
      if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end(); return
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' })
      fs.createReadStream(file).pipe(res)
    })
    server.listen(0, '127.0.0.1', () => resolve(server))
  })
}

// Yaw and pitch so that the camera looks from (x, z, eye) at (tx, tz, ty).
// The game's forward vector is (-sin yaw, -cos yaw); positive pitch looks up.
function aim(s, floor) {
  const dx = s.tx - s.x, dz = s.tz - s.z
  const yaw = Math.atan2(-dx, -dz)
  const horiz = Math.hypot(dx, dz)
  const eye = floor + 1.63
  const pitch = Math.max(-1.44, Math.min(1.44, Math.atan2(floor + s.dy - eye, horiz)))
  return { yaw, pitch, eye }
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true })
  const server = await serve()
  const base = `http://127.0.0.1:${server.address().port}/index.html`
  const browser = await chromium.launch({
    executablePath: process.env.STORE_CHROMIUM || undefined,
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
  })
  const errors = []
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    // Fresh profile: no saved progress. High quality, audio off, sound volume 0.
    await context.addInitScript(() => {
      try { localStorage.setItem('machi-settings-v1', JSON.stringify({ vol: 0, quality: 'high', sens: 1, audio: false })) } catch (e) {}
    })
    const page = await context.newPage()
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`) })
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
    await page.goto(base, { waitUntil: 'load' })
    await page.waitForFunction(() => !document.getElementById('ldScreen'), null, { timeout: 300000 })
    // Hide all HUD chrome and any modal so only the scene is captured.
    await page.addStyleTag({ content: '#hud,#ldScreen,dialog,#pad,#jump,#sail,#action,#direction,#help{display:none!important}' })
    await page.evaluate(() => { const d = document.querySelector('dialog'); if (d && d.open) d.close() })

    const width = Number(process.env.SHOT_WIDTH) || 1920
    await page.setViewportSize({ width, height: Math.round(width * 9 / 16) })
    const shots = process.env.SHOTS ? JSON.parse(fs.readFileSync(process.env.SHOTS, 'utf8')) : SHOTS
    for (const s of shots) {
      const shot = s
      // Drop the player at the spot; the game settles y onto the floor. Read it back.
      await page.evaluate((p) => { x = p.x; z = p.z; y = 0; eyeY = 0 }, shot)
      await page.waitForTimeout(1200)
      const floor = await page.evaluate(() => y)
      const a = aim(shot, floor)
      await page.evaluate((p) => {
        // Top-level `let` bindings of game.js (classic script, shared global lexical scope).
        yaw = p.yaw; pitch = p.pitch
        eyeY = p.floor
        window.eyeH = p.eye - p.floor
      }, { yaw: a.yaw, pitch: a.pitch, eye: a.eye, floor })
      // Let the loop settle (easing, camera lerp).
      await page.waitForTimeout(2500)
      await page.screenshot({ path: path.join(outDir, s.file), type: 'png', timeout: 180000 })
      console.log(`shot ${s.file}  ${s.name}  floor=${floor.toFixed(2)} at (${shot.x.toFixed(1)}, ${shot.z.toFixed(1)})`)
    }
  } finally {
    await browser.close()
    server.close()
  }
  if (errors.length) console.log(`console errors (${errors.length}):\n${errors.slice(0, 20).join('\n')}`)
  else console.log('console errors: none')
  console.log(`saved to ${outDir}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
