// Shared interior finishes (world-materials.js), loaded right after world-core.js.
// A small set of procedural materials for the indoor places: polished stone slabs, walnut panelling, aged brass, dark metal,
// leather and carpet. Textures are projected in world space, so slab joints and grain keep one scale on every instanced box;
// boxes can be drawn with rounded edges whose radius stays the same in metres whatever the box size.
// Uses its own PRNG: the shared rand() sequence is not touched. All sizes and colours are estimates (推定).
const MATS={},SHAPE_BEVEL={},finishStats={}
;(function(){
let s=20471
const R=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296},between=(a,b)=>a+R()*(b-a)

// ---- Rounded boxes. position is the plain unit cube (so bounds and raycasts stay those of the box); roundN carries the
// surface normal, and the vertex shader pulls each vertex in by the radius. seg 0: one chamfer per edge; 1: two steps.
function rounded(seg){
 const p=[],n=[],idx=[]
 const t=seg?[[-1,-1],[-1,-.5],[-1,0],[1,0],[1,.5],[1,1]]:[[-1,0],[1,0]] // [corner sign, share of 45 degrees]
 const N=t.length,at=new Map()
 const vert=(c,d)=>{const k=c.join()+d.map(v=>v.toFixed(3)).join();let i=at.get(k);if(i===undefined){i=p.length/3;at.set(k,i);p.push(c[0]/2,c[1]/2,c[2]/2);n.push(...d)}return i}
 const push=(a,b,c)=>{ // wound outward, judged on a sample box
  const P=i=>new V(...[0,1,2].map(k=>p[3*i+k]*.8+n[3*i+k]*.1))
  const A=P(a),m=P(b).sub(A).cross(P(c).sub(A));if(m.lengthSq()<1e-10)return
  if(m.dot(new V(n[3*a]+n[3*b]+n[3*c],n[3*a+1]+n[3*b+1]+n[3*c+1],n[3*a+2]+n[3*b+2]+n[3*c+2]))<0)idx.push(a,c,b);else idx.push(a,b,c)
 }
 const quad=(a,b,c,d)=>{push(a,b,c);push(a,c,d)}
 for(let ax=0;ax<3;ax++)for(const sg of [-1,1]){
  const u=(ax+1)%3,v=(ax+2)%3
  const g=(i,j)=>{const c=[0,0,0],d=[0,0,0];c[ax]=sg;c[u]=t[i][0];c[v]=t[j][0];d[ax]=sg;d[u]=Math.tan(t[i][1]*pi/4);d[v]=Math.tan(t[j][1]*pi/4)
   const l=Math.hypot(...d);return vert(c,d.map(x=>x/l))}
  for(let i=0;i<N-1;i++)for(let j=0;j<N-1;j++)quad(g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1))
 }
 if(!seg){ // join the six inset faces: a strip per edge, a triangle per corner
  const F=(c,ax)=>{const d=[0,0,0];d[ax]=c[ax];return vert(c,d)}
  for(let ax=0;ax<3;ax++)for(const a of [-1,1])for(const b of [-1,1]){
   const u=(ax+1)%3,v=(ax+2)%3,lo=[0,0,0],hi=[0,0,0];lo[u]=hi[u]=a;lo[v]=hi[v]=b;lo[ax]=-1;hi[ax]=1
   quad(F(lo,u),F(hi,u),F(hi,v),F(lo,v))
  }
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])push(F([x,y,z],0),F([x,y,z],1),F([x,y,z],2))
 }
 const g=new T.BufferGeometry();g.setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 g.setAttribute('roundN',new T.Float32BufferAttribute(n,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Array(p.length/3*2).fill(0),2))
 return g
}
SHAPE_BEVEL.edge=shapes.push(rounded(0))-1
SHAPE_BEVEL.soft=shapes.push(rounded(1))-1

