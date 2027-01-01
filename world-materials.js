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

// ---- Curved upholstery: superellipsoids filling the unit cube (scaled per instance). ex: roundness seen from above,
// ey: roundness of the profile, taper: how much the top draws in.
function padded(ex,ey,taper,U=16,W=10){
 const p=[],idx=[],pw=(v,e)=>Math.sign(v)*Math.abs(v)**e
 for(let j=0;j<=W;j++){const b=-pi/2+pi*j/W,y=pw(sin(b),ey),r=pw(cos(b),ey),k=1-taper*Math.max(0,y)**2
  for(let i=0;i<=U;i++){const a=2*pi*i/U;p.push(.5*r*pw(cos(a),ex)*k,.5*y,.5*r*pw(sin(a),ex))}}
 for(let j=0;j<W;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,c=a+U+1;if(j)idx.push(a,c,a+1);if(j<W-1)idx.push(a+1,c,c+1)}
 const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Array(p.length/3*2).fill(0),2));g.computeVertexNormals();return g
}
SHAPE_BEVEL.back=shapes.push(padded(.45,.42,.16))-1
SHAPE_BEVEL.pad=shapes.push(padded(.6,.62,0))-1
SHAPE_BEVEL.cushion=shapes.push(padded(.4,.5,0))-1
// Coarse versions (8 x 6 instead of 16 x 10, about a quarter of the triangles) for seats seen from beyond 8 m. Estimate: under 1 px of silhouette difference at that range.
SHAPE_BEVEL.backLo=shapes.push(padded(.45,.42,.16,8,6))-1
SHAPE_BEVEL.padLo=shapes.push(padded(.6,.62,0,8,6))-1
SHAPE_BEVEL.cushionLo=shapes.push(padded(.4,.5,0,8,6))-1

// ---- Noise for ageing: three independent tileable channels (8, 32 and 16 cells), each spread evenly over 0..1,
// so a threshold in the shader is a share of the surface.
const ageTex=(()=>{
 const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),img=g.createImageData(S,S)
 ;[8,32,16].forEach((n,ch)=>{
  const lat=cells=>{const k=Array.from({length:cells*cells},R);return (x,y)=>{const u=x/S*cells,v=y/S*cells,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b)
   const at=(p,q)=>k[(q%cells)*cells+(p%cells)];return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t}}
  const o=[lat(n),lat(n*2),lat(n*4)],val=new Float32Array(S*S)
  for(let y=0;y<S;y++)for(let x=0;x<S;x++)val[y*S+x]=o[0](x,y)+o[1](x,y)*.5+o[2](x,y)*.25
  Array.from(val.keys()).sort((a,b)=>val[a]-val[b]).forEach((i,rank)=>img.data[4*i+ch]=rank*256/(S*S)|0)
 })
 for(let i=3;i<img.data.length;i+=4)img.data[i]=255
 g.putImageData(img,0,0)
 const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t
})()

