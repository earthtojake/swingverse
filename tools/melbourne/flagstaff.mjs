// Supplemental garden data. gardens.mjs already includes whole paths.
import {readFileSync,writeFileSync} from 'node:fs'
import {split} from '../../src/melbourne/grade.js'
import gardens from '../../src/melbourne/gardens.json' with {type:'json'}
const read=i=>JSON.parse(readFileSync(process.argv[i])).features
function project([lon,lat]){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n].map(v=>Math.round(v*10)/10)
}
const treasury=process.argv[4]==='treasury'
const name=treasury?'treasuryGardens':'flagstaff'
const edges=treasury?
  [([x])=>x-46,([x])=>220-x,([,z])=>z+1190,([,z])=>-1007-z]:
  [([x])=>x+970,([x])=>-711-x,([,z])=>z-415,([,z])=>615-z]
const inside=p=>edges.every(f=>f(p)>=0)
const paths=[]
for(const {geometry:g} of read(2)){
  if(!g)continue
  for(const poly of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
    let ring=poly[0].slice(0,-1).map(project)
    // The main extract keeps all whole eastern paths, including cross streets.
    if(treasury&&ring.every(([x,z])=>x>=-745&&x<=330&&z>=-1190&&z<=-1002))continue
    if(ring.every(inside)||edges.some(f=>ring.every(p=>f(p)<0)))continue
    if(poly.length>1)throw Error('Inspect holes before clipping')
    for(const f of edges){
      if(ring.length<3)break
      ring=split(ring,f)[1]
    }
    if(ring.length>=3)paths.push([ring.flat().map(v=>Math.round(v*100)/100)])
  }
}
// Orient seats along the nearest footway edge and face the path.
const rings=[...gardens.paths,...paths].flat().filter(r=>inside(r.slice(0,2)))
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
const items=[]
for(const {geometry:g,properties:p} of read(3)){
  if(!g)continue
  const pos=project(g.coordinates)
  if(!inside(pos))continue
  const s=p.description
  const type=s.startsWith('Seat')?'seat':s.includes('Fountain')?'water':
    s.includes('Chess')?'chess':s.startsWith('Picnic')?'table':
    s.startsWith('Bollard')?'post':s.startsWith('Barbeque')?'grill':
    s.includes('Recycl')?'recycle':s.includes('Litter Bin')?'bin':null
  if(type)items.push([...pos,type,facing(...pos)])
}
if(!items.length||!paths.length)throw Error('Missing garden records')
const rows=a=>a.sort().map(r=>JSON.stringify(r)).join(',\n')
writeFileSync(new URL('../../src/melbourne/'+name+'.json',import.meta.url),
  '{"paths":[\n'+rows(paths)+'],\n"items":[\n'+rows(items)+']}\n')
console.log(paths.length,'clipped paths,',items.length,'fixtures')
