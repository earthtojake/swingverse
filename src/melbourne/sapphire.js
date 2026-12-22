// 318 Exhibition Street, council structure 900672.
import {Batch,STREET} from '../island/water/kit.js'
import {inset} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import survey from './sapphire.json' with {type:'json'}

export const sapphireDatum=elevation(-664,-818),skyBase=162.8
export const sapphireStrip=(x,z,h)=>x> -686&&x< -640&&z> -866&&z< -774&&Object.hasOwn(survey,h.toFixed(1))
const frame={kind:'iron',color:0x192637},roof={kind:'tar',color:0x535763}
const trim={kind:'zinc',color:0xaf9064},light={kind:'light',color:0xffdf9a}
const glass=[0x152331,0x23374b,0x324e66,0x496883,0x7391a6,0xa3baca].map(color=>({kind:'glass',color}))

function tier(b,h,base,top,low){
  const outline=survey[h.toFixed(1)],bridge=h===169.6,podium=h<=45
  const mid=(base+top)/2,height=top-base
  surveyTier(b,outline,top,.22,roof,(w,angle,p,i)=>{
    const n=Math.max(1,Math.round(w/(low?3.5:1.65))),unit=w/n
    const shade=Math.round(1.5+1.5*Math.cos(angle+.75))+(bridge?1:0)
    for(let j=0;j<n;j++){
      const x=(j+.5)*unit
      inset(b,x,mid,0,unit,height,glass[shade+((i+j)%4===0?1:0)])
      inset(b,j*unit,mid,.03,podium?.15:.068,height,podium?trim:frame)
      if(!low&&!podium&&!bridge&&height>20){
        const y=base+6+((i*5+j*7)%Math.floor((height-12)/3.25))*3.25
        inset(b,x,y,.012,unit-.1,9.75,glass[shade+1])
      }
    }
    const floors=Math.max(1,Math.round(height/(podium?4:3.25)))
    for(let k=1;k<=floors;k++){
      const y=base+height*k/floors
      inset(b,w/2,y-.11,.04,w,.22,frame)
    }
    if(bridge||podium){
      inset(b,w/2,top-.25,.06,w,.32,trim)
      inset(b,w/2,base+.24,.06,w,.46,frame)
      if(bridge)inset(b,w/2,base+.5,.07,w,.09,light)
    }
    if(h===8.4&&w>7){
      b.box(w/2,4.55,.93,w,.33,2,frame)
      inset(b,w/2,4.51,1.94,w,.1,trim)
    }
  })
}

export function sapphire(ctx){
  const b=new Batch()
  b.push(0,STREET+sapphireDatum,0)
  let base=-5
  for(const top of [8.4,24.4,36,37.7,41.4,45]){
    tier(b,top,base,top,ctx.low)
    base=top
  }
  // Only the link uses the combined waist. Keep the air below it open.
  for(const h of [213.2,226.3]){
    tier(b,h,45,skyBase,ctx.low)
    tier(b,h,169.6,h,ctx.low)
  }
  tier(b,169.6,skyBase,169.6,ctx.low)
  surveyTier(b,survey['169.6'],skyBase,.22,frame,null,true)
  b.pop()
  b.build(ctx,{name:'Sapphire by the Gardens'})
}
