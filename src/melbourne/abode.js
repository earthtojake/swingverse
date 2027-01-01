// Abode318, 302–324 Russell Street. City structure 805891.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import survey from './abode.json' with {type:'json'}

export const abodeDatum=elevation(-639,-554)
export const abodeStrip=(x,z,h)=>x> -661&&x< -616&&z> -565&&z< -543&&Object.hasOwn(survey,h.toFixed(1))
const edge={kind:'iron',color:0x282029},plant={kind:'tar',color:0x534954}
const copper={kind:'zinc',color:0xb27f65},light={kind:'light',color:0xffe2b2}
const glass=[0x29212c,0x46363b,0x644c49,0x896d68,0xac8980].map(color=>({kind:'glass',color}))

// Shallow folded bronze glazing. The ripple travels across adjacent bays,
// returning to the measured survey rim at the roof and podium.
function ripple(b,w,low,start){
  const n=Math.max(1,Math.round(w/(low?5:3.6))),steps=low?11:44
  const point=(i,k)=>{
    const x=w*i/n,t=k/steps
    const offset=.37*Math.sin(Math.PI*t)*Math.sin((x+start)*.21+t*Math.PI*5)
    return [x,36.5+143*t,offset]
  }
  for(let i=0;i<n;i++){
    for(let k=0;k<steps;k++){
      const a=point(i,k),c=point(i+1,k),d=point(i+1,k+1),e=point(i,k+1)
      const shade=Math.round(1.6+1.2*Math.sin((i+start)*.9+k*11/steps))
      b.quad(a,c,d,e,glass[shade+(k===steps-2?1:0)])
      const shift=([x,y,z],dx,dy)=>[x+dx,y+dy,z+.018]
      b.quad(shift(a,0,0),shift(c,0,0),shift(c,0,.16),shift(a,0,.16),copper)
      b.quad(shift(a,0,0),shift(a,.1,0),shift(e,.1,0),shift(e,0,0),edge)
      if(!low&&(i+k)%3===0){
        const mid=(p,q)=>p.map((v,j)=>(v+q[j])/2)
        const u=mid(a,c),v=mid(e,d)
        b.quad(shift(u,0,0),shift(u,.064,0),shift(v,.064,0),shift(v,0,0),edge)
      }
    }
  }
}

export function abode(ctx){
  const b=new Batch()
  b.push(0,STREET+abodeDatum,0)
  let base=-1
  for(const h of [36.5,179.5,185.5,188.5]){
    surveyTier(b,survey[h],h,.09,plant,(w,angle,p)=>{
      const shaft=h===179.5,lobby=h===36.5,mid=(h+base)/2
      if(shaft&&Math.abs(Math.cos(angle))>.98&&w>2){
        ripple(b,w,ctx.low,p.x)
        return
      }
      inset(b,w/2,mid,0,w,h-base,lobby?glass[1]:edge)
      if(shaft&&w>6){
        inset(b,w/2,mid,.02,w*.61,h-base,plant)
        inset(b,w/2,mid,.03,1.2,h-base,glass[3])
      }
      if(lobby){
        const n=Math.max(1,Math.round(w/2.3))
        for(let i=0;i<n;i++)inset(b,w*i/n,mid,.03,.12,h-base,copper)
        for(let i=1;i<=9;i++)inset(b,w/2,4*i,.04,w,.32,edge)
      }else if(!shaft){
        for(let y=base+.3;y<h;y+=.48)inset(b,w/2,y,.04,w,.12,plant)
      }
    })
    base=h
  }
  b.push(-639,0,-543.34,0)
  b.box(0,4.25,.73,13,.34,1.7,edge)
  b.box(0,3.64,.18,9,.9,.31,copper)
  lettering(b,'ABODE 318',0,3.6,.35,.62,light)
  for(const x of [-4,4])b.box(x,1.57,.3,.3,3.2,.46,edge)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Abode318'})
}
