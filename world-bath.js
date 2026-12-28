// 風の湯 (SOLA SPA 風の湯): the observation bath on the 4F Sky Deck, just south-west of Sky Town (world-skytown.js), as a ruined spa.
// Sources: scratchpad/ref/SOURCES-bath.md. Every size and position is an ESTIMATE (推定): no floor plan was available.
// Footprint X -120.25..-91.75, Z 35.25..49.75. Floor top y 10 (same as the deck and Sky Town). From east to west:
// entrance front -> lobby and changing room (X -101..-92) -> indoor bath with wash places (X -112..-101) -> open-air bath (X -120..-112).
// Walkable: game.js floor() returns 10 for the footprint; walls, rims and furniture are solids.
// Own hash (hsh) for placement; rand() is not called. Loaded before world-floor.js and world-flush.js. Plants: window.bathPlant (bottom).
;(function(){
let hn=0
const hsh=i=>{const v=Math.sin(i*12.9898+78.233)*43758.5453;return v-Math.floor(v)}
const R=(a=0,b=1)=>a+(b-a)*hsh(++hn*1.37)
const bathExt=[]                                   // extents of every axis-aligned bath piece (for bathBox below)
const Y0=10,WY=13.55,CEIL=13.85                    // floor top, wall top, ceiling top (estimates)
const PLASTER_D=0x49463d,STONE=0x5e594e,STONE_D=0x3d3a33,TILE=0x2e3936,BASIN=0x1c2523,WOOD=0x55432f,WOOD_D=0x33281e,HINOKI=0x6e5a42,BRASS=0x8a7248,IRON=0x32322f,FLOOR=0x4a463d
const ST=MATS.stone,WD=MATS.wood,BR=MATS.brass,IR=MATS.iron,LQ=MATS.lacquer,CL=MATS.carpet
const mirrorM=new T.MeshStandardMaterial({color:0x4d5c59,roughness:.14,metalness:.9,envMap:MATS.env,envMapIntensity:1.1})
// One instance. Unrotated ones are recorded, so the growth code of the rest of the world can leave them out.
const P=(k,x,y,z,w,h,d,c,m,rot=null)=>{piece(k,x,y,z,w,h,d,c,m,rot);if(!rot)bathExt.push([x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2])}
const block=(x0,x1,y0,y1,z0,z1)=>{walls.push([x0-.29,x1+.29,z0-.29,z1+.29,y0,y1]);solids.push({x0,x1,y0,y1,z0,z1,bath:true})}
// Box from its extents: x0..x1, y0..y1, z0..z1. solid adds it to walls and solids.
const B=(x0,x1,y0,y1,z0,z1,c,m,solid=false)=>{P(0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c,m);if(solid)block(x0,x1,y0,y1,z0,z1)}
const cyl=(x,y0,z,d,h,c,m)=>P(1,x,y0+h/2,z,d,h,d,c,m)
const Q=(rx,ry,rz)=>new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
const tilt=(x,y,z,w,h,d,c,m,rx,ry,rz)=>P(0,x,y,z,w,h,d,c,m,Q(rx,ry,rz))
const rod=(a,b,r,c,m)=>{const v=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=v.length();piece(1,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,r,c,m,new T.Quaternion().setFromUnitVectors(up,v.normalize()))}
const {pool,shadow,wash}=MATS.sheets
const lamp=(x,y,z,w,h,d)=>P(0,x,y,z,w,h,d,0xd9a76a,MATS.lamp)

// ---- Structure: piers, and the floor slab with the three basins cut out of it.
for(let x=-94;x>=-118;x-=4)for(const z of [37,47.5]){box(x,(9.4-4)/2,z,.9,9.4+4,.9,0x6f7470);bathExt.push([x-.45,x+.45,-4,9.4,z-.45,z+.45])}
const POOLS=[[-110.3,-103.9,40.4,46.2],[-103.1,-101.5,47.1,48.8],[-118.2,-114.4,41.2,46.8]] // main, cold, open-air (inner edges)
{
 const xs=[...new Set([-120.25,-92,...POOLS.flatMap(p=>[p[0],p[1]])])].sort((a,b)=>a-b)
 for(let i=0;i+1<xs.length;i++){
  const x0=xs[i],x1=xs[i+1];let z=35.25
  for(const p of POOLS.filter(p=>p[0]<x1-.01&&p[1]>x0+.01).sort((a,b)=>a[2]-b[2])){B(x0,x1,9.4,Y0,z,p[2],FLOOR,ST);z=p[3]}
  B(x0,x1,9.4,Y0,z,49.75,FLOOR,ST)
 }
}
// Basins: a tiled bottom and lining, a raised stone rim (solid) with a hinoki cap.
for(const [i,[x0,x1,z0,z1]] of POOLS.entries()){
 B(x0,x1,9.35,9.46,z0,z1,BASIN,ST)
 for(const [a,b,c,d] of [[x0,x1,z0,z0+.03],[x0,x1,z1-.03,z1],[x0,x0+.03,z0+.03,z1-.03],[x1-.03,x1,z0+.03,z1-.03]])B(a,b,9.46,Y0,c,d,TILE,LQ)
 if(i===2)continue // the open-air bath is ringed with rocks
 const t=.34,h=i?.24:.3
 for(const [a,b,c,d] of [[x0-t,x1+t,z0-t,z0],[x0-t,x1+t,z1,z1+t],[x0-t,x0,z0,z1],[x1,x1+t,z0,z1]]){
  B(a,b,Y0,Y0+h,c,d,STONE,ST,true)
  const along=b-a>d-c,L=along?b-a:d-c,n=Math.ceil(L/1.1)
  for(let k=0;k<n;k++){
   if(R()<.14)continue // cap boards lost
   const u=k*L/n+.01,v=(k+1)*L/n-.01
   B(along?a+u:a-.02,along?a+v:b+.02,Y0+h,Y0+h+.06,along?c-.02:c+u,along?d+.02:c+v,R()<.5?HINOKI:WOOD,WD)
  }
 }
 shadow.flat((x0+x1)/2,Y0+.006,(z0+z1)/2,(x1-x0)+2,(z1-z0)+2)
}
// Submerged seat step along one side of each large bath.
B(-110.27,-103.93,9.46,9.7,45.65,46.17,TILE,ST);B(-118.17,-114.43,9.46,9.7,41.23,41.75,TILE,ST)

// ---- Water: stagnant, dark, with scum and fallen leaves. Level 2 cm above the floor in the large baths (tidal damp, estimate).
const ripple=texture(256,256,(c,w)=>{for(let i=0;i<w;i+=2)for(let j=0;j<w;j+=2){const x=i*pi/128,z=j*pi/128;c.fillStyle=`rgb(${128+20*sin(5*x+3*sin(2*z))|0},${128+20*sin(7*z+2*cos(3*x))|0},250)`;c.fillRect(i,j,2,2)}})
ripple.colorSpace=T.NoColorSpace;ripple.wrapS=ripple.wrapT=T.RepeatWrapping;ripple.repeat.set(2,2)
const waterM=new T.MeshStandardMaterial({color:0x0f1d1a,roughness:.1,metalness:0,transparent:true,opacity:.86,depthWrite:false,envMap:MATS.env,envMapIntensity:.55,normalMap:ripple,normalScale:new T.Vector2(.25,.25)})
const scumMap=texture(512,512,c=>{
 for(let i=0;i<60;i++){const x=hsh(i)*512,y=hsh(i+99)*512,edge=Math.min(x,512-x,y,512-y)<90;if(!edge&&i%5)continue
  for(let k=0;k<90;k++){const a=hsh(i*91+k)*6.283,d=hsh(i*37+k)*46;c.fillStyle=`rgba(${70+hsh(k)*30|0},${84+hsh(k+i)*30|0},48,.5)`;c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.7,2+hsh(k*3+i)*6,0,6.283);c.fill()}}
})
const scumM=new T.MeshLambertMaterial({map:scumMap,color:0x8c9480,transparent:true,opacity:.8,depthWrite:false})
const plane=(x,y,z,w,h,m,rx=0,ry=0)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.rotation.set(rx,ry,0,'YXZ');q.position.set(x,y,z);q.userData.bath=true;scene.add(q);cullBy(q);return q}
for(const [i,[x0,x1,z0,z1]] of POOLS.entries()){
 const y=i===1?10.08:10.02
 plane((x0+x1)/2,y,(z0+z1)/2,x1-x0-.05,z1-z0-.05,waterM,-pi/2).renderOrder=1
 plane((x0+x1)/2,y+.008,(z0+z1)/2,x1-x0-.05,z1-z0-.05,scumM,-pi/2).renderOrder=2
 for(let k=0;k<(x1-x0)*7;k++)tilt(R(x0+.2,x1-.2),y+.014,R(z0+.2,z1-.2),R(.07,.16),.006,R(.04,.09),[0x4a4a28,0x5c4a26,0x33401f][k%3],LQ,0,R(0,6.3),0)
}
// 湯口: a stacked stone spout with a brass pipe, at the north edge of the main bath; its stain runs into the water.
B(-108,-106.6,Y0,10.62,39.5,40.06,STONE_D,ST,true);B(-107.7,-106.9,10.62,11.02,39.55,39.98,STONE,ST)
rod([-107.3,10.88,39.9],[-107.3,10.82,40.5],.09,BRASS,BR)

