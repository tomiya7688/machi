// Runs inside the game page (see scripts/audit.mjs). Uses the game's own globals and rules, so the audit
// reflects what a player can actually do. Everything here is an expression evaluated over the DevTools protocol.
(() => {
 const out = { memories: [], places: {}, tide: {}, boat: {}, ui: {} }
 const keep = { x, z, y, yaw, crossingOpen, waterY, bx: boat.x, bz: boat.z, bon: boat.on }
 const LEVELS = [0, 3.5, 5, 10, -1.8, -0.9]

 // 1. Every memory has a spot where the player can stand and read it (same 2.65 m rule as the game loop).
 //    floor() picks the level from the walker's own height, so the plausible feet heights are tried.
 for (let i = 0; i < points.length; i++) {
  const [cx, cy, cz] = points[i]
  let at = null
  for (const feet of LEVELS.concat(cy - 1.63))
   for (let dx = -4; dx <= 4; dx += .25) for (let dz = -4; dz <= 4; dz += .25) {
    const X = cx + dx, Z = cz + dz
    if (i >= 7) crossingOpen = true // the causeway memories exist only while the causeway is open
    y = feet
    const fy = walkFloor(X, Z)
    if (fy === undefined || wallBlocked(X, fy, Z)) continue
    const d = Math.hypot(cx - X, cy - fy - 1.63, cz - Z)
    if (d < 2.65 && (!at || d < at.d)) at = { X, Z, fy, d }
   }
  crossingOpen = keep.crossingOpen
  let place = null
  if (at) {
   x = at.X; z = at.Z; y = at.fy
   try { place = locationName() } catch (e) { place = String(e) }
  }
  out.memories.push({ i, name: names[i], standable: !!at, at: at && [+at.X.toFixed(2), +at.fy.toFixed(2), +at.Z.toFixed(2)], place })
 }

 // 2. Walk flood fill from the spawn with the game's floor, wall and step rules. move() also refuses the train
 //    door line and the track bed; those two strips are repeated here.
 crossingOpen = true // the causeway counts as walkable at low tide
 const S = .5
 const doorNear = Z => { let n = 1e9; for (let c = 0; c < 4; c++) for (const d of [-5, 5]) n = Math.min(n, Math.abs(Z - (-12 - c * 19.6 + d))); return n }
 const strip = (X, Z) => (Z < 0 && X < -3.71 && X > -4.28 && doorNear(Z) > .5) || (Z < 0 && X > 3.55 && X < 9.45)
 const seen = new Set(), q = []
 const mark = (X, Z, f) => Math.round(X / S) + ',' + Math.round(Z / S) + ',' + Math.round(f * 4)
 y = 0
 const startFloor = walkFloor(keep.x, keep.z)
 seen.add(mark(keep.x, keep.z, startFloor))
 q.push([Math.round(keep.x / S), Math.round(keep.z / S), startFloor])
 while (q.length) {
  const [i0, k0, f] = q.pop()
  for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
   const X = (i0 + di) * S, Z = (k0 + dk) * S
   if (X < -130 || X > 20 || Z < -80 || Z > 70 || strip(X, Z)) continue
   y = f
   const nf = walkFloor(X, Z)
   if (nf === undefined || Math.abs(nf - f) > .25 || wallBlocked(X, nf, Z)) continue
   const n = mark(X, Z, nf)
   if (!seen.has(n)) { seen.add(n); q.push([i0 + di, k0 + dk, nf]) }
  }
 }
 out.cells = seen.size
 for (const k of seen) {
  const [a, b, f] = k.split(',')
  x = a * S; z = b * S; y = f / 4
  const n = locationName()
  out.places[n] = (out.places[n] || 0) + 1
 }
 for (let m = 0; m < points.length; m++) {
  const [cx, cy, cz] = points[m]
  let ok = false
  for (const feet of LEVELS.concat(cy - 1.63))
   for (const [dx, dz] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S], [S, S], [-S, -S], [S, -S], [-S, S]])
    if (Math.hypot(dx, cy - feet - 1.63, dz) < 2.65 && seen.has(mark(cx + dx, cz + dz, feet))) ok = true
  out.memories[m].walked = ok
 }

 // 3. Tide gating: the two causeway memories exist while the causeway is open and not while it is shut.
 crossingOpen = true
 out.tide.open7 = walkFloor(points[7][0], points[7][2])
 out.tide.open8 = walkFloor(points[8][0], points[8][2])
 crossingOpen = false
 out.tide.shut7 = walkFloor(points[7][0], points[7][2])
 out.tide.shut8 = walkFloor(points[8][0], points[8][2])
 crossingOpen = keep.crossingOpen

 // 4. The far docks: Flight of Dreams needs the deck level with the stage, Terminal 2 needs the pool and the stair.
 waterY = -.475 // high tide: the deck is highest
 out.boat.zaDeckOK = zaDeckOK()
 out.boat.zaPierWater = onWater(ZA_PIER.water[0], ZA_PIER.water[1])
 const pool = t2W(6, 6)
 boat.x = pool[0]; boat.z = pool[1]; boat.on = true
 out.boat.t2InPool = t2BoatInPool()
 const land = t2Landing()
 x = land.x; z = land.z; y = land.y
 out.boat.t2Landing = t2AtWaterStair(x, z) && t2FloorAt(x, z) === land.y
 boat.x = keep.bx; boat.z = keep.bz; boat.on = keep.bon; waterY = keep.waterY

 // 5. HUD surfaces: the journal draws its map, the settings dialog opens, the sound switch is remembered.
 try { journal(); out.ui.journal = modal.open && !!modal.querySelector('canvas'); modal.close() } catch (e) { out.ui.journal = String(e) }
 try { settingsDialog(); out.ui.settings = modal.open && !!document.querySelector('#optVol'); modal.close() } catch (e) { out.ui.settings = String(e) }
 try {
  const before = settings.audio
  document.getElementById('audio').click()
  const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}').audio
  out.ui.audio = { before, after: settings.audio, stored }
  document.getElementById('audio').click()
 } catch (e) { out.ui.audio = { error: String(e) } }

 // 6. Saving and restoring: the found memories and the position come back after a reload does loadProgress().
 try {
  const save = { found: [...found], ended, x, z, y, yaw }
  found.clear(); ended = false
  found.add(2); found.add(5); x = -5.5; z = 9.5; y = 0; yaw = 1.25
  saveProgress()
  const stored = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')
  found.clear(); ended = true; x = 0; z = 0; y = 0; yaw = 0
  loadProgress()
  out.ui.save = {
   written: stored.found && stored.found.length === 2 && stored.x === -5.5 && stored.z === 9.5,
   restored: found.has(2) && found.has(5) && found.size === 2 && Math.abs(x + 5.5) < .01 && Math.abs(z - 9.5) < .01 && Math.abs(yaw - 1.25) < .01 && ended === false
  }
  found.clear(); save.found.forEach(i => found.add(i)); ended = save.ended; x = save.x; z = save.z; y = save.y; yaw = save.yaw
  saveProgress()
 } catch (e) { out.ui.save = { error: String(e) } }

 // 7. The ending: once all nine are found, finish() opens the two closing pages and marks the game ended.
 try {
  const save = { found: [...found], ended }
  for (let i = 0; i < TOTAL; i++) found.add(i)
  update()
  finish()
  const first = modal.open && modal.querySelector('h2').textContent
  modal.querySelector('button').click()
  const second = modal.querySelector('h2').textContent
  modal.querySelector('button').click()
  out.ui.ending = { first, second, ended, closed: !modal.open }
  found.clear(); save.found.forEach(i => found.add(i)); ended = save.ended
  saveProgress()
 } catch (e) { out.ui.ending = { error: String(e) } }

 x = keep.x; z = keep.z; y = keep.y; yaw = keep.yaw
 return out
})()
