// Bridges from the island's north-east coast towards the mainland: the Centrair access road bridge (セントレア大橋) and the Meitetsu Centrair line rail bridge.
// Frame: metres from Meitetsu station, x east, z south (same as world-island.js). Geometry only: no solids, no boat or plant collision, no shared rand().
// Sourced (scratchpad/inv/bridges.md): road length 1,414 m, width 22.0 m, 4 lanes. Rail length 1,076 m (ja/en Wikipedia).
// Brief-given: rail max span 100 m (not found on public pages in bridges.md).
// Estimates (推定): every deck height, the road pier spacing (1,414 / 24 spans), pier and cap sizes, the rail deck width (8 m, double track), parapet and curtain sizes.
// Alignment (推定): straight lines from the coast landings, road from (190,-1000) at bearing about 21 deg east of north (the OSM E87 road ends near (759,-2332)), rail from (219,-961) at about 23 deg, 41 m east of the road. The road and rail are both cut by the coastline near (195,-1013) and (224,-973) per island_footprints.json. The mainland ends lie beyond world-water.js's water plane (z < -2055) and the fog, so the far ends are not visible.
// Decay: broken parapets and guard barriers (gaps and lowered sections). Ivy is drawn as continuous hanging sheets on the outer edges, not as scattered stems.
(function(){
const BR_SEA_BED=-4.2 // same as ISLAND_SEA_BED_Y in world-island.js (duplicated: this file loads earlier)
let brSeed=7741
function brR(){brSeed=(Math.imul(1664525,brSeed)+1013904223)>>>0;return brSeed/4294967296}
const BR_BUCKETS={}
function brBucket(k){return BR_BUCKETS[k]||(BR_BUCKETS[k]={p:[],c:[]})}
function hexRgb(h){return [(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]}
function jit(col,a){const f=1+(brR()*2-1)*a;return [col[0]*f,col[1]*f,col[2]*f]}
// A bridge: start point, unit direction (x,z), total length, deck width, deck top height (estimate).
function brNorm(u){const l=Math.hypot(u[0],u[1]);return [u[0]/l,u[1]/l]}
function brP(br,s,b){ // world [x,z] at distance s along the bridge and b across it (positive = right of travel, n = (-uz,ux))
 return [br.a[0]+s*br.u[0]-b*br.u[1], br.a[1]+s*br.u[1]+b*br.u[0]]
}
function brQuad(B,q,cols){ // q: 4 points [x,y,z], cols: 4 rgb arrays; two triangles
 for(const i of [0,1,2,0,2,3]){const v=q[i];B.p.push(v[0],v[1],v[2]);const c=cols[i];B.c.push(c[0],c[1],c[2])}
}
// Axis-aligned-in-bridge box: s0..s1 along, b0..b1 across, y0..y1 high. Colour jitter (decay stains) per box.
function brBox(B,br,s0,s1,b0,b1,y0,y1,col,jitter=.06){
 const C=[]
 for(const s of [s0,s1])for(const b of [b0,b1])for(const y of [y0,y1]){const p=brP(br,s,b);C.push([p[0],y,p[1]])}
 const c=jit(col,jitter)
 const F=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]
 for(const f of F){ // darker underside and sides, lighter top
  const k=f===F[5]?1.08:(f===F[4]?.6:.9)
  const cc=[c[0]*k,c[1]*k,c[2]*k]
  brQuad(B,[C[f[0]],C[f[1]],C[f[2]],C[f[3]]],[cc,cc,cc,cc])
 }
}
// Hanging ivy sheet on the plane b (across), from yTop down to a ragged bottom between yMin and yMax (knots every ~2.5 m), from s0 to s1.
function brIvy(B,br,b,yTop,yMin,yMax,s0,s1,knot=2.5){
 const n=Math.max(1,Math.ceil((s1-s0)/knot)),ys=[],ss=[]
 for(let k=0;k<=n;k++){ss.push(s0+(s1-s0)*k/n);ys.push(yMax-brR()*(yMax-yMin))}
 const base=hexRgb(0x1f3728),dark=hexRgb(0x0d1c14)
 for(let k=0;k<n;k++){
  const pa=brP(br,ss[k],b),pb=brP(br,ss[k+1],b)
  const top=jit(base,.12),lo=jit(dark,.15)
  brQuad(B,[[pa[0],yTop,pa[1]],[pb[0],yTop,pb[1]],[pb[0],ys[k+1],pb[1]],[pa[0],ys[k],pa[1]]],[top,top,lo,lo])
 }
}
// One bridge: piers, cap beams, deck slabs, parapets (broken), ivy curtains on both outer edges.
function brBuildRoad(br){
 const deck=brBucket('deck'),pier=brBucket('pier'),para=brBucket('parapet'),ivy=brBucket('ivy')
 const N=24,step=br.L/N,deckTop=br.top,deckBot=br.top-br.slab
 const hw=br.W/2
 const conc=hexRgb(0x4b5250),pc=hexRgb(0x3c4442),parc=hexRgb(0x5d625e)
 for(let k=0;k<=N;k++){ // piers at each support (station); the first is on the coast landing, under the island ground
  const s=k*step
  for(const b of [-hw*.64,hw*.64])brBox(pier,br,s-1.2,s+1.2,b-1.2,b+1.2,BR_SEA_BED,deckBot,pc,.08)
  brBox(pier,br,s-1.6,s+1.6,-hw,hw,deckBot-1.6,deckBot,pc,.08) // cap beam under the deck
 }
 for(let k=0;k<N;k++){ // slab spans
  brBox(deck,br,k*step,(k+1)*step+.2,-hw,hw,deckBot,deckTop,conc,.05)
 }
 const pb=hw-.4 // parapet centre
 for(const side of [-1,1]){
  const bC=side*pb
  for(let s=0;s<br.L;s+=6){ // 6 m segments; some missing, some lowered (decay)
   const roll=brR(),s1=Math.min(br.L,s+6)
   if(roll<.18)continue
   const h=roll<.34?.25+brR()*.35:1.1
   brBox(para,br,s,s1,bC-.35,bC+.35,deckTop,deckTop+h,parc,.1)
  }
  // Hanging ivy sheet along the outer face of the parapet, continuous, ragged bottom.
  brIvy(ivy,br,side*(hw+.05),deckTop+.6,deckBot-9,deckBot-1.5,0,br.L,2.5)
 }
}
function brBuildRail(br){
 const deck=brBucket('deck'),pier=brBucket('pier'),para=brBucket('parapet'),ivy=brBucket('ivy'),steel=brBucket('steel')
 const N=11,step=br.L/N,deckTop=br.top,deckBot=br.top-br.slab
 const hw=br.W/2
 const conc=hexRgb(0x434947),pc=hexRgb(0x3c4442),parc=hexRgb(0x5d625e),stc=hexRgb(0x2b363a),bal=hexRgb(0x2c2d2a)
 for(let k=0;k<=N;k++){ // single-column piers, max span 100 m (here 97.8 m)
  const s=k*step
  brBox(pier,br,s-1.2,s+1.2,-1.8,1.8,BR_SEA_BED,deckBot,pc,.08)
  brBox(pier,br,s-1.0,s+1.0,-hw,hw,deckBot-1.2,deckBot,pc,.08)
 }
 for(let k=0;k<N;k++){
  const s0=k*step,s1=(k+1)*step+.2
  brBox(deck,br,s0,s1,-hw,hw,deckBot,deckTop,conc,.05)
  brBox(deck,br,s0,s1,-hw+.3,hw-.3,deckTop,deckTop+.08,bal,.1) // ballast top
  for(const b of [-2.03,-0.97,0.97,2.03])brBox(steel,br,s0,s1,b-.06,b+.06,deckTop+.08,deckTop+.22,stc,.08) // 4 rails, double track
 }
 for(const side of [-1,1]){
  const bC=side*(hw-.15)
  for(let s=0;s<br.L;s+=5){ // guard barrier, broken in places
   const roll=brR(),s1=Math.min(br.L,s+5)
   if(roll<.2)continue
   const h=roll<.38?.2+brR()*.3:.9
   brBox(para,br,s,s1,bC-.15,bC+.15,deckTop,deckTop+h,parc,.1)
  }
  brIvy(ivy,br,side*(hw+.05),deckTop+.3,deckBot-7,deckBot-1,0,br.L,2.5)
 }
}
const BR_ROAD={a:[190,-1000],u:brNorm([0.369,-0.929]),L:1414,W:22,top:12.0,slab:1.8}
const BR_RAIL={a:[218.8,-960.5],u:brNorm([0.391,-0.921]),L:1076,W:8,top:9.0,slab:1.4}
brBuildRoad(BR_ROAD)
brBuildRail(BR_RAIL)
const brMats={
 deck:new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:.04,side:T.DoubleSide}),
 pier:new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:.03,side:T.DoubleSide}),
 parapet:new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:.03,side:T.DoubleSide}),
 steel:new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.3,side:T.DoubleSide}),
 ivy:new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,side:T.DoubleSide})
}
for(const k of Object.keys(BR_BUCKETS)){
 const B=BR_BUCKETS[k],g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(B.p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(B.c,3))
 g.computeVertexNormals()
 const m=new T.Mesh(g,brMats[k]);m.name='bridge-'+k
 scene.add(m)
}
})()
