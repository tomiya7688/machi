// Four cars, open boarding doors, central aisle and paired seats.
const blue=0x1774bc
// Central aisle floor: muted, dirty grey-brown (blue is still used by other objects, so it is not changed).
// Interior albedo (train only; the window light is dim, so the colours are lifted by hand).
// Floor, seats and doors are lightened here so they read in the dark car. Values are ESTIMATES (tuned by screenshot).
const aisleFloor=0x7e766a
const seatBlue=0x4f7290,seatBack=0x5c7a93,doorBlue=0x2f6486,doorWin=0x33525f
for(let car=0;car<4;car++){
 let z=-12-car*19.6
 box(-5.6,-.23,z,2.7,.46,19.6,aisleFloor)
 // Worn floor: seams between boards and a few dark debris patches (fixed positions, no rand()).
 for(let j=-9;j<=9;j+=1.6)box(-5.6,.004,z+j,2.68,.008,.035,0x4d4840)
 for(let j=-8;j<=8;j+=4)box(-5.6+(car%2?.5:-.45),.006,z+j+car*.7,.5,.012,.4,0x5e5749)
 box(-5.6,2.72,z,2.76,.22,19.6,white)
 box(-5.6,2.91,z,2.6,.26,19.4,0xb9c3c5)
 for(let side of [-1,1]){
 const x=-5.6+side*1.28
 for(let j=-9;j<=9;j++){
 if(j===-5||j===5)continue
 box(x,.39,z+j,.13,.78,1.01,white,true)
 box(x,.755,z+j,.15,.05,1.01,0x162833)
 box(x,2.37,z+j,.13,.55,1.01,white)
 box(x,2.13,z+j,.15,.08,1.01,0x162833)
 box(x,1.46,z+j+.46,.13,1.39,.05,dark)
 box(x,1.45,z+j,.04,1.38,.97,white,false,glass)
 if(j<5&&j>-7){
 let X=-5.6+side*.995
 box(X,.4,z+j,.87,.27,.65,seatBlue,true)
 box(X,.88,z+j-.32,.88,1,.17,seatBack)
 box(X,1.26,z+j-.31,.76,.26,.2,0xd0d6ca)
 }
 }
 box(x-side*.24,2.04,z,.47,.07,19.2,steel)
 for(let i=0;i<6;i++)foliage(x,2.52,z-8+rand()*16,.92,1+rand()*1.5,true)
 for(let i=0;i<10;i++)foliage(x+rand()*1.6-.8,.02,z-8+rand()*16,.7,.5,false,2)
 // Ivy climbing the window frames inside the car.
 for(let i=0;i<4;i++)foliage(-5.6+side*1.2,1.2+rand()*1.2,z-8+rand()*16,.7,1.3,true,2)
 for(let k of [-1,1]){
 let Z=z+7.35+k*1.35
 box(x,1.22,Z,.19,2.44,.7,doorBlue)
 box(x,1.48,Z,.207,.93,.42,doorWin)
 }
 for(let j=-7;j<6;j+=3)box(x,2.35,z+j,.16,.075,2.99,enamel)
 }
 for(let i of [-1,1])box(-5.6,1.27,z+9.7*i,2.7,2.54,.15,white,true)
}
// Shaped end shell. Sections give height, half width and centre projection.
const sections=[[-.53,1.27,-1.43],[-.21,1.41,-1.27],[-.09,1.48,-1.21],[.04,1.51,-1.17],[.48,1.52,-1.12],[1.1,1.52,-1.11],[1.7,1.5,-1.14],[2.16,1.47,-1.22],[2.47,1.42,-1.32],[2.63,1.36,-1.4],[2.77,1.24,-1.52],[2.86,1.06,-1.7],[2.91,.83,-1.98]]
function profile(u,y,offset=0){
 let j=1
 while(j<sections.length-1&&sections[j][0]<y)j++
 const [a,b,c]=sections[j-1],[d,e,f]=sections[j],q=(y-a)/(d-a)
 return new V(-5.6+u*(b+(e-b)*q),y,c+(f-c)*q-.075*u*u-.42*u**10+offset)
}
function skin(l,r,low,high,material,offset=0){
 const geo=new T.PlaneGeometry(1,1,48,36),p=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<p.count;i++){
 const u=uv.getX(i),v=uv.getY(i),y=low+(high-low)*v
 let pos=profile(l+(r-l)*u,y,offset)
 p.setXYZ(i,pos.x,pos.y,pos.z)
 }
 geo.computeVertexNormals()
 const m=new T.Mesh(geo,material);m.castShadow=m.receiveShadow=true;scene.add(m)
}
const paint=(color,roughness=.52,map=patina)=>new T.MeshStandardMaterial({color,map,roughness,metalness:.1,side:T.DoubleSide})
const ivory=paint(0xffffff),black=paint(0x17212a),trim=paint(0x47535b),skirt=paint(0x1264b3)
skin(-1,1,-.53,-.09,skirt)
skin(-1,1,-.09,.065,ivory)
skin(-1,1,.065,2.91,black)
const hatch=texture(512,1536,(c,w,h)=>{
 c.fillStyle='#ebece4';c.fillRect(0,0,w,h)
 c.fillStyle='#125d9d';c.font='italic bold 101px serif';c.textAlign='center';c.fillText('Centrair',256,526,466)
 c.fillRect(253,0,6,h);c.fillStyle='#fbfbf2';c.fillRect(260,0,4,h)
 for(let i=0;i<700;i++){
 c.fillStyle=i%2?'#64411c15':'#4e642020'
 c.fillRect(rand()*w,rand()*h,rand()*5,rand()*110)
 }
 for(let x of [0,251,508]){c.fillStyle='#553a2360';c.fillRect(x,0,5,h)}
})
skin(-.344,.344,.06,2.78,trim,.012)
skin(-.326,.326,.08,2.75,paint(0xffffff,.54,hatch),.023)
const wind=texture(512,768,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,100,h)
 for(let [v,t] of [[0,'#091a22'],[.45,'#304454'],[.52,'#536f76'],[1,'#101e27']])g.addColorStop(v,t)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<700;i++){c.fillStyle='#acc5bb0d';c.fillRect(rand()*w,rand()*h,rand()*4,rand()*130)}
 for(let i=0;i<4;i++){c.fillStyle='#09162042';c.fillRect(i*160,0,16,h)}
})
for(let s of [-1,1]){
 const strip=(a,b,y,Y,m,d)=>skin(s<0?-b:a,s<0?-a:b,y,Y,m,d)
 strip(.37,.945,1.016,2.53,trim,.012)
 strip(.39,.925,1.05,2.49,paint(0xffffff,.18,wind),.024)
 for(let [a,b,y,Y] of [[.47,.66,.93,1.54],[.48,.71,1.19,1.87]]){
 const p=profile(a*s,y,.073),q=profile(b*s,Y,.073)
 beam(...p.toArray(),...q.toArray(),.027,0x182128)
 }
 for(let u of [.52,.651,.782]){
 const p=profile(u*s,.53,.028)
 for(let [r,c,d] of [[.137,0x111518,0],[.104,0x9b9993,.02],[.072,u===.782?0x944037:0xffeac6,.033]]){
 beam(p.x,p.y,p.z+d,p.x,p.y,p.z+d+.02,r,c)
 }
 }
 // Rounded shoulders continue around the cab sides.
 const side=new T.PlaneGeometry(1,1,8,36),p=side.attributes.position,uv=side.attributes.uv
 for(let i=0;i<p.count;i++){
 const t=uv.getX(i),y=-.1+3.01*uv.getY(i),v=profile(s,y)
 p.setXYZ(i,v.x+(.032*s)*t,y,v.z+(-3.22-v.z)*t)
 }
 side.computeVertexNormals()
 const m=new T.Mesh(side,ivory);m.castShadow=m.receiveShadow=true;scene.add(m)
 box(-5.6+s*1.535,1.62,-2.62,.04,.91,.5,0x172733)
 box(-5.6+s*1.54,.59,-2.5,.038,.29,.06,steel)
}
box(-5.6,1.08,-2.90,2.76,2.74,.27,white,true)
box(-5.6,-.13,-1.18,1.06,.49,.13,dark)
box(-5.6,.01,-.98,.38,.27,.38,0x625544)
for(let x of [-5.74,-5.46])beam(x,.05,-.89,x,.05,-.735,.115,steel)
for(let j=0;j<8;j++)foliage(-6.81+rand()*.41,2.58,-1.36,.47,.38+rand()*.86,true)
for(let j=0;j<17;j++){
 const s=j%2?1:-1
 foliage(-5.6+s*(1.06+rand()*.4),2.59,-1.92-rand()*.54,.6,.52+rand()*1.22,true)
}
