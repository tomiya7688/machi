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
// Ivy: a thin climbing stem with small heart-shaped leaves, for walls and hanging vines.
const ivy=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.4,roughness:.85,color:0x6f7a66,map:texture(256,512,c=>{
 c.clearRect(0,0,256,512)
 c.strokeStyle='#4a5f2e';c.lineWidth=3;c.beginPath();c.moveTo(128,512)
 for(let y=512;y>0;y-=8)c.lineTo(128+sin(y*.05)*18,y)
 c.stroke()
 for(let i=0;i<80;i++){
  const y=rand()*512,side=rand()<.5?-1:1,x=128+sin(y*.05)*18+side*(8+rand()*30),r=7+rand()*9
  c.save();c.translate(x,y);c.rotate(side*(.4+rand()*.8))
  c.fillStyle=['#434f30','#2c3d24','#4f5d36','#5a5530'][Math.floor(rand()*4)]
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r,-r*.4,-r,-r*1.3,0,-r*1.2);c.bezierCurveTo(r,-r*1.3,r,-r*.4,0,0);c.fill();c.restore()
 }
})})
// Hanging and climbing plants use ivy; low tufts use grass; everything higher is tree canopy.
const plantMat=(y,h,hang)=>hang?ivy:((y<1.5||h<1.6)&&h<2.6?grass:leaves)
// A plant may not overlap a solid that rises above its base: sphere (radius from its size) against each solid box.
function plantClear(x,y,z,s,h){
 const r=Math.max(s,h)*.5, cy=y+h*.5
 return !solids.some(o=>{ if(o.y1<=y+.02||o.y0>y+h+r)return false
  const dx=Math.max(o.x0-x,0,x-o.x1), dy=Math.max(o.y0-cy,0,cy-o.y1), dz=Math.max(o.z0-z,0,z-o.z1)
  return dx*dx+dy*dy+dz*dz<r*r })
}
function foliage(x,y,z,s,h=s,hang=false,n=3){
 if(!plantClear(x,y,z,s,h))return
 for(let i=0;i<n;i++)piece(2,x,y,z,s,h,1,0xffffff,plantMat(y,h,hang),new T.Quaternion().setFromEuler(new T.Euler(rand()*.9-.45,i*pi/n+rand()*.6,hang?pi:0,'YXZ')))
}
function tree(x,y,z,h){
 box(x,y+.65,z,h*.073,1.3,h*.073,0x574633,true)
 let a=x+.45,b=z+.22
 beam(x,y,z,a,y+h*.68,b,h*.088,0x514334)
 for(let i=0;i<11;i++){
 let X=a+sin(i*4)*h*.33,Z=b+cos(i*4)*h*.32,Y=y+h*(.56+rand()*.46)
 beam(a,y+h*.51,b,X,Y,Z,h*.028,0x594736)
 foliage(X,Y,Z,h*.62,h*.43,false,4)
 beam(x,y+.58,z,x+sin(i)*1.2,y,z+cos(i)*1.2,.14,0x524132)
 }
}
// Hanging curtain: a dark, muted leaf mass that fills each card. Its own PRNG, so the world rand() sequence is not advanced.
let vineSeed=7351
const vineRand=()=>{vineSeed=(Math.imul(1103515245,vineSeed)+12345)>>>0;return vineSeed/4294967296}
const vineMat=new T.MeshStandardMaterial({side:T.DoubleSide,alphaTest:.35,roughness:.9,color:0xc2c9b4,map:texture(256,256,c=>{
 c.clearRect(0,0,256,256)
 const cols=['#262f20','#303c29','#3b4832','#465539','#1f2819']
 for(let i=0;i<230;i++){
  const x=14+vineRand()*228,y=14+vineRand()*228,r=9+vineRand()*24
  c.save();c.translate(x,y);c.rotate(vineRand()*pi*2)
  c.fillStyle=cols[Math.floor(vineRand()*cols.length)]
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r,-r*.4,-r,-r*1.3,0,-r*1.2);c.bezierCurveTo(r,-r*1.3,r,-r*.4,0,0);c.fill();c.restore()
 }
})})
// A vine hangs from an anchor on a real edge as a curtain: one wide card every 0.5 m, so the cards overlap into a mass.
// It sags under gravity and its tip falls, so it never floats. The lower end stays above y=2.4 (card bottom) so people can walk under.
// rand() use is unchanged: 2 calls per card, one card per 0.5 m of length, as the old ivy strand.
// Each strand has its own card width (1.6-2.3 m), so neighbouring strands 1.25-1.6 m apart overlap sideways into one curtain.
// Cards step 0.4-0.55 m down and each is nudged sideways by up to 0.15 m, so the edge is ragged rather than a grid of stickers.
// Jitter comes from vineRand, so the world rand() sequence is unchanged.
function vineCurtain(x,y,z,len,ax=0,az=0,sag=.22){
 const w=1.6+vineRand()*.7, step=.4+vineRand()*.15
 const n=Math.max(2,Math.ceil(len/step)), L=Math.min(len,Math.max(.5,y-3))
 for(let i=0;i<n;i++){
  const t=i/n,o=sag*t*t, px=x+ax*o+(vineRand()-.5)*.3, py=y-i*L/n, pz=z+az*o
  if(!plantClear(px,py,pz,w,1.1))continue
  piece(2,px,py,pz,w,1.1,1,0xffffff,vineMat,new T.Quaternion().setFromEuler(new T.Euler(rand()*.9-.45,(i%3-1)*.35+rand()*.6,pi,'YXZ')))
 }
}
function vine(x,y,z,len,ax=0,az=0,sag=.22){ vineCurtain(x,y,z,len,ax,az,sag) }
function roof(cx,cz,w,d,y,h){
 for(let z=cz-d/2;z<=cz+d/2;z+=6){
 box(cx,y+h,z,w,.27,.27,steel)
 for(let x=cx-w/2;x<cx+w/2;x+=3){
 beam(x,y+h,z,x+1.5,y+h-.85,z,.106,white)
 beam(x+1.5,y+h-.85,z,x+3,y+h,z,.106,white)
 // Roof bays: some are open to the sky, some are intact, some are glazed.
 const bay=rand()
 if(bay<.22){}
 else if(bay<.5)box(x+1.5,y+h+.2,z+3,2.98,.1,5.94,white)
 else if(bay<.78)box(x+1.5,y+h+.2,z+3,2.94,.06,5.9,white,false,glass)
 if(rand()<.36)vine(x,y+h-.9,z,3+rand()*2.5)
 }
 box(cx,y+h-.87,z,w,.1,.12,white)
 for(let x of [cx-w/2,cx+w/2]){
 if(cx===-54&&x===-72||cx===-54&&z>=16&&z<=40||cx===-80&&z>=19&&z<=37||cx===0&&x<0&&z>=18&&z<=38)continue
 box(x,y+h/2,z,.34,h,.34,steel,true)
 box(x,y+h*.445,z+3,.05,h*.89,5.9,white,false,glass)
 }
 }
 for(let x=cx-w/2;x<=cx+w/2;x+=3)box(x,y+h,cz,.14,.18,d,white)
}
