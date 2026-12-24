// Control tower north of Terminal 1 (OSM position), standing on its own ground base in open water.
// Loaded after world-quay.js and before world-floor.js, so its vine runs are built with the rest and its plant clumps are flushed.
// Uses no rand() call: the global seed sequence of the existing modules is unchanged.
// Sourced (primary, MLIT Osaka Civil Aviation Bureau tender notice, 2023-07-12): steel frame, 5 storeys, height GL+86.75 m,
// footprint 202.57 m2, floor area 664.57 m2.
// Estimates (推定): storey heights, the radii of storeys 2-5, window and opening layout, vine and plant placement.
const TX=-179,TZ=-307 // OSM footprint centre of the control tower (way/659490992, about 18 x 18 m): x east, z south, metres from the station. Checked: runway to the west of T1, T2 to the south, T1 to the south of the station, all as in the OSM data. Not checked against photos.
// Storey list [bottom y, top y, radius]. Radius 8.03 m is the footprint circle (202.57 m2 / pi, sourced area).
// Radii of storeys 2-5 are estimates: they are chosen so the five storeys sum to 664.6 m2 (sourced floor area).
const TOWER_STOREYS=[[0,16,8.03],[16,34,6.2],[34,52,6.0],[52,68,5.9],[68,86.75,6.15]]
const towerShaft=shapes.push(new T.CylinderGeometry(.5,.5,1,28,1))-1 // 28-sided cylinder; the default shapes[1] has only 10 sides
const towerConc=0x6b736e,towerSlab=0x4a5250,towerSteel=0x3d484b,towerDark=0x161f22
function towerCyl(y0,y1,r,color,mat=metal){
 piece(towerShaft,TX,(y0+y1)/2,TZ,2*r,y1-y0,2*r,color,mat)
}
// Ground base: a solid block from y -4.2 (seawall foot, as in world-quay.js) up to the ground at y 0. Solid, so the boat cannot pass it.
box(TX,-2.1,TZ,24,4.2,24,0x46504d,true)
// Shaft: one cylinder per storey, each registered as a square AABB (solids and walls) so plants and the boat stop at it.
for(const [y0,y1,r] of TOWER_STOREYS){
 towerCyl(y0,y1,r,towerConc)
 solids.push({x0:TX-r,x1:TX+r,y0,y1,z0:TZ-r,z1:TZ+r})
 walls.push([TX-r-.29,TX+r+.29,TZ-r-.29,TZ+r+.29,y0,y1])
}
// Floor slabs at the storey joins, a little wider than the shaft.
for(const y of [16,34,52,68]){
 const r=Math.max(...TOWER_STOREYS.filter(s=>s[1]===y||s[0]===y).map(s=>s[2]))+.35
 towerCyl(y-.25,y+.25,r,towerSlab)
}
// Window panels: a glazed band on each storey, with about 30% of the panels broken out. Panels sit just outside the shaft.
// The pattern comes from a fixed hash of the panel index, not rand().
const towerHash=n=>{const s=Math.sin(n*12.9898+4.1)*43758.5453;return s-Math.floor(s)}
const towerBands=[[4,12],[19,31],[37,49],[55,65],[71,84]]
TOWER_STOREYS.forEach(([y0,y1,r],si)=>{
 const [b0,b1]=towerBands[si],n=Math.round(2*pi*r/2)
 for(let i=0;i<n;i++){
 if(towerHash(si*100+i)<.3)continue
 const t=i/n*2*pi,px=TX+(r+.03)*cos(t),pz=TZ+(r+.03)*sin(t)
 const rot=new T.Quaternion().setFromEuler(new T.Euler(0,pi/2-t,0))
 piece(0,px,(b0+b1)/2,pz,1.6,b1-b0,.08,0xffffff,pane,rot)
 }
})
// Broken opening on storey 2: a dark gap in the shaft wall, with the wall edge around it missing.
{
 const t=-.9,px=TX+(6.2+.04)*cos(t),pz=TZ+(6.2+.04)*sin(t),rot=new T.Quaternion().setFromEuler(new T.Euler(0,pi/2-t,0))
 piece(0,px,24,pz,2.4,6,.12,towerDark,metal,rot)
}
// Cab roof: a steel disc on the top storey, with a dark patch where the roof has opened.
towerCyl(85.6,86.75,7.0,towerSteel)
{
 const rot=new T.Quaternion().setFromEuler(new T.Euler(0,.5,0))
 piece(0,TX+1.4,86.775,TZ-1,2,.05,2.6,towerDark,metal,rot) // bottom at 86.75, the top of the roof disc
}
// Hanging vine curtains from the edges of the storey joins and the roof rim. Each ring is 16 chords (or fewer) placed 0.45 m
// outside the shaft, so each run hangs on the outside of the wall. The curtains are built in world-floor.js.
function towerVineRing(y,r,n,drop,gap,off=.45){
 const R=r+off
 for(let i=0;i<n;i++){
 const a0=2*pi*i/n,a1=2*pi*(i+1)/n
 vineRun(TX+R*cos(a0),TZ+R*sin(a0),TX+R*cos(a1),TZ+R*sin(a1),y,drop,gap)
 }
}
towerVineRing(68,6.15,16,10,.25)
towerVineRing(34,6.2,12,8,.3)
towerVineRing(16,8.03,14,10,.35)
towerVineRing(86.2,7.0,14,6,.3,0) // off 0: the cab ring hangs from the edge of the roof disc itself
// Plant clumps as masses that cover the base and the cab. Each clump is three crossed planes (like foliage()) but uses no rand().
// plantClear() keeps clumps off solids. The base is a solid with its top at y 0, so clumps start there.
function towerClump(x,y,z,s,h,hang=false){
 if(!plantClear(x,y,z,s,h))return
 const m=plantMat(y,h,hang)
 for(let i=0;i<3;i++)piece(2,x,y+h/2,z,s,h,1,0xffffff,m,new T.Quaternion().setFromEuler(new T.Euler(-.2+i*.2,i*pi/3,hang?pi:0,'YXZ')))
}
// Overgrowth on the base: grass in a ring, and leaf masses against the foot of the shaft.
for(let k=0;k<24;k++){
 const t=k*2*pi/24
 towerClump(TX+10.5*cos(t),0,TZ+10.5*sin(t),2.4,2,false)
}
for(let k=0;k<16;k++){
 const t=k*2*pi/16+.1
 towerClump(TX+10.5*cos(t),0,TZ+10.5*sin(t),3.2,4.2,false)
}
// Roof mass on the cab, over the opening.
for(let k=0;k<8;k++){
 const t=k*2*pi/8
 towerClump(TX+3*cos(t),86.75,TZ+3*sin(t),4.2,3.6,false)
}
