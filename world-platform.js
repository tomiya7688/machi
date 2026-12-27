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
 box(x,2.25,z,.66,4.5,.64,0xbbc2c1,true)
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
 box(lane,.017,-39,.32,.03,78,yellow)
 ;(window.__guideRects=window.__guideRects||[]).push([lane-.16,lane+.16,-78,0]) // walking line and tactile strip: plants keep clear (world-growth.js)
 for(let i=-1;i<=1;i++)box(lane+i*.095,.036,-39,.035,.016,78,0x86703c)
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
 box(x+side*.56,.022,z,1.2,.028,1.41,yellow)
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
