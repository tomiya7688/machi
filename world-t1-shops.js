// Terminal 1 checkpoints and shop interiors (world-t1-shops.js), loaded after world-arrival.js and before world-floor.js.
// Loading it after the foliage passes keeps their rand() draws unchanged (foliage() skips draws where a solid stands);
// world-flush.js then drops any leaf card that would pierce these pieces.
// 3F departure (y 5): queue belts, two security lanes (roller conveyor, X-ray tunnel, arch detector), inspection tables,
//   three immigration booths. 2F arrival (y 0): two immigration booths, customs benches, baggage carts, six shops.
// 3F shops and 4F Sky Town units (shells from world-t1-gates.js / world-skytown.js): interiors and frontages.
// All sizes and positions are estimates (推定). Random values come from a hash (hh), not rand().
// Counts: window.T1_SHOPS_COUNTS.
(function(){
const solids0=solids.length
const hh=(a,b=0)=>{const v=Math.sin(a*91.7+b*47.3+5.1)*43758.5453;return v-Math.floor(v)}
const Q=(rx,ry,rz)=>new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
// lit: a little self-light so the shapes read in the shaded halls [推定]. steelM: metal parts. acrylic: screens.
const lit=new T.MeshStandardMaterial({map:patina,roughness:.86,emissive:0x2c383b,emissiveMap:patina})
const bright=new T.MeshStandardMaterial({map:patina,roughness:.8,emissive:0x58696c,emissiveMap:patina})
const steelM=new T.MeshStandardMaterial({map:patina,roughness:.45,metalness:.35,emissive:0x394649,emissiveMap:patina})
const lampM=new T.MeshBasicMaterial()
const acrylic=new T.MeshStandardMaterial({color:0x8f9c98,roughness:.06,metalness:.1,transparent:true,opacity:.22,depthWrite:false,envMap:MATS.env,envMapIntensity:1.4})

// Instances this file adds are counted as they are pushed.
let instances=0,tris=0
function piece(k,x,y,z,w,h,d,c,m,rot){
 window.piece(k,x,y,z,w,h,d,c,m,rot);instances++
 const g=shapes[k===1&&Math.max(w,d)<.3?cylLow:k];tris+=(g.index?g.index.count:g.attributes.position.count)/3
}
// ---- Primitives. y is the centre of the piece.
const bx=(x,y,z,w,h,d,c,m=lit,rot=null)=>piece(0,x,y,z,w,h,d,c,m,rot)
const cy=(x,y,z,dia,h,c,m=lit,rot=null,dia2=dia)=>piece(1,x,y,z,dia,h,dia2,c,m,rot)
// Collision only, registered the same way box() does (world-core.js).
function hard(x0,x1,y0,y1,z0,z1){walls.push([x0-.29,x1+.29,z0-.29,z1+.29,y0,y1]);solids.push({x0,x1,y0,y1,z0,z1})}
// Rooted tuft standing on a surface at y, and a flat patch of dust.
function tuft(x,y,z,h){for(let i=0;i<2;i++)piece(2,x,y+h/2,z,h*1.5,h,1,0xffffff,grass,Q(0,i*1.6+x*3+z,0))}
function dust(x,y,z,r){if(y===5&&inArrivalHole(x,z,r))return;cy(x,y+.004,z,r*2,.006,0x8d8573,lit,Q(0,hh(x,z)*6,0),r*(1+hh(z,x)))}

// ---- Signs: one atlas, one merged mesh per zone. Painted faces only; every board has a backing box fixed to something.
const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=2048
const A=atlas.getContext('2d');let ax=0,ay=0,arow=0,signs=0
const zones={}
function art(w,h,draw){
 const W=Math.min(512,Math.round(w*260)),H=Math.max(16,Math.round(W*h/w))
 if(ax+W>2048){ax=0;ay+=arow+4;arow=0}
 A.save();A.translate(ax,ay);A.beginPath();A.rect(0,0,W,H);A.clip();draw(A,W,H)
 for(let i=0;i<22;i++){A.fillStyle=i%3?'#4a2d1a40':'#0a141850';A.fillRect(hh(i,ax)*W,hh(ay,i)*H,2+hh(i,3)*30,1+hh(i,4)*3)}
 A.restore()
 const uv=[(ax+1)/2048,1-(ay+H-1)/2048,(ax+W-1)/2048,1-(ay+1)/2048]
 ax+=W+4;arow=Math.max(arow,H);return uv
}
const words=(text,sub,bg,fg,line='#a88c58')=>(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.textAlign='center';c.fillStyle=fg
 if(line){c.fillStyle=line;c.fillRect(0,H*.92,W,H*.08);c.fillStyle=fg}
 if(sub){c.font='bold '+H*.5+'px sans-serif';c.fillText(text,W/2,H*.55,W*.92);c.font=H*.23+'px sans-serif';c.fillText(sub,W/2,H*.84,W*.9)}
 else{c.font='bold '+H*.64+'px sans-serif';c.fillText(text,W/2,H*.72,W*.9)}
}
// Painted quad of size w x h centred at x,y,z, facing (nx,nz).
function face(zone,uv,x,y,z,w,h,nx,nz){
 const Z=zones[zone]||(zones[zone]={p:[],u:[]}),rx=nz,rz=-nx,p=(a,b)=>[x+rx*a*w/2,y+b*h/2,z+rz*a*w/2],[u0,v0,u1,v1]=uv
 Z.p.push(...p(-1,-1),...p(1,-1),...p(1,1),...p(-1,-1),...p(1,1),...p(-1,1))
 Z.u.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);signs++
}
function plate(zone,x,y,z,w,h,nx,nz,draw){
 face(zone,art(w,h,draw),x,y,z,w,h,nx,nz)
 bx(x-nx*.02,y,z-nz*.02,nz?w+.06:.03,h+.06,nz?.03:w+.06,0x1b2326)
}
// Board on two floor posts (the posts are solid). Runs along x, painted on both sides.
function gantry(zone,x0,x1,z,base,yb,w,h,draw){
 const x=(x0+x1)/2,uv=art(w,h,draw)
 for(const px of [x0,x1]){
  cy(px,base+(yb+h/2)/2,z,.1,yb+h/2,0x3c4a4f,steelM);cy(px,base+.02,z,.34,.04,0x252c2e,steelM)
  hard(px-.05,px+.05,base,base+yb+h/2,z-.05,z+.05)
 }
 bx(x,base+yb+h/2+.03,z,x1-x0+.1,.07,.07,0x3c4a4f,steelM)
 bx(x,base+yb,z,w+.06,h+.06,.05,0x1b2326)
 for(const s of [-1,1])face(zone,uv,x,base+yb,z+s*.03,w,h,0,s)
}

// ---- Queue belt barrier: posts with round feet, a strap between neighbours. Solid along the run.
function post(x,y,z){cy(x,y+.02,z,.34,.04,0x222a2c,steelM);cy(x,y+.5,z,.065,.94,0xaab3b4,steelM);cy(x,y+.99,z,.11,.08,0x2a3234,steelM)}
function barrier(y,pts,gone=-1){
 pts.forEach(([x,z],i)=>{
  post(x,y,z)
  if(!i)return
  const [a,b]=pts[i-1],dx=x-a,dz=z-b,l=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz)
  if(i===gone){ // strap torn off its hook, lying slack on the floor
   bx(a+dx*.35,y+.012,b+dz*.35,.09,.012,l*.7,0x35577c,lit,Q(0,yaw+.12,0));return}
  bx((x+a)/2,y+.93,(z+b)/2,.025,.085,l,0x3d648c,bright,Q(0,yaw,0))
  hard(Math.min(x,a)-.02,Math.max(x,a)+.02,y,y+1.02,Math.min(z,b)-.02,Math.max(z,b)+.02)
 })
}
function tray(x,y,z,yaw=0,c=0x6f8794,rz=0){
 const q=Q(0,yaw,rz),B=(u,yy,v,w,h,d)=>{const o=new V(u,yy,v).applyQuaternion(q);bx(x+o.x,y+o.y,z+o.z,w,h,d,c,bright,q)}
 B(0,.012,0,.42,.022,.56);for(const s of [-1,1]){B(s*.21,.06,0,.025,.1,.58);B(0,.06,s*.28,.44,.1,.025)}
}
// Roller conveyor along z from za to zb, top of the rollers at y+.8.
function rollers(x,y,za,zb){
 for(const s of [-1,1]){bx(x+s*.43,y+.79,(za+zb)/2,.06,.12,zb-za,0xb8c0c0,steelM);bx(x+s*.43,y+.3,(za+zb)/2,.05,.05,zb-za,0x4a565a,steelM)}
 for(let z=za+.09;z<zb;z+=.17)cy(x,y+.765,z,.085,.8,0xd4dada,steelM,Q(0,0,pi/2))
 for(let z=za+.15;z<=zb;z+=(zb-za-.3)/Math.max(1,Math.round((zb-za)/1.3)))for(const s of [-1,1])bx(x+s*.43,y+.38,z,.06,.76,.06,0x4a565a,steelM)
 hard(x-.46,x+.46,y,y+.86,za,zb)
}
// X-ray unit around the belt from za to zb: cabinet under the belt, tunnel walls and roof, lead curtain strips at both mouths.
function xray(x,y,za,zb,k){
 const zc=(za+zb)/2,L=zb-za,shell=0xc3c6b6
 bx(x,y+.39,zc,1.24,.72,L,0x8f968c,bright)
 bx(x,y+.775,zc,.8,.05,L+.5,0x14191b) // belt through the tunnel
 for(const s of [-1,1]){
  bx(x+s*.51,y+1.12,zc,.22,.74,L,shell,bright)
  bx(x+s*.626,y+.7,zc,.012,.1,L,0xb99a3c,bright) // warning stripe
 }
 bx(x,y+1.69,zc,1.24,.42,L,shell,bright);bx(x,y+1.95,zc,1.02,.1,L-.4,0x6f7d7d,bright)
 bx(x,y+1.2,zc,.8,.56,L-.3,0x0b0f10,lampM) // dark inside, seen through the mouths
 for(const [z,s] of [[za,-1],[zb,1]]){
  bx(x,y+1.52,z+s*.02,.84,.08,.05,0x2b3133,steelM)
  for(let i=0;i<8;i++){if(hh(i,k+s)<.14)continue
   const h=.5+hh(k,i+s)*.18
   bx(x-.35+i*.1,y+1.5-h/2,z+s*(.035+(i%2)*.012),.085,h,.012,i%2?0x46504c:0x5a645e,bright,Q(-s*hh(i,k)*.12,0,0))}
  bx(x+s*.4,y+1.7,z+s*.008,.16,.1,.014,0xb8563f,lampM)
 }
 hard(x-.63,x+.63,y,y+2,za,zb)
}
// Operator stand with two screens beside an X-ray unit.
function screens(x,y,z){
 cy(x,y+.02,z,.4,.04,0x222a2c,steelM);cy(x,y+.7,z,.07,1.36,0x4a565a,steelM)
 for(const [d,dy,t] of [[-.19,0,0],[.19,.03,.09]]){bx(x,y+1.42+dy,z+d,.05,.28,.36,0x1a2224,lit,Q(t,0,0));bx(x+.028,y+1.42+dy,z+d,.004,.23,.31,d<0?0x2f6a6a:0x1c3032,lampM,Q(t,0,0))}
 hard(x-.05,x+.05,y,y+1.6,z-.38,z+.38)
}
// Walk-through metal detector: two broad side panels and a head unit; walked along z.
function arch(x,y,z){
 for(const s of [-1,1]){
  bx(x+s*.66,y+1.07,z,.15,2.14,.52,0xb7bdb4,bright)
  for(const f of [-1,1])bx(x+s*.66,y+1.07,z+f*.265,.04,1.9,.012,s>0?0x6fae86:0xa9574a,lampM)
  bx(x+s*.66,y+.03,z,.22,.06,.66,0x2a3234,steelM);hard(x+s*.66-.075,x+s*.66+.075,y,y+2.14,z-.26,z+.26)
 }
 bx(x,y+2.28,z,1.47,.28,.52,0x8d9994,bright);for(const f of [-1,1])bx(x,y+2.28,z+f*.265,.5,.12,.012,0x1c2a2c,lampM)
 bx(x,y+.012,z,1.15,.015,.8,0x2b3133)
}
// Stainless inspection table: thin top, four legs, lower shelf.
function table(x,y,z,w,d,h=.88){
 bx(x,y+h-.025,z,w,.05,d,0xc4cbca,steelM)
 for(const s of [-1,1])for(const t of [-1,1])bx(x+s*(w/2-.07),y+(h-.05)/2,z+t*(d/2-.07),.06,h-.05,.06,0x66767a,steelM)
 bx(x,y+.28,z,w-.12,.03,d-.12,0x7f8d90,steelM)
 hard(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2)
}
// Suitcase standing on y (or lying when flat): body, two bands, handle.
function suitcase(x,y,z,c,yaw=0,flat=false){
 const q=Q(flat?pi/2:0,yaw,0),o=new V(0,flat?.12:.33,0).add(new V(x,y,z))
 const B=(u,v,w,su,sv,sw,col)=>{const p=new V(u,v,w).applyQuaternion(q).add(o);bx(p.x,p.y,p.z,su,sv,sw,col,bright,q)}
 B(0,0,0,.46,.6,.22,c);for(const s of [-1,1])B(s*.14,0,0,.035,.62,.235,0x2a3032)
 B(0,.36,0,.18,.03,.04,0x1d2325);for(const s of [-1,1])B(s*.085,.32,0,.025,.08,.035,0x1d2325)
}
// Baggage cart pointing along yaw: wire deck, basket, push handle and three wheels. tipped: lying on its side.
function cart(x,y,z,yaw,load=0,tipped=false){
 const q=Q(0,yaw,tipped?pi/2-.05:0),o=new V(x,y+(tipped?.34:0),z)
 const P=(u,v,w)=>new V(u,v,w).applyQuaternion(q).add(o)
 const B=(u,v,w,su,sv,sw,c)=>{const p=P(u,v,w);bx(p.x,p.y,p.z,su,sv,sw,c,steelM,q)}
 const R=(a,b,c=0xc1c9c8)=>{const p=P(...a),r=P(...b),d=r.clone().sub(p),l=d.length(),m=p.add(r).multiplyScalar(.5)
  piece(1,m.x,m.y,m.z,.032,l,.032,c,steelM,new T.Quaternion().setFromUnitVectors(up,d.normalize()))}
 for(const s of [-.29,.29]){R([s,.22,-.5],[s,.22,.45]);R([s,.22,-.46],[s,1.02,-.6]);R([s,.62,-.53],[s,.62,-.18]);R([s,.22,-.18],[s,.62,-.18])}
 for(let w=-.42;w<.5;w+=.17)R([-.29,.22,w],[.29,.22,w])
 for(let w=-.5;w<-.15;w+=.11)R([-.29,.62,w],[.29,.62,w])
 R([-.34,1.02,-.6],[.34,1.02,-.6],0x3d6a63)
 for(const [u,w] of [[-.29,-.45],[.29,-.45],[0,.42]]){const p=P(u,.08,w);piece(1,p.x,p.y,p.z,.16,.07,.16,0x151a1b,lit,q.clone().multiply(Q(0,0,pi/2)));B(u,.18,w,.04,.1,.04,0x4a565a)}
 for(let i=0;i<load;i++){const p=P(0,.23+i*.24,.08);suitcase(p.x,p.y,p.z,[0x8d4a36,0x35606a,0x8a7a45][i%3],yaw+i*.3-.2,true)}
 const c=Math.abs(cos(yaw)),s=Math.abs(sin(yaw)),w=tipped?1.1:.7,l=1.1
 hard(x-(w*c+l*s)/2+(tipped?-.25*c:0),x+(w*c+l*s)/2,y,y+(tipped?.68:1),z-(w*s+l*c)/2,z+(w*s+l*c)/2)
}
// Officer's stool: seat on a column.
function stool(x,y,z,solid=false){cy(x,y+.02,z,.34,.04,0x222a2c,steelM);cy(x,y+.3,z,.06,.56,0x8b9698,steelM);cy(x,y+.6,z,.34,.08,0x6b3f36);if(solid)hard(x-.17,x+.17,y,y+.64,z-.17,z+.17)}
// Passport control booth, walked past along z. f: the z direction the arriving passenger looks from (-1 or +1).
// Low panelled walls, glazing to 2.2 m, a flat roof with the lane number, a counter shelf with a slot in the front glass.
function booth(zone,x,y,z,f,n){
 const W=1.4,D=1.5
 for(const s of [-1,1]){
  bx(x+s*(W/2-.04),y+.55,z,.08,1.1,D,0x7d8f8c,bright);bx(x+s*(W/2-.04),y+1.65,z,.025,1.1,D-.1,0xa9d0d0,acrylic)
  for(const t of [-1,1])bx(x+s*(W/2-.04),y+1.15,z+t*(D/2-.04),.08,2.3,.08,0xb8c0c0,steelM)
  bx(x+s*(W/2-.04),y+1.12,z,.11,.05,D,0xc8ccc0,steelM)
 }
 const fz=z+f*(D/2-.04)
 bx(x,y+.55,fz,W-.1,1.1,.08,0x6d8683,bright);bx(x,y+.16,fz+f*.045,W-.1,.32,.012,0x2c3a3c)
 bx(x,y+1.72,fz,W-.16,.92,.025,0xa9d0d0,acrylic);bx(x,y+1.26,fz,W-.1,.05,.07,0xb8c0c0,steelM);bx(x,y+2.19,fz,W-.1,.06,.08,0xb8c0c0,steelM)
 bx(x,y+1.11,fz+f*.12,W+.02,.06,.36,0xd3d0bd,bright) // passenger shelf
 bx(x+.28,y+1.17,fz+f*.12,.24,.06,.18,0x1a2428);bx(x+.28,y+1.205,fz+f*.12,.18,.008,.12,0x5fae9a,lampM) // passport reader
 bx(x,y+2.36,z,W+.12,.14,D+.16,0x55676a,bright);bx(x,y+2.27,z,.7,.04,.3,0xdcd6b4,lampM)
 bx(x,y+.9,fz-f*.3,W-.16,.05,.45,0x8a7a62) // officer's desk
 bx(x-.25,y+1.13,fz-f*.3,.4,.3,.04,0x1a2224,lit,Q(0,.2,0));bx(x-.25,y+.945,fz-f*.3,.14,.04,.14,0x2a3234)
 stool(x,y,z-f*.2)
 bx(x,y+2.62,fz,.5,.38,.08,0x1b2326)
 for(const s of [-1,1])face(zone,art(.44,.32,words(String(n),'','#a88c58','#141d1e',null)),x,y+2.62,fz+s*.045,.44,.32,0,s)
 hard(x-W/2,x+W/2,y,y+2.43,z-D/2,z+D/2)
}

