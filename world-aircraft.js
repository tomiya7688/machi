// Three abandoned Boeing 787-8 airliners: two outdoors on the apron, one indoors (world-za001.js), all at real size.
// Outlines are traced from the three-view and the dimension tables of Boeing's 787 airport planning document (D6-58333 Rev Q):
// length 56.72 m, span 60.12 m, fuselage 5.77 m wide and 5.94 m high, fin top about 16.9 m, wheelbase 22.78 m, main gear track 9.8 m,
// engine centres 9.87 m from the centreline (table: 9.73 m), door positions. Traced values are read off the drawing (estimates, about 0.2 m).
// Coordinates used below: u = metres aft of the nose tip, v = metres from the centreline, h = height above the ground.
// Nose points to +x. The wing tips reach z = centre +-30.06; the apron covers +-31.
// Non-solid: nothing is added to `solids`. Private PRNGs: the shared rand() order in the other world files is unchanged.
const AC_X=-139, AC_NOSE=AC_X+28.36, AC_Z=[-11,67]
// Landing gear [u, v]: nose gear, then the two main bogies (world-za001.js uses this for its gear solids).
const AC_GEAR=[[5.41,0],[28.19,-4.9],[28.19,4.9]]
const acPRNG=(()=>{let s=7717;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}})()
const acMats=new Map()
const acMat=c=>{if(!acMats.has(c))acMats.set(c,new T.MeshStandardMaterial({color:c,roughness:.88,metalness:.06,side:T.DoubleSide}));return acMats.get(c)}
const acParts=[] // axis-aligned boxes of the aircraft meshes, for the layout check
const AC_TRIS=[] // triangles of each airframe built (skin and gear, without leaves), for checks in the browser
let acList=[] // plain meshes of the airframe being built; acMergeAll() bakes them into one mesh per material
function acPush(geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;acList.push(m)
 geo.computeBoundingBox();const b=geo.boundingBox
 acParts.push({x0:b.min.x+x,x1:b.max.x+x,y0:b.min.y+y,y1:b.max.y+y,z0:b.min.z+z,z1:b.max.z+z})
 return m
}
const acAdd=(geo,color,x,y,z)=>acPush(geo,acMat(color),x,y,z)
// ---- Geometry helpers
// Monotone piecewise-cubic interpolation through rows [x, a, b, ...]: smooth, and never overshoots the traced points.
function acCurve(rows){
 const n=rows.length,m=rows[0].length-1,d=[]
 for(let c=1;c<=m;c++){
  const sl=[];for(let i=0;i<n-1;i++)sl.push((rows[i+1][c]-rows[i][c])/(rows[i+1][0]-rows[i][0]))
  const t=rows.map((_,i)=>i===0?sl[0]:i===n-1?sl[n-2]:sl[i-1]*sl[i]<=0?0:2/(1/sl[i-1]+1/sl[i]))
  d.push(t)
 }
 return x=>{
  let i=0;while(i<n-2&&x>rows[i+1][0])i++
  const x0=rows[i][0],w=rows[i+1][0]-x0,s=Math.max(0,Math.min(1,(x-x0)/w)),s2=s*s,s3=s2*s
  return d.map((t,c)=>(2*s3-3*s2+1)*rows[i][c+1]+(s3-2*s2+s)*w*t[i]+(-2*s3+3*s2)*rows[i+1][c+1]+(s3-s2)*w*t[i+1])
 }
}
const acLerp=(rows,x)=>{let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;const a=rows[i],b=rows[i+1],s=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));return a.map((v,k)=>v+(b[k]-v)*s)}
// Indexed grid: rows x cols of points [x,y,z] with uv [U,V]. closed joins the last column to the first (seam normals averaged).
function acSurf(rows,uvs,mat,seam=false){
 const nr=rows.length,nc=rows[0].length,pos=[],uv=[],idx=[]
 rows.forEach((r,i)=>r.forEach((p,j)=>{pos.push(...p);uv.push(...uvs[i][j])}))
 for(let i=0;i<nr-1;i++)for(let j=0;j<nc-1;j++){const a=i*nc+j;idx.push(a,a+nc,a+nc+1,a,a+nc+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 if(seam){
  const n=g.attributes.normal
  for(let i=0;i<nr;i++){
   const a=i*nc,b=a+nc-1,v=new V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize()
   n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)
  }
 }
 return acPush(g,mat)
}
// A straight round bar from a to b.
function acRod(a,b,r,color,r2=r){
 const d=new V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length()
 const g=new T.CylinderGeometry(r2,r,L,8);g.translate(0,L/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.translate(...a)
 return acAdd(g,color,0,0,0)
}
// Side-view polygon [[x,y]...] (counter-clockwise or clockwise) extruded to thickness th around z.
function acPlate(pts,z,th,color){
 const g=new T.ExtrudeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),{depth:th,bevelEnabled:false});g.translate(0,0,z-th/2)
 return acAdd(g,color,0,0,0)
}
// ---- Fuselage: [u, top h, bottom h, half width]. Radome tip at h 3.8, crown 8.11, belly 2.17 (D6-58333 side and top views).
const AC_FUS=acCurve([
 [0,3.8,3.8,0],[.08,4.03,3.57,.25],[.34,4.37,3.31,.6],[.77,4.85,3.06,.93],[1.2,5.3,2.89,1.17],[1.7,5.68,2.75,1.38],[2.4,6.25,2.6,1.66],
 [3.35,6.86,2.45,1.98],[4.5,7.36,2.33,2.3],[6,7.75,2.23,2.6],[7.5,7.95,2.18,2.75],[9,8.06,2.17,2.84],[11.5,8.11,2.17,2.885],
 [24,8.11,2.17,2.885],[37,8.11,2.17,2.885],[39,8.1,2.2,2.885],[41,8.06,2.29,2.86],[43.4,8,2.62,2.72],[45.9,7.82,3.1,2.3],[48.8,7.46,3.66,1.6],
 [50.9,7.12,4.2,1.1],[53.1,6.7,4.78,.8],[55,6.34,5.28,.52],[55.86,6.13,5.56,.3]])
