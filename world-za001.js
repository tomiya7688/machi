// ZA001 (Boeing 787-8, first airframe) inside the ruined Flight of Dreams (way/729350764, 24 m, 4 storeys).
// Loads after world-island.js: it reads ISLAND_* to check the copies in BLD_CLIP_ZONES (world-buildings.js).
// The airframe is the same builder as the outdoor aircraft (acAirframe in world-aircraft.js), with its own origin.
// Positions are ESTIMATES (推定): the interior layout is not sourced. Only the type, the indoor display and the 24 m height are sourced.
// Ground floor: y 0 inside the outline (zaFloorAt). Stage: a landing on the west side, y -0.15, reached only by boat near high tide.
// Upper storeys (推定 6 m each, y 6 / 12 / 18): galleries in a band 5 m deep round the hall, stairs as flights on the north-east edge.
// floor() (zaFloorAt) is height-aware: it returns the floor that is at or just below the player's height y (see zaFloorAt).

// Copies must match the island file (ISLAND_BASIN and ISLAND_CHANNELS[0]).
{
 const same=(u,v)=>JSON.stringify(u)===JSON.stringify(v)
 if(!same(BLD_CLIP_ZONES[0],ISLAND_BASIN)||!same(BLD_CLIP_ZONES[1],ISLAND_CHANNELS[0]))console.warn('za001: BLD_CLIP_ZONES no longer matches ISLAND_BASIN / ISLAND_CHANNELS[0] (world-buildings.js)')
}

const ZA_BLD=BLD_DATA.find(b=>b.id==='way/729350764')
const ZA_DOOR=BLD_SPECIAL[ZA_BLD.id].door
const ZA_OUTLINE=bldClean(ZA_BLD.p)
const ZA_STAGE_Y=-.15  // stage top (estimate); the ground floor is at y 0, a step of .15 m (move() allows .25)
const ZA_STAGE_D=5 // stage depth out from the wall (estimate)
// The plane: nose +x, centre on the building's axis (x 80, z 490), its floor at y 0 (+0.9 m against the outdoor apron top -0.9).
// Fit check (scratchpad/inv/za001_fit.py): with a 2 m walkway the fuselage, wings and tails stay inside the outline.
const ZA_CX=80, ZA_CZ=490
acAirframe(ZA_CZ,ZA_CX,.9)
acMergeAll()
// Landing gear is solid for the player and for plants: one box per wheel pair or bogie (AC_GEAR, 0 to 1.3 m high).
{
 for(const [u,v] of AC_GEAR){
  const x=ZA_CX+28.36-u,z=ZA_CZ+v,hx=u>10?1.4:.6,hz=u>10?.95:.65
  walls.push([x-hx,x+hx,z-hz,z+hz,0,1.3])
  solids.push({x0:x-hx,x1:x+hx,y0:0,y1:1.3,z0:z-hz,z1:z+hz})
 }
}

// Door geometry on the west edge (a -> b). n is the outward normal, the same as bldBuild computes it.
const ZA_EA=ZA_DOOR.a, ZA_EB=ZA_DOOR.b
const ZA_EDX=ZA_EB[0]-ZA_EA[0], ZA_EDZ=ZA_EB[1]-ZA_EA[1], ZA_EL=Math.hypot(ZA_EDX,ZA_EDZ)
const ZA_SG=bldSign(ZA_OUTLINE)
const ZA_N=[ZA_SG*ZA_EDZ/ZA_EL,-ZA_SG*ZA_EDX/ZA_EL]
const ZA_D0=[ZA_EA[0]+ZA_EDX*ZA_DOOR.t0,ZA_EA[1]+ZA_EDZ*ZA_DOOR.t0]
const ZA_D1=[ZA_EA[0]+ZA_EDX*ZA_DOOR.t1,ZA_EA[1]+ZA_EDZ*ZA_DOOR.t1]
const ZA_DC=[(ZA_D0[0]+ZA_D1[0])/2,(ZA_D0[1]+ZA_D1[1])/2]
// The stage runs 1 m inside the outline as well, so the floor steps from 0 (inside) to -0.15 (stage) with no gap on the wall line.
const ZA_IN=1
const ZA_STAGE=[[ZA_D0[0]-ZA_N[0]*ZA_IN,ZA_D0[1]-ZA_N[1]*ZA_IN],[ZA_D1[0]-ZA_N[0]*ZA_IN,ZA_D1[1]-ZA_N[1]*ZA_IN],[ZA_D1[0]+ZA_N[0]*ZA_STAGE_D,ZA_D1[1]+ZA_N[1]*ZA_STAGE_D],[ZA_D0[0]+ZA_N[0]*ZA_STAGE_D,ZA_D0[1]+ZA_N[1]*ZA_STAGE_D]]
// Boat pier: the player lands at ZA_PIER.land (on the stage); the boat moors at ZA_PIER.water (on the water side, 1.6 m out from the stage edge).
const ZA_PIER={land:[ZA_DC[0]+ZA_N[0]*(ZA_STAGE_D-1.2),ZA_DC[1]+ZA_N[1]*(ZA_STAGE_D-1.2)],water:[ZA_DC[0]+ZA_N[0]*(ZA_STAGE_D+1.6),ZA_DC[1]+ZA_N[1]*(ZA_STAGE_D+1.6)]}

