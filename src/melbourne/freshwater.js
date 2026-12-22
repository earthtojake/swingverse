// Freshwater Place Residential Tower, council structure 810264.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import survey from './freshwater.json' with {type:'json'}

export const freshwaterStrip=(x,z,h)=>x>475&&x<564&&z>250&&z<345&&Object.hasOwn(survey,h.toFixed(1))
const glass=[0x15253a,0x1e3045,0x2c435c,0x3d526e,0x577188,0x7998ac]
  .map(color=>({kind:'glass',color}))
const white={kind:'stone',color:0xe6e3d6},dark={kind:'iron',color:0x233043}
const silver={kind:'zinc',color:0xaab5c0},roof={kind:'tar',color:0x545b64}
const light={kind:'light',color:0xffdfb2}

function tier(b,base,top,levels,low){
  const podium=top<=39.5,plant=top===204.5,mid=(base+top)/2
  surveyTier(b,survey[top.toFixed(1)],top,low?.14:.04,roof,(w,angle,p)=>{
    // The shorter wing has an exposed pale balcony grid. The curved
    // curtain wall continues above its shoulder to the screened plant.
    const wing=top===154.5&&w>47&&p.x>540
    const framed=wing||podium
    const count=Math.ceil(w/(framed?4.95:low?2.65:1.38)),bay=w/count
    const step=(top-base)/levels
    for(let j=0;j<count;j++){
      const u=(j+.5)*bay
      const tint=Math.round(2.5+1.6*Math.cos(2*angle)+.82*Math.sin(u*2))
      inset(b,u,mid,0,bay+.003,top-base,plant?dark:glass[tint])
      if(framed){
        b.box(j*bay,mid,.16,.31,top-base,.41,white)
        for(const s of [-1,0,1])inset(b,u+s*bay/4,mid,.04,.067,top-base,dark)
      }else inset(b,j*bay,mid,.033,.093,top-base,plant?silver:glass[5])
    }
    for(let j=1;j<=levels;j++){
      const y=base+j*step
      if(plant)inset(b,w/2,y-.09,.055,w,.18,silver)
      else if(framed){
        b.box(w/2,y-.11,.29,w,.22,.68,white)
        if(y>5){
          inset(b,w/2,y-step+.67,.56,w,.94,glass[1])
          inset(b,w/2,y-step+1.14,.61,w,.065,silver)
        }
      }else{
        inset(b,w/2,y-.16,.048,w,.32,glass[1])
        if(!low)inset(b,w/2,y-.04,.06,w,.055,silver)
      }
    }
    if(base===0&&w>12){
      b.box(w/2,4.26,.62,w,.29,1.45,dark)
      inset(b,w/2,4.08,1.22,w,.08,light)
    }
    if(top===36&&w>12)b.box(w/2,35.82,.58,w,.36,1.71,dark)
  })
}

export function freshwater(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  for(const row of [[0,16.5,4],[16.5,36,6],[36,39.5,1],[39.5,154.5,36],[154.5,197,13],[197,204.5,10]])
    tier(b,...row,ctx.low)
  b.push(488.34,0,307.23,-1.2427)
  b.box(0,1.5,.4,12.9,3,.2,glass[0])
  for(let j=-4;j<=4;j++)b.box(j*1.54,1.5,.56,.09,3,.13,silver)
  b.box(0,3.45,.72,13,1.03,.32,dark)
  lettering(b,'FRESHWATER PLACE',0,3.47,.91,.61,light,1.08)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Freshwater Place'})
}
