// Terminal 1, with arrival and departure halls stacked above one another.
const timber=0x865436,aluminium=0xa3b4b8
function seats(x,y,z,count){
 for(let j=0;j<count;j++){
 const Z=z+j*.78
 box(x,y+.43,Z,.56,.105,.73,0x416274,true)
 box(x-.27,y+.82,Z,.1,.76,.73,0x385465)
 box(x,y+.18875,Z,.08,.3775,.075,steel) // post top = cushion bottom (0.3775)
 box(x,y+.65,Z+.37,.52,.05,.045,aluminium)
 }
 box(x,y+.31,z+(count-1)*.39,.13,.1,count*.78,steel)
}
function caseAt(x,y,z,col){
 box(x,y+.32,z,.44,.6,.31,col,true)
 for(let s of [-1,1]){
 box(x+s*.142,y+.32,z,.024,.6,.32,dark)
 box(x+s*.07,y+.72,z,.016,.2,.016,steel)
 }
 box(x,y+.82,z,.16,.024,.03,dark)
}
function mullions(x,y,z,w,h,d){
 box(x,y+h/2,z,w,h,d,white,true,pane)
 box(x,y+.2,z,w+.045,.36,d+.045,steel)
 box(x,y+h,z,w+.045,.11,d+.045,frame)
 const n=Math.ceil(Math.max(w,d)/2)
 for(let i=0;i<=n;i++)box(x+(w>.2?w*(i/n-.5):0),y+h/2,z+(d>.2?d*(i/n-.5):0),.084,h,.084,aluminium)
}
// Glazed link above the access road. The centre path stays on 2F.
for(let z of [19,37])mullions(-27,0,z,20,9,.06)
for(let x=-36;x<-17;x+=2){
 box(x,9.1,28,.13,.22,18,frame)
 box(x,9.22,28,1.94,.055,18,white,false,glass)
}
for(let z of [-8.9])mullions(-54,0,z,34,14,.06)
// South glazed wall (z 64.9), cut for the pier doors in world-t1-gates.js: solid segments x -71..-68, -56..-48, -40..-37.
for(const [a,b] of [[-71,-68],[-56,-48],[-40,-37]])mullions((a+b)/2,0,64.9,b-a,14,.06)
for(let z of [5,51])mullions(-37,0,z,.06,14,27)
for(let z of [-2,10,20,36,46,58]){
 for(let x of [-42,-63]){
 piece(1,x,7,z,.71,14,.71,aluminium)
 walls.push([x-.63,x+.63,z-.63,z+.63,0,14])
 for(let s of [-1,1])beam(x,10.7,z,x,14.3,z+s*4,.21,white)
 for(let y of [.15,5.15,10.7])piece(1,x,y,z,.8,.23,.8,frame)
 }
}
// Arrival hall. Exit openings lead into the two baggage halls.
for(let z=-8;z<65;z+=2){
 if(Math.abs(z)<3||Math.abs(z-56)<3)continue
 box(-65,2.25,z,.18,4.5,2,Math.abs(z-28)<16?white:steel,true)
 box(-64.87,1.58,z,.09,1.49,1.89,0x253943)
}
// Apron causeway (tide-gated), from the hall door west to the aircraft apron. s = -X, metres from the station origin.
// The lowest deck point, -1.8, is 0.1 m above the island ground top (-1.9, world-island.js), so the deck never sinks into the ground.
// Closed (game.js floor() undefined) when the water reaches CAUSEWAY_LOW. Deck top: door strip 0 at s 98.59..99, descent 0.45 per m to s 103,
// flat trough s 103..105, rise 0.3 per m to the apron top -0.9 at s 108. Slopes are estimates. The step per 0.025 m sample is at most 0.011 m.
const CAUSEWAY_LOW=-1.8,CAUSEWAY_APRON=-.9
function causewayTop(s){return s<=99?0:s<=103?-.45*(s-99):s<=105?CAUSEWAY_LOW:s<=108?CAUSEWAY_LOW+(s-105)*.3:CAUSEWAY_APRON}
for(let i=0;i<42;i++){ // support boxes, 0.25 m each, from the deck down to the sea bed (-4.2); not solid
 const xc=-99.125-i*.25,top=causewayTop(-xc)
 box(xc,(top-4.2)/2,-1,.25,top+4.2,3,steel)
}
for(let z of [-1,57]){
 for(let level of [0,5])tiles(-85,level,z,28,14)
 for(let end of [z-7,z+7])mullions(-85.0275,0,end,27.875,10,.055)
 if(z===-1){ // door cut: Z -3..1 is open (walk opening Z -2.71..0.71 with the 0.29 margin)
 for(const zc of [-5.5,3.5]){ // glazed segments Z -8..-3 and Z 1..6
 box(-99,5,zc,.07,10,5,white,true,pane)
 box(-99,.2,zc,.115,.36,5.045,steel)
 box(-99,10,zc,.115,.11,5.045,frame)
 }
 for(const pz of [-8,-6,-4,2,4,6])box(-99,5,pz,.084,10,.084,aluminium) // posts -2 and 0 removed
 box(-99,9.25,-1,.07,1.5,4,steel) // header above the door, Y 8.5..10, not solid
 }else mullions(-99,0,z,.07,10,14)
 for(let x=-98;x<-71;x+=2){
 box(x,10.7,z,1.98,.14,14,white)
 box(x,10.46,z,.15,.33,14,steel)
 }
 for(let x of [-81,-92]){
 box(x,.32,z,3,.64,8,steel,true)
 box(x,.68,z,3.12,.12,8.15,aluminium)
 for(let j=-19;j<=19;j++)box(x,.77,z+j*.2,2.96,.06,.186,0x263334)
 box(x,.84,z,1.35,.14,6.22,steel)
 caseAt(x+.99,.8,z+1.9,0x9c4d32)
 caseAt(x-.98,.8,z-2,0x2c5963)
 }
 for(let x of [-78,-85,-92])for(let dz of [-5,1.5])seats(x,5,z+dz,5)
 for(let x of [-96,-75]){
 box(x,5.51,z-3,1,1.03,2,white,true)
 box(x,6.29,z-3,.11,.52,.86,dark)
 }
 for(let i=0;i<12;i++)foliage(-97+rand(),5.48,z-6+rand()*12,1.55,1.28)
 for(let dz of [-4.5,4.5]){
 box(-71,7.5,z+dz,.18,5,5,aluminium,true)
 box(-71,2.3,z+dz,.18,4.6,5,aluminium,true)
 }
}
for(let z of [6,16,34,44]){
 seats(-53,0,z,6);seats(-47,0,z,6)
 box(-58,.52,z,1.5,1.04,3,white,true)
 box(-58,1.425,z,.21,.77,1.24,dark)
}
for(let i=0;i<16;i++){
 const z=-7+i*4.6
 box(-54,4.41,z,33,.11,.27,aluminium)
 for(let x of [-59,-49,-39])box(x,4.33,z,2.4,.05,.32,white)
}
// Arrival hall canopy, ruined and dark. Design: inv/t1_design.md (sections 0 and 8). All sizes are estimates (推定) unless noted.
// Iron is a dark, muted grey-blue, so the canopy reads as old steel under a grey sky.
const canopyIron=0x59696e
// Local hash for this block. It does not use rand(), so the shared rand() sequence stays the same for the objects built after it.
const cnH=(a,b=0)=>{const v=Math.sin(a*91.7+b*47.3+5.9)*43758.5453;return v-Math.floor(v)}
// A plant mass rooted on the surface at y: leaf cards only, in dark muted tones. Cards are not rand()-based.
// mass() lives in world-t1-gates.js, which loads later, so this is a local copy with the same card layout.
const CANOPY_TONES=[0xffffff,0xc4cbc0,0x9ea99c,0x7f8b80]
function canopyMass(x,y,z,r,h){
 if(!plantClear(x,y,z,r,h))return
 const id=Math.round(x*7.3+z*13.1), n=Math.round(6+r*r*8+h*3)
 for(let i=0;i<n;i++){
  const a=i*2.399+id*.37, t=cnH(id,i), q=Math.sqrt(cnH(i,id+5))*r*(1-t*.55), s=.34+cnH(i+3,id)*.34
  piece(2,x+cos(a)*q,y+.12+t*h,z+sin(a)*q,s*1.25,s,1,CANOPY_TONES[(id+i)%4],leaves,new T.Quaternion().setFromEuler(new T.Euler(cnH(id+i,2)*1.6-.8,a+cnH(i,8),0,'YXZ')))
 }
}
// Lattice rafters along z, across x -69..-39 (30 m wide, estimate), 4 m pitch.
for(let z=-6;z<64;z+=4)box(-54,12.6,z,30,.22,.22,canopyIron)
// Diagonal braces in 8 m bays. Some bays have lost their brace (ruined): cnH < .3 leaves the bay open.
for(let x=-68;x<=-40;x+=4)for(let z=-6;z<64;z+=8){if(cnH(x,z)<.3)continue;beam(x,12.6,z,x+2,11.2,z+4,.1,canopyIron)}
// Purlins along z at 12.4 (estimate).
for(let x=-68;x<=-40;x+=4)box(x,12.4,28,.12,.12,72,canopyIron)
// Skylight band in four pieces (estimate: 6 m wide). The gaps are torn panels, where light and plants come in.
for(const [a,b] of [[-6,3],[9,21],[33,40],[52,62]])box(-54,12.75,(a+b)/2,6,.08,b-a,white,false,glass)
// Steel columns from the hall floor (y 5) up to the rafters (y 12.4): 0.5 m square (estimate). One column at x -42, z 30 is cut short, top y 9.6 (estimate).
// Not plant solids: a solid here would change plantClear() for the later foliage() calls and so the shared rand() sequence.
// They block the player through walls[] only, as the info-screen posts do.
for(const x of [-66,-42])for(const z of [-3,13,30,47]){
 const top=x===-42&&z===30?9.6:12.4
 box(x,(5+top)/2,z,.5,top-5,.5,canopyIron)
 walls.push([x-.25,x+.25,z-.25,z+.25,5,top])
}
// Plants rooted on surfaces: on the hall floor at cracks by the columns, and on the rafters over the torn panels (estimates).
canopyMass(-63.6,5,13,.9,1.1)
canopyMass(-43.5,5,-3,.8,1)
canopyMass(-54,12.71,6,.8,1.6)
canopyMass(-61,12.71,34,.9,1.4)
canopyMass(-46,12.71,54,1,1.8)
// Vine curtains hanging from the canopy edges, top y 12.5, drop about 3 m (estimate), in segments so some edges are bare.
for(const [z0,z1] of [[-6,14],[30,50]])vineRun(-68.8,z0,-68.8,z1,12.5,3.2,.3)
for(const [z0,z1] of [[-6,6],[22,40],[50,62]])vineRun(-39.2,z0,-39.2,z1,12.5,3,.3)
// Kiosk counters along the east glazing, after the reference photo's shop rows.
for(const z of [-2,2,52,60]){
 box(-40,5.6,z,2,1.2,2.4,white,true)
 box(-40,6.25,z,2.1,.1,2.5,0xb19777)
}
// Check-in islands, luggage scales and queue rails.
for(let side of [-1,1]){
 for(let j=0;j<4;j++){
 const z=28+side*(12+j*6.6)
 for(let k=0;k<5;k++){
 const x=-50-k*2.32
 // The first unit of the row at z 16 and z 40 stands under the info-screen posts (x -50.1, z ±2 from the screen centre).
 // It is moved 0.72 m out along z, so its counter, monitor and hangers touch the posts and frame without penetrating them.
 const zz=z+(k===0&&j===0?side*.72:0)
 box(x,5.56,zz,1.42,1.12,1.12,white,true)
 box(x,6.14,zz,1.54,.09,1.28,0xb19777)
 box(x,5.7,zz-side*.578,1.32,.45,.04,0x28587a)
 box(x-1.14,5.17,zz,.78,.34,1.15,dark,true)
 for(let r=-4;r<=4;r++)box(x-1.14,5.36,zz+r*.122,.75,.025,.09,aluminium)
 box(x,6.34,zz,.1,.42,.08,frame)
 box(x,6.57,zz,.69,.4,.07,dark)
 box(x,7.92,zz,1.51,.87,.12,frame)
 box(x,7.92,zz-side*.07,1.43,.78,.04,0x192c34)
 for(let dx of [-.5,.5])beam(x+dx,8.35,zz,x+dx,8.7,zz,.032,steel)
 }
 box(-54.6,8.74,z,12.2,.26,1.93,white)
 for(let x of [-61,-49])box(x,6.88,z,.15,3.76,.15,steel,true)
 for(let k=0;k<3;k++){
 let X=-45-k*1.15
 for(let s of [-1,1]){
 piece(1,X,5.46,z+s*1.65,.068,.92,.068,aluminium)
 piece(1,X,5.05,z+s*1.65,.34,.08,.34,dark)
 }
 box(X,5.82,z,.034,.085,3.3,0x315675,true)
 }
 }
 tree(-40,5,28+side*19,6)
 caseAt(-49,5,28+side*14,0x975237)
}
// Central flight information screens on a steel support.
for(let z of [18,38]){
 // The screen frame hangs just under the canopy fascia (underside y 8.61). Its underside (y 7.46) is above a walker's eye (about 6.63),
 // so the board never fills the view; two posts from the floor carry it. Size is an estimate (推定).
 // North post under the frame; south post against the frame's end, clear of the walker standing under that end.
 // Mirrored for z 38, so the post outside the frame is always on the side away from the check-in counters.
 const s=z<28?1:-1
 for(let [d,top] of [[-1.9*s,7.46],[2.18*s,8.61]]){
  box(-50.1,(5+top)/2,z+d,.16,top-5,.16,steel)
  walls.push([-50.1-.08-.29,-50.1+.08+.29,z+d-.08-.29,z+d+.08+.29,5,top]) // posts block the player only (not a plant solid)
 }
 box(-50.1,8.035,z,.16,1.15,4.2,frame)
 for(let d=-2;d<=2;d++)box(-50,8.035,z+d*.82,.04,.99,.78,0x11262c)
}
incline(-53,28,5,18,6)
for(let s of [-1,1]){
 beam(-53,5,28+s*3,-71,10,28+s*3,.36,aluminium)
 mullions(-71,5,28+s*12,.065,5,18)
}
// Structure beneath the upper retail gallery.
for(let z of [9,18,38,47]){
 for(let x of [-73,-87])piece(1,x,4.77,z,.85,9.54,.85,steel)
 box(-80,9.4,z,18,.45,.75,steel)
}
for(let z of [12,44])mullions(-71,0,z,.16,5,12)
mullions(-71,0,28,.16,5,20)
for(let z of [9,47]){
 for(let i=0;i<14;i++)foliage(-66-rand()*4,5.35,z+rand()*5,1.4,1.5)
}
for(let x of [-63,-42])for(let z of [10,46]){
 for(let i=0;i<8;i++)foliage(x+sin(i)*.6,5.35,z+cos(i)*.6,1,.9)
 foliage(x,12,z,2,4.7,true)
}
