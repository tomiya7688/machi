// Terminal 1 additions (world-t1-gates.js), loaded after world-skytown.js.
// Piers D (domestic) and I (international) at y 5, a bus apron and stairs at y 0, 6 shops on 3F at y 5,
// and 37 new storefronts on the Sky Deck west of Sky Town (24 existing + 37 = 61; see window.T1_COUNTS).
// Floor heights for walking are in game.js floor(); keep the two in step.
// Sizes are estimates (推定) unless marked [C] (read from the code) or [S] (sourced in t1_gaps.md).
// The ground under the piers and apron is island ground, top -1.9 (world-island.js ISLAND_GROUND_Y) [C].
// Random values come from a local seed. The global seed (world-core.js) is restored at the end,
// so the random sequence of the files loaded after this one does not change.
(function(){
const keepSeed=seed; seed=20263

const C={slab:0x4e5754,wall:0x596769,frame:0x3c4a4f,alu:0x7f8d90,steelC:0x5f7377,timber:0x5e4330,sign:0x2b3f45,dim:0x263e45}
// Counts are incremented by the code below, so the totals are what was built, not a formula.
const COUNT={gatesD:0,gatesI:0,busGates:0,jetBridges:0,shops3F:0,skyDeckShops:0,skyTownExisting:0} // counted in the Sky Town fit-out loop below

// ---- Materials. `lit` carries a faint grey-blue emissive term, a stand-in for bounced light, so shaded interiors stay legible [推定].
const lit=new T.MeshStandardMaterial({map:patina,roughness:.88,emissive:0x222e34,emissiveMap:patina})
const lamp=new T.MeshBasicMaterial() // instance colour is the light colour
const H=(a,b=0)=>{const v=Math.sin(a*91.7+b*47.3+11.9)*43758.5453;return v-Math.floor(v)}
const pick=(a,k)=>a[Math.floor(H(k,3)*a.length)]
function lbox(x,y,z,w,h,d,c,solid=false,rot=null){ if(rot){piece(0,x,y,z,w,h,d,c,lit,rot)}else box(x,y,z,w,h,d,c,solid,lit) }
const quat=(rx,ry,rz)=>new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))

// ---- Signs: one 2048 px atlas and one merged mesh (one draw call). Cell 512 x 96.
const atlas=document.createElement('canvas');atlas.width=atlas.height=2048
const actx=atlas.getContext('2d'); let cells=0
const signPos=[],signUv=[]
function cell(draw){const i=cells++,cx=(i%4)*512,cy=Math.floor(i/4)*96
 actx.save();actx.translate(cx,cy);actx.beginPath();actx.rect(0,0,512,96);actx.clip();draw(actx)
 for(let k=0;k<26;k++){actx.fillStyle=k%3?'#4a2d1a40':'#0a141850';actx.fillRect(H(i,k)*512,H(k,i)*96,3+H(i+k,7)*46,1+H(k,9)*3)}
 actx.restore();return [(cx+2)/2048,1-(cy+94)/2048,(cx+510)/2048,1-(cy+2)/2048]}
const textCell=(text,sub,bg,fg,accent)=>cell(c=>{
 c.fillStyle=bg;c.fillRect(0,0,512,96);c.fillStyle=accent;c.fillRect(0,88,512,8);c.fillStyle=fg;c.textAlign='center'
 if(sub){c.font='bold 52px sans-serif';c.fillText(text,256,52,490);c.font='22px sans-serif';c.fillText(sub,256,80,490)}
 else{c.font='bold 62px sans-serif';c.fillText(text,256,68,490)}})
// Quad facing (nx,nz), centred at x,y,z. tilt drops one end (a sign hanging by one fixing).
function quadSign(uv,x,y,z,w,h,nx,nz,tilt=0){
 const rx=nz,rz=-nx,p=(a,b)=>[x+rx*a*w/2,y+b*h/2+a*tilt,z+rz*a*w/2],[u0,v0,u1,v1]=uv
 signPos.push(...p(-1,-1),...p(1,-1),...p(1,1),...p(-1,-1),...p(1,1),...p(-1,1))
 signUv.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1)
}
// Board readable from both sides.
function board(uv,x,y,z,w,h,ax,tilt=0){ // ax: axis of the normal, 'x' or 'z'
 const nx=ax==='x'?1:0,nz=1-nx
 for(const s of [-1,1])quadSign(uv,x+nx*s*.045,y,z+nz*s*.045,w,h,nx*s,nz*s,tilt*s)
 lbox(x,y,z,nx?.06:w+.08,h+.08,nx?w+.08:.06,0x1b2326,false,tilt?quat(nz?0:-Math.atan(2*tilt/w),0,nz?Math.atan(2*tilt/w):0):null)
}

// ---- Plant masses: many small leaf and grass cards around a rooted mound. Own mesh, so they are not thinned by world-flush.js.
const plantQ={leaf:[],grass:[],ivy:[]},dm=new T.Object3D()
function card(kind,x,y,z,w,h,rx,ry,tone){dm.position.set(x,y,z);dm.rotation.set(rx,ry,0,'YXZ');dm.scale.set(w,h,1);dm.updateMatrix()
 plantQ[kind].push([dm.matrix.clone(),new T.Color(tone)])}
