// Burston Reserve, near Macarthur Street. City of Melbourne art and
// street furniture points, with the long axis parallel to path 1532707.
import {CatmullRomCurve3,Vector3} from 'three'
import {Batch,STREET} from '../island/water/kit.js'
import {elevation} from './grade.js'
import {number} from './platformSigns.js'
import {gardenFurniture} from './gardenFurniture.js'

const x=-155.1,z=-1161.9,yaw=Math.atan2(.29,-.957)
const base=STREET+elevation(x,z),paper={kind:'paint',color:0xf5efd8}
const edge={kind:'zinc',color:0xc5bea3},plinth={kind:'stone',color:0x55565c}
const seats={items:[[-171.8,-1172.6,'seat',2.54],[-170.1,-1175.1,'seat',2.54],
  [-162.4,-1147.5,'seat',2.35],[-136.1,-1151.5,'seat',-1.06],[-129.6,-1167.2,'bin',-.88]]}
export function petitionPoint(d,u=0){
  return [x+d*Math.sin(yaw)+u*Math.cos(yaw),z+d*Math.cos(yaw)-u*Math.sin(yaw)]
}

// Section through the continuous plate. Trace the inner roll, high arch,
// outer curl and return. Each edge is visible from both sides of the path.
const folds=[[-5.7,1.05],[-7.7,1.02],[-8.6,1.27],[-8.8,2.1],[-8.34,2.65],
  [-7.63,2.51],[-6.38,1.36],[-4.72,1.19],[-3.37,1.37],[-1.35,3.36],
  [.05,4.25],[1.26,4.16],[2.63,3.11],[4.2,1.44],[5.4,1.14],[7.7,1.14],
  [8.76,1.58],[8.68,2.41],[7.82,2.71],[6.04,1.98],[4.8,1.95],[3.51,2.83],
  [2,3.44],[1.34,2.88],[.21,1.39],[-1.16,1.01],[-3.1,.92],[-4.6,.93],
  [-5.43,1.65],[-6.9,3.27],[-8.49,3.52],[-9.47,2.45],[-9.27,1.09],
  [-8.46,.71],[-5.66,.65],[-2.7,.65],[.2,.68],[3.1,.6],[5.51,.65],[9.95,.62]]

export function burston(ctx){
  gardenFurniture(ctx,seats,'Burston Reserve seats')
  const b=new Batch()
  b.push(x,base,z,yaw)
  b.box(0,.3,0,2.08,.6,20,plinth)
  ctx.solid(x,base+.3,z,2.08,.6,20,{yaw})
  for(const s of [-1,1]){
    b.push(0,.32,10.01*s,s<0?Math.PI:0)
    number(b,s>0?1908:1891,0,0,.008,.23,edge)
    b.pop()
  }
  const curve=new CatmullRomCurve3(folds.map(([d,h])=>new Vector3(0,h,d)))
  const n=ctx.low?128:252
  const tops=Array(41).fill(.6)
  let last
  for(let i=0;i<=n;i++){
    const p=curve.getPointAt(i/n),t=curve.getTangentAt(i/n)
    const q=(s,v)=>[s*.91,p.y+v*t.z*.046,p.z-v*t.y*.046]
    const next=[q(-1,1),q(1,1),q(1,-1),q(-1,-1)]
    if(last)for(let j=0;j<4;j++){
      // Sample both faces at exact half-metre joints. The uppermost
      // sheet is the playable surface even where the paper doubles back.
      const [,a,c]=last[j],[,h,d]=next[j]
      const lo=Math.max(0,Math.ceil((Math.min(c,d)+10)*2))
      const hi=Math.min(40,Math.floor((Math.max(c,d)+10)*2))
      for(let m=lo;m<=hi;m++)if(d!==c)
        tops[m]=Math.max(tops[m],a+(h-a)*(m*.5-10-c)/(d-c))
      const k=(j+1)%4
      b.quad(last[j],next[j],next[k],last[k],j%2?edge:paper)
    }
    if(!i)b.quad(...next,paper)
    if(i===n)b.quad(...next.slice().reverse(),paper)
    last=next
  }
  // A narrow envelope under each fold keeps the crest landable without
  // trying to wedge the player inside the spaces between layers.
  for(let i=0;i<40;i++){
    const y=tops[i],t=tops[i+1],h=(y+t)/2
    if(h<.61)continue
    const [a,c]=petitionPoint(-9.75+.5*i)
    ctx.solid(a,base+(h+.36)/2,c,1.82,h-.36,.5,{yaw,slope:2*(t-y),tag:'building'})
  }
  b.pop()
  b.build(ctx,{name:'Great Petition'})
}
