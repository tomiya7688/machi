// The ruined ceiling of the Terminal 1 arrival hall (x -71..-37, z -9..65, underside of the departures floor at y 4.125):
// exposed beams and ducts, what is left of the ceiling panels, the broken bays (ARRIVAL_HOLES, world-platform.js),
// hanging growth at their rims and plants on the floor beneath them.
// Own PRNG: the world rand() sequence is not touched. Nothing here is solid. All sizes are estimates.
;(()=>{
let seed=5521
const R=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const between=(a,b)=>a+R()*(b-a)
const CEIL=4.125
const qe=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
// A faint self-light (estimate) keeps the underside readable: it only gets the dim ground light otherwise.
const soffit=new T.MeshStandardMaterial({map:patina,roughness:.85,emissive:0x202a29})
const bit=(x,y,z,w,h,d,c,q=null)=>piece(0,x,y,z,w,h,d,c,soffit,q)
// Exposed steel: cross beams every 4 m and three long girders (web and bottom flange). They run across the open bays.
for(let z=-6;z<64;z+=4){
 bit(-54,CEIL-.15,z,34,.3,.09,0x6d5a4c)
 bit(-54,CEIL-.33,z,34,.06,.26,0x8f9a96)
}
for(const x of [-63,-54,-42]){
 bit(x,CEIL-.2,28,.14,.4,74,0x66706e)
 bit(x,CEIL-.43,28,.34,.06,74,0x87928f)
}
// Ceiling panels: many have gone; some hang from one edge.
for(let x=-70;x<-37;x+=2)for(let z=-8;z<65;z+=2){
 if(inArrivalHole(x,z))continue
 const r=R(),c=[0x99a19b,0x8b938d,0xa6aca5,0x7d8279][Math.floor(R()*4)]
 if(r<.46)bit(x,CEIL-.035,z,1.9,.05,1.9,c)
 else if(r<.52){const a=between(.5,.95),L=1.5;bit(x,CEIL-.05-sin(a)*L/2,z-.95+cos(a)*L/2,1.8,.05,L,c,qe(a,0,0))}
}
// Ducts, slung under the cross beams. A few lengths have broken loose and sag at one end.
const ductQ=qe(Math.PI/2,0,0)
for(const [x,d] of [[-59,.62],[-46.2,.5]])for(let z=-6,i=0;z<62;z+=4,i++){
 const y=CEIL-.36-d/2-.06,k=R()
 if(k<.12)continue
 const sag=k<.3?between(.22,.38):0,L=3.7,cy=y-sin(sag)*L/2,cz=z+.1+cos(sag)*L/2
 piece(1,x,cy,cz,d,L,d,0x87938f,soffit,qe(Math.PI/2+sag,0,0))
 for(const t of [.15,1.85,3.55])piece(1,x,y-sin(sag)*t,z+.1+cos(sag)*t,d+.05,.07,d+.05,0x59625f,soffit,qe(Math.PI/2+sag,0,0))
 for(const s of [-1,1]){
  const top=CEIL-.3,low=y-d/2
  bit(x+s*(d/2+.02),(top+low)/2,z+.1,.035,top-low,.035,0x4c5552)
  if(!sag)bit(x+s*(d/2+.02),(top+low)/2,z+3.8,.035,top-low,.035,0x4c5552)
 }
}
// Loose cables looping between the beams.
for(let i=0;i<46;i++){
 const x=between(-69,-39),z=-6+4*Math.floor(R()*17),x2=x+between(.8,2.6),drop=between(.4,1.1)
 let px=x,py=CEIL-.36
 for(let j=1;j<=8;j++){const t=j/8,X=x+(x2-x)*t,Y=CEIL-.36-drop*4*t*(1-t);beam(px,py,z,X,Y,z,.028,0x1d2624);px=X;py=Y}
}
// Own instanced cards for the growth: the plant batches would drop any card that touches the steel it hangs from.
const cards=new Map()
function card(mat,x,y,z,w,h,q){
 if(mat!==grass)return // leaf masses are grown by world-growth.js; the calls keep the R() draws
 if(!cards.has(mat))cards.set(mat,[])
 dummy.position.set(x,y,z);dummy.scale.set(w,h,1);dummy.quaternion.copy(q);dummy.updateMatrix();cards.get(mat).push(dummy.matrix.clone())
}
// A thick hanging mass: its top is tucked under the floor edge or a beam, and it tapers downward.
function hangMass(x,z,len,r){
 plantReq.push({k:'hang',x,y:CEIL-.1,z,w:r*2,len:len+.3})
 for(let i=0;i<34;i++){
  const t=R()**1.5,h=between(.45,.95),y=Math.max(2.45+h/2,CEIL-.1-t*len-h/2),k=r*(1-.65*t)
  card(i%3?ivy:leaves,x+between(-k,k),Math.min(y,CEIL-h/2),z+between(-k,k),between(.5,.9)*(1-.35*t),h,qe(between(-.2,.2),R()*6.283,Math.PI+between(-.2,.2)))
 }
}
const columnNear=(x,z,r)=>[-42,-63].some(cx=>Math.abs(x-cx)<r+.4&&[-2,10,20,36,46,58].some(cz=>Math.abs(z-cz)<r+.4))
const clear=(x,z,r)=>!columnNear(x,z,r)&&!solids.some(o=>o.y0<1.2&&o.y1>.05&&x+r>o.x0&&x-r<o.x1&&z+r>o.z0&&z-r<o.z1)
// Growth rooted on the floor: a low mound of leaves ringed with grass.
function thicket(x,z,r){
 if(!clear(x,z,r))return
 plantReq.push({k:'mass',x,y:0,z,w:r*1.7,h:r*.9,depth:.2})
 for(let i=0;i<22;i++){
  const a=R()*6.283,d=Math.sqrt(R())*r*.75,s=between(.45,.85)*(1.1-d/r*.5),y=s*.34+Math.max(0,(1-d/r)*between(0,.45))
  card(leaves,x+cos(a)*d,y,z+sin(a)*d,s,s*.8,qe(between(-.7,.2),R()*6.283,between(-.3,.3)))
 }
 for(let i=0;i<30;i++){
  const a=R()*6.283,d=between(.2,1.25)*r,h=between(.2,.6),X=x+cos(a)*d,Z=z+sin(a)*d
  if(clear(X,Z,.2))card(grass,X,h/2-.01,Z,between(.3,.6),h,qe(0,R()*6.283,0))
 }
}
// The grey-blue overcast seen through a bay. It faces down only, so it is not seen from the departures floor.
const overcast=new T.MeshBasicMaterial({map:texture(256,256,(c,w)=>{
 c.fillStyle='#8da3a8';c.fillRect(0,0,w,w)
 for(let i=0;i<60;i++){const x=R()*w,y=R()*w,r=between(20,70),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,R()<.6?'#bccbcc66':'#5f777f55');g.addColorStop(1,'#8da3a800');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
})})
// Soft blue-green light falling through each bay (estimates): a fading shaft and a pale patch on the floor. The weather-aware cones are in atmosphere.js.
const glow=(stops,radial)=>texture(64,128,(c,w,h)=>{
 const g=radial?c.createRadialGradient(32,64,0,32,64,32):c.createLinearGradient(0,0,0,h)
 stops.forEach(([p,a])=>g.addColorStop(p,'rgba(128,190,178,'+a+')'));c.fillStyle=g
 if(radial){c.setTransform(1,0,0,2,0,-64);c.fillRect(0,0,64,128)}else{
  c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-in'
  const e=c.createLinearGradient(0,0,w,0);e.addColorStop(0,'#0000');e.addColorStop(.3,'#000');e.addColorStop(.7,'#000');e.addColorStop(1,'#0000');c.fillStyle=e;c.fillRect(0,0,w,h)
 }
})
const light=(map,opacity)=>new T.MeshBasicMaterial({map,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
const shaft=light(glow([[0,.9],[.7,.3],[1,0]],false),.2),pool=light(glow([[0,.9],[.6,.45],[1,0]],true),.3)
function sheet(m,x,y,z,w,h,q){const a=new T.Mesh(shapes[2],m);a.position.set(x,y,z);a.scale.set(w,h,1);a.quaternion.copy(q);scene.add(a);cullBy(a)}
ARRIVAL_HOLES.forEach(([x0,x1,z0,z1],n)=>{
 const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2
 // Open grating at the departures level (top y 5), bearing on the slab all round: the floor stays walkable.
 for(let z=z0+.25;z<z1;z+=.5)box(cx,4.975,z,w,.05,.07,0x3a4442)
 for(let x=x0+1;x<x1;x+=2)box(x,4.9,cz,.09,.1,d,0x3a4442)
 sheet(overcast,cx,4.998,cz,w,d,qe(Math.PI/2,0,0))
 // Broken edge: slab shards and bare rebar hanging from the rim.
 for(const [ax,az,ex,ez,L,ix,iz] of [[x0,z0,1,0,w,0,1],[x0,z1,1,0,w,0,-1],[x0,z0,0,1,d,1,0],[x1,z0,0,1,d,-1,0]]){
  for(let s=.3;s<L-.2;s+=between(.45,.9)){
   const x=ax+ex*s,z=az+ez*s,u=between(.2,.75),v=between(.25,.7)
   bit(x+ix*v*.3,CEIL+.12-v*.22,z+iz*v*.3,ex?u:v,between(.08,.2),ex?v:u,[0x8f968f,0x7b817a,0x9ea39a][Math.floor(R()*3)],qe(iz*between(.25,.8),0,-ix*between(.25,.8)))
   if(R()<.6)beam(x,CEIL+.3,z,x+ix*between(.2,.6)+between(-.15,.15),CEIL-between(0,.6),z+iz*between(.2,.6)+between(-.15,.15),.025,0x7a4c33)
  }
  // Curtains along the rim, and thick masses at intervals.
  if(R()<.55)vineRun(ax+ix*.08,az+iz*.08,ax+ex*L+ix*.08,az+ez*L+iz*.08,CEIL+.05,1.2,.3)
 }
 for(const [x,z] of [[x0+.3,z0+.35],[x1-.3,n%2?z0+.4:z1-.35],[n%2?x1-.5:x0+.4,cz+between(-1,1)]])hangMass(x,z,between(.9,1.7),between(.35,.65))
 // One fallen ceiling panel still hinged on the far rim.
 {const a=between(.75,1),L=1.6;bit(cx+between(-.7,.7),CEIL-.05-sin(a)*L/2,z0+cos(a)*L/2,1.8,.06,L,0x9aa29d,qe(a,0,0))}
 // Beneath: growth, fallen panels and light.
 thicket(cx+between(-.6,.6),cz+between(-.6,.6),between(.9,1.2))
 for(let i=0;i<4;i++)thicket(cx+between(-.55,.55)*w,cz+between(-.55,.55)*d,between(.35,.7))
 for(let i=0;i<5;i++){
  const x=cx+between(-.6,.6)*w,z=cz+between(-.6,.6)*d,a=between(.5,1.4),b=between(.35,.9),yaw=R()*Math.PI,t=between(.05,.1)
  const base=looseSpot(x,z,a,b,yaw,t)
  if(base!==null)piece(0,x,base+t/2,z,a,t,b,0x8d948d,metal,qe(0,yaw,0))
 }
 sheet(pool,cx,.03+n*.0005,cz,w*1.25,d*1.25,qe(-Math.PI/2,0,0))
 for(const yaw of [0,Math.PI/2])sheet(shaft,cx,CEIL/2+.05,cz,(yaw?d:w)*.9,CEIL,qe(0,yaw,0))
})
for(const [mat,list] of cards){
 const mesh=new T.InstancedMesh(shapes[2],mat,list.length)
 list.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);cullBy(mesh)
}
})()
