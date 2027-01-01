// Builds the minimal static web bundle into dist/ for Tauri, itch.io, BOOTH, DLsite, and DMM.
// Reads the script list directly from index.html so there is no second list to maintain.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')

const indexPath = path.join(root, 'index.html')
const html = fs.readFileSync(indexPath, 'utf8')

const files = new Set(['index.html', 'THREE-LICENSE', 'boot-guard.js'])
for (const match of html.matchAll(/<script[^>]+src="([^"]+)"/g)) {
  const ref = match[1].split(/[?#]/)[0]
  if (/^(https?:|\/\/|data:)/.test(ref)) continue
  files.add(ref)
}
for (const name of fs.readdirSync(root)) {
  if (/^\d+\.png$/.test(name)) files.add(name)
}

fs.rmSync(dist, { recursive: true, force: true })
fs.mkdirSync(dist, { recursive: true })

let totalBytes = 0
for (const rel of files) {
  const src = path.join(root, rel)
  if (!fs.existsSync(src)) {
    throw new Error(`Missing runtime file referenced for build: ${rel}`)
  }
  const dest = path.join(dist, rel)
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(src, dest)
  totalBytes += fs.statSync(dest).size
}

console.log(`Built dist/: ${files.size} files (${(totalBytes / 1024 / 1024).toFixed(2)} MB)`)
