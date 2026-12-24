// Terminal 1 additions (world-t1-gates.js), loaded after world-skytown.js.
// Piers D (domestic) and I (international) at y 5, a bus apron and stairs at y 0, 6 shops on 3F at y 5,
// and 37 new storefronts on the Sky Deck west of Sky Town (24 existing + 37 = 61; see window.T1_COUNTS).
// Floor heights for walking are in game.js floor(); keep the two in step.
// Sizes are estimates (推定) unless marked [C] (read from the code) or [S] (sourced in t1_gaps.md).
// The ground under the piers and apron is island ground, top -1.9 (world-island.js ISLAND_GROUND_Y) [C].
// Random values come from a local seed. The global seed (world-core.js) is restored at the end,
// so the random sequence of the files loaded after this one does not change.
(function(){
const keepSeed=seed; seed=20263

const C={slab:0x4e5754,wall:0x596769,frame:0x3c4a4f,alu:0x7f8d90,steelC:0x5f7377,seat:0x33495a,
 desk:0x4b4037,timber:0x5e4330,sign:0x2b3f45,awn:0x3e4b4c,shopA:0x4d4a42,shopB:0x3f5057,dim:0x263e45}
// Counts are incremented by the code below, so the totals are what was built, not a formula.
const COUNT={gatesD:0,gatesI:0,busGates:0,jetBridges:0,shops3F:0,skyDeckShops:0,skyTownExisting:2*3*2*2} // existing: world-skytown.js loops, 2 streets x 3 pairs x 2 sides x 2 fronts [C]

// Solid or visual block from yb to yt, x0..x1, z0..z1 (box() with solid=true adds walls[] and solids[]).
function block(x0,x1,z0,z1,yb,yt,c,solid=false){ box((x0+x1)/2,(yb+yt)/2,(z0+z1)/2,x1-x0,yt-yb,z1-z0,c,solid) }

// Jet bridge stub: a 6.2 m tube from the pier wall (xw) out to xe, with a column under its middle (visual only, not walkable).
// Tube 2.4 m high, 2.6 m wide; floor at y 5 [推定].
function jetStub(xw,xe,zg){
 const x0=Math.min(xw,xe),x1=Math.max(xw,xe),xc=(x0+x1)/2
 block(x0,x1,zg-1.3,zg+1.3,5,7.4,C.wall)
 block(x0,x1,zg-1.4,zg+1.4,7.4,7.6,C.frame)
 block(x0,x1,zg-1.4,zg+1.4,4.7,5,C.frame)
 piece(1,xc,1.55,zg,.5,6.9,.5,C.steelC)
 COUNT.jetBridges++
}

// Contact gate or bus gate: a 3-seat block along z, starting at zg-1.2, and a counter (desk) at xd.
function gate(xs,xd,zg,y){
 seats(xs,y,zg-1.2,3)
 caseAt(xd,y,zg,C.desk)
}

// Pier shell: plinth from the island ground (-1.9) to the floor top, a floor plate and a roof slab.
// Walls are glazing (mullions, solid). Plants are rooted on the roof top and hang from the edges.
function pierShell(x0,x1,z0,z1,roofCx,roofCz,roofW,roofD){
 block(x0,x1,z0,z1,-1.9,4.9,C.slab)     // plinth [推定 block, visual]
 block(x0,x1,z0,z1,4.9,5,C.dim)         // floor plate, top y 5 [推定]
 block(roofCx-roofW/2,roofCx+roofW/2,roofCz-roofD/2,roofCz+roofD/2,14,14.5,C.frame) // roof slab, y 14..14.5 [推定]
}

// ---- Pier D (domestic): x -70..-54, z 66..116 [推定 footprint, design t1_design.md 2a]. 10 contact gates + 3 bus gates.
pierShell(-70,-54,66,116,-62,91,16.6,50)
block(-70,-34,65,66,4.9,5,C.dim)        // connector plate, z 65..66 (floor() rule: Z 64.6..66)
mullions(-70,5,91,.06,9,50)            // west glazing (outer), solid
mullions(-54,5,91,.06,9,50)            // east wall (service gap side), solid
mullions(-66,5,116,8,9,.06)            // south glazing x -70..-62, solid
mullions(-56,5,116,4,9,.06)            // south glazing x -58..-54, solid; door opening x -62..-58 is the stair
for(const zg of [70,80,90,100,110]){   // outer row (west), jet bridge stub attached to the west wall x -70
 gate(-68.2,-66.4,zg,5); jetStub(-70,-76,zg); COUNT.gatesD++
 gate(-56.9,-59.6,zg,5); COUNT.gatesD++ // inner row (east), faces the service gap: no stub fits in 4 m [推定]
}
for(const x of [-68,-62,-56]){ gate(x,x+1.4,141,0); COUNT.busGates++; COUNT.gatesD++ } // bus gates on the apron
// ---- Pier I (international): x -50..-34, z 66..121 [推定]. 11 contact gates + 3 bus gates.
pierShell(-50,-34,66,121,-42,93.5,16.6,55)
mullions(-34,5,93.5,.06,9,55)          // east glazing (outer), solid
mullions(-50,5,93.5,.06,9,55)          // west wall (service gap side), solid
mullions(-48,5,121,4,9,.06)            // south glazing x -50..-46, solid
mullions(-38,5,121,8,9,.06)            // south glazing x -42..-34, solid; door opening x -46..-42 is the stair
for(const zg of [70,78,86,94,102,110]){ gate(-47.6,-45.0,zg,5); COUNT.gatesI++ } // inner row (west), 6 gates
for(const zg of [74,82,90,98,106]){    // outer row (east), jet bridge stub attached to the east wall x -34
 gate(-36.1,-38.6,zg,5); jetStub(-34,-28,zg); COUNT.gatesI++
}
for(const x of [-48,-42,-36]){ gate(x,x+1.4,146,0); COUNT.busGates++; COUNT.gatesI++ }

// ---- Plant masses rooted on the roofs and hanging from the edges (on the roof top, y 14.5; edges outside the glazing).
for(const [x,z] of [[-66,74],[-58,92],[-64,108]])foliage(x,14.5,z,1.6,1.4,false,3)
for(const [x,z] of [[-44,78],[-38,100],[-42,114]])foliage(x,14.5,z,1.6,1.4,false,3)
for(const [x,z] of [[-71.1,80],[-71.1,100]])foliage(x,13.9,z,1.2,2.6,true,2)
for(const [x,z] of [[-33.1,84],[-33.1,108]])foliage(x,13.9,z,1.2,2.6,true,2)

// ---- Stairs from the pier edge (y 5) down to the apron (y 0). Treads 0.8 m run, 0.2 m rise: 24 treads.
// Tread k covers Z z0+0.8k..z0+0.8(k+1) with top y 5-0.2(k+1), the same values as game.js floor().
// Railings on both sides are solid (walls[]), 1.1 m above each tread.
function stairs(xa,xb,z0){
 for(let k=0;k<24;k++){
  const top=5-.2*(k+1), zc=z0+.8*k+.4
  block(xa,xb,zc-.4,zc+.4,0,top,C.timber)                       // board tread, filled down to the apron [推定]
  block(xa-.1,xa+.1,zc-.4,zc+.4,top,top+1.1,C.steelC,true)     // left rail
  block(xb-.1,xb+.1,zc-.4,zc+.4,top,top+1.1,C.steelC,true)     // right rail
 }
}
stairs(-62,-58,116)   // domestic: from pier D south edge z 116 to apron z 136
stairs(-46,-42,121)   // international: from pier I south edge z 121 to apron z 141

// ---- Bus apron: x -70..-34, z 121..150, top y 0, slab from the ground -1.9 [推定].
block(-70,-34,121,150,-1.9,0,C.slab)
block(-70.2,-69.8,121,150,0,1.1,C.wall,true)   // west parapet, 1.1 m [推定]
block(-34.2,-33.8,121,150,0,1.1,C.wall,true)   // east parapet
block(-70,-34,149.8,150.2,0,1.1,C.wall,true)   // south parapet
block(-70,-62,120.8,121.2,0,1.1,C.wall,true)   // north edge west of the domestic stair (void side)
block(-58,-50,120.8,121.2,0,1.1,C.wall,true)   // north edge east of the domestic stair (void side)
for(const z of [125,135,145]){ foliage(-70,1.12,z,1,1,false,2); foliage(-34,1.12,z,1,1,false,2) } // plants rooted on the parapets

// ---- 3F shops: x -45.5..-41.5 (free strip, design section 4), six units 6 m frontage at z centres 8..38 [推定].
function shop3F(zc){
 box(-41.4,6.6,zc,.2,3.2,6,C.wall,true)          // back wall
 box(-43.5,6.6,zc-2.9,4,3.2,.2,C.wall,true)       // partitions
 box(-43.5,6.6,zc+2.9,4,3.2,.2,C.wall,true)
 box(-44.7,5.55,zc,.6,1.1,4.4,C.desk,true)        // counter, front side
 box(-45.45,8.3,zc,.08,.6,5.2,C.sign)             // fascia sign (visual)
 box(-41.75,6.0,zc,.35,.08,5,C.timber)            // shelves (visual)
 box(-41.75,7.0,zc,.35,.08,5,C.timber)
 COUNT.shops3F++
}
for(const zc of [8,14,20,26,32,38])shop3F(zc)

// ---- Sky Deck storefronts, west of Sky Town: x -90 down to -141.3, z 21.5..34.5 [推定].
// The Sky Town deck (x -89..-71) and its 24 storefronts stay as they are (world-skytown.js). The Sky Deck (y 10) continues
// west at z 21.35..34.65 (game.js floor()). Two rows: north z 21.5..25.0 (front faces the aisle at z 25),
// south z 34.5..31.0 (front at z 31). Aisle z 25..31 is 6 m wide and stays open.
// Unit 2.7 m pitch, 3.5 m deep, 3.2 m high [推定]. Counters at the front, partitions at each unit's east edge.
const SKY={x0:-90,pitch:2.7,rows:[{n:19,zb:21.5,zf:25,sg:1,c:C.shopA},{n:18,zb:34.5,zf:31,sg:-1,c:C.shopB}]}
for(const row of SKY.rows){
 const depth=Math.abs(row.zf-row.zb),zc=(row.zb+row.zf)/2
 for(let k=0;k<row.n;k++){
  const xc=SKY.x0-(k+.5)*SKY.pitch
  box(xc,11.6,row.zb,SKY.pitch-.1,3.2,.2,row.c,true)                         // back wall (solid)
  box(xc+SKY.pitch/2,11.6,zc,.15,3.2,depth,row.c,true)                       // partition at the east edge (solid)
  box(xc,10.5,row.zf-row.sg*.45,SKY.pitch-.4,1,.5,C.desk,true)              // counter (solid)
  box(xc,13,zc+row.sg*.2,SKY.pitch-.1,.45,depth+.2,C.awn)                    // awning fascia (visual)
  box(xc,12.3,row.zf+row.sg*.05,SKY.pitch-.4,.4,.06,C.sign)                 // sign board (visual)
  if(k%2===0)box(xc+SKY.pitch/2,11.9,row.zf+row.sg*.15,.22,3.8,.22,C.frame) // post every second unit (visual)
  COUNT.skyDeckShops++
 }
}
// Canopy over both rows, y 13.9..14.15 [推定], about 51.3 m long. Plants rooted on its top.
const canopyW=19*SKY.pitch
box(SKY.x0-canopyW/2,13.9,28,canopyW,.25,13,C.frame)
for(const x of [-96,-106,-116,-126,-136])for(const z of [24.5,31.5])foliage(x,14.1,z,1.6,1.4,false,2)

// ---- Counts for review. Total storefronts = existing (world-skytown.js) + new Sky Deck units.
window.T1_COUNTS={
 gatesDomestic:COUNT.gatesD, gatesInternational:COUNT.gatesI, busGates:COUNT.busGates,
 jetBridges:COUNT.jetBridges, shops3F:COUNT.shops3F,
 skyTownExisting:COUNT.skyTownExisting, skyDeckNew:COUNT.skyDeckShops,
 skyTownTotal:COUNT.skyTownExisting+COUNT.skyDeckShops
}

seed=keepSeed
})()
