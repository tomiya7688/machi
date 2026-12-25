// Terminal 2, south end of the satellite (way/729350763): the enterable ruin. All sizes and positions are ESTIMATES (推定): no interior source.
// Local frame: origin on the axis at the south wall, v = metres north along the (rotated) pier, u = metres east across it.
// Levels (推定): ground y 0, mezzanine 3.5, departure floor 5, roof 11. South of v 14 the ground floor is flooded; the boat enters
// through a broken south wall (lintel underside T2_LINTEL, opening cut in world-buildings.js) and ties up beside a stair into the water.
// Own PRNG (t2Rnd); rand() is not used. Geometry is merged here (world-flush.js has already run).
const T2O=[-1.7,1075],T2U=[.982,-.189],T2V=[-.189,-.982]
const t2W=(u,v)=>[T2O[0]+u*T2U[0]+v*T2V[0],T2O[1]+u*T2U[1]+v*T2V[1]]
const t2L=(X,Z)=>{const dx=X-T2O[0],dz=Z-T2O[1];return [dx*T2U[0]+dz*T2U[1],dx*T2V[0]+dz*T2V[1]]}
const T2_YAW=Math.atan2(-T2U[1],T2U[0])
const t2Rnd=(()=>{let s=72931;return()=>{s=(s^(s<<13))>>>0;s=(s^(s>>>17))>>>0;s=(s^(s<<5))>>>0;return s/4294967296}})()
const t2R=(a,b)=>a+(b-a)*t2Rnd()
// West limit of the walkable interior (the south bay is narrow; the wall there slants out to the full width by v 21).
const t2UW=v=>v<=16.4?-.3:Math.max(-10.35,-.3-(v-16.4)*2.35)
const T2_UE=10.35,T2_VN=77.9
// Stairs. Water stair: 16 treads of .2 down from y 0 at v 14. A: ground to mezzanine. B: mezzanine to departure floor.
const T2_WS={u0:-.3,u1:3,v1:14,run:.55,n:16}
const T2_SA={u0:-10.35,u1:-8.2,v0:22,n:18,run:.5,b:0,rise:3.5/18}
const T2_SB={u0:-10.35,u1:-7.4,v0:42,n:8,run:.5,b:3.5,rise:1.5/8}
const t2StairY=(s,u,v)=>{const k=Math.floor((v-s.v0)/s.run);return u>=s.u0&&u<=s.u1&&k>=0&&k<s.n?s.b+(k+1)*s.rise:undefined}
const t2WaterK=v=>Math.floor((T2_WS.v1-v)/T2_WS.run)
const T2_GALLERY=[[-10.35,-7,31,42],[-7,7,31,34],[7,10.35,31,42]] // [u0,u1,v0,v1] at y 3.5
const T2_HOLE=[-3,4,52,61] // broken opening in the departure floor
const t2In=(r,u,v)=>u>=r[0]&&u<=r[1]&&v>=r[2]&&v<=r[3]
// Jet bridges at departure level, running west (u negative) through the openings at v 52 / 62 / 72.
// 1 is broken half way (dead end with a rail), 2 is tilted (walkable, slow), 3 is sound and ends in a small deck.
const T2_BR=[{v:52,end:-16},{v:62,end:-22.5,tilt:.1},{v:72,end:-24}],T2_DECK=[-28,-24,70,74]
const t2BrY=(b,u)=>5-(b.tilt||0)*Math.max(0,-11-u)
function t2Floor(u,v,py){
 const c=[]
 const br=T2_BR.find(b=>u<-10.35&&u>=b.end&&Math.abs(v-b.v)<=.9)
 if(br)return t2BrY(br,u)
 if(t2In(T2_DECK,u,v))return 5
 if(v<0||v>T2_VN||u<t2UW(v)||u>T2_UE)return
 if(v<T2_WS.v1){const k=t2WaterK(v);return u<=T2_WS.u1&&k<T2_WS.n?-.2*(k+1):undefined}
 const a=t2StairY(T2_SA,u,v),b=t2StairY(T2_SB,u,v)
 if(a!==undefined)c.push(a)
 if(b!==undefined)c.push(b)
 if(!(a>.5))c.push(0)
 if(T2_GALLERY.some(r=>t2In(r,u,v)))c.push(3.5)
 if(v>=46&&!t2In(T2_HOLE,u,v))c.push(5)
 let best
 for(const h of c)if(h<=py+.5&&(best===undefined||h>best))best=h
 return best===undefined?Math.min(...c):best
}
// Interface for game.js (world coordinates).
function t2FloorAt(X,Z){ if(Z<980||Z>1085||X<-50||X>20)return; const [u,v]=t2L(X,Z); return t2Floor(u,v,y) }
function t2Inside(X,Z){ const [u,v]=t2L(X,Z); return v>=0&&v<=T2_VN&&u>=t2UW(v)-.4&&u<=10.7 }
function t2Slow(X,Z){ const [u,v]=t2L(X,Z); return u<-10.35&&Math.abs(v-62)<=.9?.55:1 }
// The boat passes the south opening only while its cabin top (waterY + .9) is under the lintel.
function t2BoatBlocked(X,Z){ if(Z<1060||Z>1085)return false; const [u,v]=t2L(X,Z); return u>0&&u<11&&v>-1.6&&v<1.2&&waterY+.9>=T2_LINTEL }
function t2BoatInPool(){ const [u,v]=t2L(boat.x,boat.z); return v>0&&v<T2_WS.v1&&u>2.5&&u<10.7 }
// Under the broken wall the player ducks: the highest the eye may be near the opening.
function t2Duck(X,Z){ if(Z<1060||Z>1085)return 1e9; const [u,v]=t2L(X,Z); return u>0&&u<11&&v>-2.2&&v<2?T2_LINTEL-.15:1e9 }
// On the water stair, at the water's edge.
function t2AtWaterStair(X,Z){ const [u,v]=t2L(X,Z); return u>=T2_WS.u0&&u<=T2_WS.u1&&v>=0&&v<T2_WS.v1+.6&&y<=waterY+.8 }
// Lowest dry tread, for stepping ashore.
function t2Landing(){
 const k=Math.max(0,Math.min(T2_WS.n-1,Math.floor(-waterY/.2)-1)),[X,Z]=t2W(1.6,T2_WS.v1-(k+.5)*T2_WS.run)
 return {x:X,z:Z,y:-.2*(k+1)}
}
function t2NearBoard(X,Z){ const [u,v]=t2L(X,Z); return y>4.5&&Math.hypot(u-8.3,v-54.6)<2.2 }

