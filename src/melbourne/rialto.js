// 803943. The paired shafts share a footprint up to the north roof.
// Use the continuous surveyed perimeter for glazing, including recesses.
import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET} from '../island/water/kit.js'
import {area} from '../island/polygon.js'
import levels from './rialto.json' with {type:'json'}

const dark={kind:'iron',color:0x193047}
const aluminium={kind:'zinc',color:0x829ca8}
const roof={kind:'stone',color:0x707884}
const panes=[0x255779,0x30688a,0x3a7798,0x528aa6,0x5f96ae].map(color=>({kind:'glass',color}))
const tops=new Set(levels.map(([h])=>h))
export const rialtoStrip=(x,z,h)=>x>35&&x<114&&z>534&&z<589&&tops.has(h)

export function rialto(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  let base=27.5
  for(const [top,ring] of levels){
    const points=[]
    for(let i=0;i<ring.length;i+=2)points.push(new Vector2(ring[i],ring[i+1]))
    if(area(ring)>0)points.reverse()
    const at=i=>[points[i].x,top,points[i].y]
    for(const [a,c,d] of ShapeUtils.triangulateShape(points,[]))b.tri(at(d),at(c),at(a),roof)
    for(const [i,p] of points.entries()){
      const q=points[(i+1)%points.length],len=p.distanceTo(q)
      const angle=-Math.atan2(q.y-p.y,q.x-p.x)
      b.push(p.x,0,p.y,angle)
      function panel(x,a,r,h,z,style){
        b.quad([x,a,z],[r,a,z],[r,h,z],[x,h,z],style)
      }
      panel(0,base,len,top,0,dark)
      if(len>1.5){
        const floors=Math.max(1,Math.round((top-base)/3.85))
        const pitch=(top-base)/floors
        const shade=Math.sin(angle)>.2?1:0
        for(let j=0;j<floors;j++){
          const y=base+j*pitch
          const tint=Math.min(4,shade+Math.floor(y/80)+(j%7===3?1:0))
          panel(.06,y+.24,len-.06,y+pitch-.17,.035,panes[tint])
          panel(0,y+pitch-.15,len,y+pitch-.09,.05,aluminium)
        }
        const bays=Math.max(1,Math.round(len/(ctx.low?3.2:1.6)))
        for(let j=1;j<bays;j++){
          const x=j*len/bays
          panel(x-.045,base,x+.045,top,.07,dark)
        }
      }
      b.box(len/2,top-.13,0,len,.26,.23,aluminium)
      b.pop()
    }
    base=top
  }
  // Low service grilles on the two shoulders leave the launch clear.
  for(const x of [74,106]){
    b.box(x,245.57,557.5,5,.14,8,dark)
    for(let j=-6;j<=6;j++)b.box(x,245.66,557.5+j*.57,4.8,.08,.2,aluminium)
  }
  const beacon={kind:'light',color:0xff5945}
  for(const x of [86,94])for(const z of [551.5,563.7]){
    b.box(x,249.09,z,.48,.18,.48,dark)
    b.box(x,249.25,z,.22,.2,.22,beacon)
  }
  for(let i=-3;i<=3;i++)b.box(90,249.012,557.5+i*1.45,15,.024,.045,aluminium)
  b.pop()
  b.build(ctx,{name:'Rialto Towers'})
}
