// Runs fn for its rand() draws only: every instance it adds to `batches` is removed again.
function unbuilt(fn){
 const before=new Map([...batches].map(([k,b])=>[k,b.items.length]))
 fn()
 for(const [k,b] of [...batches]){if(before.has(k))b.items.length=before.get(k);else batches.delete(k)}
}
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
  // The garland at z -61 hung from nothing (physics audit). It still runs, so the rand() draws are unchanged, but nothing is built.
  const hung=()=>garland(new V(-4,2.81,z),new V(-4,2.81,z-10),.46,4,1.77)
  if(z===-61)unbuilt(hung);else hung()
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
// Floor plants are placed by the rail-side loop in world-roots.js, each rooted in a crack that world-floor.js draws.
// Ivy along the pillars of the platform roof.
for(let z=-74;z<0;z+=4){
 for(const x of [-3.2,3.2]) foliage(x,3.2+rand()*.6,z+rand()*2,1.5,2.2,true,2)
}
