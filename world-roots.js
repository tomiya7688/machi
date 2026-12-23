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
