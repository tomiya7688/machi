const scene=new T.Scene(),camera=new T.PerspectiveCamera(69,1,.045,480),V=T.Vector3
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.append(renderer.domElement)
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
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
sun.shadow.mapSize.set(software?1536:4096,software?1536:4096)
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
const batches=new Map(),dummy=new T.Object3D(),walls=[],solids=[]  // every solid box, for plant and object physics (full AABB)
function piece(k,x,y,z,w,h,d,color,mat=metal,rot=null){
 const key=mat.id+'-'+k+'-'+Math.floor(x/32)+'-'+Math.floor(z/32)
 if(!batches.has(key))batches.set(key,{k,mat,items:[]})
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,0)
 if(rot)dummy.quaternion.copy(rot)
 dummy.updateMatrix();batches.get(key).items.push([dummy.matrix.clone(),new T.Color(color)])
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
function sign(x,y,z,w,h,text,sub,angle=0,bg='#103c58'){
 const map=texture(1024,Math.round(1024*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle='#65ced2';c.fillRect(0,H*.94,W,H*.06)
 c.textAlign='center';c.fillStyle='#fffde8';c.font='bold '+H*.44+'px sans-serif';c.fillText(text,512,H*.55,955)
 c.font=H*.21+'px sans-serif';c.fillText(sub,512,H*.84,950)
 // Weathering: rust-coloured stains and scratches over the faded paint.
 for(let i=0;i<70;i++){c.fillStyle=i%3?'#4a2d1a26':'#0a14183a';c.fillRect(rand()*W,rand()*H,2+rand()*60,1+rand()*3)}
 })
 const a=new T.Mesh(shapes[2],new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 a.position.set(x,y,z);a.rotation.y=angle;a.scale.set(w,h,1);scene.add(a)
}
const white=0xd7ddda,steel=0x688085,dark=0x263e45,yellow=0xffc749
// Branch cards are alpha-tested so individual leaves cast shadows.
// Material tints (estimates) grey the greens toward the dark, misty palette; the textures keep their shapes.
const leaves=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.43,color:0x6e7765,map:texture(512,512,c=>{
 for(let i=0;i<23;i++){
 let x=256,y=505,X=34+rand()*444,Y=35+rand()*300
 c.strokeStyle='#665330';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 for(let j=1;j<=18;j++){
 let u=j/18;c.save();c.translate(x+(X-x)*u,y+(Y-y)*u)
 c.rotate((j%2?1:-1)*(.5+rand())+(X-x)/300)
 c.fillStyle=['#5a6b40','#34462c','#6a7449','#44552f','#1f3224'][Math.floor(rand()*5)]
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-20,-20,-9,-34,0,-48);c.bezierCurveTo(17,-25,11,-11,0,0);c.fill();c.restore()
 }
 }
})})
// Ground plants: tufts of grass and weeds, rooted at the floor.
const grass=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.4,roughness:.9,color:0x7d8674,map:texture(256,256,c=>{
 c.clearRect(0,0,256,256)
 for(let i=0;i<170;i++){
  const x=rand()*256,L=70+rand()*160,lean=(rand()-.5)*70,w=2+rand()*4
  c.fillStyle=['#4f5e3a','#3a4a2c','#66704a','#6e6446','#2b3a24'][Math.floor(rand()*5)]
  c.beginPath();c.moveTo(x-w,256);c.quadraticCurveTo(x+lean*.2,256-L*.5,x+lean,256-L);c.quadraticCurveTo(x+lean*.2+w*.3,256-L*.5,x+w,256);c.fill()
 }
})})
// Ivy: a thin climbing stem with small heart-shaped leaves, for walls and hanging vines.
const ivy=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.4,roughness:.85,color:0x6f7a66,map:texture(256,512,c=>{
 c.clearRect(0,0,256,512)
 c.strokeStyle='#4a5f2e';c.lineWidth=3;c.beginPath();c.moveTo(128,512)
 for(let y=512;y>0;y-=8)c.lineTo(128+sin(y*.05)*18,y)
 c.stroke()
 for(let i=0;i<80;i++){
  const y=rand()*512,side=rand()<.5?-1:1,x=128+sin(y*.05)*18+side*(8+rand()*30),r=7+rand()*9
  c.save();c.translate(x,y);c.rotate(side*(.4+rand()*.8))
  c.fillStyle=['#434f30','#2c3d24','#4f5d36','#5a5530'][Math.floor(rand()*4)]
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r,-r*.4,-r,-r*1.3,0,-r*1.2);c.bezierCurveTo(r,-r*1.3,r,-r*.4,0,0);c.fill();c.restore()
 }
})})
// Hanging and climbing plants use ivy; low tufts use grass; everything higher is tree canopy.
const plantMat=(y,h,hang)=>hang?ivy:((y<1.5||h<1.6)&&h<2.6?grass:leaves)
// A plant may not overlap a solid that rises above its base: sphere (radius from its size) against each solid box.
function plantClear(x,y,z,s,h){
 const r=Math.max(s,h)*.5, cy=y+h*.5
 return !solids.some(o=>{ if(o.y1<=y+.02||o.y0>y+h+r)return false
  const dx=Math.max(o.x0-x,0,x-o.x1), dy=Math.max(o.y0-cy,0,cy-o.y1), dz=Math.max(o.z0-z,0,z-o.z1)
  return dx*dx+dy*dy+dz*dz<r*r })
}
function foliage(x,y,z,s,h=s,hang=false,n=3){
 if(!plantClear(x,y,z,s,h))return
 for(let i=0;i<n;i++)piece(2,x,y,z,s,h,1,0xffffff,plantMat(y,h,hang),new T.Quaternion().setFromEuler(new T.Euler(rand()*.9-.45,i*pi/n+rand()*.6,hang?pi:0,'YXZ')))
}
function tree(x,y,z,h){
 box(x,y+.65,z,h*.073,1.3,h*.073,0x574633,true)
 let a=x+.45,b=z+.22
 beam(x,y,z,a,y+h*.68,b,h*.088,0x514334)
 for(let i=0;i<11;i++){
 let X=a+sin(i*4)*h*.33,Z=b+cos(i*4)*h*.32,Y=y+h*(.56+rand()*.46)
 beam(a,y+h*.51,b,X,Y,Z,h*.028,0x594736)
 foliage(X,Y,Z,h*.62,h*.43,false,4)
 beam(x,y+.58,z,x+sin(i)*1.2,y,z+cos(i)*1.2,.14,0x524132)
 }
}
function roof(cx,cz,w,d,y,h){
 for(let z=cz-d/2;z<=cz+d/2;z+=6){
 box(cx,y+h,z,w,.27,.27,steel)
 for(let x=cx-w/2;x<cx+w/2;x+=3){
 beam(x,y+h,z,x+1.5,y+h-.85,z,.106,white)
 beam(x+1.5,y+h-.85,z,x+3,y+h,z,.106,white)
 // Roof bays: some are open to the sky, some are intact, some are glazed.
 const bay=rand()
 if(bay<.22){}
 else if(bay<.5)box(x+1.5,y+h+.2,z+3,2.98,.1,5.94,white)
 else if(bay<.78)box(x+1.5,y+h+.2,z+3,2.94,.06,5.9,white,false,glass)
 if(rand()<.36)vine(x,y+h-.9,z,3+rand()*2.5)
 }
 box(cx,y+h-.87,z,w,.1,.12,white)
 for(let x of [cx-w/2,cx+w/2]){
 if(cx===-54&&x===-72||cx===-54&&z>=16&&z<=40||cx===-80&&z>=19&&z<=37||cx===0&&x<0&&z>=18&&z<=38)continue
 box(x,y+h/2,z,.34,h,.34,steel,true)
 box(x,y+h*.445,z+3,.05,h*.89,5.9,white,false,glass)
 }
 }
 for(let x=cx-w/2;x<=cx+w/2;x+=3)box(x,y+h,cz,.14,.18,d,white)
}
// Floor cracks as surface strips [x0,x1,z0,z1]. The crack is a flat box; roots may grow only inside its footprint (see crackPlant). The 6 cm root depth is an estimate.
const cracks=[]
function tiles(x,y,z,w,d,col=0xbbc1b7){
 box(x,y-.45,z,w,.85,d,steel)
 for(let i=0;i<w;i+=2)for(let j=0;j<d;j+=2)
 {
  const cx=x-w/2+i+1,cz=z-d/2+j+1
  box(cx,y-.04,cz,1.986,.08,1.986,rand()<.075?0x909b86:col)
  // Moss: 2-3 irregular flecks on the tile top (not whole tiles). Offsets keep each fleck inside the tile (half width 0.99).
  if(rand()<.14)for(let k=2+Math.floor(rand()*2);k>0;k--)box(cx+(rand()-.5)*.9,y+.006,cz+(rand()-.5)*.9,.25+rand()*.6,.01,.2+rand()*.5,0x66774c)
  // Hairline dark cracks in the paving (about 6% of tiles), and moss flecks on the tile top.
  if(rand()<.06){const px=cx+rand()*1.6-.8,pz=cz+rand()*1.6-.8,cw=.05+rand()*.2,cl=1+rand()*2;box(px,y+.005,pz,cw,.012,cl,0x2b302d);cracks.push([px-cw/2,px+cw/2,pz-cl/2,pz+cl/2])}
 }
}
// Facing north, the airport express is on the west side of the island.
tiles(0,0,-39,8,78);tiles(12,0,-39,6,78);tiles(4,0,7,22,14)
roof(3, -33,24,90,0,7)
for(let x of [-6,6,8]){
 for(let i of [-.54,.54])box(x+i,-.71,-39,.1,.14,78,0xa3613e)
 for(let z=-78;z<0;z+=.7)box(x,-.84,z,1.8,.13,.22,0x624938)
}
// Enclosed waiting areas and platform screen walls.
const enamel=0xf7f8ef,frame=0x43535a,cobalt=0x125fb7
const pane=new T.MeshStandardMaterial({color:0x8bc0cb,transparent:true,opacity:.13,depthWrite:false})
for(let z=-77;z<12;z+=2){
 for(let x=-7;x<=15;x+=2){
 if(z<0&&(x===-5||x===5||x===7))continue
 const gap=(z>=-9&&z<=1&&x<=-3)||(z<-10&&rand()<.22)
 if(!gap)box(x,4.58,z,1.99,.12,1.99,enamel)
 else if(rand()<.34)foliage(x,4.28,z,1.7,1.5,true)
 }
 if(z%6===-1){
 for(let x of [-1.8,1.8,11]){
 box(x,4.49,z,.35,.08,1.45,frame)
 box(x,4.44,z,.29,.035,1.4,0xdce8db)
 }
 }
}
for(let z=-75;z<0;z+=6){
 for(let x of [0,12]){
 box(x,2.25,z,.66,4.5,.64,0xbbc2c1,true)
 box(x,.17,z,.71,.34,.69,frame)
 box(x,2.68,z,.68,.17,.67,0x476274)
 if(rand()<.36)foliage(x+.33,1.5,z,1.1,3,true)
 }
 for(let j=0;j<5;j++)foliage(rand()*3+5,-.22,z+rand()*5,1+rand(),rand()*2)
}
for(const [x,n,tint] of [[-3.84,1,0x069ee1],[3.84,2,0x009752],[9.17,3,0xdf4330]]){
 const side=n===1||n===3?1:-1
 const lane=x+side*1.24
 box(lane,.017,-39,.32,.03,78,yellow)
 for(let i=-1;i<=1;i++)box(lane+i*.095,.036,-39,.035,.016,78,0xe9b43e)
 for(let j=0;j<52;j++){
 const z=j===0?-.6:-.25-1.5*j,door=j%12===3,open=door&&n===1
 box(x,3.04,z,.16,.39,j?1.5:.8,frame)
 box(x,3.7,z,.036,.05,j?1.5:.8,frame)
 box(x,4.44,z,.13,.15,j?1.5:.8,frame)
 if(!open){
 box(x,.11,z,.11,.22,j?1.5:.8,frame)
 box(x,1.52,z,.026,2.6,j?1.49:.8,white,false,pane)
 if(j%6===1){
 const a=x+side*.068
 box(a,1.48,z,.026,.42,.31,enamel)
 for(let k=0;k<14;k++){
 const t=k*pi/7,u=t+pi/7
 beam(a+side*.02,1.53+.111*sin(t),z+.111*cos(t),a+side*.02,1.53+.111*sin(u),z+.111*cos(u),.022,0xb83127)
 }
 beam(a+side*.02,1.61,z-.08,a+side*.02,1.45,z+.08,.022,0xb83127)
 }
 box(x,1.03,z,.057,.043,j?1.5:.8,tint)
 }
 if(j%5!==0)box(x,3.8,z,.03,1.11,1.49,white,false,pane)
 if(j>0)box(x,2.23,z+.75,.105,4.46,.08,frame)
 if(!door)continue
 const X=x+side*.11
 box(x,2.59,z,.23,.57,2.28,n===1?cobalt:frame)
 for(let k of [-1,1]){
 let Z=z+k*(open?1.11:.367)
 for(let e of [-1,1])box(X,1.16,Z+e*.35,.084,2.32,.068,n===1?cobalt:frame)
 for(let y of [.13,1.14,2.22])box(X,y,Z,.084,y===1.14?.064:.2,.71,n===1?cobalt:frame)
 }
 box(x+side*.56,.022,z,1.2,.028,1.41,yellow)
 sign(X+side*.035,3.04,z,2.1,.36,n===1?'ミュースカイ　乗車位置':'乗車位置　 '+n+'番線','Boarding Position   /   '+(4-Math.floor(j/12))+'号車',side*pi/2,'#203654')
 }
 for(let z of [-2,-26,-50]){
 const X=x+side*1.72
 box(X,3.47,z,1.47,.81,.16,frame)
 sign(X,3.47,z+.09,1.41,.76,''+n,n===1?'μ SKY':'名鉄名古屋方面',0,['','#079ece','#138249','#bf3532'][n])
 for(let d of [-.49,.49])beam(X+d,3.84,z,X+d,4.56,z,.034,frame)
 }
}
// End-of-track glazing, with lost panels in front of the cab.
for(let [l,r] of [[-7,-3.84],[3.84,9.17]]){
 box((l+r)/2,3.31,-.2,r-l,.25,.16,frame)
 box((l+r)/2,.04,-.2,r-l,.08,.16,frame)
 box((l+r)/2,-.21,-.2,r-l,.42,.42,steel)
 for(let i=0;i<=4;i++){
 let X=l+(r-l)*i/4
 if(l>0||i===0||i===4)box(X,2.25,-.2,.074,4.5,.08,frame)
 else{
 box(X,3.93,-.2,.074,1.29,.08,frame)
 box(X,.18,-.2,.074,.32,.08,frame)
 }
 if(i<4&&(l>0||i===0))box(X+(r-l)/8,1.7,-.2,(r-l)/4,3,.03,white,false,pane)
 }
}
function bench(x,y,z){
 for(let i=0;i<6;i++){
 box(x+i*.09,y+.46,z,.081,.08,2.7,0x9a673d,true)
 box(x,y+.58+.09*i,z,.08,.077,2.7,0x98613b)
 }
 for(let i of [-1,1])box(x+.22,y+.23,z+i,.43,.46,.07,dark)
}
bench(.39,0,-10);bench(.33,0,-35);bench(12.4,0,-16)
for(let [x,z,h] of [[7,-8,9],[10,-23,10],[-1,-21,8],[7,-47,12],[-7,2,8],[13,6,10],[4,-65,8]])tree(x,0,z,h)
for(let i=0;i<200;i++){
 const x=[-3.9,3.97,9,14,0][i%5],z=-rand()*76
 foliage(x,.21,z,.55+rand()*1.5,.45+rand()*.8)
}
// Four cars, open boarding doors, central aisle and paired seats.
const blue=0x1774bc
for(let car=0;car<4;car++){
 let z=-12-car*19.6
 box(-5.6,-.23,z,2.7,.46,19.6,blue)
 box(-5.6,2.72,z,2.76,.22,19.6,white)
 box(-5.6,2.91,z,2.6,.26,19.4,0xb9c3c5)
 for(let side of [-1,1]){
 const x=-5.6+side*1.28
 for(let j=-9;j<=9;j++){
 if(j===-5||j===5)continue
 box(x,.39,z+j,.13,.78,1.01,white,true)
 box(x,.755,z+j,.15,.05,1.01,0x162833)
 box(x,2.37,z+j,.13,.55,1.01,white)
 box(x,2.13,z+j,.15,.08,1.01,0x162833)
 box(x,1.46,z+j+.46,.13,1.39,.05,dark)
 box(x,1.45,z+j,.04,1.38,.97,white,false,glass)
 if(j<5&&j>-7){
 let X=-5.6+side*.995
 box(X,.4,z+j,.87,.27,.65,0x284d71,true)
 box(X,.88,z+j-.32,.88,1,.17,0x314c69)
 box(X,1.26,z+j-.31,.76,.26,.2,0xd0d6ca)
 }
 }
 box(x-side*.24,2.04,z,.47,.07,19.2,steel)
 for(let i=0;i<6;i++)foliage(x,2.52,z-8+rand()*16,.92,1+rand()*1.5,true)
 for(let i=0;i<10;i++)foliage(x+rand()*1.6-.8,.02,z-8+rand()*16,.7,.5,false,2)
 // Ivy climbing the window frames inside the car.
 for(let i=0;i<4;i++)foliage(-5.6+side*1.2,1.2+rand()*1.2,z-8+rand()*16,.7,1.3,true,2)
 for(let k of [-1,1]){
 let Z=z+7.35+k*1.35
 box(x,1.22,Z,.19,2.44,.7,cobalt)
 box(x,1.48,Z,.207,.93,.42,0x19323c)
 }
 for(let j=-7;j<6;j+=3)box(x,2.35,z+j,.16,.075,2.99,enamel)
 }
 for(let i of [-1,1])box(-5.6,1.27,z+9.7*i,2.7,2.54,.15,white,true)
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
box(-5.6,1.08,-2.90,2.76,2.74,.27,white,true)
box(-5.6,-.13,-1.18,1.06,.49,.13,dark)
box(-5.6,.01,-.98,.38,.27,.38,0x625544)
for(let x of [-5.74,-5.46])beam(x,.05,-.89,x,.05,-.735,.115,steel)
for(let j=0;j<8;j++)foliage(-6.81+rand()*.41,2.58,-1.36,.47,.38+rand()*.86,true)
for(let j=0;j<17;j++){
 const s=j%2?1:-1
 foliage(-5.6+s*(1.06+rand()*.4),2.59,-1.92-rand()*.54,.6,.52+rand()*1.22,true)
}
// Access Plaza and ticket barriers
tiles(0,0,28,34,28);roof(0,28,36,30,0,10)
for(let x=-7;x<=14;x+=1.65){
 box(x,.48,12,.47,.96,2.05,steel,true)
 box(x,.96,12,.49,.12,2.1,dark)
 box(x,.59,10.895,.49,.24,.16,blue)
 box(x,1.036,11.4,.27,.038,.39,0x6acfd7)
}
box(0,.012,19,.36,.024,14,yellow)
box(-8,.012,26,16,.024,.36,yellow)
for(let z of [19,37])tree(12,0,z,12)
for(let z of [18,38])bench(5,0,z)
box(7,.56,28,3,1.12,5,white,true)
for(let i=0;i<24;i++)foliage(rand()*23-11,1,41,3,3)
// Twin departure inclines flank the level arrivals link.
// Link stairs: 25 treads, 0.8 m run and 0.2 m rise, from y=0 at x=-17 to y=5 at x=-37.
// stairH(X) is the tread height at X and must match the link-ramp rule in game.js floor().
function stairH(X){ return (Math.min(24,Math.floor((-17-X)/.8))+1)*.2 }
function stairs(start,z,w){
 for(let k=0;k<25;k++){
  const x0=start-k*.8, top=(k+1)*.2
  box(x0-.4,top/2,z,.8,top,w,0x98a7a6)
  box(x0,top+.007,z,.04,.014,w,yellow)
 }
 for(let s of [-1,1]){
  const Z=z+s*w/2
  for(let j=0;j<=20;j++)box(start-j,stairH(start-j)+.52,Z,.12,1.04,.12,steel)
  beam(start,stairH(start)+1.1,Z,start-20,stairH(start-20)+1.1,Z,.14,dark)
 }
}
function incline(start,z,y,len,w){
 for(let j=0;j<len*3;j++){
 const h=(j+1)*5/(len*3)
 box(start-(j+.5)/3,y+h-.13,z,.34,.25,w,0x98a7a6)
 box(start-j/3,y+h,z,.04,.014,w,yellow)
 }
 for(let s of [-1,1]){
 let Z=z+s*w/2
 for(let j=0;j<=len;j++)box(start-j,y+5*j/len+.52,Z,.12,1.04,.12,steel)
 beam(start,y+1.1,Z,start-len,y+6.1,Z,.14,dark)
 }
}
tiles(-27,0,28,20,6)
for(let z of [22,34])stairs(-17,z,5)
// Piers under each link ramp: the ramp is a wedge with nothing under it, so it floats over the water without these.
// The stairs rise from y=0 at x=-17 to y=5 at x=-37 (stairH). Piers go down to y=-4, below the water plane (-1.8).
for(const z of [22,34])for(const x of [-20,-24,-28,-32,-36]){
 const top=stairH(x)-.3
 box(x,(top-4)/2,z,.9,top+4,.9,0x6f7470)
}
tiles(-54,0,28,34,74)
tiles(-54,5,28,34,74)
roof(-54,28,36,72,0,15)
// Terminal 1, with arrival and departure halls stacked above one another.
const timber=0x865436,aluminium=0xa3b4b8
function seats(x,y,z,count){
 for(let j=0;j<count;j++){
 const Z=z+j*.78
 box(x,y+.43,Z,.56,.105,.73,0x416274,true)
 box(x-.27,y+.82,Z,.1,.76,.73,0x385465)
 box(x,y+.18875,Z,.08,.3775,.075,steel) // post top = cushion bottom (0.3775)
 box(x,y+.65,Z+.37,.52,.05,.045,aluminium)
 }
 box(x,y+.31,z+(count-1)*.39,.13,.1,count*.78,steel)
}
function caseAt(x,y,z,col){
 box(x,y+.32,z,.44,.6,.31,col,true)
 for(let s of [-1,1]){
 box(x+s*.142,y+.32,z,.024,.6,.32,dark)
 box(x+s*.07,y+.72,z,.016,.2,.016,steel)
 }
 box(x,y+.82,z,.16,.024,.03,dark)
}
function mullions(x,y,z,w,h,d){
 box(x,y+h/2,z,w,h,d,white,true,pane)
 box(x,y+.2,z,w+.045,.36,d+.045,steel)
 box(x,y+h,z,w+.045,.11,d+.045,frame)
 const n=Math.ceil(Math.max(w,d)/2)
 for(let i=0;i<=n;i++)box(x+(w>.2?w*(i/n-.5):0),y+h/2,z+(d>.2?d*(i/n-.5):0),.084,h,.084,aluminium)
}
// Glazed link above the access road. The centre path stays on 2F.
for(let z of [19,37])mullions(-27,0,z,20,9,.06)
for(let x=-36;x<-17;x+=2){
 box(x,9.1,28,.13,.22,18,frame)
 box(x,9.22,28,1.94,.055,18,white,false,glass)
}
for(let z of [-8.9,64.9])mullions(-54,0,z,34,14,.06)
for(let z of [5,51])mullions(-37,0,z,.06,14,27)
for(let z of [-2,10,20,36,46,58]){
 for(let x of [-42,-63]){
 piece(1,x,7,z,.71,14,.71,aluminium)
 walls.push([x-.63,x+.63,z-.63,z+.63,0,14])
 for(let s of [-1,1])beam(x,10.7,z,x,14.3,z+s*4,.21,white)
 for(let y of [.15,5.15,10.7])piece(1,x,y,z,.8,.23,.8,frame)
 }
}
// Arrival hall. Exit openings lead into the two baggage halls.
for(let z=-8;z<65;z+=2){
 if(Math.abs(z)<3||Math.abs(z-56)<3)continue
 box(-65,2.25,z,.18,4.5,2,Math.abs(z-28)<16?white:steel,true)
 box(-64.87,1.58,z,.09,1.49,1.89,0x253943)
}
for(let z of [-1,57]){
 for(let level of [0,5])tiles(-85,level,z,28,14)
 for(let end of [z-7,z+7])mullions(-85.0275,0,end,27.875,10,.055)
 mullions(-99,0,z,.07,10,14)
 for(let x=-98;x<-71;x+=2){
 box(x,10.7,z,1.98,.14,14,white)
 box(x,10.46,z,.15,.33,14,steel)
 }
 for(let x of [-81,-92]){
 box(x,.32,z,3,.64,8,steel,true)
 box(x,.68,z,3.12,.12,8.15,aluminium)
 for(let j=-19;j<=19;j++)box(x,.77,z+j*.2,2.96,.06,.186,0x263334)
 box(x,.84,z,1.35,.14,6.22,steel)
 caseAt(x+.99,.8,z+1.9,0x9c4d32)
 caseAt(x-.98,.8,z-2,0x2c5963)
 }
 for(let x of [-78,-85,-92])for(let dz of [-5,1.5])seats(x,5,z+dz,5)
 for(let x of [-96,-75]){
 box(x,5.51,z-3,1,1.03,2,white,true)
 box(x,6.29,z-3,.11,.52,.86,dark)
 }
 for(let i=0;i<12;i++)foliage(-97+rand(),5.48,z-6+rand()*12,1.55,1.28)
 for(let dz of [-4.5,4.5]){
 box(-71,7.5,z+dz,.18,5,5,aluminium,true)
 box(-71,2.3,z+dz,.18,4.6,5,aluminium,true)
 }
}
for(let z of [6,16,34,44]){
 seats(-53,0,z,6);seats(-47,0,z,6)
 box(-58,.52,z,1.5,1.04,3,white,true)
 box(-58,1.425,z,.21,.77,1.24,dark)
}
for(let i=0;i<16;i++){
 const z=-7+i*4.6
 box(-54,4.41,z,33,.11,.27,aluminium)
 for(let x of [-59,-49,-39])box(x,4.33,z,2.4,.05,.32,white)
}
// Arrival hall canopy: a white steel lattice and a glazed skylight band, as in the reference photo (Commons, CC BY 3.0).
for(let z=-6;z<64;z+=4)box(-54,12.6,z,30,.22,.22,white)
for(let x=-68;x<=-40;x+=4)for(let z=-6;z<64;z+=8)beam(x,12.6,z,x+2,11.2,z+4,.1,white)
for(let x=-68;x<=-40;x+=4)box(x,12.4,28,.12,.12,72,white)
box(-54,12.75,28,6,.08,68,white,false,glass)
// Kiosk counters along the east glazing, after the reference photo's shop rows.
for(const z of [-2,2,52,60]){
 box(-40,5.6,z,2,1.2,2.4,white,true)
 box(-40,6.25,z,2.1,.1,2.5,0xb19777)
}
// Check-in islands, luggage scales and queue rails.
for(let side of [-1,1]){
 for(let j=0;j<4;j++){
 const z=28+side*(12+j*6.6)
 for(let k=0;k<5;k++){
 const x=-50-k*2.32
 box(x,5.56,z,1.42,1.12,1.12,white,true)
 box(x,6.14,z,1.54,.09,1.28,0xb19777)
 box(x,5.7,z-side*.578,1.32,.45,.04,0x28587a)
 box(x-1.14,5.17,z,.78,.34,1.15,dark,true)
 for(let r=-4;r<=4;r++)box(x-1.14,5.36,z+r*.122,.75,.025,.09,aluminium)
 box(x,6.34,z,.1,.42,.08,frame)
 box(x,6.57,z,.69,.4,.07,dark)
 box(x,7.92,z,1.51,.87,.12,frame)
 box(x,7.92,z-side*.07,1.43,.78,.04,0x192c34)
 for(let dx of [-.5,.5])beam(x+dx,8.35,z,x+dx,8.7,z,.032,steel)
 }
 box(-54.6,8.74,z,12.2,.26,1.93,white)
 for(let x of [-61,-49])box(x,6.88,z,.15,3.76,.15,steel,true)
 for(let k=0;k<3;k++){
 let X=-45-k*1.15
 for(let s of [-1,1]){
 piece(1,X,5.46,z+s*1.65,.068,.92,.068,aluminium)
 piece(1,X,5.05,z+s*1.65,.34,.08,.34,dark)
 }
 box(X,5.82,z,.034,.085,3.3,0x315675,true)
 }
 }
 tree(-40,5,28+side*19,6)
 caseAt(-49,5,28+side*14,0x975237)
}
// Central flight information screens on a steel support.
for(let z of [18,38]){
 for(let d of [-2,2])box(-50.1,7,z+d,.16,4,.16,steel)
 box(-50.1,8.2,z,.28,2.1,5.2,frame)
 for(let d=-2;d<=2;d++)box(-49.94,8.2,z+d,.08,1.94,.955,0x11262c)
}
incline(-53,28,5,18,6)
for(let s of [-1,1]){
 beam(-53,5,28+s*3,-71,10,28+s*3,.36,aluminium)
 mullions(-71,5,28+s*12,.065,5,18)
}
// Structure beneath the upper retail gallery.
for(let z of [9,18,38,47]){
 for(let x of [-73,-87])piece(1,x,4.77,z,.85,9.54,.85,steel)
 box(-80,9.4,z,18,.45,.75,steel)
}
for(let z of [12,44])mullions(-71,0,z,.16,5,12)
mullions(-71,0,28,.16,5,20)
for(let z of [9,47]){
 for(let i=0;i<14;i++)foliage(-66-rand()*4,5.35,z+rand()*5,1.4,1.5)
}
for(let x of [-63,-42])for(let z of [10,46]){
 for(let i=0;i<8;i++)foliage(x+sin(i)*.6,5.35,z+cos(i)*.6,1,.9)
 foliage(x,12,z,2,4.7,true)
}
// Sky Town: two shop streets flank the central deck approach.
tiles(-80,10,28,18,44);roof(-80,28,18,42,10,7)
for(let s of [-1,1]){
 for(let j=0;j<3;j++){
 let z=28+s*(8+j*5.5)
 for(let side of [-1,1]){
 const x=-80+side*6
 const wood=s===1
 box(x+side*2.84,11.92,z,.18,3.84,5.5,wood?timber:0x995943,true)
 for(let e of [-1,1]){
 box(x,11.9,z+e*2.7,5.76,3.8,.11,wood?timber:0xb07b64,true)
 box(x-side*2.77,11.86,z+e*1.88,.22,3.72,1.58,wood?timber:enamel,true)
 box(x-side*2.91,11.41,z+e*1.88,.09,1.92,1.23,dark)
 for(let q=-2;q<=2;q++)box(x-side*2.99,11.41,z+e*1.88+q*.25,.08,1.94,.043,wood?timber:aluminium)
 }
 box(x,13.86,z,6.91,.23,5.48,frame)
 box(x-side*3.08,13.25,z,.67,.27,5.46,wood?timber:0x557c66)
 for(let q=-4;q<=4;q++)box(x-side*3.28,12.87,z+q*.59,.08,.51,.55,wood?0x334b5a:q%2?white:0x557c66)
 box(x+side*1.4,10.53,z,1,1.06,4.1,wood?timber:aluminium,true)
 for(let q=-2;q<=2;q++)piece(1,x+side*1.4,11.23,z+q*.72,.31,.34,.31,enamel)
 for(let q of [-1,1]){
 piece(1,x-.7*side,10.4,z+q*1.46,.12,.8,.12,steel)
 piece(1,x-.7*side,10.8,z+q*1.46,1,.08,1,timber)
 walls.push([x-.7*side-.71,x-.7*side+.71,z+q*1.46-.71,z+q*1.46+.71,10,10.84])
 }
 }
 }
 for(let i=0;i<12;i++)foliage(-82+rand()*4,10.4,28+s*21,1.6,1.4)
}
for(let j=0;j<600;j++){
 box(-89.25-j*.5,9.88,28,.48,.24,14,0x996a46)
 if(j%4===0)for(let z of [21,35])box(-89-j*.5,10.59,z,.09,1.18,.09,steel)
}
// Sky Deck piers for x -241 to -389 (estimate: link-ramp pier form and 4 m spacing). Two rows at z 22 and 34, from the deck underside (9.76) down to y -4 on the sea bed.
for(let x=-241;x>=-389;x-=4)for(const z of [22,34])box(x,(9.76-4)/2,z,.9,9.76+4,.9,0x6f7470)
// Sky Deck piers for x -93 to -237 (same form and spacing as above), so the deck is carried from x -93 to -237 too.
for(let x=-93;x>=-237;x-=4)for(const z of [22,34])box(x,(9.76-4)/2,z,.9,9.76+4,.9,0x6f7470)
for(let h of [10.4,10.8,11.2]){
 for(let z of [21,35])box(-239,h,z,300,.06,.06,steel)
 box(-389,h,28,.08,.07,14,steel)
}
for(let i=0;i<60;i++)foliage(-89-rand()*299,10.4,i%2?21:35,1.3,1.3,false,3)
for(let i of [-1,1]){
 let z=28+i*39
 piece(1,-136,2,z,5,42,5,white,metal,new T.Quaternion().setFromAxisAngle(new V(0,0,1),pi/2))
 box(-136,2,z,9,.5,39,white)
 box(-154,5,z,6,7,.46,blue)
 for(let j=-14;j<14;j++)box(-136+j,2.6,z-i*2.38,.44,.51,.24,dark)
}
piece(1,-106,14,-25,5,30,5,white)
piece(1,-106,29,-25,10,4,10,dark)
piece(1,-106,31,-25,11,.4,11,white)
for(let i=0;i<70;i++)foliage(rand()*32-16,.5,rand()*6+35,1.4,1.6)
// Weathered seawall, distant silhouettes, overgrown railway approach.
for(let i=0;i<62;i++){
 let z=-112+rand()*130
 for(let x of [-22,24]){
 box(x,-.76,z,6,1,3,steel)
 foliage(x,1,z,6,4)
 if(i%5===0)tree(x,0,z,7+rand()*8)
 }
}
for(let i=0;i<24;i++){
 let x=-50+rand()*100
 box(x,1,-110,6,rand()*13,5,steel)
}
// Fallen debris slabs from the collapsed forecourt canopy, half-sunk in the shallows.
for(let i=0;i<6;i++)box(-30+i*11+rand()*4,-1.1+rand()*.4,-100-rand()*8,5,.5,3,steel)
for(let i=0;i<16;i++)foliage(-7.6+rand()*2.6,.05,-2-rand()*22,1,.74)
// Ivy follows the building surfaces. Use the same instance batches as the station.
function reclaimStation(){
 const stem=shapes.push(new T.CylinderGeometry(.48,.54,1,4,1,true))-1
 const leaf=new T.MeshStandardMaterial({
  side:T.DoubleSide,alphaTest:.42,roughness:.78,
  map:texture(128,128,c=>{
   const g=c.createLinearGradient(0,0,115,95)
   g.addColorStop(0,'#4c5c30');g.addColorStop(.55,'#7d8557');g.addColorStop(1,'#4f5f3a')
   c.fillStyle=g;c.beginPath();c.moveTo(64,17)
   c.quadraticCurveTo(44,-3,13,8);c.lineTo(23,35);c.lineTo(2,55)
   c.quadraticCurveTo(46,57,64,126);c.quadraticCurveTo(81,58,126,55)
   c.lineTo(105,35);c.lineTo(115,8);c.quadraticCurveTo(84,-3,64,17);c.fill()
   c.strokeStyle='#9a9a70aa';c.lineWidth=2
   for(const [u,v] of [[64,119],[10,54],[118,54],[17,10],[111,10]]){
    c.beginPath();c.moveTo(64,17);c.lineTo(u,v);c.stroke()
   }
  })
 })
 const greens=[0x3d5a2c,0x4f6a36,0x5c6e3e,0x2f4a28,0x2a4426,0x6b7040]
 function trail(path,width,size){
  const steps=Math.ceil(path.getLength()/.115)
  let prev=path.getPoint(0)
  for(let i=1;i<=steps;i++){
   const t=i/steps,p=path.getPoint(t),v=p.clone().sub(prev)
   const d=width*(1-.71*t)
   piece(stem,(p.x+prev.x)/2,(p.y+prev.y)/2,(p.z+prev.z)/2,d,v.length()+.008,d,0x60542b,metal,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
   prev=p
   if(rand()<.12)continue
   const a=size*(.65+rand()*.8)*(1-.48*t)
   const q=new T.Quaternion().setFromEuler(new T.Euler(rand()*1.35-.65,rand()*pi,(i%2?1:-1)*(.4+rand()*1.1),'YXZ'))
   const center=new V(0,-a*.4,0).applyQuaternion(q).add(p)
   piece(2,center.x,center.y,center.z,a,a*1.18,1,greens[Math.floor(rand()*greens.length)],leaf,q)
  }
 }
 function hang(p,h){
  const dr=rand()*.35-.175,phase=rand()*6
  const pts=[p]
  for(let j=1;j<=7;j++)pts.push(p.clone().add(new V(.079*sin(j+phase)+dr*j/7,-h*j/7,.065*cos(j*1.6+phase))))
  trail(new T.CatmullRomCurve3(pts),.021,.166)
 }
 function garland(a,b,dip,count,drop){
  const pts=[]
  for(let i=0;i<=12;i++){
   const t=i/12,p=a.clone().lerp(b,t)
   p.y-=4*t*(1-t)*dip+.055*sin(t*10)
   p.z+=.062*sin(t*13)
   pts.push(p)
  }
  const path=new T.CatmullRomCurve3(pts)
  trail(path,.047,.246)
  for(let i=0;i<count;i++)hang(path.getPoint(rand()),.22+drop*rand()**1.6)
 }
 for(let z=-3;z>-78;z-=6){
  for(let x of [0,12]){
   if(z<-10&&rand()<.4)continue
   for(let i=0;i<3;i++){
    const pts=[],phase=i*2+rand(),turns=7+rand()*9
    for(let k=0;k<=38;k++){
     const a=phase+turns*k/38,r=.365/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))
     pts.push(new V(x+cos(a)*r,4.53*k/38,z+sin(a)*r))
    }
    trail(new T.CatmullRomCurve3(pts),.064,.213)
    hang(pts[37],1+rand()*2.7)
   }
  }
  for(let x of [-3.68,3.68,9.32]){
   const front=z===-3
   if(!front&&rand()<.25)continue
   garland(new V(x,4.44,z+2.8),new V(x,4.44,z-3.2),.6+rand()*.84,4,2.9)
   if(front||rand()<.4)garland(new V(x,3.23,z+2.7),new V(x,3.23,z-1),.3,4,1.94)
  }
  if(z===-3||rand()<.58)garland(new V(-3.8,4.51,z),new V(3.8,4.51,z),1.06,4,1.03)
 }
 garland(new V(-7,3.39,-.14),new V(-3.84,3.39,-.14),.33,4,1.08)
 garland(new V(3.84,3.39,-.14),new V(9.17,3.39,-.14),.78,4,2.35)
 for(let i=0;i<9;i++)hang(new V(-6.95+rand()*.64,2.8,-1.51),1+rand()*1.7)
  for(let z=-7;z>-74;z-=18){
  garland(new V(-4,2.81,z),new V(-4,2.81,z-10),.46,4,1.77)
  garland(new V(-6.8,2.52,z),new V(-6.8,2.52,z-8),.35,4,1.39)
 }
 for(let x=-7;x<14;x+=6)garland(new V(x,4.51,11),new V(x+6,4.51,11),1.07,17,1.17)
 // Runners spread from column bases and along the broken end screen.
 for(let z of [-3,-15,-27,-45,-63]){
  for(let i=0;i<7;i++){
   const a=i*2.4,len=1+rand()*1.65
   const pts=[]
   for(let k=0;k<=12;k++){
    const r=.29+len*k/12,angle=a+.12*sin(k*.76+i)
    pts.push(new V(r*cos(angle),.045+.015*sin(k),z+r*sin(angle)))
   }
   trail(new T.CatmullRomCurve3(pts),.048,.16)
  }
 }
 for(let i=0;i<4;i++){
  const pts=[]
  for(let k=0;k<=22;k++)pts.push(new V(-7+3.16*k/22,.19+.11*sin(k*.6+i)+.06*i,-.095+.08*cos(k+i)))
  trail(new T.CatmullRomCurve3(pts),.04,.2)
 }
 for(let i=0;i<6;i++)hang(new V(-6.96+rand()*.33,3.29,-.11),1.4+rand()*1.76)
}
// Plants pushing up through the cracked floors of the concourse and the plaza.
for(let i=0;i<240;i++){
 const inConcourse=i%3!==0
 const x=inConcourse?-70+rand()*30:-15+rand()*30, z=inConcourse?-4+rand()*64:15+rand()*24
 foliage(x,.35,z,.7+rand()*1.1,.5+rand()*.8,false,2)
}
// Ivy along the pillars of the platform roof.
for(let z=-74;z<0;z+=4){
 for(const x of [-3.2,3.2]) foliage(x,3.2+rand()*.6,z+rand()*2,1.1,2.2,true,2)
}
// A century of overgrowth: ground cover on every floor, vines on walls, trees through the roof.
const G=software?.5:1
// A vine hangs from an anchor on a real edge: it sags under gravity and its tip falls, so it never floats.
function vine(x,y,z,len,ax=0,az=0,sag=.22){
 const n=Math.max(2,Math.ceil(len/.5))
 for(let i=0;i<n;i++){
  const t=i/n,o=sag*t*t
  foliage(x+ax*o,y-i*len/n,z+az*o,.5,.55,true,1)
 }
}
// Track bed: ballast, two rails and sleepers. Plants and rubble keep clear of the rails.
// Gauge 1,067 mm (rail centre spacing 1.067 m), centred on the 6.7 m bed centre. Track bed TRACK unchanged.
const RAILS=[6.7-.5335,6.7+.5335], TRACK=[3.9,9.1]
// Platform 1 track under the train: centre -5.6 (train centre), gauge 1.067 m. Rail top at y -.5, just under the car floor (bottom -.46).
const TRACK1=[-5.6-.5335,-5.6+.5335]
const onTrack=x=>(x>TRACK[0]&&x<TRACK[1])||(x>TRACK1[0]-.6&&x<TRACK1[1]+.6)
const soilRects=[] // [x0,x1,z0,z1] of soil areas: the only places where plant roots may reach below ground
box(6.5,-.22,-38,5.4,.44,78,0x2e3432)
soilRects.push([3.8,9.2,-77,1]) // ballast bed: soil, so roots may reach into it
// Sleepers are solid for roots and stems only (AABB in `solids`), not walls, so the player is not blocked by them.
for(let z=-76;z<=0;z+=.6){box(6.7,.02,z,3.4,.1,.26,0x4a3a2c);solids.push({x0:5,x1:8.4,y0:-.03,y1:.07,z0:z-.13,z1:z+.13})}
// Rail steel: a cooler, slightly lighter grey-blue than the shared `steel`, with a thin pale strip on the rail head (estimate).
// The strip is not a solid and sits on the head top (y .23), so the rail's position and solid box are unchanged.
const railSteel=0xa3b8c2,railHead=0xd8e8ee
for(const rx of RAILS)box(rx,.15,-38,.07,.16,78,railSteel,true)  // rail foot sits on the sleeper top (y=.07)
for(const rx of RAILS)box(rx,.2325,-38,.03,.005,78,railHead)
box(-5.7,-1.15,-40,3.4,.8,80,0x2e3432)
for(const rx of TRACK1){box(rx,-.58,-40,.07,.16,80,railSteel,true);box(rx,-.5,-40,.03,.005,80,railHead)}
for(let z=-80;z<=0;z+=.6)box(-5.6,-.7,z,2.4,.1,.26,0x4a3a2c)
// A plant base must not sit inside a solid that rises above it (pillars, sleepers above the base, walls). Plants never pass through solids.
function clearOfSolids(x,y,z,r){
 return !solids.some(o=>o.y1>y+.02&&o.y0<y+3&&x>o.x0-r&&x<o.x1+r&&z>o.z0-r&&z<o.z1+r)
}
// Ground footprint without the height branches of floor() in game.js (world.js loads first, so floor() is not defined yet).
// Plants with a base outside this footprint would stand on water and are removed in the flush step.
// The ballast-bed band is kept: the bed is real ground in world.js (soilRects). floor() in game.js omits it, which is a gap there.
function groundAt(X,Z){
 if(Z<0&&Z>-77.65&&(Math.abs(X)<3.85||X>=3.8&&X<=9.2||X>9.2&&X<14.7))return true
 if(X>-7&&X<=-3.85&&Z<-3&&Z>-75)return true
 if(Z>=0&&Z<14&&X>-6.7&&X<14.7||Z>=14&&Z<41.5&&Math.abs(X)<=17)return true
 if(X<-17&&X>=-37&&(Math.abs(Z-28)<2.8||Math.abs(Z-22)<2.26||Math.abs(Z-34)<2.26))return true
 if(X<-37&&X>=-71&&Z>-8.6&&Z<64.6)return true
 if(X<-71&&X>-98.59&&(Math.abs(Z+1)<6.65||Math.abs(Z-57)<6.65))return true
 if(X<-71&&X>=-89&&Z>6.4&&Z<49.6||X<-89&&X>-238.6&&Math.abs(Z-28)<6.65)return true
 return false
}
function overgrow(x0,x1,z0,z1,y,n,s=1){
 for(let i=0;i<n*G;i++){ const x=x0+rand()*(x1-x0); if(onTrack(x)&&rand()<.97)continue; const z=z0+rand()*(z1-z0); const sz=s*(.6+rand()*1.2); if(!clearOfSolids(x,y,z,.3*sz))continue; foliage(x,y,z,sz,s*(.5+rand()*.9),false,2) }
}
overgrow(-70,-40,-4,60,.3,600)   // concourse floor, ground level
overgrow(-16,16,14,42,.3,300)    // access plaza floor
overgrow(6,14,-76,0,.25,420)     // platform edge and tracks-side ground
overgrow(-40,-17,18,38,.3,160)   // link bridge floor
// Ivy over the arrival-hall glazing, broken into sections where the vines have fallen away.
for(let z=-2;z<62;z+=1.6){ if(rand()<.3)continue; vine(-63.6,13.4,z,4+rand()*4) }
// Vine curtains draping from the platform canopy edges, as on the elevated structures in the references.
for(let z=-76;z<10;z+=2.5){ if(rand()<.4)continue; vine(-9.1,6.1,z,3+rand()*2.5); vine(15.1,6.1,z,3+rand()*2.5) }
// Dense plant mass over the arrival-hall glazing: foliage forms the wall, not thin strands.
// Clumps rise from the 2F floor (y=5.2) and thin out with height, as growth under gravity does.
for(let z=-6;z<64;z+=3){ if(rand()<.2)continue; for(const [y,p] of [[5.4,1],[7.6,.7],[9.8,.4]]) if(rand()<p) foliage(-63.3,y+rand()*.4,z+rand()*1.5,2.6,2.4,false,3) }
// Ivy over the platform-side glazing, with gaps.
for(let z=-6;z<12;z+=1.8){ if(rand()<.35)continue; foliage(-4.2,2+rand()*3,z,1.2,2.4+rand()*1.2,true,2) }
// Hall trees stand on the 2F floor (y=5) and stay below the canopy; the outside tree stands on the ground.
tree(-62,5,9,6);tree(-46,5,43.3,6);tree(-30,0,28,9)
tree(-64,5,22,6)
// Spalled concrete: rubble at the foot of the pillars, with exposed rebar.
// Resting pieces: a loose piece sits on the highest low solid under its footprint (or the ground, y=0).
// Tall solids the footprint reaches (walls, pillars) reject the spot; overhead solids are ignored.
// Placed pieces never overlap each other (AABB test) and never enter the track gap.
const restBoxes=[]
function restPlace(zone,w,d,h,yaw,tries=8){
 const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw))
 const hx=(c*w+s*d)/2,hz=(s*w+c*d)/2  // axis-aligned bound of the rotated footprint (for the rest-box test)
 const cy=Math.cos(yaw),sy=Math.sin(yaw)
 for(let t=0;t<tries;t++){
  const x=zone[0]+rand()*(zone[1]-zone[0]),z=zone[2]+rand()*(zone[3]-zone[2])
  const x0=x-hx,x1=x+hx,z0=z-hz,z1=z+hz
  if(x1>TRACK[0]&&x0<TRACK[1])continue
  // Support is sampled on the real rotated footprint, not its bound: a piece must sit on a surface under all of it.
  const pts=[]
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){const u=(i+.5)/6*w-w/2,v=(j+.5)/4*d-d/2;pts.push([x+u*cy+v*sy,z-u*sy+v*cy])}
  const inside=(o,p)=>p[0]>o.x0&&p[0]<o.x1&&p[1]>o.z0&&p[1]<o.z1
  const sups=pts.map(p=>{let m=0;for(const o of solids)if(o.y1<=1.2&&inside(o,p))m=Math.max(m,o.y1);return m})
  const base=Math.max(...sups)
  if(sups.some(v=>v<base-.01))continue
  const top=base+h
  if(solids.some(o=>o.y1>1.2&&o.y0<top&&pts.some(p=>inside(o,p))))continue
  if(restBoxes.some(o=>o.x0<x1&&o.x1>x0&&o.z0<z1&&o.z1>z0&&o.y0<top&&o.y1>base))continue
  restBoxes.push({x0,x1,y0:base,y1:top,z0,z1})
  return {x,y:base+h/2,z}
 }
 return null
}
const rubbleGreys=[0x9b978c,0x8a877e,0xa7a295]
function rubble(x0,x1,z0,z1,n){
 for(let i=0;i<n*G;i++){
  const w=.25+rand()*.6,h=.18+rand()*.22,d=w*(.7+rand()*.6),yaw=rand()*pi
  const p=restPlace([x0,x1,z0,z1],w,d,h,yaw)
  if(!p)continue
  piece(0,p.x,p.y,p.z,w,h,d,rubbleGreys[i%3],metal,new T.Quaternion().setFromAxisAngle(up,yaw))
  if(rand()<.08)beam(p.x,p.y+h*.3,p.z,p.x+(rand()-.5)*.6,p.y+h/2+.9+rand()*.8,p.z+(rand()-.5)*.6,.03,0x6b4a33)
 }
}
rubble(5,14,-76,0,140)      // platform: fallen concrete along the tracks side
rubble(-70,-40,-4,60,180)   // concourse floor
// Fallen roof panels lying flat on the concourse floor, each resting on what is beneath it.
for(let i=0;i<10;i++){
 const yaw=rand()*pi,p=restPlace([-70,-40,-2,58],2.4,1.4,.12,yaw,12)
 if(p)piece(0,p.x,p.y,p.z,2.4,.12,1.4,white,metal,new T.Quaternion().setFromAxisAngle(up,yaw))
}
// Roots and stems follow the solids. A step into a solid grown by the stem radius is refused: the stem
// first turns about the vertical axis, then bends up or down. Roots pull down (pull<0), stems lean up (pull>0).
function stemClear(p,r){
 for(const o of solids)if(p.x>o.x0-r&&p.x<o.x1+r&&p.y>o.y0-r&&p.y<o.y1+r&&p.z>o.z0-r&&p.z<o.z1+r)return false
 for(const o of restBoxes)if(p.x>o.x0-r&&p.x<o.x1+r&&p.y>o.y0-r&&p.y<o.y1+r&&p.z>o.z0-r&&p.z<o.z1+r)return false
 return true
}
// `face` (optional) is the x of a rail beside the stem. Inside the rail's z-band, a stem near the rail face takes a
// sideways step away from the steel (0.03 m per segment, estimate) until it stands 0.3 m off the rail centre, so it wraps the outer face.
function growStem(start,dir,length,segments,pull=0,r=.012,face){
 const p=start.clone(),d=dir.clone().normalize(),step=length/segments,pts=[p.clone()]
 for(let i=0;i<segments;i++){
  d.y+=pull;d.x+=(rand()-.5)*.4;d.z+=(rand()-.5)*.4;d.normalize()
  const cands=[d]
  for(const a of [.7,-.7,1.4,-1.4,2.1,-2.1])cands.push(d.clone().applyAxisAngle(up,a))
  cands.push(new V(d.x,.9,d.z).normalize(),new V(d.x,-.9,d.z).normalize())
  let moved=false
  for(const c of cands){
   const q=p.clone().addScaledVector(c,step)
   if(face!==undefined&&q.z>-77&&q.z<1){const gap=.3-Math.abs(q.x-face);if(gap>0&&Math.abs(q.x-face)<.3)q.x+=Math.sign(q.x-face||1)*Math.min(.03,gap)}
   // The midpoint is checked too, so a segment cannot cut a solid's corner between two clear end points.
   if(stemClear(q,r)&&stemClear(p.clone().lerp(q,.5),r)){p.copy(q);d.copy(c);pts.push(q.clone());moved=true;break}
  }
  if(!moved||p.y<-.4||p.y>2.5)break
 }
 return pts
}
function drawStem(pts,color,w=.026){
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];beam(a.x,a.y,a.z,b.x,b.y,b.z,w,color)}
}
// Root: thick where it enters the ballast, tapering toward the tip, with fine rootlets growing outward and down (estimates).
// `out` is +1 or -1: the side of the rail the root runs on. Rootlets only grow outward, away from the steel.
function rootStem(pts,color,out){
 const n=pts.length
 for(let i=1;i<n;i++){const a=pts[i-1],b=pts[i],w=.13-.08*(i/n);beam(a.x,a.y,a.z,b.x,b.y,b.z,w,color)}
 for(const k of [1,2,3]){const p=pts[k]
  beam(p.x,p.y,p.z,p.x+out*.09,p.y-.10,p.z+.06,.03,color)
  beam(p.x,p.y,p.z,p.x+out*.11,p.y-.06,p.z-.07,.024,color)
  beam(p.x+out*.09,p.y-.10,p.z+.06,p.x+out*.15,p.y-.16,p.z+.12,.011,color) }
}
// Roots under the rails: start in the ballast below the bed top (x = rail), then come out beside the rail foot, never through the steel.
// Roots are about 10 cm thick (estimate) so they read at 1 m; clearance uses the same radius so they do not clip the steel.
// The rails are solids (y .07 to .23), so a root starting under a rail cannot rise past its foot. The z=-52 root starts
// in the sleeper gap (sleeper edges at -52.13 and -52.47), 2 cm below the ballast top (y=0), 12 cm beside the rail centre.
// The z=-52.3 root is replaced by the wrap path below. growStem still runs for it, so the random sequence of later plants is unchanged.
for(const rx of RAILS)for(const [z,y0,dx] of [[-52.3,-.02,.12],[-18,-.05,.12]]){
 const pts=growStem(new V(rx+dx,y0,z),new V((rand()-.5)*.3,1.2,1),.9,12,-.03,.05,rx)
 if(z===-52.3||z===-18)continue
 drawStem(pts,0x6e6a46,.1)
}
// Wrap roots at z=-52.3 and z=-18: from the ballast on the outer face of each rail, up that face, over the head (centreline y .31, rail top .23),
// then down the inner side into the ballast. Offsets are from the rail centre, `o` positive on the outer side (estimate from the rail geometry).
// Every point keeps at least 0.05 m from the rail's solid box (x within .085 of the centre below y .28 is refused).
const WRAP=[[.13,-.02],[.13,.10],[.12,.20],[.10,.27],[.05,.31],[0,.32],[-.05,.31],[-.10,.27],[-.12,.20],[-.13,.10],[-.13,-.02]]
// z values are sleeper-gap centres (sleepers every 0.6 m, 0.26 m wide, so gap centre = -52.3 + 0.6m), except -18, an existing root kept from before. No rand() calls here.
for(const z of [-70.3,-64.3,-58.3,-52.3,-46.3,-40.3,-34.3,-28.3,-22.3,-18])for(const rx of RAILS){const s=Math.sign(rx-6.7);rootStem(WRAP.map(([o,y])=>new V(rx+s*o,y,z)),0x6b5b3e,s)}
// Rail-side plants: grass clumps and shrubs on the ballast outside the track (platform side and the far side). Not on the track itself.
for(let z=-76;z<0;z+=1.6){
 if(rand()<.35)continue
 const x=rand()<.5?9.5+rand()*1.6:2.3+rand()*1.3
 if(onTrack(x))continue
 const shrub=rand()<.2
 box(x,.05,z+.4,.9,.1,.9,0x4a3a26) // soil mound under the clump (0 to 0.1 m): the root base grows out of soil, not concrete
 soilRects.push([x-.45,x+.45,z+.4-.45,z+.4+.45])
 for(let k=0;k<3;k++){const q=rand()*6.283,r=.5+rand()*.2,sx=x+Math.cos(q)*r,sz=z+.4+Math.sin(q)*r,w=.25+rand()*.1,d=.22+rand()*.1 // 3 stones on the floor (bottom y=0); larger and lighter than before so they read against the grey floor; draws kept fixed so other plants do not shift
  if(!onTrack(sx))box(sx,.06,sz,w,.12,d,0x8a8670)}
 foliage(x,.02,z+rand()*.8,shrub?.9+rand()*.4:.45+rand()*.3,shrub?1.1+rand()*.5:.55+rand()*.4,false,2)
}
// A plant defined from its root: the root starts at the bottom of a crack channel and stays inside it (6 cm deep, estimate).
// The stem grows up from the root collar at the floor, and the foliage sits at the stem tip. Nothing is removed afterwards.
const CRACK_DEPTH=.06
function crackPlant(c){
 const inCh=(x,z)=>x>c[0]+.02&&x<c[1]-.02&&z>c[2]+.02&&z<c[3]-.02
 const ax=(c[0]+c[1])/2+(rand()-.5)*(c[1]-c[0])*.5, az=c[2]+.2+rand()*(c[3]-c[2]-.4)
 if(!inCh(ax,az)||onTrack(ax)||!clearOfSolids(ax,0,az,.1))return
 const pts=growStem(new V(ax,0,az),new V((rand()-.5)*.6,1,(rand()-.5)*.6),.6,6,.05,.012)
 if(pts.length<4||pts.some(p=>onTrack(p.x)))return // stem never reaches the track bed
 drawStem(pts,0x7f9a4a)
 const top=pts[pts.length-1]
 foliage(top.x,top.y,top.z,.6,.7,false,2)
 for(let k=0;k<3;k++){ // rootlets: down the channel, tips clamped inside it
  const tx=Math.min(c[1]-.02,Math.max(c[0]+.02,ax+(rand()-.5)*.08)), tz=Math.min(c[3]-.02,Math.max(c[2]+.02,az+(rand()-.5)*.3))
  beam(ax,-.01,az,tx,-CRACK_DEPTH,tz,.012,0x5a4c35)
 }
}
for(const c of cracks){ if(rand()<.5)continue; crackPlant(c) }
// Stems out of the concourse floor cracks: they angle diagonally around walls and rubble.
for(let i=0,n=0;n<3&&i<40;i++){
 const start=new V(-68+rand()*26,0,-2+rand()*58)
 if(!stemClear(start,.012))continue
 n++
 const pts=growStem(start,new V((rand()-.5)*.9,1,(rand()-.5)*.9),1.2,9,.1)
 drawStem(pts,0x7f9a4a)
}
// Deck and forecourt plants: grass in the gaps of the sky deck and along the seawall.
for(let i=0;i<120*G;i++)foliage(-89-rand()*299,10.45,14+rand()*28,.9,.9,false,2)
for(let z=-112;z<18;z+=2.2){ for(const x of [-22,24]) foliage(x+rand()*4-2,.12,z,1.1,.9,false,2) }
reclaimStation()
// Final check, after every solid exists: a plant instance whose real extent overlaps a solid rising above its lowest point is dropped.
// The extent is the shape's bounding box transformed by the instance matrix (conservative AABB of the 8 corners).
// Ground plants whose origin lies on the track bed (onTrack, below y=3) are dropped. Origin only, not vertices: a plant rooted off the track can still reach the bed.
function trackGround(m){ const e=m.elements; return onTrack(e[12])&&e[13]<3 }
function plantFree(m,bb){
 const P=[bb.min,bb.max], e=m.elements; let mnx=1e9,mny=1e9,mnz=1e9,mxx=-1e9,mxy=-1e9,mxz=-1e9
 for(const X of [0,1])for(const Y of [0,1])for(const Z of [0,1]){
  const px=P[X].x,py=P[Y].y,pz=P[Z].z
  const x=e[0]*px+e[4]*py+e[8]*pz+e[12], y=e[1]*px+e[5]*py+e[9]*pz+e[13], z=e[2]*px+e[6]*py+e[10]*pz+e[14]
  mnx=Math.min(mnx,x);mny=Math.min(mny,y);mnz=Math.min(mnz,z);mxx=Math.max(mxx,x);mxy=Math.max(mxy,y);mxz=Math.max(mxz,z)
 }
 return !solids.some(o=>o.y1>mny+.02&&o.y0<mxy&&o.x0<mxx&&o.x1>mnx&&o.z0<mxz&&o.z1>mnz)
}
// Vertex check: a plant is dropped if any of its vertices lies inside an axis-aligned, non-plant instance taller than 3 cm,
// with a 2 cm inset on every side (so surface contact is allowed). Rotated instances are skipped (their bounding box is too loose).
// Soil pads under clumps are too thin to count.
const pvGrid=new Map(), pvBoxes=[], pvVerts=new Map()
for(const {k,mat,items} of batches.values()){ if(mat.alphaTest>0)continue
 const g=shapes[k]; g.computeBoundingBox(); const P=g.boundingBox
 for(const [m] of items){ const e=m.elements
  if(Math.abs(e[1])+Math.abs(e[2])+Math.abs(e[4])+Math.abs(e[6])+Math.abs(e[8])+Math.abs(e[9])>1e-6)continue
  const xa=e[12]+e[0]*P.min.x, xb=e[12]+e[0]*P.max.x, ya=e[13]+e[5]*P.min.y, yb=e[13]+e[5]*P.max.y, za=e[14]+e[10]*P.min.z, zb=e[14]+e[10]*P.max.z
  const b=[Math.min(xa,xb),Math.max(xa,xb),Math.min(ya,yb),Math.max(ya,yb),Math.min(za,zb),Math.max(za,zb)]
  if(b[3]-b[2]<.03)continue
  const i=pvBoxes.push(b)-1
  for(let x=Math.floor(b[0]);x<=Math.floor(b[1]);x++)for(let z=Math.floor(b[4]);z<=Math.floor(b[5]);z++){const q=x+','+z; if(!pvGrid.has(q))pvGrid.set(q,[]); pvGrid.get(q).push(i)}
 } }