// ---- Walls. Every wall: a plaster core, a stone dado, wooden slats above it, a brass or timber rail and posts.
const dress=(axis,face,dir,a,b,top=WY)=>{ // face: the coordinate of the wall face; dir: which way it looks
 const at=(u0,u1,y0,y1,t,c,m)=>axis==='x'?B(Math.min(face,face+dir*t),Math.max(face,face+dir*t),y0,y1,u0,u1,c,m):B(u0,u1,y0,y1,Math.min(face,face+dir*t),Math.max(face,face+dir*t),c,m)
 const n=Math.max(1,Math.round((b-a)/.8)),w=(b-a)/n
 for(let k=0;k<n;k++){if(R()<.08)continue;at(a+k*w+.008,a+(k+1)*w-.008,Y0,Y0+1.05-(R()<.1?R(.1,.4):0),.035,R()<.5?STONE_D:TILE,ST)}
 at(a,b,11.05,11.11,.07,WOOD_D,WD)
 for(let u=a+.11;u<b-.07;u+=.2){const r=R();if(r<.07)continue;at(u,u+.09,r<.14?R(11.6,12.4):11.11,Math.min(top,12.85),.03,r<.5?WOOD_D:WOOD,WD)}
 if(top>12.9){at(a,b,12.85,12.95,.08,WOOD_D,WD);at(a,b,12.89,12.91,.09,BRASS,BR)}
 const np=Math.max(1,Math.round((b-a)/2.8))
 for(let k=0;k<=np;k++){const u=a+(b-a-.16)*k/np;at(u,u+.16,Y0,top,.12,WOOD_D,WD)}
}
const wall=(x0,x1,z0,z1,top=WY,c=PLASTER_D)=>B(x0,x1,Y0,top,z0,z1,c,LQ,true)
// North wall: full height indoors; in the open-air part a 2.3 m screen of split bamboo.
wall(-112.25,-92,35.25,35.75);dress('z',35.75,1,-111.75,-101);dress('z',35.75,1,-100.5,-92.5)
wall(-120.25,-112.25,35.25,35.6,12.3,0x2c261d)
for(let x=-120.1;x<-112.3;x+=.13){const h=R()<.08?R(.5,1.6):R(2.15,2.4);P(1,x,Y0+h/2,35.66,.1,h,.1,R()<.5?0x6b5f3c:0x574a30,WD)}
for(const y of [10.5,11.8])B(-120.2,-112.3,y,y+.07,35.71,35.76,WOOD_D,WD)
// P1, changing room | bath hall: doorway Z 43..45.6.
wall(-101,-100.5,35.75,43);wall(-101,-100.5,45.6,49.25)
B(-101,-100.5,12.45,WY,43,45.6,PLASTER_D,LQ);for(const x of [-101.06,-100.44])B(x-.06,x+.06,12.35,12.55,42.9,45.7,WOOD_D,WD)
for(const z of [42.92,45.68])B(-101.1,-100.4,Y0,12.35,z-.08,z+.08,WOOD_D,WD)
dress('x',-101,-1,45.8,49.25);dress('x',-100.5,1,35.75,42.8)
// Its sliding door, left half open (frame and pane).
for(const z of [44.35,45.55])B(-100.47,-100.41,Y0,12.3,z-.03,z+.03,IRON,IR)
for(const y of [10.02,11.05,12.26])B(-100.47,-100.41,y,y+.06,44.38,45.52,IRON,IR)
B(-100.45,-100.43,10.08,12.26,44.38,45.52,0xffffff,glass);block(-100.5,-100.4,Y0,12.3,44.3,45.6)
// Lobby | changing room: doorway X -96.6..-94.6.
wall(-100.5,-96.6,40.75,41);wall(-94.6,-92.5,40.75,41)
B(-96.6,-94.6,12.35,WY,40.75,41,PLASTER_D,LQ);B(-96.7,-94.5,12.25,12.4,40.7,41.05,WOOD_D,WD)
for(const x of [-96.65,-94.55])B(x-.08,x+.08,Y0,12.25,40.7,41.05,WOOD_D,WD)
dress('z',40.75,-1,-100.5,-96.7);dress('z',40.75,-1,-94.5,-92.5);dress('z',41,1,-100.5,-96.7)
// South wall of the changing room.
wall(-101,-92,49.25,49.75);dress('z',49.25,-1,-100.5,-99.4)

