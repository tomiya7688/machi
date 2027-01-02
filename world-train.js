// Four cars with a rebuilt interior (μSKY, 2000 series). Sources: ref/train/wp_cabin_2000series_01.jpg (layout, seat colour, white headrest covers, ceiling strip) and inv/train_interior_dims.md.
// Measured (JP wiki): ceiling 2.24 m above the floor, window band 0.735-1.54 m, side door 1.0 x 1.9 m, seat pitch 1.00 m, 2+2 seats.
// Estimates (推定): seat sizes and heights, arch springing at 2.02 m, interior half width 1.215 m, rack, washroom, partitions, colours and wear.
// Shared rand(): this file draws from the same seed stream while it runs. At the end the seed is rewound to its start and burned by TR_DRAWS draws, the count the previous version drew, so later modules get the same values.
const trSeed0=seed
// Unchanged names (used by other files or the nose below).
const blue=0x3d5866
const aisleFloor=0x57534c
const TR_AX=-5.6,TR_WX=1.28,TR_HW=1.215 // aisle centre x, window wall offset, interior half width (推定)
const TR_CEIL=2.24,TR_EDGE=2.02 // ceiling peak (measured), wall springing (推定)
const TR_W0=.735,TR_W1=1.54 // window band above the floor (measured)
const TR_ROWS=[-7,-6,-4,-3,-2,-1,0,1,2,3,4] // 1.00 m pitch; no row in the side door bays j = ±5
const TR_DRAWS=6633 // rand() draws made by the previous version of this file (measured in the page)
// Walnut, aged brass, deep teal leather, ivory lacquer and a wine-dark runner (colours are estimates).
const trFloorC=0x4b423c,trUnder=0x3d3632,trRunner=0x6e342c,trWall=0x8a6044,trRack=0x9a7c4a,trLug=0x74492f,trFrame=0x947849,trIvory=0x8c8371
const trFab=[0x2e4245,0x334649],trFabDark=0x222f31,trHead=0x75624a,trCurtain=0x8d7b66,trStain=0x6c6256
const trPlates={}
// Interior finishes come from world-materials.js. tb() picks one by colour: wood panels, brass, leather, carpet, lacquer.
const trBy={[trFloorC]:MATS.carpet,[trUnder]:MATS.carpet,[trRunner]:MATS.carpet,[trWall]:MATS.wood,[trLug]:MATS.leather,[trRack]:MATS.brass,[trFrame]:MATS.brass,[trHead]:MATS.leather,[trFabDark]:MATS.leather,[trCurtain]:MATS.leather,[trFab[0]]:MATS.leather,[trFab[1]]:MATS.leather}
const tb=(x,y,z,w,h,d,c,solid=false,m=trBy[c]||MATS.lacquer)=>{
 box(x,y,z,w,h,d,c,solid,m)
 if(Math.min(w,h,d)>=.028&&Math.max(w,h,d)>=.16&&Math.max(w,d)<3.5){ // swap the last piece to a rounded box
  const b=batches.get(m.id+'-0-'+Math.floor(x/32)+'-'+Math.floor(z/32)),it=b.items.pop()
  const k=SHAPE_BEVEL.edge,key=m.id+'-'+k+'-'+Math.floor(x/32)+'-'+Math.floor(z/32)
  if(!batches.has(key))batches.set(key,{k,mat:m,items:[]});batches.get(key).items.push(it)
 }
}
// Ceiling picture (u across the car, v along it): pale panels, a flat centre light strip painted in the surface, seams, water stains, lost panels.
const trCeilMat=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xa29c8e,map:texture(512,2048,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w,0)
 for(const [v,t] of [[0,'#c89a62'],[.1,'#8f7455'],[.3,'#776b5a'],[.4,'#8e826d'],[.5,'#958a74'],[.6,'#8e826d'],[.7,'#776b5a'],[.9,'#8f7455'],[1,'#c89a62']])g.addColorStop(v,t)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(const u of[.14,.36,.64,.86]){c.fillStyle='#4a3a28';c.fillRect(u*w-4,0,8,h);c.fillStyle='#b9975e';c.fillRect(u*w-1.5,0,3,h)} // brass beads along the car
 for(let y=0;y<h;y+=104){c.fillStyle='#4a3a2890';c.fillRect(0,y,w,5);c.fillStyle='#d2b27c70';c.fillRect(0,y+5,w,2)
  for(const [a,b] of [[.165,.335],[.665,.835]]){c.strokeStyle='#4a3a2870';c.lineWidth=4;c.strokeRect(a*w,y+16,(b-a)*w,76);c.strokeStyle='#e8d4a844';c.lineWidth=2;c.strokeRect(a*w+5,y+21,(b-a)*w-10,66)}}
 c.fillStyle='#8a6f48';c.fillRect(w*.415,0,w*.17,h);c.fillStyle='#4a3a28';c.fillRect(w*.428,0,w*.144,h) // light strip in a brass housing
 for(let y=10;y<h;y+=104){c.fillStyle=rand()<.3?'#8d887a':'#ffe9bd';c.fillRect(w*.44,y,w*.12,86)}
 const blot=(x,y,r,col)=>{const q=c.createRadialGradient(x,y,r*.3,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<34;i++){const x=rand()*w,y=rand()*h;for(let j=0;j<16;j++)blot(x+(rand()-.5)*70,y+(rand()-.5)*120,5+rand()*24,i%4?'#6b56361c':'#4e5a3a24')}
 for(let i=0;i<500;i++){c.fillStyle='#3f463c30';c.fillRect(rand()*w,rand()*h,1+rand()*2,2+rand()*16)}
 // lost panels: ragged holes with a bare rib and a pale torn edge
 for(let i=0;i<9;i++){const x=i%2?w*(.04+rand()*.2):w*(.64+rand()*.2),y=rand()*h,dx=36+rand()*44,dy=40+rand()*70
  const pts=[[0,0],[.3,.12],[.55,-.05],[1,.1],[.86,.4],[1.08,.7],[.8,1],[.5,.82],[.2,1.05],[-.08,.66],[.1,.4]].map(([u,v])=>[x+u*dx+(rand()-.5)*9,y+v*dy+(rand()-.5)*9])
  c.beginPath();pts.forEach(([u,v],k)=>k?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fillStyle='#2b2823';c.fill();c.strokeStyle='#a89c82';c.lineWidth=3;c.stroke()
  c.fillStyle='#655c4c';c.fillRect(x+dx*.1,y+dy*.45,dx*.75,5)}
})})
// Ceiling: an arch from wall to wall, peak at 2.24 m, springing at 2.02 m.
function trArch(z){
 const g=new T.PlaneGeometry(1,1,16,4),p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
 const t=2*uv.getX(i)-1,v=uv.getY(i)
 p.setXYZ(i,TR_AX+TR_HW*t,TR_EDGE+(TR_CEIL-TR_EDGE)*(1-t*t),z-9.8+19.6*v)
 }
 scene.add(new T.Mesh(g,trCeilMat))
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
// Door leaves stand partly open inside the gangway (not solid; 0.92 m stays clear, 推定).
function trLeaf(x,zz,w){
 tb(x,.95,zz,w,1.9,.05,trWall)
 tb(x,1.34,zz,w*.62,.8,.062,0x2c464d)
 tb(x,.98,zz,w*.55,.04,.08,trFrame)
 // brass glazing frame, raised moulding, kick plate and handle; a pale slant of reflection on the glass
 for(const e of[-1,1]){tb(x+e*w*.32,1.34,zz,.016,.82,.074,trFrame);tb(x,1.34+e*.41,zz,w*.66,.016,.074,trFrame);tb(x+e*w*.3,.55,zz,.014,.6,.068,trFrame);tb(x,.55+e*.3,zz,w*.62,.014,.068,trFrame)}
 tb(x,.13,zz,w*.92,.2,.064,trFrame);tb(x+w*.34,1.0,zz,.028,.17,.11,trFrame)
 for(const e of[-1,1])piece(0,x-w*.08,1.4,zz+e*.033,w*.09,.62,.002,0x4f686c,MATS.lacquer,new T.Quaternion().setFromAxisAngle(new V(0,0,1),-.32))
}
function trPanel(zz,full=false){
 if(full){
 tb(TR_AX,1.12,zz,2.7,2.24,.15,trWall,true)
 for(const f of[-.09,.09]){tb(TR_AX,.99,zz+f,1.06,1.98,.02,trFrame);for(const x of[-.245,.245])trLeaf(TR_AX+x,zz+f*1.3,.47)}
 return
 }
 tb(-6.62,1.12,zz,.66,2.24,.15,trWall,true)
 tb(-4.58,1.12,zz,.66,2.24,.15,trWall,true)
 tb(TR_AX,2.14,zz,1.38,.2,.15,trWall)
 for(const s of[-1,1]){tb(TR_AX+s*.715,1.01,zz,.06,2.02,.18,trFrame);trLeaf(TR_AX+s*.575,zz,.23)}
 tb(TR_AX,2.04,zz,1.49,.04,.18,trFrame)
 tb(TR_AX,2.13,zz,.5,.09,.17,0x223438)
}
// Side door 1.0 m wide, centred at Z on the wall at x: jambs, lintel, threshold. Open, so it stays walkable.
function trDoor(x,s,Z,w){
 tb(x,.95,Z-w/2-.03,.16,1.9,.06,trFrame)
 tb(x,.95,Z+w/2+.03,.16,1.9,.06,trFrame)
 tb(x,1.95,Z,.16,.1,w+.12,trFrame)
 tb(TR_AX+s*1.05,.006,Z,.42,.012,w,trFrame)
}
// One seat of a 2+2 row: cushion on a pedestal, narrow high back with a rounded top and side wings, white cover wrapped over the headrest, armrest.
const SEAT_LOD=8 // metres: seat upholstery is drawn fine nearer than this (estimate)
const trRoll=new T.Quaternion().setFromAxisAngle(new V(0,0,1),pi/2)
const Q3=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
function trSeat(X,Z,s){
 const fab=trFab[rand()<.5?0:1]
 // Upholstery is drawn twice: the fine shape within SEAT_LOD metres, the coarse twin (world-materials.js) beyond it. Same position, colour and rand() use.
 const P=(k,x,y,z,w,h,d,c,m=MATS.leather)=>{piece(SHAPE_BEVEL[k],x,y,z,w,h,d,c,m,null,{far:SEAT_LOD});piece(SHAPE_BEVEL[k+'Lo'],x,y,z,w,h,d,c,m,null,{near:SEAT_LOD})}
 P('cushion',X,.43,Z+.01,.43,.15,.48,fab)
 tb(X,.345,Z-.01,.39,.04,.4,trFrame)
 tb(X,.19,Z-.04,.1,.38,.26,trFrame)
 P('back',X,.79,Z-.25,.42,.7,.15,fab)
 P('pad',X,.73,Z-.185,.27,.46,.08,fab) // lumbar swell
 P('pad',X,1.15,Z-.245,.34,.23,.17,fab) // rounded headrest
 for(const dx of[-1,1])P('pad',X+dx*.178,.79,Z-.205,.085,.5,.12,trFabDark) // side bolsters
 tb(X,.72,Z-.322,.3,.26,.016,0x8a5a3a,false,MATS.wood) // folded table on the back
 tb(X,.865,Z-.33,.3,.018,.02,trFrame)
 tb(X-s*.215,.6,Z-.03,.05,.06,.36,0x8a5a3a,false,MATS.wood) // walnut armrest with brass end
 tb(X-s*.215,.6,Z+.155,.054,.066,.03,trFrame)
 tb(X-s*.215,.5,Z-.1,.03,.16,.05,trFrame)
 const r=rand()
 if(r>.17){
 const low=r<.27?.09:0 // slipped cover
 P('pad',X,1.17-low,Z-.245,.28,.18,.19,trHead) // worn leather cover over the headrest
 tb(X,1.262-low,Z-.245,.22,.012,.1,trFrame) // brass clasp
 tb(X,1.07-low,Z-.333,.12,.014,.004,trFrame)
 }else if(r>.08)tb(X+.03,.498,Z+.03,.29,.016,.24,0x8f846f) // cover fallen on the cushion
 else tb(X,.014,Z+.2,.3,.016,.22,0x7d735f) // cover fallen on the floor
 if(rand()<.2)tb(X+.04,.492,Z+.08,.18,.004,.14,trStain)
 if(rand()<.1){ // torn open: the foam shows, a flap of leather hangs from it
  P('pad',X-.06,.96,Z-.32,.09,.16,.035,0x9a7a46,MATS.lacquer)
  piece(0,X-.11,.86,Z-.34,.07,.13,.006,fab,MATS.leather,Q3(.35,0,.3))
 }
}
for(let car=0;car<4;car++){
 const z=-12-car*19.6
 // Floor: ribbed aisle boards, darker under the seats, cross seams, a few stains.
 tb(TR_AX,-.23,z,2.7,.46,19.6,trFloorC)
 for(const s of[-1,1])tb(TR_AX+s*.82,.002,z,1.06,.004,19.2,trUnder)
 tb(TR_AX,.004,z,.5,.008,19.2,trRunner) // runner between brass strips
 for(const s of[-1,1])for(const o of[.2,.27])tb(TR_AX+s*o,.006,z,o>.25?.035:.012,.012,19.2,trFrame)
 for(let i=0;i<8;i++)tb(TR_AX+(rand()*2-1)*.9,.006,z+(rand()*2-1)*8.5,.12+rand()*.2,.006,.2+rand()*.3,0x665b4b)
 // Ceiling: arch with the flat light strip, side coves with small lamps.
 trArch(z)
 for(const s of[-1,1]){
 // Cove moulding with a hidden warm strip: it lights the ceiling above and washes the panel below.
 tb(TR_AX+s*1.17,2.012,z,.09,.03,19.2,trWall)
 tb(TR_AX+s*1.122,2.015,z,.012,.024,19.2,trFrame)
 box(TR_AX+s*1.14,2.033,z,.02,.01,19.2,0x94866c,false,MATS.lamp)
 const x0=TR_AX+s*1.205,W=MATS.sheets.wash,a=z-9.6,b=z+9.6
 W.quad([x0,1.56,a],[x0,1.56,b],[x0,1.995,b],[x0,1.995,a])
 W.quad([TR_AX+s*.72,2.15,a],[TR_AX+s*.72,2.15,b],[TR_AX+s*1.11,2.045,b],[TR_AX+s*1.11,2.045,a])
 // and under the rack
 box(TR_AX+s*1.19,1.848,z,.015,.006,15.4,0x8a7c62,false,MATS.lamp)
 }
 for(const s of[-1,1]){
 const x=TR_AX+s*TR_WX
 for(let j=-9;j<=9;j++){
 // Car 2 (index 1) west dock door: bays j -9 and -8 are left open, so the opening is visible from outside (dock 0 land point at z -40).
 if(car===1&&s===-1&&(j===-9||j===-8))continue
 // The car 3 far door (z -75.8) lies past the quay edge at z -75 (world-quay.js), so it has no floor and stays a window bay.
 if((j===-5||j===5)&&z+j>-75){trDoor(x,s,z+j,1);continue}
 tb(x,.37,z+j,.13,.74,1.01,trWall,true) // skirt up to the sill (solid)
 tb(x-s*.02,.752,z+j,.19,.036,1.01,trFrame) // brass sill
 tb(x-s*.07,.4,z+j,.012,.03,1.0,trFrame) // brass rail on the panelling
 box(x,1.1375,z+j,.04,.805,.97,white,false,glass) // window 0.735-1.54
 tb(x,TR_W1+.015,z+j,.16,.04,1.01,trFrame) // head frame
 tb(x-s*.02,1.14,z+j+.45,.1,.8,.02,trFrame);tb(x-s*.02,1.14,z+j-.45,.1,.8,.02,trFrame)
 tb(x,1.14,z+j+.5,.11,.82,.09,trWall) // pillar
 tb(x,1.785,z+j,.13,.47,1.01,trIvory) // upper panel 1.55-2.02
 tb(x-s*.07,1.62,z+j,.012,.022,1.0,trFrame)
 // a small brass wall lamp on every other pillar
 if(j%2===0){const X=TR_AX+s*1.2;tb(X,1.36,z+j+.5,.03,.16,.05,trFrame);box(X-s*.035,1.4,z+j+.5,.035,.07,.045,0xffffff,false,MATS.lamp)
  MATS.sheets.wash.quad([X-s*.02,1.0,z+j+.3],[X-s*.02,1.0,z+j+.7],[X-s*.02,1.37,z+j+.7],[X-s*.02,1.37,z+j+.3])}
 if(rand()<.35)tb(TR_AX+s*1.185,.776,z+j+(rand()-.5)*.5,.07,.014,.18+rand()*.4,0x55603f) // moss on the sill
 if(rand()<.25)tb(TR_AX+s*(1.08+rand()*.08),.008,z+j+(rand()-.5)*.6,.16+rand()*.14,.012,.2+rand()*.3,0x4d5a3b)
 const r=rand()
 if(r<.4){const h=.55+rand()*.25;tb(TR_AX+s*1.19,TR_W1-h/2,z+j+.39,.035,h,.13,trCurtain)} // curtain gathered at the pillar
 else if(r<.52){const h=.12+rand()*.2;tb(TR_AX+s*1.2,TR_W1-h/2,z+j,.02,h,.86,trCurtain)} // blind partly drawn
 if(rand()<.2)tb(TR_AX+s*1.212,1.6+rand()*.25,z+j+(rand()-.5)*.5,.004,.1+rand()*.22,.16+rand()*.3,0x565c57) // torn panel
 if(rand()<.3)tb(TR_AX+s*1.212,.6,z+j,.004,.2+rand()*.3,.1+rand()*.2,trStain)
 }
 // Slim overhead rack tucked against the wall: shelf, front rail, brackets, a few bags.
 tb(TR_AX+s*1.15,1.862,z,.13,.012,15.6,trRack)
 tb(TR_AX+s*1.08,1.878,z,.018,.018,15.6,trFrame)
 for(let j=-7.5;j<=7.5;j+=2.5)tb(TR_AX+s*1.21,1.87,z+j,.015,.06,.03,trFrame)
 for(const j of[-6,-2,2,6])if(rand()<.6)tb(TR_AX+s*1.15,1.904,z+j+(rand()-.5)*.4,.12,.07,.4,trLug)
 }
 // A ceiling panel hanging loose beside the cove.
 piece(0,TR_AX+(car%2?1:-1)*1.06,2.01,z-3.5+car*1.7,.22,.01,.55,0x9d9480,MATS.lacquer,new T.Quaternion().setFromAxisAngle(new V(0,0,1),(car%2?1:-1)*.3))
 // Ceiling panels down in the aisle (thin, not solid).
 for(const [dx,y,dz,w,l,rx,ry,rz] of [[.05,.03,-4.3+car,.5,.8,.03,.5,-.04],[-.16,.045,-4.9+car,.3,.34,-.07,-.9,.05]])
  piece(SHAPE_BEVEL.edge,TR_AX+dx,y,z+dz,w,.02,l,0x8d8471,MATS.lacquer,Q3(rx,ry,rz))
 // Seats: 2+2, window and aisle seat on each side.
 for(const s of[-1,1])for(const j of TR_ROWS){
 trSeat(TR_AX+s*.955,z+j,s)
 trSeat(TR_AX+s*.51,z+j,s)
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
// ---- Outside of the cars: painted steel that has faded, chalked and rusted over the panelling (estimates). Own PRNG.
let hullSeed=1877
const HR=()=>(hullSeed=(Math.imul(1664525,hullSeed)+1013904223)>>>0)/4294967296
// Grime common to every painted part: chalk blotches, runs from the top, rust from the foot, flakes down to primer.
function weather(c,w,h,n=1,foot=.45){
 const blot=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<40*n;i++)blot(HR()*w,HR()*h,10+HR()*w*.16,['#3b33224e','#c8c4b038','#4d5a3440'][i%3])
 for(let i=0;i<46*n;i++){const x=HR()*w,y=HR()<.55?0:HR()*h,L=h*(.08+HR()*.5),g=c.createLinearGradient(0,y,0,y+L);g.addColorStop(0,i%3?'#2e2a1e80':'#72401ca0');g.addColorStop(1,'#3a2c1600');c.fillStyle=g;c.fillRect(x,y,1.5+HR()*6,L)}
 const g=c.createLinearGradient(0,h,0,h*(1-foot));g.addColorStop(0,'#3c2815e0');g.addColorStop(1,'#3c281500');c.fillStyle=g;c.fillRect(0,h*(1-foot),w,h*foot)
 for(let i=0;i<60*n;i++){const x=HR()*w,y=h-HR()*HR()*h,r=1.5+HR()*7
  c.fillStyle=['#6c3b1ecc','#4a2a16cc','#8f8a78c0','#2f2a20b0'][i%4];c.beginPath();for(let k=0;k<7;k++){const a=k*.9,d=r*(.4+HR());c.lineTo(x+cos(a)*d,y+sin(a)*d*.7)}c.fill()}
}
const hullMat=(w,h,draw)=>{const m=new T.MeshStandardMaterial({map:texture(w,h,draw),roughness:.82,metalness:.08});m.userData.finish=true;return m}
const hullLow=[0,1,2].map(()=>hullMat(256,192,(c,w,h)=>{
 c.fillStyle='#b4b6aa';c.fillRect(0,0,w,h)
 c.fillStyle='#4a585c';c.fillRect(0,h*.14,w,h*.2);c.fillStyle='#b5b4a4';c.fillRect(0,h*.37,w,h*.035)
 weather(c,w,h,1,.55)
 c.fillStyle='#38352a';c.fillRect(0,0,2,h);for(let y=8;y<h;y+=22)c.fillRect(6,y,3,3)
}))
const hullTop=[0,1,2].map(()=>hullMat(256,160,(c,w,h)=>{
 c.fillStyle='#a9ab9f';c.fillRect(0,0,w,h)
 c.fillStyle='#4a585c';c.fillRect(0,h*.72,w,h*.09)
 weather(c,w,h,1,.25)
 const g=c.createLinearGradient(0,0,0,h*.4);g.addColorStop(0,'#35401fd8');g.addColorStop(1,'#35401f00');c.fillStyle=g;c.fillRect(0,0,w,h*.4) // moss creeping down from the roof
 c.fillStyle='#38352a';c.fillRect(0,0,2,h)
}))
for(let car=0;car<4;car++){
 const z=-12-car*19.6
 for(const s of[-1,1]){
  const x=TR_AX+s*(TR_WX+.074)
  for(let j=-9;j<=9;j++){
   if(car===1&&s===-1&&(j===-9||j===-8))continue
   if((j===-5||j===5)&&z+j>-75)continue
   const k=Math.floor(HR()*3)
   box(x,.375,z+j,.008,.73,1.01,0xffffff,false,hullLow[k])
   box(x,1.9,z+j,.008,.66,1.01,0xffffff,false,hullTop[(k+1)%3])
  }
 }
}
// Shaped end shell. Sections give height, half width and centre projection.
const sections=[[-.53,1.27,-1.43],[-.21,1.41,-1.27],[-.09,1.48,-1.21],[.04,1.51,-1.17],[.48,1.52,-1.12],[1.1,1.52,-1.11],[1.7,1.5,-1.14],[2.16,1.47,-1.22],[2.47,1.42,-1.32],[2.63,1.36,-1.4],[2.77,1.24,-1.52],[2.86,1.06,-1.7],[2.91,.83,-1.98]]
function profile(u,y,offset=0){
 let j=1
 while(j<sections.length-1&&sections[j][0]<y)j++
 const [a,b,c]=sections[j-1],[d,e,f]=sections[j],q=(y-a)/(d-a)
 return new V(-5.6+u*(b+(e-b)*q),y,c+(f-c)*q-.075*u*u-.42*u**10+offset)
}
window.trainSkin=profile // world-growth.js lays the vines of the nose on this surface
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
const chalk=texture(512,512,(c,w,h)=>{c.fillStyle='#d8d4c6';c.fillRect(0,0,w,h);weather(c,w,h,3,.3)})
const paint=(color,roughness=.75,map=chalk)=>new T.MeshStandardMaterial({color,map,roughness,metalness:.1,side:T.DoubleSide})
const ivory=paint(0xbfc1b6),black=paint(0x333c3e),trim=paint(0x55605f),skirt=paint(0x47534f)
skin(-1,1,-.53,-.09,skirt)
skin(-1,1,-.09,.065,ivory)
// White body with the black cab mask only around the windows, and a blue band under it (heights are estimates).
// A little self-light keeps the white readable: the nose faces away from the sun.
ivory.emissive.set(0x3a3e42)
skin(-1,1,.065,.98,ivory)
skin(-1,1,.98,2.55,black)
skin(-1,1,2.55,2.91,ivory)
skin(-1,1,.7,.86,paint(0x3f6f8c),.006)
const hatch=texture(512,1536,(c,w,h)=>{
 c.fillStyle='#c4c6ba';c.fillRect(0,0,w,h)
 c.fillStyle='#36525e';c.font='italic bold 101px serif';c.textAlign='center';c.fillText('Centrair',256,526,466)
 c.fillRect(253,0,6,h);c.fillStyle='#fbfbf2';c.fillRect(260,0,4,h)
 for(let i=0;i<700;i++){
 c.fillStyle=i%2?'#64411c15':'#4e642020'
 c.fillRect(rand()*w,rand()*h,rand()*5,rand()*110)
 }
 for(let x of [0,251,508]){c.fillStyle='#553a2360';c.fillRect(x,0,5,h)}
 // rust creeping up from the foot, and grime runs
 const foot=c.createLinearGradient(0,h,0,h*.55);foot.addColorStop(0,'#3a2616d8');foot.addColorStop(1,'#3a261600');c.fillStyle=foot;c.fillRect(0,h*.55,w,h*.45)
 for(let i=0;i<170;i++){c.fillStyle=i%3?'#4a2c1650':'#2a332250';c.fillRect((i*197)%w,(i*i*31)%h,2+i%9,20+(i*53)%190)}
})
skin(-.344,.344,.06,2.78,trim,.012)
skin(-.326,.326,.08,2.75,Object.assign(paint(0xc0c0b4,.82,hatch),{emissive:new T.Color(0x303335)}),.023)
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
 strip(.39,.925,1.05,2.49,paint(0xb9beb4,.42,wind),.024)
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
// Dust film over the whole nose: rust runs from the seams, moss on the brow, cracked windscreens. u -1..1 across, y -.53..2.91 up.
const veil=texture(1024,1024,(c,w,h)=>{
 const X=u=>(u+1)/2*w,Y=y=>(2.91-y)/3.44*h
 c.fillStyle='#b4b09a20';c.fillRect(0,0,w,h)
 for(let i=0;i<120;i++){const x=HR()*w,y=HR()*h,r=20+HR()*90,g=c.createRadialGradient(x,y,0,x,y,r),col=['#9a937a','#4c3c22','#6b7458'][i%3];g.addColorStop(0,col+'50');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 for(const [y,n] of [[2.53,70],[1.02,80],[.06,60],[2.91,60]])for(let i=0;i<n;i++){const x=HR()*w,L=30+HR()*(y>2?240:130),g=c.createLinearGradient(0,Y(y),0,Y(y)+L);g.addColorStop(0,i%3?'#6e3a18b0':'#b4ac9270');g.addColorStop(1,'#6e3a1800');c.fillStyle=g;c.fillRect(x,Y(y),2+HR()*7,L)}
 let g=c.createLinearGradient(0,h,0,Y(.55));g.addColorStop(0,'#4a2c16f0');g.addColorStop(1,'#4a2c1600');c.fillStyle=g;c.fillRect(0,Y(.55),w,h-Y(.55))
 for(let i=0;i<1100;i++){const top=i%2,x=HR()*w,y=top?HR()*HR()*h*.3:h-HR()*HR()*h*.3
  c.fillStyle=(top?['#3c4a24d0','#56632fb0','#2c381cd0']:['#7a421ecc','#3a2414cc','#9a937cb0'])[i%3];c.beginPath();c.ellipse(x,y,1+HR()*8,1+HR()*5,HR()*3,0,6.283);c.fill()}
 c.strokeStyle='#cfd6cab0'
 for(const [u,y] of [[-.68,1.55],[.56,2.02]])for(let i=0;i<11;i++){let x=X(u),v=Y(y),a=i*.58+HR()*.3;c.lineWidth=1.4;c.beginPath();c.moveTo(x,v);for(let k=0;k<5;k++){a+=(HR()-.5)*.5;x+=cos(a)*(10+HR()*22);v+=sin(a)*(10+HR()*22);c.lineTo(x,v)}c.stroke()}
})
skin(-1,1,-.53,2.91,new T.MeshStandardMaterial({map:veil,transparent:true,depthWrite:false,roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),.031)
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
// Vine mass over the roof of the nose.
for(let j=0;j<9;j++)foliage(-6.9+rand()*2.6,2.86,-2.3-rand()*.9,.8,.5+rand()*.5)
for(const u of [-1.35,1.3])for(let j=0;j<3;j++)foliage(-5.6+u,2.5,-1.6-j*.45,.55,1+rand()*.6,true)
// Rewind the shared seed and burn the draws of the previous version, so later modules see the same rand() values.
seed=trSeed0
for(let i=0;i<TR_DRAWS;i++)rand()
