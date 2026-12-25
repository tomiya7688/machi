finishPass() // world-materials.js: indoor pieces get their stone, wood, brass and leather
function plantFree(m,bb){
 const P=[bb.min,bb.max], e=m.elements; let mnx=1e9,mny=1e9,mnz=1e9,mxx=-1e9,mxy=-1e9,mxz=-1e9
 for(const X of [0,1])for(const Y of [0,1])for(const Z of [0,1]){
  const px=P[X].x,py=P[Y].y,pz=P[Z].z
  const x=e[0]*px+e[4]*py+e[8]*pz+e[12], y=e[1]*px+e[5]*py+e[9]*pz+e[13], z=e[2]*px+e[6]*py+e[10]*pz+e[14]
  mnx=Math.min(mnx,x);mny=Math.min(mny,y);mnz=Math.min(mnz,z);mxx=Math.max(mxx,x);mxy=Math.max(mxy,y);mxz=Math.max(mxz,z)
 }
 return !solids.some(o=>o.y1>mny+.02&&o.y0<mxy&&o.x0<mxx&&o.x1>mnx&&o.z0<mxz&&o.z1>mnz)
}
// Vertex check: a plant is dropped if any of its vertices lies inside an axis-aligned, non-plant instance taller than 3 cm,
// with a 2 cm inset on every side (so surface contact is allowed). Rotated instances are skipped (their bounding box is too loose).
// Soil pads under clumps are too thin to count.
const pvGrid=new Map(), pvBoxes=[], pvVerts=new Map()
for(const {k,mat,items} of batches.values()){ if(mat.alphaTest>0)continue
 const g=shapes[k===cylLow?1:k]; g.computeBoundingBox(); const P=g.boundingBox
 for(const [m] of items){ const e=m.elements
  if(Math.abs(e[1])+Math.abs(e[2])+Math.abs(e[4])+Math.abs(e[6])+Math.abs(e[8])+Math.abs(e[9])>1e-6)continue
  const xa=e[12]+e[0]*P.min.x, xb=e[12]+e[0]*P.max.x, ya=e[13]+e[5]*P.min.y, yb=e[13]+e[5]*P.max.y, za=e[14]+e[10]*P.min.z, zb=e[14]+e[10]*P.max.z
  const b=[Math.min(xa,xb),Math.max(xa,xb),Math.min(ya,yb),Math.max(ya,yb),Math.min(za,zb),Math.max(za,zb)]
  if(b[3]-b[2]<.03)continue
  const i=pvBoxes.push(b)-1
  for(let x=Math.floor(b[0]);x<=Math.floor(b[1]);x++)for(let z=Math.floor(b[4]);z<=Math.floor(b[5]);z++){const q=x+','+z; if(!pvGrid.has(q))pvGrid.set(q,[]); pvGrid.get(q).push(i)}
 } }
function vertsOf(k){ if(!pvVerts.has(k)){ const p=shapes[k===cylLow?1:k].attributes.position, a=new Float32Array(p.count*3); for(let j=0;j<p.count;j++){a[3*j]=p.getX(j);a[3*j+1]=p.getY(j);a[3*j+2]=p.getZ(j)} pvVerts.set(k,a) } return pvVerts.get(k) }
function plantInStruct(m,a){ const e=m.elements
 for(let j=0;j<a.length;j+=3){ const px=a[j],py=a[j+1],pz=a[j+2]
  const x=e[0]*px+e[4]*py+e[8]*pz+e[12], y=e[1]*px+e[5]*py+e[9]*pz+e[13], z=e[2]*px+e[6]*py+e[10]*pz+e[14]
  const l=pvGrid.get(Math.floor(x)+','+Math.floor(z)); if(!l)continue
  const inSoil=soilRects.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])
  for(const i of l){ const b=pvBoxes[i]; if(inSoil&&b[3]<=.12)continue; if(x>b[0]+.02&&x<b[1]-.02&&y>b[2]+.02&&y<b[3]-.02&&z>b[4]+.02&&z<b[5]-.02)return true } }
 return false }
for(const {k,mat,items,lod} of batches.values()){
 if(mat.alphaTest>0){ const g=shapes[k===cylLow?1:k]; g.computeBoundingBox(); for(let i=items.length-1;i>=0;i--) if(!plantFree(items[i][0],g.boundingBox)||trackGround(items[i][0])||plantInStruct(items[i][0],vertsOf(k))||(items[i][0].elements[13]<.5&&!groundAt(items[i][0].elements[12],items[i][0].elements[14])))items.splice(i,1) } // alphaTest is used only by the plant leaf materials
 const mesh=new T.InstancedMesh(shapes[k],mat,items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 mesh.castShadow=mat!==glass;mesh.receiveShadow=true;scene.add(mesh);cullBy(mesh)
 if(lod)Object.assign(mesh.userData,lod)
}
batches.clear()