// Stage slab: a box from the sea bed (-4.2) to its top, rotated to the edge direction.
{
 const ux=ZA_EDX/ZA_EL,uz=ZA_EDZ/ZA_EL
 const w=ZA_EL*(ZA_DOOR.t1-ZA_DOOR.t0), D=ZA_STAGE_D+ZA_IN, cx=ZA_DC[0]+ZA_N[0]*(ZA_STAGE_D-ZA_IN)/2, cz=ZA_DC[1]+ZA_N[1]*(ZA_STAGE_D-ZA_IN)/2
 const q=new T.Quaternion().setFromAxisAngle(up,Math.atan2(-uz,ux))
 const top=ZA_STAGE_Y,bot=BLD_FOUND_Y
 piece(0,cx,(top+bot)/2,cz,w,top-bot,D,0x4b5450,metal,q)
}

function zaInStage(X,Z){
 const P=ZA_STAGE;let inside=false
 for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],zi=P[i][1],xj=P[j][0],zj=P[j][1];if((zi>Z)!==(zj>Z)&&X<(xj-xi)*(Z-zi)/(zj-zi)+xi)inside=!inside}
 return inside
}
// ---- Upper storeys (estimate, 推定). Floors at y 6, 12, 18 (4 storeys, 6 m each). The outline is cut back ZA_BAND_W m on every side:
// the band between the outline and ZA_INNER carries the galleries (the same band for every storey); the centre is the open hall at ground level.
// Stairs: flights of 30 treads (0.3 m run, 0.2 m rise, 9 m long) along the north-east edge. A flight's footprint has no slab at or below its top.
const ZA_LEVELS=[6,12,18],ZA_BAND_W=5,ZA_TREAD=.3,ZA_RISE=.2
// Inner edge of the band: every outline edge moved ZA_BAND_W m into the building, corners mitred.
function zaInnerPoly(P,d){
 const n=P.length,sg=bldSign(P),L=[]
 for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l;L.push([a[0]-uz*sg*d,a[1]+ux*sg*d,ux,uz])}
 return L.map((B,i)=>{const A=L[(i+n-1)%n],cr=A[2]*B[3]-A[3]*B[2]
  if(Math.abs(cr)<1e-9)return [B[0],B[1]]
  const t=((B[0]-A[0])*B[3]-(B[1]-A[1])*B[2])/cr
  return [A[0]+A[2]*t,A[1]+A[3]*t]})
}
const ZA_INNER=zaInnerPoly(ZA_OUTLINE,ZA_BAND_W)
// Band: inside the outline and outside the inner edge.
const zaBand=(X,Z)=>bldInPoly(ZA_OUTLINE,X,Z)&&!bldInPoly(ZA_INNER,X,Z)
// Distance from (X,Z) to the edges of polygon P.
function zaEdgeDist(P,X,Z){
 let best=1e9
 for(let i=0;i<P.length;i++){
  const [ax,az]=P[i],[bx,bz]=P[(i+1)%P.length],dx=bx-ax,dz=bz-az
  const t=Math.max(0,Math.min(1,((X-ax)*dx+(Z-az)*dz)/(dx*dx+dz*dz)))
  best=Math.min(best,Math.hypot(X-ax-dx*t,Z-az-dz*t))
 }
 return best
}
// Stairs frame: the north-east edge from ZA_NE_A along ZA_NE_U; ZA_NE_N points into the building.
const ZA_NE_A=[111.7,457.1]
const ZA_NE_U=(()=>{const dx=125.7-111.7,dz=529.4-457.1,l=Math.hypot(dx,dz);return [dx/l,dz/l]})()
const ZA_NE_N=[-ZA_NE_U[1]*ZA_SG,ZA_NE_U[0]*ZA_SG]
const ZA_FL_RUN=30*ZA_TREAD, ZA_FL_D0=.6, ZA_FL_D1=3 // run 9 m; footprint 0.6..3.0 m in from the wall
const ZA_FLIGHTS=[{s0:10,b:0,t:6},{s0:40,b:6,t:12},{s0:60,b:12,t:18}] // b: bottom height, t: top height
// (s,d) of a point in the stairs frame.
function zaFrame(X,Z){const dx=X-ZA_NE_A[0],dz=Z-ZA_NE_A[1];return [dx*ZA_NE_U[0]+dz*ZA_NE_U[1],dx*ZA_NE_N[0]+dz*ZA_NE_N[1]]}
function zaInFoot(f,X,Z,m=0){const [s,d]=zaFrame(X,Z);return s>=f.s0-m&&s<=f.s0+ZA_FL_RUN+m&&d>=ZA_FL_D0-m&&d<=ZA_FL_D1+m}
// Tread height of flight f at stairs-frame position s (the tread the point stands on).
function zaRise(f,s){const k=Math.min(29,Math.max(0,Math.floor((s-f.s0)/ZA_TREAD)));return f.b+(k+1)*ZA_RISE}
const zaOnFlight=(X,Z,m=0)=>ZA_FLIGHTS.some(f=>zaInFoot(f,X,Z,m))
// Floor height for floor() in game.js (y is the player's height). Candidates are the floors that exist at (X,Z):
//  - a flight's tread at (X,Z), if inside its footprint;
//  - the ground (0), unless a flight rises above it at this point;
//  - each storey whose slab covers (X,Z): inside the band, and not in a flight footprint that reaches that storey.
// The result is the highest candidate at or below y + 0.5, so a player on a storey stays on it and a player on the ground stays on the ground.
// If no candidate is that low, the lowest one is returned and the step check in move() refuses it. Outside the outline: undefined.
function zaFloorAt(X,Z){
 if(zaInStage(X,Z))return ZA_STAGE_Y
 if(!bldInPoly(ZA_OUTLINE,X,Z))return
 const c=[]
 let rise=false
 for(const f of ZA_FLIGHTS)if(zaInFoot(f,X,Z)){const [s]=zaFrame(X,Z),h=zaRise(f,s);c.push(h);if(h>.5)rise=true}
 if(!rise)c.push(0)
 if(zaBand(X,Z))for(const L of ZA_LEVELS)if(!ZA_FLIGHTS.some(f=>f.t>=L&&zaInFoot(f,X,Z)))c.push(L)
 let best
 for(const v of c)if(v<=y+.5&&(best===undefined||v>best))best=v
 return best===undefined?Math.min(...c):best
}
function zaInside(X,Z){ return bldInPoly(ZA_OUTLINE,X,Z) }
// Slab of storey L covers (X,Z) (same rule as zaFloorAt).
const zaSlabAt=(L,X,Z)=>zaBand(X,Z)&&!ZA_FLIGHTS.some(f=>f.t>=L&&zaInFoot(f,X,Z))

