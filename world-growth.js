// Every plant is grown here from the place it is fixed to: a soil crack with roots, a floor or roof top, a wall, a beam or
// a limb. Stems start at that anchor, each segment starts where its parent ends, and each leaf sprig starts on a stem node.
// The plant calls of the other world files only queue requests (plantReq); this file turns them into rooted plants.
// Own PRNG, so the shared rand() sequence is unchanged. No collision is added, so walk routes are unchanged.
// Sizes and densities are estimates. Called from game.js after buildFloorCover().
window.buildGrowth=()=>{
let seed=51877
const R=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const between=(a,b)=>a+R()*(b-a)
const {onBed}=window.__floorProbe

// ---- What a plant can stand on, hang from or run into: solids, every opaque axis-aligned box, and the walkable floors.
const GRID=4,boxGrid=new Map(),floorGrid=new Map()
// Cell key is a number (cell i and cell k as i*1e6+k; world cells stay far inside ±5e5), so lookups do not build strings.
const cellKey=(i,k)=>i*1e6+k
function index(grid,o){for(let i=Math.floor((o[0]-1)/GRID);i<=Math.floor((o[1]+1)/GRID);i++)for(let k=Math.floor((o[4]-1)/GRID);k<=Math.floor((o[5]+1)/GRID);k++){const q=cellKey(i,k);if(!grid.has(q))grid.set(q,[]);grid.get(q).push(o)}}
for(const o of solids)if(!o.bath)index(boxGrid,[o.x0,o.x1,o.y0,o.y1,o.z0,o.z1])
for(const b of pvBoxes)if(!bathBox(b))index(boxGrid,b) // the bath is left out of the decisions (see world-bath.js)
for(const [x0,x1,z0,z1,y] of floors)index(floorGrid,[x0,x1,y-.08,y,z0,z1])
const none=[],near=(g,x,z)=>g.get(cellKey(Math.floor(x/GRID),Math.floor(z/GRID)))||none
const inside=(o,x,y,z,m)=>x>o[0]-m&&x<o[1]+m&&y>o[2]-m&&y<o[3]+m&&z>o[4]-m&&z<o[5]+m
const hit=(x,y,z,m=-.02)=>near(boxGrid,x,z).some(o=>inside(o,x,y,z,m))
// Walkable surfaces that world-za001.js and world-t2.js answer by rule, not by a box: the highest one at or below y.
function ruled(x,y,z){
 let best
 if(zaInside(x,z))for(const h of [0,...ZA_LEVELS.filter(L=>zaSlabAt(L,x,z))])if(h<=y+.06&&(best===undefined||h>best))best=h
 if(t2Inside(x,z)){const [u,v]=t2L(x,z),h=t2Floor(u,v,y-.44);if(h!==undefined&&h<=y+.06&&(best===undefined||h>best))best=h}
 return best
}
const touches=(x,y,z,m=.06)=>{const g=ruled(x,y,z);return g!==undefined&&y-g<=m||hit(x,y,z,m)||near(floorGrid,x,z).some(o=>inside(o,x,y,z,m))}
// A floor listed in `floors` or answered by rule may have nothing drawn at a spot; a root needs something visible under it.
const merged=[];scene.traverse(o=>{if(o.isMesh&&(!o.isInstancedMesh||o.userData.ground)&&!o.userData.bath)merged.push(o)}) // userData.ground: instanced structure (world-t2.js)
// Each plain mesh gets a world box once. The drop ray only reaches y from y-.18 to y+.12 at one (x,z), so a mesh whose box
// misses that column cannot be hit; skipping it gives the same answer. Instanced and skinned meshes are always tested.
const mBox=merged.map(m=>{
 if(m.isInstancedMesh||m.isSkinnedMesh)return null
 const g=m.geometry;if(!g)return null
 if(!g.boundingBox)g.computeBoundingBox()
 const b=g.boundingBox,q=new V()
 const r=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity] // x0,x1,y0,y1,z0,z1
 for(const X of [b.min.x,b.max.x])for(const Y of [b.min.y,b.max.y])for(const Z of [b.min.z,b.max.z]){
  q.set(X,Y,Z).applyMatrix4(m.matrixWorld)
  if(q.x<r[0])r[0]=q.x;if(q.x>r[1])r[1]=q.x;if(q.y<r[2])r[2]=q.y;if(q.y>r[3])r[3]=q.y;if(q.z<r[4])r[4]=q.z;if(q.z>r[5])r[5]=q.z
 }
 return r
})
const ray=new T.Raycaster(),down=new V(0,-1,0),NEAR=1e-3
const drawn=(x,y,z)=>{if(hit(x,y-.03,z,.03))return true;ray.set(new V(x,y+.12,z),down);ray.far=.3
 const hits=[];for(let i=0;i<merged.length;i++){const r=mBox[i],m=merged[i]
  if(!m.layers.test(ray.layers))continue // same filter as intersectObjects
  if(r&&(x<r[0]-NEAR||x>r[1]+NEAR||z<r[4]-NEAR||z>r[5]+NEAR||y+.12<r[2]-NEAR||y-.18>r[3]+NEAR))continue
  m.raycast(ray,hits)}
 return hits.length>0}
const open=(x,y,z)=>!plantKeepout(x,y,z)&&!hit(x,y,z)
// Highest top at or below y (within depth) under (x,z); undefined if there is none.
function support(x,y,z,depth){
 let best
 for(const g of [boxGrid,floorGrid])for(const o of near(g,x,z))if(x>o[0]&&x<o[1]&&z>o[4]&&z<o[5]&&o[3]<=y+.06&&o[3]>=y-depth&&(best===undefined||o[3]>best))best=o[3]
 const g=ruled(x,y,z)
 if(g!==undefined&&g>=y-depth&&(best===undefined||g>best))best=g
 if(best!==undefined&&inArrivalHole(x,z,0)&&Math.abs(best-5)<.06)return undefined
 return best
}
// Lowest underside at or above y (within up) over (x,z).
function ceiling(x,y,z,up){
 let best
 for(const o of near(boxGrid,x,z))if(x>o[0]&&x<o[1]&&z>o[4]&&z<o[5]&&o[2]>=y-.05&&o[2]<=y+up&&(best===undefined||o[2]<best))best=o[2]
 return best
}
// Nearest side face within reach of (x,y,z): the point on it and its outward normal.
function side(x,y,z,reach){
 for(let d=.05;d<=reach;d+=.08)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(hit(x+dx*d,y,z+dz*d,0))return [x+dx*(d-.02),z+dz*(d-.02),-dx,-dz]
}

