// Vicmap Transport TR_RAIL. The source represents routes, not individual
// rails. Keep the six continuous alignments heading towards Richmond.
import {readFileSync,writeFileSync} from 'node:fs'
const routes={
  lilydale:[10358036,24013608,24013607,24013545,24013546,24013527,24013520],
  waverley:[24013541,24013542,24013605,24013606,24013544,24013515],
  bairnsdale:[10358035,24013603,24013602,24013540,24013521],
  frankston:[24013538,24013600,24013601,24013539,24013525,25083195],
  yard:[10384156,10384160,24013599,24013537,25083194],
  sandringham:[24013535,5575213,24013614,24013534,10384161,10384162,24013518,24013512]
}
const lines=new Map(JSON.parse(readFileSync(process.argv[2])).features.map(f=>[f.properties.pfi,f.geometry.coordinates]))
function project([lon,lat]){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n].map(v=>+v.toFixed(2))
}
const output={}
for(const [name,ids] of Object.entries(routes)){
  const path=output[name]=[]
  for(const id of ids){
    const points=lines.get(id).map(project)
    if(points[0][1]<points.at(-1)[1])points.reverse()
    if(path.length&&Math.hypot(...points.shift().map((v,i)=>v-path.at(-1)[i]))>.1)throw Error('Gap at '+id)
    path.push(...points)
  }
  if(path.some((p,i)=>i&&path[i-1][1]<=p[1]))throw Error('Reversed segment '+name)
}
writeFileSync('src/melbourne/rail.json',JSON.stringify(output,null,0)+'\n')
