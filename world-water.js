const normal=texture(256,256,(c,w)=>{
 for(let i=0;i<w;i++)for(let j=0;j<w;j++){
 const x=i*pi/128,z=j*pi/128
 c.fillStyle='rgb('+(128+22*sin(8*x+3*sin(4*z))+10*cos(31*x+z))+','+(128+22*sin(14*z+3*cos(5*x))+12*sin(36*z+9*x))+',250)'
 c.fillRect(i,j,1,1)
 }
})
normal.colorSpace=T.NoColorSpace;normal.wrapS=normal.wrapT=T.RepeatWrapping
const water=new T.Water(new T.PlaneGeometry(740,740),{textureWidth:software?288:768,textureHeight:software?288:768,waterNormals:normal,sunDirection:sun.position.clone().normalize(),waterColor:0x1f3b3a,distortionScale:1.6,fog:true})
water.material.fragmentShader=water.material.fragmentShader.replace('vec3( 0.1 ) + reflectionSample * 0.9','vec3( 0.02,0.04,0.04 ) + reflectionSample * vec3(0.24,0.42,0.40)')
const WATER_Y=-1.8 // mean water height; the tide oscillates the actual water height around it (stage 1, relative)
// 30-minute tide (game seconds). Height = mean + amplitude*cos(2*pi*t/period), t=0 at high tide. Amplitude is an estimate.
const TIDE_PERIOD=1800,TIDE_AMP=1.325
let waterY=WATER_Y // current water height; updated every frame in game.js
function tideY(sec){return WATER_Y+TIDE_AMP*cos(2*pi*sec/TIDE_PERIOD)}
water.rotation.x=-pi/2;water.position.set(-90,WATER_Y,0);scene.add(water)
// Pale shoreline foam along the quay edge at the water line.
const foamM=new T.MeshBasicMaterial({color:0xcfd9d0,transparent:true,opacity:.5,depthWrite:false})
const foams=[]
for(const [x,w] of [[-5.5,3],[6.4,5.2]]){const f=new T.Mesh(new T.PlaneGeometry(w,89),foamM);f.rotation.x=-pi/2;f.position.set(x,WATER_Y+.02,-32.5);scene.add(f);foams.push(f)}