// ---- Geometry: one vertex-coloured mesh for the structure, one for leaf cards, one for grass, one light-shaft mesh.
const t2P=[],t2C=[],t2Col=new T.Color()
function t2Tri(a,b,c,col,k=1){t2Col.set(col).multiplyScalar(k);t2P.push(...a,...b,...c);for(let i=0;i<3;i++)t2C.push(t2Col.r,t2Col.g,t2Col.b)}
function t2Quad(a,b,c,d,col,k){t2Tri(a,b,c,col,k);t2Tri(a,c,d,col,k)}
// Collision boxes for a local rectangle, cut into pieces of at most 1 m so the rotated axis boxes stay tight.
function t2Solid(u0,u1,v0,v1,y0,y1){
 const nu=Math.max(1,Math.ceil((u1-u0))),nv=Math.max(1,Math.ceil((v1-v0)))
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  const P=[0,1].flatMap(a=>[0,1].map(b=>t2W(u0+(u1-u0)*(i+a)/nu,v0+(v1-v0)*(j+b)/nv)))
  const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
  walls.push([x0-.22,x1+.22,z0-.22,z1+.22,y0,y1]);solids.push({x0,x1,y0,y1,z0,z1})
 }
}
// Box from (u0,v0,y0) to (u1,v1,y1). drop: [dy at u0, dy at u1] tilts it.
function t2Box(u0,u1,v0,v1,y0,y1,col,solid,drop=[0,0]){
 const p=(u,v,h,i)=>{const [X,Z]=t2W(u,v);return [X,h+drop[i],Z]}
 const b=[p(u0,v0,y0,0),p(u1,v0,y0,1),p(u1,v1,y0,1),p(u0,v1,y0,0)],t=[p(u0,v0,y1,0),p(u1,v0,y1,1),p(u1,v1,y1,1),p(u0,v1,y1,0)]
 const k=.92+t2Rnd()*.16
 t2Quad(t[0],t[1],t[2],t[3],col,k*1.08);t2Quad(b[0],b[3],b[2],b[1],col,k*.7)
 for(let i=0;i<4;i++){const j=(i+1)%4;t2Quad(b[i],b[j],t[j],t[i],col,k*(i%2?.9:1))}
 if(solid)t2Solid(u0,u1,v0,v1,y0,y1)
}
// Straight bar between two local points [u,y,v].
function t2Bar(a,b,r,col){
 const A=t2W(a[0],a[2]),B=t2W(b[0],b[2]),p=new V(A[0],a[1],A[1]),q=new V(B[0],b[1],B[1]),d=q.clone().sub(p)
 let g=new T.BoxGeometry(r,d.length(),r);if(g.index)g=g.toNonIndexed()
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.translate((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2)
 const s=g.attributes.position;for(let i=0;i<s.count;i+=3)t2Tri(...[0,1,2].map(j=>[s.getX(i+j),s.getY(i+j),s.getZ(i+j)]),col)
}
// Guard rail along a local segment: posts and two bars, 1.05 m high.
function t2Rail(u0,v0,u1,v1,y0,y1=y0){
 const L=Math.hypot(u1-u0,v1-v0),n=Math.max(1,Math.round(L/1.3))
 for(let i=0;i<=n;i++){const f=i/n,u=u0+(u1-u0)*f,v=v0+(v1-v0)*f,h=y0+(y1-y0)*f;t2Bar([u,h,v],[u,h+1.05,v],.06,0x343a38)}
 for(const h of [.55,1.05])t2Bar([u0,y0+h,v0],[u1,y1+h,v1],.05,0x454b47)
}
// ---- Leaves: cards from the building leaf texture (dark, muted), grouped into thick masses and curtains.
const t2Leaf={pos:[],nor:[],uv:[],col:[]}
function t2Card(c,w,h,yw,tilt,k){
 const q=new T.Quaternion().setFromEuler(new T.Euler(tilt,yw,t2R(-.5,.5),'YXZ')),R=new V(w/2,0,0).applyQuaternion(q),U=new V(0,h/2,0).applyQuaternion(q)
 const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[c[0]+R.x*i+U.x*j,c[1]+R.y*i+U.y*j,c[2]+R.z*i+U.z*j]),UV=[[0,0],[1,0],[1,1],[0,1]]
 const N=new V(t2R(-.3,.3),.8,t2R(-.3,.3)).normalize()
 for(const i of [0,1,2,0,2,3,0,2,1,0,3,2]){t2Leaf.pos.push(...P[i]);t2Leaf.uv.push(...UV[i]);t2Leaf.nor.push(N.x,N.y,N.z);t2Leaf.col.push(k*.75,k*t2R(1,1.12),k*.85)}
}
// Half-ellipsoid mass resting on a surface at height h0.
function t2Mass(u,h0,v,r,h,limb=false){
 const [X,Z]=t2W(u,v),n=Math.round(10+r*r*13)
 if(!limb)plantReq.push({k:'mass',x:X,y:h0,z:Z,w:r*2,h,depth:.5})
 for(let i=0;i<n;i++){const a=t2Rnd()*6.283,d=Math.sqrt(t2Rnd()),f=t2Rnd(),s=t2R(.6,1)*(.5+r*.32)
  t2Card([X+Math.cos(a)*d*r,h0+s*.25+f*Math.sqrt(1-d*d*.8)*h,Z+Math.sin(a)*d*r],s,s*.85,t2Rnd()*6.283,t2R(-1.2,.3),1.5+.7*f)}
}
// Crown at a limb end of the T2 trees (points in the T2 frame).
function t2Crown(e,r,limb){const at=p=>{const [X,Z]=t2W(p[0],p[2]);return [X,p[1],Z]},[x,y,z]=at(e);plantReq.push({k:'crown',x,y,z,r,limb:limb.map(at)})}
// Curtain hanging from the edge (u0,v0)-(u1,v1) at height top, len(±35 %) deep: overlapping cards from the edge down.
function t2Curtain(u0,v0,u1,v1,top,len){
 const L=Math.hypot(u1-u0,v1-v0),n=Math.max(1,Math.round(L/.55))
 {const [ax,az]=t2W(u0,v0),[bx,bz]=t2W(u1,v1);plantReq.push({k:'curtain',x:ax,z:az,x1:bx,z1:bz,y:top,len})}
 for(let i=0;i<n;i++){
  const f=(i+.5)/n,[X,Z]=t2W(u0+(u1-u0)*f,v0+(v1-v0)*f),D=len*t2R(.65,1.35)
  for(let d=0;d<D;d+=.42){const s=t2R(.75,1.05)*(1-.4*d/D);t2Card([X+t2R(-.15,.15),top-d,Z+t2R(-.15,.15)],s,s*1.15,t2Rnd()*6.283,t2R(-.3,.3),2-d/D*.7)}
 }
}
const t2Grass={pos:[],uv:[]}
function t2Tuft(u,h0,v,s){
 const [X,Z]=t2W(u,v)
 for(let k=0;k<3;k++){const a=t2Rnd()*3.14,w=s*t2R(.8,1.2)/2,h=s*t2R(1.5,2.4),dx=Math.cos(a)*w,dz=Math.sin(a)*w
  const P=[[X-dx,h0,Z-dz],[X+dx,h0,Z+dz],[X+dx,h0+h,Z+dz],[X-dx,h0+h,Z-dz]],UV=[[0,0],[1,0],[1,1],[0,1]]
  for(const i of [0,1,2,0,2,3]){t2Grass.pos.push(...P[i]);t2Grass.uv.push(...UV[i])}}
 t2Box(u-s*.5,u+s*.5,v-.025,v+.025,h0,h0+.008,0x151a17) // the crack it grows from
}
function t2Tree(u,v,h0,top,r){
 for(let i=0;i<5;i++){const a=r*(1-i*.13);t2Box(u-a,u+a,v-a,v+a,h0+(top-h0)*i/5,h0+(top-h0)*(i+1)/5,0x302b26)}
 t2Solid(u-r,u+r,v-r,v+r,h0,top)
 for(let i=0;i<6;i++){const a=i*1.05+t2R(0,.4),L=t2R(1.6,3),h=top-t2R(.3,2.4),e=[u+Math.cos(a)*L,h+t2R(.3,1.2),v+Math.sin(a)*L]
  t2Bar([u,h-.8,v],e,.12,0x302b26);const cr=t2R(1,1.7);t2Mass(e[0],e[1]-.4,e[2],cr,t2R(1,1.5),true);t2Crown(e,cr,[[u,h0,v],[u,h-.8,v],e])}
 t2Mass(u,top-.5,v,2,2,true);t2Crown([u,top,v],1.8,[[u,h0,v],[u,top,v]])
 for(let i=0;i<7;i++){const a=i*.9;t2Bar([u,h0+.35,v],[u+Math.cos(a)*1.5,h0+.01,v+Math.sin(a)*1.5],.13,0x2b2723)} // roots
}
const T2_STONE=0x525956,T2_FLOOR=0x4a514e,T2_WOOD=0x574736,T2_DARK=0x2c3332
// ---- Ground floor, in 2 m strips (the west edge slants in the south bay), with the quay face over the pool.
for(let v=14;v<78;v+=2){const w=Math.min(v<=16.4?-.7:t2UW(v)-.35,-.7);t2Box(w,10.7,v,Math.min(78,v+2),-.35,0,T2_FLOOR)}
t2Box(3,10.7,13.8,14.05,-4.2,-.35,0x333a39)
for(let i=0;i<70;i++){const v=t2R(22,76),u=t2R(-7.5,9.5);t2Box(u,u+t2R(.2,.8),v,v+t2R(.02,.06),0,.006,0x1b201e)}
t2Rail(3.2,14.1,10.4,14.1,0)
// Inner partitions: close the two side wings of the south head and the north end.
{
 const n=10
 for(let i=0;i<n;i++){const f=(i+.5)/n,u=-.8-9.9*f,v=16.4+4.4*f;t2Box(u-.55,u+.55,v-.3,v+.3,-4.2,11,T2_STONE,true)}
}
t2Box(10.65,10.95,3,11,-4.2,11,T2_STONE,true)
t2Box(-10.9,10.9,78.2,78.5,-.35,11,T2_STONE,true)
// Inside face of the long walls: dark window bays with mullions (some panes missing).
for(const s of [-1,1])for(let v=22;v<76;v+=4){
 if(s<0&&T2_BR.some(b=>Math.abs(v+1.5-b.v)<3.2))continue
 for(const [y0,y1] of [[1,3],[6,8.8]]){
  t2Box(s*10.6-.02,s*10.6+.02,v,v+3,y0,y1,t2Rnd()<.25?0x4d706c:0x1d282b)
  for(const d of [0,1.5,3])t2Box(s*10.55-.04,s*10.55+.04,v+d-.05,v+d+.05,y0,y1,0x3a4140)
 }
}
// ---- Lintel over the south opening, and the broken masonry beside it.
t2Box(.6,7.8,-.55,.25,T2_LINTEL,.45,0x474d4a)
t2Curtain(1,-.6,7.4,-.6,.5,.55)
// ---- Water stair (solid down to the sea bed).
for(let k=0;k<T2_WS.n;k++){
 const v1=T2_WS.v1-k*T2_WS.run,top=-.2*(k+1)
 t2Box(-.9,3,v1-T2_WS.run,v1,-4.2,top-.06,0x353c3b)
 t2Box(-.85,2.95,v1-T2_WS.run+.02,v1,top-.06,top,k>9?0x34423a:T2_WOOD)
}
t2Rail(-.4,14,-.4,8.5,0,-2)
// ---- Stair A (solid body) and stair B (open flight), wooden treads and rails.
for(const s of [T2_SA,T2_SB]){
 for(let k=0;k<s.n;k++){
  const v=s.v0+k*s.run,top=s.b+(k+1)*s.rise
  if(s===T2_SA)t2Box(s.u0-.3,s.u1,v,v+s.run,0,top-.06,T2_DARK)
  t2Box(s.u0-.3,s.u1,v,v+s.run+.03,top-.07,top,T2_WOOD)
 }
 t2Rail(s.u1-.05,s.v0,s.u1-.05,s.v0+s.n*s.run,s.b,s.b+s.n*s.rise)
}
// ---- Mezzanine galleries and their rails.
for(const [u0,u1,v0,v1] of T2_GALLERY)t2Box(u0<-10?-10.7:u0,u1>10?10.7:u1,v0,v1,3.22,3.5,T2_FLOOR)
t2Rail(-7,34,-7,42,3.5);t2Rail(7,34,7,42,3.5);t2Rail(-7,34,7,34,3.5);t2Rail(-8.2,31,7,31,3.5)
t2Rail(7,31,10.4,31,3.5);t2Rail(7,42,10.4,42,3.5)
t2Curtain(-6.5,34.15,-2,34.15,3.4,1.1);t2Curtain(2.5,30.85,6.5,30.85,3.4,.9);t2Curtain(7,35,7,41,3.4,1.3)
// ---- Departure floor (minus the broken opening).
{
 const [hu0,hu1,hv0,hv1]=T2_HOLE
 for(const [u0,u1,v0,v1] of [[-10.7,10.7,46,hv0],[-10.7,hu0,hv0,hv1],[hu1,10.7,hv0,hv1],[-10.7,10.7,hv1,78]])t2Box(u0,u1,v0,v1,4.7,5,T2_FLOOR)
 t2Rail(-7.4,46,10.4,46,5);t2Rail(hu0,hv0,hu1,hv0,5);t2Rail(hu0,hv1,hu1,hv1,5);t2Rail(hu0,hv0,hu0,hv1,5);t2Rail(hu1,hv0,hu1,hv1,5)
 for(let i=0;i<14;i++){const u=t2R(hu0,hu1),s=t2R(.1,.5);t2Bar([u,4.85,hv0],[u+t2R(-.3,.3),4.85-s,hv0+s],.07,0x3b2f28)} // torn reinforcement
 t2Curtain(hu0+.3,hv0+.15,hu1-.3,hv0+.15,4.8,1.1);t2Curtain(hu0+.15,hv0+1,hu0+.15,hv1-1,4.8,1.4);t2Curtain(-10,46.2,-8,46.2,4.8,.8);t2Curtain(2,45.85,9,45.85,4.8,1)
}
// ---- Columns.
for(const u of [-5.6,5.6])for(const v of [26,39,49,64])t2Box(u-.25,u+.25,v-.25,v+.25,0,v>46?4.7:v>30&&v<43?3.22:5,0x3d4442,true)
// ---- Four shops against the north wall (bays 5.3 wide, 7 deep), shutters half open, counters thrown over.
for(let i=0;i<=4;i++){const u=-10.6+i*5.3;t2Box(u-.1,u+.1,71,78.2,0,3.2,T2_STONE,true)}
for(let i=0;i<4;i++){
 const u=-10.6+i*5.3+2.65,drop=1.9+t2Rnd()*.7
 t2Box(u-2.55,u+2.55,70.9,71.1,3.2,3.7,0x2f3635)
 for(let h=drop;h<3.2;h+=.16)t2Box(u-2.5,u+2.5,70.98,71.02,h,h+.13,0x5b5650)
 t2Box(u-1.4,u+.6,73+t2R(0,1),74+t2R(0,.6),0,.55,T2_WOOD,true)
 t2Box(u-2.4,u+2.4,77.5,78.1,0,1.9,T2_DARK,true)
 for(let k=0;k<7;k++){const a=u+t2R(-2,2),b=t2R(72,76.8);t2Box(a,a+t2R(.15,.5),b,b+t2R(.1,.4),0,t2R(.03,.12),[0x6b6357,0x3d4c4a,0x53433a][k%3])}
}
// Faded shop signs, hung above the shutters.
for(let i=0;i<4;i++){
 const map=texture(512,96,c=>{c.fillStyle=['#2b3f41','#3d342a','#2f3a33','#352f38'][i];c.fillRect(0,0,512,96);c.fillStyle='#b4b9ab';c.font='bold 46px sans-serif';c.textAlign='center';c.fillText(['みやげ','喫茶　潮','書　店','手荷物'][i],256,64);c.fillStyle='#14100c55';for(let k=0;k<60;k++)c.fillRect((k*137+i*31)%512,(k*71)%96,2+k%40,2)})
 const [X,Z]=t2W(-10.6+i*5.3+2.65,70.85),m=new T.Mesh(new T.PlaneGeometry(3.6,.68),new T.MeshBasicMaterial({map,color:0x9aa29c,side:T.DoubleSide}))
 m.position.set(X,3.6,Z);m.rotation.y=T2_YAW;scene.add(m)
}
// ---- Gates: benches, numbers, mesh screens with ivy.
for(const [u,v] of [[-7.6,56],[-7.6,66],[7,49],[7,58.5],[7,68.5],[7,75]]){
 t2Box(u-.3,u+.3,v-1.4,v+1.4,5.3,5.45,0x3c4a52);t2Box(u-.3,u+.3,v-1.3,v-1.1,5,5.3,T2_DARK);t2Box(u-.3,u+.3,v+1.1,v+1.3,5,5.3,T2_DARK)
 t2Box(u+(u>0?.24:-.36),u+(u>0?.36:-.24),v-1.4,v+1.4,5.45,5.95,0x35424a);t2Solid(u-.36,u+.36,v-1.4,v+1.4,5,5.95)
}
for(const v of [57,66]){
 for(let u=7.2;u<=10.6;u+=.34){t2Bar([u,5,v],[Math.min(10.6,u+1.2),7.4,v],.018,0x687270);t2Bar([Math.min(10.6,u+1.2),5,v],[u,7.4,v],.018,0x687270)}
 for(const u of [7.2,10.55])t2Bar([u,5,v],[u,7.5,v],.09,0x2f3635)
 t2Bar([7.2,7.45,v],[10.55,7.45,v],.09,0x2f3635);t2Solid(7.2,10.6,v-.06,v+.06,5,7.45)
 t2Curtain(8,v+.1,10.5,v+.1,7.5,1.7);t2Mass(9.8,5,v+.7,.7,1)
}
// ---- Jet bridges.
for(const b of T2_BR){
 const drop=u=>t2BrY(b,u)-5
 for(let u=-10.4;u>b.end+.01;u-=1.5){
  const a=Math.max(b.end,u-1.5),d=[drop(a),drop(u)]
  t2Box(a,u,b.v-1.25,b.v+1.25,4.72,5,0x565d5c,false,d)
  for(const s of [-1.2,1.2]){
   t2Box(a,u,b.v+s-.04,b.v+s+.04,5,5.95,0x6a706c,false,d);t2Box(a,a+.1,b.v+s-.05,b.v+s+.05,5.95,7.4,0x3a403f,false,d)
  }
  if(a<-11&&t2Rnd()<.6)t2Box(a,u,b.v-1.3,b.v+1.3,7.4,7.52,0x4d5452,false,d)
 }
 t2Box(b.end+1.2,b.end+1.8,b.v-.3,b.v+.3,-1.9,4.72+drop(b.end+1.5),0x343b39,true)
 if(b.end>-24){t2Rail(b.end,b.v-1.2,b.end,b.v+1.2,t2BrY(b,b.end))}
 t2Curtain(b.end+.5,b.v+1.3,-12,b.v+1.3,4.8+drop(b.end)*.5,1.2)
}
// The fallen half of bridge 1: from the break down to the ground.
t2Box(-24,-16.6,50.8,53.2,4.55,4.8,0x4a5150,false,[-6.4,-.5])
for(const s of [50.8,53.2])t2Box(-24,-16.6,s-.05,s+.05,4.8,5.8,0x5b615e,false,[-6.4,-.5])
{
 const [u0,u1,v0,v1]=T2_DECK
 t2Box(u0,u1,v0,v1,4.72,5,0x565d5c);t2Rail(u0,v0,u0,v1,5);t2Rail(u0,v0,u1,v0,5);t2Rail(u0,v1,u1,v1,5)
 t2Rail(u1,v0,u1,v0+1,5);t2Rail(u1,v1-1,u1,v1,5);t2Box(u0+.5,u0+1.1,v0+1.7,v0+2.3,-1.9,4.72,0x343b39,true)
 t2Mass(u0+.8,5,v0+.8,.8,1.1);t2Curtain(u0,v0,u0,v1,4.8,2)
}
// ---- Departure board: torn, one line left, with a half-dissolved boarding pass below (not counted in the record).
{
 for(const d of [-.75,.75])t2Box(8.3+d-.05,8.3+d+.05,54.55,54.65,5,7,T2_DARK)
 t2Solid(7.5,9.1,54.5,54.7,5,7)
 const map=texture(512,320,c=>{
  c.fillStyle='#0f1718';c.beginPath();c.moveTo(0,0);c.lineTo(512,0);c.lineTo(512,230);c.lineTo(430,268);c.lineTo(390,215);c.lineTo(300,320);c.lineTo(0,320);c.fill()
  c.fillStyle='#8fa9a4';c.font='bold 34px sans-serif';c.fillText('出発　DEPARTURES',26,52);c.fillRect(20,70,470,3)
  c.fillStyle='#d9c27a';c.font='bold 54px sans-serif';c.fillText('最終便',60,150)
  c.fillStyle='#8fa9a433';for(let i=0;i<4;i++)c.fillRect(30,182+i*34,200+i*13%90,8)
 })
 const [X,Z]=t2W(8.3,54.5),m=new T.Mesh(new T.PlaneGeometry(1.7,1.06),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.3,side:T.DoubleSide}))
 m.position.set(X,6.45,Z);m.rotation.y=T2_YAW;scene.add(m)
 t2Box(8.1,8.42,54.05,54.2,5,5.006,0xa9a895);t2Box(8.4,8.52,54.07,54.17,5,5.008,0x6f8a86)
}
// Gate number boards (walls above the gates).
for(let i=0;i<6;i++){
 const s=i<3?-1:1,v=[52,62,72][i%3]
 const map=texture(256,128,c=>{c.fillStyle='#14262b';c.fillRect(0,0,256,128);c.fillStyle='#b9c4bd';c.textAlign='center';c.font='bold 58px sans-serif';c.fillText('GATE '+(i+1),128,82);c.fillStyle='#3a2a1c66';for(let k=0;k<40;k++)c.fillRect((k*97)%256,(k*53)%128,3+k%30,2)})
 const [X,Z]=t2W(s*(i<3?10.05:10.45),v),m=new T.Mesh(new T.PlaneGeometry(1.5,.75),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 m.position.set(X,i<3?8.25:7.3,Z);m.rotation.y=T2_YAW-s*Math.PI/2;scene.add(m)
}
// ---- Roof over the pier south of v 78 (world-buildings.js leaves it out): 2 m cells, with skylights and torn cells.
{
 const out=bldClean(BLD_DATA.find(b=>b.id==='way/729350763').p)
 const hole=(u,v)=>u>-5&&u<6&&v>50&&v<63||u>-2&&u<8&&v>20&&v<30
 for(let v=0;v<78;v+=2)for(let u=-34;u<36;u+=2){
  const [X,Z]=t2W(u+1,v+1)
  if(!bldInPoly(out,X,Z)||hole(u+1,v+1)||Math.abs(u+1)<11&&t2Rnd()<.07)continue
  t2Box(u,u+2,v,v+2,10.75,11,0x39413f)
 }
 for(const [u0,u1,v0,v1] of [[-5,6,50,63],[-2,8,20,30]]){
  for(let u=u0;u<=u1;u+=2.2)t2Bar([u,10.75,v0],[u+t2R(-.4,.4),t2R(9.8,10.7),v0+t2R(2,v1-v0)],.12,0x34393a)
  t2Curtain(u0,v0,u1,v0,10.75,1.8);t2Curtain(u0,v1,u1,v1,10.75,1.5);t2Curtain(u0,v0,u0,v1,10.75,2.2);t2Curtain(u1,v0,u1,v1,10.75,1.4)
  for(let i=0;i<7;i++)t2Mass(i%2?u0-.6:u1+.6,11,t2R(v0,v1),t2R(1,1.8),t2R(.8,1.5))
 }
}
// ---- Plants rooted on the floors and along the wall feet.
t2Tree(.8,56.5,0,9.4,.34)
t2Tree(3.5,24.5,0,8.2,.22)
for(let v=23;v<70;v+=1.7){
 if(v<21.5||v>32)t2Mass(-9.9,0,v,t2R(.45,.7),t2R(.6,1.5))
 t2Mass(9.9,0,v+.6,t2R(.45,.7),t2R(.6,1.5))
}
for(const [u,v,r] of [[-.4,55,1.1],[2,57.6,1.2],[1.8,54.6,.8],[4.6,23,1],[2.2,26,.9],[9.4,17,1.1],[-6,22,.8]])t2Mass(u,0,v,r,r*.9)
for(const [u,v,r] of [[-9.6,77,.9],[9.6,46.6,.8],[-9.7,70,.7],[9.7,62,.6],[4.8,61.8,.7],[-3.8,51.4,.7],[9.6,77,1]])t2Mass(u,5,v,r,r*1.2)
for(const [u,v,r] of [[10,33,.6],[-9.9,40,.5]])t2Mass(u,3.5,v,r,r)
// Ivy from the top of the long walls.
for(const s of [-1,1])for(const [a,b] of [[23,30],[36,45],[55,59],[65,69]])t2Curtain(s*10.4,a+t2R(-1,1),s*10.4,b,10.7,s<0?2.2:3.4)
for(let i=0;i<260;i++){
 const u=t2R(-9.5,9.8),v=t2R(16,70),lv=v>46.5&&v<70&&!t2In(T2_HOLE,u,v)&&t2Rnd()<.4?5:0
 if(t2UW(v)>u-.3||Math.abs(u-1.6)<1.6&&v<19||u<-7.8&&v>21.5&&v<32)continue
 if(solids.some(o=>{const [X,Z]=t2W(u,v);return o.y0<lv+.1&&o.y1>lv+.1&&X>o.x0-.2&&X<o.x1+.2&&Z>o.z0-.2&&Z<o.z1+.2}))continue
 t2Tuft(u,lv,v,t2R(.14,.34))
}
// Light falling through the two skylights.
for(const [u,v,r] of [[.5,56.5,3.6],[3,25,3]]){
 const [X,Z]=t2W(u,v),g=new T.CylinderGeometry(r*.55,r,11,20,1,true)
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0x8fc4ba,transparent:true,opacity:.04,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}))
 m.position.set(X,5.5,Z);scene.add(m)
}
// ---- Merge.
const T2_STATS={}
{
 const add=(attrs,mat,name,cast=true)=>{
  const g=new T.BufferGeometry()
  for(const [n,a,k] of attrs)g.setAttribute(n,new T.Float32BufferAttribute(a,k))
  if(!g.attributes.normal)g.computeVertexNormals()
  const m=new T.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;scene.add(m);cullBy(m);T2_STATS[name]=g.attributes.position.count/3
 }
 add([['position',t2P,3],['color',t2C,3]],new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:.04,side:T.DoubleSide}),'structure')
 add([['position',t2Grass.pos,3],['uv',t2Grass.uv,2]],grass,'grass',false)
 console.info('t2: triangles',JSON.stringify(T2_STATS))
}