const TONES=[0xffffff,0xd8e0c8,0xb4c4ac,0xe6dcc0,0x9fb0a0]
let massNo=0
// A mound of radius r, height h, rooted on a surface at y.
function mass(x,y,z,r,h){
 const id=massNo++,n=Math.round(8+r*r*11+h*4)
 for(let i=0;i<n;i++){
  const a=i*2.399+id,t=H(id,i),q=Math.sqrt(H(i,id+5))*r*(1-t*.55)
  const s=.34+H(i+3,id)*.34
  card('leaf',x+cos(a)*q,y+.12+t*h,z+sin(a)*q,s*1.25,s,H(id+i,2)*1.6-.8,a+H(i,8),pick(TONES,id*31+i))
 }
 for(let i=0;i<Math.round(5+r*7);i++){const a=i*2.1+id,q=r*(.6+H(i,id)*.6),s=.28+H(id,i+9)*.3
  card('grass',x+cos(a)*q,y+s/2,z+sin(a)*q,s*1.3,s,0,a,pick(TONES,i+id))}
}
// Ivy sheet lying on a vertical face with normal (nx,nz): thick overlapping cards from yb to yt.
function ivyFace(x,yb,yt,z,half,nx,nz){
 const id=massNo++,n=Math.round(half*(yt-yb)*7)
 for(let i=0;i<n;i++){
  const u=(H(id,i)*2-1)*half,t=1-Math.pow(H(i,id),1.7),s=.45+H(i,id+2)*.45,off=.04+H(i,id+4)*.16
  card('ivy',x+nz*u+nx*off,Math.max(yb+s/2,yb+t*(yt-yb)-s*.3),z-nx*u+nz*off,s*.8,s*1.3,H(i,id+6)*.5-.25,Math.atan2(nx,nz)+H(i,id+8)*.7-.35,pick(TONES,id+i))
 }
}
// Young tree rising from a broken slab.
function sapling(x,y,z,h){
 beam(x,y,z,x+.25,y+h*.7,z+.15,h*.05,0x514334)
 for(let i=0;i<5;i++){const a=i*2.4,X=x+.25+cos(a)*h*.18,Z=z+.15+sin(a)*h*.18,Y=y+h*(.62+.09*i)
  beam(x+.2,y+h*.55,z+.1,X,Y,Z,h*.018,0x514334);mass(X,Y-.35,Z,h*.15,h*.14)}
}

// ---- Broken glass: jagged triangles in one translucent mesh.
const shardPos=[]
function shard(a,b,c){shardPos.push(...a,...b,...c)}
function litter(x,y,z,r,n,k){for(let i=0;i<n;i++){const X=x+(H(k,i)*2-1)*r,Z=z+(H(i,k)*2-1)*r,s=.08+H(i,k+1)*.22,a=H(k+1,i)*6.28
 shard([X,y+.012,Z],[X+cos(a)*s,y+.012+H(i,k+2)*.05,Z+sin(a)*s],[X+cos(a+1.9)*s*.6,y+.012,Z+sin(a+1.9)*s*.6])}}
const shafts=[]
function lightShaft(x,y0,y1,z,r,op){shafts.push([x,y0,y1,z,r,op])}

// Solid or visual block from yb to yt, x0..x1, z0..z1 (box() with solid=true adds walls[] and solids[]).
function block(x0,x1,z0,z1,yb,yt,c,solid=false){ box((x0+x1)/2,(yb+yt)/2,(z0+z1)/2,x1-x0,yt-yb,z1-z0,c,solid) }

// Jet bridge stub: a 6.2 m tube from the pier wall (xw) out to xe, with a column under its middle (visual only, not walkable).
// Tube 2.4 m high, 2.6 m wide; floor at y 5 [推定].
function jetStub(xw,xe,zg){
 const x0=Math.min(xw,xe),x1=Math.max(xw,xe),xc=(x0+x1)/2
 block(x0,x1,zg-1.3,zg+1.3,5,7.4,C.wall)
 block(x0,x1,zg-1.4,zg+1.4,7.4,7.6,C.frame)
 block(x0,x1,zg-1.4,zg+1.4,4.7,5,C.frame)
 piece(1,xc,1.55,zg,.5,6.9,.5,C.steelC)
 mass(xc,7.6,zg,1.1,.9); ivyFace(xc,5,7.6,zg+1.4,2.6,0,1)
 COUNT.jetBridges++
}

const DEST={D:[['札幌','SAPPORO'],['福岡','FUKUOKA'],['那覇','NAHA'],['仙台','SENDAI'],['新潟','NIIGATA'],['松山','MATSUYAMA'],['鹿児島','KAGOSHIMA'],['函館','HAKODATE'],['熊本','KUMAMOTO'],['長崎','NAGASAKI'],['宮崎','MIYAZAKI'],['高知','KOCHI'],['秋田','AKITA']],
 I:[['ソウル','SEOUL'],['台北','TAIPEI'],['香港','HONG KONG'],['上海','SHANGHAI'],['北京','BEIJING'],['マニラ','MANILA'],['バンコク','BANGKOK'],['シンガポール','SINGAPORE'],['ホノルル','HONOLULU'],['グアム','GUAM'],['ハノイ','HANOI'],['釜山','BUSAN'],['大連','DALIAN'],['天津','TIANJIN']]}