// ---- Big windows: stone sill, iron frame, mostly broken glass. axis 'x': the wall runs along Z at x=at; 'z': along X at z=at.
const windows=(axis,at,a,b,gone)=>{
 const bx=(u0,u1,y0,y1,t,c,m,s)=>axis==='x'?B(at-t/2,at+t/2,y0,y1,u0,u1,c,m,s):B(u0,u1,y0,y1,at-t/2,at+t/2,c,m,s)
 const n=Math.round((b-a)/2),w=(b-a)/n
 bx(a,b,Y0,10.45,.45,STONE_D,ST,true);bx(a,b,10.45,10.52,.56,WOOD_D,WD)
 bx(a,b,13.05,WY,.45,PLASTER_D,LQ);bx(a,b,12.93,13.05,.52,WOOD_D,WD)
 for(let k=0;k<=n;k++){const u=a+k*w;bx(Math.max(a,u-.07),Math.min(b,u+.07),10.52,12.93,.2,IRON,IR)}
 for(let k=0;k<n;k++){
  const u0=a+k*w+.07,u1=a+(k+1)*w-.07
  bx(u0,u1,12.25,12.3,.08,IRON,IR)
  if(!gone.includes(k)){bx(u0,u1,10.52,12.25,.02,0xffffff,glass);bx(u0,u1,12.3,12.93,.02,0xffffff,glass);bx(u0,u1,11.35,11.39,.07,IRON,IR)}
  else for(let j=0;j<5;j++){const s=R(.15,.6),x=R(u0+.1,u1-.1),y=10.52,q=axis==='x'?[at,x,pi/2]:[x,at,0] // shards standing in the sill
   tilt(q[0],y+s*.3,q[1],s*.45,s,.012,0x6f8c88,mirrorM,0,q[2],R(-.45,.45))}
  if(axis==='x')block(at-.05,at+.05,10.45,12.9,u0,u1);else block(u0,u1,10.45,12.9,at-.05,at+.05)
 }
}
// Bath hall | open air: a doorway at Z 36.9..39.1 and a wall of windows.
wall(-112.25,-111.75,35.75,36.9);B(-112.25,-111.75,12.4,WY,36.9,39.1,PLASTER_D,LQ)
for(const z of [36.9,39.1])B(-112.3,-111.7,Y0,12.4,z-.09,z+.09,WOOD_D,WD)
B(-112.3,-111.7,12.3,12.45,36.9,39.1,WOOD_D,WD)
windows('x',-112,39.2,49.25,[1,3])
// South side of the bath hall: windows to the sea.
wall(-112.25,-111.75,49.25,49.75);windows('z',49.5,-111.75,-101,[0,3,4])

// ---- Roof: timber ceiling and beams, broken open above the main bath (the hole X -109.2..-104.6, Z 41..45.4).
const HOLE=[-109.2,-104.6,41,45.4]
B(-101,-91.75,WY,CEIL,35.25,49.75,0x4d473c,LQ)
for(const [a,b,c,d] of [[-112.25,-101,35.25,HOLE[2]],[-112.25,-101,HOLE[3],49.75],[-112.25,HOLE[0],HOLE[2],HOLE[3]],[HOLE[1],-101,HOLE[2],HOLE[3]]])B(a,b,WY,CEIL,c,d,0x4d473c,LQ)
// Ragged edge: splintered boards and bent rods round the hole.
for(let k=0;k<46;k++){
 const s=k%4,u=R(),x=s<2?HOLE[0]+u*(HOLE[1]-HOLE[0]):s===2?HOLE[0]:HOLE[1],z=s===0?HOLE[2]:s===1?HOLE[3]:HOLE[2]+u*(HOLE[3]-HOLE[2])
 const ix=s===2?1:s===3?-1:0,iz=s===0?1:s===1?-1:0,L=R(.25,.95)
 tilt(x+ix*L*.4,13.6-L*.16,z+iz*L*.4,ix?L:R(.1,.3),.05,iz?L:R(.1,.3),R()<.5?WOOD_D:0x4d473c,WD,iz*R(.15,.6),0,-ix*R(.15,.6))
 if(k%5===0)rod([x,13.7,z],[x+ix*R(.3,.8)+R(-.2,.2),R(12.9,13.5),z+iz*R(.3,.8)+R(-.2,.2)],.02,0x55402c,IR)
}
for(let x=-111;x<-92.6;x+=2.1){
 if(x>HOLE[0]&&x<HOLE[1]){B(x-.11,x+.11,13.27,WY,35.75,41.2,WOOD_D,WD);B(x-.11,x+.11,13.27,WY,45.2,49.25,WOOD_D,WD)}
 else B(x-.11,x+.11,13.27,WY,35.75,x<-101?49.25:49.25,WOOD_D,WD)
}
// What fell: beams leaning from the bath rim to the floor, roof slabs and rubble (all resting).
const debris=(x,z,n,r)=>{for(let k=0;k<n;k++){const s=R(.06,.28),h=s*R(.3,.6);tilt(x+R(-r,r),Y0+h*.4,z+R(-r,r),s,h,s*R(.6,1.4),k%3?STONE_D:0x4d473c,k%3?ST:LQ,R(-.25,.25),R(0,6.3),R(-.25,.25))}}
rod([-103.3,Y0+.12,44.9],[-106.9,10.14,43.4],.24,WOOD_D,WD);block(-103.9,-103.2,Y0,10.35,44.5,45.2)
tilt(-106.6,9.83,43.1,2.1,.22,1.5,0x4d473c,LQ,.16,.5,.2);tilt(-108.1,9.72,44.2,1.2,.18,.9,STONE_D,ST,-.12,1.2,.1)
tilt(-102.9,Y0+.09,42.3,1.4,.14,.9,0x4d473c,LQ,.03,.7,.04);debris(-102.8,42.2,26,.9);debris(-103.4,45.4,14,.6)
for(const [x,z] of [[-99,45],[-93.8,38],[-111,47.8],[-116,48]])debris(x,z,10,.7)

