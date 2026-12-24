// Ivy over the arrival-hall glazing, broken into sections where the vines have fallen away.
vineRun(-63.6,-2,-63.6,62,13.4,8,.22)
// Vine curtains draping from the platform canopy edges, as on the elevated structures in the references.
vineRun(-9.1,-76,-9.1,10,6.1,5,.08);vineRun(15.1,-76,15.1,10,6.1,5,.08)
// Dense plant mass over the arrival-hall glazing: foliage forms the wall, not thin strands.
// Clumps rise from the 2F floor (y=5.2) and thin out with height, as growth under gravity does.
// Each clump also gets a stem from the floor and three card layers at fixed angles (no rand()), so the wall has depth
// from the hall instead of reading as one sheet. The rand() draws keep their original order (y, z, then foliage).
const ruinLayers=[ // [dx, dy, dz, size, rotX, rotY, rotZ] offsets from the clump centre (estimates); small tilts keep the cards inside plantFree
 [.9,-.3,.4,2.1,.15,.9,.1],
 [.4,-1,-.5,2,-.12,2.1,-.1],
 [-.2,.3,.8,1.9,.2,.3,.08]]
function ruinVolume(x,y,z){
 if(!plantClear(x,y,z,2.6,2.4))return
 // Stem: from under the clump on the 2F floor, leaning west toward the glazed light (estimate).
 const base=new V(x+.3,5.2,z),top=new V(x-.2,y,z),d=top.clone().sub(base),len=d.length()
 if(len>.05)piece(1,(base.x+top.x)/2,(base.y+top.y)/2,(base.z+top.z)/2,.07,len,.07,0x60542b,metal,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
 for(const [dx,dy,dz,s,rx,ry,rz] of ruinLayers){
  const h=s*1.18,cx=x+dx,cy=Math.max(y+dy,5.2+h*.5),cz=z+dz
  if(!plantClear(cx,cy,cz,s,h))continue
  piece(2,cx,cy,cz,s,h,1,0xffffff,leaves,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
 }
}
for(let z=-6;z<64;z+=3){ if(rand()<.2)continue; for(const [y,p] of [[5.4,1],[7.6,.7],[9.8,.4]]) if(rand()<p){
 const yy=y+rand()*.4,zz=z+rand()*1.5
 foliage(-63.3,yy,zz,2.6,2.4,false,3)
 ruinVolume(-63.3,yy,zz)
} }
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
// Private PRNG for the rubble shapes, colours and debris, so the world rand() sequence is not touched.
const rubblePRNG=(()=>{let s=20417;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}})()
// Broken concrete: deformed polyhedra (chunks) and flat-bottomed slabs with a rough top.
// Each shape is built once and shared by every piece that uses it (instancing).
// Every shape spans exactly [-.5,.5] on each axis, with a flat face at the bottom, so it rests on its base.
const rubbleGeoms=(()=>{
 const make=(base,jit,flat)=>{
  const g=base.toNonIndexed(),pos=g.attributes.position,n=pos.count,a=new Float32Array(n*3),off=new Map()
  for(let i=0;i<n;i++){  // same corner gets the same offset in every triangle, so the surface stays closed
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),k=x.toFixed(3)+','+y.toFixed(3)+','+z.toFixed(3)
   if(!off.has(k))off.set(k,[(rubblePRNG()-.5)*jit,(rubblePRNG()-.5)*jit,(rubblePRNG()-.5)*jit])
   const o=off.get(k);a[3*i]=x+o[0];a[3*i+1]=y+o[1];a[3*i+2]=z+o[2]
  }
  let lo=Infinity,hi=-Infinity,mx=0,mz=0
  for(let i=0;i<n;i++){lo=Math.min(lo,a[3*i+1]);hi=Math.max(hi,a[3*i+1]);mx=Math.max(mx,Math.abs(a[3*i]));mz=Math.max(mz,Math.abs(a[3*i+2]))}
  for(let i=0;i<n;i++){
   let t=(a[3*i+1]-lo)/(hi-lo)
   if(t<flat)t=0  // the broken-off base becomes one flat face on the floor
   a[3*i+1]=t-.5;a[3*i]/=2*mx;a[3*i+2]/=2*mz
  }
  g.setAttribute('position',new T.BufferAttribute(a,3))
  g.computeVertexNormals();g.computeBoundingBox()
  return g
 }
 return {
  chunks:[make(new T.IcosahedronGeometry(1,0),.45,.12),make(new T.IcosahedronGeometry(1,0),.6,.2),make(new T.DodecahedronGeometry(1,0),.35,.1)],
  slabs:[make(new T.BoxGeometry(1,1,1,2,1,2),.4,.18),make(new T.BoxGeometry(1,1,1,2,1,2),.55,.22)]
 }
})()
const chunkK=rubbleGeoms.chunks.map(g=>{shapes.push(g);return shapes.length-1})
const slabK=rubbleGeoms.slabs.map(g=>{shapes.push(g);return shapes.length-1})
const rubbleX=new T.Vector3(1,0,0)
// Lowest point of a shape after scale (w,h,d) and a tilt t about its own x axis, as a local y offset.
function lowestY(g,w,h,d,t){
 const p=g.attributes.position,c=Math.cos(t),s=Math.sin(t);let m=Infinity
 for(let j=0;j<p.count;j++){const y=h*p.getY(j)*c-d*p.getZ(j)*s;if(y<m)m=y}
 return m
}
const rebars=[],looseBoxes=[]  // loose rebar to lay on the floor; debris and rebar footprints already placed
// Support under a footprint on the floor or on a low solid. Null if it hangs over a gap, hits a tall solid, or crosses the track.
function floorBase(x,z,w,d,yaw){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),hx=(Math.abs(cy)*w+Math.abs(sy)*d)/2,hz=(Math.abs(sy)*w+Math.abs(cy)*d)/2
 if(x+hx>TRACK[0]&&x-hx<TRACK[1])return null
 const pts=[]
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){const u=(i+.5)/6*w-w/2,v=(j+.5)/4*d-d/2;pts.push([x+u*cy+v*sy,z-u*sy+v*cy])}
 const inside=(o,p)=>p[0]>o.x0&&p[0]<o.x1&&p[1]>o.z0&&p[1]<o.z1
 const sups=pts.map(p=>{let m=0;for(const o of solids)if(o.y1<=1.2&&inside(o,p))m=Math.max(m,o.y1);return m})
 const base=Math.max(...sups)
 if(sups.some(v=>v<base-.01))return null
 if(solids.some(o=>o.y1>1.2&&o.y0<base+.5&&pts.some(p=>inside(o,p))))return null
 return base
}
// A free spot for a small piece: resting on a support and clear of every placed piece.
function looseSpot(x,z,w,d,yaw,h){
 const base=floorBase(x,z,w,d,yaw)
 if(base===null)return null
 const cy=Math.cos(yaw),sy=Math.sin(yaw),hx=(Math.abs(cy)*w+Math.abs(sy)*d)/2,hz=(Math.abs(sy)*w+Math.abs(cy)*d)/2
 const hit=o=>o.x0<x+hx&&o.x1>x-hx&&o.z0<z+hz&&o.z1>z-hz&&o.y0<base+h&&o.y1>base
 if(restBoxes.some(hit)||looseBoxes.some(hit))return null
 looseBoxes.push({x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz,y0:base,y1:base+h})
 return base
}
function rubble(x0,x1,z0,z1,n){
 for(let i=0;i<n*G;i++){
  const w=.25+rand()*.6,h=.18+rand()*.22,d=w*(.7+rand()*.6),yaw=rand()*pi
  const p=restPlace([x0,x1,z0,z1],w,d,h,yaw)
  if(!p)continue
  // Most pieces are chunks; about a third are slab fragments, tilted a little where they rest.
  const slab=rubblePRNG()<.35
  const k=slab?slabK[Math.floor(rubblePRNG()*slabK.length)]:chunkK[Math.floor(rubblePRNG()*chunkK.length)]
  const q=new T.Quaternion().setFromAxisAngle(up,yaw)
  let lift=h/2
  if(slab){
   const t=(rubblePRNG()-.5)*.3
   q.multiply(new T.Quaternion().setFromAxisAngle(rubbleX,t))
   lift=-lowestY(shapes[k],w,h,d,t)  // lowest corner sits on the rest surface
  }
  piece(k,p.x,p.y-h/2+lift,p.z,w,h,d,rubbleGreys[i%3],metal,q)
  // The rebar that used to stand up from a chunk is laid flat on the floor instead.
  // Three rand() draws are kept, so the sequence is unchanged.
  if(rand()<.08){const bx=(rand()-.5)*.6,_by=rand(),bz=(rand()-.5)*.6;rebars.push({x:p.x,z:p.z,r:Math.max(w,d)/2,ux:bx,uz:bz,len:.5+rubblePRNG()*.4})}
 }
}
rubble(5,14,-76,0,140)      // platform: fallen concrete along the tracks side
rubble(-70,-40,-4,60,180)   // concourse floor
// Fallen roof panels lying flat on the concourse floor, each resting on what is beneath it.
for(let i=0;i<10;i++){
 const yaw=rand()*pi,p=restPlace([-70,-40,-2,58],2.4,1.4,.12,yaw,12)
 if(p)piece(0,p.x,p.y,p.z,2.4,.12,1.4,white,metal,new T.Quaternion().setFromAxisAngle(up,yaw))
}
// Small debris around the chunks, and the loose rebar, placed last so every earlier piece is already known.
for(const o of restBoxes.slice()){
 if(rubblePRNG()<.6)continue
 const cx=(o.x0+o.x1)/2,cz=(o.z0+o.z1)/2,R0=Math.max(o.x1-o.x0,o.z1-o.z0)/2
 for(let j=0,n=1+(rubblePRNG()<.4?1:0);j<n;j++){
  const a=rubblePRNG()*2*pi,r=R0+.06+rubblePRNG()*.3,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r
  const w=.08+rubblePRNG()*.14,h=.05+rubblePRNG()*.08,d=w*(.6+rubblePRNG()*.7),yaw=rubblePRNG()*pi
  const base=looseSpot(x,z,w,d,yaw,h)
  if(base===null)continue
  const k=chunkK[Math.floor(rubblePRNG()*chunkK.length)]
  piece(k,x,base+h/2,z,w,h,d,rubbleGreys[Math.floor(rubblePRNG()*3)],metal,new T.Quaternion().setFromAxisAngle(up,yaw))
 }
}
for(const r of rebars){
 let ux=r.ux,uz=r.uz,L=Math.hypot(ux,uz)
 if(L<.05){ux=1;uz=0;L=1}
 ux/=L;uz/=L
 const cx=r.x+ux*(r.r+r.len/2+.02),cz=r.z+uz*(r.r+r.len/2+.02),yaw=Math.atan2(-uz,ux)
 const base=looseSpot(cx,cz,r.len,.06,yaw,.06)
 if(base===null)continue
 piece(0,cx,base+.03,cz,r.len,.06,.06,0x6b4a33,metal,new T.Quaternion().setFromAxisAngle(up,yaw))
}