// ---- A hundred years on each surface. finDull turns polish matt, finBare takes the metal away.
const AGE={
 floor:`
  // tide marks of standing water: a brown film with a darker rim
  float under=step(vFin.y,-.5),top=(1.-up)*(1.-under);
  float pool=smoothstep(.62,.74,w1)*top,rim=smoothstep(.60,.66,w1)*(1.-smoothstep(.66,.73,w1))*top;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.80,.70),pool);diffuseColor.rgb*=1.-.16*rim;
  float spot=smoothstep(.89,.95,nB.r)*(1.-under);diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.54,.44),spot);
  diffuseColor.rgb*=1.-.3*under*smoothstep(.55,.95,texture2D(ageTex,vec2(vFinP.x*.6,vFinP.z*.04)).g); // water streaks on ceilings
  // grime packed into the joints and creeping out of them
  float joint=1.-smoothstep(0.,.03+.24*nB.b*nB.b,vEdge);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.015,.009),joint*.8);
  float silt=smoothstep(.55,.9,nA.b*.6+nB.g*.4)*top;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.068,.045),silt*.36);
  // runs down the upright faces, damp rising from the foot
  float run=up*smoothstep(.62,.95,texture2D(ageTex,vec2((vFinP.x+vFinP.z)*.55,vFinP.y*.05)).g)*smoothstep(.3,2.4,storey);
  float damp=up*(1.-smoothstep(.05,.3+.9*nB.r,storey));
  diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.53,.40),run);diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.42,.30),damp);
  finDull=max(max(pool*.5,joint),max(silt,max(run,damp)));`,
 metal:`
  float tar=smoothstep(.38,.72,nB.r*.6+nA.g*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.040,.027,.015),tar*.82);
  float verd=smoothstep(.90,.96,nB.b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.072,.058),verd*.6);
  finDull=max(tar,verd);finBare=finDull*.75;`,
 wood:`
  float blea=smoothstep(.66,.7,w1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.095,.072),blea*.6);
  float peel=smoothstep(.885,.9,nB.r*.7+nB.g*.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.14,.085),peel);
  float run=up*smoothstep(.66,.95,texture2D(ageTex,vec2((vFinP.x+vFinP.z)*.7,vFinP.y*.07)).g);diffuseColor.rgb*=1.-.55*run;
  float damp=up*(1.-smoothstep(.05,.25+.7*nB.r,storey));diffuseColor.rgb*=1.-.5*damp;
  finDull=max(blea,max(peel,damp));`,
 leather:`
  vec3 nT=texture2D(ageTex,q*.83+.17).rgb;
  float scuff=smoothstep(.62,.9,nB.r);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+vec3(.022,.016,.01),scuff*.7);
  float t0=nT.r*.72+nT.g*.28,open_=smoothstep(.925,.935,t0),lip=smoothstep(.90,.925,t0)*(1.-open_);
  diffuseColor.rgb*=1.-.7*lip;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.105,.048)*(.55+.9*nT.b),open_);
  diffuseColor.rgb*=1.-.35*smoothstep(.7,.9,nA.b);
  finDull=max(scuff,open_);`,
 cloth:`
  float stain=smoothstep(.66,.72,w1),rim=smoothstep(.63,.665,w1)*(1.-smoothstep(.68,.71,w1));
  float under=step(vFin.y,-.5),flat_=(1.-up)*(1.-under),wk=mix(.2,1.,flat_); // broad blotches lie on flat tops; walls and ceilings take streaks
  stain*=wk;diffuseColor.rgb*=mix(vec3(1.),vec3(.6,.5,.36),stain);diffuseColor.rgb*=1.-.4*rim*wk;
  diffuseColor.rgb*=1.-.45*smoothstep(.78,.92,nB.r)*wk;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.062,.045),smoothstep(.6,.95,nA.g*.6+nB.g*.4)*.55*wk);
  float run=up*smoothstep(.6,.95,texture2D(ageTex,vec2((vFinP.x+vFinP.z)*.8,vFinP.y*.05)).g)*smoothstep(1.2,3.6,storey);
  float damp=up*(1.-smoothstep(.05,.3+.7*nB.r,storey));
  float ceil_=under*smoothstep(.55,.95,texture2D(ageTex,vec2(vFinP.x*.6,vFinP.z*.04)).g);
  diffuseColor.rgb*=(1.-.38*run)*(1.-.42*damp)*(1.-.35*ceil_);
  finDull=stain;`
}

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
 const {tile,radius,fill=.16,slab,age,...par}=o
 const m=new T.MeshStandardMaterial(par)
 m.onBeforeCompile=sh=>{
  sh.uniforms.ageTex={value:ageTex}
  sh.vertexShader=sh.vertexShader
   .replace('#include <common>',`#include <common>
attribute vec3 roundN;varying vec3 vFin;varying vec3 vFinP;varying float vEdge; // x: metres above the box foot, y: how upright the face is, z: world height`)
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
 vFinP=wp;
 vEdge=${slab?'an.y>.5?min((.5-abs(transformed.x))*finS.x,(.5-abs(transformed.z))*finS.z):9.':'9.'};
 vFin=vec3(wp.y-(instanceMatrix[3].y-.5*finS.y),wn.y<-.7?-1.:1.-an.y,wp.y); // y -1: underside (ceilings)
}`)
  sh.fragmentShader=sh.fragmentShader
   .replace('#include <common>',`#include <common>
