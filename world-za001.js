// ZA001 (Boeing 787-8, first airframe) inside the ruined Flight of Dreams (way/729350764, 24 m, 4 storeys).
// Loads after world-island.js: it reads ISLAND_* to check the copies in BLD_CLIP_ZONES (world-buildings.js).
// The airframe is the same builder as the outdoor aircraft (acAirframe in world-aircraft.js), with its own origin.
// Positions are ESTIMATES (推定): the interior layout is not sourced. Only the type, the indoor display and the 24 m height are sourced.
// Ground floor: y 0 inside the outline (zaFloorAt). Stage: a landing on the west side, y -0.15, reached only by boat near high tide.
// The upper storeys are not walkable (the player can reach only the ground floor).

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
// Landing gear is solid for the player and for plants: one box per wheel pair (estimate, about 1.6 m square, 0 to 1.3 m high).
{
 const gx=ZA_CX+28.36-5, mx=ZA_CX+28.36-30
 for(const [x,z] of [[gx,ZA_CZ],[mx,ZA_CZ-2.6],[mx,ZA_CZ+2.6]]){
  walls.push([x-.8,x+.8,z-.8,z+.8,0,1.3])
  solids.push({x0:x-.8,x1:x+.8,y0:0,y1:1.3,z0:z-.8,z1:z+.8})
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
// Floor height for floor() in game.js: the stage, the ground floor inside the outline, or undefined (no floor).
function zaFloorAt(X,Z){
 if(zaInStage(X,Z))return ZA_STAGE_Y
 if(bldInPoly(ZA_OUTLINE,X,Z))return 0
}
function zaInside(X,Z){ return bldInPoly(ZA_OUTLINE,X,Z) }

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
 return zaInside(x,z)&&zgWallDist(x,z)>=wall&&!zgNearPath(x,z)&&!zgUnderAir(x,z,1)
  &&(!boxes||!solids.some(o=>x>o.x0-.3&&x<o.x1+.3&&z>o.z0-.3&&z<o.z1+.3))
}
function zgMesh(geo,mat,shadow=true){ const m=new T.Mesh(geo,mat);m.castShadow=shadow;m.receiveShadow=true;acList.push(m) }
// One leaf card: a plane of size w x h, centred at c, tilted and turned at random.
function zgCard(c,w,h,tilt,mat=zgLeaf){
 const g=new T.PlaneGeometry(w,h)
 g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(tilt,zgR(0,6.283),zgR(-.5,.5),'YXZ')))
 g.translate(c[0],c[1],c[2]);zgMesh(g,mat)
}
// A plant mass: a thick half-ellipsoid of cards (radius r, height h), its base at y.
function zgMass(x,y,z,r,h,mat=zgLeaf){
 ZG_STATS.masses++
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
  zgMass(tip.x,tip.y-h*.12,tip.z,h*zgR(.15,.22),h*.2)
 }
 zgMass(x,h*.55,z,h*.2,h*.25)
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
  if(!p||zgWallDist(p[0],p[1])>4||zgWallDist(p[0],p[1])<1.5)continue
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

acMergeAll()
// Draw this file's instanced batches (gear, pylons, struts, stage slab). Only ZA001 adds batches after world-flush.js has run.
function zgFlushBatches(){
 for(const {k,mat,items} of batches.values()){
  if(mat.alphaTest>0){console.warn('za001: plant batch not drawn',mat);continue}
  const mesh=new T.InstancedMesh(shapes[k],mat,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=mat!==glass;mesh.receiveShadow=true;scene.add(mesh)
 }
 batches.clear()
}
zgFlushBatches()
