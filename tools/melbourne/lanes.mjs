// City of Melbourne Road Segment. Main roads have their own street kit.
// Keep actual paved outlines, including the crooked and dead-end lanes.
import {readFileSync,writeFileSync} from 'node:fs'
const main=new Set(['Collins','Bourke','Lonsdale','La Trobe','Flinders','Spencer',
  'King','William','Queen','Elizabeth','Swanston','Russell','Exhibition','Spring'].map(s=>s+' Street'))
const asphalt=new Set(['Victoria Street','Victoria Parade','Wellington Parade','Nicholson Street',
  'Albert Street','MacArthur Street','Adderley Street','Treasury Place','St Andrews Place',
  'Flinders Lane','Little Collins Street','Little Bourke Street','Little Lonsdale Street'])
const rows=[]
for(const {geometry:g,properties:{streetname:name}} of JSON.parse(readFileSync(process.argv[2])).features){
  if(!name||!g||main.has(name)||name==='Southern Cross Railway')continue
  for(const poly of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
    const ring=poly[0].slice(0,-1).map(([lon,lat])=>{
      const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
      return [Math.round((.341*e-.94*n+11)*10)/10,Math.round((600-.94*e-.341*n)*10)/10]
    })
    // Keep complete outlines at the playable boundary, including approaches.
    if(ring.length<3||!ring.some(([x,z])=>x>=-745&&x<=240&&z>=-1190&&z<=1020))continue
    rows.push([asphalt.has(name)?1:0,name,ring.flat()])
  }
}
if(!rows.length)throw Error('No CBD lanes found')
writeFileSync(new URL('../../src/melbourne/lanes.json',import.meta.url),
  '[\n'+rows.sort().map(row=>JSON.stringify(row)).join(',\n')+'\n]\n')
console.log(rows.length,'segments',new Set(rows.map(r=>r[1])).size,'names')
