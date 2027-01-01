const scene=new T.Scene(),camera=new T.PerspectiveCamera(69,1,.045,480),V=T.Vector3
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.append(renderer.domElement)
let quality='med'
function resize(){
 const cap=quality==='low'?1:quality==='high'?2:1.6
 renderer.setPixelRatio(Math.min(devicePixelRatio,cap));renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
// Shadow map side by quality: low 1024, med 2048, high 4096 on a GPU (software renderers: med 1536, high 2048).
function shadowSize(q){return q==='low'?1024:q==='high'?(software?2048:4096):(software?1536:2048)}
function setQuality(q){
 if(q!=='low'&&q!=='med'&&q!=='high')return
 quality=q;resize()
 const sz=shadowSize(q)
 if(sun.shadow.mapSize.x!==sz){
  sun.shadow.mapSize.set(sz,sz)
  if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
  renderer.shadowMap.needsUpdate=true
 }
}
resize();window.onresize=resize
let seed=393
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pi=Math.PI, sin=Math.sin,cos=Math.cos
scene.fog=new T.FogExp2(0x8a9b97,.018)
scene.background=new T.Color(0x8a9b97)
const software=/swiftshader|llvmpipe/i.test(renderer.getContext().getParameter(renderer.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||7937))
const sun=new T.DirectionalLight(0xf0c88c,2.5)
scene.add(new T.HemisphereLight(0xc2d5d3,0x66766b,1.85),sun,sun.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true
sun.shadow.mapSize.set(shadowSize(quality),shadowSize(quality))
Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:160})
sun.shadow.normalBias=.023;sun.shadow.bias=-.00012
renderer.shadowMap.autoUpdate=false
function shadows(x,z){
 sun.position.set(x-37,58,z-31);sun.target.position.set(x,0,z)
 renderer.shadowMap.needsUpdate=true
}
shadows(0,0)
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const sky=new T.Mesh(new T.SphereGeometry(380,48,32),new T.ShaderMaterial({
 side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;
 float h(vec2 p){return fract(sin(dot(p,vec2(34.1,78.2)))*4538.21);}
 float n(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(h(a),h(a+vec2(1,0)),b.x),mix(h(a+vec2(0,1)),h(a+1.),b.x),b.y);}
 void main(){vec3 v=normalize(d);vec2 p=v.xz/max(.01,v.y)*3.;float c=n(p)*.55+n(p*2.)*.28+n(p*5.)*.13+n(p*13.)*.07;
 vec3 col=mix(vec3(.58,.65,.63),vec3(.15,.24,.27),smoothstep(0.,.75,v.y));
 col=mix(col,vec3(.80,.80,.74),smoothstep(.45,.72,c)*smoothstep(0.,.18,v.y));col+=vec3(1.,.87,.55)*pow(max(0.,dot(v,normalize(vec3(-37,58,-31)))),42.);gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}))
