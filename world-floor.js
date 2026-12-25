// Ground cover and hanging vines: jagged cracks, ragged moss mats, grass rooted in the cracks, and vine curtains.
// Built as its own meshes (not the plant instance batches), with its own PRNG so the world rand() sequence is not touched.
// Sizes and densities are estimates.
// Called once from game.js, after every world file has loaded, so the boxes and floors pushed by world-za001.js and world-t2.js are included.
window.buildFloorCover=()=>{
let seed=9127
const R=()=>{seed=(Math.imul(1103515245,seed)+12345)>>>0;return seed/4294967296}
const between=(a,b)=>a+R()*(b-a)
// Spatial index for floors and solids: a 4 m grid. Each entry is registered in every cell its box touches, grown by 1 m,
// so any query point within 1 m of the box finds it. Every predicate below keeps its original test; the grid only limits the candidates.
// Margins used by the callers are at most .3 m, so the index is exact.
const GRID=4,cellKey=(cx,cz)=>cx+','+cz
// The index covers list[0..done); sync() adds any entries pushed since the last call, so later pushes are never missed.
function gridOf(list,box){
 const g=new Map();let done=0
 const add=o=>{
  const [x0,x1,z0,z1]=box(o)
  for(let cx=Math.floor((x0-1)/GRID);cx<=Math.floor((x1+1)/GRID);cx++)for(let cz=Math.floor((z0-1)/GRID);cz<=Math.floor((z1+1)/GRID);cz++){
   const k=cellKey(cx,cz);if(!g.has(k))g.set(k,[]);g.get(k).push(o)
  }
 }
 return {g,sync(){for(;done<list.length;done++)add(list[done])}}
}
const nearby=(idx,x,z)=>{idx.sync();return idx.g.get(cellKey(Math.floor(x/GRID),Math.floor(z/GRID)))||[]}
const floorGrid=gridOf(floors,f=>[f[0],f[1],f[2],f[3]]),solidGrid=gridOf(solids,o=>[o.x0,o.x1,o.z0,o.z1])
const onFloor=(x,z,y,m=0)=>!(Math.abs(y-5)<.01&&inArrivalHole(x,z,m))&&nearby(floorGrid,x,z).some(f=>Math.abs(f[4]-y)<.01&&x>f[0]+m&&x<f[1]-m&&z>f[2]+m&&z<f[3]-m)
const onBed=(x,z,y)=>y>-.1&&y<3&&z<1&&onTrack(x)
const blocked=(x,y,z,r=.02)=>nearby(solidGrid,x,z).some(o=>o.y1>y+.03&&o.y0<y+.3&&x>o.x0-r&&x<o.x1+r&&z>o.z0-r&&z<o.z1+r)
// Triangles collected per 32 m chunk, so off-screen chunks are culled.
const colorCache=new Map()
function colorOf(hex){let c=colorCache.get(hex);if(!c){c=new T.Color(hex);colorCache.set(hex,c)}return c}
function collector(){
 const parts=new Map()
 return {
  tri(a,b,c,ca,uv){
   const k=Math.floor(a[0]/32)+','+Math.floor(a[2]/32)
   if(!parts.has(k))parts.set(k,{p:[],c:[],u:[]})
   const t=parts.get(k);t.p.push(...a,...b,...c)
   if(ca){const col=colorOf(ca);for(let i=0;i<3;i++)t.c.push(col.r,col.g,col.b)}
   if(uv)t.u.push(...uv[0],...uv[1],...uv[2])
  },
  build(mat,cast,up){
   for(const t of parts.values()){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(t.p,3))
    if(t.c.length)g.setAttribute('color',new T.Float32BufferAttribute(t.c,3))
    if(t.u.length)g.setAttribute('uv',new T.Float32BufferAttribute(t.u,2))
    if(up)g.setAttribute('normal',new T.Float32BufferAttribute(t.p.map((v,i)=>i%3===1?1:0),3))
    else g.computeVertexNormals()
    g.computeBoundingSphere()
    const m=new T.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;scene.add(m);cullBy(m)
   }
  }
 }
}
// --- Cracks: a zig-zag soil gap with thin broken slab lips raised along parts of it, and side branches.
const gaps=collector(),spots=[] // spots: points inside a crack [x,y,z]
function quad(col,a,b,c,d,color){col.tri(a,b,c,color);col.tri(a,c,d,color)}
function crackLine(x,z,y,dir,len,width,depth){
 const pts=[];let off=0
 const n=Math.max(3,Math.ceil(len/.13)),ux=cos(dir),uz=sin(dir)
 for(let i=0;i<=n;i++){
  off=off*.7+between(-.075,.075)
  const s=len*i/n,px=x+ux*s-uz*off,pz=z+uz*s+ux*off
  if(!onFloor(px,pz,y,.03)||onBed(px,pz,y))break
  const w=width*Math.pow(Math.max(0,sin(pi*(depth?i/n*.85+.15:(i+.4)/(n+.8)))),.6)*between(.45,1.35)*(depth?1-i/n:1)
  pts.push([px,pz,w])
 }
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l
  const P=(p,o,h)=>[p[0]+nx*o,y+h,p[1]+nz*o]
  quad(gaps,P(a,-a[2],.004),P(a,a[2],.004),P(b,b[2],.004),P(b,-b[2],.004),R()<.5?0x211f15:0x2a281a)
  for(const s of [-1,1]){
   if(R()<.55)continue
   const h=between(.006,.022),e=between(.025,.075),ai=P(a,s*a[2],h*between(.3,1)),bi=P(b,s*b[2],h),ao=P(a,s*(a[2]+e),.003),bo=P(b,s*(b[2]+e*between(.2,1)),.003)
   const top=R()<.5?0x66665a:0x57574c
   if(s>0){quad(gaps,ai,ao,bo,bi,top);quad(gaps,P(a,a[2],.003),ai,bi,P(b,b[2],.003),0x3d3b2e)}
   else{quad(gaps,ai,bi,bo,ao,top);quad(gaps,P(a,-a[2],.003),P(b,-b[2],.003),bi,ai,0x3d3b2e)}
  }
  spots.push([(a[0]+b[0])/2,y,(a[1]+b[1])/2])
  if(depth<1&&R()<.16)crackLine(b[0],b[1],y,dir+(R()<.5?-1:1)*between(.6,1.3),between(.25,.9),b[2]*.7,depth+1)
 }
}
const crackSpots=[] // one list per crack
// Further long fractures across the slabs, about one per 45 square metres of floor, so no open stretch stays bare.
const extra=[]
for(const [x0,x1,z0,z1,y] of floors){
 if(y<0)continue
 for(let i=Math.round((x1-x0)*(z1-z0)/45*G);i>0;i--){
  const x=between(x0+.6,x1-.6),z=between(z0+.6,z1-.6),l=between(1.2,3.6)
  extra.push(R()<.5?[x-l/2,x+l/2,z-.05,z+.05,y]:[x-.05,x+.05,z-l/2,z+l/2,y])
 }
}
for(const [x0,x1,z0,z1,y] of [...cracks,...extra]){
 const along=z1-z0>=x1-x0,len=(along?z1-z0:x1-x0)*between(1.05,1.4),dir=(along?pi/2:0)+between(-.45,.45)
 const from=spots.length
 crackLine((x0+x1)/2-cos(dir)*len/2,(z0+z1)/2-sin(dir)*len/2,y,dir,len,between(.018,.042),0)
 if(spots.length>from)crackSpots.push(spots.slice(from))
}
gaps.build(new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide}),false)