const gateNo={D:0,I:0}
function gateSign(p,bus){
 const n=gateNo[p]++,[jp,en]=DEST[p][n],id=p+(n+1)
 const uv=cell(c=>{c.fillStyle='#132a30';c.fillRect(0,0,512,96)
  c.fillStyle='#d8b65a';c.fillRect(0,0,150,96);c.fillStyle='#141d1e';c.textAlign='center';c.font='bold 68px sans-serif';c.fillText(id,75,72,140)
  c.textAlign='left';c.fillStyle='#e4e8dc';c.font='bold 44px sans-serif';c.fillText(jp,166,46,230)
  c.font='20px sans-serif';c.fillStyle='#9fc0bc';c.fillText((bus?'BUS GATE  ':'GATE  ')+en,166,78,236)
  c.textAlign='right';c.fillStyle=H(n,p==='D'?1:2)<.7?'#d98d55':'#8fa9a4';c.font='bold 28px sans-serif';c.fillText(H(n,p==='D'?1:2)<.7?'欠航':'遅延',502,46)})
 return {uv,n}
}

// Gate counter at (xd,zg): desk with a pale top, blue front to the aisle (dir = +1 / -1 in x) and a dead monitor.
function counter(xd,y,zg,dir,k){
 lbox(xd,y+.5,zg,.62,1,1.7,0x6d6256,true)
 lbox(xd,y+1.03,zg,.76,.07,1.86,0xbcb8a6)
 lbox(xd+dir*.325,y+.52,zg,.02,.74,1.5,0x3f6674)
 lbox(xd+dir*.34,y+.82,zg,.02,.07,1.5,0xc3a552)
 lbox(xd-dir*.08,y+1.24,zg-.45,.07,.34,.5,0x1a2428,false,quat(0,H(k)*.6-.3,0))
 lbox(xd,y+1.1,zg+.4,.3,.05,.45,0x9aa4a0,false,quat(0,H(k,2),0))
}

// Contact gate: a bench block of 4 seats (back to the wall), a second short row, a counter, a post-mounted sign over
// the counter, a boarding door frame on the wall (wx), broken glass and weeds. y = floor.
function gate(p,xs,xd,zg,wx,y){
 const dir=Math.sign(xd-xs),{uv,n}=gateSign(p),k=n+(p==='D'?0:20)
 seats(xs,y,zg-1.6,4)
 counter(xd,y,zg+1.9,dir,k)
 for(const d of [-.85,.85])lbox(xd+d,y+1.55,zg+2.95,.07,3.1,.07,0x8b9698,true)
 board(uv,xd,y+3.15,zg+2.95,2.5,.47,'z',n%4===3?.16:0)
 const fx=wx+dir*.14
 for(const d of [-1.05,1.05])lbox(fx,y+1.45,zg+d,.18,2.9,.16,0x7f8d90)
 lbox(fx,y+2.98,zg,.2,.18,2.3,0x7f8d90)
 lbox(fx,y+3.35,zg,.12,.5,2.3,0x2b3f45)
 lbox(fx+dir*.3,y+1.35,zg-.7,.06,2.6,.9,0x4f6b70,false,quat(0,dir*.7,0)) // boarding door left ajar
 litter(wx+dir*1,y,zg+.4,.9,9,k)
 if(k%2===0){mass(wx+dir*.65,y,zg-2.4,.6,1.3);ivyFace(wx+dir*.1,y,y+4.6,zg-2.6,1.2,dir,0)}
 else mass(xs+dir*.1,y,zg+1.9,.45,.6)
 if(k%3===0){ // a chair thrown over
  lbox(xs+dir*1.3,y+.18,zg-.9,.56,.1,.73,0x4f7486,false,quat(.2,H(k)*3,1.35))
  caseAt(xs+dir*1.1,y,zg+.4,pick([0x9c4d32,0x2c5963,0x8a7a45],k))
 }
}

