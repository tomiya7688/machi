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
// Depth and movement (estimates): short ripples crossing the long swell in drifting wind patches, calm mirror-like water between them,
// a dark deep body when seen from above, and a brighter broken sheen toward the grazing angle.
water.material.fragmentShader=water.material.fragmentShader
 .replace('vec3( 0.1 ) + reflectionSample * 0.9','vec3( 0.02,0.04,0.04 ) + reflectionSample * vec3(0.24,0.42,0.40)')
 .replace('vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );',`
 vec2 wp=worldPosition.xz;
 vec3 r1=texture2D(normalSampler,wp/13.0+vec2(time*.21,time*.13)).xyz*2.0-1.0;
 vec3 r2=texture2D(normalSampler,vec2(wp.y,-wp.x)/5.3-vec2(time*.34,-time*.17)).xyz*2.0-1.0;
 float patchy=texture2D(normalSampler,wp/vec2(173.0,61.0)+vec2(time*.012,time*.02)).x;
 float wind=smoothstep(.40,.60,patchy);
 vec2 fine=(r1.xy*.9+r2.xy*.6)*mix(.12,.55,wind)/(1.0+length(eye-worldPosition.xyz)*.012);
 vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) + vec3(fine.x,0.0,fine.y) );`)
 .replace('vec3 outgoingLight = albedo;',`
 float down=clamp(eyeDirection.y,0.0,1.0);
 vec3 outgoingLight = albedo*mix(1.0,.55,smoothstep(.05,.6,down))*mix(1.07,.86,wind);
 outgoingLight += waterColor*.18*down*texture2D(normalSampler,wp/41.0+noise.xz*.02).z*(1.0-wind*.5);`)
const WATER_Y=-1.8 // mean water height; the tide oscillates the actual water height around it (stage 1, relative)
// 30-minute tide (game seconds). Height = mean + amplitude*cos(2*pi*t/period), t=0 at high tide. Amplitude is an estimate.
const TIDE_PERIOD=1800,TIDE_AMP=1.325
let waterY=WATER_Y // current water height; updated every frame in game.js
function tideY(sec){return WATER_Y+TIDE_AMP*cos(2*pi*sec/TIDE_PERIOD)}
water.rotation.x=-pi/2;water.position.set(-427,WATER_Y,145);scene.add(water)
// Narrow, subtle shoreline foam (0.35 m) on the water side of each quay edge in QUAY (world-quay.js).
// The strips are moved every frame by game.js (foams[] y = waterY + .02).
// The foam is a ragged, broken line that slides slowly along the quay.
const foamMap=texture(64,512,(c,w,h)=>{
 let s=311
 const R=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
 for(let i=0;i<420;i++){c.fillStyle='rgba(255,255,255,'+(.12+R()*.6)+')';c.beginPath();c.ellipse(32+(R()-.5)*(R()*58),R()*h,1+R()*5,2+R()*12,0,0,6.283);c.fill()}
})
foamMap.wrapS=foamMap.wrapT=T.RepeatWrapping
const foamM=new T.MeshBasicMaterial({map:foamMap,color:0xb8c6c0,transparent:true,opacity:.55,depthWrite:false})
const foams=[]
for(const [a,p,lo,hi,side] of QUAY){
 const len=hi-lo,c=(lo+hi)/2,off=-side*.175 // water lies on the opposite side of the land
 const fg=new T.PlaneGeometry(.35,len),uv=fg.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*len/3)
 if(a!=='x')fg.rotateZ(pi/2)
 const f=new T.Mesh(fg,foamM)
 f.onBeforeRender=()=>{const t=performance.now()*.001;foamMap.offset.set(sin(t*.7)*.05,t*.012)}
 f.rotation.x=-pi/2
 if(a==='x')f.position.set(p+off,WATER_Y+.02,c);else f.position.set(c,WATER_Y+.02,p+off)
 scene.add(f);foams.push(f)
}
// Vines hang over the quay walls and the link deck toward the water (grown by world-growth.js).
{let s=907
 const R=()=>(s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296
 // Short patches, queued for world-growth.js, which hangs each vine from the wall or deck face it finds.
 const drape=(a,p,lo,hi,y)=>{for(let t=lo+R()*3;t<hi-.6;t+=3.5+R()*5){const e=Math.min(hi,t+.6+R()*1.6)
  plantReq.push({k:'curtain',x:a==='x'?p:t,z:a==='x'?t:p,x1:a==='x'?p:e,z1:a==='x'?e:p,y,len:.6+R()*.9,size:.34})}}
 for(const [a,p,lo,hi,side] of QUAY)drape(a,p-side*.03,lo,hi,-.13)
 for(const z of [24.97,31.03])drape('z',z,-37,-17,-.3)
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
