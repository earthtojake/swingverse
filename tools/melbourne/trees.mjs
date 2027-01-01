// Same metric projection as the building extract. Store coordinates and a
// crown radius estimated from trunk diameter, not a surveyed canopy size.
import {readFileSync,writeFileSync} from 'node:fs'
const trees=[]
for(const p of JSON.parse(readFileSync(process.argv[2]))){
  const e=(p.longitude-144.957)*88040,n=(p.latitude+37.81835)*111000
  const x=.341*e-.94*n+11,z=600-.94*e-.341*n
  if(p.located_in!=='Street'||!(x>=-780&&x<=1150&&z> -1150&&z<1020))continue
  const r=Math.min(4.6,1.4+Math.sqrt(Math.max(0,+p.diameter_breast_height||0))*.32)
  trees.push([x,z,r].map(v=>Math.round(10*v)/10))
}
if(!trees.length)throw Error('No street trees in the map extent')
trees.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])
writeFileSync(new URL('../../src/melbourne/trees.json',import.meta.url),'[\n'+trees.map(t=>JSON.stringify(t)).join(',\n')+'\n]\n')