// ---- Textures. A sprig is one thick twig from the bottom centre with every leaf joined to it by a stalk, so no leaf stands alone.
// Leaves are drawn from the back (dark, shaded) to the front (lighter), each casting a faint shadow on those behind, so one card
// reads as several layers. The shadow is below alphaTest, so it never shows outside a leaf. Own PRNG: placement is unaffected.
let paint=9043
const P01=()=>(paint=(Math.imul(1664525,paint)+1013904223)>>>0)/4294967296
const span=(a,b)=>a+P01()*(b-a)
function leaves3d(c,n,at,len){
 const list=Array.from({length:n},(_,i)=>{const depth=(i+P01())/n;return {depth,...at(i)}})
 c.lineCap='round'
 for(const L of list){
  const d=L.depth,old=P01()<.035
  c.strokeStyle=`hsl(70,22%,${13+d*12}%)`;c.lineWidth=3;c.beginPath();c.moveTo(L.sx,L.sy);c.quadraticCurveTo((L.sx+L.x)/2,L.sy,L.x,L.y);c.stroke()
  c.save();c.translate(L.x,L.y);c.rotate(L.a)
  c.shadowColor='rgba(0,0,0,.32)';c.shadowBlur=9;c.shadowOffsetY=6
  ivyLeaf(c,span(...len)*(1.12-d*.25),old?span(38,52):span(112,122)-d*38,old?span(30,42):span(27,40),14+d*25+span(-3,5))
  c.restore()
 }
}
function sprigMap(){
 return texture(512,512,c=>{
  const main=t=>[256+sin(t*3)*18,508-t*360]
  c.lineCap='round';c.strokeStyle='#3d3a28';c.lineWidth=11;c.beginPath();c.moveTo(256,512);for(let i=1;i<=12;i++)c.lineTo(...main(i/12));c.stroke()
  leaves3d(c,24,i=>{
   const t=(i*.618)%1,[sx,sy]=main(t),s=i%2?1:-1,x=Math.max(74,Math.min(438,sx+s*span(24,140)*(1-t*.35))),y=Math.max(96,Math.min(440,sy+span(-40,30)))
   return {sx,sy,x,y,a:s*span(.5,2.5)}
  },[66,104])
 })
}
// A fan is a dense mass: twigs spread from the same foot, each covered in leaves to its end.
function fanMap(){
 return texture(512,512,c=>{
  const twigs=Array.from({length:7},(_,i)=>{const a=-pi/2+(i-3)*.42+span(-.12,.12),l=span(300,420)*(1-Math.abs(i-3)*.06);return [256+cos(a)*l*.62,512+sin(a)*l,256+cos(a)*l*.15,512+sin(a)*l*.7]})
  const at=(T,t)=>[(1-t)*(1-t)*256+2*t*(1-t)*T[2]+t*t*T[0],(1-t)*(1-t)*512+2*t*(1-t)*T[3]+t*t*T[1]]
  c.lineCap='round';c.strokeStyle='#37362a';c.lineWidth=9
  for(const T of twigs){c.beginPath();c.moveTo(256,512);c.quadraticCurveTo(T[2],T[3],T[0],T[1]);c.stroke()}
  leaves3d(c,78,i=>{
   const [sx,sy]=at(twigs[i%7],span(.22,1)),a=P01()*6.283,d=span(20,56),x=Math.max(62,Math.min(450,sx+cos(a)*d)),y=Math.max(80,Math.min(456,sy+sin(a)*d))
   return {sx,sy,x,y,a:Math.atan2(x-sx,sy-y)+span(-1,1)}
  },[46,80])
 })
}
// One fern frond: a bowed midrib with narrow pinnae, longest near the foot.
function fernMap(){
 return texture(256,512,c=>{
  const mid=t=>[128+sin(t*2.2)*20,508-t*490]
  for(let i=1;i<22;i++){
   const t=i/23,[x,y]=mid(t),l=104*(1-t)*(.55+Math.min(1,t*4)*.45)+9
   for(const s of [-1,1]){
    c.save();c.translate(x,y);c.rotate(s*(1.2-t*.45)+span(-.1,.1))
    c.fillStyle=`hsl(${span(84,104)},${span(30,40)}%,${22+t*17+s*3}%)`;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-l*.17,-l*.5,0,-l);c.quadraticCurveTo(l*.17,-l*.5,0,0);c.fill();c.restore()
   }
  }
  c.strokeStyle='#5b5a34';c.lineWidth=5;c.beginPath();c.moveTo(128,512);for(let i=0;i<=16;i++)c.lineTo(...mid(i/17));c.stroke()
 })
}
// A few thin stalks with small pale five-petal flowers (muted white-blue).
function flowerMap(){
 return texture(256,256,c=>{
  for(let i=0;i<7;i++){
   const x=span(46,210),y=span(30,120)
   c.strokeStyle='#4d5530';c.lineWidth=4;c.beginPath();c.moveTo(128,256);c.quadraticCurveTo(128,y+60,x,y);c.stroke()
   c.save();c.translate(x,(y+256)/2+20);c.rotate(x<128?-1:1);ivyLeaf(c,44,98,30,26);c.restore()
   for(let f=0;f<3;f++){
    const fx=x+span(-26,26),fy=y+span(-22,22),r=span(17,23)
    c.fillStyle=P01()<.5?'#e4e8f0':'#b9c6ea'
    for(let k=0;k<5;k++){c.beginPath();c.arc(fx+cos(k*1.256)*r*.7,fy+sin(k*1.256)*r*.7,r*.52,0,7);c.fill()}
    c.fillStyle='#b59f55';c.beginPath();c.arc(fx,fy,r*.32,0,7);c.fill()
   }
  }
 })
}
function leafMat(map){
 const m=new T.MeshLambertMaterial({map,alphaTest:.34,side:T.DoubleSide,color:0xcdd3c0,emissive:0x1d241a,emissiveMap:map})
 // Mostly sky light on both sides, so no sprig turns black from behind, plus part of the card's own facing so the mass has depth.
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.62+normalize(vNormal)*(gl_FrontFacing?.6:-.6));vec3 nonPerturbedNormal=normal;');leafGlow(s)}
 return m
}
// Sprig card: its base (the foot of the twig) is the origin, it grows along +y.
// The leaf card is folded along its diagonal toward +z only: depth and uneven light with no extra triangles, and it does not
// sink into a wall it lies on.
const flatGeo=new T.PlaneGeometry(1,1).translate(0,.5,0)
const sprigGeo=flatGeo.clone()
for(const i of [0,3])sprigGeo.attributes.position.setZ(i,.22)
sprigGeo.computeVertexNormals()
const stemGeo=new T.CylinderGeometry(.75,1,1,3,1,true).translate(0,.5,0)
// Soil patch: thin, irregular cracks full of soil, running out from one point (not a solid dark star).
// Four cracks, each three zig-zag segments whose strip narrows toward the tip (estimates). Still 14 rand() draws, so later plants keep their places.
const soilGeo=(()=>{const p=[],rs=Array.from({length:14},()=>R())
 const tri=(a,b,c)=>p.push(...a,...b,...c)
 for(let k=0;k<4;k++){
  let x=0,z=0,a=k*pi/2+(rs[3*k]-.5)*1.2
  const pts=[[0,0,.05]]
  for(let s=0;s<3;s++){
   a+=(rs[3*k+(s+1)%3]-.5)*1.3
   const L=.26+.2*rs[3*k+s]
   x+=cos(a)*L;z+=sin(a)*L
   pts.push([x,z,(.034*(1-(s+1)/3)+.008)*(.6+.8*rs[(3*k+s+5)%14])])
  }
  for(let i=1;i<pts.length;i++){
   const A=pts[i-1],B=pts[i],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l
   const P=(q,o)=>[q[0]+nx*o,0,q[1]+nz*o]
   tri(P(A,A[2]),P(A,-A[2]),P(B,-B[2]));tri(P(A,A[2]),P(B,-B[2]),P(B,B[2]))
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g})()
const kinds={
 sprigA:[sprigGeo,leafMat(sprigMap()),true],sprigB:[sprigGeo,leafMat(sprigMap()),true],
 sprigFanA:[sprigGeo,leafMat(fanMap()),true],sprigFanB:[sprigGeo,leafMat(fanMap()),true],
 tuft:[flatGeo,grass,false],
 fern:[sprigGeo,leafMat(fernMap()),false],flower:[sprigGeo,leafMat(flowerMap()),false],
 stem:[stemGeo,new T.MeshLambertMaterial({color:0x383222,emissive:0x0e0d09}),false],
 soil:[soilGeo,new T.MeshLambertMaterial({color:0x4d4531,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3}),false]
}
for(let i=0;i<2724;i++)R() // the draws of the earlier card textures, so plants keep their places
const cells=new Map(),d=new T.Object3D(),count={sprigA:0,sprigB:0,sprigFanA:0,sprigFanB:0,tuft:0,stem:0,soil:0,fern:0,flower:0},tone=new T.Color()
// `lod`: 1 marks detail (thin stems, the extra leaf cards) that is dropped beyond FAR metres; the masses stay.
const FAR=30,CELL=32
// Each cell keeps its instances as flat numbers (16 matrix elements and 3 colour channels per instance), not one Matrix4 and Color object per plant.
function add(kind,pos,q,sx,sy,sz,col,lod=0){
 const key=kind+','+Math.floor(pos.x/CELL)+','+Math.floor(pos.z/CELL)+','+lod
 let L=cells.get(key);if(!L){L={m:[],c:[]};cells.set(key,L)}
 d.position.copy(pos);d.quaternion.copy(q);d.scale.set(sx,sy,sz);d.updateMatrix()
 const e=d.matrix.elements;for(let i=0;i<16;i++)L.m.push(e[i])
 L.c.push(col.r,col.g,col.b);count[kind]++
}

// ---- A plant: an anchor on a surface, a chain of stems from it, sprigs on the stem nodes. Nodes are [point, segment].
const plants=window.__plants=[],white=new T.Color(1,1,1)
const plant=(kind,p)=>{const P={kind,a:p.clone(),segs:[],sprigs:[]};plants.push(P);return P}
const qUp=v=>new T.Quaternion().setFromUnitVectors(up,v)
// One stem segment from node n to point b; returns the new node, or null when b is blocked.
function seg(P,n,b,r,free=false){
 const a=n[0]
 if(!free&&[.34,.67,1].some(t=>!open(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t)))return null
 const v=b.clone().sub(a),l=v.length()
 add('stem',a,qUp(v.normalize()),r,l+r*.6,r,white,r<.022?1:0)
 P.segs.push([a.x,a.y,a.z,b.x,b.y,b.z,n[1]])
 return [b.clone(),P.segs.length-1]
}
// A sprig at node n pointing along dir (turned until its card is clear of everything).
const CARD=[[0,.5],[0,1],[-.45,.55],[.45,.55],[-.45,1],[.45,1],[-.45,.12],[.45,.12]]
function sprig(P,n,dir,s,shade=1){
 const at=n[0],q=new T.Quaternion(),v=new V()
 for(let turn=0;turn<5;turn++){
  const dv=dir.clone().normalize()
  if(turn)dv.applyAxisAngle(up,turn*1.26)
  q.setFromUnitVectors(up,dv).multiply(new T.Quaternion().setFromAxisAngle(up,R()*6.283))
  const k=turn>2?s*.65:s
  if(CARD.some(([u,w])=>!open(...v.set(u*k,w*k,0).applyQuaternion(q).add(at).toArray())))continue
  tone.setHSL(between(.2,.27),between(.05,.22),between(.56,.9)*shade)
  add(R()<.5?'sprigA':'sprigB',at,q,k,k,k,tone,1)
  P.sprigs.push([at.x,at.y,at.z,n[1]])
  return
 }
}
// A fan mass at node n growing along dir; `face` turns its plane to lie against that normal (ivy on a wall).
function fan(P,n,dir,s,shade=1,face,lod=0){
 const at=n[0],q=new T.Quaternion(),v=new V(),x=new V(),z=new V(),m=new T.Matrix4()
 for(let turn=0;turn<5;turn++){
  const dv=dir.clone().normalize(),k=turn<2?s:turn<4?s*.72:s*.5
  if(face){z.copy(face).addScaledVector(dv,-face.dot(dv)).normalize();x.crossVectors(dv,z);q.setFromRotationMatrix(m.makeBasis(x,dv,z))}
  else{if(turn)dv.applyAxisAngle(up,turn*1.26);q.setFromUnitVectors(up,dv).multiply(new T.Quaternion().setFromAxisAngle(up,R()*6.283))}
  if(CARD.some(([u,w])=>!open(...v.set(u*k,w*k,0).applyQuaternion(q).add(at).toArray()))){if(face)dir=dir.clone().applyAxisAngle(face,1.9);continue}
  tone.setHSL(between(.2,.27),between(.05,.22),between(.56,.92)*shade)
  add(R()<.5?'sprigFanA':'sprigFanB',at,q,k,k,k,tone,lod)
  P.sprigs.push([at.x,at.y,at.z,n[1]])
  return
 }
}
const flat=new T.Quaternion()
function soil(x,y,z,r){
 // The patch stays on what carries it: it shrinks until it does not reach past an edge into the air.
 const on=(u,w)=>support(x+u,y+.02,z+w,.05)!==undefined
 while(r>.05&&![[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]].every(([u,w])=>on(u*r*1.2,w*r*1.2)))r*=.65
 if(r<=.05)return
 flat.setFromAxisAngle(up,R()*6.283)
 add('soil',new V(x,y+.007+R()*.004,z),flat,r,1,r,white)
}
// Soil and surface roots at a floor anchor: roots run out from the foot of the stems and dive into the crack.
function footing(P,x,y,z,r){
 soil(x,y,z,r)
 for(let i=0,a=R()*6.283;i<4;i++,a+=between(1.2,1.9)){
  let n=[P.a,-1],ang=a
  for(let k=1;k<=3;k++){
   ang+=between(-.4,.4)
   const q=new V(n[0].x+cos(ang)*r*.4,y+(k===3?.002:.02),n[0].z+sin(ang)*r*.4)
   if(support(q.x,y+.02,q.z,.06)===undefined)break
   const m=seg(P,n,q,.028*(1-k*.22)*Math.min(1.3,r*2.5),true)
   n=m
  }
 }
}
// Small weed: blades that start at the soil.
// Walking lines and tactile strips (window.__guideRects, low on the floor): low plants keep clear of them.
const guided=(x,y,z,m)=>y<1&&(window.__guideRects||[]).some(r=>x>r[0]-m&&x<r[1]+m&&z>r[2]-m&&z<r[3]+m)
const cleared=(x,y,z,m=0)=>(window.growthClear||[]).some(c=>c[4]===y&&x>c[0]-m&&x<c[1]+m&&z>c[2]-m&&z<c[3]+m)
function tuft(x,y,z,s){
 if(cleared(x,y,z))return
 if(!open(x,y+.1,z)||onBed(x,z,y)||!drawn(x,y,z)||guided(x,y,z,.1))return
 const P=plant('tuft',new V(x,y,z));soil(x,y,z,s*.3)
 for(let i=0;i<3;i++){
  const q=new T.Quaternion().setFromEuler(new T.Euler(between(-.25,.25),i*pi/3+R(),0,'YXZ')),k=s*between(.7,1.1)
  if(CARD.some(([u,w])=>!open(...new V(u*k*1.2,w*k,0).applyQuaternion(q).add(P.a).toArray())))continue
  add('tuft',P.a,q,k*1.2,k,k,white);P.sprigs.push([x,y,z,-1])
 }
}
// Thicket: one crack with roots, many stems out of it, leaf masses along them down to knee height and at the tips.
const shrubs=[]
function shrub(x,y,z,h,w){
 if(cleared(x,y,z,.8))return false
 if(!open(x,y+.12,z)||!open(x,y+h*.45,z)||onBed(x,z,y)||support(x,y+.02,z,.08)===undefined||!drawn(x,y,z)||guided(x,y,z,w+.25))return false
 if(shrubs.some(p=>Math.abs(p[1]-y)<.5&&Math.hypot(p[0]-x,p[2]-z)<(p[3]+w)*.3))return false
 shrubs.push([x,y,z,w])
 const P=plant('shrub',new V(x,y,z)),stems=Math.round(between(5,7)+Math.min(3,w*1.5)),size=Math.max(.24,Math.min(.8,h*.44))
 footing(P,x,y,z,Math.max(.2,Math.min(.55,w*.32)))
 const bias=R()*6.283,skew=between(0,.3)
 for(let s=0,a=R()*6.283;s<stems;s++,a+=2*pi/stems+between(-.4,.4)){
  let n=[P.a,-1]
  const reach=w*between(.15,.55)*(1+skew*cos(a-bias)),top=h*(s?between(.35,.85):.95)*(1-skew*.3)
  for(let k=1;k<=3;k++){
   const t=k/3,q=new V(x+cos(a)*reach*t*t+between(-.05,.05),y+top*(t*1.15-t*t*.15),z+sin(a)*reach*t*t+between(-.05,.05))
   const m=seg(P,n,q,Math.max(.008,h*.03*(1-t*.65)))
   if(!m)break
   n=m
   const b=a+between(-1.4,1.4)
   fan(P,n,new V(cos(b),between(.2,1.1),sin(b)),size*between(.75,1.15),.72+t*.32,undefined,k===1?1:0)
   if(k>1)fan(P,n,new V(cos(b+2.6),between(.4,1.4),sin(b+2.6)),size*between(.6,1),.7+t*.3,undefined,1)
  }
  fan(P,n,new V(cos(a)*.4,1,sin(a)*.4),size*between(.7,1.05),1.08,undefined,s%2)
 }
 return true
}
// Hanging vine: a cord from a fixed point straight down, dense with sprigs. `len` is its length; it ends above head height.
function vine(x,y,z,len,size=.3){
 if(!touches(x,y,z,.09))return
 // Over the checkpoints and shop floors (growthClear) nothing hangs into the walking height.
 for(const c of window.growthClear||[])if(x>c[0]-.6&&x<c[1]+.6&&z>c[2]-.8&&z<c[3]+.6&&y>c[4]+.6&&y<c[4]+6)len=Math.min(len,y-c[4]-2.45)
 if(len<.25)return
 const under=support(x,y-.45,z,12)
 if(under!==undefined)len=Math.min(len,y-under-(y-under>2.8?2.5:y-under>2.3?2.2:.05))
 if(len<.25)return
 const P=plant('vine',new V(x,y,z)),steps=Math.ceil(len/.24),ph=R()*6
 let n=[P.a,-1]
 for(let k=1;k<=steps;k++){
  const t=k/steps,q=new V(x+sin(t*4+ph)*.07*t+between(-.025,.025),y-len*t,z+cos(t*3+ph)*.07*t+between(-.025,.025))
  const m=seg(P,n,q,.014*(1-t*.6))
  if(!m)break
  n=m
  const a=R()*6.283,low=under===undefined||y-len*t-under>2.3
  fan(P,n,new V(cos(a)*.25,-1,sin(a)*.25),(low?1.5:1.1)*size*between(.85,1.2)*(1-t*.35),1.05-t*.3)
  if(t<.55)fan(P,n,new V(cos(a+pi)*.7,between(-1,-.1),sin(a+pi)*.7),size*between(.9,1.3),1-t*.25,undefined,1)
  sprig(P,n,new V(cos(a+1.6),between(-1.2,0),sin(a+1.6)),size*.8*(1-t*.3),1.1-t*.25)
 }
 sprig(P,n,new V(0,-1,0),size*.6,.8)
}
// Curtain: vines side by side along an edge or beam. Each one looks for the underside or face it hangs from near (x,y,z).
function curtain(ax,az,bx,bz,y,len,size=.42,step=.17){
 const L=Math.hypot(bx-ax,bz-az),ph=R()*6
 for(let s=step*R();s<L;s+=step*between(.7,1.3)){
  const f=L?s/L:0,x=ax+(bx-ax)*f+between(-.05,.05),z=az+(bz-az)*f+between(-.05,.05)
  const l=len*Math.max(.25,.65+.45*sin(s*1.7+ph)*sin(s*.63+ph*2)+between(-.25,.35))
  hang(x,y,z,l,size)
 }
}
// Fix a vine at (x,y,z) or on the nearest surface above or beside it; nothing is built when there is none.
function hang(x,y,z,len,size=.3){
 if(touches(x,y,z,.05))return vine(x,y,z,len,size)
 const c=ceiling(x,y,z,1.6)
 if(c!==undefined)return vine(x,c,z,len+c-y,size)
 const w=side(x,y,z,.45)
 if(w)vine(w[0],y,w[1],len,size)
}
// Ivy sheet: stems from a crack at the foot of a face climb it (outward normal nx,nz), leaf masses lying flat over the face.
function climber(x,y,z,nx,nz,height,spread){
 const x0=x+nx*.07,z0=z+nz*.07,face=new V(nx,0,nz)
 if(!open(x0,y+.15,z0)||onBed(x0,z0,y)||support(x0,y+.02,z0,.1)===undefined||!drawn(x0,y,z0)||!hit(x-nx*.04,y+.3,z-nz*.04,0))return false
 const P=plant('climber',new V(x0,y,z0))
 footing(P,x0,y,z0,.3)
 const along=(u,w,o)=>new V(nz*u+nx*o,w,-nx*u+nz*o)
 const rise=(u,top)=>{
  let n=[P.a,-1]
  for(let k=1;n[0].y<top;k++){
   u+=between(-.13,.13);u=Math.max(-spread,Math.min(spread,u))
   const q=new V(x0+nz*u,n[0].y+between(.2,.28),z0-nx*u)
   if(!hit(q.x-nx*.12,q.y,q.z-nz*.12,0))break
   const m=seg(P,n,q,.026*(1-.55*(q.y-y)/height))
   if(!m)break
   n=m
   const s=k%2?1:-1,size=between(.2,.4)*(k<2?.7:1),t=(q.y-y)/height
   fan(P,n,along(s*between(.4,1),between(.1,1),between(0,.12)),size,.82+t*.25+R()*.1,face)
   fan(P,n,along(-s*between(.6,1),between(-.8,.5),between(0,.14)),size*between(.75,1),.75+R()*.3,face,k%3?0:1)
   if(k>1)fan(P,n,along(between(-.4,.4),-1,between(.05,.2)),size*.8,.78+R()*.25,face,1)
  }
  fan(P,n,along(between(-.3,.3),1,.1),.32,1.05,face)
 }
 const lanes=Math.max(1,Math.round(spread*2/.42))
 for(let i=0;i<lanes;i++)rise(lanes>1?spread*(i/(lanes-1)*2-1)*.8:0,y+height*(i===(lanes>>1)?1:between(.45,1)))
 return true
}
// Growth up a post: sheets on two to four faces from the floor under it.
function wrap(cx,cz,w,dp,y,height,faces){
 for(const [nx,nz] of faces)climber(cx+nx*w/2,y,cz+nz*dp/2,nx,nz,height*between(.6,1),Math.max(.05,(nx?dp:w)/2))
}
// Crown at the end of a limb: twigs out of the limb end, sprigs on the twigs. `limb` is the chain from the ground to the end.
function crown(x,y,z,r,limb){
 const P=plant('crown',new V(...limb[0]))
 let n=[P.a,-1]
 for(const p of limb.slice(1)){const q=new V(...p);P.segs.push([n[0].x,n[0].y,n[0].z,q.x,q.y,q.z,n[1]]);n=[q,P.segs.length-1]}
 const end=n,size=Math.max(.3,Math.min(.6,r*.42))
 for(let i=0;i<Math.round(7+r*3);i++){
  const a=i*2.4+R(),e=between(-.4,.9),len=r*between(.25,.55)
  let tip=seg(P,end,new V(x+cos(a)*len*.6,y+e*len*.4,z+sin(a)*len*.6),.018)
  if(!tip)continue
  for(let k=0;k<2;k++)sprig(P,tip,new V(between(-1,1),between(-.6,1),between(-1,1)),size*between(.8,1.15),.85+e*.2)
  const far=seg(P,tip,new V(x+cos(a)*len,y+e*len*.6,z+sin(a)*len),.009)
  if(far)for(let k=0;k<3;k++)sprig(P,far,new V(cos(a)+between(-.8,.8),between(-.8,.8),sin(a)+between(-.8,.8)),size*between(.75,1.1),.85+e*.2)
 }
}

// ---- Ivy on the train (world-train.js: four 19.6 m cars, walls at TR_AX +- 1.354, roof edge y 2.22). The platform keepout covers the
// cars, so these are laid here: a stem rooted in the ballast climbs at a car end, runs along the roof edge, and strands hang from
// it flat against the outer wall. Nothing goes inside, and the doors stay clear. Lengths and spacing are estimates.
function trainIvy(){
 seed=20261
 const pick=()=>R()<.5?'sprigFanA':'sprigFanB',BED=-.75,ROOF=2.22
 const leaf=(P,n,at,face,dir,s,shade)=>{
  const z=face.clone(),y=dir.clone().addScaledVector(face,-face.dot(dir)).normalize(),x=new V().crossVectors(y,z)
  tone.setHSL(between(.2,.27),between(.06,.24),between(.56,.95)*shade)
  add(pick(),at,new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)),s,s,s,tone)
  P.sprigs.push([at.x,at.y,at.z,n[1]])
 }
 const down=new V(0,-1,0)
 // A strand from node n along the surface points pt(k), leaves hanging to both sides.
 const strand=(P,n,steps,pt,face,size)=>{
  for(let k=1;k<=steps;k++){
   const t=k/steps,q=pt(k,t)
   n=seg(P,n,q,.011*(1-t*.6),true)
   for(const s of [-1,1]){
    const dir=new V(face.z*s*between(.3,1),between(-1,-.15),-face.x*s*between(.3,1))
    leaf(P,n,q.clone().addScaledVector(face,between(.004,.03)),face,dir,size*between(.75,1.2)*(1-t*.35),1.04-t*.22)
   }
  }
  leaf(P,n,n[0].clone(),face,down,size*.6,1)
 }
 for(let car=0;car<4;car++){
  const cz=-12-car*19.6
  for(const s of [-1,1]){
   const X=TR_AX+s*1.39,face=new V(s,0,0)
   const blocked=j=>Math.abs(Math.abs(j)-5)<.85||car===1&&s===-1&&j<-7.2
   const end=(car+(s>0?1:0))%2?1:-1,root=new V(X,BED,cz+end*9.55)
   const P=plant('train',root);soil(root.x,BED,root.z,.28)
   let n=[P.a,-1]
   for(let y=BED+.28;y<ROOF+.01;y+=.27){
    n=seg(P,n,new V(X,Math.min(y,ROOF),root.z+between(-.08,.08)),.032,true)
    for(let i=0;i<3;i++)leaf(P,n,n[0].clone().addScaledVector(face,.02+i*.008),face,new V(0,between(-1,1),between(-1,1)),between(.28,.48),.9)
   }
   // Runner along the roof edge, away from the rooted end.
   for(let d=.3;d<19;d+=.3){
    const j=root.z-end*d-cz
    n=seg(P,n,new V(X,ROOF+between(-.035,.035),cz+j),.022-.01*d/19,true)
    const patch=sin(d*.71+car*2.1+s)+sin(d*1.9+s*3)
    if(patch<-.9)continue
    for(let i=0;i<2;i++)leaf(P,n,n[0].clone().addScaledVector(face,.012+i*.01),face,new V(0,between(-.6,1),between(-1,1)),between(.26,.46),1.06)
    if(blocked(j)||R()>.5+patch*.2)continue
    // Mostly short over the window band; now and then a long one down the skirt.
    const len=R()<.18?between(1.7,2.65):between(.25,1.1),steps=Math.ceil(len/.2),ph=R()*6,z0=n[0].z
    strand(P,n,steps,(k,t)=>new V(X,ROOF-len*t,z0+sin(t*4+ph)*.09*t),face,between(.2,.34))
   }
  }
 }
 // Over the nose of the first car: strands on the shell itself.
 const skin=window.trainSkin
 for(const s of [-1,1]){
  const X=TR_AX+s*1.36,root=new V(X,BED,-1.45),P=plant('train',root);soil(X,BED,-1.45,.3)
  let n=[P.a,-1]
  for(const y of [-.3,.2,.7,1.2,1.7,2.15,2.5])n=seg(P,n,skin(s*.93,y,.07),.03,true)
  for(let i=1;i<=9;i++){
   const u=s*(.93-i*.095),y=2.5+sin(i/9*pi/2)*.34
   n=seg(P,n,skin(u,y,.07),.018,true)
   leaf(P,n,skin(u,y,.08),new V(0,.4,1).normalize(),new V(s,.3,0),between(.28,.44),1.05)
   // short across the windscreen, long at the corners
   const len=Math.abs(u)>.6?between(1,2.3):between(.2,.75),ph=R()*6,steps=Math.ceil(len/.18),top=n
   if(R()<.85)strand(P,top,steps,(k,t)=>skin(u+sin(t*5+ph)*.035*t,y-len*t,.07),new V(u*.35,0,1).normalize(),between(.19,.3))
  }
 }
}
// ---- Ferns and small flowers, out of the same cracks as the weeds and thickets that are already there.
function fern(P,flower,scale=1){
 const a=P.a,n=flower?3:Math.round(between(5,8)),size=(flower?between(.24,.4):between(.32,.62))*scale
 if(guided(a.x,a.y,a.z,size*.9))return
 for(let i=0,h=R()*6.283;i<n;i++,h+=2*pi/n+between(-.3,.3)){
  const lean=flower?between(.05,.35):between(.65,1.15),k=size*between(.75,1.15)
  const q=new T.Quaternion().setFromEuler(new T.Euler(lean,h,0,'YXZ'))
  if(CARD.some(([u,w])=>!open(...new V(u*k,w*k,0).applyQuaternion(q).add(a).toArray())))continue
  tone.setHSL(.24,between(0,.12),between(.72,.92))
  add(flower?'flower':'fern',a,q,k,k,k,tone,1);if(flower)P.flower=true
  P.sprigs.push([a.x,a.y,a.z,-1])
 }
}
function undergrowth(){
 seed=40517
 for(const P of plants.filter(p=>p.kind==='shrub'||p.kind==='tuft')){
  const r=R()
  if(P.a.y<-1||r>(P.kind==='shrub'?.5:.22))continue
  fern(P,R()<.22)
 }
 // Along the platform edge by the start, so the first view has ferns and flowers close by (spots are estimates).
 for(const [z,flower] of [[1.7,0],[1,1],[-.4,0],[-2.3,1],[-2.9,0],[-5.6,0],[-8.4,1],[-9.4,0]]){
  // The first free floor spot going in from the screen at the platform edge.
  const x=[-3.75,-3.45,-3.15].find(x=>Math.abs(support(x,.1,z,.3))<.05&&open(x,.1,z)&&open(x,.4,z))
  if(x===undefined)continue
  const P=plant('tuft',new V(x,0,z));soil(x,0,z,.16);fern(P,flower,1.15);if(flower)fern(P,0,.8)
 }
}
// ---- Requests queued by the world files.
for(const q of plantReq){
 const {k,x,y,z}=q
 if(k==='crown')crown(x,y,z,q.r,q.limb)
 else if(k==='base'){const P=plant('trunk',new V(x,y,z));footing(P,x,y,z,q.r);for(let i=0;i<5;i++)shrub(x+cos(i*1.3)*.55,y,z+sin(i*1.3)*.55,between(.3,.6),between(.35,.6))}
 else if(k==='curtain')curtain(q.x,q.z,q.x1,q.z1,y,q.len,q.size)
 else if(k==='hang'){for(let i=0,n=Math.max(3,Math.round(q.w*4));i<n;i++)hang(x+between(-q.w,q.w)*.45,y,z+between(-q.w,q.w)*.45,q.len*between(.55,1.1))}
 else if(k==='face'){ // ivy on a wall face: vines from its top edge down
  for(let u=-q.half;u<=q.half;u+=between(.16,.3)){
   const X=x+q.nz*u+q.nx*.09,Z=z-q.nx*u+q.nz*.09,top=q.yt-between(0,.25)
   if(hit(X-q.nx*.14,top,Z-q.nz*.14,0))vine(X-q.nx*.04,top,Z-q.nz*.04,(q.yt-q.yb)*between(.35,1))
  }
 }else{ // a mass resting about (x,y,z): grow it from the surface under it
  // Moved and resized at random, so the queued spots do not read as planted rows.
  if(R()<.2)continue
  let X=x+between(-1.4,1.4),Z=z+between(-2.8,2.8),base=support(X,y+.1,Z,q.depth??1)
  if(base===undefined){X=x;Z=z;base=support(X,y+.1,Z,q.depth??1)}
  if(base===undefined)continue
  const f=R()<.22?between(1.5,2.3):between(.45,1.15)
  const h=Math.min(2.6,Math.max(.3,(q.h+(y-base))*f)),w=q.w*f*between(.7,1.4)
  if(Math.max(w,h)<.7)tuft(X,base,Z,h)
  else if(!shrub(X,base,Z,h,w)&&!shrub(x,base,z,h*.7,w*.7))tuft(X,base,Z,.35)
  else for(let i=Math.floor(between(0,f>1.4?4:2));i>0;i--){const a=R()*6.283,d=w*between(.5,.9);shrub(X+cos(a)*d,base,Z+sin(a)*d,h*between(.3,.65),w*between(.4,.7))}
 }
}

