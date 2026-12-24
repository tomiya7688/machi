const normal=texture(256,256,(c,w)=>{
 for(let i=0;i<w;i++)for(let j=0;j<w;j++){
 const x=i*pi/128,z=j*pi/128
 c.fillStyle='rgb('+(128+22*sin(8*x+3*sin(4*z))+10*cos(31*x+z))+','+(128+22*sin(14*z+3*cos(5*x))+12*sin(36*z+9*x))+',250)'
 c.fillRect(i,j,1,1)
 }
})
normal.colorSpace=T.NoColorSpace;normal.wrapS=normal.wrapT=T.RepeatWrapping
// Sized to cover the island outline (world-island.js): x -1616..762, z -1998..2287. The wave noise uses world xz, so the look near the station is unchanged.
const water=new T.Water(new T.PlaneGeometry(2600,4400),{textureWidth:software?288:768,textureHeight:software?288:768,waterNormals:normal,sunDirection:sun.position.clone().normalize(),waterColor:0x1f3b3a,distortionScale:1.6,fog:true})
water.material.fragmentShader=water.material.fragmentShader.replace('vec3( 0.1 ) + reflectionSample * 0.9','vec3( 0.02,0.04,0.04 ) + reflectionSample * vec3(0.24,0.42,0.40)')
const WATER_Y=-1.8 // mean water height; the tide oscillates the actual water height around it (stage 1, relative)
// 30-minute tide (game seconds). Height = mean + amplitude*cos(2*pi*t/period), t=0 at high tide. Amplitude is an estimate.
const TIDE_PERIOD=1800,TIDE_AMP=1.325
let waterY=WATER_Y // current water height; updated every frame in game.js
function tideY(sec){return WATER_Y+TIDE_AMP*cos(2*pi*sec/TIDE_PERIOD)}
water.rotation.x=-pi/2;water.position.set(-427,WATER_Y,145);scene.add(water)
// Narrow, subtle shoreline foam (0.35 m) on the water side of each quay edge in QUAY (world-quay.js).
// The strips are moved every frame by game.js (foams[] y = waterY + .02).
const foamM=new T.MeshBasicMaterial({color:0xb8c6c0,transparent:true,opacity:.28,depthWrite:false})
const foams=[]
for(const [a,p,lo,hi,side] of QUAY){
 const len=hi-lo,c=(lo+hi)/2,off=-side*.175 // water lies on the opposite side of the land
 const f=new T.Mesh(a==='x'?new T.PlaneGeometry(.35,len):new T.PlaneGeometry(len,.35),foamM)
 f.rotation.x=-pi/2
 if(a==='x')f.position.set(p+off,WATER_Y+.02,c);else f.position.set(c,WATER_Y+.02,p+off)
 scene.add(f);foams.push(f)
}
// Reflection cost: three.js Water draws the scene a second time through a virtual camera that sees layer 0 only.
// Instanced batches of 40 triangles or fewer per instance (plant tufts and the batches built in world-flush.js) move to layer 1: the main camera also sees layer 1, so they still draw there, but the reflection pass skips them.
// On the boat they stay on layer 0, because from the water the tower reflection shows them clearly (measured: the tower's reflection shortens without them).
// The water itself and the foam strips stay on layer 0.
camera.layers.enable(1)
const reflSmall=[]
scene.traverse(o=>{
 if(!o.isInstancedMesh||o===water||o.material===foamM)return
 const g=o.geometry,n=g.index?g.index.count:g.attributes.position.count
 if(n/3<=40){o.layers.set(1);reflSmall.push(o)}
})
const waterBeforeRender=water.onBeforeRender
water.onBeforeRender=function(r,s,c){
 const L=boat.on?0:1
 for(const o of reflSmall)o.layers.set(L)
 waterBeforeRender.call(this,r,s,c)
}