function vertsOf(k){ if(!pvVerts.has(k)){ const p=shapes[k].attributes.position, a=new Float32Array(p.count*3); for(let j=0;j<p.count;j++){a[3*j]=p.getX(j);a[3*j+1]=p.getY(j);a[3*j+2]=p.getZ(j)} pvVerts.set(k,a) } return pvVerts.get(k) }
function plantInStruct(m,a){ const e=m.elements
 for(let j=0;j<a.length;j+=3){ const px=a[j],py=a[j+1],pz=a[j+2]
  const x=e[0]*px+e[4]*py+e[8]*pz+e[12], y=e[1]*px+e[5]*py+e[9]*pz+e[13], z=e[2]*px+e[6]*py+e[10]*pz+e[14]
  const l=pvGrid.get(Math.floor(x)+','+Math.floor(z)); if(!l)continue
  const inSoil=soilRects.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])
  for(const i of l){ const b=pvBoxes[i]; if(inSoil&&b[3]<=.12)continue; if(x>b[0]+.02&&x<b[1]-.02&&y>b[2]+.02&&y<b[3]-.02&&z>b[4]+.02&&z<b[5]-.02)return true } }
 return false }
for(const {k,mat,items} of batches.values()){
 if(mat.alphaTest>0){ const g=shapes[k]; g.computeBoundingBox(); for(let i=items.length-1;i>=0;i--) if(!plantFree(items[i][0],g.boundingBox)||trackGround(items[i][0])||plantInStruct(items[i][0],vertsOf(k))||(items[i][0].elements[13]<.5&&!groundAt(items[i][0].elements[12],items[i][0].elements[14])))items.splice(i,1) } // alphaTest is used only by the plant leaf materials
 const mesh=new T.InstancedMesh(shapes[k],mat,items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 mesh.castShadow=mat!==glass;mesh.receiveShadow=true;scene.add(mesh)
}
batches.clear()
const normal=texture(256,256,(c,w)=>{
 for(let i=0;i<w;i++)for(let j=0;j<w;j++){
 const x=i*pi/128,z=j*pi/128
 c.fillStyle='rgb('+(128+22*sin(8*x+3*sin(4*z))+10*cos(31*x+z))+','+(128+22*sin(14*z+3*cos(5*x))+12*sin(36*z+9*x))+',250)'
 c.fillRect(i,j,1,1)
 }
})
normal.colorSpace=T.NoColorSpace;normal.wrapS=normal.wrapT=T.RepeatWrapping
const water=new T.Water(new T.PlaneGeometry(740,740),{textureWidth:software?288:768,textureHeight:software?288:768,waterNormals:normal,sunDirection:sun.position.clone().normalize(),waterColor:0x1f3b3a,distortionScale:1.6,fog:true})
water.material.fragmentShader=water.material.fragmentShader.replace('vec3( 0.1 ) + reflectionSample * 0.9','vec3( 0.02,0.04,0.04 ) + reflectionSample * vec3(0.24,0.42,0.40)')
const WATER_Y=-1.8 // water plane height; the boat and foam are placed from this in game.js and below
water.rotation.x=-pi/2;water.position.set(-90,WATER_Y,0);scene.add(water)
// Pale shoreline foam along the quay edge at the water line.
const foamM=new T.MeshBasicMaterial({color:0xcfd9d0,transparent:true,opacity:.5,depthWrite:false})
for(const [x,w] of [[-5.5,3],[6.4,5.2]]){const f=new T.Mesh(new T.PlaneGeometry(w,89),foamM);f.rotation.x=-pi/2;f.position.set(x,WATER_Y+.02,-32.5);scene.add(f)}