// ---- Wash places along the north wall: ledge, mirror, brass tap and shower, wooden stool and bucket.
B(-111.3,-101.6,Y0,10.42,35.75,36.17,STONE_D,ST,true);B(-111.35,-101.55,10.42,10.48,35.75,36.24,HINOKI,WD)
const stool=(x,z,y=Y0)=>{B(x-.17,x+.17,y+.25,y+.3,z-.13,z+.13,HINOKI,WD);for(const s of [-.12,.12])B(x+s-.025,x+s+.025,y,y+.25,z-.11,z+.11,WOOD,WD)}
const bucket=(x,z,y,d=.26)=>{cyl(x,y,z,d,.14,HINOKI,WD);cyl(x,y+.14,z,d*.82,.004,0x14201e,LQ);for(const h of [.025,.105])cyl(x,y+h,z,d+.012,.018,BRASS,BR)}
for(let k=0;k<9;k++){
 const x=-110.85+k*1.08
 B(x-.34,x+.34,10.82,11.82,35.79,35.84,WOOD_D,WD)
 if(k!==3&&k!==7)B(x-.28,x+.28,10.88,11.76,35.84,35.852,0xffffff,mirrorM)
 else tilt(x-.1,11.03,35.855,.22,.4,.012,0xffffff,mirrorM,0,0,.3)
 rod([x-.14,10.66,35.76],[x-.14,10.66,36.02],.045,BRASS,BR);cyl(x-.14,10.66,36,.03,.08,BRASS,BR)
 rod([x+.4,10.6,35.89],[x+.4,11.9,35.89],.024,BRASS,BR)
 if(k%4!==2){rod([x+.4,11.9,35.89],[x+.3,11.86,36.04],.06,BRASS,BR)}else rod([x+.4,11.9,35.89],[x+.34,10.5,36.06],.016,IRON,IR)
 if(k<8){B(x+.52,x+.56,10.48,11.08,35.75,36.17,STONE_D,ST)} // splash screen between places
 if(k===5)tilt(x+.1,Y0+.14,37.1,.34,.05,.26,HINOKI,WD,.2,.6,pi/2)
 else stool(x+R(-.08,.08),R(36.5,36.85))
 if(k%3!==1)bucket(x+.24,36.02,10.48);else bucket(x+R(-.2,.3),R(37,37.5),Y0)
}
shadow.flat(-106.4,Y0+.006,36.1,10.4,1.3)
// A stack of buckets by the door.
for(const [dx,dy] of [[0,0],[.28,0],[.14,.14]])bucket(-102+dx,48-3.6,Y0+dy)
// Cold bath ladle and a drain grating in front of the baths.
for(const x0 of [-109.5,-106])for(let k=0;k<12;k++)B(x0+k*.09,x0+k*.09+.04,Y0,Y0+.014,46.75,47.05,IRON,IR)

// ---- Painted wall over the windowless end of P1: a faded sea and mountain (original artwork), peeling.
const mural=texture(1024,320,(c,W,H)=>{
 let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#4f6a70');g.addColorStop(.6,'#a09c84');g.addColorStop(.62,'#2f4a4e');g.addColorStop(1,'#1e3336');c.fillStyle=g;c.fillRect(0,0,W,H)
 const peak=(x,w,h,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x-w,H*.62);c.quadraticCurveTo(x-w*.3,H*.62-h*.5,x-w*.08,H*.62-h);c.lineTo(x+w*.1,H*.62-h*.96);c.quadraticCurveTo(x+w*.35,H*.62-h*.5,x+w,H*.62);c.fill()}
 peak(330,300,150,'#3d5560');peak(330,70,150,'#3d5560');peak(760,190,66,'#35483f');peak(900,150,44,'#2b3c34')
 c.fillStyle='#c9c3ac';c.beginPath();c.moveTo(305,H*.62-148);c.lineTo(360,H*.62-142);c.lineTo(395,H*.62-100);c.lineTo(360,H*.62-112);c.lineTo(335,H*.62-92);c.lineTo(310,H*.62-112);c.lineTo(268,H*.62-98);c.fill()
 for(let i=0;i<70;i++){c.fillStyle='rgba(214,208,186,.28)';c.fillRect(hsh(i)*W,H*.66+hsh(i+7)*H*.32,20+hsh(i+3)*60,2)}
 for(let i=0;i<26;i++){c.fillStyle='rgba(196,190,170,.3)';c.beginPath();c.ellipse(hsh(i+40)*W,30+hsh(i+41)*70,30+hsh(i+42)*60,7+hsh(i+43)*9,0,0,6.283);c.fill()}
 for(let i=0;i<120;i++){c.strokeStyle='rgba(38,30,18,.3)';c.lineWidth=1+hsh(i)*3;let x=hsh(i+5)*W,y=hsh(i+6)*H*.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+hsh(i+8)*6-3,y+20+hsh(i+9)*140);c.stroke()}
 for(let i=0;i<34;i++){const x=hsh(i+200)*W,y=hsh(i+300)*H;c.fillStyle=i%3?'#6d675a':'#4a463c';c.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283,d=(8+hsh(i*9+k)*30)*(i<6?2:1);c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d*.7)}c.fill()}
})
plane(-101.13,11.95,39.4,6.6,1.9,new T.MeshStandardMaterial({map:mural,roughness:.7,emissive:0x2a2a2a,emissiveMap:mural}),0,-pi/2)
for(const y of [10.95,12.92])B(-101.18,-101,y,y+.08,36,42.8,WOOD_D,WD)

// ---- Changing room: wooden lockers on the east wall (two tiers), slatted benches, a washbasin counter, baskets.
for(let k=0;k<19;k++){
 const z=41.15+k*.42
 B(-92.98,-92.5,Y0,10.08,z,z+.42,IRON,IR)
 for(const [y0,tier] of [[10.08,0],[11,1]]){
  B(-92.95,-92.5,y0+.88,y0+.92,z,z+.42,WOOD_D,WD);B(-92.95,-92.5,y0,y0+.88,z,z+.025,WOOD_D,WD)
  const r=hsh(k*2+tier+501)
  if(r<.13){B(-92.54,-92.5,y0,y0+.88,z+.025,z+.42,0x15120d,LQ);tilt(-93.14,y0+.44,z+.05,.4,.86,.028,WOOD,WD,0,-.25-r*2,0)} // open: dark inside, door swung out
  else{B(-92.98,-92.93,y0+.015,y0+.865,z+.04,z+.405,r<.5?WOOD:HINOKI,WD);B(-93.0,-92.98,y0+.42,y0+.54,z+.32,z+.355,BRASS,BR);B(-92.99,-92.98,y0+.66,y0+.74,z+.17,z+.28,BRASS,BR)}
 }
}
B(-92.98,-92.5,11.92,12,41.15,49.13,WOOD_D,WD);block(-93,-92.5,Y0,12,41.15,49.15);shadow.flat(-92.9,Y0+.006,45.2,1,8.4)
const bench=(x0,x1,z0,z1)=>{
 for(let k=0;k<4;k++){const u=x0+(x1-x0)*k/4;B(u+.012,u+(x1-x0)/4-.012,10.4,10.45,z0,z1,k%2?HINOKI:WOOD,WD)}
 for(const z of [z0+.15,(z0+z1)/2,z1-.25])for(const x of [x0+.04,x1-.11])B(x,x+.07,Y0,10.4,z,z+.1,IRON,IR)
 block(x0,x1,Y0,10.45,z0,z1);shadow.flat((x0+x1)/2,Y0+.006,(z0+z1)/2,x1-x0+.6,z1-z0+.6)
}
bench(-95.6,-95,42.2,46.8);bench(-98.4,-97.8,42.2,46.8)
// Washbasins on the south wall.
B(-99,-93.6,10.72,10.82,48.65,49.25,STONE,ST);for(let x=-98.95;x<-93.6;x+=1.33)B(x,x+.1,Y0,10.72,48.7,49.25,WOOD_D,WD);block(-99,-93.6,Y0,10.82,48.65,49.25)
for(let k=0;k<4;k++){const x=-98.3+k*1.33
 cyl(x,10.82,48.93,.36,.11,0x8b8a7c,LQ);cyl(x,10.93,48.93,.28,.004,0x1b2422,LQ);rod([x,10.98,49.25],[x,10.98,49.06],.03,BRASS,BR)
 B(x-.42,x+.42,11.2,12.2,49.19,49.25,WOOD_D,WD);if(k!==2)B(x-.36,x+.36,11.26,12.14,49.17,49.19,0xffffff,mirrorM)
 lamp(x,12.3,49.17,.3,.07,.08);wash.quad([x-.6,10.9,49.14],[x+.6,10.9,49.14],[x+.6,12.3,49.14],[x-.6,12.3,49.14]);stool(x,48.3)
}
for(const [x,z] of [[-96.9,43],[-96.8,45.9],[-99.8,48]]){cyl(x,Y0,z,.46,.3,0x6b5a36,WD);for(const h of [.08,.27])cyl(x,Y0+h,z,.48,.03,WOOD_D,WD);cyl(x,10.3,z,.4,.004,0x1a150e,LQ)}
tilt(-97.2,Y0+.03,47.3,.4,.028,.86,WOOD,WD,0,.8,0) // a locker door on the floor
tilt(-98.1,10.462,44.3,.34,.022,.55,0x8a8674,CL,0,.3,0) // a towel left on a bench
debris(-99.9,42,9,.45)

