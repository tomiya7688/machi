// Two abandoned Boeing 787-8 airliners parked outdoors on the apron, at real size.
// Length 56.72 m is from the Wikipedia comparison table (787-8). Wingspan about 60 m, height about 17 m and
// fuselage diameter about 5.77 m are ESTIMATES (5.77 m is the 787-9 width from the same table; the rest is not verified).
// Nose points to +x. Centre x moved from -136 to -139 (3 m west) so the nose clears the column at x -106.
// Centre z stays at -11 and 67. Wing tips reach z = centre +-30 (estimate); the apron covers +-31.
// Non-solid, like the old model: nothing is added to `solids`, so the player and plants are not blocked.
// Private PRNG (acPRNG): the shared rand() order in the other world files is unchanged.
const AC_X=-139, AC_NOSE=AC_X+28.36, AC_Z=[-11,67]
const AC_YA=4.6 // fuselage axis height (belly about 2.6 m above the apron top, estimate)
const acPRNG=(()=>{let s=7717;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}})()
const acMats=new Map()
const acMat=c=>{if(!acMats.has(c))acMats.set(c,new T.MeshStandardMaterial({color:c,roughness:.88,metalness:.06,side:T.DoubleSide}));return acMats.get(c)}
const acParts=[] // axis-aligned boxes of the aircraft meshes, for the layout check
let acList=[] // plain meshes of the airframe being built; acMergeAll() bakes them into one mesh per material
function acAdd(geo,color,x,y,z){
 const m=new T.Mesh(geo,acMat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;acList.push(m)
 geo.computeBoundingBox();const b=geo.boundingBox
 acParts.push({x0:b.min.x+x,x1:b.max.x+x,y0:b.min.y+y,y1:b.max.y+y,z0:b.min.z+z,z1:b.max.z+z})
 return m
}
// Body of revolution. prof is [radius, t] pairs, t running from the tail (-) to the nose (+) along the axis.
function acBody(prof,color,x,y,z){
 const g=new T.LatheGeometry(prof.map(([r,t])=>new T.Vector2(r,t)),28)
 g.rotateZ(-pi/2) // lathe axis Y becomes world X, so the nose is at +x
 return acAdd(g,color,x,y,z)
}
// Thin double-sided quad (4 corners, convex) with half-thickness offset off = [dx,dy,dz].
function acSheet(P,off,color){
 const pos=[]
 for(const s of [-1,1]){
  const q=P.map(p=>[p[0]+s*off[0],p[1]+s*off[1],p[2]+s*off[2]])
  for(const k of [0,1,2,0,2,3])pos.push(...q[k])
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 return acAdd(g,color,0,0,0)
}
// A wheel with its axis along z (disc seen from the side). Bottom at y -0.9 (apron top).
const acQuatX=new T.Quaternion().setFromAxisAngle(new V(1,0,0),pi/2)
const acWheel=(x,z)=>piece(1,x,-.25,z,1.3,.5,1.3,0x263e45,metal,acQuatX)
// Wing planform point: u = distance aft of the nose, v = spanwise distance from the centreline.
const AC_WING_Y0=3.7, AC_DIHEDRAL=.0437 // dihedral about 2.5 degrees (estimate)
const acWingY=v=>AC_WING_Y0+v*AC_DIHEDRAL
// Vine curtains and dirt streaks. vnPRNG is a separate PRNG, so the rest of the aircraft keeps its sequence.
const vnPRNG=(()=>{let s=3319;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}})()
// Fuselage profile (radius, t) as in acBody; acR(t) gives the radius at axis position t.
const AC_PROF=[[0,-28.36],[.7,-28],[1.3,-26.5],[2,-22],[2.6,-16],[2.885,-8],[2.885,12],[2.8,18],[2.55,22],[2.1,25],[1.6,27],[1,28],[0,28.36]]
const acR=t=>{for(let k=1;k<AC_PROF.length;k++){const[r0,t0]=AC_PROF[k-1],[r1,t1]=AC_PROF[k];if(t<=t1)return r0+(r1-r0)*(t-t0)/(t1-t0)}return 0}
// Dense dark-leaf mat with transparent gaps (alpha cut-out), wrapped so the tile has no seams.
const acVineMap=texture(256,256,(c,w,h)=>{
 c.clearRect(0,0,w,h)
 const cols=['#1b2417','#222d1b','#2b3821','#34412a']
 for(let i=0;i<620;i++){
  const x=vnPRNG()*w,y=vnPRNG()*h,r=9+vnPRNG()*11,a=vnPRNG()*6.283,col=cols[Math.floor(vnPRNG()*cols.length)]
  for(const dx of [-w,0,w])for(const dy of [-h,0,h]){
   c.save();c.translate(x+dx,y+dy);c.rotate(a);c.fillStyle=col
   c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r*1.2,r*.2,-r*.7,-r,0,-r*.5);c.bezierCurveTo(r*.7,-r,r*1.2,r*.2,0,r);c.fill();c.restore()
  }
 }
})
const acVineMat=new T.MeshStandardMaterial({map:acVineMap,color:0x9ca58f,roughness:.92,alphaTest:.4,side:T.DoubleSide})
const acStreak=acMat(0x4b5447)
// Wing ivy: its own seeded PRNG (wcPRNG), so rand() and vnPRNG keep their sequences.
const wcPRNG=(()=>{let s=5521;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}})()
// Heart-shaped leaves on thin stems, muted dark greens, in the same style as the ivy material in world-plants-base.js. The tile repeats.
const wcIvyMap=texture(256,256,(c,w,h)=>{
 c.clearRect(0,0,w,h)
 const cols=['#34452b','#3d5030','#4a5c36','#2f3e26','#55633a']
 c.lineWidth=2;c.strokeStyle='#1d2818'
 for(let i=0;i<12;i++){
  const x0=wcPRNG()*w,ph=wcPRNG()*6.283
  for(const dx of [-w,0,w]){
   c.beginPath();c.moveTo(x0+dx,0)
   for(let y=0;y<=h;y+=8)c.lineTo(x0+dx+Math.sin(y*.05+ph)*6,y)
   c.stroke()
  }
 }
 for(let i=0;i<520;i++){
  const x=wcPRNG()*w,y=wcPRNG()*h,r=8+wcPRNG()*8,a=wcPRNG()*6.283,col=cols[Math.floor(wcPRNG()*cols.length)]
  for(const dx of [-w,0,w])for(const dy of [-h,0,h]){
   c.save();c.translate(x+dx,y+dy);c.rotate(a);c.fillStyle=col
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r,-r*.4,-r,-r*1.3,0,-r*1.2);c.bezierCurveTo(r,-r*1.3,r,-r*.4,0,0);c.fill();c.restore()
  }
 }
})
wcIvyMap.wrapS=wcIvyMap.wrapT=T.RepeatWrapping;wcIvyMap.repeat.set(5,2)
const wcIvyMat=new T.MeshStandardMaterial({map:wcIvyMap,color:0xb8c2a4,roughness:.9,alphaTest:.4,side:T.DoubleSide})
// One continuous double-sided sheet over a grid of points: rows[i][j] = [x,y,z].
function acGrid(rows,mat){
 const pos=[],uv=[],nr=rows.length,nc=rows[0].length
 const vert=(i,j)=>{pos.push(...rows[i][j]);uv.push(j/(nc-1),i/(nr-1))}
 for(let i=0;i<nr-1;i++)for(let j=0;j<nc-1;j++)for(const [p,q] of [[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]])vert(p,q)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 const m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;acList.push(m)
 return m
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
// Curtain hanging straight down from a row of surface points tops[j]; drop[j] is each column's length.
function acCurtain(tops,drop,mat){
 const F=[0,.3,.6,.85,1]
 acGrid(F.map(f=>tops.map(([x,y,z],j)=>[x+.12*f*f*Math.sin(j*.7+f*3),y-drop[j]*f,z])),mat)
}
// Layered ivy hanging from a row of wing points tops[j]; base[j] is the hem length from the old curtain.
// Three sheets, offset across the wing so the mass has thickness. Each hem is irregular: slow waves, plus
// tendrils that reach down in lobes of about 5 columns, pinched to zero at the lobe edges so the mass stays continuous.
function wcIvy(tops,base){
 const n=tops.length,F=[0,.35,.7,1]
 const LAYERS=[{dx:0,dy:0,k:1},{dx:-.14,dy:.08,k:.8},{dx:-.3,dy:.16,k:.55}]
 for(const L of LAYERS){
  const a=wcPRNG()*6.283,b=wcPRNG()*6.283,c=wcPRNG()*6.283,o=wcPRNG()*5
  const tl=[];for(let q=0;q<Math.ceil((n+5)/5)+1;q++)tl.push(.35+.65*wcPRNG())
  const len=base.map((d,j)=>{
   const wv=(Math.sin(j*.37+a)+.5*Math.sin(j*.91+b)+.25*Math.sin(j*1.7+c))/1.75
   const q=Math.floor((j+o)/5),tri=1-Math.abs(((j+o)%5)/2.5-1)
   return Math.max(0,d*L.k*(.55+.3*wv+.45*tri*tl[q]))
  })
  acGrid(F.map(f=>tops.map(([x,y,z],j)=>[x+L.dx,y+L.dy-len[j]*f,z])),wcIvyMat)
 }
}
const acAirframe=cz=>{
 const X=u=>AC_NOSE-u
 // Fuselage: nose tapers from t 25 to 28.36, tail cone from t -28.36 to -16. Radius 2.885 (diameter 5.77 m, estimate).
 acBody(AC_PROF,0x7d8580,AC_X,AC_YA,cz)
 // Passenger windows along both sides (about 25 % skipped, as if broken), and two cockpit windows.
 for(let t=-12;t<=16;t+=1.3){
  if(acPRNG()<.25)continue
  for(const s of [-1,1])box(AC_X+t,AC_YA+.5,cz+s*2.82,.45,.32,.06,0x263e45)
 }
 for(const s of [-1,1])box(AC_X+25.2,AC_YA+1.3,cz+s*1.5,.5,.35,.06,0x263e45)
 // Wings: planform (u,v) = (22,0),(40.75,30),(42.95,30),(34,0), swept about 32 degrees. Two sheets, +-0.22 m.
 for(const s of [-1,1]){
  const P=[[22,0],[40.75,30],[42.95,30],[34,0]].map(([u,v])=>[X(u),acWingY(v),cz+s*v])
  acSheet(P,[0,.22,0],0x636e69)
 }
 // Engines: nacelle centre at u 26.9, spanwise 9 m, centre height 1.6 (ground clearance about 1 m, estimate). Pylon under the wing.
 for(const s of [-1,1]){
  const ez=cz+s*9
  acBody([[0,-2.3],[.85,-2.3],[1.15,-1.8],[1.4,-1],[1.5,0],[1.5,1.6],[1.42,2],[1.3,2.3],[0,2.3]],0x434d4e,AC_X+1.46,1.6,ez)
  // Collision only (not in `solids`, so plants ignore it): a walker goes around the nacelle, north of Z -0.2 on the apron, instead of passing through it.
  // Box X +-1.5, Z +-1.5, Y 0.1..3.1, grown by the same 0.29 margin as box(). Engine A on the walk line is at Z -2.
  walls.push([AC_X+1.46-1.5-.29,AC_X+1.46+1.5+.29,ez-1.5-.29,ez+1.5+.29,.1,3.1])
  const wb=acWingY(9)-.22
  box(AC_X+1.46,(3.1+wb)/2,ez,3,wb-3.1,.5,0x3f4a4c)
 }
 // Vertical tail: root u 42 to 52.5 at fuselage top, tip at y 16.1 (17 m above the apron, estimate), tip leading edge swept.
 acSheet([[X(42),7.5,cz],[X(52.5),7.5,cz],[X(52.7),16.1,cz],[X(48.7),16.1,cz]],[0,0,.15],0x3d4a44)
 // Horizontal tail: span +-11 m (estimate), at y 5.5.
 for(const s of [-1,1]){
  const P=[[46,0],[53.7,11],[55.9,11],[54.5,0]].map(([u,v])=>[X(u),5.5,cz+s*v])
  acSheet(P,[0,.12,0],0x636e69)
 }
 // Nose gear (u 5) and main gears (u 30, legs at z +-2.6). Struts run from inside the fuselage to the axles at y -0.25.
 const xn=X(5), xm=X(30)
 beam(xn,2.6,cz,xn,-.25,cz,.16,0x263e45)
 box(xn,-.25,cz,.16,.16,1.2,0x263e45)
 for(const d of [-.45,.45])acWheel(xn,cz+d)
 for(const l of [-2.6,2.6]){
  const zl=cz+l
  beam(xm,2.2,zl,xm,-.25,zl,.22,0x263e45)
  box(xm,-.25,zl,.16,.16,1.2,0x263e45)
  for(const d of [-.45,.45])acWheel(xm,zl+d)
 }
 // Vine curtains: continuous mats, attached to the surface and hanging from it (no loose pieces).
 // Wings: from the underside of each wing trailing edge, 1 to 2.4 m drop (estimate), tapered at both ends.
 for(const s of [-1,1]){
  const vs=[];for(let v=1.5;v<=28.5;v+=.5)vs.push(v)
  const tops=vs.map(v=>[X(34+.2983*v),acWingY(v)-.2,cz+s*v])
  const drop=vs.map((v,j)=>Math.min(1,(v-1.5)/2,(28.5-v)/2)*(1.5+.9*Math.sin(j*.45+s)+.5*(vnPRNG()-.5)))
  wcIvy(tops,drop)
 }
 // Horizontal tail: from the trailing edge, both sides, 1 to 2.2 m drop (estimate).
 for(const s of [-1,1]){
  const vs=[];for(let v=2.6;v<=10.5;v+=.5)vs.push(v)
  const tops=vs.map(v=>[X(54.5+.1273*v),5.45,cz+s*v])
  const drop=vs.map((v,j)=>Math.min(1,(v-2.6)/1.5,(10.5-v)/1.5)*(1.1+.5*Math.sin(j*.8)+.3*(vnPRNG()-.5)))
  acCurtain(tops,drop,acVineMat)
 }
 // Fuselage crown: one mat draped over the top from t -12 to 14, ragged lower edge at 52 to 70 degrees from the crown (kept above the passenger windows).
 {
  const ts=[];for(let t=-12;t<=14;t+=.5)ts.push(t)
  const B=ts.map(t=>(52+12*vnPRNG()+4*Math.sin(t*.5))*pi/180)
  const NR=9,rows=[]
  for(let i=0;i<NR;i++){
   const f=i/(NR-1)*2-1
   rows.push(ts.map((t,j)=>{const th=f*B[j],r=acR(t)+.02;return [AC_X+t,AC_YA+r*Math.cos(th),cz+r*Math.sin(th)]}))
  }
  acGrid(rows,acVineMat)
 }
 // Dirt and moss streaks on the fuselage flanks below the windows, and on the wing tops running off the trailing edge.
 for(const a of [1.7,1.95,2.2,-1.7,-1.95,-2.2]){
  const t0=-22+vnPRNG()*34,t1=Math.min(26,t0+4+vnPRNG()*9)
  const ts=[];for(let t=t0;t<=t1;t+=.6)ts.push(t)
  acGrid([0,.14].map(d=>ts.map(t=>{const th=a+d,r=acR(t)+.012;return [AC_X+t,AC_YA+r*Math.cos(th),cz+r*Math.sin(th)]})),acStreak)
 }
 for(const s of [-1,1])for(let k=0;k<4;k++){
  const v=4+vnPRNG()*22,L=2+vnPRNG()*3,ut=34+.2983*v
  const us=[];for(let u=ut-L;u<=ut+.01;u+=.5)us.push(u)
  acGrid([0,.5].map(dv=>us.map(u=>[X(u),acWingY(v+dv)+.25,cz+s*(v+dv)])),acStreak)
 }
}
// Apron: 60.5 x 62 m per aircraft, top y -0.9 (unchanged), bottom -4.2. Covers the wheels and the wing tips (+-30 m).
for(const cz of AC_Z){
 box(-139.75,(-.9-4.2)/2,cz,60.5,3.3,62,0x6f7470)
 acAirframe(cz)
 acMergeAll()
 // Grass and moss tufts on the apron top, rooted in the cracks; skipped under the gear and off any solid.
 for(let i=0;i<22;i++){
  const x=-169+acPRNG()*58, z=cz-29+acPRNG()*58
  if(Math.abs(x-(AC_X+28.36-5))<1.8&&Math.abs(z-cz)<3.2)continue
  if(Math.abs(x-(AC_X+28.36-30))<1.8&&Math.abs(z-cz)>1.6&&Math.abs(z-cz)<4)continue
  const s=.8+acPRNG()*.6,h=.9+acPRNG()*.6
  if(!plantClear(x,-.9,z,s,h))continue
  piece(2,x,-.9,z,s,h,1,0xffffff,grass,new T.Quaternion().setFromEuler(new T.Euler(acPRNG()*.5-.25,acPRNG()*pi,0,'YXZ')))
 }
 for(let i=0;i<5;i++)box(-169+acPRNG()*58,-.88,cz-25+acPRNG()*50,1.6,.04,1.2,0x4f5d4e)
}