// ---- Ground: cracks, rubble, rooted plants and a light shaft (ZA001 interior).
// Own PRNG zgPRNG: rand() and the other seeded PRNGs keep their sequences. Plants and rubble are plain meshes in acList
// (merged by acMergeAll). Cracks are vertex-coloured ribbons just above the floor (y 0.0045).
// Batches: world-flush.js runs before this file, so the box/beam/piece calls above (gear, pylons, stage) would never be drawn.
// zgFlushBatches() at the end draws them.
const zgPRNG=(()=>{let s=8413;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}})()
const zgR=(a,b)=>a+(b-a)*zgPRNG()
const zgLeaf=new T.MeshStandardMaterial({map:wcLeafMap,color:0x8d9782,roughness:.92,alphaTest:.4,side:T.DoubleSide})
const zgBark=acMat(0x4a4234)
// Counts of what this file grows (for checks in the browser); nothing else reads them.
const ZG_STATS={cracks:0,rubble:0,tufts:0,masses:0,trees:0,walls:0}
// Walking path, kept clear of plants and rubble by 2.2 m: the door, then the tail side, round the wing tips to the far side.
const ZG_PATH=[ZA_DC,[ZA_CX-34,ZA_CZ+36],[ZA_CX+36,ZA_CZ+36]]
function zgNearPath(x,z,m=2.2){
 for(let i=1;i<ZG_PATH.length;i++){
  const [ax,az]=ZG_PATH[i-1],[bx,bz]=ZG_PATH[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(x-ax-dx*t,z-az-dz*t)<m)return true
 }
 return false
}
// Airframe footprint (fuselage, wings, tails) with a margin. Ivy from the wall edge is allowed up to the aircraft, but nothing grows under it.
const zgUnderAir=(x,z,m=0)=>x>ZA_CX-29-m&&x<ZA_CX+30+m&&z>ZA_CZ-31-m&&z<ZA_CZ+31+m
// Smallest distance from (x,z) to an outline edge.
function zgWallDist(x,z){
 let best=1e9
 for(let i=0;i<ZA_OUTLINE.length;i++){
  const [ax,az]=ZA_OUTLINE[i],[bx,bz]=ZA_OUTLINE[(i+1)%ZA_OUTLINE.length],dx=bx-ax,dz=bz-az
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)))
  best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t))
 }
 return best
}
// A spot where plants or rubble may stand: inside the hall, off the path and the airframe, not inside a solid (gear, walls).
// Solids are checked with their boxes (gear, columns). The wall pieces are skipped there: their boxes are loose on diagonal edges,
// so the wall band uses the wall distance instead (zgWallDist), with its radius kept clear of the wall.
function zgFree(x,z,wall,boxes=true){
 return zaInside(x,z)&&zgWallDist(x,z)>=wall&&!zgNearPath(x,z)&&!zgUnderAir(x,z,1)&&!zaOnFlight(x,z,.3)
  &&(!boxes||!solids.some(o=>x>o.x0-.3&&x<o.x1+.3&&z>o.z0-.3&&z<o.z1+.3))
}
function zgMesh(geo,mat,shadow=true){ const m=new T.Mesh(geo,mat);m.castShadow=shadow;m.receiveShadow=true;acList.push(m) }
// One leaf card: a plane of size w x h, centred at c, tilted and turned at random.
function zgCard(c,w,h,tilt,mat=zgLeaf){
 const g=new T.PlaneGeometry(w,h)
 g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(tilt,zgR(0,6.283),zgR(-.5,.5),'YXZ')))
 g.translate(c[0],c[1],c[2]);if(mat!==zgLeaf)zgMesh(g,mat) // leaves are grown by world-growth.js; the draws are kept
}
// A plant mass: a thick half-ellipsoid of cards (radius r, height h), its base at y.
function zgMass(x,y,z,r,h,mat=zgLeaf,limb=false){
 ZG_STATS.masses++
 if(!limb)plantReq.push({k:'mass',x,y,z,w:r*2,h,depth:.3})
 const n=Math.round(10+r*r*14)
 for(let i=0;i<n;i++){
  const a=zgPRNG()*6.283,d=Math.sqrt(zgPRNG()),top=Math.sqrt(1-d*d*.8),f=zgPRNG(),s=zgR(.6,1)*(.55+r*.35)
  zgCard([x+Math.cos(a)*d*r,y+.05+f*top*h,z+Math.sin(a)*d*r],s,s*.85,zgR(-1.2,.3),mat)
 }
}
// Grass tuft rooted at (x,0,z): three blade cards, each standing on the floor.
function zgTuft(x,z,s){
 ZG_STATS.tufts++
 for(let k=0;k<3;k++){
  const w=s*zgR(.8,1.2),h=s*zgR(1.5,2.4),g=new T.PlaneGeometry(w,h)
  g.translate(0,h/2,0)
  g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(zgR(-.2,.2),zgR(0,6.283),0,'YXZ')))
  g.translate(x+zgR(-.05,.05)*s,0,z+zgR(-.05,.05)*s);zgMesh(g,grass)
 }
}
// Tree rooted at (x,0,z), h m tall: tapered trunk, five branches, a canopy mass at each branch tip.
function zgTree(x,z,h){
 ZG_STATS.trees++;ZG_STATS.treeAt=(ZG_STATS.treeAt||[]).concat([[+x.toFixed(2),+z.toFixed(2),+h.toFixed(2)]])
 const trunk=new T.CylinderGeometry(h*.012,h*.03,h*.5,7);trunk.translate(x,h*.25,z);zgMesh(trunk,zgBark)
 for(let i=0;i<5;i++){
  const a=i*1.27+zgR(0,.4),L=h*zgR(.25,.4),b=[x,h*.35,z],tip=new V(x+Math.cos(a)*L,h*zgR(.7,.95),z+Math.sin(a)*L)
  const dir=tip.clone().sub(new V(...b)),len=dir.length()
  const br=new T.CylinderGeometry(h*.006,h*.016,len,6);br.translate(0,len/2,0)
  br.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,dir.normalize()));br.translate(...b);zgMesh(br,zgBark)
 const cr=h*zgR(.15,.22)
  zgMass(tip.x,tip.y-h*.12,tip.z,cr,h*.2,zgLeaf,true);plantReq.push({k:'crown',x:tip.x,y:tip.y,z:tip.z,r:cr*1.3,limb:[[x,0,z],b,tip.toArray()]})
 }
 zgMass(x,h*.55,z,h*.2,h*.25,zgLeaf,true);plantReq.push({k:'crown',x,y:h*.55,z,r:h*.2,limb:[[x,0,z],[x,h*.5,z]]})
}

