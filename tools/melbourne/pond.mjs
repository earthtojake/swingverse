// Vicmap Hydro Water Area Polygon. Select by persistent feature ID.
import {readFileSync,writeFileSync} from 'node:fs'
const {features}=JSON.parse(readFileSync(process.argv[2]))
const victoria=process.argv.includes('--victoria')
const pond=features.find(f=>f.properties.pfi===(victoria?8214145:8184169))
if(pond?.geometry.type!=='Polygon'||pond.properties.feature_type_code!=='wb_lake')
  throw Error('Expected ornamental lake in '+(victoria?'Queen Victoria':'Treasury')+' Gardens')
const ring=pond.geometry.coordinates[0].slice(0,-1).flatMap(([lon,lat])=>{
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n].map(x=>+x.toFixed(2))
})
if(victoria){
  if(ring.length<20||ring.some((n,i)=>i%2?n< -516||n> -450:n<780||n>833))
    throw Error('Check Queen Victoria Gardens basin extent')
}else if(ring.length<30||ring.some((n,i)=>i%2?n< -1200||n> -1135:n<92||n>131))
  throw Error('Check basin extent against terrain grid')
writeFileSync(new URL(victoria?'../../src/melbourne/victoriaLake.json':'../../src/melbourne/pond.json',import.meta.url),JSON.stringify(ring)+'\n')
