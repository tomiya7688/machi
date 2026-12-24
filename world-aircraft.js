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
const acWheel=(x,z,oy=0)=>piece(1,x,-.25+oy,z,1.3,.5,1.3,0x263e45,metal,acQuatX)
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
// Wing growth: leaf cards (leaf-cluster texture, alpha cut-out) piled into masses and curtains. Own seeded PRNG (wcPRNG),
// so rand() and vnPRNG keep their sequences. Heart-shaped leaves in the muted greens of the ivy in world-plants-base.js.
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
// ox, oy: origin of the airframe (default: the outdoor apron position). Indoor (world-za001.js) passes its own centre and height.
const acAirframe=(cz,ox=AC_X,oy=0)=>{
 const X=u=>ox+28.36-u, YA=AC_YA+oy, WY=v=>acWingY(v)+oy
 // Fuselage: nose tapers from t 25 to 28.36, tail cone from t -28.36 to -16. Radius 2.885 (diameter 5.77 m, estimate).
 acBody(AC_PROF,0x7d8580,ox,YA,cz)
 // Passenger windows along both sides (about 25 % skipped, as if broken), and two cockpit windows.
 for(let t=-12;t<=16;t+=1.3){
  if(acPRNG()<.25)continue
  for(const s of [-1,1])box(ox+t,YA+.5,cz+s*2.82,.45,.32,.06,0x263e45)
 }
 for(const s of [-1,1])box(ox+25.2,YA+1.3,cz+s*1.5,.5,.35,.06,0x263e45)
 // Wings: planform (u,v) = (22,0),(40.75,30),(42.95,30),(34,0), swept about 32 degrees. Two sheets, +-0.22 m.
 for(const s of [-1,1]){
  const P=[[22,0],[40.75,30],[42.95,30],[34,0]].map(([u,v])=>[X(u),WY(v),cz+s*v])
  acSheet(P,[0,.22,0],0x636e69)
 }
 // Engines: nacelle centre at u 26.9, spanwise 9 m, centre height 1.6 (ground clearance about 1 m, estimate). Pylon under the wing.
 for(const s of [-1,1]){
  const ez=cz+s*9
  acBody([[0,-2.3],[.85,-2.3],[1.15,-1.8],[1.4,-1],[1.5,0],[1.5,1.6],[1.42,2],[1.3,2.3],[0,2.3]],0x434d4e,ox+1.46,1.6+oy,ez)
  // Collision only (not in `solids`, so plants ignore it): a walker goes around the nacelle, north of Z -0.2 on the apron, instead of passing through it.
  // Box X +-1.5, Z +-1.5, Y 0.1..3.1, grown by the same 0.29 margin as box(). Engine A on the walk line is at Z -2.
  walls.push([ox+1.46-1.5-.29,ox+1.46+1.5+.29,ez-1.5-.29,ez+1.5+.29,.1+oy,3.1+oy])
  const wb=WY(9)-.22
  box(ox+1.46,(3.1+oy+wb)/2,ez,3,wb-3.1-oy,.5,0x3f4a4c)
 }
 // Vertical tail: root u 42 to 52.5 at fuselage top, tip at y 16.1 (17 m above the apron, estimate), tip leading edge swept.
 acSheet([[X(42),7.5+oy,cz],[X(52.5),7.5+oy,cz],[X(52.7),16.1+oy,cz],[X(48.7),16.1+oy,cz]],[0,0,.15],0x3d4a44)
 // Horizontal tail: span +-11 m (estimate), at y 5.5.
 for(const s of [-1,1]){
  const P=[[46,0],[53.7,11],[55.9,11],[54.5,0]].map(([u,v])=>[X(u),5.5+oy,cz+s*v])
  acSheet(P,[0,.12,0],0x636e69)
 }
 // Nose gear (u 5) and main gears (u 30, legs at z +-2.6). Struts run from inside the fuselage to the axles at y -0.25.
 const xn=X(5), xm=X(30)
 beam(xn,2.6+oy,cz,xn,-.25+oy,cz,.16,0x263e45)
 box(xn,-.25+oy,cz,.16,.16,1.2,0x263e45)
 for(const d of [-.45,.45])acWheel(xn,cz+d,oy)
 for(const l of [-2.6,2.6]){
  const zl=cz+l
  beam(xm,2.2+oy,zl,xm,-.25+oy,zl,.22,0x263e45)
  box(xm,-.25+oy,zl,.16,.16,1.2,0x263e45)
  for(const d of [-.45,.45])acWheel(xm,zl+d,oy)
 }
 // Vine curtains: continuous mats, attached to the surface and hanging from it (no loose pieces).
 // Wings: a ragged curtain from the trailing edge (depth about 1 to 2.8 m, estimate), a short fringe over the leading
 // edge and the tip, and thick mounds on the top that bury the edges and most of the outer wing.
 for(const s of [-1,1]){
  const vs=[];for(let v=1.5;v<=28.5;v+=.5)vs.push(v)
  const drop=vs.map((v,j)=>Math.min(1,.3+(v-1.5)/3,.3+(30-v)/4)*(1.5+.9*Math.sin(j*.45+s)+.5*(vnPRNG()-.5)))
  const tops=[],len=[]
  for(let v=1.5,j=0;v<=30;v+=.3,j++){
   tops.push([X(34+.2983*v)-.15,WY(v),cz+s*v]);len.push(1.25*drop[Math.min(drop.length-1,Math.floor((v-1.5)/.5))])
  }
  wcCurtain(tops,len)
  // Leading edge fringe: short, and very short above the engine.
  const lt=[],ll=[]
  for(let v=3;v<=30;v+=.38){
   lt.push([X(22+.625*v)-.1,WY(v)+.15,cz+s*v]);ll.push(Math.abs(v-9)<2?.3:.45+.8*Math.max(0,Math.sin(v*.55+s)))
  }
  wcCurtain(lt,ll)
  // Tip.
  const tt=[];for(let u=40.75;u<=42.95;u+=.3)tt.push([X(u),WY(30),cz+s*30])
  wcCurtain(tt,tt.map(()=>1.6))
  // Mounds: along the leading edge, the trailing edge and scattered between; the chord shrinks toward the tip.
  for(let v=3;v<=30;v+=1.15){
   const le=22+.625*v,te=34+.2983*v,y=WY(v)+.2,big=.75+.35*Math.sin(v*.8+s)+wcR(-.15,.2)
   wcMound(X(le+.4),y,cz+s*(v+wcR(-.4,.4)),.9*big+.2,.8*big)
   wcMound(X(te-.6),y,cz+s*(v+wcR(-.4,.4)),1.1*big+.2,1.1*big)
   if(te-le>3.5&&(v>13||wcPRNG()<.55))wcMound(X(wcR(le+1.4,te-1.6)),y,cz+s*(v+wcR(-.5,.5)),1.3*big,.9*big)
  }
 }
 // Horizontal tail: the same growth, smaller. Trailing-edge curtain (about 1 to 2 m, estimate) and mounds on top.
 for(const s of [-1,1]){
  const vs=[];for(let v=2.6;v<=10.5;v+=.5)vs.push(v)
  const drop=vs.map((v,j)=>Math.min(1,.3+(v-2.6)/1.5,.3+(11-v)/1.5)*(1.1+.5*Math.sin(j*.8)+.3*(vnPRNG()-.5)))
  const tops=[],len=[]
  for(let v=2.6;v<=11;v+=.3){tops.push([X(54.5+.1273*v)+.1,5.5+oy,cz+s*v]);len.push(drop[Math.min(drop.length-1,Math.floor((v-2.6)/.5))])}
  wcCurtain(tops,len)
  for(let v=3;v<=11;v+=1.2)wcMound(X(53.6+.2*v),5.6+oy,cz+s*v,wcR(.6,1),wcR(.35,.7))
 }
 wcFlush()
 // Fuselage crown: one mat draped over the top from t -12 to 14, ragged lower edge at 52 to 70 degrees from the crown (kept above the passenger windows).
 {
  const ts=[];for(let t=-12;t<=14;t+=.5)ts.push(t)
  const B=ts.map(t=>(52+12*vnPRNG()+4*Math.sin(t*.5))*pi/180)
  const NR=9,rows=[]
  for(let i=0;i<NR;i++){
   const f=i/(NR-1)*2-1
   rows.push(ts.map((t,j)=>{const th=f*B[j],r=acR(t)+.02;return [ox+t,YA+r*Math.cos(th),cz+r*Math.sin(th)]}))
  }
  acGrid(rows,acVineMat)
 }
 // Dirt and moss streaks on the fuselage flanks below the windows, and on the wing tops running off the trailing edge.
 for(const a of [1.7,1.95,2.2,-1.7,-1.95,-2.2]){
  const t0=-22+vnPRNG()*34,t1=Math.min(26,t0+4+vnPRNG()*9)
  const ts=[];for(let t=t0;t<=t1;t+=.6)ts.push(t)
  acGrid([0,.14].map(d=>ts.map(t=>{const th=a+d,r=acR(t)+.012;return [ox+t,YA+r*Math.cos(th),cz+r*Math.sin(th)]})),acStreak)
 }
 for(const s of [-1,1])for(let k=0;k<4;k++){
  const v=4+vnPRNG()*22,L=2+vnPRNG()*3,ut=34+.2983*v
  const us=[];for(let u=ut-L;u<=ut+.01;u+=.5)us.push(u)
  acGrid([0,.5].map(dv=>us.map(u=>[X(u),WY(v+dv)+.25,cz+s*(v+dv)])),acStreak)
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
