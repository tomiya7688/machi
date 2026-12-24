// Sky Town: two shop streets flank the central deck approach.
tiles(-80,10,28,18,44);roof(-80,28,18,42,10,7)
for(let s of [-1,1]){
 for(let j=0;j<3;j++){
 let z=28+s*(8+j*5.5)
 for(let side of [-1,1]){
 const x=-80+side*6
 const wood=s===1
 box(x+side*2.84,11.92,z,.18,3.84,5.5,wood?timber:0x995943,true)
 for(let e of [-1,1]){
 box(x,11.9,z+e*2.7,5.76,3.8,.11,wood?timber:0xb07b64,true)
 box(x-side*2.77,11.86,z+e*1.88,.22,3.72,1.58,wood?timber:enamel,true)
 box(x-side*2.91,11.41,z+e*1.88,.09,1.92,1.23,dark)
 for(let q=-2;q<=2;q++)box(x-side*2.99,11.41,z+e*1.88+q*.25,.08,1.94,.043,wood?timber:aluminium)
 }
 box(x,13.86,z,6.91,.23,5.48,frame)
 box(x-side*3.08,13.25,z,.67,.27,5.46,wood?timber:0x557c66)
 for(let q=-4;q<=4;q++)box(x-side*3.28,12.87,z+q*.59,.08,.51,.55,wood?0x334b5a:q%2?white:0x557c66)
 box(x+side*1.4,10.53,z,1,1.06,4.1,wood?timber:aluminium,true)
 for(let q=-2;q<=2;q++)piece(1,x+side*1.4,11.23,z+q*.72,.31,.34,.31,enamel)
 for(let q of [-1,1]){
 piece(1,x-.7*side,10.4,z+q*1.46,.12,.8,.12,steel)
 piece(1,x-.7*side,10.8,z+q*1.46,1,.08,1,timber)
 walls.push([x-.7*side-.71,x-.7*side+.71,z+q*1.46-.71,z+q*1.46+.71,10,10.84])
 }
 }
 }
 for(let i=0;i<12;i++)foliage(-82+rand()*4,10.4,28+s*21,1.6,1.4)
}
// Weathered planks: grey-brown with per-board dirt variation (fixed hash of j, no rand()).
const plankTone=j=>{
 const v=Math.sin(j*12.9898+3.1)*43758.5453,f=v-Math.floor(v)
 return (Math.round(0x44+f*0x12)<<16)|(Math.round(0x40+f*0x10)<<8)|Math.round(0x3a+f*0x0c)
}
// Dark underlay just under the boards, so the gaps between planks show dark instead of bright sea or sky.
box(-238.75,9.7,28,300,.12,14,0x2e2a25)
for(let j=0;j<600;j++){
 box(-89.25-j*.5,9.88,28,.48,.24,14,plankTone(j))
 if(j%4===0)for(let z of [21,35])box(-89-j*.5,10.59,z,.09,1.18,.09,steel)
}
// Sky Deck piers for x -241 to -389 (estimate: link-ramp pier form and 4 m spacing). Two rows at z 22 and 34, from the deck underside (9.76) down to y -4 on the sea bed.
for(let x=-241;x>=-389;x-=4)for(const z of [22,34])box(x,(9.76-4)/2,z,.9,9.76+4,.9,0x6f7470)
// Sky Deck piers for x -93 to -237 (same form and spacing as above), so the deck is carried from x -93 to -237 too.
for(let x=-93;x>=-237;x-=4)for(const z of [22,34])box(x,(9.76-4)/2,z,.9,9.76+4,.9,0x6f7470)
for(let h of [10.4,10.8,11.2]){
 for(let z of [21,35])box(-239,h,z,300,.06,.06,steel)
 box(-389,h,28,.08,.07,14,steel)
}
for(let i=0;i<60;i++)foliage(-89-rand()*299,10.4,i%2?21:35,1.3,1.3,false,3)
for(let i of [-1,1]){
 let z=28+i*39
 piece(1,-136,2,z,5,42,5,white,metal,new T.Quaternion().setFromAxisAngle(new V(0,0,1),pi/2))
 box(-136,2,z,9,.5,39,white)
 box(-154,5,z,6,7,.46,blue)
 for(let j=-14;j<14;j++)box(-136+j,2.6,z-i*2.38,.44,.51,.24,dark)
 // Concrete apron under the aircraft (estimate, 48 x 48 m). Top y -0.9, 0.4 m under the fuselage (its underside is y -0.5 at the
 // centreline); the slab goes down to y -4.2 on the sea bed. Not solid. It replaces the old girder piers, which it would overlap.
 box(-136,(-.9-4.2)/2,z,48,3.3,48,0x6f7470)
 // Landing gear: three struts on the centreline under the fuselage. Each wheel (bottom y -0.9) rests on the apron top.
 for(const gx of [-150,-136,-122]){box(gx,-.84,z,.5,.12,.5,dark);beam(gx,-.78,z,gx,-.45,z,.14,dark)}
}
piece(1,-106,12.4,-25,5,33.2,5,white) // column extended down to -4.2 (top kept at 29)
piece(1,-106,29,-25,10,4,10,dark)
piece(1,-106,31,-25,11,.4,11,white)
for(let i=0;i<70;i++)foliage(rand()*32-16,.5,rand()*6+35,1.4,1.6)
// Weathered seawall, distant silhouettes, overgrown railway approach.
for(let i=0;i<62;i++){
 let z=-112+rand()*130
 for(let x of [-22,24]){
 box(x,-2.23,z,6,3.94,3,steel) // top stays at -.26, bottom at -4.2 (below the -3.125 low water)
 foliage(x,1,z,6,4)
  cracks.push([x-.1+(x<0?1.5:-1.5),x+.1+(x<0?1.5:-1.5),z-1.4,z+1.4,-.26]);floors.push([x-3,x+3,z-1.5,z+1.5,-.26])
 if(i%5===0)tree(x,-.26,z,7+rand()*8) // trunk seated on the block top
 }
}
for(let i=0;i<24;i++){
 let x=-50+rand()*100,h=rand()*13
 let top=1+h/2,b=Math.min(top-h,-4.2) // keep the top; extend the bottom down to -4.2 when it is higher
 box(x,(top+b)/2,-110,6,top-b,5,steel)
}
// Fallen debris slabs from the collapsed forecourt canopy, half-sunk in the shallows.
for(let i=0;i<6;i++){
 let x=-30+i*11+rand()*4,y=-1.1+rand()*.4,z=-100-rand()*8
 box(x,y,z,5,.5,3,steel)
 box(x,(y-.25-4.2)/2,z,5,y+3.95,3,steel) // base from the slab bottom down to -4.2, not solid
}
for(let i=0;i<16;i++)foliage(-7.6+rand()*2.6,.05,-2-rand()*22,1,.74)