// --- Moss: flat mats with ragged, speckled, soft edges (alpha texture, 2x2 variants).
const mossMap=texture(512,512,c=>{
 for(let v=0;v<4;v++){
  const cx=128+256*(v%2),cy=128+256*Math.floor(v/2),lobes=[]
  for(let i=0;i<14;i++){const a=R()*6.283,d=R()*88;lobes.push([cx+cos(a)*d,cy+sin(a)*d*.7,between(10,36)])}
  for(let i=0;i<2600;i++){
   const L=lobes[i%lobes.length],a=R()*6.283,d=Math.pow(R(),.65)*L[2]*1.25,px=L[0]+cos(a)*d,py=L[1]+sin(a)*d
   if(Math.abs(px-cx)>120||Math.abs(py-cy)>120)continue
   const edge=d/(L[2]*1.25)
   c.globalAlpha=edge>.7?between(.35,.8):between(.7,1)
   c.fillStyle=['#2f3a20','#3d4a27','#4a552d','#55592f','#28321e','#626238'][Math.floor(R()*6)]
   c.beginPath();c.arc(px,py,between(1.2,edge>.7?3:6),0,6.283);c.fill()
  }
 }
 c.globalAlpha=1
})
const moss=collector()
let mossCount=0
function mat(x,y,z,r){
 if(!onFloor(x,z,y,.02)||onBed(x,z,y))return
 // Shrink so the mat stays on the floor it rests on.
 while(r>.08&&!onFloor(x,z,y,r))r*=.75
 const a=R()*6.283,rx=r*between(.7,1.5),rz=r*between(.55,1),h=y+.006+R()*.006
 const P=(u,v)=>[x+cos(a)*u*rx-sin(a)*v*rz,h,z+sin(a)*u*rx+cos(a)*v*rz]
 const i=Math.floor(R()*4),u0=(i%2)*.5,v0=Math.floor(i/2)*.5,U=[u0,v0],W=[u0+.5,v0],X=[u0+.5,v0+.5],Y=[u0,v0+.5]
 moss.tri(P(-1,-1),P(1,1),P(1,-1),null,[U,X,W]);moss.tri(P(-1,-1),P(-1,1),P(1,1),null,[U,Y,X]);mossCount++
}
// --- Grass: tufts of thin bent blades whose bases all sit on the floor point (3 shapes).
function tuftGeometry(blades){
 const p=[],c=[],lo=new T.Color(0x23291a),hues=[0x66704a,0x55643c,0x746c48,0x4b5c38].map(h=>new T.Color(h))
 for(let i=0;i<blades;i++){
  const a=R()*6.283,r=R()*.35,h=between(.45,1),lean=between(.1,.75)*h,w=between(.022,.045),col=hues[Math.floor(R()*4)]
  const bx=cos(a)*r*.4,bz=sin(a)*r*.4,sx=-sin(a)*w,sz=cos(a)*w,mid=col.clone().lerp(lo,.4)
  const A=[bx-sx,0,bz-sz],B=[bx+sx,0,bz+sz],C=[bx+cos(a)*lean*.35+sx*.65,h*.65,bz+sin(a)*lean*.35+sz*.65],D=[bx+cos(a)*lean*.35-sx*.65,h*.65,bz+sin(a)*lean*.35-sz*.65],E=[bx+cos(a)*lean,h*between(.82,1),bz+sin(a)*lean]
  for(const [v,k] of [[A,lo],[B,lo],[C,mid],[A,lo],[C,mid],[D,mid],[D,mid],[C,mid],[E,col]]){p.push(...v);c.push(k.r,k.g,k.b)}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(p.map((v,i)=>i%3===1?1:0),3))
 return g
}
const tuftShapes=[tuftGeometry(22),tuftGeometry(30),tuftGeometry(16)],tufts=new Map()
function tuft(x,y,z,s){
 if(onBed(x,z,y)||blocked(x,y,z,.05))return
 const k=Math.floor(R()*3),key=k+','+Math.floor(x/32)+','+Math.floor(z/32)
 if(!tufts.has(key))tufts.set(key,[])
 dummy.position.set(x,y-.004,z);dummy.rotation.set(0,R()*6.283,0);dummy.scale.set(s*between(.75,1.05),s*between(.7,1.2),s*between(.75,1.05));dummy.updateMatrix()
 tufts.get(key).push(dummy.matrix.clone())
}
// Cracks: moss creeps along them, and grass grows in clumps out of the gap.
for(const list of crackSpots){
 for(const [x,y,z] of list)if(R()<.4)mat(x+between(-.1,.1),y,z+between(-.1,.1),between(.1,.36))
 for(let k=Math.floor(between(1,3.6));k>0;k--){
  const i=Math.floor(R()*list.length),s=between(.18,.46)
  for(let j=Math.floor(between(3,8));j>0;j--){const q=list[Math.min(list.length-1,i+j-1)];tuft(q[0]+between(-.012,.012),q[1],q[2]+between(-.012,.012),s*between(.55,1.1))}
  mat(list[i][0],list[i][1],list[i][2],between(.22,.5))
 }
}
// Walls, pillars and counters: moss and a few tufts in the joint where they meet the floor.
function foot(x,y,z){
 if(!onFloor(x,z,y,.02)||blocked(x,y,z,0))return
 mat(x,y,z,between(.1,.34))
 if(R()<.2)for(let j=0;j<3;j++)tuft(x+between(-.07,.07),y,z+between(-.07,.07),between(.09,.24))
}
for(const o of solids){
 const w=o.x1-o.x0,d=o.z1-o.z0
 for(const y of [0,5,10]){
  if(o.y0>y+.05||o.y1<y+.4||o.y1-o.y0<.4)continue
  for(let s=R();s<w;s+=.55)for(const z of [o.z0-.07,o.z1+.07])if(R()<.3)foot(o.x0+s,y,z)
  for(let s=R();s<d;s+=.55)for(const x of [o.x0-.07,o.x1+.07])if(R()<.3)foot(x,y,o.z0+s)
 }
}
// Joints along both sides of the arrivals link, under the stair flanks (z 28 +/- 2.7).
for(let x=-36.6;x<-17.2;x+=.45)for(const z of [25.35,30.65])if(R()<.6){mat(x,0,z,between(.16,.42));mat(x+between(-.3,.3),0,z+between(-.12,.12),between(.08,.2));if(R()<.3)for(let j=0;j<4;j++)tuft(x+between(-.1,.1),0,z+between(-.05,.05),between(.14,.38))}
// Round columns of the arrival hall and gallery (not in `solids`).
const columns=[]
for(const z of [-2,10,20,36,46,58])for(const x of [-42,-63])columns.push([x,z,.4])
for(const z of [9,18,38,47])for(const x of [-73,-87])columns.push([x,z,.46])
for(const [x,z,r] of columns)for(let i=0;i<14;i++){const a=R()*6.283,d=r+between(0,.3);mat(x+cos(a)*d,0,z+sin(a)*d,between(.12,.32));if(i<5)tuft(x+cos(a)*(r+.04),0,z+sin(a)*(r+.04),between(.12,.3))}
// Wooden deck: grass in the gaps between planks (plank top y=10, gap every 0.5 m).
for(let i=0;i<150*G;i++){
 const x=-89.5-Math.floor(R()*598)*.5,z=R()<.6?(R()<.5?between(21.3,23.5):between(32.5,34.7)):between(23,33),s=between(.14,.34)
 for(let j=0;j<4;j++)tuft(x+.01,10,z+j*between(.03,.09),s*between(.6,1.1))
}

