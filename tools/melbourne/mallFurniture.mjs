// City of Melbourne street furniture and outdoor artworks, CC BY 4.0.
import {readFileSync,writeFileSync} from 'node:fs'
import {boarding} from '../../src/melbourne/tramStops.js'
import trees from '../../src/melbourne/trees.json' with {type:'json'}
import {bourkeTree} from '../../src/melbourne/avenueTrees.js'
const [furniture,art]=process.argv.slice(2)
function* mall(file){
  for(const {geometry:g,properties:p} of JSON.parse(readFileSync(file)).features){
    if(!g)continue
    const [lon,lat]=g.coordinates,e=(lon-144.957)*88040,n=(lat+37.81835)*111000
    const [x,z]=[.341*e-.94*n+11,600-.94*e-.341*n].map(v=>Math.round(v*10)/10)
    if(x> -247&&x< -217&&z> -285&&z< -77)yield [x,z,p]
  }
}
const purse=[...mall(art)].find(([,,p])=>p.name==='The Public Purse')?.slice(0,2)
if(!purse)throw Error('Missing Public Purse')
const trunks=trees.map(t=>bourkeTree(...t)).filter(t=>t&&t[1]> -285&&t[1]< -77)
const candidates=[]
for(const [x,z,{description:s}] of mall(furniture)){
  // The two shopfront crowd paths need clear aisles outside the plane trees.
  if(Math.abs(x+232)>9.7||Math.abs(x+232)<5)continue
  let kind,length=.34
  if(s.startsWith('Security'))kind='post'
  else if(s.includes('Seat - Stainless')){
    kind=s.includes('LED')?'bench':'chair'
    length=kind==='bench'?(s.includes('6m')?6:3):.67
  }else if(s.startsWith('Litter')){
    if(s.includes('Recycling'))continue // paired bin on the same point
    kind='bins'
    length=1.39
  }else if(s.startsWith('Drinking'))kind='tap'
  else if(s.startsWith('Floral Crate -')){kind='flowers';length=1.05}
  else continue
  // Leave the platform rail, tails of the ramps and tree trunks clear.
  if(boarding.some(p=>Math.abs(p.x-x)<2.1&&Math.abs(p.z-z)<p.length/2+2+length/2))continue
  if(Math.abs(x+232)>9&&Math.abs(z-Math.round(z/46)*46)<length/2+.26)continue
  if([...trunks,purse].some(([a,b])=>Math.abs(a-x)<.92&&Math.abs(b-z)<length/2+.78))continue
  candidates.push([x,z,kind,length])
}
const items=[]
for(const [x,z,kind,len] of candidates.sort(([x,z,k,l],[a,b,t,m])=>m-l||x-a||z-b)){
  if(items.some(([a,b,t,d])=>Math.abs(a-x)<.83&&Math.abs(b-z)<(d+len)/2+.1))continue
  items.push([x,z,kind,len])
}
console.log(Object.fromEntries(Object.entries(Object.groupBy(items,a=>a[2])).map(([k,a])=>[k,a.length])))
writeFileSync(new URL('../../src/melbourne/mallFurniture.json',import.meta.url),JSON.stringify({purse,items})+'\n')
