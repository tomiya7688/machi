// Atmosphere layer: lights, dust motes, light shafts, grade. Hooked from game.js loop.
const atmo=(()=>{
 renderer.domElement.style.filter='saturate(.91) contrast(1.035) brightness(1.02)'
 const rnd=(a,b)=>a+(b-a)*rand()
 const soft=texture(64,64,(g,w,h)=>{
  const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  r.addColorStop(0,'rgba(255,240,210,1)');r.addColorStop(.4,'rgba(255,240,210,.35)');r.addColorStop(1,'rgba(255,240,210,0)')
  g.fillStyle=r;g.fillRect(0,0,w,h)
 })
 // dust motes
 const N=software?80:170,BX=26,BY=10,BZ=26
 const pos=new Float32Array(N*3),ph=new Float32Array(N*3)
 for(let i=0;i<N;i++){
  pos[i*3]=rnd(-BX,BX);pos[i*3+1]=rnd(-BY,BY);pos[i*3+2]=rnd(-BZ,BZ)
  ph[i*3]=rnd(0,6.28);ph[i*3+1]=rnd(.05,.18);ph[i*3+2]=rnd(.3,.9)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const dustMat=new T.PointsMaterial({map:soft,color:0xffe8c0,size:.11,sizeAttenuation:true,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending,fog:true})
 const dust=new T.Points(geo,dustMat);dust.frustumCulled=false;scene.add(dust)
 // light shafts: tapered open cones, tip at the roof hole, widening toward the floor
 const shaftTex=texture(8,64,(g,w,h)=>{
  const l=g.createLinearGradient(0,0,0,h)
  l.addColorStop(0,'rgba(255,255,255,.9)');l.addColorStop(.6,'rgba(255,255,255,.4)');l.addColorStop(1,'rgba(255,255,255,0)')
  g.fillStyle=l;g.fillRect(0,0,w,h)
 })
 const shafts=[]
 // Blue-green, muted (estimate): the glass-grate light of CLAUDE.md, not a warm sun.
 function shaft(x,y,z,len,r,op){
  const m=new T.Mesh(new T.CylinderGeometry(r*.25,r,len,16,1,true),
   new T.MeshBasicMaterial({map:shaftTex,color:0x9fd8cc,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:true}))
  // sun direction is (-37,58,-31)-ish: light travels toward +x,-y,+z
  const dir=new T.Vector3(37,-58,31).normalize()
  m.position.set(x,y,z).addScaledVector(dir,len/2)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),dir)
  m.renderOrder=3;scene.add(m)
  shafts.push({m,op,p:rnd(0,6.28),s:rnd(.15,.4)})
 }
 // Under each open bay of the arrival-hall ceiling (ARRIVAL_HOLES, world-platform.js; the grating sits at y 5). The tip is at the grating and the shaft falls toward the floor.
 // Radius scales with the bay (estimate). Opacity is kept low, and the weather factor (w.shaft) scales it below.
 ARRIVAL_HOLES.forEach(([x0,x1,z0,z1])=>{
  const r=Math.min(x1-x0,z1-z0)*.4
  shaft((x0+x1)/2,5-r*.17,(z0+z1)/2,5*1.45,r,rnd(.05,.07)) // lowered so the tilted top rim stays under the floor above
 })
 // Platform roof light (estimate: the opening is not matched to a roof mesh). Kept from before, tinted only.
 shaft(4,9,-14,9*1.45,rnd(1.4,2.2),rnd(.025,.05))
 // lamp glow
 const lamps=[[-56,5,22],[6,4,-24]].map((p,i)=>{
  const l=new T.PointLight(0xffb868,.45,10,2);l.position.set(...p);scene.add(l)
  return {l,base:.45,p:i*1.7}
 })
 // weather: a random sequence of 4 states. Each state blends in over 40 s (smoothstep).
 // Targets are ESTIMATES (tune by screenshot). Palette stays dark and muted.
 // The sequence is random per page load (Math.random); no save yet. A save system must store
 // the current state name and its remaining time (curStart, curDur) later.
 // w: pick weight, lo/hi: duration range in minutes (ESTIMATES). The same state never repeats in a row.
 const WX=[
  {name:'薄曇り',w:.35,lo:4,hi:9,fog:.018,sun:1,hemi:1,dist:1,shaft:1,rain:0},
  {name:'霧',w:.2,lo:3,hi:6,fog:.09,sun:.3,hemi:.7,dist:1,shaft:1,rain:0},
  {name:'雨',w:.25,lo:3,hi:8,fog:.06,sun:.2,hemi:.65,dist:2.2,shaft:1,rain:1},
  {name:'雨上がり',w:.2,lo:2,hi:4,fog:.01,sun:1.6,hemi:1.05,dist:1,shaft:2.2,rain:0}
 ]
 const MIN=6e4,FADE=4e4
 const SUN0=sun.intensity
 const HEMI=scene.children.find(o=>o.isHemisphereLight),HEMI0=HEMI.intensity
 const WD=water.material.uniforms.distortionScale,WD0=WD?WD.value:0
 let forced=null
 function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 function byName(n){return WX.find(s=>s.name===n)}
 function dur(s){return (s.lo+(s.hi-s.lo)*Math.random())*MIN}
 // next state: weighted random, excluding the previous state (so no immediate repeat)
 function pickNext(prevName){
  const p=byName(prevName)
  let tot=0
  for(const s of WX)if(s!==p)tot+=s.w
  let r=Math.random()*tot
  for(const s of WX){
   if(s===p)continue
   r-=s.w
   if(r<0)return s.name
  }
  return WX.find(s=>s!==p).name
 }
 let cur=WX[0],prev=WX[3],curStart=0,curDur=dur(cur)
 function weather(now){
  if(forced){cur=prev=forced;curStart=now-FADE;curDur=dur(cur);return forced}
  while(now>=curStart+curDur){
   curStart+=curDur;prev=cur;cur=byName(pickNext(cur.name));curDur=dur(cur)
  }
  const k=smooth((now-curStart)/FADE),o={}
  for(const key of ['fog','sun','hemi','dist','shaft','rain'])o[key]=prev[key]+(cur[key]-prev[key])*k
  return o
 }
 // rain: 1500 short streaks (0.9 m) in a 40 m x 40 m box (x and z) that follows the camera x/z (y 0..14 m).
 // Own RNG so the world seed is not advanced.
 const RN=1500,RH=14,RB=20
 let rs=7
 const rr=()=>((rs=(Math.imul(1664525,rs)+1013904223)>>>0)/4294967296)
 const rx=new Float32Array(RN),rz=new Float32Array(RN),ry=new Float32Array(RN),rp=new Float32Array(RN*6)
 for(let i=0;i<RN;i++){rx[i]=(rr()*2-1)*RB;rz[i]=(rr()*2-1)*RB;ry[i]=rr()*RH}
 const rainGeo=new T.BufferGeometry()
 rainGeo.setAttribute('position',new T.BufferAttribute(rp,3))
 const rainMat=new T.LineBasicMaterial({color:0x6a7b82,transparent:true,opacity:0,depthWrite:false,fog:true})
 const rain=new T.LineSegments(rainGeo,rainMat);rain.frustumCulled=false;scene.add(rain)
 // Roof cover: rain is drawn only where the sky above is open. Each RCELL x RCELL cell (world x/z) stores the highest surface above it,
 // found by a straight-up raycast from RTOP m against the meshes built at load that reach above RMINH (sky dome, water and the rain are left out).
 // Cells are computed on demand, RCAP per frame and only while it rains, then kept. A streak whose head is below the stored surface is hidden.
 // Limits: meshes added after load (island growth tiles, the boat) are not roof candidates; a cell not yet computed hides its streaks for that frame.
 const RCELL=3,RTOP=60,RMINH=1.5,RCAP=4
 scene.updateMatrixWorld(true)
 const roofCand=[],_bb=new T.Box3()
 scene.traverse(o=>{
  if(!o.isMesh||o===sky||o===water||o===rain)return
  let box
  if(o.isInstancedMesh){o.computeBoundingBox();box=o.boundingBox}
  else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();box=o.geometry.boundingBox}
  if(!box)return
  if(_bb.copy(box).applyMatrix4(o.matrixWorld).max.y>RMINH)roofCand.push(o)
 })
 const roofMats=roofCand.map(o=>[].concat(o.material))
 const roofRay=new T.Raycaster(),roofOrg=new T.Vector3(),roofDir=new T.Vector3(0,-1,0)
 const roofMap=new Map()
 // Highest surface above (x,z), or -Infinity for open sky. Back faces count too, so the winding of a roof does not matter.
 function roofAt(x,z){
  roofOrg.set(x,RTOP,z);roofRay.set(roofOrg,roofDir)
  const saved=roofMats.map(ms=>ms.map(m=>{const s=m.side;m.side=T.DoubleSide;return s}))
  const hits=roofRay.intersectObjects(roofCand,false)
  roofMats.forEach((ms,i)=>ms.forEach((m,k)=>{m.side=saved[i][k]}))
  return hits.length?hits[0].point.y:-Infinity
 }
 const roofKey=(ix,iz)=>(ix+8192)*16384+(iz+8192)
 let lastT=null,lastRain=0
 return {update(now,cam){
  const t=now*.001
  const w=weather(now)
  lastRain=w.rain
  const dtS=lastT==null?0:Math.min(.1,(now-lastT)*.001);lastT=now
  dust.position.copy(cam.position)
  // The sky dome (world-core.js, radius 380 at the origin) follows the camera. Left at the origin, it is cut by the far plane (480) once the camera is about 100 m or more from the origin, and the flat background colour shows through as a grey disc.
  sky.position.copy(cam.position)
  const a=geo.attributes.position.array
  for(let i=0;i<N;i++){
   const j=i*3,s=ph[j+1],k=ph[j+2]
   a[j]+=sin(t*k+ph[j])*.004
   a[j+1]-=s*.016;if(a[j+1]<-BY)a[j+1]+=2*BY
   a[j+2]+=cos(t*k*.8+ph[j])*.004
  }
  geo.attributes.position.needsUpdate=true
  dustMat.opacity=.3+.06*sin(t*.4)
  for(const s of shafts)s.m.material.opacity=s.op*(.75+.25*sin(t*s.s+s.p))*w.shaft
  for(const o of lamps)o.l.intensity=o.base*(.95+.03*sin(t*.7+o.p))
  scene.fog.density=w.fog
  sun.intensity=SUN0*w.sun
  HEMI.intensity=HEMI0*w.hemi
  if(WD)WD.value=WD0*w.dist
  const p=cam.position
  rain.position.set(p.x,0,p.z)
  const rainOn=w.rain>0
  let budget=RCAP
  for(let i=0;i<RN;i++){
   ry[i]-=9*dtS;if(ry[i]<0)ry[i]+=RH
   const j=i*6
   rp[j]=rx[i];rp[j+1]=ry[i];rp[j+2]=rz[i]
   rp[j+3]=rx[i];rp[j+4]=ry[i]-.9;rp[j+5]=rz[i]
   if(rainOn){
    const wx=p.x+rx[i],wz=p.z+rz[i],ix=Math.floor(wx/RCELL),iz=Math.floor(wz/RCELL),key=roofKey(ix,iz)
    let c=roofMap.get(key)
    if(c===undefined&&budget>0){budget--;c=roofAt((ix+.5)*RCELL,(iz+.5)*RCELL);roofMap.set(key,c)}
    // a streak under a surface (or in a cell not computed yet) is collapsed to a point, so it draws nothing
    if(c===undefined||ry[i]<c){rp[j+3]=rp[j];rp[j+4]=rp[j+1];rp[j+5]=rp[j+2]}
   }
  }
  rainGeo.attributes.position.needsUpdate=true
  rainMat.opacity=.6*w.rain
 },
 // TEST ONLY: roof surface height at (x,z) (-Infinity = open sky), candidate count, cached cells, streaks drawn in the last frame, and those drawn in the cell at (x,z)
 roofProbe(x,z){let drawn=0,inCell=0;const ix=Math.floor(x/RCELL),iz=Math.floor(z/RCELL)
  for(let i=0;i<RN;i++)if(rp[i*6+1]!==rp[i*6+4]){drawn++;const wx=rain.position.x+rx[i],wz=rain.position.z+rz[i];if(Math.floor(wx/RCELL)===ix&&Math.floor(wz/RCELL)===iz)inCell++}
  return {at:roofAt(x,z),cands:roofCand.length,cells:roofMap.size,drawn,inCell}},
 // Sound (audio.js): current rain level 0..1, and the roof surface height above (x,z) (-Infinity = open sky)
 rainLevel(){return lastRain},
 roofHeight(x,z){return roofAt(x,z)},
 // SCREENSHOTS ONLY: pins one weather state by name ('薄曇り','霧','雨','雨上がり'); null resumes the random sequence
 forceWeather(name){forced=WX.find(s=>s.name===name)||null},
 // TEST ONLY: returns the next state name after prevName (used by the shoot script to check the sequence rules)
 pickNext
}
})()