// ====================== 3F departure security (x -70.8..-62, z 33..57) and immigration (z 58.6..60.1) ======================
{
const y=5
gantry('dep',-70.5,-63.8,34.4,y,2.75,3.0,.5,words('保安検査場','SECURITY CHECK','#1c2a2b','#eceee2'))
// Queue lanes: three belt runs along z; walk between them.
barrier(y,[[-69.4,35.4],[-69.4,37.2],[-69.4,39]],2)
barrier(y,[[-67.3,35.4],[-67.3,37.2],[-67.3,39]])
barrier(y,[[-64.7,35.4],[-64.7,37.2],[-64.7,39]],1)
post(-63.2,y,35.6);bx(-62.9,y+.04,37.3,.06,.06,.94,0xaab3b4,steelM,Q(0,.7,0));cy(-62.6,y+.02,36.95,.34,.04,0x222a2c,steelM)
// Two lanes: [conveyor x, arch x, screen x].
for(const [k,cx,ax2,sx] of [[0,-69.95,-68.3,-69.02],[1,-66.05,-64.4,-65.12]]){
 rollers(cx,y,40.6,44.4);xray(cx,y,44.4,46.9,k);rollers(cx,y,46.9,50.6)
 // end stop of the outfeed
 bx(cx,y+.88,50.62,.92,.1,.05,0xb99a3c,bright)
 screens(sx,y,47.7)
 arch(ax2,y,45.6)
 // trays: a stack on a low cart at the lane head, some left on the rollers
 bx(cx,y+.32,40.15,.5,.04,.62,0x4a565a,steelM);for(const s of [-1,1])for(const t of [-1,1])bx(cx+s*.22,y+.15,40.15+t*.28,.04,.3,.04,0x4a565a,steelM)
 hard(cx-.25,cx+.25,y,y+.75,39.84,40.46)
 for(let i=0;i<5-k;i++)tray(cx+(hh(i,k)-.5)*.03,y+.34+i*.06,40.15,(hh(k,i)-.5)*.14)
 tray(cx,y+.81,41.7+k*.5,.1);tray(cx,y+.81,43.1,-.16+k*.3);tray(cx,y+.81,48.4+k,.22,0x8d9a9c);tray(cx,y+.81,49.9,-.3*k)
 suitcase(cx,y+.83,43.1,[0x8d4a36,0x35606a][k],1.5,true);suitcase(cx,y+.83,49.2-k*1.5,[0x8a7a45,0x5a4a6a][k],.2,true)
 // posts with lane lamps and number
 cy(ax2+.86,y+1.2,44.4,.07,2.4,0x3c4a4f,steelM);hard(ax2+.82,ax2+.9,y,y+2.4,44.36,44.44)
 plate('dep',ax2+.86,y+2.56,44.36,.42,.42,0,-1,words(k?'B':'A','','#1c2a2b','#eceee2'))
 dust(cx,y+1.999,45.4,.4);dust(cx+.9,y,42.2,.5);tuft(cx-.5,y,46.7,.3);tuft(cx+.45,y,41,.22)
}
// Divider between the lanes: glazed low screen.
for(let z=41;z<49.9;z+=1.5){bx(-67.55,y+.72,z+.7,.02,1.0,1.36,0xa9d0d0,acrylic);bx(-67.55,y+.65,z,.06,1.3,.06,0xb8c0c0,steelM);bx(-67.55,y+1.25,z+.7,.05,.05,1.4,0xb8c0c0,steelM)}
bx(-67.55,y+.65,50,.06,1.3,.06,0xb8c0c0,steelM);hard(-67.59,-67.51,y,y+1.28,41,50)
// Inspection tables past the arches, with open bags and tools.
for(const [x,z] of [[-68.35,50.6],[-64.1,50]]){
 table(x,y,z,.9,1.7)
 suitcase(x,y+.88,z-.45,0x35606a,.4,true);tray(x,y+.89,z+.35,.2)
 bx(x+.2,y+.9,z+.75,.06,.035,.34,0x23292b);cy(x+.2,y+.91,z+.55,.12,.03,0x23292b) // hand detector
 bx(x-.1,y+.93,z+.3,.1,.07,.18,0x8a7a62,lit,Q(0,.8,0));dust(x,y+.88,z,.3)
}
tray(-68.6,y,42.9,.7,0x6f8794,0);tray(-65,y+.0,52.3,2.1);tray(-63.6,y+.2,43.2,.4,0x6f8794,1.35)
bx(-68.5,y+.02,52.2,.3,.025,.42,0x8a5a4a,lit,Q(0,1.1,0));bx(-64.9,y+.05,51.7,.34,.09,.24,0x4a5a6a,bright,Q(0,.3,0))
// Departure immigration: three booths and a lane board on posts in front of them.
gantry('dep',-70.75,-63.85,56.6,y,2.95,3.0,.48,words('出国審査','DEPARTURE IMMIGRATION','#1c2a2b','#eceee2'))
;[-69.85,-67.15,-64.45].forEach((x,i)=>booth('dep',x,y,59.2,-1,i+1))
barrier(y,[[-68.5,54],[-68.5,56],[-68.5,58]],2);barrier(y,[[-65.8,54],[-65.8,56],[-65.8,58]])
for(const [x,z] of [[-70.6,58.2],[-66.4,60.2],[-63.6,59.9],[-70.6,50.9]])tuft(x,y,z,.34)
}