// ---- Lobby: reception counter with a slatted front, shoe lockers, a long seat, floor runner.
B(-98.6,-97.9,Y0,11,37.1,39.3,WOOD_D,WD,true);B(-98.66,-97.82,11,11.08,37.04,39.36,HINOKI,WD)
for(let z=37.18;z<39.25;z+=.19)B(-97.9,-97.86,10.08,10.92,z,z+.08,WOOD,WD)
B(-97.86,-97.84,10.92,10.96,37.12,39.28,BRASS,BR);cyl(-98.2,11.08,37.6,.2,.05,BRASS,BR);cyl(-98.2,11.13,37.6,.05,.05,BRASS,BR)
B(-98.45,-98.1,11.08,11.11,38.3,38.8,0x3a2a22,CL);shadow.flat(-98.2,Y0+.006,38.2,1.5,3)
for(const [a,b] of [[-100.4,-97.6],[-95.6,-92.7]]){
 B(a,b,Y0,11.45,35.87,36.12,WOOD_D,WD);block(a,b,Y0,11.45,35.75,36.15)
 for(let x=a+.04,i=0;x<b-.3;x+=.34,i++)for(let j=0;j<4;j++){const r=hsh(i*7+j+a);if(r<.14){B(x,x+.3,10.08+j*.34,10.38+j*.34,36.12,36.13,0x15120d,LQ);continue}
  B(x,x+.3,10.08+j*.34,10.38+j*.34,36.12,36.15,r<.55?WOOD:HINOKI,WD);B(x+.12,x+.18,10.29+j*.34,10.33+j*.34,36.15,36.17,BRASS,BR)}
 B(a-.04,b+.04,11.45,11.51,35.75,36.2,HINOKI,WD)
}
bench(-95,-93.2,40.05,40.55)
for(let z=37.3;z<39.8;z+=2.4)B(-97.4,-92.6,Y0,Y0+.012,37.3,39.7,0x4a2c26,CL)

// ---- Entrance front (east): posts, lattice, deep eave, sign board, noren on a rod, paper lanterns, planter boxes. Doorway Z 37..40.
wall(-92.5,-92.1,35.75,37,WY,0x3a342b);wall(-92.5,-92.1,40,49.25,WY,0x3a342b);B(-92.5,-92.1,12.45,WY,37,40,0x3a342b,LQ)
for(let z=35.35;z<49.7;z+=.17){if(z>36.85&&z<40.1)continue;const r=R();B(-92.1,-92.05,r<.07?R(10.9,11.6):10.62,12.45,z,z+.07,r<.5?WOOD_D:WOOD,WD)}
for(const [a,b] of [[35.25,36.95],[40.05,49.75]]){B(-92.1,-91.94,Y0,10.55,a,b,STONE_D,ST);B(-92.1,-91.92,10.55,10.63,a,b,WOOD_D,WD);B(-92.1,-91.96,11.5,11.56,a,b,WOOD_D,WD)}
for(const z of [35.35,36.95,40.05,42.6,45.2,47.4,49.62])B(-92.12,-91.9,Y0,13.3,z-.1,z+.1,WOOD_D,WD)
B(-92.1,-91.82,12.45,12.66,35.25,49.75,WOOD_D,WD)
B(-92.12,-91.76,13.55,CEIL+.16,35.25,49.75,0x26221c,IR) // eave fascia
for(let z=35.4;z<49.7;z+=.42)B(-92.1,-91.78,13.38,13.55,z,z+.1,WOOD_D,WD)
for(const z of [37,40])B(-92.52,-92,Y0,12.45,z-.12,z+.12,WOOD_D,WD)
B(-91.9,-91.82,12.7,13.36,37.1,39.9,0x2a1d13,WD);for(const y of [12.68,13.34])B(-91.91,-91.8,y,y+.04,37.06,39.94,BRASS,BR)
const sg=texture(1024,256,(c,W,H)=>{
 c.fillStyle='#2a1d13';c.fillRect(0,0,W,H);for(let i=0;i<200;i++){c.strokeStyle=i%2?'rgba(0,0,0,.25)':'rgba(150,110,70,.14)';c.lineWidth=1+hsh(i)*3;const y=hsh(i+4)*H;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(W*.3,y+hsh(i+1)*14-7,W*.7,y+hsh(i+2)*14-7,W,y);c.stroke()}
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#c6b48a';c.font='bold 156px serif';c.fillText('風の湯',W*.57,H*.5)
 c.font='38px serif';c.fillText('SOLA SPA',W*.14,H*.5)
 for(let i=0;i<500;i++){c.fillStyle='rgba(42,29,19,.8)';c.fillRect(hsh(i+600)*W,hsh(i+900)*H,2+hsh(i)*9,1+hsh(i+2)*4)}
})
plane(-91.81,13.03,38.5,2.7,.62,new T.MeshStandardMaterial({map:sg,roughness:.6,emissive:0x3a3a3a,emissiveMap:sg}),0,pi/2)
// Noren: three indigo panels with 湯 split across them, faded and frayed; the last one is torn short.
const norenTex=(part,n,len,word)=>{const t=texture(256,384,(c,W,H)=>{
 c.clearRect(0,0,W,H);c.fillStyle='#24344a';c.beginPath();c.moveTo(0,0);c.lineTo(W,0)
 for(let x=W;x>=0;x-=16)c.lineTo(x,H*len-hsh(x+part*31)*H*.09);c.fill()
 c.globalCompositeOperation='source-atop'
 for(let i=0;i<60;i++){c.fillStyle=i%2?'rgba(120,130,130,.12)':'rgba(8,10,18,.2)';c.beginPath();c.ellipse(hsh(i+part*70)*W,hsh(i+1+part*70)*H,6+hsh(i+2)*30,20+hsh(i+3)*70,0,0,6.283);c.fill()}
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#c9bf9f';c.font=`bold ${W*(n>2?1.1:.72)}px serif`;c.fillText(word,W*(n/2-part),H*.46)
});return t}
const noren=(x,z0,z1,top,h,n,word,ry,lens)=>{const w=(z1-z0)/n
 for(let k=0;k<n;k++){const g=new T.PlaneGeometry(w-.04,h,6,6),p=g.attributes.position
  for(let i=0;i<p.count;i++){const u=p.getX(i)/w,v=.5-p.getY(i)/h;p.setZ(i,sin(u*9+k)*.04*v+v*v*.07*(hsh(k+5)-.3))}
  g.computeVertexNormals()
  const t=norenTex(k,n,lens[k],word),q=new T.Mesh(g,new T.MeshStandardMaterial({map:t,alphaTest:.5,side:T.DoubleSide,roughness:.95,emissive:0x333333,emissiveMap:t}))
  q.rotation.y=ry;q.position.set(x,top-h/2,ry>0?z1-w*(k+.5):z0+w*(k+.5));q.userData.bath=true;scene.add(q);cullBy(q)}
}
rod([-91.84,12.4,36.95],[-91.84,12.4,40.05],.04,WOOD,WD);for(const z of [37.02,39.98])B(-92.02,-91.82,12.4,12.46,z-.02,z+.02,IRON,IR)
noren(-91.85,37.08,39.92,12.4,1.05,4,'湯',pi/2,[1,1,.94,.62])
rod([-94.5,12.22,41.1],[-96.7,12.22,41.1],.03,WOOD,WD)
{const t=norenTex(0,1,.97,'ゆ');for(const x of [-96.1,-95.1]){const q=plane(x,11.77,41.1,.9,.9,new T.MeshStandardMaterial({map:t,alphaTest:.5,side:T.DoubleSide,roughness:.95,emissive:0x2a2a2a,emissiveMap:t}),0,pi)}}
const lantern=(x,y,z,lit,top)=>{rod([x,y+.62,z],[x,top,z],.012,IRON,IR);cyl(x,y,z,.3,.05,0x1d1a15,IR);cyl(x,y+.05,z,.36,.5,lit?0xa8824e:0x6f6450,lit?MATS.lamp:LQ);cyl(x,y+.55,z,.3,.07,0x1d1a15,IR);for(let k=1;k<5;k++)cyl(x,y+.05+k*.1,z,.368,.008,0x3a2f22,IR)}
lantern(-91.94,11.35,36.45,true,12.45);lantern(-91.94,11.35,40.55,false,12.45)
for(const [a,b] of [[41,44],[46,48.8]]){block(-92,-91.76,Y0,10.34,a,b);B(-92.0,-91.76,Y0,10.34,a,b,WOOD_D,WD);B(-91.98,-91.78,10.34,10.36,a+.03,b-.03,0x241c12,LQ)}

