// Floor cracks as surface rects [x0,x1,z0,z1,y] and tiled floor tops [x0,x1,z0,z1,y]. world-floor.js draws the cracks and grows moss and grass from them.
const cracks=[],floors=[]
// Broken-through bays in the departures floor, seen from the arrival hall below (world-arrival.js). [x0,x1,z0,z1] on the 2 m tile grid.
// The floor stays walkable: world-arrival.js lays an open steel grating across each bay. Positions and sizes are estimates.
const ARRIVAL_HOLES=[[-55,-49,1,7],[-47,-41,-5,1],[-63,-59,-3,3],[-53,-47,13,19],[-63,-57,19,25],[-67,-61,33,39],[-55,-49,31,35],
 [-49,-43,21,27],[-45,-39,35,43],[-53,-47,43,49],[-61,-55,49,55]]
const inArrivalHole=(x,z,m=0)=>ARRIVAL_HOLES.some(h=>x>h[0]-m&&x<h[1]+m&&z>h[2]-m&&z<h[3]+m)
function tiles(x,y,z,w,d,col=0xbbc1b7){
 const open=x===-54&&y===5
 if(!open)box(x,y-.45,z,w,.85,d,steel)
 else for(let cz=z-d/2+1;cz<z+d/2;cz+=2){ // the slab in 2 m strips, skipping the open bays
  let from=null
  for(let cx=x-w/2+1;cx<=x+w/2+1;cx+=2){
   const solid=cx<x+w/2&&!inArrivalHole(cx,cz)
   if(solid){if(from===null)from=cx-1}else if(from!==null){box((from+cx-1)/2,y-.45,cz,cx-1-from,.85,2,steel);from=null}
  }
 }
 floors.push([x-w/2,x+w/2,z-d/2,z+d/2,y])
 for(let i=0;i<w;i+=2)for(let j=0;j<d;j+=2)
 {
  const cx=x-w/2+i+1,cz=z-d/2+j+1
  const gone=open&&inArrivalHole(cx,cz)
  if(!gone)box(cx,y-.04,cz,1.986,.08,1.986,col)
  // Hairline cracks in the paving (about 6% of tiles).
  if(rand()<.06){const px=cx+rand()*1.6-.8,pz=cz+rand()*1.6-.8,cw=.05+rand()*.2,cl=1+rand()*2;if(!gone)cracks.push([px-cw/2,px+cw/2,pz-cl/2,pz+cl/2,y])}
 }
}
// ---- Weathered finishes for the platform (own PRNG: the shared rand() sequence is not touched). Sizes and colours are estimates.
let wornSeed=6211
const WR=()=>(wornSeed=(Math.imul(1664525,wornSeed)+1013904223)>>>0)/4294967296
function wornMat(map,extra){const m=new T.MeshStandardMaterial({map,roughness:.95,...extra});m.userData.finish=true;return m}
const blotch=(c,x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
// Tactile paving: scuffed, gritty, in places grown over with a skin of moss.
const paveMat=wornMat(texture(128,256,(c,w,h)=>{
 c.fillStyle='#cfc8b8';c.fillRect(0,0,w,h)
 for(let i=0;i<24;i++)blotch(c,WR()*w,WR()*h,8+WR()*34,['#4a402c90','#e8e0cc60','#33402070'][i%3])
 for(let i=0;i<900;i++){c.fillStyle=i%2?'#221c1260':'#f4ecd850';c.fillRect(WR()*w,WR()*h,1+WR()*2,1+WR()*2)}
}))
// A tactile guide strip along z from z0 to z1: separate tiles, each with three bars; some bars broken, some tiles lost.
function tactile(cx,z0,z1,y=0){
 const n=Math.round((z1-z0)/.6),L=(z1-z0)/n
 for(let k=0;k<n;k++){
  const z=z0+L*(k+.5)
  if(WR()<.07){box(cx,y+.006,z,.3,.008,L*.96,0x5a5445,false,paveMat);continue} // lost tile: the mortar bed
  const t=WR(),col=t<.45?0x877a58:t<.7?0x7e7457:t<.88?0x746d5a:0x666650
  box(cx,y+.016,z,.32,.028,L-.012,col,false,paveMat)
  for(let i=-1;i<=1;i++){
   if(WR()<.14)continue
   const len=WR()<.22?L*(.25+WR()*.4):L-.07
   box(cx+i*.095,y+.035,z+(WR()-.5)*(L-.07-len),.034,.012,len,t<.7?0x93865f:0x7a735a,false,paveMat)
  }
 }
}
// Column concrete: water runs from the head, damp and moss at the foot, cracks, and patches where the skin has spalled off.
const pillarMats=[0,1,2].map(()=>wornMat(texture(256,1024,(c,w,h)=>{
 c.fillStyle='#b3b0a4';c.fillRect(0,0,w,h)
 for(let i=0;i<90;i++)blotch(c,WR()*w,WR()*h,14+WR()*70,['#56524638','#dcd8ca50','#6f5a3c30'][i%3])
 for(let i=0;i<14;i++){const x=WR()*w,y=WR()<.6?0:WR()*h*.6,L=80+WR()*300,g=c.createLinearGradient(0,y,0,y+L);g.addColorStop(0,i%3?'#3a332660':'#6b3f1e70');g.addColorStop(1,'#3a332600');c.fillStyle=g;c.fillRect(x,y,3+WR()*15,L)}
 const foot=c.createLinearGradient(0,h,0,h*.68);foot.addColorStop(0,'#222a16f0');foot.addColorStop(.45,'#39432490');foot.addColorStop(1,'#39432400');c.fillStyle=foot;c.fillRect(0,h*.68,w,h*.32)
 for(let i=0;i<150;i++){c.fillStyle=['#46552a80','#5c683470','#2e3a2080'][i%3];c.beginPath();c.arc(WR()*w,h-WR()*WR()*h*.4,2+WR()*9,0,6.283);c.fill()}
 for(let i=0;i<5;i++){ // spalls with a lit lower lip and rusty bars
  const x=20+WR()*(w-80),y=60+WR()*(h-180),a=24+WR()*56,b=30+WR()*110
  const pts=Array.from({length:11},(_,k)=>{const t=k/11*6.283,r=.55+WR()*.55;return [x+cos(t)*a*r*.7,y+sin(t)*b*r*.6]})
  const shape=(dy)=>{c.beginPath();pts.forEach(([u,v],k)=>k?c.lineTo(u,v+dy):c.moveTo(u,v+dy));c.closePath()}
  shape(4);c.fillStyle='#e4ddca';c.fill();shape(0);c.fillStyle='#5a5142';c.fill()
  c.save();c.clip();for(let k=0;k<260;k++){c.fillStyle=k%2?'#2a241a90':'#9a8c7070';c.fillRect(x-a+WR()*2*a,y-b+WR()*2*b,2+WR()*4,2+WR()*4)}
  c.fillStyle='#6e3d20';for(const o of [-.25,.2])c.fillRect(x+a*o,y-b,5,2*b);c.restore()
 }
 c.strokeStyle='#2c261ccc'
 for(let i=0;i<9;i++){let x=WR()*w,y=WR()*h;c.lineWidth=1+WR()*2.4;c.beginPath();c.moveTo(x,y);for(let k=0;k<14;k++){x+=(WR()-.5)*30;y+=8+WR()*22;c.lineTo(x,y)}c.stroke()}
 for(let y=h*.2;y<h;y+=h*.2){c.fillStyle='#35302488';c.fillRect(0,y,w,4);c.fillStyle='#e8e4d660';c.fillRect(0,y+4,w,2)}
 for(const x of [0,w-7]){c.fillStyle='#e0dccd70';c.fillRect(x,0,7,h);for(let i=0;i<14;i++){c.fillStyle='#4a4436';c.beginPath();c.arc(x+3,WR()*h,3+WR()*9,0,6.283);c.fill()}}
}),{roughness:.9}))
// Facing north, the airport express is on the west side of the island.
tiles(0,0,-39,8,78);tiles(12,0,-39,6,78);tiles(4,0,7,22,14)
roof(3, -33,24,90,0,7)
for(let x of [-6,6,8]){
 for(let i of [-.54,.54])box(x+i,-.71,-39,.1,.14,78,0xa3613e)
 for(let z=-78;z<0;z+=.7)box(x,-.84,z,1.8,.13,.22,0x624938)
}
// Enclosed waiting areas and platform screen walls.
const enamel=0xf7f8ef,frame=0x43535a,cobalt=0x125fb7
const pane=new T.MeshStandardMaterial({color:0x7f9a98,roughness:.06,transparent:true,opacity:.15,depthWrite:false,envMap:MATS.env,envMapIntensity:1.2})
for(let z=-77;z<12;z+=2){
 for(let x=-7;x<=15;x+=2){
 if(z<0&&(x===-5||x===5||x===7))continue
 const gap=(z>=-9&&z<=1&&x<=-3)||(z<-10&&rand()<.22)
 if(!gap)box(x,4.58,z,1.99,.12,1.99,enamel)
 else if(rand()<.34)foliage(x,4.28,z,1.7,1.5,true)
 }
 if(z%6===-1){
 for(let x of [-1.8,1.8,11]){
 box(x,4.49,z,.35,.08,1.45,frame)
 box(x,4.44,z,.29,.035,1.4,0xdce8db)
 }
 }
}
// Five enamel ceiling panels had nothing above or beside them (physics audit). Each hangs on a steel rod from the nearest
// roof row beam (rows at z = -78 + 6k, underside y 6.08). The rod ends at x 14.4 for the panels at x 15, to clear the roof column at x 15.
for(const [px,pz] of [[13,-53],[15,-51],[-7,-75],[15,-73],[13,-31]]){
 const rz=-78+6*Math.round((pz+78)/6),ex=Math.min(14.4,px)
 beam(px,4.64,pz,ex,6.08,rz,.03,frame)
}
for(let z=-75;z<0;z+=6){
 for(let x of [0,12]){
 box(x,2.25,z,.66,4.5,.64,0xc6c2b6,true,pillarMats[(x?1:0)+(((z+75)/6)&1)])
 box(x,.17,z,.71,.34,.69,frame)
 box(x,2.68,z,.68,.17,.67,0x8a7048)
 box(x,.4,z,.72,.05,.7,0x8a7048);box(x,4.2,z,.72,.06,.7,0x8a7048);box(x,4.36,z,.78,.22,.76,0x8a7048)
 if(rand()<.36)foliage(x+.33,1.5,z,1.1,3,true)
 }
 for(let j=0;j<5;j++)foliage(rand()*3+5,-.22,z+rand()*5,1+rand(),rand()*2)
}
for(const [x,n,tint] of [[-3.84,1,0x3a7286],[3.84,2,0x3f6a52],[9.17,3,0x8a4a3c]]){
 const side=n===1||n===3?1:-1
 const lane=x+side*1.24
 tactile(lane,-78,0)
 ;(window.__guideRects=window.__guideRects||[]).push([lane-.16,lane+.16,-78,0]) // walking line and tactile strip: plants keep clear (world-growth.js)
 for(let j=0;j<52;j++){
 const z=j===0?-.6:-.25-1.5*j,door=j%12===3,open=door&&n===1
 box(x,3.04,z,.16,.39,j?1.5:.8,frame)
 box(x,3.7,z,.036,.05,j?1.5:.8,frame)
 box(x,4.44,z,.13,.15,j?1.5:.8,frame)
 if(!open){
 box(x,.11,z,.11,.22,j?1.5:.8,frame)
 box(x,1.52,z,.026,2.6,j?1.49:.8,white,false,pane)
 if(j%6===1){
 const a=x+side*.068
 box(a,1.48,z,.026,.42,.31,enamel)
 for(let k=0;k<14;k++){
 const t=k*pi/7,u=t+pi/7
 beam(a+side*.02,1.53+.111*sin(t),z+.111*cos(t),a+side*.02,1.53+.111*sin(u),z+.111*cos(u),.022,0xb83127)
 }
 beam(a+side*.02,1.61,z-.08,a+side*.02,1.45,z+.08,.022,0xb83127)
 }
 box(x,1.03,z,.057,.043,j?1.5:.8,tint)
 }
 if(j%5!==0)box(x,3.8,z,.03,1.11,1.49,white,false,pane)
 if(j>0)box(x,2.23,z+.75,.105,4.46,.08,frame)
 if(!door)continue
 const X=x+side*.11
 box(x,2.59,z,.23,.57,2.28,n===1?cobalt:frame)
 for(let k of [-1,1]){
 let Z=z+k*(open?1.11:.367)
 for(let e of [-1,1])box(X,1.16,Z+e*.35,.084,2.32,.068,n===1?cobalt:frame)
 for(let y of [.13,1.14,2.22])box(X,y,Z,.084,y===1.14?.064:.2,.71,n===1?cobalt:frame)
 }
 box(x+side*.56,.022,z,1.2,.028,1.41,0x7d7150,false,paveMat)
 sign(X+side*.035,3.04,z,2.1,.36,n===1?'ミュースカイ　乗車位置':'乗車位置　 '+n+'番線','Boarding Position   /   '+(4-Math.floor(j/12))+'号車',side*pi/2,'#203654')
 }
 for(let z of [-2,-26,-50]){
 const X=x+side*1.72
 box(X,3.47,z,1.47,.81,.16,frame)
 // Muted green (was #138249, too bright for the grey-green palette).
 sign(X,3.47,z+.09,1.41,.76,''+n,n===1?'μ SKY':'名鉄名古屋方面',0,['','#2f5a68','#2c4d3f','#6e3a34'][n])
 // Green sign only: a steel arm from the platform column (x 0.33 face) to the sign's frame edge, so it is held up, not floating.
 if(n===2)beam(.33,3.47,z-.75,X-.735,3.47,z,.04,frame)
 for(let d of [-.49,.49])beam(X+d,3.84,z,X+d,4.56,z,.034,frame)
 }
}
// End-of-track glazing, with lost panels in front of the cab.
for(let [l,r] of [[-7,-3.84],[3.84,9.17]]){
 box((l+r)/2,3.31,-.2,r-l,.25,.16,frame)
 box((l+r)/2,.04,-.2,r-l,.08,.16,frame)
 box((l+r)/2,-.21,-.2,r-l,.42,.42,steel)
 for(let i=0;i<=4;i++){
 let X=l+(r-l)*i/4
 if(l>0||i===0||i===4)box(X,2.25,-.2,.074,4.5,.08,frame)
 else{
 box(X,3.93,-.2,.074,1.29,.08,frame)
 box(X,.18,-.2,.074,.32,.08,frame)
 }
 if(i<4&&(l>0||i===0))box(X+(r-l)/8,1.7,-.2,(r-l)/4,3,.03,white,false,pane)
 }
}
// Vine curtains on the canopy ends and along the heads of the platform screens (built in world-floor.js).
vineRun(-9.1,-76,15.1,-76,6.1,3.6,.2);vineRun(-9.1,10,15.1,10,6.1,3,.24)
for(const x of [-3.84,3.84,9.17])vineRun(x,-72,x,-8,4.45,1.9,.42)
// Cracks at the column feet and along the screens: moss, grass and shrubs root in them (world-floor.js, world-growth.js).
for(let z=-75;z<-3;z+=2.2){
 for(const x of [-3.4,3.42,9.6,14.4]){
  if(WR()<.62)continue
  const cz=z+WR()*1.6,w=.05+WR()*.12;cracks.push([x-w/2,x+w/2,cz-.5,cz+.4+WR(),0])
 }
}
for(let z=-75;z<0;z+=6)for(const x of [0,12])for(const s of [-1,1])if(WR()<.55){const X=x+s*(.44+WR()*.12);cracks.push([X-.05,X+.05,z-.5,z+.5,0])}
function bench(x,y,z){
 for(let i=0;i<6;i++){
 box(x+i*.09,y+.46,z,.081,.08,2.7,0x9a673d,true)
 // Backrest boards start on the seat top (y+.50) and stack edge to edge, each leaning 4.5 cm back, so each board rests on the one below.
 box(x-.045*i,y+.5385+.077*i,z,.08,.077,2.7,0x98613b)
 }
 for(let i of [-1,1])box(x+.22,y+.23,z+i,.43,.46,.07,dark)
}
bench(.39,0,-10);bench(.33,0,-35);bench(12.4,0,-16)
for(let [x,z,h] of [[7,-8,9],[10,-23,10],[-1,-21,8],[7,-47,12],[-7,2,8],[13,6,10],[4,-65,8]])tree(x,0,z,h)
for(let i=0;i<200;i++){
 const x=[-3.9,3.97,9,14,0][i%5],z=-rand()*76
 foliage(x,.21,z,.55+rand()*1.5,.45+rand()*.8)
}