// ====================== 2F arrival: immigration (foyer x -71..-65, z -8.6..-3) and customs (x -63..-57, z 50..61) ======================
{
const y=0
;[-69.55,-66.85].forEach((x,i)=>booth('arr',x,y,-6.4,1,i+1))
gantry('arr',-70.65,-65.55,-4.1,y,3.0,2.7,.46,words('入国審査','IMMIGRATION','#1c2a2b','#eceee2'))
barrier(y,[[-68.2,-5.3],[-68.2,-3.6]])
plate('arr',-65.11,2.3,-6.9,1.4,.34,-1,0,words('検疫','QUARANTINE','#24393f','#e4e8dc'))
tuft(-70.7,y,-4.8,.3);tuft(-66,y,-8.2,.26)
// Customs: two long benches across the flow (passengers walk west to east between them).
{const uv=art(2.6,.46,words('税関','CUSTOMS','#1c2a2b','#eceee2')),x=-60
 for(const z of [51.3,60.2]){cy(x,1.45,z,.1,2.9,0x3c4a4f,steelM);cy(x,.02,z,.34,.04,0x252c2e,steelM);hard(x-.05,x+.05,0,2.9,z-.05,z+.05)}
 bx(x,2.93,55.75,.07,.07,9,0x3c4a4f,steelM);bx(x,2.62,55.75,.05,.52,2.66,0x1b2326)
 for(const z of [54.6,56.9])bx(x,2.89,z,.04,.06,.04,0x3c4a4f,steelM)
 for(const s of [-1,1])face('arr',uv,x+s*.03,2.62,55.75,2.6,.46,s,0)}
for(const [k,z] of [[0,53.6],[1,57.3]]){
 // bench: thick stainless top on panel sides, a roller lip on the passenger side
 bx(-61.6,.8,z,2.6,.08,.85,0xc4cbca,steelM);bx(-61.6,.39,z,2.4,.74,.6,0x6d8683,bright)
 for(const s of [-1,1]){bx(-61.6,.87,z+s*.41,2.6,.06,.04,0x8d999b,steelM);bx(-61.6,.62,z+s*.31,2.4,.06,.012,0xb99a3c,bright)}
 hard(-62.9,-60.3,0,.9,z-.43,z+.43)
 suitcase(-62.3,.84,z,k?0x8d4a36:0x35606a,pi/2+.2,true);suitcase(-61.1,.84,z-.05,0x8a7a45,pi/2-.4,true)
 bx(-60.55,1.0,z,.06,.3,.4,0x1a2224);bx(-60.583,1.0,z,.004,.24,.33,0x2f6a6a,lampM);bx(-60.55,.86,z,.12,.03,.18,0x2a3234)
 // lane lamp post at the end of each bench: red (declare) or green
 cy(-60.15,1.05,z,.07,2.1,0x3c4a4f,steelM);cy(-60.15,2.18,z,.18,.18,k?0x72b887:0xc4614a,lampM);hard(-60.19,-60.11,0,2.2,z-.04,z+.04)
 plate('arr',-60.19,1.75,z,.62,.24,-1,0,words(k?'免税':'課税',k?'NOTHING TO DECLARE':'GOODS TO DECLARE',k?'#24503c':'#6a2f26','#eceee2',null))
 dust(-61.9,.84,z+.1,.24);tuft(-62.9,y,z+.5,.3)
}
}
// Baggage carts: a row left at the wall, two loaded ones and one tipped over.
{
for(let i=0;i<3;i++)cart(-56.2-i*.8,0,61.6,pi,0)
cart(-63.6,0,55.4,2.2,2);cart(-58.2,0,54.6,-1.9,3);cart(-58.6,0,59.2,.6,0,true)
suitcase(-57.6,0,58.3,0x5a4a6a,.8,true);suitcase(-59.3,0,52.3,0x8d4a36,-.3)
hard(-59.53,-59.07,0,.65,52.15,52.45);tuft(-56.4,0,60.9,.3);tuft(-63.9,0,56.2,.28)
}