// The porch between the front and the backs of the Sky Town shops (X -92..-89), walked in from the Sky Deck: a plank walk on its own slab.
B(-92,-89,9.4,9.975,34.65,49.75,0x26221c,ST)
for(let z=34.65;z<49.7;z+=.22)B(-92,-89,9.975,Y0,z,Math.min(49.75,z+.205),[WOOD_D,0x3b3128,0x453628][Math.floor(R(0,3))],WD)
for(const z of [37,42,47.5])B(-89.75,-89.05,-4,9.4,z-.35,z+.35,0x55594f,ST)
// ---- Roof: stone coping, two dead skylights and plant units, so it is not a blank lid from above.
for(const [a,b,c,d] of [[-112.25,-92.12,35.25,35.6],[-112.25,-92.12,49.4,49.75],[-112.25,-111.9,35.6,49.4]])B(a,b,CEIL,CEIL+.22,c,d,STONE_D,ST)
for(const [x,z] of [[-97.5,38],[-97.5,44.5]]){B(x-1.3,x+1.3,CEIL,CEIL+.25,z-.9,z+.9,IRON,IR);for(let k=-1;k<=1;k++)B(x+k*.82-.36,x+k*.82+.36,CEIL+.25,CEIL+.27,z-.78,z+.78,k?0x14201e:0x26332f,mirrorM)}
for(const [x,z] of [[-103.5,37.2],[-102,47.6],[-94,47.5]]){B(x-.8,x+.8,CEIL,CEIL+.7,z-.55,z+.55,0x56584f,IR);cyl(x,CEIL+.7,z,.7,.12,IRON,IR)}
// ---- Open air: plank deck (some boards gone), rock bath, low glass guard toward the airfield, a roofed rest seat.
for(let x=-120;x<-112.35;x+=.2){
 for(let z=35.8;z<49.3;){
  const L=R(1.4,3.2),z1=Math.min(49.3,z+L),p=POOLS[2]
  let a=z;const over=x+.18>p[0]-.1&&x<p[1]+.1
  for(const [u,v] of over?[[a,Math.min(z1,p[2]-.1)],[Math.max(a,p[3]+.1),z1]]:[[a,z1]])if(v-u>.15&&R()>.06)B(x,x+.182,Y0,Y0+.022,u,v-.012,[WOOD_D,0x5c4532,0x6a4e38,0x46342a][Math.floor(R(0,4))],WD)
  z=z1
 }
}
// Boulders: a faceted lump of unit size, turned and scaled per instance.
const rockGeo=new T.IcosahedronGeometry(.62,2)
{const p=rockGeo.attributes.position;for(let i=0;i<p.count;i++){const k=1+.34*(hsh(Math.round(p.getX(i)*71+p.getY(i)*131+p.getZ(i)*211))-.55);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.95,p.getZ(i)*k)}rockGeo.computeVertexNormals()
 rockGeo.setAttribute('uv',new T.Float32BufferAttribute(new Array(p.count*2).fill(0),2))}
