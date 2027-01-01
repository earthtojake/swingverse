// City of Melbourne street furniture inventory, Federation Square approaches.
import {readFileSync,writeFileSync} from 'node:fs'
const items=[]
for(const {geometry:g,properties:p} of JSON.parse(readFileSync(process.argv[2])).features){
  if(!g)continue
  const [lon,lat]=g.coordinates,e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  const [x,z]=[.341*e-.94*n+11,600-.94*e-.341*n].map(v=>Math.round(v*10)/10)
  if(x<=244||x>=399||z<=-525||z>=-309)continue
  const name=p.description??''
  if(name.startsWith('Security Bollard'))items.push([x,x>=310?Math.max(-311.8,z):z,'security',0])
  if(name.startsWith('Litter'))items.push([x,z,name.includes('Recycling')?'recycle':'bin',-1.571])
  // Three hoops on River Terrace intersect the new survey building.
  if(name.startsWith('Bicycle')&&x<375)items.push([x,z,'hoop',x<250?0:1.571])
}
items.sort(([x,z],[a,c])=>x-a||z-c)
if(items.length!==67)throw Error('Recheck Federation Square inventory: '+items.length)
writeFileSync(new URL('../../src/melbourne/fedFurniture.json',import.meta.url),JSON.stringify({items})+'\n')
