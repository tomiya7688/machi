// ZA001 (Boeing 787-8, first airframe) inside the ruined Flight of Dreams (way/729350764, 24 m, 4 storeys).
// Loads after world-island.js: it reads ISLAND_* to check the copies in BLD_CLIP_ZONES (world-buildings.js).
// The airframe is the same builder as the outdoor aircraft (acAirframe in world-aircraft.js), with its own origin.
// Positions are ESTIMATES (推定): the interior layout is not sourced. Only the type, the indoor display and the 24 m height are sourced.
// Ground floor: y 0 inside the outline (zaFloorAt). Stage: a landing on the west side, y -0.15, reached only by boat near high tide.
// The upper storeys are not walkable (the player can reach only the ground floor).

// Copies must match the island file (ISLAND_BASIN and ISLAND_CHANNELS[0]).
{
 const same=(u,v)=>JSON.stringify(u)===JSON.stringify(v)
 if(!same(BLD_CLIP_ZONES[0],ISLAND_BASIN)||!same(BLD_CLIP_ZONES[1],ISLAND_CHANNELS[0]))console.warn('za001: BLD_CLIP_ZONES no longer matches ISLAND_BASIN / ISLAND_CHANNELS[0] (world-buildings.js)')
}

const ZA_BLD=BLD_DATA.find(b=>b.id==='way/729350764')
const ZA_DOOR=BLD_SPECIAL[ZA_BLD.id].door
const ZA_OUTLINE=bldClean(ZA_BLD.p)
const ZA_STAGE_Y=-.15  // stage top (estimate); the ground floor is at y 0, a step of .15 m (move() allows .25)
const ZA_STAGE_D=5 // stage depth out from the wall (estimate)
// The plane: nose +x, centre on the building's axis (x 80, z 490), its floor at y 0 (+0.9 m against the outdoor apron top -0.9).
// Fit check (scratchpad/inv/za001_fit.py): with a 2 m walkway the fuselage, wings and tails stay inside the outline.
const ZA_CX=80, ZA_CZ=490
acAirframe(ZA_CZ,ZA_CX,.9)
acMergeAll()
// Landing gear is solid for the player and for plants: one box per wheel pair (estimate, about 1.6 m square, 0 to 1.3 m high).
{
 const gx=ZA_CX+28.36-5, mx=ZA_CX+28.36-30
 for(const [x,z] of [[gx,ZA_CZ],[mx,ZA_CZ-2.6],[mx,ZA_CZ+2.6]]){
  walls.push([x-.8,x+.8,z-.8,z+.8,0,1.3])
  solids.push({x0:x-.8,x1:x+.8,y0:0,y1:1.3,z0:z-.8,z1:z+.8})
 }
}

// Door geometry on the west edge (a -> b). n is the outward normal, the same as bldBuild computes it.
const ZA_EA=ZA_DOOR.a, ZA_EB=ZA_DOOR.b
const ZA_EDX=ZA_EB[0]-ZA_EA[0], ZA_EDZ=ZA_EB[1]-ZA_EA[1], ZA_EL=Math.hypot(ZA_EDX,ZA_EDZ)
const ZA_SG=bldSign(ZA_OUTLINE)
const ZA_N=[ZA_SG*ZA_EDZ/ZA_EL,-ZA_SG*ZA_EDX/ZA_EL]
const ZA_D0=[ZA_EA[0]+ZA_EDX*ZA_DOOR.t0,ZA_EA[1]+ZA_EDZ*ZA_DOOR.t0]
const ZA_D1=[ZA_EA[0]+ZA_EDX*ZA_DOOR.t1,ZA_EA[1]+ZA_EDZ*ZA_DOOR.t1]
const ZA_DC=[(ZA_D0[0]+ZA_D1[0])/2,(ZA_D0[1]+ZA_D1[1])/2]
// The stage runs 1 m inside the outline as well, so the floor steps from 0 (inside) to -0.15 (stage) with no gap on the wall line.
const ZA_IN=1
const ZA_STAGE=[[ZA_D0[0]-ZA_N[0]*ZA_IN,ZA_D0[1]-ZA_N[1]*ZA_IN],[ZA_D1[0]-ZA_N[0]*ZA_IN,ZA_D1[1]-ZA_N[1]*ZA_IN],[ZA_D1[0]+ZA_N[0]*ZA_STAGE_D,ZA_D1[1]+ZA_N[1]*ZA_STAGE_D],[ZA_D0[0]+ZA_N[0]*ZA_STAGE_D,ZA_D0[1]+ZA_N[1]*ZA_STAGE_D]]
// Boat pier: the player lands at ZA_PIER.land (on the stage); the boat moors at ZA_PIER.water (on the water side, 1.6 m out from the stage edge).
const ZA_PIER={land:[ZA_DC[0]+ZA_N[0]*(ZA_STAGE_D-1.2),ZA_DC[1]+ZA_N[1]*(ZA_STAGE_D-1.2)],water:[ZA_DC[0]+ZA_N[0]*(ZA_STAGE_D+1.6),ZA_DC[1]+ZA_N[1]*(ZA_STAGE_D+1.6)]}

// Stage slab: a box from the sea bed (-4.2) to its top, rotated to the edge direction.
{
 const ux=ZA_EDX/ZA_EL,uz=ZA_EDZ/ZA_EL
 const w=ZA_EL*(ZA_DOOR.t1-ZA_DOOR.t0), D=ZA_STAGE_D+ZA_IN, cx=ZA_DC[0]+ZA_N[0]*(ZA_STAGE_D-ZA_IN)/2, cz=ZA_DC[1]+ZA_N[1]*(ZA_STAGE_D-ZA_IN)/2
 const q=new T.Quaternion().setFromAxisAngle(up,Math.atan2(-uz,ux))
 const top=ZA_STAGE_Y,bot=BLD_FOUND_Y
 piece(0,cx,(top+bot)/2,cz,w,top-bot,D,0x4b5450,metal,q)
}

function zaInStage(X,Z){
 const P=ZA_STAGE;let inside=false
 for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],zi=P[i][1],xj=P[j][0],zj=P[j][1];if((zi>Z)!==(zj>Z)&&X<(xj-xi)*(Z-zi)/(zj-zi)+xi)inside=!inside}
 return inside
}
// Floor height for floor() in game.js: the stage, the ground floor inside the outline, or undefined (no floor).
function zaFloorAt(X,Z){
 if(zaInStage(X,Z))return ZA_STAGE_Y
 if(bldInPoly(ZA_OUTLINE,X,Z))return 0
}
function zaInside(X,Z){ return bldInPoly(ZA_OUTLINE,X,Z) }