varying vec3 vFin;varying vec3 vFinP;varying float vEdge;uniform sampler2D ageTex;float finDull=0.,finBare=0.;`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.96,clamp(finDull,0.,1.));')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-finBare;')
   .replace('#include <color_fragment>',`#include <color_fragment>
{float up=step(.5,vFin.y),storey=mod(vFinP.y+.1,5.);
 vec2 q=up>.5?vec2(vFinP.x+vFinP.z,vFinP.y):vFinP.xz+vFinP.y*.37;
 vec3 nA=texture2D(ageTex,q*.093).rgb,nB=texture2D(ageTex,q*.41+.31).rgb;float w1=nA.r*.8+nB.b*.2;
 ${AGE[age]}
}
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
finish('stone',{age:'floor',map:stone,roughnessMap:stoneRough,roughness:1,metalness:.06,envMap:env,envMapIntensity:.75,tile:2.4,radius:.016})
finish('paving',{age:'floor',map:stone,roughnessMap:stoneRough,roughness:1,metalness:.08,envMap:env,envMapIntensity:.7,tile:2.4,radius:.006,fill:.09,slab:true})
finish('hall',{age:'floor',map:stone,roughnessMap:stoneRough,roughness:1,metalness:.06,envMap:env,envMapIntensity:.8,tile:2.4,radius:0,fill:.12,polygonOffset:true,polygonOffsetFactor:-.5,polygonOffsetUnits:-.5})
finish('wood',{age:'wood',map:wood,roughness:.42,metalness:.04,tile:1.2,radius:.014})
finish('brass',{age:'metal',map:brushed,roughness:.34,metalness:.82,envMap:env,envMapIntensity:1.35,tile:1,radius:.012,fill:.07})
finish('iron',{age:'metal',map:brushed,roughness:.45,metalness:.6,envMap:env,envMapIntensity:.9,tile:1,radius:.012,fill:.1})
finish('leather',{age:'leather',map:hide,roughness:.46,metalness:.02,tile:.6,radius:.05,fill:.17})
finish('carpet',{age:'cloth',map:carpet,roughness:1,metalness:0,tile:.6,radius:.008,fill:.15})
finish('lacquer',{age:'cloth',map:plaster,roughness:.36,metalness:.05,tile:1.8,radius:.014,fill:.2})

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
  ||(x>-37&&x<17.5&&z>=-2.5&&z<45&&y<11)                              // concourse and arrivals link                               // station platforms
 const WOOD=[0x865436,0x6a4e38,0x8a7a5e,0x72553c,0x5a3a28,0x46342a,0x5c4532,0x5a4332,0x3c2e24,0x8a5f3e,0x9a6b44,0x3a2a22,0x8a6c48,0x8a7a62,0x7d8f8c,0x6d8683,0x2c3a3c]
 const BARK=[0x574633,0x514334,0x594736,0x524132]
 const to={},set=(list,v)=>{for(const c of list)to[c]=v}
 set(WOOD,['wood',0x8a6346])
 set([0x6a4e38,0x5c4532,0x46342a,0x3c2e24,0x3a2a22,0x5a4332,0x2c3a3c],['wood',0x6b4a34])
 set([0x7d8f8c,0x6d8683,0x8a7a5e,0x865436,0x9a6b44],['wood',0x9a7050])
 set([0x416274,0x385465,0x315675],['leather',0x473128])
 set([0x6b3f36],['leather',0x473128])
 set([0x98a7a6],['stone',0x625c50]);set([0xbbc2c1],['stone',0x827a6c]);set([0x9a673d,0x98613b],['wood',0x6b4a34])
 set([0x9d9886,0x8a9894,0xa08f7c,0x8f968a],['lacquer',0x6d665a])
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
   if(BARK.includes(c.getHex()))continue
   const w=Math.hypot(e[0],e[1],e[2]),h=Math.hypot(e[4],e[5],e[6]),d=Math.hypot(e[8],e[9],e[10])
   const min=Math.min(w,h,d),max=Math.max(w,h,d),hex=c.getHex(),cyl=k===1||k===cylLow
   let f=to[hex]
   if(!cyl&&h<.09&&h>.07&&w>1.9&&d>1.9&&w<2)f=['paving',hex===0xbbc1b7?0x7b7468:0x726b60]     // paving slabs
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
   if(!cyl&&h<.2&&w>.8&&d>.5&&y-level(y)<.3&&f&&f[0]!=='paving'&&f[0]!=='leather')f=['stone',0x5f594f] // slabs lying on the floor
   if(f&&f[0]==='brass'&&!cyl&&w+h+d-max-min>.4&&max>.9)f=['iron',0x4a4740]                  // brass is trim; broad metal stays dark
   if(!cyl&&h<.12&&w>.8&&d>.8&&y-level(y)<.3&&f!==to[0x416274])f=f||['stone',0x6f695f]        // slabs lying on the floor
   if(!f){ // other colours: browns are timber, strong colours are faded
    c.getHSL(hsl,T.SRGBColorSpace)
    if(hsl.h>.03&&hsl.h<.1&&hsl.s>.25&&hsl.l<.45&&max>.4)f=['wood',0x7a563c]
    else{
     if(hsl.s>.22&&!(hex===0xf0d8a0||hex===0xe9b978||hex===0xd98a62||hex===0xe4d3a4||hex===0xe9d3a0)){const own=new T.Color().copy(c);own.setHSL(hsl.h,.22+(hsl.s-.22)*.35,hsl.l*.94,T.SRGBColorSpace);items[i][1]=own}
     if((hex===0xf0d8a0&&w>.2)||((hex===0xe9b978||hex===0xd98a62)&&w>.2&&h>.1))pools.push([x,y,z,w*7,w*7])
     continue
    }
   }
   let shape=k
   if(!cyl&&k===0&&min>=.03&&max>=.12&&!(h<.09&&w>1.9&&d>1.9)){
    if(f[0]==='leather'){shape=max>=.3?SHAPE_BEVEL.cushion:SHAPE_BEVEL.soft;soft++}else{shape=SHAPE_BEVEL.edge;edge++}
   }else plain++
   items.splice(i,1);moved.push([f[0],shape,m,f[1]])
  }
 }
 ruin(moved)
 for(const [name,k,m,hex] of moved){
  const mat=MATS[name],e=m.elements,key=mat.id+'-'+k+'-'+Math.floor(e[12]/32)+'-'+Math.floor(e[14]/32)
  if(!batches.has(key))batches.set(key,{k,mat,items:[]})
  batches.get(key).items.push([m,colorOf(hex)])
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

// What has given way: paving slabs heaved or gone, ceiling panels fallen or hanging by one edge.
// Visual only (no collision, the floor height is unchanged). Chosen by a hash of the place, not by rand().
function ruin(moved){
 const hh=(a,b)=>{const v=sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)}
 const d=new T.Object3D(),out=[],count={lifted:0,missing:0,panels:0,hanging:0}
 const put=(mat,k,x,y,z,w,h,dp,rx,ry,rz,hex)=>{d.position.set(x,y,z);d.scale.set(w,h,dp);d.rotation.set(rx,ry,rz,'YXZ');d.updateMatrix();out.push([mat,k,d.matrix.clone(),hex])}
 const stands=(x,z,y,r)=>solids.some(o=>o.x0<x+r&&o.x1>x-r&&o.z0<z+r&&o.z1>z-r&&o.y0<y+.6&&o.y1>y+.02)
 for(let i=moved.length-1;i>=0;i--){
  const [name,,m]=moved[i];if(name!=='paving')continue
  const x=m.elements[12],y=m.elements[13]+.04,z=m.elements[14],r=hh(x+y,z)
  if(r>.11||stands(x,z,y,1.05))continue
  const col=moved[i][3]
  if(r<.04){ // gone: the dark bed, with what is left of the slab
   moved.splice(i,1);count.missing++
   put('iron',0,x,y-.019,z,1.98,.01,1.98,0,0,0,0x17140f)
   for(let j=0;j<6;j++){const a=hh(x,z+j),b=hh(z,x+j),s=.18+.42*hh(a,b)
    put('paving',SHAPE_BEVEL.edge,x+(a-.5)*1.4,y-.004+.012*hh(b,a),z+(b-.5)*1.4,s,.055,s*(.45+.6*a),(a-.5)*.16,b*6.3,(b-.5)*.16,col)}
  }else{ // heaved by roots and frost: one slab tipped, in two pieces
   moved.splice(i,1);count.lifted++
   const t=.025+.035*hh(z,x),cut=.8+.4*hh(x,y)
   put('iron',0,x,y-.019,z,1.98,.01,1.98,0,0,0,0x17140f)
   put('paving',0,x-1+cut/2,y-.03+sin(t)*cut/2*.6,z,cut-.012,.08,1.975,0,0,t,col)
   put('paving',0,x+cut/2+.006,y-.042,z,2-cut-.02,.08,1.975,(hh(y,z)-.5)*.02,0,-t*.35,col)
  }
 }
 // Fallen panels under the halls' ceilings: broken board, its frame rail, crumbs. Hanging ones keep one edge up.
 for(const [x0,x1,z0,z1,y,ceil,n] of [[-68,-40,-6,62,0,4.13,22],[-70,-39,-4,62,5,0,9],[-96,-73,-7,62,0,4.5,10],[-96,-73,-7,62,5,0,8]]){
  for(let i=0,got=0;i<n*6&&got<n;i++){
   const x=x0+(x1-x0)*hh(i,y+n),z=z0+(z1-z0)*hh(n+y,i),a=hh(x,z),b=hh(z,x)
   if(stands(x,z,y,.9)||!floors.some(f=>Math.abs(f[4]-y)<.1&&x>f[0]+1&&x<f[1]-1&&z>f[2]+1&&z<f[3]-1)||(y===5&&inArrivalHole(x,z,1.2)))continue
   got++;count.panels++
   const yaw=a*6.3,w=.8+.5*b,c=a<.5?0x6d675a:0x5b554a
   put('lacquer',SHAPE_BEVEL.edge,x,y+.05+.05*b,z,w,.04,w*.62,(a-.5)*.2,yaw,(b-.5)*.14,c)
   put('lacquer',SHAPE_BEVEL.edge,x+cos(yaw)*w*.75,y+.03,z-sin(yaw)*w*.75,w*.4,.035,w*.5,0,yaw+.7,.05,c)
   put('iron',0,x+.2*(b-.5),y+.11,z+.3*(a-.5),w*1.5,.025,.035,0,yaw+.4,.06,0x4a4438)
   for(let j=0;j<7;j++){const u=hh(x+j,a),v=hh(z+j,b),s=.04+.1*hh(u,v);put(j%2?'paving':'lacquer',0,x+(u-.5)*1.7,y+s*.2,z+(v-.5)*1.7,s,s*.45,s*.8,u*.4,v*6,v*.4,j%2?0x4d483f:c)}
   if(ceil&&got%2){const t=.7+.6*a,L=1.1;count.hanging++
    const hx=x+.9,hy=y+ceil-sin(t)*L/2
    put('lacquer',SHAPE_BEVEL.edge,hx,hy,z-.7,L,.04,.7,0,0,t,c)
    put('iron',0,hx+cos(t)*L/2,y+ceil-.2,z-1.04,.018,.42,.018,0,0,0,0x2a2620)}
  }
 }
 moved.push(...out);finishStats.ruin=count
}
