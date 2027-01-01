// City street furniture export. Use local garden paths to orient the seats.
import {readFileSync,writeFileSync} from 'node:fs'
import {bank} from '../../src/melbourne/yarra.js'
import {railFloor} from '../../src/melbourne/cutting.js'
import gardens from '../../src/melbourne/gardens.json' with {type:'json'}

const rings=gardens.paths.flat().filter(r=>r.some((x,i)=>i%2===0&&x>365&&r[i+1]<-340))
function facing(x,z){
  let best=Infinity,yaw
  for(const r of rings)for(let i=0;i<r.length;i+=2){
    const a=r[i],b=r[i+1],u=r[(i+2)%r.length]-a,v=r[(i+3)%r.length]-b
    if(u*u+v*v<.01)continue
    const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    const dx=a+t*u-x,dz=b+t*v-z,d=Math.hypot(dx,dz)
    if(d<best){
      best=d
      yaw=Math.atan2(-v,u)+(dz*u-dx*v<0?Math.PI:0)
    }
  }
  return Math.round(yaw*1000)/1000
}
function fixture(s){
  if(s.startsWith('Seat'))return s.includes('Platform')?'platform':'seat'
  if(s.startsWith('Bicycle Rails'))return 'hoop'
  if(s.startsWith('Security'))return 'security'
  if(s.startsWith('Bollard'))return /Wooden|Timber/.test(s)?'woodPost':'post'
  if(s.includes('Bottle Refill'))return 'water'
  if(s.startsWith('Picnic'))return 'table'
  if(s.startsWith('Barbeque'))return 'grill'
  if(s.startsWith('Litter'))return s.includes('Recycl')?'recycle':'bin'
}
const items=[]
for(const {geometry:g,properties:p} of JSON.parse(readFileSync(process.argv[2])).features){
  const s=p.description
  if(!g||!s?.includes('Birrarung Marr'))continue
  const [lon,lat]=g.coordinates,e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  const [x,z]=[.341*e-.94*n+11,600-.94*e-.341*n].map(v=>Math.round(v*10)/10)
  const type=fixture(s)
  if(!type||x>bank(z,0)-1.3||railFloor(x,z)!==undefined)continue
  const yaw=facing(x,z)+(type==='hoop'?Math.PI/2:0)
  items.push([x,z,type,Math.round(yaw*1000)/1000])
}
// Surveyed bin centres at the steps are closer than the bin lids.
for(const row of items)if(row[0]===496.9&&row[1]===-638.4&&row[2]==='recycle'){
  row[0]=497.12
  row[1]=-638.75
}
// Shared grill model is wider than the accessible single hotplates.
// Place its long edge parallel to the closest table and leave a standing bay.
for(const grill of items)if(grill[2]==='grill'){
  const distance=([x,z])=>Math.hypot(x-grill[0],z-grill[1])
  const table=items.filter(p=>p[2]==='table').sort((a,b)=>distance(a)-distance(b))[0]
  const scale=2.5/distance(table)
  if(scale<=1)continue
  grill[3]=Math.round(Math.atan2(grill[0]-table[0],grill[1]-table[1])*1000)/1000
  table[3]=grill[3]
  for(const i of [0,1])grill[i]=Math.round(100*(table[i]+scale*(grill[i]-table[i])))/100
}
items.sort(([x,z],[u,v])=>x-u||z-v)
if(!items.length)throw Error('Missing Birrarung Marr fixtures')
writeFileSync(new URL('../../src/melbourne/birrarung.json',import.meta.url),
  '{"items":[\n'+items.map(r=>JSON.stringify(r)).join(',\n')+']}\n')
console.log(items.length,'fixtures')