// Pier shell: plinth from the island ground (-1.9), a paved floor at y 5 with broken slabs, and a torn roof at y 14:
// steel rafters, some bays solid, some glazed (broken), the rest open to the sky.
function pierShell(x0,x1,z0,z1,seedNo){
 block(x0,x1,z0,z1,-1.9,4.9,C.slab)          // plinth [推定 block, visual]
 block(x0,x1,z0,z1,4.9,4.93,0x333a39)        // dark bed showing through the joints
 floors.push([x0+.3,x1-.3,z0+.3,z1-.3,5])    // world-floor.js adds cracks, moss and grass
 for(let x=x0;x<x1-.1;x+=2)for(let z=z0;z<z1-.1;z+=2){
  const w=Math.min(2,x1-x),d=Math.min(2,z1-z),t=H(x+seedNo,z)
  if(t<.035){mass(x+w/2,4.93,z+d/2,.5,.35);continue}
  lbox(x+w/2,4.965,z+d/2,w-.03,.07,d-.03,pick([0x9b9d92,0x8f948c,0xa3a294,0x858d88],x*13+z))
 }
 lbox((x0+x1)/2,5.003,(z0+z1)/2,.3,.004,z1-z0,0xb59b4e) // faded guide line down the aisle
 const bw=(x1-x0)/4,nz=Math.floor((z1-z0)/5),bd=(z1-z0)/nz
 for(let i=0;i<4;i++)for(let j=0;j<nz;j++){
  const x=x0+bw*(i+.5),z=z0+bd*(j+.5),t=H(i+seedNo*7,j),mid=i===1||i===2
  if(t<(mid?.22:.45)){
   lbox(x,14.2,z,bw-.1,.18,bd-.1,0x6b7674)
   mass(x+H(i,j)-.5,14.3,z+H(j,i)-.5,1.1+H(i,j+3)*.6,.8)
  }else if(t<(mid?.45:.62)){
   const xa=x-bw/2,za=z-bd/2 // broken pane: jagged teeth left around the frame
   for(let k=0;k<6;k++){const u=k/6;shard([xa+u*bw,14.15,za],[xa+(u+.16)*bw,14.15,za],[xa+(u+H(k,i+j)*.2)*bw,14.1-H(j,k)*.3,za+H(k,j)*bd*.6])
    shard([xa,14.15,za+u*bd],[xa,14.15,za+(u+.16)*bd],[xa+H(k,i)*bw*.55,14.1-H(i,k)*.3,za+(u+.08)*bd])}
  }else{
   for(const [ax,az,cx,cz] of [[-1,-1,1,-1],[1,-1,1,1]])vineRun(x+ax*bw/2,z+az*bd/2,x+cx*bw/2,z+cz*bd/2,14.1,1.6+H(i+ax,j)*3.4,.2)
   if(mid&&H(j+seedNo,i)<.3)lightShaft(x,5,14,z,1.9,.035)
  }
 }
 for(let i=0;i<=4;i++)lbox(x0+bw*i,14,(z0+z1)/2,.2,.34,z1-z0,0x59676a)
 for(let j=0;j<=nz;j++)lbox((x0+x1)/2,14,z0+bd*j,x1-x0,.3,.18,0x59676a)
 lbox(x0+1.1,9.6,z0+bd*4.4,.22,9.4,.22,0x59676a,false,quat(.35,0,.12)) // fallen rafter, against the wall side
 // Ivy curtains over the outer edges, and ivy climbing the glazing in patches.
 for(const x of [x0,x1])vineRun(x,z0,x,z1,14.4,6,.14)
 for(let z=z0+4;z<z1-2;z+=9){ivyFace(x0+.12,5,6.5+H(z,seedNo)*6,z,1.6,1,0);ivyFace(x1-.12,5,6.5+H(seedNo,z)*6,z+4,1.4,-1,0)}
}

// ---- Pier D (domestic): x -70..-54, z 66..116 [推定 footprint, design t1_design.md 2a]. 10 contact gates + 3 bus gates.
pierShell(-70,-54,66,116,1)
block(-70,-34,65,66,4.9,5,0x6f756f)    // connector plate, z 65..66 (floor() rule: Z 64.6..66)
mullions(-70,5,91,.06,9,50)            // west glazing (outer), solid
mullions(-54,5,91,.06,9,50)            // east wall (service gap side), solid
mullions(-66,5,116,8,9,.06)            // south glazing x -70..-62, solid
mullions(-56,5,116,4,9,.06)            // south glazing x -58..-54, solid; door opening x -62..-58 is the stair
for(const zg of [70,80,90,100,110]){   // outer row (west), jet bridge stub attached to the west wall x -70
 gate('D',-68.6,-66.4,zg,-70,5); jetStub(-70,-76,zg); COUNT.gatesD++
 gate('D',-55.3,-57.6,zg+2,-54,5); COUNT.gatesD++ // inner row (east), faces the service gap: no stub fits in 4 m [推定]
}
// Bus gate on the apron (y 0): shelter with a torn roof, queue rails, counter and sign.
function busGate(p,x,z){
 const {uv,n}=gateSign(p,true),k=n+40
 seats(x,0,z-1.2,3); counter(x+1.4,0,z,1,k)
 for(const [dx,dz] of [[-.6,-1.9],[2,-1.9],[-.6,1.9],[2,1.9]])lbox(x+dx,1.5,z+dz,.09,3,.09,0x8b9698) // thin posts, not solid
 for(let i=0;i<4;i++)if(H(k,i)>.35)lbox(x+.7,3.05,z-1.5+i,2.8,.07,.92,0x55686c,false,quat(0,0,H(i,k)*.12-.06))
 board(uv,x+.7,2.65,z-1.95,2.5,.47,'z'); board(uv,x+.7,2.65,z+1.95,2.5,.47,'z')
 mass(x+.7,3.1,z+.4,.9,.5); mass(x-.9,0,z+1.7,.55,.8); litter(x+.5,0,z,1.4,8,k)
}
for(const x of [-68,-62,-56]){ busGate('D',x,141); COUNT.busGates++; COUNT.gatesD++ }
// ---- Pier I (international): x -50..-34, z 66..121 [推定]. 11 contact gates + 3 bus gates.
pierShell(-50,-34,66,121,2)
mullions(-34,5,93.5,.06,9,55)          // east glazing (outer), solid
mullions(-50,5,93.5,.06,9,55)          // west wall (service gap side), solid
mullions(-48,5,121,4,9,.06)            // south glazing x -50..-46, solid
mullions(-38,5,121,8,9,.06)            // south glazing x -42..-34, solid; door opening x -46..-42 is the stair
for(const zg of [70,78,86,94,102,110]){ gate('I',-48.9,-46.7,zg,-50,5); COUNT.gatesI++ } // inner row (west), 6 gates
for(const zg of [74,82,90,98,106]){    // outer row (east), jet bridge stub attached to the east wall x -34
 gate('I',-35.1,-37.3,zg,-34,5); jetStub(-34,-28,zg); COUNT.gatesI++
}
for(const x of [-48,-42,-36]){ busGate('I',x,146); COUNT.busGates++; COUNT.gatesI++ }
for(const [x,z] of [[-63.5,86],[-60,104],[-43.5,90],[-40.5,114]])sapling(x,5,z,4.2)
// Pier entrance boards on the hall side of each pier.
board(textCell('国内線 搭乗口 D1–D13','DOMESTIC GATES','#132a30','#e4e8dc','#d8b65a'),-62,8.6,66.4,7,1.3,'z')
board(textCell('国際線 搭乗口 I1–I14','INTERNATIONAL GATES','#132a30','#e4e8dc','#d8b65a'),-42,8.6,66.4,7,1.3,'z')

