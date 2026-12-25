// Branch cards are alpha-tested so individual leaves cast shadows.
// Material tints (estimates) grey the greens toward the dark, misty palette; the textures keep their shapes.
const leaves=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.43,color:0x6e7765,map:texture(512,512,c=>{
 for(let i=0;i<23;i++){
 let x=256,y=505,X=34+rand()*444,Y=35+rand()*300
 c.strokeStyle='#665330';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 for(let j=1;j<=18;j++){
 let u=j/18;c.save();c.translate(x+(X-x)*u,y+(Y-y)*u)
 c.rotate((j%2?1:-1)*(.5+rand())+(X-x)/300)
 c.fillStyle=['#5a6b40','#34462c','#6a7449','#44552f','#1f3224'][Math.floor(rand()*5)]
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-20,-20,-9,-34,0,-48);c.bezierCurveTo(17,-25,11,-11,0,0);c.fill();c.restore()
 }
 }
})})
// Ground plants: tufts of grass and weeds, rooted at the floor.
const grass=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.4,roughness:.9,color:0x7d8674,map:texture(256,256,c=>{
 c.clearRect(0,0,256,256)
 for(let i=0;i<170;i++){
  const x=rand()*256,L=70+rand()*160,lean=(rand()-.5)*70,w=2+rand()*4
  c.fillStyle=['#4f5e3a','#3a4a2c','#66704a','#6e6446','#2b3a24'][Math.floor(rand()*5)]
  c.beginPath();c.moveTo(x-w,256);c.quadraticCurveTo(x+lean*.2,256-L*.5,x+lean,256-L);c.quadraticCurveTo(x+lean*.2+w*.3,256-L*.5,x+w,256);c.fill()
 }
})})
// Ivy: thin climbing stems with many small pointed leaves, for walls and hanging vines. The cards are seen from under a metre,
// so the leaves are small (about 5 to 9 cm on a 1.2 m card, estimate) and the sheet is open between them.
const ivy=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.4,roughness:.85,color:0x8a957c,map:texture(512,1024,c=>{
 for(let i=0;i<480;i++)rand() // the draws of the earlier ivy texture, so later plants keep their places
 let s=8731
 const R=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
 for(const [x0,amp,ph,top] of [[250,40,0,0],[150,28,2,230],[370,30,4,120]]){
  const at=y=>x0+sin(y*.022+ph)*amp
  c.strokeStyle='#4f5536';c.lineWidth=3;c.beginPath();c.moveTo(at(1024),1024)
  for(let y=1024;y>top;y-=12)c.lineTo(at(y),y)
  c.stroke()
  for(let y=top;y<1020;y+=7){
   const side=R()<.5?-1:1,x=at(y)+side*(8+R()*66),r=10+R()*11
   c.lineWidth=1.5;c.beginPath();c.moveTo(at(y),y+9);c.lineTo(x,y);c.stroke()
   c.save();c.translate(x,y);c.rotate(side*(.6+R()*1.6))
   c.fillStyle=['#556540','#465a35','#697548','#6e6a40','#3f5232'][Math.floor(R()*5)]
   // Rounded ovate leaf (curved edges, pointed tip), so near cards read as leaves rather than sharp stars.
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.6,-r*.2,-r*.55,-r*1.25,0,-r*1.5);c.bezierCurveTo(r*.55,-r*1.25,r*.6,-r*.2,0,0);c.fill()
   c.strokeStyle='#8c9268';c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*1.1);c.stroke();c.strokeStyle='#4f5536';c.restore()
  }
 }
})})
// A faint self-light of the leaf colour keeps cards seen from their shaded side from reading as black cut-outs (estimate).
for(const m of [leaves,grass,ivy]){m.emissiveMap=m.map;m.emissive.set(0x1c2318)}
// Hanging and climbing plants use ivy; low tufts use grass; everything higher is tree canopy.
const plantMat=(y,h,hang)=>hang?ivy:((y<1.5||h<1.6)&&h<2.6?grass:leaves)
// A plant may not overlap a solid that rises above its base: sphere (radius from its size) against each solid box.
function plantClear(x,y,z,s,h){
 const r=Math.max(s,h)*.5, cy=y+h*.5
 return !solids.some(o=>{ if(o.y1<=y+.02||o.y0>y+h+r)return false
  const dx=Math.max(o.x0-x,0,x-o.x1), dy=Math.max(o.y0-cy,0,cy-o.y1), dz=Math.max(o.z0-z,0,z-o.z1)
  return dx*dx+dy*dy+dz*dz<r*r })
}
// Plants are not drawn here: each call queues a request, and world-growth.js grows it from the surface it is fixed to.
const plantReq=[]
// No plant here: the train and its doors, the platform screen doors, the track beds and the quay ladders (boxes, estimates).
function plantKeepout(x,y,z){
 if(signBoxes.some(s=>Math.abs(x-s[0])<s[3]&&Math.abs(y-s[1])<s[4]&&Math.abs(z-s[2])<s[5]))return true
 if(y<3.05&&x>-7.35&&x<-3.35&&z>-81&&z<.3)return true
 if(y<3.6&&z<1.5&&y>-2&&onTrack(x))return true
 if(y<2.8&&z<0&&[-3.84,3.84,9.17].some(X=>Math.abs(x-X)<.75)&&[3,15,27,39,51].some(j=>Math.abs(z+.25+1.5*j)<1.3))return true
 return typeof LADDERS!=='undefined'&&y<2.6&&LADDERS.some(L=>Math.abs(z-L.z)<1.3&&(Math.abs(x-L.cx)<1.3||Math.abs(x-L.land[0])<1))
}
// The draws of the earlier crossed cards are kept, so the shared rand() sequence is unchanged.
function foliage(x,y,z,s,h=s,hang=false,n=3,quiet=false){
 if(!plantClear(x,y,z,s,h))return
 for(let i=0;i<n;i++){rand();rand()}
 if(quiet)return
 if(hang)plantReq.push({k:'hang',x,y:y+h/2,z,w:s,len:h})
 else plantReq.push({k:'mass',x,y,z,w:s,h:h/2})
}
function tree(x,y,z,h){
 box(x,y+.65,z,h*.073,1.3,h*.073,0x574633,true)
 let a=x+.45,b=z+.22
 beam(x,y,z,a,y+h*.68,b,h*.088,0x514334)
 plantReq.push({k:'base',x,y,z,r:h*.09})
 for(let i=0;i<11;i++){
 let X=a+sin(i*4)*h*.33,Z=b+cos(i*4)*h*.32,Y=y+h*(.56+rand()*.46)
 // The branch starts on the trunk line, at .51 of the height.
 const u=.51/.68,p=[x+(a-x)*u,y+h*.51,z+(b-z)*u]
 beam(...p,X,Y,Z,h*.028,0x594736)
 foliage(X,Y,Z,h*.62,h*.43,false,4,true)
 plantReq.push({k:'crown',x:X,y:Y,z:Z,r:h*.21,limb:[[x,y,z],p,[X,Y,Z]]})
 beam(x,y+.58,z,x+sin(i)*1.2,y,z+cos(i)*1.2,.14,0x524132)
 }
}
// Hanging vines are recorded as runs along real edges [ax,az,bx,bz,yTop,maxDrop,gap]; world-floor.js builds the curtains once every floor exists.
const vineRuns=[]
function vineRun(ax,az,bx,bz,y,drop,gap=0){ vineRuns.push([ax,az,bx,bz,y,drop,gap]) }
function roof(cx,cz,w,d,y,h){
 for(const x of [cx-w/2,cx+w/2])vineRun(x,cz-d/2,x,cz+d/2,y+h+.1,4.6,.16)
 for(const z of [cz-d/2,cz+d/2])vineRun(cx-w/2,z,cx+w/2,z,y+h+.1,3.8,.16)
 for(let z=cz-d/2;z<=cz+d/2;z+=6){
 // Rows on the roof edges already get the full-length edge run above, so their per-bay runs are skipped.
 const edgeRow=Math.abs(z-(cz-d/2))<.01||Math.abs(z-(cz+d/2))<.01
 // A curtain covers the bays a..b, centred in them (.3 m in from each bay end), and never passes the roof edge.
 const bayVine=(a,b)=>{if(!edgeRow)vineRun(a+.3,z,Math.min(b,cx+w/2)-.3,z,y+h+.05,3.2)}
 box(cx,y+h,z,w,.27,.27,steel)
 let run=null
 for(let x=cx-w/2;x<cx+w/2;x+=3){
 beam(x,y+h,z,x+1.5,y+h-.85,z,.106,white)
 beam(x+1.5,y+h-.85,z,x+3,y+h,z,.106,white)
 // Roof bays: some are open to the sky, some are intact, some are glazed.
 const bay=rand()
 if(bay<.22){}
 else if(bay<.5)box(x+1.5,y+h+.2,z+3,2.98,.1,5.94,white)
 else if(bay<.78)box(x+1.5,y+h+.2,z+3,2.94,.06,5.9,white,false,glass)
 if(rand()<.36){if(run===null)run=x}else if(run!==null){bayVine(run,x);run=null}
 }
 if(run!==null)bayVine(run,cx+w/2)
 box(cx,y+h-.87,z,w,.1,.12,white)
 for(let x of [cx-w/2,cx+w/2]){
 if(cx===-54&&x===-72||cx===-54&&z>=16&&z<=40||cx===-80&&z>=19&&z<=37||cx===0&&x<0&&z>=18&&z<=38)continue
 box(x,y+h/2,z,.34,h,.34,steel,true)
 box(x,y+h*.445,z+3,.05,h*.89,5.9,white,false,glass)
 }
 }
 for(let x=cx-w/2;x<=cx+w/2;x+=3)box(x,y+h,cz,.14,.18,d,white)
}