// ====================== Shop furnishings ======================
const WARES=[0x74493e,0x48615c,0x857250,0x626a52,0x91897a,0x574a5e,0x485468,0x6c5440]
const ware=k=>WARES[Math.floor(hh(k,8.3)*WARES.length)]
// Local frame of a shop: (fx,cz) the front centre, dir +1/-1 the x direction going into the shop, u along the front, v depth.
function frame(fx,y,cz,dir){
 const X=v=>fx+dir*v,Z=u=>cz+dir*u
 return {y,dir,X,Z,
  B:(u,v,yy,su,sy,sv,c,m=lit,rot=null)=>bx(X(v),y+yy,Z(u),sv,sy,su,c,m,rot),
  C:(u,v,yy,dia,h,c,m=lit,rot=null)=>cy(X(v),y+yy,Z(u),dia,h,c,m,rot),
  S:(u,v,y0,y1,su,sv)=>hard(X(v)-sv/2,X(v)+sv/2,y+y0,y+y1,Z(u)-su/2,Z(u)+su/2)}
}
// Goods standing on a surface at height yy: kind 0 boxes, 1 bottles, 2 books, 3 cans and bowls.
function goods(L,u0,u1,v,yy,kind,k){
 const step=[.3,.14,.075,.2][kind]
 let n=0
 for(let u=u0+step/2;u<u1-step/2+.001;u+=step,n++){
  if(hh(k+n,yy)<.24)continue
  const c=ware(k*13+n),h=hh(n,k+yy)
  if(kind===0){const H=.1+h*.22;L.B(u,v,yy+H/2,step*.82,H,.2,c,bright);L.B(u,v-.104,yy+H*.55,step*.6,H*.22,.006,0xe0dac2,bright)}
  else if(kind===1){const H=.2+h*.08;L.C(u,v,yy+H/2,.09,H,[0x3e6a4c,0x7a5230,0x9ab4b4][n%3],bright);L.C(u,v,yy+H+.04,.035,.08,0xc9c3ae,bright)}
  else if(kind===2){const H=.2+h*.1;L.B(u,v,yy+H/2,step*.8,H,.17,c,bright)}
  else if(n%2){L.C(u,v,yy+.035,.17,.07,0xd6d0ba,bright);L.C(u,v,yy+.072,.13,.01,0x3a3026)}
  else{L.C(u,v,yy+.08,.11,.16,c,bright);L.C(u,v,yy+.165,.115,.012,0xb8c0c0,steelM)}
 }
}
// Shelving unit, frontage across u (turned=false) or running into the shop along v (turned=true, facing side s).
function shelf(L,u,v,len,h,kind,k,turned=false,s=-1){
 const wood=0x6a4e38,d=.36
 if(!turned){
  for(const e of [-1,1])L.B(u+e*len/2,v,h/2,.05,h,d,wood)
  L.B(u,v+d/2-.01,h/2,len,h,.02,0x8a7a5e)
  for(let yy=.12,i=0;yy<h-.15;yy+=.42,i++){L.B(u,v,yy,len,.035,d,wood,bright);goods(L,u-len/2+.04,u+len/2-.04,v-.04,yy+.02,kind,k+i*7)}
  L.S(u,v,0,h,len+.05,d)
 }else{
  for(const e of [-1,1])L.B(u,v+e*len/2,h/2,d,h,.05,wood)
  L.B(u-s*(d/2-.01),v,h/2,.02,h,len,0x8a7a5e)
  const step=[.3,.14,.09,.2][kind]
  for(let yy=.12,i=0;yy<h-.15;yy+=.42,i++){L.B(u,v,yy,d,.035,len,wood,bright)
   for(let w=v-len/2+step/2+.03,n=0;w<v+len/2-step/2;w+=step,n++){
    if(hh(k+n,i)<.24)continue
    const H=(kind===2?.2:.1)+hh(n,k+i)*(kind===2?.1:.18),c=ware(k*11+n+i*5)
    if(kind===1||kind===3){L.C(u+s*.04,w,yy+.02+H/2,.1,H,c,bright);L.C(u+s*.04,w,yy+.04+H,.05,.04,0xc9c3ae,bright)}
    else L.B(u+s*.04,w,yy+.02+H/2,.2,H,step*.82,c,bright)
   }
  }
  L.S(u,v,0,h,d,len+.05)
 }
}
// Cash register on a surface at yy, its screen toward the customer (-v).
function register(L,u,v,yy){
 L.B(u,v,yy+.05,.38,.1,.34,0x2a3234);L.B(u,v-.04,yy+.12,.34,.04,.2,0x8a948f,bright,null)
 for(let i=0;i<9;i++)L.B(u-.08+(i%3)*.08,v-.1+Math.floor(i/3)*.055,yy+.147,.05,.012,.038,0xd6d0ba,bright)
 L.C(u+.08,v+.12,yy+.19,.035,.18,0x66767a,steelM);L.B(u+.08,v+.12,yy+.33,.24,.14,.05,0x1a2224);L.B(u+.08,v+.092,yy+.33,.2,.1,.004,0x5fae9a,lampM)
}
// Counter with a body, pale top, plinth and panel battens. Solid.
function counter(L,u,v,len,c=0x72553c){
 L.B(u,v,.5,len,.96,.52,c,bright);L.B(u,v,1.02,len+.1,.06,.64,0xc9c0a4,bright);L.B(u,v-.27,.08,len,.16,.02,0x2c2620)
 for(let w=-len/2+.1;w<len/2;w+=.36)L.B(u+w,v-.268,.56,.04,.76,.018,0x46342a)
 L.S(u,v,0,1.06,len,.58)
}
// Glass display case with two tiers of small goods.
function showcase(L,u,v,len,kind,k){
 L.B(u,v,.3,len,.6,.56,0x5c4532,bright)
 for(const yy of [.62,.86]){L.B(u,v,yy,len-.06,.02,.5,0xd6d0ba,bright)
  for(let w=-len/2+.16,n=0;w<len/2-.1;w+=.2,n++){if(hh(k+n,yy)<.2)continue
   if(kind===0){L.B(u+w,v,yy+.035,.16,.05,.3,n%2?0x3a2a22:0x8a3b2c,bright);L.B(u+w,v,yy+.065,.11,.012,.2,ware(n+k),bright)} // lunch boxes
   else{L.B(u+w,v,yy+.03,.13,.04,.13,0x2b2421);L.C(u+w,v,yy+.065,.08,.025,n%3?0xc4b27a:0xb8c0c0,steelM)}}} // watches
 L.B(u,v-.27,.88,len,.54,.012,0xa9d0d0,acrylic);L.B(u,v,1.16,len,.012,.56,0xa9d0d0,acrylic)
 for(const e of [-1,1]){L.B(u+e*len/2,v-.27,.88,.03,.56,.03,0xb8c0c0,steelM);L.B(u+e*len/2,v+.27,.88,.03,.56,.03,0xb8c0c0,steelM);L.B(u+e*len/2,v,1.16,.03,.03,.56,0xb8c0c0,steelM)}
 L.B(u,v-.27,1.16,len,.03,.03,0xb8c0c0,steelM)
 L.S(u,v,0,1.17,len,.56)
}
// Chair: four legs, seat, two back stiles and a rail. (dx,dz) points from the chair to its table. fallen: on its back.
function chair(x,y,z,dx,dz,fallen=false){
 const q=Q(0,Math.atan2(dx,dz),0);if(fallen)q.multiply(Q(-pi/2,0,0))
 const o=new V(x,y+(fallen?.2:0),z)
 const B=(u,v,w,su,sv,sw)=>{const p=new V(u,v,w).applyQuaternion(q).add(o);bx(p.x,p.y,p.z,su,sv,sw,0x8a5f3e,bright,q)}
 for(const s of [-1,1]){B(s*.15,.22,.15,.035,.44,.035);B(s*.15,.43,-.15,.035,.86,.035)}
 B(0,.45,0,.36,.045,.36);B(0,.8,-.15,.34,.1,.025);B(0,.65,-.15,.34,.05,.025)
}
// Round table with cups; returns nothing, solid.
function roundTable(x,y,z,d=.7){
 cy(x,y+.02,z,d*.6,.04,0x2b2421,steelM);cy(x,y+.37,z,.07,.7,0x2b2421,steelM);cy(x,y+.74,z,d,.045,0x9a6b44,bright)
 cy(x-d*.18,y+.8,z+d*.1,.08,.08,0xd6d0ba,bright);cy(x+d*.16,y+.775,z-d*.12,.18,.02,0xd6d0ba,bright)
 hard(x-d/2,x+d/2,y,y+.77,z-d/2,z+d/2)
}
// Paper lantern hung by a cord from height top (structure above).
function lantern(x,y,z,top,d=.32,c=0xe9b978){
 const h=d*1.3
 c={0xe9b978:0x9f825e,0xd98a62:0x84594a,0xe9d3a0:0xa0937a,0xe9e0c0:0xa29e8c}[c]??c // old paper, faded
 cy(x,(y+h/2+top)/2,z,.018,Math.max(.01,top-y-h/2),0x1b2022)
 cy(x,y,z,d,h*.62,c,lampM);for(const s of [-1,1]){cy(x,y+s*h*.37,z,d*.82,h*.14,c,lampM);cy(x,y+s*h*.48,z,d*.6,h*.09,0x241c18)}
 for(const t of [-.18,0,.18])cy(x,y+t*h,z,d*1.015,.01,0x8a6a48)
}
// Noren: split cloth on a rod across the entrance, with one mark per panel.
function noren(zone,L,u,v,yy,w,text,col){
 L.B(u,v,yy,w+.12,.035,.035,0x46342a)
 const n=Math.max(3,[...text].length),pw=w/n
 for(let i=0;i<n;i++){
  const c=u-w/2+pw*(i+.5),ch=[...text][i]||'',h=.44-(hh(i,v+yy)<.2?.14:0)
  const uv=art(pw-.04,h,(g,W,H)=>{g.fillStyle=col;g.fillRect(0,0,W,H);g.fillStyle='#e6dcc0';g.textAlign='center';g.font='bold '+Math.min(W*.8,H*.62)+'px sans-serif';g.fillText(ch,W/2,H*.66)})
  for(const s of [-1,1])face(zone,uv,L.X(v+s*.006),L.y+yy-h/2-.01,L.Z(c),pw-.04,h,s,0)
 }
}
// Tiled eave: sloping slab on brackets from the wall line (v 0), ribs of round tiles, a ridge and an edge beam.
function eave(L,u0,u1,yy,out,k){
 const a=.3,q=Q(0,0,L.dir*a),uc=(u0+u1)/2,len=u1-u0,l=out/cos(a),ym=yy-sin(a)*l/2
 L.B(uc,-out/2,ym,len,.05,l,0x39494c,bright,q)
 for(let u=u0+.1;u<u1;u+=.2){
  if(hh(u,k)<.07)continue
  L.C(u,-out/2,ym+.045,.085,l,0x5f7478,bright,Q(0,0,L.dir*a+pi/2))
  L.C(u,-out,yy-sin(a)*l+.04,.11,.05,0x87999a,bright,Q(0,0,L.dir*a+pi/2))
 }
 L.C(uc,-.04,yy+.06,.13,len,0x4a5c60,bright,Q(pi/2,0,0))
 for(let u=u0+.15;u<u1;u+=(len-.3)/3)L.B(u,-out*.4,ym-.12,.07,.07,out*.8,0x46342a,lit,q)
}
function menu(zone,x,y,z,nx,text){
 plate(zone,x,y,z,.16,.6,nx,0,(g,W,H)=>{g.fillStyle='#d6c9a4';g.fillRect(0,0,W,H);g.fillStyle='#2b201a';g.textAlign='center'
  const s=[...text];g.font='bold '+Math.min(W*.8,H*.9/s.length)+'px serif';s.forEach((ch,i)=>g.fillText(ch,W/2,H*.9/s.length*(i+.9)))})
}
// ---- 3F shops (shells: world-t1-gates.js shop3F, x -45.5..-41.5, y 5). Counter and back shelves come from there.
;[['book','本と雑誌','#2f4a5a'],['cafe','喫茶','#5a3a2a'],['bento','駅弁空弁','#7c3b32'],['gift','みやげ','#3d5670'],['izakaya','手羽先','#8a3428'],['watch','時計眼鏡','#35304a']]
.forEach(([type,word,col],i)=>{
 const L=frame(-45.45,5,8+i*6,1),y=5
 register(L,1.9,.75,1.14)
 if(type!=='cafe')noren('shop',L,-1.35,.1,2.68,2.6,word,col) // the cafe shell already hangs one
 for(const u of [-2.75,2.75])lantern(L.X(-.55),y+2.35,L.Z(u),y+2.93,.3,i%2?0xe9b978:0xd98a62)
 // ceiling joist inside, carrying two lamps
 L.B(0,2,3.14,5.6,.1,.12,0x46342a)
 for(const u of [-1.4,1.4]){L.C(u,2,2.93,.02,.32,0x1b2022);L.C(u,2,2.74,.42,.09,0x3c4a4f,steelM);L.C(u,2,2.69,.3,.03,0xf0d8a0,lampM)}
 if(type==='book'){
  shelf(L,-2.55,2.05,2.3,1.75,2,11,true,1);shelf(L,2.55,2.3,1.4,1.75,2,23,true,-1)
  table(L.X(2),y,L.Z(-.3),.8,1.5,.72);for(let k=0;k<5;k++)for(let j=0;j<3-(k%2);j++)L.B(-.85+k*.28,2+(k%2)*.18-.1,.74+j*.05,.22,.045,.3,ware(k*3+j),bright,Q(0,hh(k,j)*.6-.3,0))
  for(let k=0;k<9;k++)L.B(-2+hh(k,1)*2.4,1.1+hh(1,k)*1.6,.03,.2,.04,.28,ware(k),bright,Q(0,k*1.9,0))
 }else if(type==='cafe'){
  for(const [u,v] of [[-1.5,1.9],[.7,2.2]]){roundTable(L.X(v),y,L.Z(u));chair(L.X(v),y,L.Z(u-.62),0,1);chair(L.X(v),y,L.Z(u+.62),0,-1,u>0)}
  L.B(1.0,.75,1.27,.44,.42,.36,0x9aa4a0,steelM);for(const d of [-.1,.1])L.C(1.0+d,.55,1.13,.08,.09,0xd6d0ba,bright);L.C(1.0,.75,1.55,.14,.16,0x3a3026)
  goods(L,.4,.75,.72,1.05,3,31);goods(L,1.3,1.65,.72,1.05,3,37)
 }else if(type==='bento'){
  showcase(L,-1.2,2.2,1.9,0,41);showcase(L,1.05,2.2,1.7,0,47)
  goods(L,.4,1.6,.75,1.05,0,43)
  shelf(L,-2.55,1.9,1.4,1.3,0,49,true,1)
 }else if(type==='gift'){
  shelf(L,-1.5,2.2,1.6,1.25,0,51);shelf(L,.65,2.2,1.6,1.25,3,53)
  shelf(L,2.55,2.2,1.4,1.75,0,57,true,-1);shelf(L,-2.55,2.2,1.4,1.75,1,59,true,1)
  goods(L,.35,1.6,.72,1.05,0,61)
  for(let k=0;k<6;k++)L.B(-.6+hh(k,3)*1.4,1.1+hh(3,k)*.7,.05,.18,.1,.2,ware(k+4),bright,Q(0,k,0))
 }else if(type==='izakaya'){
  counter(L,-.5,2.1,3.4,0x5a3a28)
  for(const u of [-1.8,-.9])stool(L.X(1.45),y,L.Z(u),true) // two stools only: the lane at the front stays open
  goods(L,-2.1,1.1,2.15,1.05,1,63)
  for(const u of [-1.4,.4]){L.C(u,2.0,1.14,.3,.18,0x23292b,steelM);L.C(u,2.0,1.24,.32,.02,0x66767a,steelM)}
  for(const [u,t] of [[-2.1,'手羽先'],[-1.7,'味噌串'],[-1.3,'地酒'],[1.9,'焼鳥']])menu('shop',-41.56,y+2.35,L.Z(u),-1,t)
 }else{
  showcase(L,-1.4,2.1,1.5,1,67);showcase(L,.6,2.1,1.5,1,71);showcase(L,-2.4,1.0,.6,1,73)
  L.B(2.9-.12,2.2,1.7,.03,1.0,.8,0x1b2326);L.C(2.75,2.2,1.7,.5,.03,0xd6d0ba,bright,Q(pi/2,0,0))
  L.B(2.73,2.2,1.77,.02,.16,.02,0x1b2022);L.B(2.73,2.26,1.7,.02,.02,.14,0x1b2022)
 }
 L.B(-2.2,.9,.19,.42,.36,.46,0x8a6c48,bright,Q(0,.3,0));L.S(-2.2,.9,0,.38,.46,.5);dust(L.X(1.4),y,L.Z(-1.9),.45);tuft(L.X(.15),y,L.Z(2.6),.28)
})