// --- Vine curtains: a continuous sheet of strands along each run, with an uneven lower edge.
const vineMap=texture(512,512,c=>{
 function leaf(x,y,r,col){
  for(const dx of [-512,0,512]){
   c.save();c.translate(x+dx,y);c.rotate(between(-1,1));c.fillStyle=col
   c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r*1.2,r*.2,-r*.7,-r,0,-r*.5);c.bezierCurveTo(r*.7,-r,r*1.2,r*.2,0,r);c.fill();c.restore()
  }
 }
 const cols=['#1f2a1a','#2b3822','#36452a','#425030','#4d5532','#565838']
 for(let i=0;i<74;i++){
  const x=(i+R())*512/74,end=between(.3,1)*504,phase=R()*6
  for(let y=0;y<end;y+=6){
   const t=y/end,px=x+sin(y*.025+phase)*9
   c.fillStyle='#2c3320';c.fillRect(px-1,y,4,7)
   for(let j=0;j<2;j++)leaf(px+between(-14,14)*(1.15-t*.6),y+between(-4,4),between(6,14)*(1.1-t*.45),cols[Math.floor(R()*6)])
  }
 }
 for(let i=0;i<900;i++)leaf(R()*512,between(4,70)*R()+6,between(7,15),cols[Math.floor(R()*5)])
})
vineMap.wrapS=T.RepeatWrapping
const vines=collector()
const knots=Array.from({length:997},R)
const noise=s=>{const i=Math.floor(s),f=s-i,a=knots[((i%997)+997)%997],b=knots[(((i+1)%997)+997)%997];return a+(b-a)*f*f*(3-2*f)}
// Lowest point a curtain may reach: 2.5 m above any floor below the edge, and above any solid under it.
function lowest(x,z,y){
 let low=-1
 for(const f of nearby(floorGrid,x,z))if(x>f[0]-.3&&x<f[1]+.3&&z>f[2]-.3&&z<f[3]+.3&&f[4]<y-1)low=Math.max(low,f[4]+2.5)
 for(const o of nearby(solidGrid,x,z))if(o.y1<y-.5&&x>o.x0-.1&&x<o.x1+.1&&z>o.z0-.1&&z<o.z1+.1)low=Math.max(low,o.y1+.05)
 return low
}
vineRuns.forEach(([ax,az,bx,bz,y,drop,gap],run)=>{
 const len=Math.hypot(bx-ax,bz-az);if(len<.5)return
 const ux=(bx-ax)/len,uz=(bz-az)/len,n=Math.ceil(len/.3)
 // Layers 3 and 4 widen each run into a band; they are after the others, so the drip draws (layer 0 only) keep their order.
  for(const [layer,off,scale] of [[0,0,1],[1,.17,.62],[2,-.15,.42],[3,.36,.7],[4,-.34,.56]]){
  let prev=null
  for(let i=0;i<=n;i++){
   const s=len*i/n,q=s+run*17.3
   // Broad swells and short tatters; thin stretches where part of the growth has fallen away.
   const bare=noise(q*.21+91)<gap*1.6
   const L=drop*scale*(.12+.62*noise(q*.34+layer*31)**1.6+.26*noise(q*1.9+layer*7))*Math.min(1,.3+s,.3+len-s)*(bare?.12:1)
   const o=off+(noise(q*.8+layer*13)-.5)*.34
   const x=ax+ux*s-uz*o,z=az+uz*s+ux*o
   const top=y+(noise(q*1.3+5)-.5)*.14,bottom=Math.max(lowest(x,z,y),top-L)
   const cur={x,z,top,bottom,u:q/2.6+layer*.37,v:1-Math.min(1,.35+(top-bottom)/2.2)}
   if(prev){
    const A=[prev.x,prev.top,prev.z],B=[x,top,z],C=[x,bottom,z],D=[prev.x,prev.bottom,prev.z]
    vines.tri(A,B,C,null,[[prev.u,1],[cur.u,1],[cur.u,0]]);vines.tri(A,C,D,null,[[prev.u,1],[cur.u,0],[prev.u,0]])
   }
   // Water drips from the growth: moss gathers on the floor below.
   if(layer===0&&!bare&&R()<.12){
    for(const fy of [10,5,0])if(fy<y-2&&onFloor(x,z,fy)){mat(x+between(-.4,.4),fy,z+between(-.4,.4),between(.12,.42));break}
   }
   prev=cur
  }
 }
})
moss.build(new T.MeshStandardMaterial({map:mossMap,color:0xb4bba0,roughness:1,transparent:true,alphaTest:.06,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),false,true)
// Up-normals on purpose: the curtains take the flat-top light, which keeps them muted and even against the grey mist (same as moss).
vines.build(new T.MeshStandardMaterial({map:vineMap,color:0x8e9880,roughness:.9,alphaTest:.4,side:T.DoubleSide}),true,true)
const tuftMat=new T.MeshStandardMaterial({vertexColors:true,color:0xc8cdb8,roughness:.9,side:T.DoubleSide})
for(const [key,list] of tufts){
 const mesh=new T.InstancedMesh(tuftShapes[+key.split(',')[0]],tuftMat,list.length)
 list.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.receiveShadow=true;scene.add(mesh);cullBy(mesh)
}
// --- Thick masses: dome clumps, instanced by 32 m chunk, for floor thickets and roof-edge canopies.
// Own PRNG (R2), so the crack, moss and curtain draws above are unchanged. Each shape is a dome with a ragged rim, dark muted greens (estimates).
const R2=(()=>{let s=5531;return()=>{s=(Math.imul(1103515245,s)+12345)>>>0;return s/4294967296}})()
const b2=(a,b)=>a+R2()*(b-a)
const massBase=[0x26321f,0x2f3d26,0x354529].map(h=>new T.Color(h)),massTop=new T.Color(0x4a5833)
function domeGeometry(){
 const rings=4,seg=9,P=[],p=[],c=[]
 for(let i=0;i<=rings;i++){
  const phi=i/rings*pi/2,rr=Math.cos(phi),yy=Math.sin(phi)*.85,row=[]
  for(let j=0;j<seg;j++){
   const a=j/seg*2*pi,k=rr*b2(.82,1.12)
   row.push({v:[cos(a)*k,yy,sin(a)*k],c:massBase[j%3].clone().lerp(massTop,Math.min(1,i/rings*.7))})
  }
  P.push(row)
 }
 const tri=(a,b,d)=>{for(const q of [a,b,d]){p.push(...q.v);c.push(q.c.r,q.c.g,q.c.b)}}
 for(let i=0;i<rings;i++)for(let j=0;j<seg;j++){
  const a=P[i][j],b=P[i][(j+1)%seg],d=P[i+1][j],e=P[i+1][(j+1)%seg]
  tri(a,d,b);tri(b,d,e)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.computeVertexNormals()
 return g
}
const massShapes=[domeGeometry(),domeGeometry(),domeGeometry()],massMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,color:0x6d7860,side:T.DoubleSide})
const massBatches=new Map()
// One clump: shape k, radius s, height hgt, sitting on (x,y,z). The base sinks slightly so the rim meets the surface.
function mass(k,x,y,z,s,hgt,tilt=0){
 const key=k+','+Math.floor(x/32)+','+Math.floor(z/32)
 if(!massBatches.has(key))massBatches.set(key,[])
 dummy.position.set(x,y,z);dummy.rotation.set(tilt*b2(-1,1),R2()*6.283,tilt*b2(-1,1));dummy.scale.set(s,hgt,s*b2(.8,1.1));dummy.updateMatrix()
 massBatches.get(key).push(dummy.matrix.clone())
}
// Floor thickets: each crack gets a few clumps on its line, so the cover grows out of the gap. Off the tracks and clear of solids.
let thickets=0
for(const list of crackSpots){
 if(R2()>.8)continue
 for(let n=Math.round(b2(2,4));n>0;n--){
  const q=list[Math.floor(R2()*list.length)],x=q[0]+b2(-.25,.25),z=q[2]+b2(-.25,.25),y=q[1]
  if(!onFloor(x,z,y,.1)||onBed(x,z,y)||blocked(x,y,z,.1))continue
  mass(Math.floor(R2()*3),x,y-.01,z,b2(.4,.72),b2(.34,.62));thickets++
 }
}
// Roof-edge canopies: clumps on top of the full roof edges (drop 3.8 or more; bay runs are 3.2 and are skipped), with the vine curtains hanging below.
let canopies=0
for(const [ax,az,bx,bz,y,drop] of vineRuns){
 if(drop<3.8)continue
 const len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len
 for(let s=b2(0,2);s<len;s+=b2(2.6,4.2)){
  if(R2()<.25)continue
  mass(Math.floor(R2()*3),ax+ux*s,y-.08,az+uz*s,b2(.9,1.35),b2(.5,.85),.15);canopies++
 }
}
let massTris=0,massInst=0
for(const [key,list] of massBatches){
 const k=+key.split(',')[0],mesh=new T.InstancedMesh(massShapes[k],massMat,list.length)
 list.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.receiveShadow=true;scene.add(mesh);cullBy(mesh)
 massTris+=list.length*massShapes[k].attributes.position.count/3;massInst+=list.length
}
// Counts for the review: instances and triangles of the thick masses (the per-instance triangles are shape-only, so this is the total drawn).
window.__massStats={thickets,canopies,instances:massInst,triangles:massTris,shapeTris:massShapes.map(g=>g.attributes.position.count/3)}
// Test hook: the grid-backed predicates, read by the grid check (scratchpad script). No game logic uses it.
window.__floorProbe={onFloor,blocked,lowest,onBed}
}