// Point on the fuselage skin: th = angle from the crown (+ to the right, +z), off = distance above the skin. Returns [u, h, v].
const acSkin=(u,th,off=0)=>{const [t,b,w]=AC_FUS(u),a=(t-b)/2;return [u,(t+b)/2+(a+off)*cos(th),(w+off)*sin(th)]}
// Skin angle for a height h on side s.
const acAng=(u,h,s)=>{const [t,b]=AC_FUS(u);return s*Math.acos(Math.max(-1,Math.min(1,(h-(t+b)/2)/Math.max(.01,(t-b)/2))))}
// ---- Wing planform [v, leading edge u, trailing edge u, mid-surface h, thickness], traced from the top and front views.
const AC_WING=[[1.5,18.2,30.8,3.6,1.35],[2.9,18.6,30.8,3.75,1.35],[3.7,19.6,30.8,3.85,1.3],[7.3,22.1,30.9,4.32,1.0],[9.7,23.75,31.1,4.65,.8],
 [12.6,25.75,31.5,5.05,.62],[18.2,29.6,33.9,5.82,.45],[23.3,33.1,36,6.45,.32],[27,35.65,37.65,6.93,.23],[28.25,36.7,38.25,7.12,.19],
 [29.5,38.4,39.2,7.4,.11],[29.95,39.4,39.9,7.52,.07],[30.06,40.25,40.36,7.58,.03]]
