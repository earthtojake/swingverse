// Crown 811161. Keep the surveyed outer edges on each side of the
// road reserve, closing them along the bend of the Kings Way viaduct.
import {readFileSync,writeFileSync} from 'node:fs'
import {area,simplify} from '../../src/island/polygon.js'
import {kPoint,kYaw,passageWidth,way,wayOffset} from '../../src/melbourne/kingsProfile.js'

const round=v=>Math.round(v*100)/100
function local([lon,lat]){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n]
}
const knots=[...way.map(([d])=>d),192,237].sort((a,b)=>a-b)
const sin=Math.sin(kYaw),cos=Math.cos(kYaw)
function bank(points,side){
  const du=points.map(([x,z])=>[(x-365)*sin+(z-634)*cos,(x-365)*cos-(z-634)*sin])
  const edge=d=>wayOffset(d)+side*passageWidth(d)
  const distance=([d,u])=>side*(u-edge(d))
  const start=du.findIndex(pt=>distance(pt)<0)
  if(start<0)throw Error('Missing Crown passage')
  const runs=[]
  let ring=[]
  for(let j=0;j<du.length;j++){
    const [a,l]=du[(start+j)%du.length],[b,r]=du[(start+j+1)%du.length]
    // Each of these intervals has a straight reserve boundary.
    const cuts=knots.map(d=>(d-a)/(b-a)).filter(t=>t>0&&t<1).sort((i,k)=>i-k)
    const at=t=>[a+t*(b-a),l+t*(r-l)]
    let prev=0
    for(const t of [...cuts,1]){
      const f=distance(at(prev)),g=distance(at(t))
      if((f>0)!==(g>0)){
        const [d]=at(prev+(t-prev)*f/(f-g))
        ring.push([d,edge(d)])
        if(g<=0){
          const first=ring[0][0]
          for(const u of d<first?knots:knots.slice().reverse()){
            if((u-d)*(u-first)<0)ring.push([u,edge(u)])
          }
          runs.push(ring.flatMap(([d,u])=>kPoint(d,u)))
          ring=[]
        }
      }
      if(g>0)ring.push(at(t))
      prev=t
    }
  }
  // Small detached tips of the projecting cornice lie inside the
  // thickness of the portal. Only the contiguous wall carries a roof.
  runs.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)))
  if(!runs.length||runs.slice(1).some(r=>Math.abs(area(r))>12))throw Error('Review Crown portal returns')
  return runs[0]
}

const tiers={}
for(const {geometry:g,properties:p} of JSON.parse(readFileSync(process.argv[2])).features){
  if(p.structure_id!=='811161')continue
  const id=+p.objectid
  // 10444–59 repeat parts of the upper decks at a different datum.
  // Merge adjacent podium levels whose external setbacks barely change.
  if(id<10460||[10467,10469,10470,10473].includes(id))continue
  const [polygon,...rest]=g.type==='MultiPolygon'?g.coordinates:[g.coordinates]
  if(rest.length||polygon.length!==1)throw Error('Review outline '+id)
  const ring=polygon[0].slice(0,-1).map(local)
  const bottom=round(p.footprint_min_elevation-p.structure_min_elevation)
  const top=round(p.footprint_max_elevation-p.structure_min_elevation)
  const tidy=r=>simplify(r,.14).map(round)
  if(bottom<15||id===10472){
    const halves=[-1,1].map(s=>tidy(bank(ring,s)))
    tiers[id]=[id===10468?4.5:id===10471?10:bottom,id===10495?4.5:id===10472?17.8:top,...halves]
    if(id===10472)tiers[id].push(tidy(ring.flat()))
  }else tiers[id]=[bottom,top,tidy(ring.flat())]
}
if(Object.keys(tiers).length!==32||tiers[10472].length!==5||tiers[10482][1]!==36||tiers[10479][1]!==30.4)
  throw Error('Review Crown podium and roofs')
writeFileSync(new URL('../../src/melbourne/crown.json',import.meta.url),JSON.stringify(tiers)+'\n')
