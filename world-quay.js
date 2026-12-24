// Quay faces under the ground-level island land (floor() === 0), where the land borders open water.
// Edge list derived from a floor() sample on a 0.25 m grid in the running page (x -20..22, z -80..66; the elevated
// link bridge and ramps at x -37..-17 and the sky deck are excluded: they stand on piers, so no walls go under them).
// Each entry: [axis, line, from, to, land]. axis 'x': edge at x = line, spanning z from..to. axis 'z': edge at z = line, spanning x from..to.
// land: +1 if the land is on the larger side of the line, -1 if on the smaller side.
const QUAY=[
 ['x',-7,-75,-3,1],
 ['x',-6.75,0,14,1],
 ['x',-3.75,-77.75,-75,1],
 ['x',-3.75,-3,0,1],
 ['x',3.75,-77.75,0,-1],
 ['x',9.25,-77.75,0,1],
 ['x',14.75,-77.75,14,-1],
 ['x',17,14,41.5,-1],
 ['x',-17,14,19.75,1],
 ['x',-17,24.25,25.25,1],
 ['x',-17,30.75,31.75,1],
 ['x',-17,36.25,41.5,1],
 ['z',-77.75,-3.75,3.75,1],
 ['z',-77.75,9.25,14.75,1],
 ['z',-75,-7,-3.75,1],
 ['z',-3,-7,-3.75,-1],
 ['z',0,-6.75,-3.75,1],
 ['z',0,3.75,9.25,1],
 ['z',14,-17,-6.75,1],
 ['z',14,14.75,17,1],
 ['z',41.5,-17,17,-1]
]
// Wall: 0.6 m thick, inside the land (outer face 0.03 m into the land, so nothing protrudes into the water).
// Top 0.12 m below the floor surface (y 0), bottom at y -4.2, below the lowest tide (water -3.125).
const QUAY_TOP=-.12,QUAY_BOT=-4.2,QUAY_T=.6,QUAY_INSET=.03
const QUAY_C=0x46504d // dark muted concrete (kept above near-black under the dim hemisphere light)
for(const [a,p,lo,hi,side] of QUAY){
 const h=QUAY_TOP-QUAY_BOT,y=(QUAY_TOP+QUAY_BOT)/2,off=side*(QUAY_INSET+QUAY_T/2),len=hi-lo,c=(lo+hi)/2
 if(a==='x')box(p+off,y,c,QUAY_T,h,len,QUAY_C,false)
 else box(c,y,p+off,len,h,QUAY_T,QUAY_C,false)
}
// Ladders: a fixed rung ladder on the water face of each dock, bolted to the quay face (visual only; climbing is in game.js).
// Rails stand 0.2 m out from the face, rungs every 0.25 m from y 0 down to y -3. cx is the climbing position in front of the rails.
const LADDER_RUNG=.25
const LADDERS=[
 {face:-7,out:-1,z:-40,cx:-7.1,land:[-6.4,-40]},
 {face:14.75,out:1,z:-40,cx:14.85,land:[14.4,-40]}
]
const LADDER_C=0x2d3432,LADDER_R=0x4a4c44
for(const L of LADDERS){
 const {cx,z}=L
 for(const dz of [-.35,.35]){
  box(cx,-1.5,z+dz,.2,3,.06,LADDER_C) // rail
  for(const by of [-.3,-1.5,-2.7])box(L.face+L.out*.02,by,z+dz,.04,.1,.1,LADDER_C) // bracket bolted to the face
 }
 for(let k=0;k<=12;k++)box(cx,-k*LADDER_RUNG,z,.2,.03,.7,LADDER_R) // rung
}
// Quay-face detail (visual only): thin layers on the land side of each face, inside the 0.03 m wall setback.
// Each layer is 0.004 m thick at its own depth d, so no two layers share a plane (no z-fighting).
const FACE_T=.004
function faceBox(a,p,land,u0,u1,y0,y1,d,c){
 const o=land*d,h=y1-y0,y=(y0+y1)/2
 if(a==='x')box(p+o,y,(u0+u1)/2,FACE_T,h,u1-u0,c)
 else box((u0+u1)/2,y,p+o,u1-u0,h,FACE_T,c)
}
for(const [a,p,lo,hi,land] of QUAY){
 const fb=(u0,u1,y0,y1,c,d)=>faceBox(a,p,land,u0,u1,y0,y1,d,c)
 fb(lo,hi,-3.125,-.48,0x3b4541,.004) // wet band, darker than the wall
 fb(lo,hi,-.58,-.48,0x8e9893,.008) // high-water salt line (pale crust)
 fb(lo,hi,-3.15,-3.1,0x4f5c4d,.008) // low-water algae line
 for(const cy of [-1,-2,-3])fb(lo,hi,cy-.01,cy+.01,0x353d3a,.012) // horizontal courses
 for(let u=lo+2.4;u<hi-.3;u+=2.4){ // vertical joints every 2.4 m from the 'from' end
  fb(u-.08,u+.08,-.5,-.04,0x2f3a36,.016) // stain running down from the joint
  fb(u-.025,u+.025,-3.125,-.12,0x2b3230,.02) // recessed joint line
  fb(u-.06,u+.06,-.48,-.12,0x3a4a3c,.024) // dry moss in the joint, above the salt line
 }
}
