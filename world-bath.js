// 風の湯 (SOLA SPA 風の湯): the observation bath on the 4F Sky Deck, just south-west of Sky Town (world-skytown.js).
// Sources: scratchpad/ref/SOURCES-bath.md. Every size and position is an ESTIMATE (推定): no floor plan was available.
// Footprint X -120..-92, Z 35.25..49.75 (walls on the edge; the floor branch in game.js covers Z 34.5..49.5). Floor top y 10 (same as the deck and Sky Town).
// Walkable: game.js floor() returns 10 for this footprint; walls are the solid boxes below (box(..., true) adds them to walls and solids).
// Own hash (hsh) for placement; rand() is not called, so the shared sequence is unchanged. Loaded before world-floor.js and world-flush.js.
;(function(){
const hsh=i=>{const v=Math.sin(i*12.9898+78.233)*43758.5453;return v-Math.floor(v)}
const bathExt=[]                                   // extents of every bath box (for bathBox below)
const Y0=10,WY=13.55,CEIL=13.85                    // floor top, wall top, ceiling underside (estimates)
const PL=0x8f8b7e,CEIL_C=0x6f6d64,STONE_C=0xa29b8c,WOOD_C=0x7a563c,IRON_C=0x5b6a64,BRASS_C=0xb8a06a
// Box from its extents: x0..x1, y0..y1, z0..z1. solid adds the box to walls and solids.
// A solid is tagged bath:true, so the growth loops that spend rand draws per solid (world-growth.js) skip it and keep their sequence.
const B=(x0,x1,y0,y1,z0,z1,c,mat,solid=false)=>{box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c,solid,mat);bathExt.push([x0,x1,y0,y1,z0,z1]);if(solid)solids[solids.length-1].bath=true}
// Piers under the bath slab, the same form as the Sky Deck piers (world-skytown.js): 4 m spacing, from the slab bottom (9.4) to y -4 (estimate).
for(let x=-94;x>=-118;x-=4)for(const z of [37,47.5]){box(x,(9.4-4)/2,z,.9,9.4+4,.9,0x6f7470);bathExt.push([x-.45,x+.45,-4,9.4,z-.45,z+.45])}
// Slab: the floor of the bath, top at y 10.
B(-120,-92,9.4,Y0,35,49.5,STONE_C,MATS.stone)
// ---- Outer walls. West: a plinth and a glass wall toward the runway (the apron and runway lie west of the deck).
B(-120.25,-119.75,Y0,10.6,35.25,49.75,PL,MATS.stone,true)
for(const [z0,z1] of [[35.5,38.5],[38.5,41.5],[41.5,44.5],[44.5,47.5]])B(-120.25,-119.75,10.6,13.3,z0,z1,0xffffff,glass,true)
// The last bay has lost its glass (estimate): only the plinth and the frame remain, so the wind and the plants come in.
for(const z of [38.5,41.5,44.5,47.5])B(-120.2,-119.8,10.6,13.3,z-.05,z+.05,IRON_C,MATS.iron)
B(-120.25,-119.75,13.3,WY,35.25,49.75,IRON_C,MATS.iron)
// East: the entrance. A 3.5 m doorway at Z 36..39.5 opens onto the Sky Town strip (X -92..-89), which joins the town at Z 35..49.5.
B(-92.25,-91.75,Y0,WY,35.25,36,PL,MATS.lacquer,true)
B(-92.25,-91.75,Y0,WY,39.5,49.75,PL,MATS.lacquer,true)
B(-92.25,-91.75,12.3,12.6,36,39.5,WOOD_C,MATS.wood)
B(-120.25,-91.75,Y0,WY,49.25,49.75,PL,MATS.lacquer,true)    // south
// North: solid. The deck shopfronts (Z up to 34.5) close the veranda, so the bath is entered from the east.
B(-120.25,-92.25,Y0,WY,35.25,35.75,PL,MATS.lacquer,true)
// ---- Partitions. P1 splits the bath hall (west) from the changing room (east), with a 2 m opening at Z 41.5..43.5.
B(-107.25,-106.75,Y0,WY,35.25,41.5,PL,MATS.lacquer,true)
B(-107.25,-106.75,Y0,WY,43.5,49.75,PL,MATS.lacquer,true)
// P2 splits the lobby (north) from the changing room (south), with an opening at X -100.5..-95.75.
B(-107.25,-100.5,Y0,WY,39.75,40.25,PL,MATS.lacquer,true)
B(-95.75,-92.25,Y0,WY,39.75,40.25,PL,MATS.lacquer,true)
// ---- Lobby (X -107..-92, Z 35.75..39.75): reception counter and a bench.
B(-104.5,-103,Y0,11.1,36.2,38.6,WOOD_C,MATS.wood,true)
// ---- Changing room (X -107..-92, Z 40.25..49.25): eight lockers along the east wall, a bench in the middle.
for(let k=0;k<8;k++){
 const z0=40.5+k
 B(-92.9,-92.3,Y0,11.9,z0+.04,z0+.96,IRON_C,MATS.iron,true)
 B(-93.02,-92.9,11.2,11.4,z0+.4,z0+.6,BRASS_C,MATS.brass)
}
B(-100.2,-99.5,Y0,10.45,42,46,WOOD_C,MATS.wood,true)
// ---- Bath hall (X -120..-107, Z 35.75..49.25): two sunken tubs with stagnant water, and three wash stations on P1.
// Tub rims are solid; the water is a flat plane, so the plants in it are not taken out by world-flush's solid test.
const tub=(x0,x1,z0,z1)=>{
 B(x0,x1,Y0,10.6,z0,z0+.5,STONE_C,MATS.stone,true)
 B(x0,x1,Y0,10.6,z1-.5,z1,STONE_C,MATS.stone,true)
 B(x0,x0+.5,Y0,10.6,z0+.5,z1-.5,STONE_C,MATS.stone,true)
 B(x1-.5,x1,Y0,10.6,z0+.5,z1-.5,STONE_C,MATS.stone,true)
}
tub(-118,-113,37.5,40.5)
tub(-118,-113,43,45.5)
const waterM=new T.MeshStandardMaterial({color:0x2f3d3a,roughness:.12,metalness:0,transparent:true,opacity:.88,depthWrite:false,envMap:MATS.env,envMapIntensity:1})
for(const [z0,z1] of [[38,40],[43.5,45]]){
 const w=new T.Mesh(new T.PlaneGeometry(4,z1-z0),waterM)
 w.rotation.x=-Math.PI/2;w.position.set(-115.5,10.4,(z0+z1)/2);scene.add(w)
}
for(const [z0,z1] of [[36,37.4],[37.9,39.3],[45.8,47.2]]){
 B(-108.5,-107.5,Y0,10.95,z0,z1,STONE_C,MATS.stone,true)
 B(-110.1,-109.5,Y0,10.45,z0+.4,z0+1,WOOD_C,MATS.wood,true)
 B(-107.9,-107.5,10.95,11.25,(z0+z1)/2-.1,(z0+z1)/2+.1,BRASS_C,MATS.brass)
}
// Ceilings: the changing room and lobby are roofed; the bath hall has a hole over the tubs (X -118..-112, Z 39.5..44.5), so light and plants come in.
B(-107,-92,WY,CEIL,35.5,49.5,CEIL_C,MATS.lacquer)
B(-120,-107,WY,CEIL,35.5,39.5,CEIL_C,MATS.lacquer)
B(-120,-118,WY,CEIL,39.5,44.5,CEIL_C,MATS.lacquer)
B(-112,-107,WY,CEIL,39.5,44.5,CEIL_C,MATS.lacquer)
B(-120,-107,WY,CEIL,44.5,49.5,CEIL_C,MATS.lacquer)
// ---- Grass rooted in the tub basins (through the water) and in the cracks of the glass sill.
const grassAt=(x,z,yb,sz)=>piece(2,x,yb+sz/2,z,sz,sz,1,0xffffff,grass,new T.Quaternion().setFromEuler(new T.Euler(0,hsh(x*7+z)*6.283,0)))
for(let i=0;i<7;i++)grassAt(-117.2+hsh(i)*3.4,38.2+hsh(i+9)*1.6,Y0,.6)
for(let i=7;i<12;i++)grassAt(-117.2+hsh(i)*3.0,43.7+hsh(i+9)*1.2,Y0,.6)
for(let i=12;i<20;i++)grassAt(-119.6,35.9+hsh(i)*13,10.6,.5)
// ---- Entrance: a noren (indigo cloth) in the east doorway, and a sign on the lintel, facing the Sky Town strip.
const sg=texture(1024,200,(c,W,H)=>{
 c.fillStyle='#1f2d33';c.fillRect(0,0,W,H)
 c.textAlign='center';c.fillStyle='#e6dcc0';c.font='bold 120px sans-serif';c.fillText('風の湯',W/2,H*.64)
 c.font='40px sans-serif';c.fillStyle='#aab8b0';c.fillText('SOLA SPA',W/2,H*.92)
})
const sign=new T.Mesh(new T.PlaneGeometry(3.5,.8),new T.MeshBasicMaterial({map:sg,side:T.DoubleSide}))
sign.position.set(-91.6,13.1,37.75);sign.rotation.y=Math.PI/2;sign.userData.bath=true;scene.add(sign)
const nr=texture(512,200,(c,W,H)=>{
 c.fillStyle='#2c3b48';c.fillRect(0,0,W,H)
 for(let i=1;i<3;i++){c.fillStyle='#3a4c5a';c.fillRect(i*W/3-4,0,8,H)}
 c.textAlign='center';c.fillStyle='#e8dfc4';c.font='bold 96px sans-serif';c.fillText('湯',W/2,H*.7)
})
const noren=new T.Mesh(new T.PlaneGeometry(3.5,1.5),new T.MeshBasicMaterial({map:nr,side:T.DoubleSide}))
noren.position.set(-92,11.55,37.75);noren.rotation.y=Math.PI/2;noren.userData.bath=true;scene.add(noren)
// Sign and noren are plain planes outside the batches, so world-flush's finish pass does not touch them.
// Growth and floor cover (world-growth.js, world-floor.js) decide from the same geometry as before, with the bath left out
// (the bath solids and the bath's boxes are skipped there), so every other plant keeps its place. Plants that would stand in
// the bath are removed after their draws (world-growth.js, nearBath). window.bathBox tests a world-flush box [x0,x1,y0,y1,z0,z1].
window.bathBox=b=>bathExt.some(q=>Math.abs(b[0]-q[0])<.02&&Math.abs(b[1]-q[1])<.02&&Math.abs(b[2]-q[2])<.02&&Math.abs(b[3]-q[3])<.02&&Math.abs(b[4]-q[4])<.02&&Math.abs(b[5]-q[5])<.02)
window.nearBath=(x,y,z)=>x>-120.3&&x<-91.7&&z>35.0&&z<49.99&&y>9.4&&y<14
// Floor walkability for the game is set in game.js floor() (X -120..-89, Z 34.5..49.5, height 10).
})()