// ---- Plant masses hanging from the roof edges.
for(const [x,z] of [[-71.1,80],[-71.1,100]])foliage(x,13.9,z,1.2,2.6,true,2)
for(const [x,z] of [[-33.1,84],[-33.1,108]])foliage(x,13.9,z,1.2,2.6,true,2)

// ---- Stairs from the pier edge (y 5) down to the apron (y 0). Treads 0.8 m run, 0.2 m rise: 24 treads.
// Tread k covers Z z0+0.8k..z0+0.8(k+1) with top y 5-0.2(k+1), the same values as game.js floor().
// Railings on both sides are solid (walls[]), 1.1 m above each tread.
function stairs(xa,xb,z0){
 for(let k=0;k<24;k++){
  const top=5-.2*(k+1), zc=z0+.8*k+.4
  block(xa,xb,zc-.4,zc+.4,0,top,C.timber)                       // board tread, filled down to the apron [推定]
  block(xa-.1,xa+.1,zc-.4,zc+.4,top,top+1.1,C.steelC,true)     // left rail
  block(xb-.1,xb+.1,zc-.4,zc+.4,top,top+1.1,C.steelC,true)     // right rail
 }
}
stairs(-62,-58,116)   // domestic: from pier D south edge z 116 to apron z 136
stairs(-46,-42,121)   // international: from pier I south edge z 121 to apron z 141

// ---- Bus apron: x -70..-34, z 121..150, top y 0, slab from the ground -1.9 [推定].
block(-70,-34,121,150,-1.9,0,C.slab)
block(-70.2,-69.8,121,150,0,1.1,C.wall,true)   // west parapet, 1.1 m [推定]
block(-34.2,-33.8,121,150,0,1.1,C.wall,true)   // east parapet
block(-70,-34,149.8,150.2,0,1.1,C.wall,true)   // south parapet
block(-70,-62,120.8,121.2,0,1.1,C.wall,true)   // north edge west of the domestic stair (void side)
block(-58,-50,120.8,121.2,0,1.1,C.wall,true)   // north edge east of the domestic stair (void side)
for(let z=124;z<150;z+=6){ mass(-69.3,0,z,.6,1.1); mass(-34.7,0,z+3,.6,1.1) }
for(let x=-66;x<-36;x+=7)mass(x,0,149.3,.55,.8)
// Weeds in the apron joints (own cards: a `floors` entry here would cost about 9k triangles).
for(let i=0;i<90;i++){const x=-69+H(i,51)*34,z=123+H(52,i)*26,h=.14+H(i,53)*.3;card('grass',x,h/2,z,h*1.7,h,0,i*2.4,pick(TONES,i))}
// An apron bus left between the two stairs, sunk on flat tyres [推定].
lbox(-52,1.45,131,2.5,1.9,9,0x74807c,true)
lbox(-52,2.5,131,2.6,.2,9.2,0x9aa29a)
for(const s of [-1,1]){
 for(let i=0;i<6;i++){ lbox(-52+s*1.26,1.8,127.4+i*1.45,.03,.8,1.15,0x1d2a2e); if(H(i,s)<.5)litter(-52+s*1.8,0,127.4+i*1.45,.4,5,i) }
 lbox(-52+s*1.27,.95,131,.03,.22,9,0x8a5a3a)
 for(const z of [128,134])piece(1,-52+s*1.15,.42,z,.84,.36,.84,0x161a1b,metal,quat(0,0,pi/2))
}
mass(-52,2.6,129,1.2,.8); mass(-52.3,2.6,134,.9,.6); ivyFace(-50.7,0,2.6,133,2,1,0)

