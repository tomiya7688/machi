// Access Plaza and ticket barriers
tiles(0,0,28,34,28);roof(0,28,36,30,0,10)
for(let x=-7;x<=14;x+=1.65){
 box(x,.48,12,.47,.96,2.05,steel,true)
 box(x,.96,12,.49,.12,2.1,dark)
 box(x,.59,10.895,.49,.24,.16,blue)
 box(x,1.036,11.4,.27,.038,.39,0x6acfd7)
}
tactile(0,12,26)
for(let x=-16;x<-.3;x+=.6)box(x+.3,.016,26,.588,.028,.34,x%1.8<-1?0x716a55:0x857650,false,paveMat) // the branch toward the stairs
;(window.__guideRects=window.__guideRects||[]).push([-.18,.18,12,26],[-16,0,25.82,26.18]) // plaza walking lines: plants keep clear
for(let z of [19,37])tree(12,0,z,12)
for(let z of [18,38])bench(5,0,z)
box(7,.56,28,3,1.12,5,white,true)
for(let i=0;i<24;i++)foliage(rand()*23-11,1,41,3,3)
// Twin departure inclines flank the level arrivals link.
// Link stairs: 25 treads, 0.8 m run and 0.2 m rise, from y=0 at x=-17 to y=5 at x=-37.
// stairH(X) is the tread height at X and must match the link-ramp rule in game.js floor().
function stairH(X){ return (Math.min(24,Math.floor((-17-X)/.8))+1)*.2 }
function stairs(start,z,w){
 for(let k=0;k<25;k++){
  const x0=start-k*.8, top=(k+1)*.2
  box(x0-.4,top/2,z,.8,top,w,0x98a7a6)
  box(x0,top+.007,z,.04,.014,w,yellow)
 }
 for(let s of [-1,1]){
  const Z=z+s*w/2
  for(let j=0;j<=20;j++)box(start-j,stairH(start-j)+.52,Z,.12,1.04,.12,steel)
  beam(start,stairH(start)+1.1,Z,start-20,stairH(start-20)+1.1,Z,.14,dark)
 }
}
function incline(start,z,y,len,w){
 for(let j=0;j<len*3;j++){
 const h=(j+1)*5/(len*3)
 box(start-(j+.5)/3,y+h-.13,z,.34,.25,w,0x98a7a6)
 box(start-j/3,y+h,z,.04,.014,w,yellow)
 }
 for(let s of [-1,1]){
 let Z=z+s*w/2
 for(let j=0;j<=len;j++)box(start-j,y+5*j/len+.52,Z,.12,1.04,.12,steel)
 beam(start,y+1.1,Z,start-len,y+6.1,Z,.14,dark)
 // The visible railing blocks the walker, one box per metre so its height follows the slope (player only, not a plant solid).
 for(let j=0;j<len;j++)walls.push([start-j-1-.29,start-j+.29,Z-.35,Z+.35,y,y+5*(j+1)/len+1.1])
 }
}
tiles(-27,0,28,20,6)
for(let z of [22,34])stairs(-17,z,5)
// Piers under each link ramp: the ramp is a wedge with nothing under it, so it floats over the water without these.
// The stairs rise from y=0 at x=-17 to y=5 at x=-37 (stairH). Piers go down to y=-4, below the water plane (-1.8).
for(const z of [22,34])for(const x of [-20,-24,-28,-32,-36]){
 const top=stairH(x)-.3
 box(x,(top-4)/2,z,.9,top+4,.9,0x6f7470)
}
tiles(-54,0,28,34,74)
tiles(-54,5,28,34,74)
roof(-54,28,36,72,0,15)
