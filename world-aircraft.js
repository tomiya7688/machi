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
function acAdd(geo,color,x,y,z){
 const m=new T.Mesh(geo,acMat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m)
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
const acAirframe=cz=>{
 const X=u=>AC_NOSE-u
 // Fuselage: nose tapers from t 25 to 28.36, tail cone from t -28.36 to -16. Radius 2.885 (diameter 5.77 m, estimate).
 acBody([[0,-28.36],[.7,-28],[1.3,-26.5],[2,-22],[2.6,-16],[2.885,-8],[2.885,12],[2.8,18],[2.55,22],[2.1,25],[1.6,27],[1,28],[0,28.36]],0x8d958f,AC_X,AC_YA,cz)
 // Passenger windows along both sides (about 25 % skipped, as if broken), and two cockpit windows.
 for(let t=-12;t<=16;t+=1.3){
  if(acPRNG()<.25)continue
  for(const s of [-1,1])box(AC_X+t,AC_YA+.5,cz+s*2.82,.45,.32,.06,0x263e45)
 }
 for(const s of [-1,1])box(AC_X+25.2,AC_YA+1.3,cz+s*1.5,.5,.35,.06,0x263e45)
 // Wings: planform (u,v) = (22,0),(40.75,30),(42.95,30),(34,0), swept about 32 degrees. Two sheets, +-0.22 m.
 for(const s of [-1,1]){
  const P=[[22,0],[40.75,30],[42.95,30],[34,0]].map(([u,v])=>[X(u),acWingY(v),cz+s*v])
  acSheet(P,[0,.22,0],0x6e7a75)
 }
 // Engines: nacelle centre at u 26.9, spanwise 9 m, centre height 1.6 (ground clearance about 1 m, estimate). Pylon under the wing.
 for(const s of [-1,1]){
  const ez=cz+s*9
  acBody([[0,-2.3],[.85,-2.3],[1.15,-1.8],[1.4,-1],[1.5,0],[1.5,1.6],[1.42,2],[1.3,2.3],[0,2.3]],0x4d5758,AC_X+1.46,1.6,ez)
  const wb=acWingY(9)-.22
  box(AC_X+1.46,(3.1+wb)/2,ez,3,wb-3.1,.5,0x3f4a4c)
 }
 // Vertical tail: root u 42 to 52.5 at fuselage top, tip at y 16.1 (17 m above the apron, estimate), tip leading edge swept.
 acSheet([[X(42),7.5,cz],[X(52.5),7.5,cz],[X(52.7),16.1,cz],[X(48.7),16.1,cz]],[0,0,.15],0x46554f)
 // Horizontal tail: span +-11 m (estimate), at y 5.5.
 for(const s of [-1,1]){
  const P=[[46,0],[53.7,11],[55.9,11],[54.5,0]].map(([u,v])=>[X(u),5.5,cz+s*v])
  acSheet(P,[0,.12,0],0x6e7a75)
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
 // Ivy curtains hanging from the trailing edge of each wing (about 1.6 to 2.4 m long, placed where they clear solids).
 for(const s of [-1,1])for(let v=6;v<=28;v+=3.5){
  const x=X(34+.298*v), y=acWingY(v)-.22, z=cz+s*v, len=2+acPRNG()*1.2, w=2.6
  if(!plantClear(x,y-len,z,w,len))continue
  piece(2,x,y-len,z,w,len,1,0xffffff,ivy,new T.Quaternion())
 }
}
// Apron: 60.5 x 62 m per aircraft, top y -0.9 (unchanged), bottom -4.2. Covers the wheels and the wing tips (+-30 m).
for(const cz of AC_Z){
 box(-139.75,(-.9-4.2)/2,cz,60.5,3.3,62,0x6f7470)
 acAirframe(cz)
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