scene.add(sky)
const patina=texture(512,512,(c,w)=>{
 c.fillStyle='#c4bdac';c.fillRect(0,0,w,w)
 for(let j=0;j<48000;j++){
 let x=rand()*w,y=rand()*w,r=rand()
 c.fillStyle=j%4?'#192f2920':'#76532830';c.fillRect(x,y,1+r*2,rand()<.02?rand()*52:2)
 }
 for(let j=0;j<340;j++){
 let x=rand()*w,y=rand()*w,g=c.createRadialGradient(x,y,0,x,y,rand()*54+1)
 g.addColorStop(0,'#36452329');g.addColorStop(1,'#53341600');c.fillStyle=g;c.fillRect(x-55,y-55,110,110)
 }
})
const metal=new T.MeshStandardMaterial({map:patina,roughness:.74,metalness:.13})
const glass=new T.MeshStandardMaterial({transparent:true,opacity:.23,color:0x80c7ce,depthWrite:false})
const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,10),new T.PlaneGeometry()]
const cylLow=shapes.push(new T.CylinderGeometry(.5,.5,1,6))-1 // 6-sided cylinder for thin pieces (under 30 cm across). Estimate: about 2 px or less on screen; 24 instead of 40 triangles each.
const batches=new Map(),dummy=new T.Object3D(),walls=[],solids=[],colors=new Map() // colors: one shared Color per hex (finishPass copies before it changes one)
function colorOf(h){let c=colors.get(h);if(!c)colors.set(h,c=new T.Color(h));return c}  // every solid box, for plant and object physics (full AABB)
function piece(k,x,y,z,w,h,d,color,mat=metal,rot=null,lod=null){ // lod: userData range for the batch (far / near, metres), see the render hook below
 if(k===1&&Math.max(w,d)<.3)k=cylLow
 const key=mat.id+'-'+k+'-'+Math.floor(x/32)+'-'+Math.floor(z/32)
 if(!batches.has(key))batches.set(key,{k,mat,items:[],lod})
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,0)
 if(rot)dummy.quaternion.copy(rot)
 dummy.updateMatrix();batches.get(key).items.push([dummy.matrix.clone(),colorOf(color)])
}
function box(x,y,z,w,h,d,c,solid=false,m=metal){
 piece(0,x,y,z,w,h,d,c,m)
 if(solid){walls.push([x-w/2-.29,x+w/2+.29,z-d/2-.29,z+d/2+.29,y-h/2,y+h/2]);solids.push({x0:x-w/2,x1:x+w/2,y0:y-h/2,y1:y+h/2,z0:z-d/2,z1:z+d/2})}
}
const up=new V(0,1,0)
function beam(x,y,z,X,Y,Z,r,c,k=1){
 const v=new V(X-x,Y-y,Z-z),l=v.length()
 piece(k,(x+X)/2,(y+Y)/2,(z+Z)/2,r,l,r,c,metal,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
}
const signBoxes=[] // [x,y,z,half x,half y,half z] of each sign and the space in front of it; plants keep out
function sign(x,y,z,w,h,text,sub,angle=0,bg='#103c58'){
 const c=Math.abs(cos(angle)),s=Math.abs(sin(angle));signBoxes.push([x,y,z,c*(w/2+.1)+s*.9,h/2+.12,s*(w/2+.1)+c*.9])
 const map=texture(1024,Math.round(1024*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle='#a88c58';c.fillRect(0,H*.94,W,H*.06)
 c.textAlign='center';c.fillStyle='#fffde8';c.font='bold '+H*.44+'px sans-serif';c.fillText(text,512,H*.55,955)
 c.font=H*.21+'px sans-serif';c.fillText(sub,512,H*.84,950)
 // Weathering: rust-coloured stains and scratches over the faded paint.
 for(let i=0;i<70;i++){c.fillStyle=i%3?'#4a2d1a26':'#0a14183a';c.fillRect(rand()*W,rand()*H,2+rand()*60,1+rand()*3)}
 })
 const a=new T.Mesh(shapes[2],new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 a.position.set(x,y,z);a.rotation.y=angle;a.scale.set(w,h,1);scene.add(a)
}
const white=0xd7ddda,steel=0x688085,dark=0x263e45,yellow=0x8f7743
// Distance culling per cell. A cell whose nearest point is past the fog cut-off is hidden for that render call.
// At the cut-off the fog factor is about 0.992, so the cell would show as the fog colour anyway. Applies to the main pass and to the water reflection pass (both call renderer.render on the same scene).
const cullable=[],_render=renderer.render.bind(renderer),_d=new V()
// Shadow casters stay visible while their shadow can still reach the culled range: the sun sits at (-37, 58, -31) from the shadow target (set in shadows()),
// so a point at height H throws its shadow about H * SUN_REACH metres sideways (horizontal 48.27 / height 58).
const SUN_REACH=Math.hypot(37,31)/58
function cullBy(o){
 const s=o.isInstancedMesh?(o.computeBoundingSphere(),o.boundingSphere):(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere)
 if(s)cullable.push([o,s.center.clone(),s.radius])
 return o
}
renderer.render=(s,c,...rest)=>{
 if(s===scene&&cullable.length){
  const cut=2.2/Math.max(scene.fog.density,1e-4)
  for(const [o,p,r] of cullable){
   const reach=o.castShadow?Math.max(0,p.y+r)*SUN_REACH:0
   const dn=_d.copy(c.position).distanceTo(p)-r
   o.visible=dn<Math.min(cut+reach,o.userData.far??1e9)&&dn>=(o.userData.near??-1e9) // far: detail that is dropped at distance; near: the coarse twin that takes over there
  }
 }
 return _render(s,c,...rest)
}