// ---- 2F shops (new shells along the east glazing of the arrival hall, x -41.2..-37.3, y 0).
;[['konbini','売店',2,'MART','#2f5a52'],['noodle','麺処',8,'うどん・そば','#7c3b32'],['gift','銘産',14,'おみやげ','#3d5670'],
 ['cafe','珈琲',43,'喫茶 岬','#5a3a2a'],['bento','弁当',49,'手作り弁当','#4f6247'],['book','書房',55,'旅の本','#35304a']]
.forEach(([type,word,zc,name,col],i)=>{
 const y=0,L=frame(-41.2,y,zc,1),wall=[0x9d9886,0x8a9894,0xa08f7c][i%3]
 // shell: back wall, side walls, posts, fascia beam, ceiling joists
 L.B(0,3.82,1.6,5.8,3.2,.08,wall,bright);L.S(0,3.82,0,3.2,5.8,.08)
 for(const e of [-1,1]){L.B(e*2.88,2,1.6,.1,3.2,3.7,0x8f968a,bright);L.S(e*2.88,2,0,3.2,.1,3.7)
  L.B(e*2.88,.08,1.6,.18,3.2,.18,0x5a4332,bright);L.S(e*2.88,.08,0,3.2,.18,.18)}
 L.B(0,.08,3.02,5.94,.4,.16,0x3c2e24,bright)
 for(const v of [1.2,2.6])L.B(0,v,3.14,5.8,.1,.1,0x46342a)
 for(let u=-2.7;u<2.75;u+=.6)if(hh(u,zc)>.3)L.B(u,2,3.23,.56,.04,3.7,0x6b7674)
 plate('arr',L.X(-.025),3.03,L.Z(0),2.6,.34,-1,0,words(name,'',['#223c42','#4a2f24','#2f3f2e'][i%3],'#e8e6d4','#8fa9a4'))
 eave(L,-2.9,2.9,2.8,.6,zc)
 noren('arr',L,-1.35,.06,2.52,2.4,word,col)
 for(const u of [-2.7,.15,2.7])lantern(L.X(-.42),2.27,L.Z(u),2.55,.26,u===.15?0xd98a62:0xe9b978)
 for(const u of [-1.4,1.4]){L.C(u,2.6,2.9,.02,.4,0x1b2022);L.C(u,2.6,2.68,.42,.09,0x3c4a4f,steelM);L.C(u,2.6,2.63,.3,.03,0xf0d8a0,lampM)}
 if(type==='book'){counter(L,2.3,.75,.9,0x72553c);register(L,2.2,.75,1.05)} // short counter by the side wall: the lane at z 55 stays open
 else if(type!=='konbini'){counter(L,1.5,.75,2.4,[0x72553c,0x5f7478,0x8a7a62][i%3]);register(L,2.2,.75,1.05)}
 else{counter(L,.9,.75,1.2,0x72553c);counter(L,2.55,.75,.4,0x72553c);register(L,2.55,.75,1.05)} // short counters: the lane at z 4 stays open
 if(type==='konbini'){
  shelf(L,-1.45,3.55,2.6,1.9,1,81);shelf(L,1.4,3.55,2.6,1.9,0,83)
  shelf(L,-.4,2.2,1.5,1.2,0,85,true,-1);shelf(L,1.2,2.2,1.5,1.2,3,87,true,-1)
  goods(L,.4,1.45,.72,1.05,3,89) // on the short counter at u .3..1.5
 }else if(type==='noodle'){
  counter(L,-.2,2.55,4.4,0x5a3a28);for(const u of [-1.9,-.9,.1,1.1])stool(L.X(1.9),y,L.Z(u),true)
  goods(L,-2.3,1.9,2.5,1.05,3,91)
  shelf(L,0,3.55,4.8,1.9,3,93);for(const u of [-1.6,.6])L.C(u,3.3,2.0,.4,.24,0x66767a,steelM)
  for(const [u,t] of [[-2.2,'きしめん'],[-1.8,'うどん'],[-1.4,'そば'],[2,'天むす'],[2.4,'味噌煮込']])menu('arr',L.X(3.75),2.42,L.Z(u),-1,t)
 }else if(type==='gift'){
  shelf(L,0,3.55,5,1.95,0,95);shelf(L,-1.2,2.2,1.5,1.1,0,97);shelf(L,.9,2.2,1.5,1.1,1,99);goods(L,.4,1.7,.72,1.05,0,101)
 }else if(type==='cafe'){
  shelf(L,0,3.55,4.6,1.9,3,103)
  for(const [u,v] of [[-1.6,2.1],[.5,2.4],[2,2.2]]){roundTable(L.X(v),y,L.Z(u),.62);chair(L.X(v),y,L.Z(u-.55),0,1);if(u<1.5)chair(L.X(v),y,L.Z(u+.55),0,-1,u>0)}
  L.B(.9,.75,1.27,.44,.42,.36,0x9aa4a0,steelM);for(const d of [-.1,.1])L.C(.9+d,.55,1.13,.08,.09,0xd6d0ba,bright)
 }else if(type==='bento'){
  showcase(L,-1.3,2.3,2.0,0,105);showcase(L,1.1,2.3,2.0,0,107);shelf(L,0,3.55,4.6,1.6,0,109);goods(L,.4,1.7,.72,1.05,0,111)
 }else{
  shelf(L,-1.45,3.55,2.6,2.0,2,113);shelf(L,1.45,3.55,2.6,2.0,2,115);shelf(L,-2.1,2.2,1.6,1.5,2,117,true,-1);shelf(L,2.1,2.2,1.6,1.5,2,119,true,-1)
  for(let k=0;k<10;k++)L.B(-1.6+hh(k,2)*2.4,1.2+hh(2,k)*1.8,.03,.2,.04,.28,ware(k),bright,Q(0,k*1.9,0))
 }
 // fallen sign board and growth at the front
 L.B(-2.2,.55,.32,.5,.62,.04,0x3a2a22,bright,Q(0,0,0));L.B(-2.2,.55,.02,.54,.03,.36,0x46342a)
 dust(L.X(1.6),y,L.Z(-1.6),.6);tuft(L.X(-.15),y,L.Z(-2.5),.34);tuft(L.X(.2),y,L.Z(2.75),.26)
})

