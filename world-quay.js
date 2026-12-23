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
