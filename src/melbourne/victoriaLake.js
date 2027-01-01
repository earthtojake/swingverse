// Vicmap Hydro 8214145 in Queen Victoria Gardens. The two wooded
// islands are inferred from the council Urban Forest tree clusters.
import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET,rng} from '../island/water/kit.js'
import {inside} from '../island/polygon.js'
import {elevation} from './grade.js'
import survey from './victoriaLake.json' with {type:'json'}

const islands=[
  [795,-478,798,-472,804,-471,808,-473,809,-479,803,-481,797,-480],
  [814,-493,816,-488,820,-487,825,-491,824,-497,817,-497]
]
// Reconcile the eastern bank with the tree at (818.8, -507).
const outline=[...survey.slice(0,18),817,-505,821,-504,...survey.slice(20)]
const rings=[outline,...islands]
const blue={kind:'glass',color:0x356468},bank={kind:'stone',color:0x8a826b}
const grass={kind:'leaf',color:0x668441},reed={kind:'leaf',color:0x8b9b59}
const ripple={kind:'glass',color:0x87ada3}
const points=ring=>{
  const result=[]
  for(let i=0;i<ring.length;i+=2)result.push(new Vector2(ring[i],ring[i+1]))
  return result
}

export function victoriaLake(ctx){
  const b=new Batch(),random=rng(8214145)
  const water=STREET+elevation(806,-480)+.046
  const [outer,...holes]=rings.map(points)
  function fill(edge,cut,y,style){
    const all=[edge,...cut].flat(),at=i=>[all[i].x,y,all[i].y]
    for(const [a,c,d] of ShapeUtils.triangulateShape(edge,cut))b.tri(at(d),at(c),at(a),style)
  }
  fill(outer,holes,water,blue)
  for(const edge of holes)fill(edge,[],water+.054,grass)
  for(const edge of [outer,...holes])for(const [i,p] of edge.entries()){
    const q=edge[(i+1)%edge.length],n=Math.ceil(p.distanceTo(q)/1.09)
    for(let j=0;j<n;j++){
      const x=p.x+(q.x-p.x)*j/n,z=p.y+(q.y-p.y)*j/n
      b.sphere(x,water,z,.72,.09+random()*.1,.65,bank,6,3)
      if(edge===outer&&random()>.34)continue
      for(let k=0;k<(ctx.low?2:5);k++){
        const a=x+random()-.5,c=z+random()-.5
        b.tri([a-.08,water,c],[a+.08,water,c],[a+random()*.36-.18,water+.33+random()*.63,c+.19],reed)
      }
    }
  }
  for(let i=0;i<(ctx.low?195:530);i++){
    const x=783+random()*49,z=-514+random()*59,w=.24+.95*random()
    if(inside(rings,x-w,z)&&inside(rings,x+w,z))
      b.tri([x-w,water+.013,z],[x,water+.013,z+.12],[x+w,water+.013,z],ripple)
  }
  b.build(ctx,{name:'Queen Victoria Gardens lake'})
}