// ---- Station (the passes of world-plants.js): ivy up the platform columns, curtains from the screen-top and roof beams.
for(let z=-3;z>-78;z-=6)for(const x of [0,12]){
 if(z<-10&&R()<.3)continue
 wrap(x,z,.66,.64,0,4.4,[[1,0],[-1,0],[0,1],[0,-1]].filter(()=>R()<.6))
 for(const s of [-1,1])curtain(x+s*.3,z-.3,x+s*.3,z+.3,4.45,between(.6,1.8))
 curtain(x-.36,z-.34,x+.36,z-.34,4.45,between(1.8,3.6),.34,.2);curtain(x-.36,z+.34,x+.36,z+.34,4.45,between(1.8,3.6),.34,.2) // the head of each column is swallowed
}
for(let z=-3;z>-78;z-=6){
 for(const x of [-3.68,3.68,9.32]){if(z!==-3&&R()<.25)continue;const a=z+between(-2,2);curtain(x,a-between(.6,2.2),x,a+between(.6,1.4),4.4,between(1.2,2.8))}
 if(z===-3||R()<.5){const a=between(-3.6,0);curtain(a,z,a+between(1.5,3.5),z,4.5,between(.9,1.8))}
}
for(let z=-9;z>-76;z-=12){const a=between(-3.2,1);curtain(a,z+.14,a+between(1.4,2.6),z+.14,6,between(2.2,3.2))}
for(let x=-7;x<14;x+=3)curtain(x,11,x+between(1,2.6),11,4.5,between(.5,1.4))

