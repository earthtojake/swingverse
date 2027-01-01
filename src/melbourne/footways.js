import {outsideStairs} from './stationCuts.js'
import {ShapeUtils,Vector2} from 'three'
import {Batch} from '../world/batch.js'
import {STREET} from '../island/landmarks/kit.js'
import {split} from './grade.js'
import {junctions} from './trams.js'
import paths from './footways.json' with {type:'json'}

const bluestone={kind:'stone',color:0x777581}
const concrete={kind:'stone',color:0xa49a94}

// The cross streets sit below the avenue paving at intersections. Trim
// surveyed kerb extensions at the simulated lanes to keep the tracks clear.
function face(batch,poly,style){
  const lo=Math.min(...poly.map(p=>p[2])),hi=Math.max(...poly.map(p=>p[2]))
  if(poly.some(p=>p[0]<310)){
    for(const z of junctions){
      if(hi<=z-9.6||lo>=z+9.6)continue
      const [north,south]=split(poly,p=>p[0]-310)
      if(south.length>=3)outsideStairs(batch,south,style)
      const [left,rest]=split(north,p=>p[2]-z+9.6)
      if(left.length>=3)outsideStairs(batch,left,style)
      if(rest.length<3)return
      poly=split(rest,p=>p[2]-z-9.6)[1]
      if(poly.length<3)return
    }
  }
  outsideStairs(batch,poly,style)
}

export function footways(ctx){
  const cells=new Map()
  for(const rings of paths){
    const [x,z]=rings[0]
    const key=Math.floor(x/380)*100+Math.floor(z/380)
    if(!cells.has(key))cells.set(key,new Batch())
    const b=cells.get(key)
    const [outer,...holes]=rings.map(r=>{
      const points=[]
      for(let i=0;i<r.length;i+=2)points.push(new Vector2(r[i],r[i+1]))
      return points
    })
    const triangles=ShapeUtils.triangulateShape(outer,holes)
    const vertices=[...outer,...holes.flat()].map(p=>[p.x,STREET+.047,p.y])
    const stone=x<240&&z>=-1000&&z<=880?bluestone:concrete
    for(const [i,j,k] of triangles)face(b,[vertices[k],vertices[j],vertices[i]],stone)
  }
  for(const b of cells.values())b.build(ctx,{name:'Council street footways',shadow:false})
}