// ---- 4F Sky Town (shells: world-skytown.js; 12 units, x -80±6, z 28±(8+5.5j), y 10). Front line at x∓2.88.
// Door gap |u|<1.09; tables at depth 2.18, u ±1.46; counter at depth 3.8..4.8.
let unit=0
for(const s of [-1,1])for(let j=0;j<3;j++)for(const side of [-1,1]){
 const k=unit++,zc=28+s*(8+j*5.5),x=-80+side*6,y=10,L=frame(x-side*2.88,y,zc,side),japan=s===1
 const [type,word,col]=(japan?[['noodle','麺処','#7c3b32'],['izakaya','酒肴','#2c3a52'],['gift','土産物','#3d5670'],['cafe','甘味処','#5a3a2a'],['bento','味噌かつ','#8a3428'],['noodle','きしめん','#4f6247']]
  :[['cafe','珈琲','#5a3a2a'],['gift','雑貨','#3d5670'],['book','古書','#35304a'],['watch','時計','#2f4a5a'],['cafe','洋食','#7c3b32'],['bento','菓子','#4f6247']])[k%6]
 if(japan){
  eave(L,-2.68,2.68,2.55,.72,k)
  for(const u of [-1.3,1.3])lantern(L.X(-.55),y+2.16,L.Z(u),y+2.42,.26,k%2?0xd98a62:0xe9b978)
 }else{ // striped canvas awning on two stays
  const q=Q(0,0,side*.34)
  for(let u=-2.6,i=0;u<2.6;u+=.4,i++){if(hh(i,k)<.08)continue
   L.B(u+.2,-.34,2.34,.39,.035,.74,i%2?0xc9c0a4:[0x8a4438,0x3d6a63,0x5a5480][k%3],bright,q)
   L.B(u+.2,-.69,2.13,.39,.14,.02,i%2?0xc9c0a4:[0x8a4438,0x3d6a63,0x5a5480][k%3],bright)}
  for(const u of [-1.3,1.3]){L.C(u,-.12,2.18,.05,.1,0x2a3234,steelM);L.C(u,-.12,2.06,.17,.14,0xf0d8a0,lampM);L.C(u,-.12,2.15,.2,.04,0x2a3234,steelM);L.B(u,-.05,2.18,.04,.04,.14,0x2a3234,steelM)}
 }
 noren('sky',L,0,-.04,2.5,2.1,word,col)
 // standing menu board beside the door
 {const u=(k%2?1:-1)*1.9
  L.B(u,-.3,.55,.52,.8,.05,0x3a2a22,bright);for(const e of [-1,1])L.B(u+e*.22,-.3,.09,.05,.18,.34,0x3a2a22)
  plate('sky',L.X(-.33),y+.56,L.Z(u),.42,.66,-side,0,(g,W,H)=>{g.fillStyle='#1f2a26';g.fillRect(0,0,W,H);g.fillStyle='#e4e0c8';g.textAlign='center';g.font='bold '+W*.24+'px sans-serif';g.fillText('品書き',W/2,H*.2,W*.9)
   for(let i=0;i<5;i++){g.fillRect(W*.14,H*(.34+i*.12),W*(.4+hh(i,k)*.2),H*.025);g.fillRect(W*.76,H*(.34+i*.12),W*.1,H*.025)}})
  L.S(u,-.3,0,.95,.52,.34)}
 // counter fittings (counter top at 1.06, depth 3.8..4.8)
 register(L,1.6,4.2,1.06)
 if(type==='noodle'||type==='izakaya'){
  goods(L,-1.9,1.2,4.05,1.06,type==='noodle'?3:1,k*7+1)
  for(const u of [-1.5,-.5,.5])stool(L.X(3.45),y,L.Z(u))
  L.C(-.9,4.5,1.2,.34,.26,0x66767a,steelM)
  for(const [u,t] of [[-1.1,'定食'],[0,'地酒'],[1.1,'麺類']])menu('sky',L.X(5.5),y+2.3,L.Z(u),-side,t)
 }else goods(L,-1.9,1.2,4.05,1.06,type==='book'?2:type==='cafe'?3:0,k*7+1)
 // seating or displays around the two tables
 for(const e of [-1,1]){
  const u=e*1.46,tx=L.X(2.18),tz=L.Z(u)
  if(type==='cafe'||type==='noodle'||type==='izakaya'){
   chair(tx,y,L.Z(u+e*.68),0,-e*side);chair(L.X(1.5),y,tz,side,0,hh(k,e)<.3);chair(L.X(2.86),y,tz,-side,0)
   cy(tx,y+.89,tz,.1,.1,0xd6d0ba,bright);cy(L.X(2.4),y+.86,L.Z(u+.2),.24,.04,0xd6d0ba,bright)
  }else{
   goods(L,u-.42,u+.42,2.0,.84,type==='book'?2:type==='bento'?0:type==='watch'?3:0,k*5+e)
   goods(L,u-.3,u+.3,2.35,.84,type==='gift'?1:0,k*3+e+9)
  }
 }
 // shelves against the side walls, and a ceiling lamp with its rod from the unit roof
 if(type==='gift'||type==='book'||type==='watch')for(const e of [-1,1])shelf(L,e*2.42,3.1,1.0,1.8,type==='book'?2:type==='watch'?1:0,k*9+e,true,-e)
 L.C(0,2.4,3.35,.02,.8,0x1b2022);L.C(0,2.4,2.94,.5,.1,0x3c4a4f,steelM);L.C(0,2.4,2.88,.36,.03,0xf0d8a0,lampM)
 dust(L.X(1.0),y,L.Z(.2),.45);if(k%3===0)tuft(L.X(.3),y,L.Z(2.4),.3)
}
// Lantern strings across the street, between the two unit roofs (x -82.55..-77.45, y 13.86).
for(const z of [14.5,19.5,36.5,41.5,47]){
 bx(-80,13.76,z,5.2,.03,.03,0x1b2022)
 for(let x=-81.8;x<-78;x+=.9)if(hh(x,z)>.15)lantern(x,13.3,z,13.76,.3,z>28?(hh(z,x)<.4?0xd98a62:0xe9d3a0):0xe9e0c0)
}
// The great lantern of the lantern alley, with its wave crest (after the reference photo), hung from a beam.
{const x=-80,z=38.9,y=12.95
 bx(x,13.8,z,5.2,.14,.14,0x3c4a4f,steelM);cy(x,13.62,z,.06,.3,0x1b2022)
 cy(x,y,z,1.12,.72,0xe4d3a4,lampM)
 for(const s of [-1,1]){cy(x,y+s*.46,z,.98,.2,0xd9c796,lampM);cy(x,y+s*.6,z,.74,.09,0xc9b786,lampM);cy(x,y+s*.7,z,.6,.12,0x241c18)}
 for(let t=-.54;t<.55;t+=.18)cy(x,y+t,z,Math.abs(t)>.36?1.0:1.13,.012,0x9a7a52)
 const uv=art(.7,.7,(g,W,H)=>{g.fillStyle='#e4d3a4';g.fillRect(0,0,W,H);g.strokeStyle='#b5562c';g.lineWidth=W*.07
  for(const r of [.44,.3]){g.beginPath();g.arc(W/2,H/2,W*r,0,6.283);g.stroke()}
  g.beginPath();g.arc(W*.42,H*.55,W*.13,3.6,7.6);g.arc(W*.6,H*.5,W*.09,3.4,7.2);g.stroke()})
 for(const s of [-1,1])face('sky',uv,x,y,z+s*.575,.6,.6,0,s)}
