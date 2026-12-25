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
const trFloorC=0x82796c,trUnder=0x595249,trGroove=0x35302b,trWall=0xc2c8c0,trRack=0x9ba7a4,trLug=0x6a5843,trFrame=0x6d7c7e
const trFab=[0x2b7078,0x33787c],trFabDark=0x22545b,trHead=0xf1f1e8,trCurtain=0xc9ccc0,trStain=0x7d766a
const trPlates={}
// Interior surfaces: a light, faintly soiled map, plus a share of their own colour as fill light (推定), so the roofed car stays readable.
const trMat=new T.MeshStandardMaterial({map:texture(256,256,(c,w)=>{
 c.fillStyle='#e9e7de';c.fillRect(0,0,w,w)
 for(let i=0;i<2600;i++){c.fillStyle=i%3?'#32403a14':'#6b4f2c18';c.fillRect(rand()*w,rand()*w,1+rand()*3,1+rand()*(i%40?3:40))}
 for(let i=0;i<26;i++){const x=rand()*w,y=rand()*w,r=8+rand()*30,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#5c4a2a22');g.addColorStop(1,'#5c4a2a00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
}),roughness:.9,metalness:0})
trMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.23;')}
trMat.customProgramCacheKey=()=>'train-interior'
const tb=(x,y,z,w,h,d,c,solid=false)=>box(x,y,z,w,h,d,c,solid,trMat)
// Ceiling picture (u across the car, v along it): pale panels, a flat centre light strip painted in the surface, seams, water stains, lost panels.
const trCeilMat=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xdedfd8,map:texture(512,2048,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w,0)
 for(const [v,t] of [[0,'#7d8782'],[.13,'#aeb6ae'],[.36,'#c3c8be'],[.5,'#c9cdc3'],[.64,'#c3c8be'],[.87,'#aeb6ae'],[1,'#7d8782']])g.addColorStop(v,t)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle='#5d68645c';for(const u of[.17,.83])c.fillRect(u*w-2,0,4,h)
 for(let y=0;y<h;y+=104)c.fillRect(0,y,w,2)
 c.fillStyle='#7c857f';c.fillRect(w*.415,0,w*.17,h) // light strip housing
 for(let y=4;y<h;y+=104){c.fillStyle=rand()<.14?'#a9ac9f':'#eef0e2';c.fillRect(w*.43,y,w*.14,98)}
 const blot=(x,y,r,col)=>{const q=c.createRadialGradient(x,y,r*.3,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<60;i++){const x=rand()*w,y=rand()*h;for(let j=0;j<16;j++)blot(x+(rand()-.5)*70,y+(rand()-.5)*120,5+rand()*24,i%4?'#6b56361c':'#4e5a3a24')}
 for(let i=0;i<500;i++){c.fillStyle='#3f463c30';c.fillRect(rand()*w,rand()*h,1+rand()*2,2+rand()*16)}
 // lost panels: ragged holes with a bare rib and a pale torn edge
 for(let i=0;i<9;i++){const x=i%2?w*(.04+rand()*.2):w*(.64+rand()*.2),y=rand()*h,dx=36+rand()*44,dy=40+rand()*70
  const pts=[[0,0],[.3,.12],[.55,-.05],[1,.1],[.86,.4],[1.08,.7],[.8,1],[.5,.82],[.2,1.05],[-.08,.66],[.1,.4]].map(([u,v])=>[x+u*dx+(rand()-.5)*9,y+v*dy+(rand()-.5)*9])
  c.beginPath();pts.forEach(([u,v],k)=>k?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fillStyle='#515750';c.fill();c.strokeStyle='#d6d8ca';c.lineWidth=3;c.stroke()
  c.fillStyle='#7d837a';c.fillRect(x+dx*.1,y+dy*.45,dx*.75,5)}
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
 tb(x,.95,zz,w,1.9,.05,0x9fabaa)
 tb(x,1.34,zz,w*.62,.8,.062,0x2c464d)
 tb(x,.98,zz,w*.55,.04,.08,steel)
}
function trPanel(zz,full=false){
 if(full){
 tb(TR_AX,1.12,zz,2.7,2.24,.15,trWall,true)
 for(const f of[-.09,.09]){tb(TR_AX,.99,zz+f,1.06,1.98,.02,trFrame);for(const x of[-.245,.245])trLeaf(TR_AX+x,zz+f*1.3,.47)}
 return
 }
 tb(-6.62,1.12,zz,.66,2.24,.15,trWall,true)
 tb(-4.58,1.12,zz,.66,2.24,.15,trWall,true)
 tb(TR_AX,2.08,zz,1.38,.32,.15,trWall)
 for(const s of[-1,1]){tb(TR_AX+s*.715,.96,zz,.06,1.92,.18,trFrame);trLeaf(TR_AX+s*.575,zz,.23)}
 tb(TR_AX,1.925,zz,1.49,.05,.18,trFrame)
 tb(TR_AX,2.04,zz,.5,.11,.17,0x223438)
}
// Side door 1.0 m wide, centred at Z on the wall at x: jambs, lintel, threshold. Open, so it stays walkable.
function trDoor(x,s,Z,w){
 tb(x,.95,Z-w/2-.03,.16,1.9,.06,trFrame)
 tb(x,.95,Z+w/2+.03,.16,1.9,.06,trFrame)
 tb(x,1.95,Z,.16,.1,w+.12,trFrame)
 tb(TR_AX+s*1.05,.006,Z,.42,.012,w,steel)
}
// One seat of a 2+2 row: cushion on a pedestal, narrow high back with a rounded top and side wings, white cover wrapped over the headrest, armrest.
const trRoll=new T.Quaternion().setFromAxisAngle(new V(0,0,1),pi/2)
function trSeat(X,Z,s){
 const fab=trFab[rand()<.5?0:1]
 tb(X,.43,Z,.4,.12,.46,fab)
 tb(X,.19,Z-.04,.12,.38,.3,0x4a5658)
 tb(X,.79,Z-.25,.4,.64,.11,fab)
 tb(X,1.16,Z-.25,.36,.12,.11,fab)
 piece(1,X,1.215,Z-.25,.11,.33,.11,fab,trMat,trRoll)
 for(const dx of[-1,1])tb(X+dx*.187,1.08,Z-.235,.035,.28,.14,trFabDark)
 tb(X,.72,Z-.311,.3,.24,.012,trFabDark) // folded table on the back
 tb(X-s*.213,.62,Z-.04,.035,.07,.38,0x49585a)
 const r=rand()
 if(r>.17){
 const low=r<.27?.09:0 // slipped cover
 tb(X,1.13-low,Z-.314,.31,.29,.012,trHead)
 tb(X,1.15-low,Z-.186,.31,.25,.012,trHead)
 if(!low)tb(X,1.274,Z-.25,.31,.014,.14,trHead)
 tb(X,1.04-low,Z-.322,.13,.022,.004,0x5b7680)
 }else if(r>.08)tb(X+.03,.498,Z+.03,.29,.016,.24,0xc9c8ba) // cover fallen on the cushion
 else tb(X,.014,Z+.2,.3,.016,.22,0xaaa799) // cover fallen on the floor
 if(rand()<.2)tb(X+.04,.492,Z+.08,.18,.004,.14,trStain)
 if(rand()<.1)tb(X-.06,1.0,Z-.309,.07,.13,.006,0x8b8a72) // torn fabric
}
for(let car=0;car<4;car++){
 const z=-12-car*19.6
 // Floor: ribbed aisle boards, darker under the seats, cross seams, a few stains.
 tb(TR_AX,-.23,z,2.7,.46,19.6,trFloorC)
 for(const s of[-1,1])tb(TR_AX+s*.82,.002,z,1.06,.004,19.2,trUnder)
 for(let g=-3;g<=3;g++)tb(TR_AX+g*.075,.004,z,.022,.008,19.2,trGroove)
 for(const s of[-1,1])tb(TR_AX+s*.265,.006,z,.045,.012,19.2,0xa7aca5)
 for(let j=-9;j<=9;j+=3.2)tb(TR_AX,.005,z+j,.5,.01,.035,trGroove)
 for(let i=0;i<8;i++)tb(TR_AX+(rand()*2-1)*.9,.006,z+(rand()*2-1)*8.5,.12+rand()*.2,.006,.2+rand()*.3,0x665b4b)
 // Ceiling: arch with the flat light strip, side coves with small lamps.
 trArch(z)
 for(const s of[-1,1]){
 tb(TR_AX+s*1.14,1.995,z,.15,.06,19.2,0xced3ca)
 for(let j=-8.5;j<=8.5;j+=1)tb(TR_AX+s*1.11,1.962,z+j,.05,.008,.05,rand()<.3?0x58605c:0xfffbe4)
 }
 for(const s of[-1,1]){
 const x=TR_AX+s*TR_WX
 for(let j=-9;j<=9;j++){
 // Car 2 (index 1) west dock door: bays j -9 and -8 are left open, so the opening is visible from outside (dock 0 land point at z -40).
 if(car===1&&s===-1&&(j===-9||j===-8))continue
 if(j===-5||j===5){trDoor(x,s,z+j,1);continue}
 tb(x,.37,z+j,.13,.74,1.01,trWall,true) // skirt up to the sill (solid)
 tb(x-s*.02,.748,z+j,.17,.028,1.01,0xaab3ae) // sill
 box(x,1.1375,z+j,.04,.805,.97,white,false,glass) // window 0.735-1.54
 tb(x,TR_W1+.015,z+j,.15,.03,1.01,0xaab3ae) // head frame
 tb(x,1.14,z+j+.5,.11,.82,.09,trWall) // pillar
 tb(x,1.785,z+j,.13,.47,1.01,trWall) // upper panel 1.55-2.02
 if(rand()<.35)tb(TR_AX+s*1.185,.768,z+j+(rand()-.5)*.5,.07,.014,.18+rand()*.4,0x55603f) // moss on the sill
 if(rand()<.25)tb(TR_AX+s*(1.08+rand()*.08),.008,z+j+(rand()-.5)*.6,.16+rand()*.14,.012,.2+rand()*.3,0x4d5a3b)
 const r=rand()
 if(r<.4){const h=.55+rand()*.25;tb(TR_AX+s*1.19,TR_W1-h/2,z+j+.39,.035,h,.13,trCurtain)} // curtain gathered at the pillar
 else if(r<.52){const h=.12+rand()*.2;tb(TR_AX+s*1.2,TR_W1-h/2,z+j,.02,h,.86,trCurtain)} // blind partly drawn
 if(rand()<.2)tb(TR_AX+s*1.212,1.6+rand()*.25,z+j+(rand()-.5)*.5,.004,.1+rand()*.22,.16+rand()*.3,0x565c57) // torn panel
 if(rand()<.3)tb(TR_AX+s*1.212,.6,z+j,.004,.2+rand()*.3,.1+rand()*.2,trStain)
 }
 // Slim overhead rack tucked against the wall: shelf, front rail, brackets, a few bags.
 tb(TR_AX+s*1.11,1.74,z,.2,.018,15.6,trRack)
 tb(TR_AX+s*1.005,1.765,z,.022,.022,15.6,0xb9c2c0)
 for(let j=-7.5;j<=7.5;j+=2.5)tb(TR_AX+s*1.21,1.745,z+j,.02,.09,.04,trFrame)
 for(const j of[-6,-2,2,6])if(rand()<.6)tb(TR_AX+s*1.11,1.812,z+j+(rand()-.5)*.4,.17,.12,.4,trLug)
 }
 // A ceiling panel hanging loose beside the cove.
 piece(0,TR_AX+(car%2?1:-1)*.96,1.89,z-3.5+car*1.7,.3,.012,.55,0x9da59e,trMat,new T.Quaternion().setFromAxisAngle(new V(0,0,1),(car%2?1:-1)*.75))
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