// ---- Storefronts. Local frame: u along the frontage, v from the front line into the shop; (nx,nz) points out of the front.
const SHOPS=['潮見書房','喫茶 うみねこ','空弁 なごや','みやげ処 常滑','手羽先 風来','時計と眼鏡','旅の薬局','ラーメン 灯台','珈琲 滑走路','土産 しおさい',
'文具 かもめ','寿司 海幸','きしめん 宮','天むす 千寿','招き猫堂','花 はまなす','カメラの森','鞄 旅支度','両替所','酒蔵 知多','うなぎ まるや','味噌かつ 八丁','洋菓子 雲','絵葉書屋',
'靴みがき','理髪 そら','宅配受付','玩具 ひこうき','茶舗 西尾','えびせん本舗','カレー 機内','蕎麦 信濃','おでん 汐風','電器 ミライ','化粧品 凪','衣料 南風','地酒と肴','氷菓 しろくま',
'貸傘 雨宿り','占い 星の間','古書 漂流','食堂 みなと','パン工房 麦','ういろう本舗','銘菓 ゆかり','箸と器','旅行案内','郵便局','たこ焼 波','お好み焼 浜','果実 みかん','真珠 伊勢','革工房','レコード 潮騒','写真館',
'弁当 駅前','串かつ 宵','甘味処 藤','雑貨 海月','模型 翼','香と石鹸','案内所','保険窓口','喫煙具','浮世絵','提灯屋','染物 藍','金物店','駄菓子','酒場 終便','足湯の宿','中華 満月','八百屋','鮮魚 大漁','餃子 羽根']
const SIGNBG=[['#223c42','#e3e6d8'],['#4a2f24','#eadfc4'],['#2f3f2e','#dfe4cc'],['#c3bca6','#27302c'],['#35304a','#dcd8e4'],['#5a4a26','#f0e2b4'],['#5b2b27','#ecd9cc']]
const AWN=[0x6e8581,0x8a5c48,0x6c7a55,0xa89c7c,0x6f6c8a,0x96804a]
const WARES=[0xb0563c,0x4f7f8a,0xb89a4e,0x8fa07a,0xc9c3ae,0x7a5a78,0x5d6f9a,0x9a6b44]
let shopNo=0
const nextName=()=>{const i=shopNo++,[bg,fg]=SIGNBG[(i*3+1)%SIGNBG.length];return {i,uv:textCell(SHOPS[i%SHOPS.length],'',bg,fg,'#8fa9a4')}}
// Goods on three shelves against the back, a lamp (some still lit), and what is left of the front.
// o: {cx,cz} front centre, (nx,nz), w width, d depth, y floor. wall: colour of the inner back panel.
function fitOut(o,i,wall){
 const {cx,cz,nx,nz,w,d,y}=o,P=(u,v)=>[cx+nz*u-nx*v,cz-nx*u-nz*v]
 const B=(u,v,yy,su,sy,sv,c,rot=null,m=lit)=>{const [X,Z]=P(u,v);piece(0,X,y+yy,Z,nz?su:sv,sy,nz?sv:su,c,m,rot)}
 B(0,d-.14,1.45,w-.2,2.9,.04,wall)
 for(const sy of [.95,1.85]){
  const fallen=H(i,sy)<.18
  B(0,d-.34,sy,w-.3,.05,.36,0xa2957c,fallen?quat(nx?.16:0,0,nz?.16:0):null)
  if(!fallen)for(let u=-w/2+.3,k=0;u<w/2-.25;u+=.48,k++){
   if(H(i*7+k,sy)<.3)continue
   const h=.14+H(k,i+sy)*.3
   B(u,d-.34,sy+.03+h/2,.28+H(i,k)*.14,h,.22,pick(WARES,i*11+k+sy*5))
  }
 }
 const on=H(i,77)<.3
 B(0,d*.5,2.75,w*.55,.07,.16,on?0xd9b982:0x596663,null,on?lamp:lit)
 if(on)B(0,d-.17,2.42,w*.8,.34,.02,0x6f604a,null,lamp) // warm spill on the back wall
 const kind=(i*5+2)%6
 if(kind===0){ // shutter half down, bent
  for(let k=0;k<7;k++)B((k>4?.12:0),.08,2.75-k*.17,w-.25,.14,.05,k%2?0x8b9491:0x737d7b,k===6?quat(0,0,.08):null)
 }else if(kind===1){ // noren
  for(let k=0;k<4;k++)if(H(i,k+9)>.25)B((k-1.5)*w*.21,.06,2.28-H(k,i)*.12,w*.19,.55+H(k,i+1)*.35,.03,pick([0x3d5670,0x7c3b32,0x4f6247],i))
 }else if(kind===2){ // a broken pane: teeth of glass in the frame
  B(-w/2+.3,.06,1.35,.06,2.7,.06,0x9aa8a8)
  const s=(u,yy)=>{const [X,Z]=P(u,.06);return [X,y+yy,Z]}
  for(let k=0;k<6;k++){const u=-w/2+.3+k*(w-.6)/6,uw=(w-.6)/6
   shard(s(u,2.75),s(u+uw,2.75),s(u+uw*H(k,i),2.75-.2-H(i,k)*.9))
   shard(s(u,1.02),s(u+uw,1.02),s(u+uw*H(i,k+2),1.05+H(k,i+3)*.6))}
 }else if(kind===3){ // fallen signboard and stacked crates
  B(w*.18,.5,.04,w*.5,.06,.5,0x8a7a5a,quat(0,H(i)*2,0))
  for(let k=0;k<3;k++)B(-w*.3+k*.05,d*.45,.2+k*.36,.55,.34,.5,0x8a6c48,quat(0,H(i,k)*.7,0))
 }
 if(i%3===1){const [X,Z]=P((H(i)-.5)*w*.6,d*.6);mass(X,y,Z,.5,.7+H(i,4)*.8)}
 if(i%4===2){const [X,Z]=P(w/2-.1,-.04);ivyFace(X,y+.1,y+3.3,Z,.5,nx,nz)}
 const [X,Z]=P(0,.3);litter(X,y,Z,.7,4,i)
}