const ROCK=shapes.push(rockGeo)-1
const rock=(x,z,w,h,d,solid=true,y=Y0)=>{piece(ROCK,x,y+h*.34,z,w,h,d,[0x33322c,0x2b2f28,0x3b382f,0x25281f][Math.floor(R(0,4))],ST,Q(R(-.2,.2),R(0,6.3),R(-.2,.2)));if(solid)block(x-w*.45,x+w*.45,y,y+h*.75,z-d*.45,z+d*.45)}
{const [x0,x1,z0,z1]=POOLS[2]
 for(let x=x0;x<=x1;x+=.55){rock(x,z0-.22,R(.6,.95),R(.35,.65),R(.5,.75));rock(x,z1+.22,R(.6,.95),R(.35,.65),R(.5,.75))}
 for(let z=z0+.3;z<z1;z+=.55){rock(x0-.22,z,R(.5,.75),R(.35,.7),R(.6,.95));rock(x1+.22,z,R(.5,.75),R(.3,.5),R(.6,.95))}
 rock(x0-.2,z0-.2,1.6,1.5,1.4);rock(x0+.7,z0-.45,1.1,.9,.9);rock(x0-.4,z0+.9,.9,1.0,1.0);rock(x1+.3,z1+.3,1.2,.9,1.1)
 rod([x0+.2,10.95,z0+.2],[x0+.65,10.75,z0+.65],.09,0x6b5f3c,WD) // bamboo spout
 shadow.flat((x0+x1)/2,Y0+.03,(z0+z1)/2,x1-x0+2.4,z1-z0+2.4)
}
// Guard: stone curb, iron posts, rail, glass panes (several gone).
const guard=(axis,at,a,b)=>{
 const bx=(u0,u1,y0,y1,t,c,m)=>axis==='x'?B(at-t/2,at+t/2,y0,y1,u0,u1,c,m):B(u0,u1,y0,y1,at-t/2,at+t/2,c,m)
 bx(a,b,Y0,10.2,.3,STONE_D,ST)
 const n=Math.round((b-a)/1.5),w=(b-a)/n
 for(let k=0;k<=n;k++){const u=a+k*w;bx(Math.max(a,u-.04),Math.min(b,u+.04),10.2,11.12,.08,IRON,IR)}
 for(let k=0;k<n;k++){if(k%4!==2){bx(a+k*w+.04,a+(k+1)*w-.04,11.08,11.14,.1,WOOD,WD);bx(a+k*w+.08,a+(k+1)*w-.08,10.28,11,.02,0xffffff,glass)}}
 if(axis==='x')block(at-.15,at+.15,Y0,11.1,a,b);else block(a,b,Y0,11.1,at-.15,at+.15)
}
guard('x',-120.05,35.6,49.7);guard('z',49.55,-119.9,-112.25);guard('z',49.6,-91.75,-89)
// Rest seat under a small timber roof, south-east corner.
for(const x of [-114.6,-112.45])for(const z of [47.4,49.2])B(x-.07,x+.07,Y0,12.6,z-.07,z+.07,WOOD_D,WD,true)
for(const z of [47.4,49.2])B(-114.8,-112.25,12.6,12.74,z-.09,z+.09,WOOD_D,WD)
for(let x=-114.8;x<-112.35;x+=.22){if(R()<.3)continue;B(x,x+.15,12.74,12.79,47.1,49.45,R()<.5?WOOD_D:0x5c4532,WD)}
bench(-114.2,-112.9,48.4,48.95)
tilt(-116.6,10.26,38.4,.7,.06,1.7,HINOKI,WD,0,.5,0);for(const s of [-.6,.6])tilt(-116.6+s*sin(.5),10.13,38.4+s*cos(.5),.6,.22,.08,WOOD_D,WD,0,.5,0) // a lounger
block(-117.3,-115.9,Y0,10.3,37.5,39.3)
for(const [x,z] of [[-113,44.5],[-113.1,45]])bucket(x,z,Y0+.022)
// Stone lantern.
B(-119,-118.4,Y0,10.2,37.3,37.9,STONE_D,ST,true);cyl(-118.7,10.2,37.6,.22,.6,STONE_D,ST);B(-118.95,-118.45,10.8,10.9,37.35,37.85,STONE,ST);B(-118.87,-118.53,10.9,11.15,37.43,37.77,0x2a2a24,ST);B(-119.05,-118.35,11.15,11.27,37.25,37.95,STONE_D,ST);cyl(-118.7,11.27,37.6,.16,.14,STONE,ST)