// Horizontal stabilizer (span 19.81 m) and fin (rows by height h: leading edge u, trailing edge u, thickness).
const AC_STAB=[[.3,46.9,53.4,5.45,.5],[3,48.25,53.5,5.82,.4],[7.7,52.95,55.5,6.45,.22],[9.2,54.55,56.2,6.65,.15],[9.75,55.5,56.55,6.72,.09],[9.9,56.55,56.72,6.74,.02]]
const AC_FIN=[[6.6,42.9,51.9,.6],[7.6,43,52.25,.62],[8.07,43.3,52.4,.58],[8.75,45.2,52.7,.52],[10.2,46.95,53.2,.48],[13,49.85,54.3,.38],[16.28,53.3,55.62,.24],[16.65,54.4,55.77,.17],[16.9,55.45,55.85,.04]]
// Half thickness of the airfoil (fraction of the thickness) at chord fraction c.
const acFoil=c=>5*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c*c*c-.1036*c*c*c*c)
const AC_CH=[];for(let i=0;i<=16;i++)AC_CH.push((1-cos(pi*i/16))/2)
// ---- Weathered paint. Own PRNG (alPRNG) for every stain, streak and line.
const alPRNG=(()=>{let s=2203;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}})()
const alR=(a,b)=>a+(b-a)*alPRNG()
function acBlot(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'0.27)');g.addColorStop(.6,col+'0.12)');g.addColorStop(1,col+'0)')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
const AC_DIRT=['rgba(52,56,44,','rgba(96,66,42,','rgba(44,52,48,','rgba(66,78,48,','rgba(130,128,112,']
// Fuselage: x = u (56 m), y = angle from the crown (0 crown, 1/4 right, 1/2 belly, 3/4 left).
const acFusMap=texture(2048,1024,(c,W,H)=>{
 c.fillStyle='#d2d3ca';c.fillRect(0,0,W,H)
 c.fillStyle='#aab0ab';c.fillRect(0,H*.335,W,H*.33) // grey belly
 for(let i=0;i<340;i++)acBlot(c,alR(0,W),alR(0,H),alR(8,70),AC_DIRT[Math.floor(alPRNG()*5)])
 // Moss and grime on the crown, then rain streaks running down both flanks.
 for(let i=0;i<150;i++){const x=alR(0,W),r=alR(10,42);for(const y of [0,H])acBlot(c,x,y+alR(-30,30),r,AC_DIRT[i%2?3:0])}
 for(let i=0;i<900;i++){
  const s=alPRNG()<.5?1:-1,y=alR(.04,.36)*H,L=alR(20,130),x=alR(0,W),y0=s>0?y:H-y
  const g=c.createLinearGradient(0,y0,0,y0+s*L);g.addColorStop(0,AC_DIRT[i%5===1?1:i%2?0:2]+'0.34)');g.addColorStop(1,AC_DIRT[0]+'0)')
  c.fillStyle=g;c.fillRect(x,Math.min(y0,y0+s*L),alR(1,4),L)
 }
 // Skin joints: barrel joints around the body and a few lap joints along it.
 c.fillStyle='rgba(40,46,42,0.42)'
 for(const u of [1.15,3.9,9,14,20.5,27,33.5,40,45.5,51])c.fillRect(u/56*W,0,2,H)
 for(const f of [.13,.31,.45,.55,.69,.87])c.fillRect(W*.07,f*H,W*.82,1.5)
 c.fillStyle='rgba(58,60,52,0.3)';c.fillRect(0,0,1.1/56*W,H) // radome, a shade darker
})
// Wing and tail skins: x = span fraction, y = chord fraction (0 leading edge).
const acWingMap=texture(1024,512,(c,W,H)=>{
 c.fillStyle='#bfc3bc';c.fillRect(0,0,W,H)
 c.fillStyle='#9da4a1';c.fillRect(0,0,W,H*.07) // bare leading edge
 c.fillStyle='#adb2ab';c.fillRect(0,H*.74,W,H*.26) // flaps and ailerons
 for(let i=0;i<240;i++)acBlot(c,alR(0,W),alR(0,H),alR(6,50),AC_DIRT[Math.floor(alPRNG()*5)])
 for(let i=0;i<420;i++){
  const x=alR(0,W),y=alR(.1,.9)*H,L=alR(20,130),g=c.createLinearGradient(0,y,0,y+L);g.addColorStop(0,AC_DIRT[i%3]+'0.34)');g.addColorStop(1,AC_DIRT[0]+'0)');c.fillStyle=g;c.fillRect(x,y,alR(1,4),L)
 }
 c.fillStyle='rgba(30,36,34,0.62)'
 for(const f of [.11,.58,.74])c.fillRect(0,f*H,W,2)
 for(const f of [.1,.2,.31,.38,.5,.63,.77,.9])c.fillRect(f*W,H*.74,2.5,H*.26)
 for(const f of [.18,.4,.62,.82])c.fillRect(f*W,0,1.5,H*.74)
})
const acSkinMat=new T.MeshStandardMaterial({map:acFusMap,roughness:.8,metalness:.1,side:T.DoubleSide})
const acWingMat=new T.MeshStandardMaterial({map:acWingMap,roughness:.8,metalness:.1,side:T.DoubleSide})
const acLipMat=new T.MeshStandardMaterial({color:0xd5dbda,roughness:.34,metalness:.3,side:T.DoubleSide})
const AC_COL={glass:0x151d20,hole:0x0e1110,frame:0x787f7b,line:0x565e5b,lip:0x9aa09c,cowl:0xbdc1ba,dark:0x262d2e,blade:0x6f7876,tire:0x1b1e1d,hub:0x6c716c,strut:0x7b807a,rust:0x5f4a37,paint:0xb7bbb4,grey:0x8f9691}
// Engine outer cowl [u, radius] (inlet lip to fan nozzle) and the flap track fairings' stations [v].
const AC_NAC=acCurve([[17.76,1.66],[17.9,1.8],[18.3,1.91],[19.2,1.96],[20.5,1.95],[21.7,1.86],[22.7,1.7],[23.5,1.52]])
const AC_ENG={u:17.76,v:9.87,h:2.82}
// Wing growth: leaf cards (leaf-cluster texture, alpha cut-out) piled into masses and curtains. Own seeded PRNG (wcPRNG),
// so rand() keeps its sequence. Heart-shaped leaves in the muted greens of the ivy in world-plants-base.js.
const wcPRNG=(()=>{let s=5521;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}})()
const wcR=(a,b)=>a+(b-a)*wcPRNG()
const wcLeafMap=texture(256,256,c=>{
 c.clearRect(0,0,256,256)
 const cols=['#34452b','#43522f','#4f5d36','#2c3d24','#5a5c34','#607044']
 // Thin stems from the middle, then leaves: dense in the centre, loose at the rim so the card has a ragged soft edge.
 c.strokeStyle='#3a3a24';c.lineWidth=3
 for(let i=0;i<9;i++){const a=i*.7+wcPRNG();c.beginPath();c.moveTo(128,128);c.quadraticCurveTo(128+Math.cos(a+.5)*50,128+Math.sin(a+.5)*50,128+Math.cos(a)*100,128+Math.sin(a)*100);c.stroke()}
 for(let i=0;i<230;i++){
  const a=wcPRNG()*6.283,d=Math.pow(wcPRNG(),.65)*108,r=9+wcPRNG()*9
  c.save();c.translate(128+Math.cos(a)*d,128+Math.sin(a)*d);c.rotate(wcPRNG()*6.283);c.fillStyle=cols[Math.floor(wcPRNG()*cols.length)]
  c.beginPath();c.moveTo(0,r*.6);c.bezierCurveTo(-r*1.1,r*.3,-r,-r*.9,0,-r*.4);c.bezierCurveTo(r,-r*.9,r*1.1,r*.3,0,r*.6);c.fill();c.restore()
 }
})
const wcLeafMat=new T.MeshStandardMaterial({map:wcLeafMap,color:0xaab29a,roughness:.92,alphaTest:.4,vertexColors:true})
let wcCards={pos:[],nor:[],uv:[],col:[]}
// One card: centre c, size w x h, random facing (yaw) and lean (tilt). Both windings carry the same upward normal,
// so neither side turns black. n = horizontal lean of the normal, k = brightness.
function wcCard(c,w,h,tilt,k,n=[0,0]){
 const yw=wcPRNG()*6.283,roll=wcR(-.5,.5)
 const q=new T.Quaternion().setFromEuler(new T.Euler(tilt,yw,roll,'YXZ'))
 const R=new V(w/2,0,0).applyQuaternion(q),U=new V(0,h/2,0).applyQuaternion(q)
 const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[c[0]+R.x*i+U.x*j,c[1]+R.y*i+U.y*j,c[2]+R.z*i+U.z*j])
 const UV=[[0,0],[1,0],[1,1],[0,1]]
 const N=new V(n[0]+wcR(-.3,.3),.8,n[1]+wcR(-.3,.3)).normalize()
 for(const i of [0,1,2,0,2,3,0,2,1,0,3,2]){wcCards.pos.push(...P[i]);wcCards.uv.push(...UV[i]);wcCards.nor.push(N.x,N.y,N.z);wcCards.col.push(k,k*wcR(.96,1.04),k*.95)}
}
// A thick mound sitting on a surface at [x,y,z]: cards fill a half ellipsoid, darker low down, lighter on top.
function wcMound(x,y,z,r,h){
 const n=Math.round(14+r*r*16)
 for(let i=0;i<n;i++){
  const a=wcPRNG()*6.283,d=Math.sqrt(wcPRNG()),top=Math.sqrt(1-d*d*.8),f=wcPRNG(),s=wcR(.6,1)*(.55+r*.3)
  wcCard([x+Math.cos(a)*d*r,y+.08+f*top*h,z+Math.sin(a)*d*r],s,s*.85,wcR(-1.2,.3),.7+.45*f,[Math.cos(a)*d*.6,Math.sin(a)*d*.6])
 }
}
// A curtain hanging from a row of edge points tops[j] (close together): at each point a chain of overlapping cards,
// narrowing downward. len[j] sets the local depth; slow waves and random strands make the hem ragged.
function wcCurtain(tops,len){
 const ph=wcPRNG()*6.283
 tops.forEach(([x,y,z],j)=>{
  const L=len[j]*Math.max(.45,.9+.4*Math.sin(j*.55+ph)*Math.sin(j*.21+ph*2)+wcR(-.45,.6))
  const dx=wcR(-.3,.3)
  for(let d=0;d<L;d+=.32){
   const f=d/Math.max(L,.1),s=(.95-.5*f)*wcR(.8,1.15)
   wcCard([x+dx*(1-f*.4)+wcR(-.12,.12),y-d-s*.2,z+wcR(-.18,.18)],s,s*1.1,wcR(-.35,.35),1-.3*f+wcR(-.1,.1))
  }
 })
}
function wcFlush(){
 const g=new T.BufferGeometry()
 for(const [k,a,n] of [['pos','position',3],['nor','normal',3],['uv','uv',2],['col','color',3]])g.setAttribute(a,new T.Float32BufferAttribute(wcCards[k],n))
 const m=new T.Mesh(g,wcLeafMat);m.castShadow=true;m.receiveShadow=true;scene.add(m)
 wcCards={pos:[],nor:[],uv:[],col:[]}
}
// Bakes the plain meshes of one airframe into one mesh per material (shadow flags kept as a group key).
// Geometry is moved into world space with each mesh's own matrix, so the picture is the same; no rand() is used.
function acMergeAll(){
 const groups=new Map()
 for(const m of acList){
  m.updateMatrix()
  const k=m.material.uuid+(m.castShadow?'s':'-')+(m.receiveShadow?'r':'-')
  if(!groups.has(k))groups.set(k,{mat:m.material,cs:m.castShadow,rs:m.receiveShadow,gs:[]})
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(m.matrix);groups.get(k).gs.push(g)
 }
 for(const {mat,cs,rs,gs} of groups.values()){
  const n=gs.reduce((a,g)=>a+g.attributes.position.count,0)
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),hasUV=gs.every(g=>g.attributes.uv),uv=hasUV?new Float32Array(n*2):null
  let o=0
  for(const g of gs){
   pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3)
   if(hasUV)uv.set(g.attributes.uv.array,o*2)
   o+=g.attributes.position.count
  }
  const mg=new T.BufferGeometry()
  mg.setAttribute('position',new T.BufferAttribute(pos,3));mg.setAttribute('normal',new T.BufferAttribute(nor,3))
  if(hasUV)mg.setAttribute('uv',new T.BufferAttribute(uv,2))
  const m=new T.Mesh(mg,mat);m.castShadow=cs;m.receiveShadow=rs;scene.add(m)
 }
 acList=[]
}
// ---- One airframe. ox, oy: origin (default: the outdoor apron position). Indoor (world-za001.js) passes its own centre and height.
const acAirframe=(cz,ox=AC_X,oy=0)=>{
 const G=oy-.9, X=u=>ox+28.36-u, Y=h=>G+h
 const P=(u,h,v)=>[X(u),Y(h),cz+v]
 const S=(u,th,off=0)=>P(...acSkin(u,th,off))
 const first=acList.length

 // Fuselage loft.
 {
  const us=[0,.02,.06,.12,.2,.34,.5]
  for(let u=.77;u<9;u+=.35)us.push(u)
  for(let u=9;u<38;u+=1.45)us.push(u)
  for(let u=38;u<55.5;u+=.6)us.push(u)
  us.push(55.86)
  const N=56,rows=[],uvs=[]
  for(const u of us){
   const r=[],t=[]
   for(let j=0;j<=N;j++){const th=j/N*2*pi;r.push(S(u,j===N?0:th));t.push([u/56,1-j/N])}
   rows.push(r);uvs.push(t)
  }
  acSurf(rows,uvs,acSkinMat,true)
  // APU exhaust: the open end of the tail cone.
  const [t,b,w]=AC_FUS(55.86)
  const g=new T.CircleGeometry(1,16);g.scale(w,(t-b)/2,1);g.rotateY(pi/2)
  acAdd(g,AC_COL.hole,X(55.86),Y((t+b)/2),cz)
 }
 // A patch on the skin: corners in [u, angle], subdivided so it follows the curve.
 const patch=(q,color,off=.012,n=4)=>{
  const rows=[],uvs=[]
  for(let i=0;i<=n;i++){
   const r=[],t=[],a=i/n
   for(let j=0;j<=n;j++){
    const b=j/n,k=c=>(q[0][c]*(1-b)+q[1][c]*b)*(1-a)+(q[3][c]*(1-b)+q[2][c]*b)*a
    r.push(S(k(0),k(1),off));t.push([b,a])
   }
   rows.push(r);uvs.push(t)
  }
  acSurf(rows,uvs,acMat(color))
 }
 // The same, given as a side-view rectangle u0..u1, h0..h1 on side s.
 const rect=(u0,u1,h0,h1,s,color,off,n=3)=>patch([[u0,acAng(u0,h1,s)],[u1,acAng(u1,h1,s)],[u1,acAng(u1,h0,s)],[u0,acAng(u0,h0,s)]],color,off,n)
 // Cockpit: two flat-topped front panes and two side panes with a pointed aft corner, in a dark surround.
 for(const s of [-1,1]){
  const d=a=>s*a*pi/180
  for(const [q,c,o] of [
   [[[1.5,d(.5)],[2.72,d(.5)],[3.02,d(31)],[1.86,d(39)]],AC_COL.line,.01],
   [[[1.93,d(37)],[3.0,d(31)],[3.62,d(50)],[2.45,d(65)]],AC_COL.line,.01],
   [[[1.6,d(2.5)],[2.62,d(2.5)],[2.9,d(29)],[1.93,d(36)]],AC_COL.glass,.022],
   [[[2.05,d(39.5)],[2.93,d(34)],[3.47,d(50.5)],[2.51,d(61.5)]],AC_COL.glass,.022]])patch(q,c,o,6)
 }
 // Cabin windows: 0.27 x 0.47 m at 0.61 m pitch, centre h 5.72. About one pane in eight is broken out.
 for(const s of [-1,1])for(const [a,b] of [[8.2,13.6],[16.7,31],[33.4,38.6],[39.6,41.8]])for(let u=a;u<=b;u+=.61){
  const broken=acPRNG()<.13
  const pane=(w,h,color,off)=>{
   const g=[],c=5.72
   for(let k=0;k<8;k++){const an=(k+.5)/8*2*pi,x=cos(an),y=sin(an);g.push([u+Math.sign(x)*Math.sqrt(Math.abs(x))*w,c+Math.sign(y)*Math.sqrt(Math.abs(y))*h])}
   const pos=[],m=S(u,acAng(u,c,s),off)
   for(let k=0;k<8;k++)for(const p of [g[k],g[(k+1)%8]].map(p=>S(p[0],acAng(p[0],p[1],s),off)).concat([m]))pos.push(...p)
   const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pos,3));gg.computeVertexNormals();acAdd(gg,color,0,0,0)
  }
  pane(.19,.29,AC_COL.frame,.012);pane(.135,.23,broken?AC_COL.hole:AC_COL.glass,.022)
 }
 // Doors: outlines (passenger doors both sides; cargo doors right, bulk door left), with a small window in each passenger door.
 const door=(u0,u1,h0,h1,s,w=.055)=>{
  rect(u0,u1,h1-w,h1,s,AC_COL.line,.02);rect(u0,u1,h0,h0+w,s,AC_COL.line,.02)
  rect(u0,u0+w,h0,h1,s,AC_COL.line,.02,4);rect(u1-w,u1,h0,h1,s,AC_COL.line,.02,4)
 }
 for(const s of [-1,1])for(const u of [6.3,15.32,32.39,43.56]){door(u-.55,u+.55,4.76,6.64,s);rect(u-.1,u+.1,5.55,5.95,s,AC_COL.glass,.025,2)}
 door(9.7,12.4,2.85,4.55,1);door(35.9,38.5,2.85,4.55,1);door(41.2,42.15,3.2,4.35,-1)
 // Missing skin panels: a rounded, uneven opening into the dark, a torn-edge stain around it and two frames inside.
 // map(x,y,off) turns panel coordinates (x, y in -1..1) into a point off the skin.
 const opening=(map,ph)=>{
  const fill=(k,color,off)=>{
   const pts=[],n=20
   for(let i=0;i<n;i++){const a=i/n*2*pi,x=cos(a),y=sin(a),w=k*(1+.13*sin(a*2+ph)+.09*sin(a*3-ph*2));pts.push(map(Math.sign(x)*Math.pow(Math.abs(x),.6)*w,Math.sign(y)*Math.pow(Math.abs(y),.6)*w,off))}
   const pos=[],m=map(0,0,off+.006)
   for(let i=0;i<n;i++)pos.push(...m,...pts[i],...pts[(i+1)%n])
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();acAdd(g,color,0,0,0)
  }
  fill(1.16,AC_COL.rust,.012);fill(1,AC_COL.hole,.022)
  for(const x of [-.34,.38])for(let k=0;k<4;k++){const y=-.8+.4*k;acRod(map(x,y,.035),map(x+.03,y+.4,.035),.022,AC_COL.frame)}
 }
 for(const [u,s,h,w,ht] of [[19.9,1,6.85,1.1,.55],[40.6,1,6.7,.8,.65],[14.2,-1,4.4,.95,.7],[36,-1,6.9,1.2,.5]])
  opening((x,y,off)=>{const uu=u+x*w/2,hh=h+y*ht/2;return S(uu,acAng(uu,hh,s),off)},u)
 // Blade antennas on the crown and below the belly.
 for(const [u,h,l] of [[9.5,8.04,.45],[20,8.08,.55],[36,8.08,.45],[13,2.2,-.4]])acPlate([[X(u),Y(h)],[X(u+.6),Y(h)],[X(u+.55),Y(h+l)],[X(u+.3),Y(h+l)]],cz,.05,AC_COL.grey)

 // Wing-to-body fairing: [u, half width, bottom h, top h], a rounded-box cross section.
 {
  const F=acCurve([[15.9,.3,2.6,3.0],[16.8,1.8,2.25,3.7],[18.5,2.85,2.02,4.2],[21,3.3,1.95,4.35],[28.5,3.35,1.95,4.3],[31.5,3.1,2.0,4.1],[33.5,2.3,2.15,3.75],[35.3,.3,2.3,2.8]])
  const rows=[],uvs=[],sq=x=>Math.sign(x)*Math.pow(Math.abs(x),.72)
  for(let i=0;i<=44;i++){
   const u=15.9+19.4*i/44,[w,b,t]=F(u),r=[],tt=[]
   for(let j=0;j<=32;j++){const a=j/32*2*pi;r.push(P(u,(t+b)/2+(t-b)/2*sq(cos(a)),w*sq(sin(a))));tt.push([u/56,.38+.24*j/32])}
   rows.push(r);uvs.push(tt)
  }
  acSurf(rows,uvs,acSkinMat,true)
 }
 // A lifting surface: table rows [v, le, te, h, thickness], airfoil sections, upper and lower skin in one loop.
 const foil=(table,s,span)=>{
  const vs=[];for(let i=0;i<table.length-1;i++){const a=table[i][0],b=table[i+1][0],n=Math.max(1,Math.ceil((b-a)/1.5));for(let k=0;k<n;k++)vs.push(a+(b-a)*k/n)}
  vs.push(table[table.length-1][0])
  const rows=[],uvs=[]
  for(const v of vs){
   const [,le,te,h,th]=acLerp(table,v),r=[],t=[]
   for(let i=AC_CH.length-1;i>=0;i--){const c=AC_CH[i];r.push(P(le+(te-le)*c,h+th*acFoil(c)*1.08,s*v));t.push([v/span,1-c])}
   for(let i=1;i<AC_CH.length;i++){const c=AC_CH[i];r.push(P(le+(te-le)*c,h-th*acFoil(c)*.92,s*v));t.push([v/span,1-c])}
   rows.push(r);uvs.push(t)
  }
  acSurf(rows,uvs,acWingMat)
 }
 for(const s of [-1,1]){
  foil(AC_WING,s,30.06)
  foil(AC_STAB,s,10)
 }
 // Wing tops: a missing panel with ribs on each wing.
 const wingTop=(v,c,off=0)=>{const [,le,te,h,th]=acLerp(AC_WING,v);return [le+(te-le)*c,h+th*acFoil(c)*1.08+off]}
 for(const [s,v] of [[1,12],[-1,21]])opening((x,y,off)=>{const [u,h]=wingTop(v+x*.85,.43+y*.11,off);return P(u,h,s*(v+x*.85))},v)
 // Fin: the same airfoil, sections stacked in height.
 {
  const hs=[];for(let i=0;i<AC_FIN.length-1;i++){const a=AC_FIN[i][0],b=AC_FIN[i+1][0],n=Math.max(1,Math.ceil((b-a)/.8));for(let k=0;k<n;k++)hs.push(a+(b-a)*k/n)}
  hs.push(16.9)
  const rows=[],uvs=[]
  for(const h of hs){
   const [,le,te,th]=acLerp(AC_FIN,h),r=[],t=[]
   for(let i=AC_CH.length-1;i>=0;i--){const c=AC_CH[i];r.push(P(le+(te-le)*c,h,th*acFoil(c)));t.push([(h-6.6)/10.3,1-c])}
   for(let i=1;i<AC_CH.length;i++){const c=AC_CH[i];r.push(P(le+(te-le)*c,h,-th*acFoil(c)));t.push([(h-6.6)/10.3,1-c])}
   rows.push(r);uvs.push(t)
  }
  acSurf(rows,uvs,acWingMat)
 }
 // Flap track fairings (canoes) under the trailing edge: three each side, ending about 1 m behind it.
 for(const s of [-1,1])for(const [v,len,r] of [[8.3,6.2,.36],[14.7,5.2,.3],[19.6,4.4,.25]]){
  const [,,te,h,th]=acLerp(AC_WING,v),u1=te+1.15,u0=u1-len,rows=[],uvs=[]
  for(let i=0;i<=16;i++){
   const f=i/16,u=u0+len*f,k=Math.pow(Math.max(0,sin(pi*Math.pow(f,.8))),.65)*r,yc=h-th*.3-r*.75+.25*f*f,row=[]
   for(let j=0;j<=12;j++){const a=j/12*2*pi;row.push(P(u,yc+cos(a)*k*1.35,s*v+sin(a)*k*.8))}
   rows.push(row);uvs.push(row.map((_,j)=>[v/30,.2]))
  }
  acSurf(rows,uvs,acWingMat,true)
 }

 // Engines (GEnx / Trent 1000 class): inlet lip, fan, spinner, cowl with chevrons, core nozzle with chevrons, plug, pylon.
 for(const s of [-1,1]){
  const ez=s*AC_ENG.v,eh=AC_ENG.h,NS=64
  // Rings around the engine axis: prof(i, angle) returns [u, radius].
  const ring=(n,prof,color,mat)=>{
   const rows=[]
   for(let i=0;i<=n;i++){const row=[];for(let j=0;j<=NS;j++){const a=j/NS*2*pi,[u,r]=prof(i,a,j);row.push(P(u,eh+cos(a)*r,ez+sin(a)*r))}rows.push(row)}
   return acSurf(rows,rows.map(r=>r.map((_,j)=>[j/NS,0])),mat||acMat(color),true)
  }
  const tooth=j=>Math.abs((j%4)-2)/2 // 16 chevrons
  const lip=[[18.32,1.52],[18.05,1.47],[17.86,1.5],[17.76,1.6],[17.77,1.69],[17.86,1.77],[18.08,1.855]]
  ring(lip.length-1,i=>lip[i],0,acLipMat)
  ring(20,(i,a,j)=>{const f=i/20,u=18.08+(23.3-18.08)*f+(i===20?.3*tooth(j):0);return [u,AC_NAC(Math.min(u,23.5))[0]-(i===20?.05*tooth(j):0)]},AC_COL.cowl)
  ring(1,i=>[18.32+i*.75,1.52-i*.06],AC_COL.dark)            // inlet duct
  ring(1,i=>[23.3-i*3.9,1.47-i*.05],AC_COL.hole)             // fan duct inside the nozzle
  ring(1,i=>[19.4,i?1.45:0],AC_COL.hole)                     // behind the fan
  // Fan blades: 18 wide, twisted and swept.
  for(let b=0;b<18;b++){
   const a0=b/18*2*pi,rows=[]
   for(let i=0;i<=5;i++){const f=i/5,r=.42+1.0*f,a=a0+.3*f*f,w=.16+.26*f;rows.push([-1,1].map(k=>P(19.02+k*.11*(1-f*.4),eh+cos(a+k*w/r/2)*r,ez+sin(a+k*w/r/2)*r)))}
   acSurf(rows,rows.map(r=>r.map(()=>[0,0])),acMat(AC_COL.blade))
  }
  const sp=[[18.28,0],[18.36,.14],[18.55,.28],[18.8,.39],[19.1,.45]]
  ring(sp.length-1,i=>sp[i],AC_COL.dark)
  // The spinner's spiral mark.
  for(let k=0;k<20;k++){const f=k/20,f2=(k+1.1)/20,q=g=>{const u=18.36+.62*g,r=acLerp(sp,u)[1]+.015,a=g*4.5+s;return P(u,eh+cos(a)*r,ez+sin(a)*r)};acRod(q(f),q(f2),.015+.025*f,AC_COL.lip)}
  // Core cowl, its chevrons, and the exhaust plug.
  ring(8,(i,a,j)=>{const f=i/8,u=21.6+2.55*f+(i===8?.28*tooth(j):0);return [u,1.12-.2*f*f-(i===8?.03*tooth(j):0)]},AC_COL.frame)
  ring(1,i=>[23.5,i?1.06:.0],AC_COL.hole)
  const plug=[[23.6,.66],[24.3,.62],[25,.36],[25.6,.03]]
  ring(plug.length-1,i=>plug[i],AC_COL.rust)
  // A cowl panel gone on the outboard side of the left engine.
  if(s<0)opening((x,y,off)=>{const u=20.45+x*.75,a=-1.4+y*.36,r=AC_NAC(u)[0]+off;return P(u,eh+cos(a)*r,ez+sin(a)*r)},1.3)
  // Pylon: a side-view plate from the nacelle top to the wing's lower surface.
  acPlate([[19.3,4.62],[21.2,4.95],[23.9,4.8],[27.6,4.4],[25.6,3.65],[23.4,3.7],[22,4.2]].map(([u,h])=>[X(u),Y(h)]),cz+ez,.42,AC_COL.paint)
  // Nacelle strakes.
  acPlate([[18.9,4.05],[20.4,4.4],[20.4,4.55]].map(([u,h])=>[X(u),Y(h)]),cz+ez-s*1.45,.06,AC_COL.grey)
  // Collision only (not in `solids`, so plants ignore it): a walker goes around the nacelle (north of Z 1.2 on the apron) instead of passing through it.
  walls.push([X(23.6)-.29,X(17.76)+.29,cz+ez-1.95-.29,cz+ez+1.95+.29,oy-.05,Y(4.8)])
 }

 // Landing gear. Tyres stand on the ground (h = radius).
 const wheel=(u,v,r,w)=>{
  const h=w/2,prof=[[r*.55,-h*.8],[r*.82,-h],[r*.95,-h*.82],[r,-h*.4],[r,h*.4],[r*.95,h*.82],[r*.82,h],[r*.55,h*.8]]
  const g=new T.LatheGeometry(prof.map(([a,b])=>new T.Vector2(a,b)),24);g.rotateX(pi/2);acAdd(g,AC_COL.tire,X(u),Y(r),cz+v)
  const d=new T.CylinderGeometry(r*.56,r*.56,w*.84,16);d.rotateX(pi/2);acAdd(d,AC_COL.hub,X(u),Y(r),cz+v)
  const c=new T.CylinderGeometry(r*.16,r*.16,w*1.02,10);c.rotateX(pi/2);acAdd(c,AC_COL.dark,X(u),Y(r),cz+v)
 }
 {
  const [u]=AC_GEAR[0],r=.51
  for(const s of [-1,1])wheel(u,s*.36,r,.41)
  acRod(P(u,r,-.36),P(u,r,.36),.09,AC_COL.strut)
  acRod(P(u,r,0),P(u,1.45,0),.11,AC_COL.lip);acRod(P(u,1.35,0),P(u,2.7,0),.18,AC_COL.strut)
  acRod(P(u,1.5,0),P(u-1.25,2.45,0),.08,AC_COL.strut)
  acRod(P(u+.05,r+.15,0),P(u+.45,1.05,0),.05,AC_COL.strut);acRod(P(u+.45,1.05,0),P(u+.12,1.6,0),.05,AC_COL.strut)
  for(const s of [-1,1])acPlate([[u-1.1,2.45],[u+.55,2.45],[u+.45,1.55],[u-.9,1.6]].map(([a,b])=>[X(a),Y(b)]),cz+s*.58,.05,AC_COL.paint)
 }
 for(const [u,v] of AC_GEAR.slice(1)){
  const s=Math.sign(v),r=.635,d=.73
  for(const du of [-d,d]){for(const k of [-1,1])wheel(u+du,v+k*.65,r,.5);acRod(P(u+du,r,v-.65),P(u+du,r,v+.65),.1,AC_COL.strut)}
  acRod(P(u-d,r,v),P(u+d,r,v),.15,AC_COL.strut)               // bogie beam
  acRod(P(u,r,v),P(u,2,v),.16,AC_COL.lip);acRod(P(u,1.85,v),P(u-.25,4.3,v),.26,AC_COL.strut) // oleo and outer cylinder
  acRod(P(u,2.2,v),P(u-.2,3.7,v-s*2),.12,AC_COL.strut)        // side brace to the body
  acRod(P(u,1.9,v),P(u-2,3.9,v),.11,AC_COL.strut)             // drag brace
  acRod(P(u+.2,r+.2,v),P(u+.65,1.55,v),.07,AC_COL.strut);acRod(P(u+.65,1.55,v),P(u+.2,2.2,v),.07,AC_COL.strut) // torque links
  acPlate([[u-.75,4.1],[u+.55,4.15],[u+.35,2.1],[u-.45,2.0]].map(([a,b])=>[X(a),Y(b)]),cz+v+s*.36,.07,AC_COL.paint) // strut door
 }
 // Collision only (walls, not `solids`). A walker is 1.68 m tall and a wall blocks only where its bottom is below that, so each box
 // starts at the lowest skin point of its piece: the fuselage belly is 2.17 m up and the wing lower skin about 2.9 m, so a walker passes under them.
 // The gear reaches the ground and blocks.
 {
  // Fuselage: one box per 3 m of length, from the lowest belly point to the crown, half width of the widest section.
  for(let u0=0;u0<55.86;u0+=3){
   const u1=Math.min(55.86,u0+3);let lo=1e9,hi=-1e9,w=0
   for(let k=0;k<=6;k++){const [t,b,hw]=AC_FUS(u0+(u1-u0)*k/6);lo=Math.min(lo,b);hi=Math.max(hi,t);w=Math.max(w,hw)}
   walls.push([X(u1),X(u0),cz-w,cz+w,G+lo,G+hi])
  }
  // Wings: one box per 4 m of span on each side, from the lowest lower-skin point to the highest upper-skin point.
  for(const s of [-1,1])for(let v0=1.5;v0<30;v0+=4){
   const v1=Math.min(30.06,v0+4);let lo=1e9,hi=-1e9,xa=1e9,xb=-1e9
   for(let k=0;k<=8;k++){
    const [,le,te,h,th]=acLerp(AC_WING,v0+(v1-v0)*k/8);xa=Math.min(xa,le);xb=Math.max(xb,te)
    for(const c of [0,.25,.5,.75,1]){lo=Math.min(lo,h-th*acFoil(c)*.92);hi=Math.max(hi,h+th*acFoil(c)*1.08)}
   }
   walls.push([X(xb),X(xa),Math.min(cz+s*v0,cz+s*v1),Math.max(cz+s*v0,cz+s*v1),G+lo,G+hi])
  }
  // Gear: the nose gear, then each main bogie, as one box from the ground to the top of its strut (nose 2.7 m, bogie 4.3 m).
  {
   const [u,v]=AC_GEAR[0]
   walls.push([X(u)-.6,X(u)+.6,cz+v-.6,cz+v+.6,G,G+2.7])
  }
  for(const [u,v] of AC_GEAR.slice(1))walls.push([X(u)-1.05,X(u)+1.05,cz+v-1,cz+v+1,G,G+4.3])
 }

 let tris=0
 for(const m of acList.slice(first))tris+=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3
 AC_TRIS.push(tris)

 // ---- Growth: thick leaf masses. Kept to parts of each surface so the aircraft's outline still reads.
 const edge=(table,s,v)=>{const [,le,te,h,th]=acLerp(table,v);return {le,te,h,th}}
 // A mass on a wing or stabilizer at chord fraction c.
 const perch=(table,s,v,c,r,ht)=>{const e=edge(table,s,v),u=e.le+(e.te-e.le)*c;wcMound(X(u),Y(e.h+e.th*acFoil(c)*1.08-.05),cz+s*v,r,ht)}
 // Curtain hanging from the trailing edge between v0 and v1, deepest in the middle and tapering to both ends.
 const hang=(table,s,v0,v1,depth)=>{
  const tops=[],len=[]
  for(let v=v0;v<=v1;v+=.3){const e=edge(table,s,v);tops.push([X(e.te)+.12,Y(e.h),cz+s*v]);len.push(depth*Math.max(.15,Math.pow(sin(pi*(v-v0)/(v1-v0)),.6)))}
  wcCurtain(tops,len)
  for(let v=v0+.3;v<v1-.3;v+=.8){const k=sin(pi*(v-v0)/(v1-v0));perch(table,s,v,.93,.35+.55*k,.25+.4*k)}
 }
 // Vines draped on the body: leaf cards lying on the skin in layers around (u, angle).
 const drape=(u,th,ru,rt,n)=>{
  for(let i=0;i<n;i++){
   const a=wcPRNG()*6.283,d=Math.sqrt(wcPRNG()),uu=u+cos(a)*d*ru,tt=th+sin(a)*d*rt,off=.06+wcPRNG()*.38*(1-d)
   const p=S(uu,tt,off),q=S(uu,tt,off+1),s=wcR(.65,1.15)
   wcCard(p,s,s*.9,Math.abs(tt)<.7?wcR(-1.4,-1):wcR(-.45,.1),.72+.4*(1-d)+wcR(-.1,.1),[(q[0]-p[0])*.8,(q[2]-p[2])*.8])
  }
 }
 // Left and right differ, so the growth does not look stamped.
 hang(AC_WING,1,3.6,8.8,2.6);hang(AC_WING,1,15.5,22,3.1)
 hang(AC_WING,-1,10.6,16.5,3.0);hang(AC_WING,-1,23,27.5,2.1)
 for(const [s,v,c,r] of [[1,4.4,.6,1.3],[1,6,.7,1.1],[1,7.4,.45,.8],[1,17.5,.7,1.0],[1,19,.55,.8],[1,27,.6,.6],[-1,4.2,.35,.9],[-1,12.8,.65,1.1],[-1,14,.5,.75],[-1,25,.6,.7]])perch(AC_WING,s,v+wcR(-.3,.3),c,r,r*.75)
 hang(AC_STAB,1,4,8.6,1.9);hang(AC_STAB,-1,2.6,5,1.3)
 perch(AC_STAB,1,4.6,.6,.9,.6);perch(AC_STAB,-1,3.4,.6,.8,.55)
 drape(14.5,.1,2.6,.75,230);drape(12.6,.75,1,.55,60);drape(30.5,-.2,3,.7,240);drape(33.6,-.95,.9,.7,80);drape(45,.15,2,.8,150)
 for(const [u,r] of [[14,1.1],[29.6,1.2],[31.6,.9],[44.6,.8]]){const p=S(u,0,-.15);wcMound(p[0],p[1],p[2],r,r*.65)}
 // Climbers: ivy stems that rise from the apron (G) into the underside of a wing or a gear strut. Each one is a run of
 // cards that narrows toward the top, leans and wanders sideways, skips some steps (gaps), and carries a thin dark
 // stem card and the odd side shoot. Nothing is placed without a support at its top end.
 const climber=(base,top,w0,w1,lean)=>{
  const [bx,by,bz]=base,[tx,ty,tz]=top,L=Math.hypot(tx-bx,ty-by,tz-bz),ph=wcPRNG()*6.283,steps=Math.max(5,Math.round(L/.4))
  const at=f=>[bx+(tx-bx)*f+lean*sin(pi*f)*(1-f*.5)+.18*sin(f*6.5+ph)*f,by+(ty-by)*f,bz+(tz-bz)*f+.22*sin(f*4.3+ph*1.7)*f]
  for(let i=0;i<=steps;i++){
   const f=i/steps,p=at(f),w=(w0+(w1-w0)*f)*wcR(.7,1.2),mid=i>0&&i<steps
   if(mid&&wcPRNG()<.2)continue
   if(i<steps){const q=at(f+1/steps);wcCard(p,.06,Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])*1.1,wcR(-.2,.2),.28+.12*f)}
   wcCard(p,w,w*1.15,wcR(-.5,.5),.55+.4*f+wcR(-.08,.08))
   if(mid&&wcPRNG()<.35){const sd=(wcPRNG()<.5?-1:1)*wcR(.25,.5)*(w0+.2);wcCard([p[0]+sd*.7,p[1]+.1,p[2]+sd*.5],w*.6,w*.8,wcR(-.6,0),.45+.25*f)}
  }
 }
 // Wing underside at chord fraction c, a little below the skin so the top of the stem tucks against it.
 const under=(s,v,c)=>{const e=edge(AC_WING,s,v),u=e.le+(e.te-e.le)*c;return [X(u),Y(e.h-e.th*acFoil(c)*.92+.02),cz+s*v]}
 for(const [s,v,c,lean] of [[1,7.2,.78,.5],[-1,6.6,.7,-.45]]){
  const t=under(s,v,c)
  climber([t[0]+.9,G,t[2]-s*.5],t,.95,.35,lean)
 }
 // Gear: a stem up each main strut, from the apron on the inboard side of the wheels to the strut brace.
 for(const [u,v] of AC_GEAR.slice(1)){
  const s=Math.sign(v),x=X(u),z=cz+v
  climber([x+1.3,G,z-s*1.5],[x+.25,Y(2.1),z+s*.3],.9,.3,-.4)
 }
 wcFlush()
}
// Apron: 60.5 x 62 m per aircraft, top y -0.9 (unchanged), bottom -4.2. Covers the wheels and the wing tips (+-30.06 m).
for(const cz of AC_Z){
 box(-139.75,(-.9-4.2)/2,cz,60.5,3.3,62,0x6f7470)
 acAirframe(cz)
 acMergeAll()
 // Grass and moss tufts on the apron top, rooted in the cracks; skipped under the gear and off any solid.
 for(let i=0;i<22;i++){
  const x=-169+acPRNG()*58, z=cz-29+acPRNG()*58
  if(AC_GEAR.some(([u,v])=>Math.abs(x-(AC_NOSE-u))<2.2&&Math.abs(z-cz-v)<1.8))continue
  const s=.8+acPRNG()*.6,h=.9+acPRNG()*.6
  if(!plantClear(x,-.9,z,s,h))continue
  piece(2,x,-.9,z,s,h,1,0xffffff,grass,new T.Quaternion().setFromEuler(new T.Euler(acPRNG()*.5-.25,acPRNG()*pi,0,'YXZ')))
 }
 for(let i=0;i<5;i++)box(-169+acPRNG()*58,-.88,cz-25+acPRNG()*50,1.6,.04,1.2,0x4f5d4e)
}
