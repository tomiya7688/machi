// Terminal 1 checkpoints and counters (world-t1-shops.js), loaded after world-t1-gates.js.
// 3F departure: security checkpoint (belts, X-ray housing, walk-through gate, inspection table, partition, signs)
//   and three departure immigration booths, in the south-west corner of the hall, before the pier openings at z 64.6.
// 2F arrival: two immigration booths in the north foyer, and two customs counters with an inspection table
//   beside the south exit openings in the arrival hall wall (x -65).
// 4F Sky Town street: two restaurant table sets with chairs, and paper lanterns on poles.
// Sizes are estimates (推定). Floors: 3F y 5 and 4F y 10 follow game.js floor(); 2F y 0.
// Random values come from a hash (hh), not rand(), so the shared sequence is unchanged.
// Counts: window.T1_SHOPS_COUNTS.
(function(){
const cnt={boxes:0,signs:0}
const litM=new T.MeshStandardMaterial({map:patina,roughness:.88,emissive:0x222e34,emissiveMap:patina})
const lampM=new T.MeshBasicMaterial()
const acrylic=new T.MeshStandardMaterial({map:patina,roughness:.3,color:0x9fc3c4,transparent:true,opacity:.7,depthWrite:false,emissive:0x1d3538})
const hh=(a,b=0)=>{const v=Math.sin(a*91.7+b*47.3+5.1)*43758.5453;return v-Math.floor(v)}
const steelC=0x5d6b6f,frameC=0x3c4a4f,counterC=0x6d6256,topC=0xbcb8a6,beltC=0x252c2e,trayC=0x6a7478
// Solid box: visual piece plus a collision entry, the same as box() in world-core.js. rot is optional (visual only).
function bx(x,y,z,w,h,d,c,solid=false,m=litM,rot=null){
 if(rot){piece(0,x,y,z,w,h,d,c,m,rot);cnt.boxes++;return}
 box(x,y,z,w,h,d,c,solid,m);cnt.boxes++
}
// Board facing angle ang (0 = faces +z). Canvas text with a hash-based stain pattern (no rand()).
function tsign(x,y,z,w,h,ang,lines,bg='#132a30',fg='#e4e8dc'){
 const map=texture(512,Math.round(512*h/w),(c,W,Hh)=>{
  c.fillStyle=bg;c.fillRect(0,0,W,Hh);c.fillStyle='#d8b65a';c.fillRect(0,Hh*.9,W,Hh*.1)
  c.textAlign='center';c.fillStyle=fg
  if(lines[1]){c.font='bold '+Hh*.42+'px sans-serif';c.fillText(lines[0],W/2,Hh*.5,W*.94);c.font=Hh*.2+'px sans-serif';c.fillText(lines[1],W/2,Hh*.8,W*.9)}
  else{c.font='bold '+Hh*.6+'px sans-serif';c.fillText(lines[0],W/2,Hh*.7,W*.94)}
  for(let i=0;i<40;i++){c.fillStyle=i%3?'#4a2d1a33':'#0a141844';c.fillRect(hh(i,1)*W,hh(i,2)*Hh,2+hh(i,3)*40,1+hh(i,4)*3)}
 })
 const m=new T.Mesh(shapes[2],new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 m.position.set(x,y,z);m.rotation.y=ang;m.scale.set(w,h,1);scene.add(m);cullBy(m);cnt.signs++
}

// ================= 3F departure: security checkpoint (south-west corner, x -70.9..-62.3, z 41..53.5) =================
// Walls: x -70.9 (glazing). Columns at x -63, z 46 and 58 (world-terminal.js) stay outside this block.
// Belt line on the west side: frame 0.9 wide, top 0.78 high (y 5.0..5.8). Walkable aisle x -69.25..-67.4 beside it.
bx(-69.9,5.4,45.75,.9,.78,7.5,steelC,true)                    // queue belt, z 42.0..49.5 [推定]
bx(-69.9,5.82,45.75,.8,.05,7.4,beltC)                         // belt top (rubber)
for(const xt of [-70.3,-69.5]){                               // two tray stacks at the belt head
 for(let k=0;k<4;k++)bx(xt,5.03+k*.075,41.55,.46,.06,.36,trayC)
}
// X-ray housing across the belt at z 49.8..52.4, belt runs through it.
bx(-69.9,6.1,51.1,1.3,2.2,2.6,0x2b3f45,true)                  // housing, y 5.0..7.2 [推定]
bx(-69.9,7.4,50.4,.8,.45,.08,0x1a2326)                        // monitor on top (visual)
bx(-69.9,5.4,53.2,.9,.78,1.0,steelC,true)                     // outbound belt table, z 52.7..53.7
bx(-69.9,5.82,53.2,.8,.05,.9,beltC)
// Walk-through metal detector gate: arch with its opening facing the walk (z). Posts at x -67.6 and -65.0.
bx(-67.6,6.1,53.0,.14,2.2,.14,frameC,true)
bx(-65.0,6.1,53.0,.14,2.2,.14,frameC,true)
bx(-66.3,7.12,53.0,2.7,.22,.14,0x2b3f45)                      // arch beam (above head, no collision)
bx(-67.6,7.3,53.0,.2,.2,.2,0x8b3a30)                          // alarm lamps, reddish, one per post
bx(-65.0,7.3,53.0,.2,.2,.2,0x8b3a30)
// Inspection table (steel) east of the walking gap, z 54.5..56.5. Bins on top.
bx(-64.1,5.45,55.5,1.05,.9,2.0,steelC,true)
bx(-64.1,5.92,55.5,1.12,.05,2.1,0xb8c0c0)
bx(-64.4,6.13,55.0,.5,.1,.4,trayC)
bx(-63.8,6.13,56.2,.5,.1,.4,0x8b3a30)
// Partition: low panels separating the queue from the hall, x -67.0, z 42..48, top 6.3.
bx(-67.0,5.65,45.0,.08,1.3,6.0,frameC,true)
// Departure immigration booths, z 60.8..62.1, three booths (centres -69.6, -66.3, -63.0). Gaps of 1.8 m are the walkways to the pier openings.
for(const X of [-69.6,-66.3,-63.0]){
 bx(X,5.5,61.6,1.5,1.0,1.0,counterC,true)                     // booth body (staff side, south)
 bx(X,6.05,61.6,1.6,.08,1.2,topC)                              // desk top
 bx(X,6.5,60.85,1.5,.9,.05,0x9fc3c4,true,acrylic)       // glass screen, solid
 bx(X+.3,6.22,61.25,.3,.08,.2,0x1a2428)                        // passport reader
}
tsign(-68.2,7.1,41.2,3.6,.62,Math.PI,['保安検査場','SECURITY CHECK'])
tsign(-66.3,7.1,60.4,4.2,.6,Math.PI,['出国審査','DEPARTURE IMMIGRATION'])
tsign(-69.9,6.25,42.2,.8,.3,0,['手荷物','BAGS'],'#2b3f45')
// Toppled things and dust: a fallen tray and a dropped bin, not solid.
bx(-68.4,5.04,43.1,.46,.06,.36,trayC,false,litM,quat2(0,.2,.5))
bx(-64.7,5.12,57.4,.4,.2,.5,0x8a7a5a,false,litM,quat2(.3,0,1.5))

// ================= 2F arrival: immigration booths (north foyer) and customs counters (south exit) =================
// Immigration: two booths in the foyer x -70.9..-65.2, z -8.8..-3 (wall x -65, solid z -9..-3). Arrivals enter from the door at z -3..1.
for(const X of [-69.3,-66.4]){
 bx(X,.5,-6.9,1.3,1.0,1.0,counterC,true)                       // body, staff side north
 bx(X,1.05,-6.9,1.4,.08,1.2,topC)                              // desk top
 bx(X,1.5,-5.95,1.3,.9,.05,0x9fc3c4,true,acrylic)       // glass screen, passenger side south
 bx(X+.3,1.22,-6.3,.3,.08,.2,0x1a2428)                         // passport reader
}
tsign(-67.85,3.2,-5.5,3.6,.6,0,['入国審査','IMMIGRATION'])
tsign(-67.85,3.2,-8.6,1.8,.4,Math.PI,['検疫','QUARANTINE'],'#2b3f45')
// Customs: two counters along z beside the exit openings (x -65 wall, openings z -3..3 and 53..59). Aisle x -64.8..-62.5 stays walkable.
for(const zc of [53.6,57.4]){
 bx(-62.0,.5,zc,1.0,1.0,1.6,counterC,true)
 bx(-62.0,1.05,zc,1.1,.08,1.8,topC)
 bx(-62.0,1.13,zc-.5,.18,.05,.2,0xc65a46)                       // red lane light: declare
 bx(-62.0,1.13,zc+.5,.18,.05,.2,0x6fae7a)                       // green lane light: nothing to declare
}
tsign(-61.2,2.7,55.5,3.2,.55,-Math.PI/2,['税関','CUSTOMS'])
// Inspection table beside the aisle, away from the baggage belts (x -58.75..-57.25, z up to 48).
bx(-58.4,.45,56.0,1.4,.9,1.8,steelC,true)
bx(-58.4,.93,56.0,1.5,.05,1.9,0xb8c0c0)

// ================= 4F Sky Town street (x -84..-76, y 10): restaurant table sets and lanterns =================
// Two table sets on the street centre line. Each: round-cornered table (box top, pedestal) and four chairs, back to the wall side.
for(const zt of [16,40]){
 bx(-80,10.72,zt,1.0,.06,1.0,0x5b3b26)                        // table top
 bx(-80,10.35,zt,.14,.7,.14,0x2b2421,true)                    // pedestal (solid)
 for(const [dx,dz] of [[-.7,0],[.7,0],[0,-.7],[0,.7]]){
  bx(-80+dx,10.42,zt+dz,.42,.06,.42,0x6b4a33,true)            // seat (solid)
  bx(-80+dx*1.42,10.7,zt+dz*1.42,dx?.06:.42,.6,dz?.06:.42,0x6b4a33,false) // back rest, outward side
 }
}
// Paper lanterns on poles at the street centre, alternating sides (cream lantern, warm lamp colour).
for(const zl of [12,28,44]){
 bx(-78.8,11.5,zl,.1,3.0,.1,0x3a3f40,true)                     // pole (solid)
 piece(1,-78.8,12.95,zl,.44,.5,.44,0xf1e3b8,lampM)             // lantern body
 bx(-78.8,13.3,zl,.46,.05,.46,0x2b2421)                        // lantern cap
}

// ---- Counts for review. Triangle estimate: 12 per box, 24 per low cylinder, 2 per sign quad.
window.T1_SHOPS_COUNTS={boxes:cnt.boxes,signs:cnt.signs,trianglesEst:cnt.boxes*12+cnt.signs*2}

function quat2(rx,ry,rz){return new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))}
})()