// ---- Roof edges and ledges that carry the vine runs: shrubs rooted on the edge, vines spilling over it.
for(const [ax,az,bx,bz,y,drop] of vineRuns){
 const len=Math.hypot(bx-ax,bz-az);if(len<.5)continue
 const ux=(bx-ax)/len,uz=(bz-az)/len
 for(let s=between(0,1.5);s<len;s+=between(1.3,3.2)){
  const x=ax+ux*s,z=az+uz*s
  if(onBed(x,z,y))continue
  const top=support(x,y+.3,z,.8),r=between(.55,1.1)*(drop>2.5?1:.7)
  if(top!==undefined)shrub(x,top,z,r*between(.7,1),r*1.5)
  curtain(x-ux*r*.6,z-uz*r*.6,x+ux*r*.6,z+uz*r*.6,top??y,between(.8,Math.max(1.2,drop*.75)),.36,.19)
 }
}
// ---- Floor cracks: low shrubs out of some of them; along a wall they climb it instead.
for(const list of window.__crackSpots){
 if(R()>.55)continue
 const [x,y,z]=list[Math.floor(R()*list.length)]
 const w=side(x,y+.4,z,.9)
 if(w)climber(w[0]-w[2]*.02,y,w[1]-w[3]*.02,w[2],w[3],between(1.2,2.8),.7)
 const h=w?between(.7,1.4):between(.35,.75)
 if(shrub(x,y,z,h,h*between(.9,1.4)))for(let i=Math.floor(between(0,3));i>0;i--)tuft(x+between(-.6,.6),y,z+between(-.6,.6),between(.2,.45))
}
// ---- Wall and pillar feet: climbers up the face, a shrub beside some of them.
// Solids tagged bath (world-bath.js) are skipped here: each solid spends rand draws, so they would shift every later plant.
for(const o of solids){
 if(o.bath)continue
 const w=o.x1-o.x0,dp=o.z1-o.z0
 for(const y of [0,5,10]){
  if(o.y0>y+.05||o.y1<y+1||o.y1-o.y0<1)continue
  for(let s=R();s<2*(w+dp);s+=2.3){
   if(R()>.34)continue
   const [x,z,nx,nz]=s<w?[o.x0+s,o.z0,0,-1]:s<2*w?[o.x0+s-w,o.z1,0,1]:s<2*w+dp?[o.x0,o.z0+s-2*w,-1,0]:[o.x1,o.z0+s-2*w-dp,1,0]
   if(climber(x,y,z,nx,nz,Math.min(o.y1-y,between(1.2,3.6)),between(.5,.9))&&R()<.5)shrub(x+nx*.4,y,z+nz*.4,between(.5,1.1),between(.6,1))
  }
 }
}
// ---- Floor edges: shrubs rooted at the edge and, on upper floors, vines over it.
for(const [x0,x1,z0,z1,y] of floors){
 if(y<0)continue
 for(const [ax,az,bx,bz,nx,nz] of [[x0,z0,x1,z0,0,-1],[x0,z1,x1,z1,0,1],[x0,z0,x0,z1,-1,0],[x1,z0,x1,z1,1,0]]){
  const len=Math.hypot(bx-ax,bz-az)
  for(let s=between(0,1.5);s<len;s+=between(.9,3.6)){
   const x=ax+(bx-ax)*s/len,z=az+(bz-az)*s/len
   if(support(x+nx*.35,y+.02,z+nz*.35,.1)!==undefined||onBed(x,z,y)||sin(x*.53+z*.17)+sin(z*.41-x*.23)<.25||R()>.8)continue
   const h=R()<.25?between(1.3,2.4):between(.3,1),o=between(.25,2),u=between(-.8,.8)
   if(!shrub(x-nx*o+nz*u,y,z-nz*o-nx*u,h,h*between(.8,1.7)))continue
   if(y>1){const e=between(.3,.8);curtain(x+nz*e+nx*.06,z-nx*e+nz*.06,x-nz*e+nx*.06,z+nx*e+nz*.06,y-.1,between(.8,2.4))}
  }
 }
}
// ---- Posts and columns: climbers from the floor to the head, and vines from whatever the head carries.
for(const o of solids){
 if(o.bath)continue
 const w=o.x1-o.x0,dp=o.z1-o.z0,h=o.y1-o.y0
 if(w>1.3||dp>1.3||h<3||h>8||R()>.5)continue
 const x=(o.x0+o.x1)/2,z=(o.z0+o.z1)/2
 if(onBed(x,z,o.y0))continue
 wrap(x,z,w,dp,o.y0,h-.1,[[1,0],[-1,0],[0,1],[0,-1]].filter(()=>R()<.5))
 for(const s of [-1,1])curtain(x-w/2,z+s*(dp/2+.03),x+w/2,z+s*(dp/2+.03),o.y1-.2,between(.6,1.6))
}
// ---- Roof beams: thick curtains hung from stretches of the long beams over the terminal and platforms.
for(const [x0,x1,y0,y1,z0,z1] of pvBoxes){
 if(bathBox([x0,x1,y0,y1,z0,z1]))continue
 const w=x1-x0,dp=z1-z0
 if(y0<3.8||y0>18||y1-y0>.45||Math.min(w,dp)>.45||Math.max(w,dp)<5||x1<-105||x0>20||z1<-80||z0>70)continue
 const L=Math.max(w,dp)
 for(let s=between(0,22);s<L-1;s+=between(14,34)){
  const e=Math.min(L,s+between(1.4,3.4))
  if(w>dp)curtain(x0+s,(z0+z1)/2,x0+e,(z0+z1)/2,y0,between(1.6,3.6))
  else curtain((x0+x1)/2,z0+s,(x0+x1)/2,z0+e,y0,between(1.6,3.6))
 }
}
// ---- The observation bath (world-bath.js). Plants of the rest of the world that would stand in it are taken out after their draws,
// then the bath's own solids and boxes are indexed and its plants grown; these draws come last, so nothing else moves.
for(const L of cells.values()){const m=L.m,c=L.c,n=m.length/16;let w=0
 for(let i=0;i<n;i++){if(nearBath(m[i*16+12],m[i*16+13],m[i*16+14]))continue
  if(w!==i){for(let k=0;k<16;k++)m[w*16+k]=m[i*16+k];for(let k=0;k<3;k++)c[w*3+k]=c[i*3+k]}
  w++}
 m.length=w*16;c.length=w*3}
