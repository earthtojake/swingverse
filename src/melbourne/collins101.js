// 101 Collins Street. The ten surveyed roof profiles step inward from
// four projecting bays to a square cap beneath the rooftop aerials.
import {Batch,STREET} from '../island/water/kit.js'
import {inset} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import survey from './collins101.json' with {type:'json'}

export const datum101=elevation(64,-660)
const heights=new Set(survey.map(([h])=>h))
export const strip101=(x,z,h)=>x>11&&x<108&&z> -715&&z< -627&&heights.has(h)
const spandrel={kind:'zinc',color:0xb8c1c3},frame={kind:'iron',color:0x243140}
const roof={kind:'tar',color:0x434752},stone={kind:'stone',color:0xb99d87}
const glass=[0x203548,0x3b586d,0x52768d,0x7196a6].map(color=>({kind:'glass',color}))
const red={kind:'light',color:0xf85033}

function face(b,h,base,w,angle,low){
  const height=h-base,mid=(h+base)/2,podium=h<=35.5
  const bays=Math.max(1,Math.round(w/(low?4:2))),unit=w/bays
  const shade=Math.round(1+Math.cos(angle-.3))
  for(let j=0;j<bays;j++){
    const x=(j+.5)*unit
    inset(b,x,mid,0,unit,height,glass[shade+(j%4===0?1:0)])
    inset(b,j*unit,mid,.02,podium?.24:.064,height,podium?stone:frame)
  }
  const floors=Math.max(1,Math.round(height/3.78))
  for(let k=1;k<=floors;k++){
    const y=base+k*height/floors
    inset(b,w/2,y-.52,.04,w,1.04,podium?stone:spandrel)
    if(!low)inset(b,w/2,y-1.05,.057,w,.14,frame)
  }
  for(const s of [-1,1]){
    const x=w/2+s*(w/2-.13)
    inset(b,x,mid,.072,.26,height,frame)
    if(!low&&h>35.5&&w>8)inset(b,x-s*.3,mid,.07,.24,height,spandrel)
  }
  if(h===170&&w<12&&w>6){
    for(const x of [.25,w-.25])b.box(x,mid,.21,.36,height,.44,frame)
    for(let i=0;i<6;i++){
      const a=base+i*6.5
      for(const s of [-1,1])b.rod([w/2+s*(w/2-.25),a,.27],[w/2-s*(w/2-.25),a+6.5,.27],.118,frame,5)
    }
  }
  if(h===19.5&&w>28){
    for(let i=0;i<w-1;i+=4)b.box(i+.5,7.35,.15,.72,17,.67,stone)
    b.box(w/2,5,.85,w,.37,1.9,frame)
  }
}

function aerials(ctx,b,y){
  const x=63.3,z=-659.9
  b.push(x,0,z,0)
  b.box(0,197,0,9.4,6,9.4,frame)
  ctx.solid(x,y+197,z,9.4,6,9.4)
  for(let i=0;i<4;i++){
    b.push(0,0,0,i*Math.PI/2)
    b.rod([-3,200,3],[-3,224,3],.24,frame,6)
    for(let j=0;j<4;j++){
      const t=200+j*6
      b.rod([-3,t,3],[3,t+6,3],.16,frame,5)
      b.rod([3,t,3],[-3,t+6,3],.16,frame,5)
    }
    b.pop()
  }
  b.box(0,212,0,5.45,24,5.45,roof)
  ctx.solid(x,y+212,z,6,24,6)
  for(const h of [208,216,224]){
    b.box(0,h,0,7.8,.47,7.8,spandrel)
    ctx.solid(x,y+h,z,7.8,.47,7.8)
  }
  for(const [a,c] of [[-2.6,260],[0,248],[2.6,254]]){
    b.rod([a,224,0],[a,c,0],.37,frame,8,.22)
    b.sphere(a,c-.24,0,.24,.24,.24,red,7,4)
    ctx.solid(x+a,y+(224+c)/2,z,.61,c-224,.61)
  }
  b.pop()
}

export function collins101(ctx){
  const b=new Batch(),y=STREET+datum101
  b.push(0,y,0)
  for(const [h,base,r] of survey)
    surveyTier(b,r,h,.15,roof,(w,angle)=>face(b,h,base||-3,w,angle,ctx.low))
  aerials(ctx,b,y)
  b.pop()
  b.build(ctx,{name:'101 Collins Street'})
}