// ---- Dim light: a few lamps still burn; blue-green daylight falls through the hole.
for(const [x,y,z] of [[-96,13.4,38],[-95.5,13.4,45],[-101.3,12.3,39],[-101.3,12.3,47.8]]){
 if(y>13){rod([x,13.55,z],[x,13,z],.012,IRON,IR);cyl(x,12.92,z,.34,.09,0x1d1a15,IR);lamp(x,12.9,z,.18,.05,.18);pool.flat(x,Y0+.016,z,3.4,3.4)}
 else{lamp(x-.02,y,z,.06,.28,.14);wash.quad([-101.14,11,z-.7],[-101.14,11,z+.7],[-101.14,12.4,z+.7],[-101.14,12.4,z-.7])}
}
const shaftTex=texture(64,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#555');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let x=0;x<w;x+=2){c.fillStyle=`rgba(0,0,0,${hsh(x)*.8})`;c.fillRect(x,0,2,h)}})
shaftTex.colorSpace=T.NoColorSpace
const shaftM=new T.MeshBasicMaterial({color:0x6fa39a,alphaMap:shaftTex,transparent:true,opacity:.16,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
for(const [x,z,w,ry] of [[-107.4,42.3,2.2,pi/2],[-106,44,1.6,pi/2],[-106.8,43.3,2.6,0]]){const q=plane(x-.5,11.8,z+.3,w,3.7,shaftM,0,ry);q.rotation.z=.16;q.raycast=()=>{}}

// ---- The tree that came up through the floor beside the main bath and out through the roof (trunk solid at the foot).
block(-103.3,-102.5,Y0,11.8,40,40.8)

// Growth and floor cover of the rest of the world decide as before, with the bath left out; bathBox tests a world-flush box.
window.bathBox=b=>bathExt.some(q=>Math.abs(b[0]-q[0])<.02&&Math.abs(b[1]-q[1])<.02&&Math.abs(b[2]-q[2])<.02&&Math.abs(b[3]-q[3])<.02&&Math.abs(b[4]-q[4])<.02&&Math.abs(b[5]-q[5])<.02)
window.nearBath=(x,y,z)=>x>-120.3&&x<-91.7&&z>35.0&&z<49.99&&y>9.4&&y<14

// ---- Plants of the bath, grown by world-growth.js after all other growth (so no other plant's draws move).
window.bathPlant=G=>{
 const {shrub,tuft,climber,curtain,seg,plant,footing,crown}=G
 // The Sky Deck's south rail (world-skytown.js) runs on to X -89, across the porch: its drawn end is cut back to the porch's west side.
 // Done here, after all growth has decided from the whole rail.
 const mx=new T.Matrix4()
 scene.traverse(o=>{if(!o.isInstancedMesh)return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,mx);const e=mx.elements
  if(Math.abs(e[14]-35)>.01||e[13]<10||e[13]>11.3)continue
  if(e[0]>200)mx.makeScale(297,e[5],e[10]).setPosition(-240.5,e[13],35);else if(e[12]>-91.5&&e[12]<-90.5&&e[0]<.1)mx.makeScale(0,0,0);else continue
  o.setMatrixAt(i,mx);o.instanceMatrix.needsUpdate=true}})
 // the tree
 const path=[[-102.9,Y0,40.4],[-103.05,10.9,40.5],[-103.5,11.8,40.9],[-104.4,12.6,41.6],[-105.3,13.4,42.3],[-106,14.4,42.8],[-106.3,15.3,43]]
 const T0=plant('trunk',new V(...path[0]));footing(T0,-102.9,Y0,40.4,.9)
 let n=[T0.a,-1];const R0=[.27,.22,.19,.17,.14,.11]
 for(let i=1;i<path.length;i++)n=seg(T0,n,new V(...path[i]),R0[i-1],true)
 for(const [dx,dy,dz] of [[0,.6,0],[-1.6,.3,1.2],[1.4,.8,-.9],[-1.1,.9,-1.5]]){
  const end=[-106.3+dx,15.3+dy,43+dz];seg(T0,n,new V(...end),.08,true);crown(...end,1.15,[...path,end])
 }
 for(const i of [2,3])curtain(path[i][0]-.2,path[i][2]+.15,path[i][0]+.2,path[i][2]-.15,path[i][1]-.2,1.3,.34,.13)
 // vines hanging through the roof hole, all round
 const [a,b,c,d]=HOLE
 for(const [x0,z0,x1,z1] of [[a,c,b,c],[a,d,b,d],[a,c,a,d],[b,c,b,d]]){curtain(x0,z0,x1,z1,WY,2.6,.46,.2);for(let i=0;i<4;i++){const f=R(.05,.95);shrub(x0+(x1-x0)*f+(x0===x1?(x0===a?-.3:.3):0),CEIL,z0+(z1-z0)*f+(z0===z1?(z0===c?-.3:.3):0),R(.4,.9),R(.6,1.1))}}
 // ivy sheets on the walls, masses at their feet
 const ivy=(x,z,nx,nz,h,s,y=Y0)=>{climber(x,y,z,nx,nz,h,s);shrub(x+nx*.55+R(-.3,.3),y,z+nz*.55+R(-.3,.3),R(.45,.9),R(.7,1.2))}
 // bath hall
 ivy(-101.2,48.2,-1,0,3.4,.9);ivy(-101.14,36.6,-1,0,3.2,.6);ivy(-101.14,42.2,-1,0,2.9,.5);ivy(-111.55,35.95,1,0,3.3,.3);ivy(-111.55,48.9,1,0,3.2,.3);ivy(-111.6,39.2,1,0,3,.2)
 for(const [x,z,h,w] of [[-111.2,46.6,1.2,1.3],[-111.1,40.2,.8,1],[-101.8,36.8,.7,.9],[-101.7,46.4,.6,.8],[-110.8,48.6,1,1.2],[-104.2,39.6,.6,.9],[-102.2,39.7,1,1],[-108.8,48.5,.5,.9]])shrub(x,Y0,z,h,w)
 curtain(-111.7,39.2,-111.7,49.2,12.95,1.7,.4,.3);curtain(-111.7,49.2,-101.2,49.2,12.95,1.5,.4,.34)
 for(const x of [-111,-108.9,-102.6])curtain(x,35.9,x,40,13.27,1.2,.38,.3)
 // reeds and grass rooted on the bottom of the baths
 for(const [x0,x1,z0,z1] of POOLS)for(let i=0;i<9;i++){const x=i%2?R(x0+.2,x0+1.1):R(x0+.2,x1-.2),z=i%2?R(z0+.2,z1-.2):R(z1-.9,z1-.6);tuft(x,9.46,z,R(.5,1.05))}
 // cracks in the floor, feet of the rims
 for(let i=0;i<260;i++){const x=R(-119.8,-92.7),z=R(35.9,49.1),edge=Math.min(z-35.75,49.25-z,Math.abs(x+101),Math.abs(x+112),Math.abs(x+92.5));if(edge<.9||R()<.16)tuft(x,x<-112.2?Y0+.022:Y0,z,R(.14,.5))}
 // changing room and lobby: the south-west and north-east corners are swallowed
 ivy(-100.5,47.8,1,0,3.4,1);ivy(-100.5,36.8,1,0,3.2,.6);ivy(-99.9,49.25,0,-1,3.2,.45);ivy(-92.65,35.9,-1,0,2.8,.2);ivy(-99.6,41,0,1,3,.7)
 for(const [x,z,h,w] of [[-99.7,48.4,1.2,1.3],[-100,42.4,.6,.8],[-93,49,.7,.8],[-100,39.9,.5,.8],[-93.2,37,.4,.6]])shrub(x,Y0,z,h,w)
 curtain(-100.4,45.8,-100.4,49.2,WY,2,.4,.24);curtain(-99,35.9,-93,35.9,13.3,.9,.34,.4)
 // open air: the screen, the corners and the seat roof are overgrown
 for(const x of [-119.4,-117.2,-114.9,-113])ivy(x,35.76,0,1,2.3,.6)
 for(const [x,z,h,w] of [[-119.3,36.6,1.5,1.5],[-117.6,47.6,.6,1.1],[-113.6,40,.5,.9],[-113.5,44,.45,.8],[-119.4,48.6,1.3,1.6],[-119.3,40.2,.7,1],[-117,48.6,.8,1.3],[-112.9,40.8,.9,1],[-119.4,45.5,.5,.9],[-113.2,47,.6,.8],[-115.6,36.5,.6,1]])shrub(x,Y0+.022,z,h,w)
 curtain(-112.3,39,-112.3,47,13,2.4,.42,.22);curtain(-114.8,47.15,-112.3,47.15,12.72,1.4,.36,.2);curtain(-114.75,47.2,-114.75,49.4,12.72,1.6,.36,.22)
 for(const [x,z] of [[-113.2,47.8],[-114.2,48.6],[-112.8,49]])shrub(x,12.79,z,.55,1)
 // the roof and the front: growth along the eave, falling either side of the sign
 for(let z=36;z<49.4;z+=R(1.3,2.4))shrub(-92.2,CEIL+.16,z,R(.4,1),R(.8,1.3))
 for(let z=36.5;z<49;z+=R(1.3,2.4))shrub(-112,CEIL,z,R(.4,.9),R(.8,1.2))
 curtain(-91.73,40.2,-91.73,49.7,CEIL,2.2,.42,.2);curtain(-91.73,35.3,-91.73,36.9,CEIL,2.4,.42,.18);curtain(-91.73,37,-91.73,40.1,CEIL+.1,.45,.3,.2)
 for(let i=0;i<46;i++){const x=R(-111.6,-92.8),z=R(35.9,49.1);if(x>-109.6&&x<-104.2&&z>40.6&&z<45.8)continue;i%3?tuft(x,CEIL,z,R(.25,.6)):shrub(x,CEIL,z,R(.35,.8),R(.9,1.7))}
 for(const z of [42.6,47.4])climber(-91.9,Y0,z,1,0,3.4,.12)
 for(const [a0,a1] of [[41,44],[46,48.8]])for(let z=a0+.25;z<a1;z+=.55)tuft(-91.88,10.36,z,R(.16,.32))
}
})()