for(const o of solids)if(o.bath)index(boxGrid,[o.x0,o.x1,o.y0,o.y1,o.z0,o.z1])
for(const b of pvBoxes)if(bathBox(b))index(boxGrid,b)
bathPlant({shrub,tuft,climber,curtain,seg,plant,footing,crown})
// ---- The train, and ferns and flowers. Their own draws, after everything else, so no earlier plant moves.
trainIvy()
undergrowth()
let triangles=0
const tc=new T.Color()
for(const [key,L] of cells){
 const n=L.m.length/16,[kind,,,lod]=key.split(','),[g,m,cast]=kinds[kind],mesh=new T.InstancedMesh(g,m,n)
 mesh.instanceMatrix.array.set(L.m)
 for(let i=0;i<n;i++){tc.setRGB(L.c[i*3],L.c[i*3+1],L.c[i*3+2]);mesh.setColorAt(i,tc)}
 mesh.name='plant-'+kind;mesh.castShadow=cast&&lod==='0';mesh.receiveShadow=true
 mesh.layers.set(1) // the main camera sees layer 1; the water reflection pass does not
 if(lod==='1')mesh.userData.far=FAR
 scene.add(mesh);cullBy(mesh)
 triangles+=n*(g.index?g.index.count:g.attributes.position.count)/3
}
window.__growth={plants:plants.length,...count,triangles,meshes:cells.size}
console.info('growth:',JSON.stringify(window.__growth))
for(const P of plants)P.segs.length=P.sprigs.length=0 // only needed while growing; free the memory
}
