// Leafy plant masses: canopy clumps on roof edges and ledges with vine curtains under them, and thickets out of the floor cracks
// and wall feet. Every mass is many small alpha-cut leaf cards (no solid shells), instanced per 32 m cell and distance-culled.
// Own PRNG, so the shared rand() sequence is unchanged. No collision is added, so walk routes are unchanged.
// Sizes and densities are estimates. Called from game.js after buildFloorCover().
window.buildGrowth=()=>{
let seed=51877
const R=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const between=(a,b)=>a+R()*(b-a)
const {onFloor,blocked,lowest,onBed}=window.__floorProbe
// Leaf spray: a few pointed leaves on short twigs, with gaps between them so the card edge stays ragged.
const sprayMap=texture(256,256,c=>{
 const cols=['#516a37','#66803f','#3e5832','#7b8a4c','#58713a','#707844']
 for(let i=0;i<52;i++){
  const a=i*2.4+R(),d=Math.sqrt(R())*86,x=128+cos(a)*d,y=128+sin(a)*d,l=between(30,46),w=l*between(.38,.54)
  c.strokeStyle='#3b3c28';c.lineWidth=2;c.beginPath();c.moveTo(128,128);c.quadraticCurveTo(128,y,x,y);c.stroke()
  c.save();c.translate(x,y);c.rotate(a+between(-.8,.8))
  c.fillStyle=cols[Math.floor(R()*6)];c.beginPath();c.moveTo(-l*.2,0);c.quadraticCurveTo(l*.2,-w,l*.8,0);c.quadraticCurveTo(l*.2,w,-l*.2,0);c.fill()
  c.strokeStyle='#8a9164';c.lineWidth=1.2;c.beginPath();c.moveTo(-l*.2,0);c.lineTo(l*.6,0);c.stroke();c.restore()
 }
})
const mat=new T.MeshLambertMaterial({map:sprayMap,vertexColors:true,alphaTest:.36,side:T.DoubleSide,color:0xb9c2a8,emissive:0x2a3324,emissiveMap:sprayMap})
// Card normals point out of the mass. Without this the back faces flip them inward and the far side of each mass turns black.
mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
function geometry(cards){
 const p=[],n=[],u=[],c=[]
 for(const {at,out,size,shade} of cards){
  // Card plane faces roughly outward, tilted and spun at random.
  const f=out.clone().add(new V(between(-.8,.8),between(-.3,.9),between(-.8,.8))).normalize()
  const s=new V().crossVectors(f,Math.abs(f.y)>.9?new V(1,0,0):up).normalize().applyAxisAngle(f,R()*6.283)
  const t=new V().crossVectors(f,s),nm=out.clone().multiplyScalar(.7).add(up).normalize()
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>at.clone().addScaledVector(s,a*size/2).addScaledVector(t,b*size/2))
  for(const i of [0,1,2,0,2,3]){p.push(q[i].x,q[i].y,q[i].z);n.push(nm.x,nm.y,nm.z);u.push(i===1||i===2?1:0,i>1?1:0);c.push(shade,shade,shade*.94)}
 }
 const g=new T.BufferGeometry()
 for(const [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 return g
}
// Canopy clump: radius 1 around the origin (its resting point), built from uneven lobes with sprigs sticking out; some leaves droop below.
function clump(){
 const cards=[],lobes=[[new V(0,.3,0),.6]]
 for(let i=0;i<6;i++){const a=i*1.05+R()*.6,d=between(.35,.75);lobes.push([new V(cos(a)*d,between(0,.55),sin(a)*d),between(.25,.45)])}
 for(let i=0;i<170;i++){
  const [o,r]=lobes[i%lobes.length],dir=new V(between(-1,1),between(-.7,1),between(-1,1)).normalize(),k=i%11===0?between(1.2,1.55):between(.55,1.05)
  const at=o.clone().addScaledVector(dir,r*k)
  if(at.y<-.25)at.y=between(-.25,.05)
  cards.push({at,out:dir,size:between(.32,.48),shade:Math.min(1.12,.55+Math.max(0,at.y)*.55+(k-.55)*.25)})
 }
 return geometry(cards)
}
// Thicket: rooted at y 0, about 1 wide and 1 tall, several leaning shoots, dense at the foot and open at the tips.
function thicket(){
 const cards=[]
 for(let s=0;s<9;s++){
  const a=s*2.4+R(),lean=between(.1,.5),h=s<2?between(.8,1):between(.3,.75)
  for(let i=0;i<14;i++){
   const t=(i+R())/14,w=.22*(1-t*.6)
   const at=new V(cos(a)*lean*t+between(-w,w),h*t*(1.15-.15*t)+.05,sin(a)*lean*t+between(-w,w))
   cards.push({at,out:new V(cos(a),.4,sin(a)).normalize(),size:between(.23,.36)*(1-t*.35),shade:.5+at.y*.6})
  }
 }
 return geometry(cards)
}
// Curtain: strands of leaves hanging from y 0 to y -1, across x -.5 .. .5.
function curtain(){
 const cards=[]
 for(let s=0;s<9;s++){
  const x=(s+R())/9-.5,len=s%3===0?between(.8,1):between(.25,.7),ph=R()*6,z=between(-.07,.07)
  const n=Math.ceil(len*24)
  for(let i=0;i<n;i++){
   const t=i/n
   cards.push({at:new V(x+sin(t*5+ph)*.05+between(-.04,.04),-len*t,z+between(-.05,.05)),out:new V(0,0,i%2?1:-1),size:between(.15,.25)*(1-t*.45),shade:.95-t*.3})
  }
 }
 return geometry(cards)
}
const shapesOf={clump:[clump(),clump(),clump(),clump()],thicket:[thicket(),thicket(),thicket(),thicket()],curtain:[curtain(),curtain(),curtain()]}
const cells=new Map(),count={clump:0,thicket:0,curtain:0},d=new T.Object3D()
function add(kind,x,y,z,sx,sy,sz,yaw){
 const v=Math.floor(R()*shapesOf[kind].length),key=kind+','+v+','+Math.floor(x/32)+','+Math.floor(z/32)
 if(!cells.has(key))cells.set(key,[])
 d.position.set(x,y,z);d.rotation.set(0,yaw,0);d.scale.set(sx,sy,sz);d.updateMatrix()
 const col=new T.Color().setHSL(between(.2,.27),between(.04,.2),between(.62,.82))
 cells.get(key).push([d.matrix.clone(),col]);count[kind]++
}
// Room for a box of half width r from y0 to y1: no solid (walls, pillars, trains) inside it.
const free=(x,z,y0,y1,r)=>!solids.some(o=>o.x0<x+r&&o.x1>x-r&&o.z0<z+r&&o.z1>z-r&&o.y0<y1&&o.y1>y0)
// ---- Canopy clumps along the real roof edges and ledges that carry the vine runs, each with curtains under it.
for(const [ax,az,bx,bz,y,drop] of vineRuns){
 const len=Math.hypot(bx-ax,bz-az);if(len<.5)continue
 const ux=(bx-ax)/len,uz=(bz-az)/len,yaw=Math.atan2(-uz,ux)
 for(let s=between(0,2.5);s<len;s+=between(1.3,3.8)){
  const x=ax+ux*s,z=az+uz*s
  if(onBed(x,z,y))continue
  const r=between(.55,1.15)*(drop>2.5?1:.7),low=lowest(x,z,y)
  // Headroom: the underside of the clump stays above a walker (lowest() is 2.5 m over any floor below).
  if(y-.25*r<low||!free(x,z,y+.05,y+r*.8,r*.45))continue
  add('clump',x,y,z,r,r*between(.7,1),r,R()*6.283)
  if(R()<.4){const q=r*between(.5,.7),o=between(.7,1.1)*r;if(s+o<len&&free(x+ux*o,z+uz*o,y+.05,y+q,q*.45))add('clump',x+ux*o,y,z+uz*o,q,q,q,R()*6.283)}
  const L=Math.min(y-low,between(.7,Math.max(1,drop*.7)))
  if(L>.35)for(const side of [-1,1]){
   if(R()<.3)continue
   const o=side*r*between(.15,.4),cx=x-uz*o,cz=z+ux*o,w=r*between(1.1,1.7),h=L*between(.6,1)
   if(free(cx,cz,y-h,y-.1,w*.25))add('curtain',cx,y+.08,cz,w,h,w,yaw)
  }
 }
}
// ---- Thickets rooted in floor cracks and at the feet of walls and pillars: tall against something, low in open floor.
const placed=[]
function root(x,y,z,h,w){
 if((window.growthClear||[]).some(c=>c[4]===y&&x>c[0]&&x<c[1]&&z>c[2]&&z<c[3]))return false
 if(!onFloor(x,z,y,.12)||onBed(x,z,y)||blocked(x,y,z,w*.4)||!free(x,z,y+.05,y+h,w*.45))return false
 if(y<6&&y>4&&inArrivalHole(x,z,w*.5))return false
 if(placed.some(p=>p[1]===y&&Math.hypot(p[0]-x,p[2]-z)<(p[3]+w)*.3))return false
 placed.push([x,y,z,w]);add('thicket',x,y-.02,z,w,h,w,R()*6.283);return true
}
const nearWall=(x,y,z)=>solids.some(o=>o.y1>y+.6&&o.y0<y+.2&&x>o.x0-.9&&x<o.x1+.9&&z>o.z0-.9&&z<o.z1+.9)
for(const list of window.__crackSpots){
 if(R()>.8)continue
 const [x,y,z]=list[Math.floor(R()*list.length)]
 const wall=nearWall(x,y,z),h=wall?between(1,1.8):between(.35,.8),w=h*between(1.1,1.7)
 if(root(x,y,z,h,w))for(let i=Math.floor(between(1,4));i>0;i--){const k=between(.35,.7);root(x+between(-w,w)*.7,y,z+between(-w,w)*.7,h*k,w*k*1.2)}
}
for(const o of solids){
 const w=o.x1-o.x0,dp=o.z1-o.z0
 for(const y of [0,5,10]){
  if(o.y0>y+.05||o.y1<y+1||o.y1-o.y0<1)continue
  for(let s=R();s<2*(w+dp);s+=1.3){
   if(R()>.5)continue
   const h=between(.6,1.6),size=h*between(.8,1.2),g=size*.5+.03
   const [x,z]=s<w?[o.x0+s,o.z0-g]:s<2*w?[o.x0+s-w,o.z1+g]:s<2*w+dp?[o.x0-g,o.z0+s-2*w]:[o.x1+g,o.z0+s-2*w-dp]
   if(root(x,y,z,h,size))for(const t of [-1,1]){const k=between(.4,.7),q=t*size*.6;root(x+(s<2*w?q:0),y,z+(s<2*w?0:q),h*k,size*k*1.2)}
  }
 }
}
// ---- Ledges: where a floor ends (no floor just outside), thickets pile up along the edge and, on upper floors, spill over it.
for(const [x0,x1,z0,z1,y] of floors){
 if(y<0)continue
 for(const [ax,az,bx,bz,nx,nz] of [[x0,z0,x1,z0,0,-1],[x0,z1,x1,z1,0,1],[x0,z0,x0,z1,-1,0],[x1,z0,x1,z1,1,0]]){
  const len=Math.hypot(bx-ax,bz-az)
  for(let s=between(0,1.5);s<len;s+=between(1.2,3.4)){
   const x=ax+(bx-ax)*s/len,z=az+(bz-az)*s/len
   if(onFloor(x+nx*.35,z+nz*.35,y,0)||onBed(x,z,y)||R()>.7)continue
   const h=between(.6,1.4),w=h*between(1.1,1.7),px=x-nx*(w*.3+.1),pz=z-nz*(w*.3+.1)
   if(!root(px,y,pz,h,w))continue
   for(let i=0;i<2;i++){const k=between(.4,.7),t=(i?1:-1)*w*.55;root(px-nz*t,y,pz+nx*t,h*k,w*k*1.2)}
   const cx=x+nx*.12,cz=z+nz*.12,L=Math.min(y-lowest(cx,cz,y),between(.8,2.6))
   if(y>1&&L>.5&&free(cx,cz,y-L,y-.1,.2))add('curtain',cx,y+.1,cz,w*1.3,L,w,Math.atan2(nx,nz))
  }
 }
}
// ---- Pillar heads: a canopy wraps the top of many posts and columns and hangs from it, well above head height.
for(const o of solids){
 const w=o.x1-o.x0,dp=o.z1-o.z0,h=o.y1-o.y0
 if(w>1.3||dp>1.3||h<3||h>8||R()>.6)continue
 const x=(o.x0+o.x1)/2,z=(o.z0+o.z1)/2,top=o.y1-between(.45,.9)
 if(onBed(x,z,o.y0))continue
 for(let i=0,a=R()*6.283;i<3;i++,a+=2.1){
  const r=between(.45,.8),px=x+cos(a)*(w/2+r*.4),pz=z+sin(a)*(dp/2+r*.4),py=top-R()*.5
  if(py-r*.3<lowest(px,pz,py)||!free(px,pz,py,py+r*.5,r*.25))continue
  add('clump',px,py,pz,r,r,r,R()*6.283)
  const L=Math.min(py-lowest(px,pz,py),between(.6,1.8))
  if(L>.4&&free(px,pz,py-L,py-.1,.15))add('curtain',px,py,pz,r*1.3,L,r*1.3,Math.atan2(cos(a),sin(a)))
 }
}
let triangles=0
for(const [key,list] of cells){
 const [kind,v]=key.split(','),g=shapesOf[kind][+v],m=new T.InstancedMesh(g,mat,list.length)
 list.forEach(([mx,col],i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,col)})
 m.castShadow=kind==='clump';m.receiveShadow=true;scene.add(m);cullBy(m)
 triangles+=list.length*g.attributes.position.count/3
}
window.__growth={...count,triangles,meshes:cells.size}
console.info('growth:',JSON.stringify(window.__growth))
}
