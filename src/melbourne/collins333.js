// 333 Collins Street. City structure 808454 includes the stepped drum,
// but the surface above its rim needs a curved roof of its own.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,ring,slash} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import tiers from './collins333.json' with {type:'json'}

const heights=new Set(tiers.map(([h])=>h))
export const strip333=(x,z,h)=>x>15&&x<112&&z>9&&z<60&&heights.has(h)
const stone={kind:'stone',color:0xc5ab96},light={kind:'stone',color:0xf3dbc6}
const relief={kind:'stone',color:0x907466},glass={kind:'glass',color:0x1c2731}
const gold={kind:'iron',color:0xb58952},lamp={kind:'light',color:0xffd797}
const roof={kind:'zinc',color:0x777778},seam={kind:'iron',color:0x284443}
const copper=[0x48847b,0x49786e,0x416d69,0x5c9083].map(color=>({kind:'zinc',color}))
const tau=Math.PI*2

// Revolve a spherical cap, flattening only the inspection plate at the apex.
// Round climbable slices follow the same curvature as the visible seams.
function dome(ctx,b){
  const x=48.8,z=40.48,y=118.5,r=15.12,h=8.6,R=(r*r+h*h)/(2*h)
  const radius=t=>Math.sqrt((h-t)*(2*R-h+t))
  const rows=25,segments=ctx.low?16:32
  const vertex=(t,i)=>[x+radius(t)*Math.cos(i*tau/segments),y+t,z+radius(t)*Math.sin(i*tau/segments)]
  for(let j=0;j<rows;j++){
    const a=h*j/rows,c=h*(j+1)/rows,w=radius((a+c)/2)
    ctx.solid(x,STREET+y+(a+c)/2,z,w*2,c-a,w*2,{r:w})
  }
  const steps=ctx.low?6:10
  for(let i=0;i<segments;i++){
    for(let j=0;j<steps;j++){
      const rise=k=>h*(1-(1-k/steps)**2)
      const a=rise(j),c=rise(j+1),start=vertex(a,i),end=vertex(c,i)
      const paint=copper[(i*7+Math.floor(i/3))%4]
      if(j===steps-1)b.tri(start,end,vertex(a,i+1),paint)
      else b.quad(start,end,vertex(c,i+1),vertex(a,i+1),paint)
      if(!ctx.low)b.rod(start,end,.073,seam,4)
    }
  }
  b.rod([x,y+h-.12,z],[x,y+h+.18,z],1.78,relief,segments)
  ctx.solid(x,STREET+y+h+.09,z,3.56,.18,3.56,{r:1.78})
}

function office(b,w,base,h,low){
  const drum=h===118.5,bays=Math.max(1,Math.round(w/(drum?3.9:5.22)))
  inset(b,w/2,(h+base)/2,0,w,h-base,stone)
  if(w<1.42)return
  const dx=w/bays
  for(let i=0;i<bays;i++){
    const x=(i+.5)*dx,width=dx*(drum?.67:.79)
    inset(b,x,(base+h-.48)/2,.043,width,h-base-1.36,glass)
    if(!low){
      const n=Math.max(1,Math.round(width/1.46))
      for(let k=1;k<n;k++)inset(b,x+width*(k/n-.5),(base+h)/2,.081,.118,h-base-.44,stone)
      if(drum){
        b.box(i*dx,(base+h)/2,.16,.42,h-base,.4,light)
        b.box(i*dx,h-.94,.22,.78,.52,.64,relief)
      }
    }
  }
  if(!low)for(let top=h-3.62;top>base+.8;top-=3.62)inset(b,w/2,top,.102,w,.18,relief)
  inset(b,w/2,h-.93,.116,w,.26,light)
  if(h>=99.5)b.box(w/2,h-.28,.13,w,.54,.59,light)
}

function vestibule(b){
  b.push(16.08,0,40.55,-Math.PI/2)
  for(const i of [-1,0,1]){
    const x=i*2.95
    inset(b,x,3.33,.36,2.38,6.66,glass)
    ring(b,x,6.59,.36,1.19,0,glass,16)
    for(const s of [-1,1]){
      b.box(x+s*1.33,3.64,.31,.25,7.28,.36,light)
      inset(b,x+s*.97,2.4,.387,.11,4.7,gold)
    }
    inset(b,x,4.77,.389,2.35,.32,lamp)
    for(let j=0;j<10;j++){
      const pt=k=>[x+1.31*Math.cos(k*Math.PI/10),6.59+1.31*Math.sin(k*Math.PI/10)]
      slash(b,...pt(j),...pt(j+1),.422,.22,light)
    }
  }
  for(const h of [8.3,9.34,21.95,24.7])b.box(0,h,.26,10.7,.46,.83,relief)
  for(const s of [-1,1])slash(b,s*5.35,9.57,0,11.35,.46,.42,light)
  b.pop()
}

export function collins333(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  for(const [h,base,outline] of tiers){
    surveyTier(b,outline,h,.18,roof,(w,angle,point)=>{
      if(h>34.5)return office(b,w,base,h,ctx.low)
      inset(b,w/2,(h+base)/2,0,w,h-base,stone)
      if(w<1.25)return
      inset(b,w/2,h-.41,.083,w,.62,light)
      if(base>0)return
      const front=point.x<19&&Math.sin(angle)<-.96
      const count=Math.max(1,Math.round(w/3.42)),dx=w/count
      for(let i=0;i<count;i++){
        const x=(i+.5)*dx
        for(const k of [0,1,2,3,4]){
          if(front&&Math.abs(point.y+x-40.55)<5.2&&k<3)continue
          const top=4.9+k*4.04
          inset(b,x,top-1.74,.048,dx*.65,3.48,glass)
          if(front&&!ctx.low)b.box(x,top-3.54,.14,dx*.78,.24,.32,light)
        }
      }
    })
  }
  vestibule(b)
  dome(ctx,b)
  b.pop()
  b.build(ctx,{name:'333 Collins Street'})
}
