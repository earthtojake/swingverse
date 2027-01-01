// Southern Cross. Council Footpaths (Bourke Street Bridge and its
// continuation) and Street Furniture (Spencer and Collins entrances).
import {readFileSync,writeFileSync} from 'node:fs'

const [ways,inventory]=process.argv.slice(2)
const round=v=>Math.round(v*100)/100
function point([lon,lat]){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [round(.341*e-.94*n+11),round(600-.94*e-.341*n)]
}
const ids=['RPSP1112672L2','RPSP1112671L2']
const rings=JSON.parse(readFileSync(ways)).features
  .filter(f=>ids.includes(f.properties.ext_id))
  .map(({geometry:g})=>(g.type==='MultiPolygon'?g.coordinates[0][0]:g.coordinates[0]).map(point))
if(rings.length!==2)throw Error('Check Bourke bridge footways')
// The southern edge steps in at 933.9, the northern edge at 938.1.
// Merge the diagonal join at 1008–1012, then clip at the playable limit.
const bridge=[],cuts=[878.25,933.9,938.1,1020]
for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],c=cuts[i],mid=(a+c)/2,edges=[]
  for(const points of rings)for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[u,v]=points[j]
    if((z>mid)!==(v>mid))edges.push(x+(u-x)*(mid-z)/(v-z))
  }
  if(edges.length!==2)throw Error('Check bridge section at '+mid)
  bridge.push([a,c,...edges.sort((a,b)=>a-b).map(round)])
}
const items=[]
for(const {geometry:g,properties:p} of JSON.parse(readFileSync(inventory)).features){
  if(!g)continue
  const [x,z]=point(g.coordinates),name=p.description??''
  if(name.endsWith('Southern Cross Station')&&name.startsWith('Security Bollard')){
    // The outlet centre occupies the last six points in this build.
    // Three eastern posts fall in the game's narrower Collins carriageway.
    // At each removable line, the end post coincides with the deck rail.
    if(z>1020||x> -9||x< -259.5||z>888&&x< -14.4)continue
    // Keep the short row around the corner inside the road's kerb.
    items.push([Math.min(x,-9.8),z,name.includes('Removable')?'socket':'post'])
    continue
  }
  if(x<=-246.6||x>=-9||z<=872.9||z>=882)continue
  if(name.startsWith('Bicycle Rails'))items.push([x,z,'hoop'])
  if(name.startsWith('Seat'))items.push([x,z,'seat'])
  if(name.startsWith('Information Pillar'))items.push([x,z,'info'])
  // Both bins at each location have the same survey point.
  if(name.startsWith('Litter'))items.push([x,z,name.includes('Recycling')?'recycle':'bin'])
}
items.sort(([x,z,t],[a,c,u])=>x-a||z-c||t.localeCompare(u))
if(items.length!==112)throw Error('Review station furniture: '+items.length)
writeFileSync(new URL('../../src/melbourne/stationCourt.json',import.meta.url),JSON.stringify({bridge,items})+'\n')
