// Public footways and park trees from the City of Melbourne. The water
// geometry must be regenerated first if the projection or banks change.
import {readFileSync,writeFileSync} from 'node:fs'
import {bank,wet} from '../../src/melbourne/yarra.js'
function point([lon,lat]){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n].map(x=>Math.round(x*10)/10)
}
// Continue the canopy into the first block beyond the playable boundary.
function northernPark(x,z){
  return (x>=-970&&x<=-711&&z>=415&&z<=615)||
    (x>=-970&&x<=-711&&z>=-1190&&z<Math.min(-775,x+3))
}
const paths=[],trees=[]
for(const {geometry:g} of JSON.parse(readFileSync(process.argv[2])).features){
  if(!g)continue
  for(const poly of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
    const rings=poly.map(r=>r.slice(0,-1).map(point))
    if(rings[0].length<3||rings[0].some(([x,z])=>wet(x,z)||
      !(northernPark(x,z)||(x>=330&&x<=1190&&z>=-1020&&z<=-113)||(x>=-745&&x<=330&&z>=-1190&&z<=-1002))))continue
    paths.push(rings.map(r=>r.flat()))
  }
}
for(const p of JSON.parse(readFileSync(process.argv[3]))){
  if(p.located_in!=='Park')continue
  const [x,z]=point([p.longitude,p.latitude])
  const south=x>=500&&z< -323&&x>=bank(z,1)
  const north=x>=330&&z< -528&&x<=bank(z,0)
  const east=x>=-745&&x<=330&&z>=-1190&&z<=-1002
  if(!northernPark(x,z)&&!east&&(!(south||north)||z< -1020||x>1150))continue
  const r=Math.min(5,1.4+Math.sqrt(Math.max(0,+p.diameter_breast_height||0))*.32)
  trees.push([x,z,Math.round(r*10)/10,/palm/i.test(p.common_name)?1:0])
}
if(!trees.length||!paths.length)throw Error('Expected both footways and park trees')
const rows=data=>data.sort().map(r=>JSON.stringify(r)).join(',\n')
writeFileSync(new URL('../../src/melbourne/gardens.json',import.meta.url),
  '{"paths":[\n'+rows(paths)+'],\n"trees":[\n'+rows(trees)+']}\n')
console.log(paths.length,'footways,',trees.length,'trees')
