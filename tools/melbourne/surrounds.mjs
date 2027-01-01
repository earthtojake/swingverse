// One inexpensive envelope per outlying structure, derived from the same
// City of Melbourne footprint export. No collision outside the play limits.
import {detailed} from './bounds.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {area,grain} from '../../src/island/polygon.js'
const groups=new Map()
for(const {geometry:g,properties:p} of JSON.parse(readFileSync(process.argv[2])).features){
  if(!g)continue
  const height=p.footprint_max_elevation-p.structure_min_elevation
  if(!(height>6))continue
  for(const poly of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
    const points=poly[0].slice(0,-1).map(([lon,lat])=>{
      const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
      return [.341*e-.94*n+11,600-.94*e-.341*n]
    })
    const [x,z]=points[0]
    if(detailed(points,p))continue
    if(Math.hypot(x,z)>2550||points.length<3)continue
    const ring=points.flat(),size=Math.abs(area(ring))
    if(size<100)continue
    const score=size**.45*height,key=p.structure_id
    if(groups.has(key)&&groups.get(key).score>=score)continue
    const yaw=-grain(ring),c=Math.cos(yaw),s=Math.sin(yaw)
    const u=points.map(([a,b])=>a*c-b*s),v=points.map(([a,b])=>a*s+b*c)
    const min=Math.min(...u),max=Math.max(...u),l=Math.min(...v),r=Math.max(...v)
    const w=max-min,d=r-l,a=(min+max)/2,b=(l+r)/2
    const cx=a*c+b*s,cz=b*c-a*s
    if(w*d>size*2.6||w>205||d>205)continue
    if(cx+Math.abs(c*w/2)+Math.abs(s*d/2)>-750&&cx-Math.abs(c*w/2)-Math.abs(s*d/2)<1105&&
      cz+Math.abs(s*w/2)+Math.abs(c*d/2)>-1195&&cz-Math.abs(s*w/2)-Math.abs(c*d/2)<995)continue
    groups.set(key,{score,row:[cx,cz,w,d,height,yaw].map((n,i)=>+n.toFixed(i===5?3:1))})
  }
}
const rows=[...groups.values()].sort((a,b)=>b.score-a.score).map(a=>a.row)
if(!rows.length)throw Error('Missing outer buildings')
writeFileSync(new URL('../../src/melbourne/surrounds.json',import.meta.url),'[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n')
console.log(rows.length,'outlying structures')
