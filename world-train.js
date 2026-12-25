// Four cars with a rebuilt interior (μSKY, 2000 series). Sources: ref/train/wp_cabin_2000series_01.jpg (layout, seat colour, white headrest covers, ceiling strip) and inv/train_interior_dims.md.
// Measured (JP wiki): ceiling 2.24 m above the floor, window band 0.735-1.54 m, side door 1.0 x 1.9 m, seat pitch 1.00 m, 2+2 seats.
// Estimates (推定): seat sizes and heights, arch springing at 2.02 m, interior half width 1.215 m, rack, washroom, partitions, colours and wear.
// Shared rand(): this file draws from the same seed stream while it runs. At the end the seed is rewound to its start and burned by TR_DRAWS draws, the count the previous version drew, so later modules get the same values.
const trSeed0=seed
// Unchanged names (used by other files or the nose below).
const blue=0x1774bc
const aisleFloor=0x57534c
const TR_AX=-5.6,TR_WX=1.28,TR_HW=1.215 // aisle centre x, window wall offset, interior half width (推定)
const TR_CEIL=2.24,TR_EDGE=2.02 // ceiling peak (measured), wall springing (推定)
const TR_W0=.735,TR_W1=1.54 // window band above the floor (measured)
const TR_ROWS=[-7,-6,-4,-3,-2,-1,0,1,2,3,4] // 1.00 m pitch; no row in the side door bays j = ±5
const TR_DRAWS=6633 // rand() draws made by the previous version of this file (measured in the page)
const trFloorC=0x3b3530,trGroove=0x1e1b18,trWall=0xaeb5b1,trCeil=0xbfc7c2,trDuct=0x8f9a98,trRack=0x3c4a50,trLug=0x4a3c2d,trFrame=0x2a3a3f
const trFab=[0x2e6a6d,0x3a7476],trFabDark=0x1c4245,trHead=0xb4b8ae,trCurtain=0x5d6d72
const trPlates={}
// Ceiling: an arch from wall to wall, peak at 2.24 m, springing at 2.02 m.
function trArch(z){
 const g=new T.PlaneGeometry(1,1,10,4),p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
 const t=2*uv.getX(i)-1,v=uv.getY(i)
 p.setXYZ(i,TR_AX+TR_HW*t,TR_EDGE+(TR_CEIL-TR_EDGE)*(1-t*t),z-9.8+19.6*v)
 }
 g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:trCeil,emissive:0x6d7a77,roughness:.92,metalness:0,side:T.DoubleSide}))
 m.receiveShadow=true;scene.add(m)
}
// Wall plate in the car (cached by key). Faded by colour, not by texture noise.
function trPlate(key,x,y,z,w,h,text,sub,fg,bg){
 if(!trPlates[key])trPlates[key]=new T.MeshBasicMaterial({map:texture(512,Math.round(512*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle='#0c1418';c.lineWidth=H*.04;c.strokeRect(H*.02,H*.02,W-H*.04,H-H*.04)
 c.fillStyle=fg;c.textAlign='center';c.font='bold '+H*.34+'px sans-serif';c.fillText(text,W/2,H*.5,W*.92)
 c.font=H*.18+'px sans-serif';c.fillText(sub,W/2,H*.8,W*.9)
 }),side:T.DoubleSide})
 const a=new T.Mesh(shapes[2],trPlates[key]);a.position.set(x,y,z);a.scale.set(w,h,1);scene.add(a)
}
// Partition or end wall across the car at z = zz. Solid side panels leave a 1.38 m gangway opening under a lintel; full=true closes it.
function trPanel(zz,full=false){
 if(full){box(TR_AX,1.12,zz,2.7,2.24,.15,trWall,true);return}
 box(-6.62,1.12,zz,.66,2.24,.15,trWall,true)
 box(-4.58,1.12,zz,.66,2.24,.15,trWall,true)
 box(TR_AX,2.07,zz,1.38,.34,.15,trWall)
 box(-6.27,.95,zz,.1,1.9,.06,trFrame) // open leaves folded to the opening edges (not solid)
 box(-4.93,.95,zz,.1,1.9,.06,trFrame)
}
// Side door 1.0 m wide, centred at Z on the wall at x: jambs, lintel, threshold. Open, so it stays walkable.
function trDoor(x,s,Z,w){
 box(x,.95,Z-w/2-.03,.16,1.9,.06,trFrame)
 box(x,.95,Z+w/2+.03,.16,1.9,.06,trFrame)
 box(x,1.95,Z,.16,.1,w+.12,trFrame)
 box(TR_AX+s*1.05,.006,Z,.42,.012,w,steel)
}
// One 2+2 seat: cushion on legs, high back with shaped top, side bolsters, white headrest cover, armrest on the aisle side.
function trSeat(X,Z,s){
 const fab=trFab[rand()<.5?0:1]
 box(X,.4,Z,.44,.12,.5,fab)
 box(X,.32,Z,.4,.03,.44,trFabDark)
 for(const dx of[-1,1])for(const dz of[-1,1])box(X+dx*.16,.17,Z+dz*.18,.04,.34,.04,steel)
 box(X,.8,Z-.25,.42,.66,.12,fab)
 box(X,1.2,Z-.25,.46,.14,.13,fab)
 for(const dx of[-1,1])box(X+dx*.23,.8,Z-.25,.05,.56,.16,trFabDark)
 box(X,1.12,Z-.18,.4,.26,.02,trHead)
 box(X-s*.25,.62,Z+.02,.06,.1,.42,trFabDark)
 if(rand()<.3)box(X+.04,.468,Z+.06,.2,.004,.16,0x2a2c25)
 if(rand()<.1)box(X-.06,.468,Z-.04,.1,.004,.08,0x101414)
}
for(let car=0;car<4;car++){
 const z=-12-car*19.6
 // Floor: dark grooved boards (longitudinal grooves, cross seams), a few stains.
 box(TR_AX,-.23,z,2.7,.46,19.6,trFloorC)
 for(const gx of[-.9,-.3,.3,.9])box(TR_AX+gx,.004,z,.03,.008,19.2,trGroove)
 for(let j=-9;j<=9;j+=1.6)box(TR_AX,.005,z+j,2.68,.008,.035,trGroove)
 for(let i=0;i<6;i++)box(TR_AX+(rand()*2-1)*1.1,.006,z+(rand()*2-1)*8.5,.25+rand()*.3,.006,.3+rand()*.3,0x231f1a)
 // Ceiling: arch, centre light strip, side ducts.
 trArch(z)
 box(TR_AX,2.2,z,.46,.03,19,0xdfe6e2)
 for(const s of[-1,1])box(TR_AX+s*1.13,1.94,z,.32,.14,19.2,trDuct)
 for(const s of[-1,1]){
 const x=TR_AX+s*TR_WX
 for(let j=-9;j<=9;j++){
 // Car 2 (index 1) west dock door: bays j -9 and -8 are left open, so the opening is visible from outside (dock 0 land point at z -40).
 if(car===1&&s===-1&&(j===-9||j===-8))continue
 if(j===-5||j===5){trDoor(x,s,z+j,1);continue}
 box(x,.37,z+j,.13,.74,1.01,trWall,true) // skirt up to the sill (solid)
 box(x,.745,z+j,.15,.02,1.01,trFrame) // sill
 box(x,1.1375,z+j,.04,.805,.97,white,false,glass) // window 0.735-1.54
 box(x,TR_W1+.015,z+j,.15,.03,1.01,trFrame) // head frame
 box(x,1.785,z+j,.13,.47,1.01,trWall) // upper panel 1.55-2.02
 if(rand()<.55){const h=.25+rand()*.55;box(TR_AX+s*1.19,TR_W1-h/2,z+j,.03,h,.9,trCurtain)} // roll curtain, some drawn down
 }
 // Overhead rack over the window seats, with a few bags.
 box(TR_AX+s*.82,1.86,z,.72,.04,15.6,trRack)
 box(TR_AX+s*1.17,1.93,z,.06,.16,15.6,trRack)
 for(const j of[-6,-2,2,6])if(rand()<.6)box(TR_AX+s*.82+(rand()-.5)*.2,1.96,z+j,.5,.16,.6,trLug)
 }
 // Seats: 2+2, window and aisle seat on each side.
 for(const s of[-1,1])for(const j of TR_ROWS){
 trSeat(TR_AX+s*.925,z+j,s)
 trSeat(TR_AX+s*.475,z+j,s)
 }
 // Vestibules: partitions at 7.6 m from the centre, end walls at 9.7 m (car 1 closed at its far end; the cab end of car 1 is closed).
 for(const j of[-7.6,7.6])trPanel(z+j)
 trPanel(z-9.7,car===3)
 trPanel(z+9.7,car===0)
 if(car!==1){ // luggage rack in the +z vestibule, window side
 box(-6.7,.95,z+8.65,.5,.035,1.5,trRack)
 box(-6.7,1.42,z+8.65,.5,.035,1.5,trRack)
 box(-6.92,1.2,z+8.65,.03,.5,1.5,trRack)
 box(-6.7,1.07,z+8.3,.36,.2,.5,trLug)
 }
 if(car===1){ // washroom in car 2 (index 1), +z vestibule, window side
 box(-6.29,1.12,z+8.6,.06,2.24,2,trWall,true)
 box(-6.6,.2,z+8.9,.42,.4,.5,0xd3d7d0)
 box(-6.8,.66,z+8.9,.16,.5,.42,0xc7ccc5)
 box(-6.62,.42,z+9.35,.18,.84,.18,0xd3d7d0)
 box(-6.62,.86,z+9.35,.32,.08,.4,0xd3d7d0)
 box(-6.84,1.45,z+9.3,.02,.5,.5,0x52646b)
 trPlate('toilet',-6.62,1.45,z+7.52,.4,.22,'お手洗い','WC','#e8ece6','#2a383d')
 }
 // End plates (guide plate and LCD); car 2 (index 1) skips the -z end at the dock.
 if(car!==1){
 trPlate('guide',-6.62,1.45,z-9.6,.5,.3,'車内のご案内','On-board guide','#d9dcd0','#2a383d')
 trPlate('lcd',-4.58,1.45,z-9.6,.45,.25,'回送','Not in Service','#9fd0dc','#0f2430')
 }
 if(car>=2){
 trPlate('guide',-6.62,1.45,z+9.6,.5,.3,'車内のご案内','On-board guide','#d9dcd0','#2a383d')
 trPlate('lcd',-4.58,1.45,z+9.6,.45,.25,'回送','Not in Service','#9fd0dc','#0f2430')
 }
 // Plants: rooted in the vestibule floor and the duct, never in the aisle or a door.
 if(car!==1)foliage(-6.72,.02,z-9,.45,.34,false,2)
 foliage(-4.55,.02,z+9,.45,.34,false,2)
 foliage(-4.55,.02,z-9,.45,.34,false,2)
 foliage(TR_AX+1.1,1.5,z+8.6,.4,1,true,2)
 foliage(TR_AX+1.1,1.5,z-8.6,.4,1,true,2)
 // Items left behind (outside the aisle, not solid).
 box(-6.5,.012,z-1.5,.26,.02,.3,0x6b685a)
 beam(-4.6,.05,z+2.6,-4.45,.05,z+2.6,.05,0x56705f)
 box(-4.6,.17,z-8.2,.36,.32,.56,trLug)
}
// Shaped end shell. Sections give height, half width and centre projection.
const sections=[[-.53,1.27,-1.43],[-.21,1.41,-1.27],[-.09,1.48,-1.21],[.04,1.51,-1.17],[.48,1.52,-1.12],[1.1,1.52,-1.11],[1.7,1.5,-1.14],[2.16,1.47,-1.22],[2.47,1.42,-1.32],[2.63,1.36,-1.4],[2.77,1.24,-1.52],[2.86,1.06,-1.7],[2.91,.83,-1.98]]
function profile(u,y,offset=0){
 let j=1
 while(j<sections.length-1&&sections[j][0]<y)j++
 const [a,b,c]=sections[j-1],[d,e,f]=sections[j],q=(y-a)/(d-a)
 return new V(-5.6+u*(b+(e-b)*q),y,c+(f-c)*q-.075*u*u-.42*u**10+offset)
}
function skin(l,r,low,high,material,offset=0){
 const geo=new T.PlaneGeometry(1,1,48,36),p=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<p.count;i++){
 const u=uv.getX(i),v=uv.getY(i),y=low+(high-low)*v
 let pos=profile(l+(r-l)*u,y,offset)
 p.setXYZ(i,pos.x,pos.y,pos.z)
 }
 geo.computeVertexNormals()
 const m=new T.Mesh(geo,material);m.castShadow=m.receiveShadow=true;scene.add(m)
}
const paint=(color,roughness=.52,map=patina)=>new T.MeshStandardMaterial({color,map,roughness,metalness:.1,side:T.DoubleSide})
const ivory=paint(0xffffff),black=paint(0x17212a),trim=paint(0x47535b),skirt=paint(0x1264b3)
skin(-1,1,-.53,-.09,skirt)
skin(-1,1,-.09,.065,ivory)
skin(-1,1,.065,2.91,black)
const hatch=texture(512,1536,(c,w,h)=>{
 c.fillStyle='#ebece4';c.fillRect(0,0,w,h)
 c.fillStyle='#125d9d';c.font='italic bold 101px serif';c.textAlign='center';c.fillText('Centrair',256,526,466)
 c.fillRect(253,0,6,h);c.fillStyle='#fbfbf2';c.fillRect(260,0,4,h)
 for(let i=0;i<700;i++){
 c.fillStyle=i%2?'#64411c15':'#4e642020'
 c.fillRect(rand()*w,rand()*h,rand()*5,rand()*110)
 }
 for(let x of [0,251,508]){c.fillStyle='#553a2360';c.fillRect(x,0,5,h)}
})
skin(-.344,.344,.06,2.78,trim,.012)
skin(-.326,.326,.08,2.75,paint(0xffffff,.54,hatch),.023)
const wind=texture(512,768,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,100,h)
 for(let [v,t] of [[0,'#091a22'],[.45,'#304454'],[.52,'#536f76'],[1,'#101e27']])g.addColorStop(v,t)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<700;i++){c.fillStyle='#acc5bb0d';c.fillRect(rand()*w,rand()*h,rand()*4,rand()*130)}
 for(let i=0;i<4;i++){c.fillStyle='#09162042';c.fillRect(i*160,0,16,h)}
})
for(let s of [-1,1]){
 const strip=(a,b,y,Y,m,d)=>skin(s<0?-b:a,s<0?-a:b,y,Y,m,d)
 strip(.37,.945,1.016,2.53,trim,.012)
 strip(.39,.925,1.05,2.49,paint(0xffffff,.18,wind),.024)
 for(let [a,b,y,Y] of [[.47,.66,.93,1.54],[.48,.71,1.19,1.87]]){
 const p=profile(a*s,y,.073),q=profile(b*s,Y,.073)
 beam(...p.toArray(),...q.toArray(),.027,0x182128)
 }
 for(let u of [.52,.651,.782]){
 const p=profile(u*s,.53,.028)
 for(let [r,c,d] of [[.137,0x111518,0],[.104,0x9b9993,.02],[.072,u===.782?0x944037:0xffeac6,.033]]){
 beam(p.x,p.y,p.z+d,p.x,p.y,p.z+d+.02,r,c)
 }
 }
 // Rounded shoulders continue around the cab sides.
 const side=new T.PlaneGeometry(1,1,8,36),p=side.attributes.position,uv=side.attributes.uv
 for(let i=0;i<p.count;i++){
 const t=uv.getX(i),y=-.1+3.01*uv.getY(i),v=profile(s,y)
 p.setXYZ(i,v.x+(.032*s)*t,y,v.z+(-3.22-v.z)*t)
 }
 side.computeVertexNormals()
 const m=new T.Mesh(side,ivory);m.castShadow=m.receiveShadow=true;scene.add(m)
 box(-5.6+s*1.535,1.62,-2.62,.04,.91,.5,0x172733)
 box(-5.6+s*1.54,.59,-2.5,.038,.29,.06,steel)
}
// Bulkhead at z -2.9: a gangway partition with an open centre (it was a solid block across the car 1 aisle).
trPanel(-2.9)
box(-5.6,-.13,-1.18,1.06,.49,.13,dark)
box(-5.6,.01,-.98,.38,.27,.38,0x625544)
for(let x of [-5.74,-5.46])beam(x,.05,-.89,x,.05,-.735,.115,steel)
for(let j=0;j<8;j++)foliage(-6.81+rand()*.41,2.58,-1.36,.47,.38+rand()*.86,true)
for(let j=0;j<17;j++){
 const s=j%2?1:-1
 foliage(-5.6+s*(1.06+rand()*.4),2.59,-1.92-rand()*.54,.6,.52+rand()*1.22,true)
}
// Rewind the shared seed and burn the draws of the previous version, so later modules see the same rand() values.
seed=trSeed0
for(let i=0;i<TR_DRAWS;i++)rand()
