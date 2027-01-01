// Collins House, survey 819281. Model the common shaft once and keep
// the north-east shoulder one floor lower than the principal roof.
import {Batch,STREET} from '../island/water/kit.js'
import {brass,iron,inset,ring,slash} from '../world/bridge/landing/relief.js'
import {stopLabel} from './platformSigns.js'
import {elevation} from './grade.js'

export const houseStrip=(x,z,h)=>x> -37&&x< -32&&z>426&&z<435&&(h===183.6||h===180.8)
const base=STREET+elevation(-35.6,434.7)
const stone={kind:'stone',color:0xe1b079},light={kind:'stone',color:0xf0d6a9}
const dark={kind:'iron',color:0x282833},silver={kind:'zinc',color:0xd7dce2}
const blue=[0x142e48,0x2b4d68,0x5b7d92,0x456781,0x213447].map(color=>({kind:'glass',color}))
const panel={kind:'zinc',color:0x85878c}
const warm={kind:'light',color:0xffc581}
const sides=[-1,1]

function frontage(b,low){
  b.push(-17.53,0,434.65,Math.PI/2)
  // Tall three-part shop windows below paired flowing stone mouldings.
  for(const s of [-1,0,1]){
    const x=s*3.83
    inset(b,x,4.94,.05,3.47,13.4,blue[0])
    for(const h of [2.77,5.24,7.87,9.05,11.91])b.box(x,h,.12,3.52,.15,.2,stone)
    for(const k of sides){
      b.box(x+k*.64,1.62,.14,.1,6.58,.22,dark)
      b.box(x+k*.58,8.91,.17,.17,6.58,.32,stone)
      if(s)inset(b,x+k*1.15,3.51,.09,.98,.64,warm)
    }
    for(let j=0;j<3;j++){
      const at=u=>4.91+j*.245-(s===0?.93:.69)*(u/1.88)**2
      for(let i=-6;i<6;i++){
        const a=i*.312,c=a+.312
        slash(b,x+a,at(a),x+c,at(c),.35+j*.025,.208,j===1?stone:light)
      }
    }
    b.box(x,12.1,.2,3.85,.29,.49,light)
    if(!low)for(let i=-5;i<=5;i++)b.box(x+i*.32,11.8,.22,.15,.26,.38,stone)
  }
  for(const u of [-5.55,-1.92,1.92,5.55]){
    b.box(u,5.4,.24,.42,14.1,.5,stone)
    b.box(u,6.2,.54,.15,12.3,.12,light)
    for(const h of [4.02,5.56,11.86,12.38])b.box(u,h,.31,.62,.22,.67,light)
  }
  for(const r of [.44,.31,.19])ring(b,0,5.72,.52-r*.1,r,r-.097,r===.31?brass:light)
  b.box(0,3.48,.27,3.28,.54,.13,dark)
  b.push(0,3.48,.36,0)
  stopLabel(b,'466 COLLINS',.01,.31,warm)
  b.pop()
  b.pop()
}

// A broken silver grid passes over the glass and the solid H-frame.
function face(b,width,bottom,top,low,wall=false){
  const n=Math.round(width/1.55),dx=width/n
  const rows=Math.round((top-bottom)/3),dy=(top-bottom)/rows
  for(let i=0;i<n;i++){
    const x=(i+.5)*dx-width/2
    const closed=wall&&i>1&&i<n-2
    for(let j=0;j<rows;j+=low?2:1){
      const y=bottom+j*dy,h=Math.min(top-y,low?dy*2:dy)
      const m=closed?panel:blue[(i*17+j*13+Math.floor(j/4))%5]
      inset(b,x,y+h/2,.032,dx-.065,h-.09,m)
      if(!low&&!closed)inset(b,x,y+.24,.043,dx-.07,.42,dark)
    }
  }
  for(let j=0;j<rows;j+=2){
    for(let i=0;i<n;i+=3){
      const a=i*dx-width/2,y=bottom+j*dy,w=Math.min(n-i,3)*dx
      const cross=(j/2+i/3)%3
      if(cross!==2)inset(b,a+w/2,y,.082,w,.155,silver)
      const h=Math.min(top-y,2*dy)
      if(cross!==1)inset(b,a,y+h/2,.083,.165,h,silver)
    }
  }
  for(const s of sides)inset(b,s*(width/2-.11),(top+bottom)/2,.09,.22,top-bottom,silver)
}

export function collinsHouse(ctx){
  const b=new Batch()
  b.push(0,base,0,0)
  function mass(a,c,l,r,y,top){
    const x=(a+c)/2,z=(l+r)/2,h=top-y
    ctx.solid(x,base+y+h/2,z,c-a,h,r-l)
    b.box(x,y+h/2,z,c-a,h,r-l,dark)
  }
  // A setback above the 1908 façade leaves a playable Collins Terrace.
  mass(-53.7,-17.53,428.9,440.4,-2,12.45)
  mass(-53.7,-20,428.9,440.4,12.45,183.6)
  // The side extension begins above the neighbour at level 14.
  mass(-51.5,-45,424.5,428.9,44.5,180.8)
  mass(-45,-20,424.5,428.9,44.5,183.6)
  // Flush roof plant grilles keep the full landing area clear.
  for(const x of [-48,-41,-34,-27]){
    b.box(x,183.609,434.6,5.34,.015,4.8,iron)
    for(let j=-5;j<=5;j++)b.box(x+j*.46,183.624,434.6,.15,.015,4.7,panel)
  }
  frontage(b,ctx.low)
  for(const [x,z,turn,w,y,h,wall] of [
    [-36.85,440.4,0,33.7,12.45,183.6,true],
    [-36.85,428.9,Math.PI,33.7,12.45,44.5,true],
    [-52.6,428.9,Math.PI,2.2,44.5,183.6],
    [-32.5,424.5,Math.PI,25,44.5,183.6,true],
    [-48.25,424.5,Math.PI,6.5,44.5,180.8],
    [-20,434.65,Math.PI/2,11.5,12.45,44.5],
    [-20,432.45,Math.PI/2,15.9,44.5,183.6],
    [-53.7,434.65,-Math.PI/2,11.5,12.45,183.6],
    [-51.5,426.7,-Math.PI/2,4.4,44.5,180.8]
  ]){
    b.push(x,0,z,turn)
    face(b,w,y,h,ctx.low,wall)
    b.pop()
  }
  b.pop()
  b.build(ctx,{name:'Collins House'})
}