// ---- 3F shops: x -45.5..-41.5 (free strip, design section 4), six units 6 m frontage at z centres 8..38 [推定].
function shop3F(zc){
 const {i,uv}=nextName()
 lbox(-41.4,6.6,zc,.2,3.2,6,0x8d958e,true)          // back wall
 lbox(-43.5,6.6,zc-2.9,4,3.2,.2,0x9aa097,true)      // partitions
 lbox(-43.5,6.6,zc+2.9,4,3.2,.2,0x9aa097,true)
 lbox(-44.7,5.55,zc+1.35,.6,1.1,2.2,0x7a6650,true)  // counter, front side; the rest of the front is the way in
 lbox(-44.7,6.13,zc+1.35,.74,.07,2.36,0xbdb6a0)
 fitOut({cx:-45.45,cz:zc,nx:-1,nz:0,w:5.8,d:4,y:5},i,0x9d9886)
 for(const d of [-2.9,2.9])lbox(-45.45,6.65,zc+d,.22,3.3,.22,0x59676a)
 quadSign(uv,-45.62,8.35,zc,5,.78,-1,0,i===3?.3:0); lbox(-45.52,8.35,zc,.1,.9,5.15,0x1f282a,false,i===3?quat(-.12,0,0):null)
 lbox(-46,7.9,zc,1.1,.05,5.6,AWN[i%6],false,quat(0,0,.28))
 board(uv,-46.2,7.3,zc+2.9,1.3,.34,'z')
 // Street (east) side: framed windows, a shop board and growth, so the back is not one flat wall.
 for(const d of [-1.55,1.55]){
  lbox(-41.27,6.75,zc+d,.06,1.5,2.1,0x1c2a2f)
  for(const e of [-1.08,0,1.08])lbox(-41.22,6.75,zc+d+e,.05,1.6,.08,0xa3b0b0)
  for(const e of [-.78,.78])lbox(-41.22,6.75+e,zc+d,.05,.08,2.24,0xa3b0b0)
 }
 quadSign(uv,-41.2,7.95,zc,4,.6,1,0)
 if(i%2===0)ivyFace(-41.28,5,8.4,zc+2.7,1.3,1,0); else mass(-40.9,5,zc-2.6,.45,1)
 mass(-43.6+H(i)*1.5,8.2,zc+H(i,2)*3-1.5,1,.7)
 COUNT.shops3F++
}
for(const zc of [8,14,20,26,32,38])shop3F(zc)
vineRun(-41.3,5,-41.3,41,8.3,2.2,.25)

// ---- Sky Town (world-skytown.js): 12 units with two window bays each = 24 storefronts. Added here: name boards, blade
// signs and fittings. Positions follow that file's loops.
for(const s of [-1,1])for(let j=0;j<3;j++){
 const z=28+s*(8+j*5.5)
 for(const side of [-1,1]){
  const x=-80+side*6,fx=x-side*3.36
  for(const e of [-1,1]){
   const {i,uv}=nextName()
   quadSign(uv,fx-side*.02,12.86,z+e*1.34,2.45,.52,-side,0)
   lbox(fx+side*.03,12.86,z+e*1.34,.04,.6,2.55,0x1f282a)
   if(e===1)board(uv,fx-side*.55,12.2,z+2.68,1.1,.34,'z',i%5===0?.12:0)
   fitOut({cx:x-side*2.6,cz:z+e*1.34,nx:-side,nz:0,w:2.5,d:5.3,y:10},i,pick([0x9d9886,0x8a9894,0xa08f7c],i))
   COUNT.skyTownExisting++
  }
  if(H(j,side+s)<.7)mass(x+H(side,j)*2-1,13.98,z+H(j,s)*2-1,1.2,.8)
 }
}
for(const x of [-83,-77])for(const [a,b] of [[7,23],[33,49]])vineRun(x,a,x,b,13.8,2,.3)

