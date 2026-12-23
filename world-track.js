// A century of overgrowth: ground cover on every floor, vines on walls, trees through the roof.
const G=software?.5:1
// Track bed: ballast, two rails and sleepers. Plants and rubble keep clear of the rails.
// Gauge 1,067 mm (rail centre spacing 1.067 m), centred on the 6.7 m bed centre. Track bed TRACK unchanged.
const RAILS=[6.7-.5335,6.7+.5335], TRACK=[3.9,9.1]
// Platform 1 track under the train: centre -5.6 (train centre), gauge 1.067 m. Rail top at y -.5, just under the car floor (bottom -.46).
const TRACK1=[-5.6-.5335,-5.6+.5335]
const onTrack=x=>(x>TRACK[0]&&x<TRACK[1])||(x>TRACK1[0]-.6&&x<TRACK1[1]+.6)
const soilRects=[] // [x0,x1,z0,z1] of soil areas: the only places where plant roots may reach below ground
box(6.5,-.22,-38,5.4,.44,78,0x2e3432)
soilRects.push([3.8,9.2,-77,1]) // ballast bed: soil, so roots may reach into it
// Sleepers are solid for roots and stems only (AABB in `solids`), not walls, so the player is not blocked by them.
for(let z=-76;z<=0;z+=.6){box(6.7,.02,z,3.4,.1,.26,0x4a3a2c);solids.push({x0:5,x1:8.4,y0:-.03,y1:.07,z0:z-.13,z1:z+.13})}
// Rail steel: a cooler, slightly lighter grey-blue than the shared `steel`, with a thin pale strip on the rail head (estimate).
// The strip is not a solid and sits on the head top (y .23), so the rail's position and solid box are unchanged.
const railSteel=0xa3b8c2,railHead=0xd8e8ee
for(const rx of RAILS)box(rx,.15,-38,.07,.16,78,railSteel,true)  // rail foot sits on the sleeper top (y=.07)
for(const rx of RAILS)box(rx,.2325,-38,.03,.005,78,railHead)
box(-5.7,-1.15,-40,3.4,.8,80,0x2e3432)
for(const rx of TRACK1){box(rx,-.58,-40,.07,.16,80,railSteel,true);box(rx,-.5,-40,.03,.005,80,railHead)}
for(let z=-80;z<=0;z+=.6)box(-5.6,-.7,z,2.4,.1,.26,0x4a3a2c)
// A plant base must not sit inside a solid that rises above it (pillars, sleepers above the base, walls). Plants never pass through solids.
function clearOfSolids(x,y,z,r){
 return !solids.some(o=>o.y1>y+.02&&o.y0<y+3&&x>o.x0-r&&x<o.x1+r&&z>o.z0-r&&z<o.z1+r)
}
// Ground footprint without the height branches of floor() in game.js (world.js loads first, so floor() is not defined yet).
// Plants with a base outside this footprint would stand on water and are removed in the flush step.
// The ballast-bed band is kept: the bed is real ground in world.js (soilRects). floor() in game.js omits it, which is a gap there.
function groundAt(X,Z){
 if(Z<0&&Z>-77.65&&(Math.abs(X)<3.85||X>=3.8&&X<=9.2||X>9.2&&X<14.7))return true
 if(X>-7&&X<=-3.85&&Z<-3&&Z>-75)return true
 if(Z>=0&&Z<14&&X>-6.7&&X<14.7||Z>=14&&Z<41.5&&Math.abs(X)<=17)return true
 if(X<-17&&X>=-37&&(Math.abs(Z-28)<2.8||Math.abs(Z-22)<2.26||Math.abs(Z-34)<2.26))return true
 if(X<-37&&X>=-71&&Z>-8.6&&Z<64.6)return true
 if(X<-71&&X>-98.59&&(Math.abs(Z+1)<6.65||Math.abs(Z-57)<6.65))return true
 if(X<-71&&X>=-89&&Z>6.4&&Z<49.6||X<-89&&X>-238.6&&Math.abs(Z-28)<6.65)return true
 return false
}
function overgrow(x0,x1,z0,z1,y,n,s=1){
 for(let i=0;i<n*G;i++){ const x=x0+rand()*(x1-x0); if(onTrack(x)&&rand()<.97)continue; const z=z0+rand()*(z1-z0); const sz=s*(.6+rand()*1.2); if(!clearOfSolids(x,y,z,.3*sz))continue; foliage(x,y,z,sz,s*(.5+rand()*.9),false,2) }
}
// Concourse floor cracks: dark strips pushed onto the shared `cracks` list (world-platform.js). crackPlant (world-roots.js) grows plants only inside them, so no tuft stands on bare concrete.
for(let i=0;i<40;i++){
 const w=.05+rand()*.15,l=1+rand()*2.2,x=-68+rand()*26,z=-2+rand()*58
 box(x,.005,z,w,.012,l,0x2b302d)
 cracks.push([x-w/2,x+w/2,z-l/2,z+l/2])
}
