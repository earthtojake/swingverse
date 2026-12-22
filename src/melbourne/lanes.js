import {railFloor} from './cutting.js'
import {outsideStairs} from './stationCuts.js'
import {drape,southEdge} from './grade.js'
import {ShapeUtils,Vector2} from 'three'
import {Batch} from '../world/batch.js'
import {STREET} from '../island/landmarks/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'
import segments from './lanes.json' with {type:'json'}

const asphalt={kind:'asphalt',color:0x453e49}
const stone={kind:'stone',color:0x675560}
const rim={kind:'stone',color:0x958180}
const steel={kind:'iron',color:0x35313f}
const green={kind:'paint',color:0x106553}
const white={kind:'paint',color:0xfff1cd}
const names=['LA TROBE ST','LONSDALE ST','BOURKE ST','COLLINS ST','FLINDERS ST']
const streets=['SPRING ST','EXHIBITION ST','RUSSELL ST','SWANSTON ST','ELIZABETH ST','QUEEN ST','WILLIAM ST','KING ST','SPENCER ST']

function blade(b,y,word){
  const w=word.length*.19+.2
  b.box(w/2,y,0,w,.42,.08,green)
  for(const turn of [0,Math.PI]){
    b.push(w/2,y,0,turn)
    lettering(b,word,0,0,.05,.245,white,.75)
    b.pop()
  }
}

export function lanes(ctx,avenues,crossings){
  const b=new Batch()
  const pavement=new Batch()
  pavement.push(0,STREET,0)
  b.push(0,STREET,0)
  for(const [road,,points] of segments){
    const path=[]
    for(let i=0;i<points.length;i+=2)path.push(new Vector2(points[i],points[i+1]))
    const v=path.map(p=>[p.x,road?.035:.014,p.y])
    for(const [a,c,d] of ShapeUtils.triangulateShape(path,[]))outsideStairs(pavement,[v[d],v[c],v[a]],road?asphalt:stone)
    for(let i=0;i<v.length;i++){
      const p=v[i],q=v[(i+1)%v.length]
      const length=Math.hypot(q[0]-p[0],q[2]-p[2])
      if(length>3){
        const n=Math.min(p[0],q[0])<southEdge?Math.ceil(length/5):1
        const at=t=>p.map((x,i)=>x+(q[i]-x)*t/n)
        for(let j=0;j<n;j++){
          const [x,,z]=at(j+.5)
          if(railFloor(x,z)===undefined)b.rod(at(j),at(j+1),.095,rim,4)
        }
      }
    }
  }
  for(const [i,x] of avenues.entries())for(const [j,z] of crossings.entries()){
    for(const side of [-1,1]){
      b.push(x+side*10.25,0,z+side*10.25,side===1?0:Math.PI)
      b.rod([0,0,0],[0,4.45,0],.083,steel,6)
      blade(b,4.22,streets[j])
      b.push(0,0,0,-Math.PI/2)
      blade(b,3.76,names[i])
      b.pop()
      b.pop()
    }
  }
  b.pop()
  pavement.pop()
  pavement.build(ctx,{name:'Lane paving'})
  drape(b.build(ctx,{name:'CBD lanes and street signs'}))
}