// ---- A small painted room as the reflection source: dark floor, grey-green mist at the walls, pale sky, a few warm lamps.
const env=(()=>{
 const sc=new T.Scene()
 sc.add(new T.Mesh(new T.SphereGeometry(10,32,24),new T.ShaderMaterial({side:T.BackSide,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;void main(){vec3 v=normalize(d);
  vec3 c=mix(vec3(.035,.03,.025),vec3(.20,.24,.23),smoothstep(-.35,.05,v.y));
  c=mix(c,vec3(.55,.60,.58),smoothstep(.25,.85,v.y));
  float a=atan(v.z,v.x);c+=vec3(.35,.38,.36)*step(.55,sin(a*9.))*smoothstep(-.02,.08,v.y)*(1.-smoothstep(.22,.34,v.y));
  gl_FragColor=vec4(c,1.);}`})))
 for(const [x,y,z,w] of [[-7,4,3,2.6],[6,5,-4,2],[2,6,7,1.6],[-3,5,-7,1.4],[8,3,4,1]]){
  const q=new T.Mesh(new T.PlaneGeometry(w,w*.28),new T.MeshBasicMaterial({color:new T.Color(3.2,2.2,1.2),side:T.DoubleSide}))
  q.position.set(x,y,z);q.lookAt(0,0,0);sc.add(q)
 }
 const g=new T.PMREMGenerator(renderer),t=g.fromScene(sc,.03).texture;g.dispose();return t
})()
MATS.env=env

// ---- Textures. Light, nearly neutral, so the instance colour sets the tone. R is the same own PRNG.
function canvas(size,draw){
 const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
const blot=(g,S,x,y,r,col)=>{for(const dx of [-S,0,S])for(const dy of [-S,0,S]){const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,col);q.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x+dx-r,y+dy-r,2*r,2*r)}}
function path(g,x,y,a,n,step,wob){g.beginPath();g.moveTo(x,y);for(let i=0;i<n;i++){a+=between(-wob,wob);x+=cos(a)*step;y+=sin(a)*step;g.lineTo(x,y)}g.stroke()}
// Stone: a 2.4 m tile of 1.2 m slabs: veined, fine joints, chipped corners, a few cracks. G of the second map is roughness.
let stoneRough
const stone=canvas(1024,(g,S)=>{
 const h=S/2,rc=document.createElement('canvas');rc.width=rc.height=S;const r=rc.getContext('2d')
 r.fillStyle='rgb(0,66,0)';r.fillRect(0,0,S,S)
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const l=Math.round(between(196,218));g.fillStyle=`rgb(${l},${l-4},${l-12})`;g.fillRect(i*h,j*h,h,h)
  g.save();g.beginPath();g.rect(i*h,j*h,h,h);g.clip()
  for(let k=0;k<26;k++){const x=i*h+R()*h,y=j*h+R()*h,q=g.createRadialGradient(x,y,0,x,y,between(30,150));const col=k%3?'60,54,46':'255,250,238';q.addColorStop(0,`rgba(${col},.13)`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.fillRect(i*h,j*h,h,h)}
  const a=between(.3,1.2)
  for(let k=0;k<7;k++){g.strokeStyle=k%3?'rgba(74,66,54,.34)':'rgba(248,242,226,.42)';g.lineWidth=between(.6,k<2?3.5:1.6);path(g,i*h+R()*h-h*.3,j*h+R()*h-h*.3,a+between(-.2,.2),46,between(9,16),.38)}
  g.restore()
 }
 for(let i=0;i<9000;i++){g.fillStyle=i%3?'rgba(50,44,36,.2)':'rgba(255,250,240,.2)';g.fillRect(R()*S,R()*S,between(1,2.6),between(1,2.6))}
 // joints: a dark line with a light lip
 for(const v of [0,h,S]){
  for(const [o,w,c] of [[0,5,'#4a453c'],[4,1.5,'rgba(255,248,232,.5)']]){g.fillStyle=c;g.fillRect(v+o-w/2,0,w,S);g.fillRect(0,v+o-w/2,S,w)}
  r.fillStyle='rgb(0,235,0)';r.fillRect(v-4,0,8,S);r.fillRect(0,v-4,S,8)
 }
 // chips at some corners and along the joints
 for(let i=0;i<13;i++){
  const onX=R()<.5,line=R()<.5?h:0,t=i<4?h*(i%2):R()*S,x=onX?t:line,y=onX?line:t,n=7,rad=between(6,i<4?38:20)
  const pts=Array.from({length:n},(_,k)=>{const a=k/n*6.283,d=rad*between(.35,1);return [x+cos(a)*d,y+sin(a)*d*.75]})
  for(const [c,col] of [[g,'#5d574c'],[r,'rgb(0,245,0)']]){c.beginPath();pts.forEach(([u,v],k)=>k?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fillStyle=col;c.fill()}
  g.strokeStyle='rgba(244,238,222,.55)';g.lineWidth=1.6;g.stroke()
 }
 for(let i=0;i<3;i++){
  const x=R()*S,y=R()*S,a=R()*6.283,state=s
  for(const [c,col,w] of [[g,'rgba(36,32,26,.75)',1.8],[r,'rgb(0,240,0)',5]]){s=state;c.strokeStyle=col;c.lineWidth=w;path(c,x,y,a,30,13,.6)}
 }
 // dust and water marks lie dull on the polish
 for(let i=0;i<34;i++){const x=R()*S,y=R()*S,rad=between(20,110);blot(g,S,x,y,rad,i%3?'#4a41302c':'#d8d0bc24');blot(r,S,x,y,rad,'#00e600b0')}
 stoneRough=new T.CanvasTexture(rc);stoneRough.wrapS=stoneRough.wrapT=T.RepeatWrapping
})
// Walnut panelling: a 1.2 m tile, two raised panels wide, vertical grain.
const wood=canvas(512,(g,S)=>{
 g.fillStyle='#cdbba6';g.fillRect(0,0,S,S)
 for(let i=0;i<520;i++){const x=R()*S,w=between(.8,4),ph=R()*6,amp=between(1,7),c=i%4?`rgba(58,32,14,${between(.08,.34)})`:`rgba(255,226,190,${between(.08,.24)})`
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let y=0;y<=S;y+=16)g.lineTo(x+sin(y/S*6.283*2+ph)*amp,y);g.stroke()}
 for(let i=0;i<14;i++)blot(g,S,R()*S,R()*S,between(30,90),i%3?'#2a160838':'#f0dcc022')
 for(let i=0;i<2;i++){const x=i*S/2
  g.fillStyle='rgba(20,10,4,.72)';g.fillRect(x,0,5,S);g.fillStyle='rgba(255,230,196,.34)';g.fillRect(x+5,0,3,S)
  g.strokeStyle='rgba(30,16,6,.55)';g.lineWidth=5;g.strokeRect(x+30,30,S/2-60,S-60);g.strokeStyle='rgba(255,228,192,.3)';g.lineWidth=2.5;g.strokeRect(x+35,35,S/2-70,S-70)}
})
// Brushed, tarnished metal (1 m tile), shared by brass and dark steel.
const brushed=canvas(512,(g,S)=>{
 g.fillStyle='#d2cec4';g.fillRect(0,0,S,S)
 for(let i=0;i<2600;i++){g.fillStyle=i%2?`rgba(40,30,18,${between(.03,.16)})`:`rgba(255,246,222,${between(.04,.18)})`;g.fillRect(R()*S,R()*S,between(20,140),1)}
 for(let i=0;i<40;i++)blot(g,S,R()*S,R()*S,between(14,70),i%4?'#3a2c184a':'#5c746838')
 for(let i=0;i<60;i++){g.strokeStyle='rgba(255,244,216,.3)';g.lineWidth=.8;path(g,R()*S,R()*S,R()*6.283,4,between(4,14),.3)}
})
// Leather: fine grain, creases, pale wear (0.6 m tile).
const hide=canvas(512,(g,S)=>{
 g.fillStyle='#cfc8c0';g.fillRect(0,0,S,S)
 for(let i=0;i<16000;i++){g.fillStyle=i%2?'rgba(30,20,14,.12)':'rgba(255,240,224,.11)';g.beginPath();g.arc(R()*S,R()*S,between(.8,2.4),0,6.283);g.fill()}
 for(let i=0;i<46;i++){g.strokeStyle='rgba(32,20,12,.24)';g.lineWidth=between(.8,2);path(g,R()*S,R()*S,between(-.5,.5),9,between(5,11),.5)}
 for(let i=0;i<18;i++)blot(g,S,R()*S,R()*S,between(20,70),i%2?'#f4e4d02c':'#1a0e0838')
})
// Lacquer and old plaster: smooth, with only broad soft tide marks.
const plaster=canvas(512,(g,S)=>{
 g.fillStyle='#d6d1c6';g.fillRect(0,0,S,S)
 for(let i=0;i<34;i++)blot(g,S,R()*S,R()*S,between(30,130),i%3?'#5a4a3222':'#fff6e418')
 for(let i=0;i<7;i++){g.strokeStyle='rgba(60,50,36,.2)';g.lineWidth=1;path(g,R()*S,R()*S,R()*6.283,12,9,.7)}
})
// Carpet: woven speckle with a small lozenge (0.6 m tile).
const carpet=canvas(256,(g,S)=>{
 g.fillStyle='#bdb6ac';g.fillRect(0,0,S,S)
 for(let i=0;i<9000;i++){g.fillStyle=i%2?'rgba(20,14,10,.22)':'rgba(255,240,215,.18)';g.fillRect(R()*S,R()*S,2,2)}
 g.strokeStyle='rgba(236,214,170,.28)';g.lineWidth=2
 for(let x=0;x<=S;x+=64)for(let y=0;y<=S;y+=64){g.beginPath();g.moveTo(x,y-12);g.lineTo(x+12,y);g.lineTo(x,y+12);g.lineTo(x-12,y);g.closePath();g.stroke()}
 for(let i=0;i<10;i++)blot(g,S,R()*S,R()*S,between(20,60),'#2016103a')
})

// ---- The materials. tile: metres per texture repeat; radius: edge rounding; fill: self light standing in for bounce light.
function finish(name,o){
 const {tile,radius,fill=.16,slab,...par}=o
 const m=new T.MeshStandardMaterial(par)
 m.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader
   .replace('#include <common>',`#include <common>
attribute vec3 roundN;varying vec3 vFin;varying vec2 vFinXZ; // x: metres above the box foot, y: how upright the face is, z: world height`)
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
vec3 finS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
if(dot(roundN,roundN)>.5)objectNormal=roundN*finS;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
if(dot(roundN,roundN)>.5){float r=min(${radius.toFixed(4)},.42*min(finS.x,min(finS.y,finS.z)));transformed=(sign(position)*(finS*.5-r)+roundN*r)/finS;}
{
 vec3 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 vec3 wn=normalize(mat3(instanceMatrix)*(objectNormal/(finS*finS)));
 vec3 an=abs(wn);
 vec2 st=(an.y>an.x&&an.y>an.z)?wp.xz:(an.x>an.z?wp.zy:wp.xy);
 st/=${tile.toFixed(3)};
 ${slab?'if(an.y>.5)st=(transformed.xz+.5)*.5+.5*floor(fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*437.5)*vec2(2.,7.));':''}
 #ifdef USE_MAP
  vMapUv=st;
 #endif
 #ifdef USE_ROUGHNESSMAP
  vRoughnessMapUv=st;
 #endif
 vFinXZ=wp.xz;
 vFin=vec3(wp.y-(instanceMatrix[3].y-.5*finS.y),1.-an.y,wp.y);
}`)
  sh.fragmentShader=sh.fragmentShader
   .replace('#include <common>',`#include <common>
varying vec3 vFin;varying vec2 vFinXZ;
float finH(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
float finN(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(finH(a),finH(a+vec2(1,0)),b.x),mix(finH(a+vec2(0,1)),finH(a+1.),b.x),b.y);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
{float g=finN(vFinXZ*.33+vFin.z*.7)*.65+finN(vFinXZ*1.7+vFin.z*2.3)*.35;diffuseColor.rgb*=mix(vec3(.58,.54,.47),vec3(1.12),smoothstep(.2,.68,g));}
// contact shading at the foot of upright faces, and a warm wash from the coves higher up each storey
diffuseColor.rgb*=1.-.45*step(.5,vFin.y)*(1.-smoothstep(0.,.4,vFin.x));
diffuseColor.rgb*=1.+vec3(.34,.17,.0)*smoothstep(1.5,3.4,mod(vFin.z+.1,5.))*step(.5,vFin.y);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=diffuseColor.rgb*${fill.toFixed(3)};`)
 }
 m.customProgramCacheKey=()=>'finish-'+name
 m.userData={finish:name}
 return MATS[name]=m
}
finish('stone',{map:stone,roughnessMap:stoneRough,roughness:1,metalness:.06,envMap:env,envMapIntensity:.75,tile:2.4,radius:.016})
finish('paving',{map:stone,roughnessMap:stoneRough,roughness:1,metalness:.08,envMap:env,envMapIntensity:.7,tile:2.4,radius:.006,fill:.05,slab:true})
finish('wood',{map:wood,roughness:.42,metalness:.04,tile:1.2,radius:.014})
finish('brass',{map:brushed,roughness:.34,metalness:.82,envMap:env,envMapIntensity:1.35,tile:1,radius:.012,fill:.07})
finish('iron',{map:brushed,roughness:.45,metalness:.6,envMap:env,envMapIntensity:.9,tile:1,radius:.012,fill:.1})
finish('leather',{map:hide,roughness:.46,metalness:.02,tile:.6,radius:.05,fill:.17})
finish('carpet',{map:carpet,roughness:1,metalness:0,tile:.6,radius:.008,fill:.15})
finish('lacquer',{map:plaster,roughness:.36,metalness:.05,tile:1.8,radius:.014,fill:.2})

// Glass takes the room's reflection.
for(const m of [glass]){m.envMap=env;m.envMapIntensity=1.1;m.roughness=.08;m.opacity=.2;m.color.set(0x86a09c)}

// ---- Soft light and soft shadow, painted: merged flat quads with a radial or a linear fade.
const radial=canvas(128,(g,S)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.45,'#777');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,S,S)})
const linear=canvas(64,(g,S)=>{const q=g.createLinearGradient(0,0,0,S);q.addColorStop(0,'#000');q.addColorStop(1,'#fff');g.fillStyle=q;g.fillRect(0,0,S,S)})
const shade=canvas(128,(g,S)=>{ // soft-edged rectangle
 g.fillStyle='#000';g.fillRect(0,0,S,S);g.filter='blur(11px)';g.fillStyle='#fff';g.fillRect(22,22,84,84)})
for(const t of [radial,linear,shade])t.colorSpace=T.NoColorSpace
const glowMat=(map,color,opacity)=>new T.MeshBasicMaterial({color,alphaMap:map,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})
MATS.pool=glowMat(radial,0xffb466,.34)
MATS.wash=glowMat(linear,0xffb466,.34)
MATS.shadow=new T.MeshBasicMaterial({color:0x07090a,alphaMap:shade,opacity:.55,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
MATS.lamp=new T.MeshBasicMaterial({color:0xffd9a0})
// Collects quads per 32 m cell; corners in order (0,0) (1,0) (1,1) (0,1) of the fade texture.
function sheet(mat,order){
 const cells=new Map();let n=0
 return {
  quad(a,b,c,d){const k=Math.floor(a[0]/32)+','+Math.floor(a[2]/32);if(!cells.has(k))cells.set(k,{p:[],u:[]});const t=cells.get(k)
   t.p.push(...a,...b,...c,...a,...c,...d);t.u.push(0,0,1,0,1,1,0,0,1,1,0,1);n+=2},
  flat(x,y,z,w,dp){this.quad([x-w/2,y,z-dp/2],[x+w/2,y,z-dp/2],[x+w/2,y,z+dp/2],[x-w/2,y,z+dp/2])},
  build(){for(const t of cells.values()){const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(t.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t.u,2));g.computeBoundingSphere()
    const m=new T.Mesh(g,mat);m.renderOrder=order;m.raycast=()=>{} // paint only: nothing roots on it or counts it as a roof
    scene.add(m);cullBy(m)}cells.clear();return n}
 }
}
MATS.sheets={pool:sheet(MATS.pool,2),wash:sheet(MATS.wash,2),shadow:sheet(MATS.shadow,1)}
})()

// ---- The finish pass (called by world-flush.js before the instance meshes are built).
// Gives the pieces that stand indoors their material by their colour and size. Geometry, collisions and rand() are unchanged.
function finishPass(){
 const indoor=(x,y,z)=>(x>-100&&x<-36.5&&z>-9.8&&z<66&&y<16)          // Terminal 1 halls, gates and shops
  ||(x>-90&&x<-70&&z>3&&z<53&&y>9.4&&y<16)                             // Sky Town
  ||(x>-3.9&&x<15.2&&z>-80&&z<-2.5&&y<6)                               // station platforms
 const WOOD=[0x865436,0x6a4e38,0x8a7a5e,0x72553c,0x5a3a28,0x46342a,0x5c4532,0x5a4332,0x3c2e24,0x8a5f3e,0x9a6b44,0x3a2a22,0x8a6c48,0x8a7a62,0x7d8f8c,0x6d8683,0x2c3a3c]
 const to={},set=(list,v)=>{for(const c of list)to[c]=v}
 set(WOOD,['wood',0x8a6346])
 set([0x6a4e38,0x5c4532,0x46342a,0x3c2e24,0x3a2a22,0x5a4332,0x2c3a3c],['wood',0x6b4a34])
 set([0x7d8f8c,0x6d8683,0x8a7a5e,0x865436,0x9a6b44],['wood',0x9a7050])
 set([0x416274,0x385465,0x315675],['leather',0x6b3d2c])
 set([0x6b3f36],['leather',0x6b3d2c])
 set([0x9d9886,0x8a9894,0xa08f7c,0x8f968a],['stone',0x756e63])
 set([0xb19777,0xc9c0a4,0xd3d0bd],['stone',0x57514a])
 set([0x263e45,0x222a2c,0x2a3234,0x252c2e,0x3c4a4f,0x4a565a,0x2b3133,0x23292b,0x1a2224,0x1b2326,0x2b2421,0x263334,0x241c18],['iron',0x3a3936])
 set([0x8f968c,0xc3c6b6,0xb7bdb4,0x8d9994,0x6f7d7d,0x9aa4a0,0x55676a],['iron',0x74705f])
 const METAL=[0xa3b4b8,0x688085,0xb8c0c0,0xaab3b4,0xd4dada,0x8b9698,0x66767a,0xc1c9c8,0x8d999b,0x7f8d90,0xc4cbca,0x3d6a63]
 const STATION=typeof frame!=='undefined'?frame:-1
 const hsl={},pools=[],{pool,shadow}=MATS.sheets
 const level=y=>y>=10?10:y>=5?5:0
 const moved=[]
 let soft=0,edge=0,plain=0
 for(const {k,mat,items} of [...batches.values()]){
  if(mat.alphaTest>0||mat.transparent||mat===MATS.lamp||mat.userData.finish||mat.type!=='MeshStandardMaterial')continue
  for(let i=items.length-1;i>=0;i--){
   const [m,c]=items[i],e=m.elements,x=e[12],y=e[13],z=e[14]
   if(!indoor(x,y,z))continue
   const w=Math.hypot(e[0],e[1],e[2]),h=Math.hypot(e[4],e[5],e[6]),d=Math.hypot(e[8],e[9],e[10])
   const min=Math.min(w,h,d),max=Math.max(w,h,d),hex=c.getHex(),cyl=k===1||k===cylLow
   let f=to[hex]
   if(!cyl&&h<.09&&h>.07&&w>1.9&&d>1.9&&w<2)f=['paving',hex===0xbbc1b7?0x59544c:0x524d45]     // paving slabs
   else if(hex===0xd7ddda||hex===STATION){                                                       // white and painted frames
    if(cyl)f=['stone',0x8a8374]
    else if(min>.3||(Math.min(w,d)>.05&&h>1&&max>1))f=['stone',0x827b6f]
    else if(h<.06&&w>1.5&&y<4.4&&y>4.2){f=null;items.splice(i,1);moved.push(['lamp',0,m,0xffffff]);pools.push([x,y,z,w+2.2,2.6]);continue} // arrival hall light bars
    else if(h<.06&&max>2)f=['lacquer',0x8d8676]
    else f=['brass',0x8a7450]
   }else if(METAL.includes(hex)){
    if(cyl&&max>3)f=['stone',0x827b6f]                                                          // columns
    else if(!cyl&&h>2&&max>1.5&&min>.1)f=['wood',0x7a563c]                                       // wall panels
    else if(min<.2||cyl)f=hex===0x688085||hex===0x7f8d90?['iron',0x4c4a44]:['brass',0x9a7f50]
    else f=['stone',0x756e63]
   }
   if(f&&f[0]==='brass'&&!cyl&&w+h+d-max-min>.4&&max>.9)f=['iron',0x4a4740]                  // brass is trim; broad metal stays dark
   if(!cyl&&h<.12&&w>.8&&d>.8&&y-level(y)<.3&&f!==to[0x416274])f=f||['stone',0x6f695f]        // slabs lying on the floor
   if(!f){ // other colours: browns are timber, strong colours are faded
    c.getHSL(hsl,T.SRGBColorSpace)
    if(hsl.h>.03&&hsl.h<.1&&hsl.s>.25&&hsl.l<.45&&max>.4)f=['wood',0x7a563c]
    else{
     if(hsl.s>.22&&!(hex===0xf0d8a0||hex===0xe9b978||hex===0xd98a62||hex===0xe4d3a4||hex===0xe9d3a0))c.setHSL(hsl.h,.22+(hsl.s-.22)*.35,hsl.l*.94,T.SRGBColorSpace)
     if((hex===0xf0d8a0&&w>.2)||((hex===0xe9b978||hex===0xd98a62)&&w>.2&&h>.1))pools.push([x,y,z,w*7,w*7])
     continue
    }
   }
   let shape=k
   if(!cyl&&k===0&&min>=.03&&max>=.12&&!(h<.09&&w>1.9&&d>1.9)){
    if(f[0]==='leather'){shape=SHAPE_BEVEL.soft;soft++}else{shape=SHAPE_BEVEL.edge;edge++}
   }else plain++
   items.splice(i,1);moved.push([f[0],shape,m,f[1]])
  }
 }
 for(const [name,k,m,hex] of moved){
  const mat=MATS[name],e=m.elements,key=mat.id+'-'+k+'-'+Math.floor(e[12]/32)+'-'+Math.floor(e[14]/32)
  if(!batches.has(key))batches.set(key,{k,mat,items:[]})
  batches.get(key).items.push([m,new T.Color(hex)])
 }
 // Warm pools under the lamps.
 for(const [x,y,z,w,dp] of pools){const L=level(y-.3);if(y-L<4.9&&!(L===5&&inArrivalHole(x,z,w/2)))pool.flat(x,L+.012,z,w,dp)}
 // Contact shadows under whatever stands on a floor.
 for(const o of solids){
  const x=(o.x0+o.x1)/2,z=(o.z0+o.z1)/2,w=o.x1-o.x0,dp=o.z1-o.z0,L=level(o.y0+.1)
  if(!indoor(x,L+.5,z)||Math.abs(o.y0-L)>.45||o.y1-L<.25||w>7||dp>7||(w>2.5&&dp>2.5))continue
  if(L===5&&inArrivalHole(x,z,Math.max(w,dp)/2))continue
  shadow.flat(x,L+.008,z,w*1.45+.3,dp*1.45+.3)
 }
 // The older lit materials of the terminal units glowed by themselves and flattened the shapes: keep a third of that.
 const seen=new Set
 for(const {mat} of batches.values())if(mat.emissiveMap===patina&&!seen.has(mat)){seen.add(mat);mat.emissive.multiplyScalar(.45)
  if(mat.metalness>.3){mat.envMap=MATS.env;mat.envMapIntensity=.8}}
 Object.assign(finishStats,{rounded:edge,soft,plain,pools:pool.build()/2,shadows:shadow.build()/2,washes:MATS.sheets.wash.build()/2})
}