// ---- Sky Deck storefronts, west of Sky Town: x -90 down to -141.3, z 21.5..34.5 [推定].
// The Sky Deck (y 10) continues west at z 21.35..34.65 (game.js floor()). Two rows: north z 21.5..25.0 (front faces
// the aisle at z 25), south z 34.5..31.0 (front at z 31). Aisle z 25..31 is 6 m wide and stays open.
// Unit 2.7 m pitch, 3.5 m deep, 3.2 m high [推定]. Counters at the front, partitions at each unit's east edge.
const SKY={x0:-90,pitch:2.7,rows:[{n:19,zb:21.5,zf:25,sg:1,c:0x939180},{n:18,zb:34.5,zf:31,sg:-1,c:0x7f9294}]}
for(const row of SKY.rows){
 const depth=Math.abs(row.zf-row.zb),zc=(row.zb+row.zf)/2,sg=row.sg
 for(let k=0;k<row.n;k++){
  const xc=SKY.x0-(k+.5)*SKY.pitch,{i,uv}=nextName()
  lbox(xc,11.6,row.zb,SKY.pitch-.1,3.2,.2,row.c,true)                        // back wall (solid)
  lbox(xc+SKY.pitch/2,11.6,zc,.15,3.2,depth,row.c,true)                      // partition at the east edge (solid)
  // Unit 9 of the north row (centre x -115.65, holds discovery 7): its counter is broken away, so the unit opens onto the aisle.
  if(!(row===SKY.rows[0]&&k===9)){
   lbox(xc,10.5,row.zf-sg*.45,SKY.pitch-.4,1,.5,pick([0x7a6650,0x5f7478,0x8a8574],i),true) // counter (solid)
   lbox(xc,11.03,row.zf-sg*.45,SKY.pitch-.34,.06,.6,0xbdb6a0)
  }
  fitOut({cx:xc,cz:row.zf,nx:0,nz:sg,w:2.6,d:depth,y:10},i,pick([0x9d9886,0x8a9894,0xa08f7c],i))
  if(H(i,31)<.75)lbox(xc,13.25,zc,SKY.pitch-.1,.12,depth+.2,0x66736f)       // unit roof (some have fallen in)
  lbox(xc,13.05,row.zf+sg*.04,SKY.pitch-.12,.62,.06,0x1f282a)
  quadSign(uv,xc,13.05,row.zf+sg*.08,SKY.pitch-.22,.52,0,sg,i%11===4?.22:0)
  board(uv,xc+SKY.pitch/2-.06,12.15,row.zf+sg*.72,1.25,.36,'x',i%7===2?.14:0) // blade sign, read along the aisle
  lbox(xc,12.62,row.zf+sg*.3,SKY.pitch-.25,.05,.75,AWN[i%6],false,quat(sg*(.3+H(i,5)*.25),0,H(i,6)<.2?.14:0)) // awning
  if(k%2===0)lbox(xc+SKY.pitch/2,11.9,row.zf+sg*.15,.2,3.8,.2,0x59676a)     // post every second unit (visual)
  if(H(i,41)<.55)mass(xc,13.35,row.zf-sg*(.3+H(i,42)*1.5),.9,.8)
  COUNT.skyDeckShops++
 }
}
// Torn canopy over both rows, y 14: rafters, a few panels left, the rest open to the sky. Ivy and plant masses on it.
const canopyW=19*SKY.pitch
for(let k=0;k<=19;k++)lbox(SKY.x0-k*SKY.pitch,14,28,.14,.2,13,0x59676a)
for(const z of [21.6,25,31,34.4])lbox(SKY.x0-canopyW/2,14.06,z,canopyW,.14,.14,0x59676a)
for(let k=0;k<19;k++){
 const x=SKY.x0-(k+.5)*SKY.pitch
 for(const [z,d,p] of [[23.3,3.4,.55],[28,5.8,.12],[32.7,3.4,.55]])if(H(k,z)<p){lbox(x,14.14,z,SKY.pitch-.12,.09,d,0x66736f);mass(x,14.2,z+(H(k,z+1)-.5),1,.6)}
 if(k%3===1)vineRun(x-1.2,k%2?25:31,x+1.2,k%2?25:31,14,1.4+H(k)*1,.1)
 if(k%5===2){vineRun(x,25,x,31,14,1.3,.35);lightShaft(x-1.4,10,14,28,1.3,.03)}
}
for(const z of [21.5,34.5])vineRun(SKY.x0,z,SKY.x0-canopyW,z,14.1,3.4,.14)
for(const x of [-97,-111,-124,-136])mass(x,10,x%2?25.55:30.45,.35,.55)

// ---- Build the merged meshes (signs, broken glass, plants, light shafts).
{
 const make=(pos,uv,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  const m=new T.Mesh(g,mat);scene.add(m);cullBy(m);return m}
 const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 make(signPos,signUv,new T.MeshBasicMaterial({map,color:0xc2c8c2}))
 make(shardPos,null,new T.MeshStandardMaterial({color:0x9cc4c6,emissive:0x2e4a4e,roughness:.2,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}))
 for(const [key,mat] of [['leaf',leaves],['grass',grass],['ivy',ivy]]){
  const list=plantQ[key],mesh=new T.InstancedMesh(shapes[2],mat,list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);cullBy(mesh)
 }
 const sm=new T.MeshBasicMaterial({color:0x9fc4cc,transparent:true,opacity:1,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 for(const [x,y0,y1,z,r,op] of shafts){
  const m=new T.Mesh(new T.CylinderGeometry(r*.5,r,y1-y0,14,1,true),sm.clone());m.material.opacity=op;m.position.set(x,(y0+y1)/2,z);scene.add(m);cullBy(m)
 }
}

// ---- Counts for review. Total storefronts = existing (world-skytown.js) + new Sky Deck units.
window.T1_COUNTS={
 gatesDomestic:COUNT.gatesD, gatesInternational:COUNT.gatesI, busGates:COUNT.busGates,
 jetBridges:COUNT.jetBridges, shops3F:COUNT.shops3F,
 skyTownExisting:COUNT.skyTownExisting, skyDeckNew:COUNT.skyDeckShops,
 skyTownTotal:COUNT.skyTownExisting+COUNT.skyDeckShops
}

seed=keepSeed
})()