// Street tables with chairs, one set knocked about.
for(const [x,z,bad] of [[-80.9,17,false],[-79.1,39.6,true]]){
 roundTable(x,10,z,.76);chair(x-.72,10,z,1,0);chair(x+.72,10,z,-1,0,bad);chair(x,10,z+.72,0,-1)
 dust(x+.3,10,z-.6,.4)
}

// ---- Keep the checkpoints readable: no thickets (world-growth.js) inside them, and drop the leaf cards of the older planting
// that stand in the departure lanes. Removing placed instances draws no random numbers.
window.growthClear=[[-81.3,-78.7,8,50,10],[-70.9,-62.6,34,61.5,5],[-71,-65,-8.6,-3,0],[-64,-56,49,62.5,0],
 [-88.9,-83.1,6,50,10],[-76.9,-71.1,6,50,10],[-45.5,-41.5,5,41,5],[-41.2,-37.2,-1,17,0],[-41.2,-37.2,40,58,0]] // and the shop floors
for(const b of batches.values()){ if(!(b.mat.alphaTest>0))continue
 for(let i=b.items.length-1;i>=0;i--){const e=b.items[i][0].elements
  if(e[12]>-71&&e[12]<-62.2&&e[14]>39&&e[14]<60&&e[13]>4.9&&e[13]<7.4){b.items.splice(i,1)}}
}

// ---- Merge the painted signs, one mesh per zone.
{// Paint faded by a century: less colour, a film of dust.
A.globalCompositeOperation='saturation';A.globalAlpha=.4;A.fillStyle='#808080';A.fillRect(0,0,2048,2048)
A.globalCompositeOperation='source-atop';A.globalAlpha=.16;A.fillStyle='#4a4436';A.fillRect(0,0,2048,2048);A.globalAlpha=1;A.globalCompositeOperation='source-over'}
{const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const mat=new T.MeshStandardMaterial({map,color:0x8d897f,roughness:.35,metalness:.15,envMap:MATS.env,envMapIntensity:.5,emissive:0x8a8478,emissiveMap:map})
 for(const Z of Object.values(zones)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Z.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(Z.u,2));g.computeVertexNormals()
  const m=new T.Mesh(g,mat);scene.add(m);cullBy(m)
 }}

// ---- Counts for review.
window.T1_SHOPS_COUNTS={instances,triangles:tris+signs*2,signs,atlasUsed:ay+arow,solidsFrom:solids0,solidsTo:solids.length}
})()
