// Atmosphere layer: lights, dust motes, light shafts, grade. Hooked from game.js loop.
const atmo=(()=>{
 renderer.domElement.style.filter='saturate(.82) contrast(1.06) brightness(.97)'
 const rnd=(a,b)=>a+(b-a)*rand()
 const soft=texture(64,64,(g,w,h)=>{
  const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  r.addColorStop(0,'rgba(255,240,210,1)');r.addColorStop(.4,'rgba(255,240,210,.35)');r.addColorStop(1,'rgba(255,240,210,0)')
  g.fillStyle=r;g.fillRect(0,0,w,h)
 })
 // dust motes
 const N=software?120:300,BX=26,BY=10,BZ=26
 const pos=new Float32Array(N*3),ph=new Float32Array(N*3)
 for(let i=0;i<N;i++){
  pos[i*3]=rnd(-BX,BX);pos[i*3+1]=rnd(-BY,BY);pos[i*3+2]=rnd(-BZ,BZ)
  ph[i*3]=rnd(0,6.28);ph[i*3+1]=rnd(.05,.18);ph[i*3+2]=rnd(.3,.9)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const dustMat=new T.PointsMaterial({map:soft,color:0xffe8c0,size:.11,sizeAttenuation:true,transparent:true,opacity:.34,depthWrite:false,blending:T.AdditiveBlending,fog:true})
 const dust=new T.Points(geo,dustMat);dust.frustumCulled=false;scene.add(dust)
 // light shafts: tapered open cones, tip at the roof hole, widening toward the floor
 const shaftTex=texture(8,64,(g,w,h)=>{
  const l=g.createLinearGradient(0,0,0,h)
  l.addColorStop(0,'rgba(255,255,255,.9)');l.addColorStop(.6,'rgba(255,255,255,.4)');l.addColorStop(1,'rgba(255,255,255,0)')
  g.fillStyle=l;g.fillRect(0,0,w,h)
 })
 const shafts=[]
 function shaft(x,y,z,len,r,op){
  const m=new T.Mesh(new T.CylinderGeometry(r*.25,r,len,16,1,true),
   new T.MeshBasicMaterial({map:shaftTex,color:0xffd9a0,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:true}))
  // sun direction is (-37,58,-31)-ish: light travels toward +x,-y,+z
  const dir=new T.Vector3(37,-58,31).normalize()
  m.position.set(x,y,z).addScaledVector(dir,len/2)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),dir)
  m.renderOrder=3;scene.add(m)
  shafts.push({m,op,p:rnd(0,6.28),s:rnd(.15,.4)})
 }
 const sp=[[-52,15,6],[-55,14,16],[-58,15,26],[-54,13,38],[-60,15,48],[-50,12,54],[-57,14,0],[-53,15,32],[4,9,-14],[9,9,-38]]
 sp.forEach((p,i)=>shaft(p[0],p[1],p[2],p[1]*1.45,rnd(1.4,2.6),rnd(.05,.12)))
 // lamp glow
 const lamps=[[-56,5,10],[-56,5,34],[-54,5,50],[6,4,-24]].map((p,i)=>{
  const l=new T.PointLight(0xffb868,.9,12,2);l.position.set(...p);scene.add(l)
  return {l,base:.9,p:i*1.7}
 })
 return {update(now,cam){
  const t=now*.001
  dust.position.copy(cam.position)
  const a=geo.attributes.position.array
  for(let i=0;i<N;i++){
   const j=i*3,s=ph[j+1],k=ph[j+2]
   a[j]+=sin(t*k+ph[j])*.004
   a[j+1]-=s*.016;if(a[j+1]<-BY)a[j+1]+=2*BY
   a[j+2]+=cos(t*k*.8+ph[j])*.004
  }
  geo.attributes.position.needsUpdate=true
  dustMat.opacity=.3+.06*sin(t*.4)
  for(const s of shafts)s.m.material.opacity=s.op*(.75+.25*sin(t*s.s+s.p))
  for(const o of lamps)o.l.intensity=o.base*(.88+.07*sin(t*.7+o.p)+.05*sin(t*2.3+o.p*2))
 }}
})()
