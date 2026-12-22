// Council street furniture in the Enterprize and Batman Park footprints.
// Keep the promenade open between the inner seating and outer pier posts.
import {readFileSync,writeFileSync} from 'node:fs'
import {bank} from '../../src/melbourne/yarra.js'
import survey from '../../src/melbourne/northbank.json' with {type:'json'}
const items=[],{features}=JSON.parse(readFileSync(process.argv[2]))
for(const {geometry:g,properties:p} of features){
  if(!g)continue
  const [lon,lat]=g.coordinates,e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  const x=.341*e-.94*n+11,z=600-.94*e-.341*n
  const edge=bank(z,0)
  if(!(z>325&&z<396&&x>291||z>412&&z<511&&x>263||z>650&&z<846&&x>329-.36*Math.max(0,z-770))||x>edge+.15)continue
  const s=p.description
  const kind=s.startsWith('Seat')?'seat':s.startsWith('Picnic')?'table':
    s.startsWith('Barbeque')?'grill':s.startsWith('Drinking Fountain')?'water':
    s.startsWith('Litter Bin')?s.includes('Recycl')?'recycle':'bin':
    s.includes('Wooden Pier')?'timber':s.includes('Metal Pier')?'mooring':
    s.startsWith('Bollard')?'post':null
  if(!kind)continue
  const pier=kind==='timber'||kind==='mooring'
  const u=Math.min(x,edge-(pier?.44:4.15))
  if(items.some(([a,b])=>Math.hypot(a-u,b-z)<.38))continue
  if([...survey.scar,...survey.wharf,...survey.trees].some(([a,b])=>Math.hypot(a-u,b-z)<(kind==='seat'||kind==='table'?1.33:.6)))continue
  const yaw=Math.PI/2-Math.atan((bank(z+2,0)-bank(z-2,0))/4)
  items.push([+u.toFixed(2),+z.toFixed(2),kind,+yaw.toFixed(3)])
}
items.sort((a,b)=>a[1]-b[1])
if(!items.length)throw Error('Missing quayside furniture')
console.log(items.length,Object.fromEntries(Object.entries(Object.groupBy(items,p=>p[2])).map(([key,rows])=>[key,rows.length])))
writeFileSync(new URL('../../src/melbourne/quay.json',import.meta.url),'[\n'+items.map(a=>JSON.stringify(a)).join(',\n')+']\n')

// Separate from the river edge furniture. These sit under the railway
// and must retain their survey positions even beyond the lawn boundary.
const racks=[]
for(const {geometry:g,properties:p} of features){
  if(!g||!p.description?.startsWith('Bicycle Rails'))continue
  const [lon,lat]=g.coordinates,e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  const x=.341*e-.94*n+11,z=600-.94*e-.341*n
  if(!(x>260&&x<387&&z>319&&z<531||x>260&&x<430&&z>649&&z<846))continue
  racks.push([+x.toFixed(2),+z.toFixed(2),p.description.includes('Hoop')?'hoop':'rail'])
}
racks.sort((a,b)=>a[1]-b[1])
if(racks.length!==29)throw Error('Review bicycle rail survey')
writeFileSync(new URL('../../src/melbourne/bicycleRails.json',import.meta.url),
  '[\n'+racks.map(a=>JSON.stringify(a)).join(',\n')+'\n]\n')
