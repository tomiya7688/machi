// Playtest audit: opens the real page in headless Chrome (or Edge) over the DevTools protocol and checks,
// with the game's own rules, that every memory can be stood under and walked to from the spawn, that the
// tide opens and closes the causeway, that the far docks can be reached, and that the journal, the settings
// dialog and the sound switch work. Exits 1 when a check fails.
//
//   node scripts/audit.mjs            (or: npm run audit)
//   CHROME=/path/to/chrome node scripts/audit.mjs
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const port = 9333
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'machi-audit-'))

const chrome = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser'
].find(p => p && fs.existsSync(p))
if (!chrome) {
  console.error('No Chrome or Edge found. Set CHROME to the browser binary.')
  process.exit(1)
}

const url = 'file:///' + path.join(root, 'index.html').replace(/\\/g, '/')
const browser = spawn(chrome, [
  '--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profile,
  '--no-first-run', '--disable-extensions', '--hide-scrollbars',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--window-size=1280,800', url
], { stdio: 'ignore' })

const sleep = ms => new Promise(r => setTimeout(r, ms))
const cleanup = code => {
  try { browser.kill() } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }) } catch {}
  process.exit(code)
}

let target = null
for (let i = 0; i < 60 && !target; i++) {
  await sleep(500)
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
    target = list.find(t => t.type === 'page' && t.url.startsWith('file'))
  } catch {}
}
if (!target) { console.error('The browser did not expose a DevTools page.'); cleanup(1) }

const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
let id = 0
const pending = new Map()
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } }
const send = (method, params = {}) => new Promise(res => { const n = ++id; pending.set(n, res); ws.send(JSON.stringify({ id: n, method, params })) })
const evaluate = async expression => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  const ex = r.result?.exceptionDetails
  if (ex) throw new Error(ex.exception?.description || ex.text)
  return r.result?.result?.value
}

console.log('loading', url)
// An evaluation made while the page is still loading can lose its context and return nothing, so poll from here.
let built = -1
for (let i = 0; i < 900; i++) {
  const ms = await evaluate('window.__floorBuildMs === undefined ? 0 : Math.max(1, Math.round(window.__floorBuildMs))')
  if (ms > 0) { built = ms; break }
  await sleep(200)
}
if (!(built > 0)) { console.error('The world did not finish building.'); cleanup(1) }
console.log('world built in', built, 'ms')

const report = await evaluate(fs.readFileSync(path.join(root, 'scripts/audit-page.js'), 'utf8'))
ws.close()

// ---- report ---------------------------------------------------------------------------------------------------
const bad = []
for (const m of report.memories) {
  const ok = m.standable && m.walked
  if (!ok) bad.push(`memory ${m.i} ${m.name}: standable=${m.standable} walked=${m.walked}`)
  console.log(`${ok ? 'ok  ' : 'FAIL'} memory ${m.i} ${m.name}${m.at ? ` at ${m.at.join(', ')} (${m.place})` : ''}`)
}
console.log('walked cells:', report.cells)
console.log('places reached:', Object.entries(report.places).map(([n, c]) => `${n} (${c})`).join(', '))
for (const name of ['風の湯', 'スカイタウン', 'スカイデッキ', 'レンガ通り', 'ちょうちん横丁', '第１ターミナル・出発', '第１ターミナル・到着', '空港エプロン', 'ミュースカイ車内']) {
  if (!report.places[name]) bad.push(`place not reachable on foot: ${name}`)
}
if (report.tide.open7 === undefined || report.tide.open8 === undefined) bad.push('the causeway memories have no floor while the causeway is open')
if (report.tide.shut7 !== undefined || report.tide.shut8 !== undefined) bad.push('the causeway memories have a floor while the causeway is closed')
console.log('tide gating:', JSON.stringify(report.tide))
if (!report.boat.zaDeckOK) bad.push('Flight of Dreams pier cannot be stepped onto at high tide')
if (!report.boat.zaPierWater) bad.push('the water at the Flight of Dreams pier is not navigable')
if (!report.boat.t2InPool) bad.push('the boat cannot enter the Terminal 2 pool')
if (!report.boat.t2Landing) bad.push('the Terminal 2 water stair has no landing tread')
console.log('boat:', JSON.stringify(report.boat))
if (!report.ui.journal) bad.push('the journal did not open with a map')
if (!report.ui.settings) bad.push('the settings dialog did not open')
if (report.ui.audio.after !== !report.ui.audio.before || report.ui.audio.stored !== report.ui.audio.after) bad.push('the sound switch was not remembered')
if (!report.ui.save?.written || !report.ui.save?.restored) bad.push('the save was not written or restored: ' + JSON.stringify(report.ui.save))
if (report.ui.ending?.first !== '島の音を三つ' || !String(report.ui.ending?.second).includes('海の音') || report.ui.ending?.ended !== true || report.ui.ending?.closed !== true) bad.push('the ending did not play through: ' + JSON.stringify(report.ui.ending))
console.log('ui:', JSON.stringify(report.ui))

if (bad.length) {
  console.error('\nAUDIT FAILED')
  for (const b of bad) console.error(' -', b)
  cleanup(1)
}
console.log('\nAUDIT PASSED')
cleanup(0)
