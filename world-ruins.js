overgrow(-16,16,14,42,.3,300)    // access plaza floor
overgrow(6,14,-76,0,.25,420)     // platform edge and tracks-side ground
overgrow(-40,-17,18,38,.3,160)   // link bridge floor
// Ivy over the arrival-hall glazing, broken into sections where the vines have fallen away.
for(let z=-2;z<62;z+=1.6){ if(rand()<.3)continue; vine(-63.6,13.4,z,4+rand()*4) }
// Vine curtains draping from the platform canopy edges, as on the elevated structures in the references.
for(let z=-76;z<10;z+=2.5){ if(rand()<.4)continue; vine(-9.1,6.1,z,3+rand()*2.5); vine(15.1,6.1,z,3+rand()*2.5) }
// Dense plant mass over the arrival-hall glazing: foliage forms the wall, not thin strands.
// Clumps rise from the 2F floor (y=5.2) and thin out with height, as growth under gravity does.
for(let z=-6;z<64;z+=3){ if(rand()<.2)continue; for(const [y,p] of [[5.4,1],[7.6,.7],[9.8,.4]]) if(rand()<p) foliage(-63.3,y+rand()*.4,z+rand()*1.5,2.6,2.4,false,3) }
// Ivy over the platform-side glazing, with gaps.
for(let z=-6;z<12;z+=1.8){ if(rand()<.35)continue; foliage(-4.2,2+rand()*3,z,1.2,2.4+rand()*1.2,true,2) }
// Hall trees stand on the 2F floor (y=5) and stay below the canopy; the outside tree stands on the ground.
tree(-62,5,9,6);tree(-46,5,43.3,6);tree(-30,0,28,9)
tree(-64,5,22,6)
// Spalled concrete: rubble at the foot of the pillars, with exposed rebar.
// Resting pieces: a loose piece sits on the highest low solid under its footprint (or the ground, y=0).
// Tall solids the footprint reaches (walls, pillars) reject the spot; overhead solids are ignored.
// Placed pieces never overlap each other (AABB test) and never enter the track gap.
const restBoxes=[]
function restPlace(zone,w,d,h,yaw,tries=8){
 const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw))
 const hx=(c*w+s*d)/2,hz=(s*w+c*d)/2  // axis-aligned bound of the rotated footprint (for the rest-box test)
 const cy=Math.cos(yaw),sy=Math.sin(yaw)
 for(let t=0;t<tries;t++){
  const x=zone[0]+rand()*(zone[1]-zone[0]),z=zone[2]+rand()*(zone[3]-zone[2])
  const x0=x-hx,x1=x+hx,z0=z-hz,z1=z+hz
  if(x1>TRACK[0]&&x0<TRACK[1])continue
  // Support is sampled on the real rotated footprint, not its bound: a piece must sit on a surface under all of it.
  const pts=[]
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){const u=(i+.5)/6*w-w/2,v=(j+.5)/4*d-d/2;pts.push([x+u*cy+v*sy,z-u*sy+v*cy])}
  const inside=(o,p)=>p[0]>o.x0&&p[0]<o.x1&&p[1]>o.z0&&p[1]<o.z1
  const sups=pts.map(p=>{let m=0;for(const o of solids)if(o.y1<=1.2&&inside(o,p))m=Math.max(m,o.y1);return m})
  const base=Math.max(...sups)
  if(sups.some(v=>v<base-.01))continue
  const top=base+h
  if(solids.some(o=>o.y1>1.2&&o.y0<top&&pts.some(p=>inside(o,p))))continue
  if(restBoxes.some(o=>o.x0<x1&&o.x1>x0&&o.z0<z1&&o.z1>z0&&o.y0<top&&o.y1>base))continue
  restBoxes.push({x0,x1,y0:base,y1:top,z0,z1})
  return {x,y:base+h/2,z}
 }
 return null
}
const rubbleGreys=[0x9b978c,0x8a877e,0xa7a295]
function rubble(x0,x1,z0,z1,n){
 for(let i=0;i<n*G;i++){
  const w=.25+rand()*.6,h=.18+rand()*.22,d=w*(.7+rand()*.6),yaw=rand()*pi
  const p=restPlace([x0,x1,z0,z1],w,d,h,yaw)
  if(!p)continue
  piece(0,p.x,p.y,p.z,w,h,d,rubbleGreys[i%3],metal,new T.Quaternion().setFromAxisAngle(up,yaw))
  if(rand()<.08)beam(p.x,p.y+h*.3,p.z,p.x+(rand()-.5)*.6,p.y+h/2+.9+rand()*.8,p.z+(rand()-.5)*.6,.03,0x6b4a33)
 }
}
rubble(5,14,-76,0,140)      // platform: fallen concrete along the tracks side
rubble(-70,-40,-4,60,180)   // concourse floor
// Fallen roof panels lying flat on the concourse floor, each resting on what is beneath it.
for(let i=0;i<10;i++){
 const yaw=rand()*pi,p=restPlace([-70,-40,-2,58],2.4,1.4,.12,yaw,12)
 if(p)piece(0,p.x,p.y,p.z,2.4,.12,1.4,white,metal,new T.Quaternion().setFromAxisAngle(up,yaw))
}
