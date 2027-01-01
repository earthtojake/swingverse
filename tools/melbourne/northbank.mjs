// Clip riverside footways against the same five-metre bank segments as
// the terrain. These are the paths omitted by the inland five-metre buffer.
import {readFileSync,writeFileSync} from 'node:fs'
import {ShapeUtils,Vector2} from 'three'
import {bank} from '../../src/melbourne/yarra.js'
import {split} from '../../src/melbourne/grade.js'
const read=i=>JSON.parse(readFileSync(process.argv[i]))
function point(lon,lat){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n]
}
const round=x=>Math.round(x*100)/100
const scar=[],wharf=[],trees=[],paths=[]
for(const p of read(2)){
  const group=p.name==='Scar - A Stolen Vision'?scar:p.name==='Constellation'?wharf:null
  if(group)group.push(point(p.co_ordinates.lon,p.co_ordinates.lat).map(round))
}
if(scar.length!==27||wharf.length!==5)throw Error('Review changed artwork survey')
for(const p of read(3)){
  if(p.located_in!=='Park')continue
  const [x,z]=point(p.longitude,p.latitude)
  if(!(z>319&&z<531&&x>260||z>649&&z<846&&x>310)||x>bank(z,0)+4)continue
  // Shoreline simplification leaves several river gums at the waterline.
  // Set them behind the shared path. Protect the sculpture footprints.
  const u=Math.min(x,bank(z,0)-5.4)
  if(scar.some(([a,c])=>Math.hypot(a-u,c-z)<.9))continue
  trees.push([round(u),round(z),round(Math.min(5,1.4+.32*Math.sqrt(Math.max(0,+p.diameter_breast_height||0)))),/gum|apple/i.test(p.common_name)?1:0])
}
for(const {geometry:g,properties:p} of read(4).features){
  if(!g||!/^Road Fo+tway$/.test(p.asset_type))continue
  for(const poly of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
    const rings=poly.map(r=>r.slice(0,-1).map(v=>new Vector2(...point(...v))))
    const [outer,...holes]=rings
    if(!outer.every(({x,y:z})=>x>=275&&(z>=315&&z<=511||z>=646&&z<=846))||
      !outer.some(({x,y:z})=>x>bank(z,0)-5))continue
    const faces=ShapeUtils.triangulateShape(outer,holes),points=rings.flat().map(q=>q.toArray())
    for(const face of faces){
      const tri=face.map(i=>points[i]),zs=tri.map(p=>p[1])
      for(let z=Math.floor(Math.min(...zs)/5)*5;z<Math.max(...zs);z+=5){
        let cell=split(tri,p=>z-p[1])[0]
        if(cell.length<3)continue
        cell=split(cell,p=>p[1]-z-5)[0]
        if(cell.length<3)continue
        cell=split(cell,p=>p[0]-bank(p[1],0)+.04)[0]
        if(cell.length>=3&&Math.abs(ShapeUtils.area(cell.map(q=>new Vector2(...q))))>.005)
          paths.push(cell.flat().map(round))
      }
    }
  }
}
if(!trees.length||!paths.length)throw Error('Missing north bank geometry')
const rows=group=>group.sort((a,b)=>a[1]-b[1]||a[0]-b[0]).map(r=>JSON.stringify(r)).join(',\n')
const groups={scar,wharf,trees,paths}
writeFileSync(new URL('../../src/melbourne/northbank.json',import.meta.url),
  '{\n'+Object.entries(groups).map(([k,g])=>'"'+k+'":[\n'+rows(g)+']').join(',\n')+'}\n')
console.log(trees.length,'park trees and',paths.length,'path faces')