// Cracks: a random walk from a start point, with side branches. Each run is kept in zgCracks for plant roots.
const zgCracks=[]
function zgCrack(x,z,dir,steps,len,w,depth){
 const pts=[[x,z,w]]
 for(let i=0;i<steps;i++){
  const p=pts[pts.length-1]
  dir+=zgR(-.45,.45)
  const nx=p[0]+Math.cos(dir)*len*zgR(.7,1.2),nz=p[1]+Math.sin(dir)*len*zgR(.7,1.2)
  if(!zaInside(nx,nz)||zgWallDist(nx,nz)<.25)break
  pts.push([nx,nz,p[2]*zgR(.86,1.02)])
 }
 if(pts.length>1){zgCracks.push(pts);ZG_STATS.cracks++}
 if(depth<1)for(const p of pts.slice(1))if(zgPRNG()<.1)zgCrack(p[0],p[1],dir+(zgPRNG()<.5?-1:1)*zgR(.7,1.3),3+Math.floor(zgPRNG()*4),len*.8,p[2]*.6,depth+1)
}
{
 let placed=0
 for(let tries=0;placed<70&&tries<4000;tries++){
  const x=zgR(37,126),z=zgR(445,543)
  if(!zaInside(x,z)||zgWallDist(x,z)<1.5)continue
  zgCrack(x,z,zgR(0,6.283),8+Math.floor(zgPRNG()*7),zgR(.35,.6),zgR(.02,.045),0);placed++
 }
}
{
 const cp=[],cc=[],dark=[new T.Color(0x171710),new T.Color(0x26241a),new T.Color(0x3a3a2e)]
 for(const pts of zgCracks)for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L,y=.0045,col=dark[Math.floor(zgPRNG()*3)]
  const P=(p,s)=>[p[0]+nx*p[2]*s,y,p[1]+nz*p[2]*s]
  for(const v of [P(a,-1),P(a,1),P(b,1),P(a,-1),P(b,1),P(b,-1)]){cp.push(...v);cc.push(col.r,col.g,col.b)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(cp,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3))
 g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 m.receiveShadow=true;scene.add(m)
}

// Rubble: low chunks (0.05 to 0.2 m, below the 0.25 m step) resting on the floor. Not solid, so nothing can trap the player.
{
 const rub=[],rc=[0x5d625c,0x4a4f4b,0x6b6a60,0x3d4541]
 for(let tries=0;rub.length<46&&tries<3000;tries++){
  const x=zgR(37,126),z=zgR(445,543)
  if(!zgFree(x,z,.7))continue
  const w=zgR(.12,.42),d=zgR(.1,.32),h=zgR(.05,.2),r=Math.max(w,d)/2
  if(rub.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+r+.05))continue
  const g=new T.BoxGeometry(w,h,d);g.translate(0,h/2,0);g.rotateY(zgR(0,6.283));g.translate(x,0,z)
  const m=new T.Mesh(g,acMat(rc[Math.floor(zgPRNG()*4)]));m.castShadow=true;m.receiveShadow=true;acList.push(m)
  rub.push([x,z,r]);ZG_STATS.rubble++
 }
}

