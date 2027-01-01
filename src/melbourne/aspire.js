// Aspire Melbourne, 295 King Street. Council structure 900668.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import survey from './aspire.json' with {type:'json'}

export const aspireDatum=elevation(-602,666)
export const aspireStrip=(x,z,h)=>x> -620&&x< -583&&z>647&&z<682&&Object.hasOwn(survey,h.toFixed(1))
const bronze={kind:'zinc',color:0xbb925a},iron={kind:'iron',color:0x2c2730}
const roof={kind:'tar',color:0x595662},light={kind:'light',color:0xffe7af}
const glass=[0x212937,0x3a414c,0x595452,0x766559,0x958068,0xb6a18a].map(color=>({kind:'glass',color}))

function tier(b,base,top,floors,low){
  const shaft=top===206.9,plant=top>206.9,mid=(base+top)/2
  surveyTier(b,survey[top],top,.19,roof,(w,angle,p,i)=>{
    const bays=Math.max(1,Math.round(w/(low?3.3:1.52))),unit=w/bays
    const shade=Math.round(2+1.65*Math.cos(angle+.56))
    for(let j=0;j<bays;j++){
      const x=(j+.5)*unit
      inset(b,x,mid,0,unit,top-base,plant?iron:glass[shade+((j+i)%3===0?1:0)])
      inset(b,j*unit,mid,.024,.085,top-base,shaft?iron:bronze)
      if(!low&&shaft&&j%3===1){
        const y=base+((i*7+j*13)%47+3)*3
        inset(b,x,y,.019,unit-.12,12,glass[shade+1])
      }
    }
    const step=(top-base)/floors
    for(let k=1;k<=floors;k++){
      const y=base+k*step
      inset(b,w/2,y-.095,.04,w,plant?.075:.19,iron)
      if(!low&&k%3===0)inset(b,w/2,y-.19,.05,w,.052,bronze)
    }
    if(shaft&&w>6){
      for(const x of [w*.25,w*.75])inset(b,x,mid,.067,.12,top-base,bronze)
    }
    if(base<0&&w>9){
      b.box(w/2,4.1,.55,w,.29,1.29,iron)
      inset(b,w/2,4,1.21,w,.058,light)
    }
  })
}

export function aspire(ctx){
  const b=new Batch(),y=STREET+aspireDatum
  b.push(0,y,0)
  for(const row of [[-1,30.1,8],[30.1,34.2,1],[34.2,41.2,2],[41.2,206.9,55],[206.9,210.2,7],[210.2,213.7,7]])
    tier(b,...row,ctx.low)
  // Rounded south-west podium return omitted by the strip decomposition.
  ctx.solid(-587.4,y+15.05,677.8,6.1,30.1,4.7,{yaw:0})
  b.push(-604.6,0,647.19,Math.PI-.0065)
  b.box(0,2.06,.12,10.5,4,.14,glass[0])
  for(let i=-3;i<=3;i++)b.box(i*1.49,2,.25,.106,4.03,.21,bronze)
  b.box(0,4.58,1,11,1.01,.6,iron)
  lettering(b,'A S P I R E',0,4.59,1.32,.62,light)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Aspire Melbourne'})
}
