// Two City of Melbourne 2023 hotel structures and the public footway
// around the curved frontage. Keep the two structures on one local datum.
import {readFileSync,writeFileSync} from 'node:fs'
import {simplify} from '../../src/island/polygon.js'

const [buildings,paths]=process.argv.slice(2)
const round=v=>Math.round(100*v)/100
function local([lon,lat]){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [round(.341*e-.94*n+11),round(600-.94*e-.341*n)]
}
function ring(g){
  return (g.type==='MultiPolygon'?g.coordinates[0]:g.coordinates)[0].slice(0,-1).map(local)
}
const shapes=JSON.parse(readFileSync(buildings)).features.filter(({properties:p})=>
  ['816896','816897'].includes(p.structure_id))
const datum=Math.min(...shapes.map(f=>f.properties.structure_min_elevation))
const tiers={}
for(const {properties:p,geometry:g} of shapes){
  // The smaller structure starts at the podium of the riverfront wing.
  tiers[p.objectid]=[round(p.footprint_min_elevation-datum),round(p.footprint_max_elevation-datum),
    simplify(ring(g).flat(),.056)]
}
if(Object.keys(tiers).length!==14||tiers[28]?.[1]!==44.2||tiers[33]?.[1]!==51.1||tiers[230]?.[0]!==4.5)
  throw Error('Review hotel wings, service tower and pool heights')

// Sample the ends of each outer bay and both sides of the courtyard
// along the actual curved edges of the upper floor.
const outline=ring(shapes.find(f=>f.properties.objectid==='28').geometry)
function bays(start,end,count){
  const points=outline.concat(outline).slice(start,end+1),dist=[0]
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i]
    dist.push(dist[i-1]+Math.hypot(u-x,v-z))
  }
  return Array.from({length:count+1},(_,i)=>{
    const d=dist.at(-1)*(i/count),j=Math.max(1,dist.findIndex(t=>t>=d))
    const f=(d-dist[j-1])/(dist[j]-dist[j-1])
    return points[j-1].map((a,k)=>round(a+(points[j][k]-a)*f))
  })
}
const wings=[bays(214,outline.length+20,14),bays(85,110,14),bays(24,80,22)]
if(outline.length!==219||wings[0][0][0]!==432.69||wings[1].at(-1)[1]!==932.65)
  throw Error('Review wing endpoints '+[outline.length,wings[0][0],wings[1].at(-1)])

const footway=JSON.parse(readFileSync(paths)).features.find(f=>f.properties.str_id==='1556127')
if(!footway)throw Error('Missing North Wharf footway FP00000153')
const walk=ring(footway.geometry),rim=[]
for(let z=889;z<=961;z+=2){
  const xs=[]
  for(let i=0;i<walk.length;i++){
    const [x,a]=walk[i],[u,c]=walk[(i+1)%walk.length]
    if(Math.min(a,c)<=z&&Math.max(a,c)>z)xs.push(x+(u-x)*(z-a)/(c-a))
  }
  if(!xs.length)throw Error('Review hotel footway at '+z)
  rim.push([round(Math.max(...xs)),z])
}
writeFileSync(new URL('../../src/melbourne/crowne.json',import.meta.url),JSON.stringify({tiers,wings,rim})+'\n')