// Plants rooted in cracks: grass tufts and shrub masses at crack points; trees at two crack points near walls.
{
 const roots=[]
 for(const pts of zgCracks)for(const p of pts)if(zgFree(p[0],p[1],.6))roots.push(p)
 for(let i=0;i<Math.min(40,roots.length);i++){
  const p=roots[Math.floor(zgPRNG()*roots.length)]
  if(zgPRNG()<.6)zgTuft(p[0],p[1],zgR(.22,.45))
  else zgMass(p[0],.02,p[1],zgR(.35,.6),zgR(.45,.8))
 }
 let trees=0
 for(let tries=0;trees<2&&tries<400;tries++){
  const p=roots[Math.floor(zgPRNG()*roots.length)]
  // Trees stand in the open hall only: a canopy at 4.5 to 6 m would reach a storey slab under the band.
  if(!p||zaBand(p[0],p[1])||zaEdgeDist(ZA_INNER,p[0],p[1])<2.5)continue
  zgTree(p[0],p[1],zgR(4.5,6));trees++
 }
}
// Growth along the walls: a continuous band of overlapping masses at 1.1 m steps along each outline edge, set back 0.55 m into the hall.
// Masses that would sit on the path, the airframe or a solid are skipped, so the band breaks there instead of blocking anything.
const zgSign=bldSign(ZA_OUTLINE)
for(let i=0;i<ZA_OUTLINE.length;i++){
 const [ax,az]=ZA_OUTLINE[i],[bx,bz]=ZA_OUTLINE[(i+1)%ZA_OUTLINE.length],L=Math.hypot(bx-ax,bz-az)
 const nx=-(bz-az)/L*zgSign,nz=(bx-ax)/L*zgSign
 for(let s=.8;s<L-.5;s+=1.1){
  const t=s/L,r=zgR(.55,.8),k=r+.15,cx=ax+(bx-ax)*t+nx*k,cz=az+(bz-az)*t+nz*k
  if(!zgFree(cx,cz,r+.15,false))continue
  zgMass(cx,.02,cz,r,zgR(1.0,1.6));ZG_STATS.walls++
 }
}
// Light shaft from the broken roof (estimate: the opening is not matched to the roof mesh). Plain transparent cones and a pool on the floor.
const ZG_LIGHT=[58,470]
{
 const [lx,lz]=ZG_LIGHT,top=23.5
 const shaft=(rt,rb,op)=>{const g=new T.CylinderGeometry(rt,rb,top,20,1,true);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0x9fd6cb,transparent:true,opacity:op,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.position.set(lx,top/2,lz);scene.add(m)}
 shaft(1.1,2.8,.035);shaft(.5,1.4,.035)
 const pool=texture(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(190,235,225,1)');g.addColorStop(.5,'rgba(150,210,200,.35)');g.addColorStop(1,'rgba(120,180,170,0)');c.fillStyle=g;c.fillRect(0,0,128,128)})
 const pl=new T.Mesh(new T.PlaneGeometry(6,6),new T.MeshBasicMaterial({map:pool,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending}))
 pl.rotation.x=-pi/2;pl.position.set(lx,.0055,lz);scene.add(pl)
}

// Finished pieces (world-materials.js): yaw about y; drawn by zgFlushBatches. They draw no zgPRNG.
const zaQ=yw=>new T.Quaternion().setFromAxisAngle(up,yw)
function zaLux(name,x,y,z,w,h,d,col,yw=0){piece(Math.min(w,h,d)>=.03&&Math.max(w,h,d)>=.12?SHAPE_BEVEL.edge:0,x,y,z,w,h,d,col,MATS[name],zaQ(yw))}
// A shaped slab in a finish: one instance, so the finish shader applies.
function zaShaped(g,name,col){
 const m=new T.InstancedMesh(g,MATS[name],1);m.setMatrixAt(0,new T.Matrix4());m.setColorAt(0,new T.Color(col))
 m.castShadow=name!=='hall';m.receiveShadow=true;m.userData.ground=true;scene.add(m);cullBy(m)
}
// ---- Upper storeys: slabs, columns, flights, rails, plants on the slabs. Own PRNG zgPRNG is used only after everything above.
{
 const mkPath=P=>new T.Path(P.map(p=>new T.Vector2(p[0],p[1])))
 // Slab per storey: the outline minus the hall, minus the footprint of each flight that reaches this storey (it is the flight's top or runs past it).
 for(const L of ZA_LEVELS){
  const shape=new T.Shape(ZA_OUTLINE.map(p=>new T.Vector2(p[0],p[1])))
  shape.holes.push(mkPath(ZA_INNER))
  for(const f of ZA_FLIGHTS)if(f.t>=L){
   shape.holes.push(mkPath([[0,ZA_FL_D0],[ZA_FL_RUN,ZA_FL_D0],[ZA_FL_RUN,ZA_FL_D1],[0,ZA_FL_D1]].map(([s,d])=>{const q=f.s0+s;return [ZA_NE_A[0]+ZA_NE_U[0]*q+ZA_NE_N[0]*d,ZA_NE_A[1]+ZA_NE_U[1]*q+ZA_NE_N[1]*d]})))
  }
  // Shape coordinates are (x, z); rotateX(PI/2) lays the slab flat, and its 0.35 m thickness ends at the storey height L.
  const g=new T.ExtrudeGeometry(shape,{depth:.35,bevelEnabled:false}).rotateX(Math.PI/2).translate(0,L,0)
  zaShaped(g,'stone',0x5c554a)
 }
 // Columns: 0.6 m posts from the ground to the top storey, 2.5 m in from the outline, every 7 m; not by the flights or the door.
 const n=ZA_OUTLINE.length
 for(let i=0;i<n;i++){
  const [ax,az]=ZA_OUTLINE[i],[bx,bz]=ZA_OUTLINE[(i+1)%n],E=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/E,uz=(bz-az)/E,nx=-uz*ZA_SG,nz=ux*ZA_SG
  for(let s=3.5;s<E-3.5;s+=7){
   const X=ax+ux*s+nx*2.5,Z=az+uz*s+nz*2.5
   if(!zaBand(X,Z)||zaOnFlight(X,Z,1.5)||Math.hypot(X-ZA_DC[0],Z-ZA_DC[1])<5)continue
   zaLux('stone',X,9,Z,.6,18,.6,0x857b6c)
   for(const L of [0,...ZA_LEVELS]){
    if(L<18){zaLux('brass',X,L+.14,Z,.72,.28,.72,0x8a7048);zaLux('brass',X,L+.36,Z,.66,.05,.66,0x9a7d4a)}
    if(L){zaLux('brass',X,L-.5,Z,.74,.26,.74,0x8a7048);zaLux('brass',X,L-.74,Z,.66,.05,.66,0x9a7d4a)}
   }
   walls.push([X-.3,X+.3,Z-.3,Z+.3,0,18.4]);solids.push({x0:X-.3,x1:X+.3,y0:0,y1:18.4,z0:Z-.3,z1:Z+.3})
  }
 }
 // Flights: a stepped solid body from the ground, wooden treads (30 per flight), rails on both long sides.
 // The rail boxes are walls whose height follows the tread (lo .. lo + 1.1), so a player beside a flight is stopped by it.
 const yaw=Math.atan2(-ZA_NE_U[1],ZA_NE_U[0])
 const rod=(x,y,z,w,h,d,[name,col])=>zaLux(name,x,y,z,w,h,d,col,yaw)
 const tread=['wood',0x6b4a34],body=['stone',0x4a443a],rail=['brass',0x9a7d4a],post=['iron',0x35332f],nose=['brass',0x8a7048]
 for(const f of ZA_FLIGHTS){
  const dC=(ZA_FL_D0+ZA_FL_D1)/2
  for(let k=0;k<30;k++){
   const top=f.b+(k+1)*ZA_RISE,sc=f.s0+(k+.5)*ZA_TREAD,cx=ZA_NE_A[0]+ZA_NE_U[0]*sc+ZA_NE_N[0]*dC,cz=ZA_NE_A[1]+ZA_NE_U[1]*sc+ZA_NE_N[1]*dC
   rod(cx,top/2,cz,ZA_TREAD,top,ZA_FL_D1-ZA_FL_D0,body)
   rod(cx,top-.02,cz,ZA_TREAD*.96,.05,ZA_FL_D1-ZA_FL_D0-.1,tread)
   rod(cx-ZA_NE_U[0]*.135,top+.008,cz-ZA_NE_U[1]*.135,.03,.012,ZA_FL_D1-ZA_FL_D0-.1,nose)
  }
  for(let s=f.s0;s<=f.s0+ZA_FL_RUN+.01;s+=.9){
   const h=zaRise(f,Math.min(s,f.s0+ZA_FL_RUN-.01))
   for(const d of [ZA_FL_D0+.05,ZA_FL_D1-.05]){
    const x=ZA_NE_A[0]+ZA_NE_U[0]*s+ZA_NE_N[0]*d,z=ZA_NE_A[1]+ZA_NE_U[1]*s+ZA_NE_N[1]*d
    walls.push([x-.45,x+.45,z-.45,z+.45,h,h+1.1])
    rod(x,h+1.1,z,.9,.07,.08,rail)
    if(Math.round((s-f.s0)/.9)%2===0)rod(x,h+.55,z,.05,1.1,.05,post)
   }
  }
 }
 // Storey railings round each open stair hole. An edge stays open only where a flight links to this storey: its bottom (f.b===L) or its top (f.t===L).
 // Every other edge gets a rail on the slab side, 0.25 m out from the hole, with walls at lo L .. L+1.1. A player on the storey has target floor L,
 // so the walls stop them (and a jump). The stairs pass below: their target floor is a tread height, well under L - 1.68.
 const zaRailSeg=(L,A,B)=>{ // A, B: [s,d] in the stairs frame
  const P=p=>[ZA_NE_A[0]+ZA_NE_U[0]*p[0]+ZA_NE_N[0]*p[1],ZA_NE_A[1]+ZA_NE_U[1]*p[0]+ZA_NE_N[1]*p[1]]
  const a=P(A),b=P(B),dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(len/.4))
  for(let i=0;i<=n;i++){
   const t=i/n,X=a[0]+dx*t,Z=a[1]+dz*t
   walls.push([X-.3,X+.3,Z-.3,Z+.3,L,L+1.1])
   if(i%2===0)zaLux('iron',X,L+.55,Z,.06,1.1,.06,0x35332f)
  }
  for(const h of [1.1,.55])zaLux('brass',(a[0]+b[0])/2,L+h,(a[1]+b[1])/2,len,h>1?.07:.04,h>1?.08:.04,0x9a7d4a,Math.atan2(-dz,dx))
 }
 for(const L of ZA_LEVELS)for(const f of ZA_FLIGHTS){
  if(f.t<L)continue
  const s0=f.s0,s1=f.s0+ZA_FL_RUN,d0=ZA_FL_D0-.25,d1=ZA_FL_D1+.25
  if(f.b!==L)zaRailSeg(L,[s0-.25,d0],[s0-.25,d1]) // bottom edge: the flight starts below this storey
  if(f.t!==L)zaRailSeg(L,[s1+.25,d0],[s1+.25,d1]) // top edge: the flight carries on past this storey
  zaRailSeg(L,[s0-.25,d0],[s1+.25,d0])             // long side
  zaRailSeg(L,[s0-.25,d1],[s1+.25,d1])             // long side
 }
 // Gallery rails: along the inner edge of each band, 1.1 m high at each storey. Every 14th post is missing ("broken in places").
 // Rail squares are walls (so nobody steps off a storey); the gaps are visual only (a jump there drops into the hall).
 const brk=(a,b)=>{const q=Math.sin(a*12.9898+b*78.233)*43758.5453;return q-Math.floor(q)}
 for(const L of ZA_LEVELS){
  let j=0
  for(let i=0;i<ZA_INNER.length;i++){
   const [ax,az]=ZA_INNER[i],[bx,bz]=ZA_INNER[(i+1)%ZA_INNER.length],E=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/E,uz=(bz-az)/E,yw=Math.atan2(-uz,ux)
   for(let s=0;s<E;s+=.9,j++){
    if(brk(j,L)<.08)continue
    const x=ax+ux*s,z=az+uz*s
    walls.push([x-.45,x+.45,z-.45,z+.45,L,L+1.1])
    zaLux('brass',x+ux*.45,L+1.1,z+uz*.45,.9,.07,.08,0x9a7d4a,yw)
    if(j%2===0)zaLux('iron',x,L+.55,z,.05,1.1,.05,0x35332f)
    // walnut fascia with a brass line on the gallery edge
    zaLux('wood',x+ux*.45,L-.19,z+uz*.45,.9,.4,.06,0x5c3d29,yw);zaLux('brass',x+ux*.45,L-.3,z+uz*.45,.9,.035,.08,0x8a7048,yw)
   }
  }
 }
}
// Plants on the storeys: tufts and masses rooted in slab cracks, and ivy curtains hanging from the gallery rails into the hall.
{
 const cen=ZA_INNER.reduce((a,p)=>[a[0]+p[0]/ZA_INNER.length,a[1]+p[1]/ZA_INNER.length],[0,0])
 for(const L of ZA_LEVELS){
  let placed=0
  for(let tries=0;placed<12&&tries<2000;tries++){
   const X=zgR(36,126),Z=zgR(443,545)
   if(!zaSlabAt(L,X,Z)||zaEdgeDist(ZA_INNER,X,Z)<1||zgWallDist(X,Z)<.8)continue
   if(solids.some(o=>X>o.x0-.6&&X<o.x1+.6&&Z>o.z0-.6&&Z<o.z1+.6))continue
   placed++
   for(let k=0;k<2;k++){ // crack: a dark strip in the slab top
    const g=new T.BoxGeometry(zgR(.3,.7),.006,.03);g.rotateY(zgR(0,6.283));g.translate(X+zgR(-.4,.4),L+.004,Z+zgR(-.4,.4))
    const m=new T.Mesh(g,acMat(0x1d211f));acList.push(m)
   }
   if(zgPRNG()<.6){ // grass rooted in the crack
    const s=zgR(.22,.45);ZG_STATS.tufts++
    for(let q=0;q<3;q++){
     const w=s*zgR(.8,1.2),h=s*zgR(1.5,2.4),gg=new T.PlaneGeometry(w,h);gg.translate(0,h/2,0)
     gg.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(zgR(-.2,.2),zgR(0,6.283),0,'YXZ')))
     gg.translate(X+zgR(-.05,.05),L,Z+zgR(-.05,.05));zgMesh(gg,grass)
    }
   } else zgMass(X,L+.02,Z,zgR(.35,.6),zgR(.45,.8))
  }
  // Ivy curtains: vertical card strips hanging from the inner rail into the hall, every few metres.
  for(let i=0;i<ZA_INNER.length;i++){
   const [ax,az]=ZA_INNER[i],[bx,bz]=ZA_INNER[(i+1)%ZA_INNER.length],E=Math.hypot(bx-ax,bz-az)
   for(let s=1;s<E-1;s+=3.6){
    const px=ax+(bx-ax)*s/E,pz=az+(bz-az)*s/E,dl=Math.hypot(cen[0]-px,cen[1]-pz)||1
    const cx=px+(cen[0]-px)/dl*.3,cz=pz+(cen[1]-pz)/dl*.3
    if(zaOnFlight(cx,cz,1.5))continue
    zgCard([cx,L-1.2,cz],1.3,2.3,zgR(-.1,.1))
    plantReq.push({k:'curtain',x:px-(bx-ax)/E*.6,z:pz-(bz-az)/E*.6,x1:px+(bx-ax)/E*.6,z1:pz+(bz-az)/E*.6,y:L-.05,len:2})
   }
  }
 }
}
// ---- What is left of a fine exhibition hall (推定). Visual only: no collision, walk routes unchanged.
{
 zaShaped(new T.ExtrudeGeometry(new T.Shape(ZA_OUTLINE.map(p=>new T.Vector2(p[0],p[1]))),{depth:.05,bevelEnabled:false}).rotateX(Math.PI/2).translate(0,.003,0),'hall',0x4a443a)
 // carpet runner along the walking path, brass edged
 for(let i=1;i<ZG_PATH.length;i++){
  const [ax,az]=ZG_PATH[i-1],[bx,bz]=ZG_PATH[i],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz),yw=Math.atan2(-dz,dx),mx=(ax+bx)/2,mz=(az+bz)/2
  piece(0,mx,.006+i*.0004,mz,l+2.4,.004,2.4,0x55302f,MATS.carpet,zaQ(yw))
  for(const s of [-1.24,1.24])piece(0,mx-dz/l*s,.008,mz+dx/l*s,l+2.4,.006,.08,0x9a7d4a,MATS.brass,zaQ(yw))
 }
 // brass lines and dark stone bands framing the aircraft's place on the floor
 for(const [x0,x1,z0,z1] of [[ZA_CX-31,ZA_CX+32,ZA_CZ-31,ZA_CZ+31]]){
  const line=(ax,az,bx,bz,w,col,name,y)=>{for(let s=0,l=Math.hypot(bx-ax,bz-az);s<l;s+=2){const t=(s+1)/l,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if(zaInside(x,z)&&zgWallDist(x,z)>1.6&&!zaOnFlight(x,z,.5))piece(0,x,y,z,bx===ax?w:2,.004,bx===ax?2:w,col,MATS[name])}}
  for(const [m,w,col,name,y] of [[0,.8,0x2e2a24,'stone',.004],[-.55,.07,0x9a7d4a,'brass',.006],[.55,.07,0x9a7d4a,'brass',.006],[1.3,.04,0x8a7048,'brass',.006]]){
   line(x0+m,z0+m,x1-m,z0+m,w,col,name,y);line(x0+m,z1-m,x1-m,z1-m,w,col,name,y);line(x0+m,z0+m,x0+m,z1-m,w,col,name,y);line(x1-m,z0+m,x1-m,z1-m,w,col,name,y)
  }
 }
 // walls: walnut wainscot, stone pilasters, framed panels and lamps on each floor
 const board=texture(512,320,c=>{
  c.fillStyle='#152124';c.fillRect(0,0,512,320);c.strokeStyle='#8a7446';c.lineWidth=5;c.strokeRect(16,16,480,288)
  c.textAlign='center';c.fillStyle='#b9a270';c.font='bold 40px serif';c.fillText('FLIGHT OF DREAMS',256,84)
  c.font='bold 72px serif';c.fillText('ZA001',256,174);c.font='30px serif';c.fillText('ボーイング787　初号機',256,232)
  c.fillStyle='#0b0d0c77';for(let k=0;k<160;k++)c.fillRect((k*137)%512,(k*71+k*k)%320,2+k%46,2+k%3)
 })
 const boardMat=new T.MeshStandardMaterial({map:board,color:0x9a968a,roughness:.4,envMap:MATS.env,envMapIntensity:.5,emissive:0x45423a,emissiveMap:board})
 const boardGeo=new T.PlaneGeometry(1.9,1.19)
 const {wash,pool}=MATS.sheets
 const n=ZA_OUTLINE.length
 for(let i=0;i<n;i++){
  const [ax,az]=ZA_OUTLINE[i],[bx,bz]=ZA_OUTLINE[(i+1)%n],E=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/E,uz=(bz-az)/E,nx=-uz*ZA_SG,nz=ux*ZA_SG,yw=Math.atan2(-uz,ux)
  if(E<3)continue
  const m=Math.floor((E-.4)/2),s0=(E-m*2)/2
  const at=(s,d)=>[ax+ux*s+nx*d,az+uz*s+nz*d]
  for(const L of [0,...ZA_LEVELS])for(let k=0;k<m;k++){
   const s=s0+k*2+1,[x,z]=at(s,.42)
   if(Math.hypot(x-ZA_DC[0],z-ZA_DC[1])<6.5||(L?!zaSlabAt(L,...at(s,.8)):!zaInside(x,z))||zaOnFlight(...at(s,.8),.2))continue
   const P=(d,y,w,h,t,col,name,ds=0)=>{const [X,Z]=at(s+ds,d);zaLux(name,X,L+y,Z,w,h,t,col,yw)}
   P(.4,.62,1.96,1.0,.1,0x5c3d29,'wood');P(.47,.62,1.5,.66,.05,0x72503a,'wood');P(.42,1.15,2,.07,.16,0x9a7d4a,'brass');P(.42,.07,2,.14,.15,0x35322c,'iron')
   if(k%3===0){ // pilaster with brass foot and capital, a lamp on it
    P(.45,2.8,.42,5.6,.22,0x857b6c,'stone',-1)
    for(const [y,h] of [[.2,.4],[4.9,.22],[5.3,.1]])P(.47,y,.54,h,.3,0x8a7048,'brass',-1)
    P(.6,2.9,.16,.4,.1,0x9a7d4a,'brass',-1)
    if((i+k/3+L/6)%3<1){const [X,Z]=at(s-1,.64);piece(0,X,L+3.13,Z,.12,.06,.1,0xffd9a0,MATS.lamp,zaQ(yw))
     const Q=(ds,y)=>{const [x,z]=at(s-1+ds,.6);return [x,L+y,z]}
     wash.quad(Q(-.6,3.15),Q(.6,3.15),Q(1.2,4.9),Q(-1.2,4.9));wash.quad(Q(-.6,2.7),Q(.6,2.7),Q(1.2,1.2),Q(-1.2,1.2))
     if(!L){const [px,pz]=at(s-1,1.5);pool.flat(px,.012,pz,3,3)}}
   }else if(k%3===1){ // framed panel
    P(.38,2.45,2.1,1.38,.08,0x8a7048,'brass')
    const [X,Z]=at(s,.43),b=new T.Mesh(boardGeo,boardMat);b.position.set(X,L+2.45,Z);b.rotation.y=Math.atan2(nx,nz);b.rotation.z=(i+k)%5===0?.07:0;scene.add(b);cullBy(b)
   }
  }
 }
 wash.build();pool.build()
}
acMergeAll()
// Draw this file's instanced batches (gear, pylons, struts, stage slab). Only ZA001 adds batches after world-flush.js has run.
function zgFlushBatches(){
 for(const {k,mat,items} of batches.values()){
  if(mat.alphaTest>0){console.warn('za001: plant batch not drawn',mat);continue}
  const mesh=new T.InstancedMesh(shapes[k],mat,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=mat!==glass&&mat!==MATS.lamp;mesh.receiveShadow=true;mesh.userData.ground=mat!==MATS.lamp;scene.add(mesh);cullBy(mesh)
 }
 batches.clear()
}
zgFlushBatches()
