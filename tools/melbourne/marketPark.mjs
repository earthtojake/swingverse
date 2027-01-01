// Project the council's one-way Market Street segment, its footways
// and the fixtures on the approaches to Market Street Park.
import {readFileSync,writeFileSync} from 'node:fs'
const [roads,paths,furniture]=process.argv.slice(2)
const features=source=>JSON.parse(readFileSync(source)).features
function point([lon,lat]){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n].map(v=>+v.toFixed(2))
}
function outer({geometry:g}){
  const polygon=g.type==='MultiPolygon'?g.coordinates[0]:g.coordinates
  return polygon[0].map(point)
}
const road=outer(features(roads).find(f=>f.properties.segid==='20180'))
const footways=features(paths).filter(f=>['1387380','1387381'].includes(f.properties.str_id))
  .map(outer)
const items=[]
for(const {properties:p,geometry:g} of features(furniture)){
  if(!g)continue
  const [x,z]=point(g.coordinates)
  if(x<=16||x>=110||z<=283||z>=313)continue
  const kind={Seat:'bench',Bollard:'post','Bicycle Rails':'rail'}[p.type]
  if(kind)items.push([x,z,kind])
}
items.sort(([x,z],[a,b])=>x-a||z-b)
if(items.length!==19||footways.length!==2||road.length!==6)
  throw Error('Review Market Street street furniture and kerbs')
// Sample both ends just inside the intersection returns.
function section(x){
  const zs=[]
  for(const ring of [road,...footways])for(let i=1;i<ring.length;i++){
    const [a,u]=ring[i-1],[b,v]=ring[i]
    if((a>x)!==(b>x))zs.push(+(u+(v-u)*(x-a)/(b-a)).toFixed(2))
  }
  zs.sort((a,b)=>a-b)
  if(zs.length!==6||Math.abs(zs[0]-zs[1])>.1)throw Error('Review Market Street section '+x)
  return [x,zs[2],zs[3],zs[4],zs[5]]
}
const sections=[17,68.28,100].map(section)
writeFileSync(new URL('../../src/melbourne/marketPark.json',import.meta.url),
  JSON.stringify({sections,items})+'\n')
