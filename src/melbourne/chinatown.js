// Little Bourke's street gateways and the separate Facing Heaven arch in
// Cohen Place. Heights and ornament are interpretations in local metres.
import {drape,elevation} from './grade.js'
import {Batch} from '../world/batch.js'
import {rect,bands,STREET} from '../island/landmarks/kit.js'
import {brass,gold,milk,slate,slash,lettering,inset,ring} from '../world/bridge/landing/relief.js'

const red={kind:'paint',color:0xbc1c29},glow={kind:'light',color:0xff3424}
const jade={kind:'ceramic',color:0x197468},blue={kind:'paint',color:0x1f4169}
const porcelain={kind:'stone',color:0xe0c899}
const sides=[-1,1]
export const gates=[
  [-349,-317,0],[-350,-508,0],[-350.6,-549,0],[-351.7,-740,0],
  [-363,-684.5,Math.PI/2]
]

export function lantern(b,x,y,z,r,low){
  b.sphere(x,y,z,r,r*1.23,r,glow,low?6:10,5)
  for(const s of sides)b.rod([x,y+s*r,z],[x,y+s*r*1.25,z],r*.49,brass,6)
  b.rod([x,y-r,z],[x,y-r*2,z],r*.095,gold,4,r*.19)
  if(low)return
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    const p=[x+Math.cos(a)*r,y,z+Math.sin(a)*r]
    for(const s of sides)b.tri([x-.018,y+s*r,z],[x+.018,y+s*r,z],p,red)
  }
}

// Brush strokes in a 10 by 10 grid for 唐人街.
const inscription=[
  ['49 58','18 98','18 15 03','26 86 84 24','17 97','58 53','23 83 80 20 23'],
  ['59 56 44 32 00','55 73 90'],
  ['29 07','26 04','14 10','37 67','59 55','35 65','33 63','54 51','31 62','79 99','76 96','86 80 70']
]
function plaque(b,x,y,z){
  inset(b,x,y,z,3.42,1.15,brass)
  inset(b,x,y,z+.016,3.28,1.03,blue)
  for(const [i,glyph] of inscription.entries()){
    for(const path of glyph){
      const pts=path.split(' ').map(([u,v])=>[x+(i-1)*1.01+(u-4.5)*.084,y+(v-4.5)*.089])
      for(let j=1;j<pts.length;j++)slash(b,...pts[j-1],...pts[j],z+.041,.079,gold)
    }
  }
}

function eaves(b,y,w,depth,roof,low){
  // Sweep tile courses up at the corners, with a gilded lip on both sides.
  const point=(u,v)=>[w*u,y+.74*(1-v)+(.34+.31*v)*u**6,v*depth]
  for(const s of sides){
    b.push(0,0,0,s===1?0:Math.PI)
    const n=low?12:28
    for(let i=-n;i<n;i++){
      const u=i/n,a=(i+1)/n
      b.quad(point(u,0),point(u,1),point(a,1),point(a,0),roof)
      if(!low)b.rod(point(u,0),point(u,1),.047,roof,5)
      b.beam(point(u,1),point(a,1),.096,.12,gold)
    }
    b.pop()
  }
  for(const s of sides){
    b.rod([s*w,y+1.06,0],[s*(w+.17),y+1.41,0],.14,brass,6,.04)
    b.sphere(s*w,y+1.12,0,.14,.14,.14,gold,6,4)
  }
}

function gateway(ctx,b,[x,z,yaw]){
  const plaza=yaw!==0,w=plaza?2.23:3.88,y=plaza?4.5:5.4
  const solid=(u,v,width,h,d)=>ctx.solid(x+u*Math.cos(yaw),STREET+elevation(x+u*Math.cos(yaw),z-u*Math.sin(yaw))+v,z-u*Math.sin(yaw),width,h,d,{yaw})
  b.push(x,0,z,yaw)
  for(const s of sides){
    const u=s*w
    b.box(u,.49,0,.92,.98,.94,slate)
    bands(b,rect(u,0,.45,.46),[.17,.86],porcelain,{h:.13,d:.09})
    b.rod([u,.93,0],[u,y+1.9,0],.335,red,12)
    for(const v of [.96,1.18,y-.39,y+.09])b.rod([u,v,0],[u,v+.11,0],.385,brass,10)
    for(const t of sides)b.box(u,2.96,t*.334,.065,3.3,.043,glow)
    solid(u,.49,.96,.98,.96)
    solid(u,(y+2.85)/2,.68,y+.95,.68)
    for(let i=0;i<3;i++)b.box(u,y+.12+i*.27,0,1+i*.39,.22,.93+i*.23,i===1?jade:red)
  }
  b.box(0,y+.77,0,2*w,1.43,.59,jade)
  for(const h of [y,y+1.48])b.box(0,h,0,2*w+1.48,.23,.86,red)
  for(const s of sides){
    b.push(0,0,0,s===1?0:Math.PI)
    for(let j=-6;j<=6;j++){
      const u=w*j/7
      b.box(u,y+.77,.33,.1,1.18,.12,brass)
      if(Math.abs(u)>1.69)ring(b,u,y+.82,.43,.185,.11,gold,8)
    }
    plaque(b,0,y+.8,.46)
    if(!plaza)lettering(b,'CHINATOWN',0,y,.45,.19,milk)
    for(const t of sides){
      b.beam([w*t,y-1.09,.02],[(w-1.31)*t,y,.02],.21,.22,red)
      b.rod([t*(w-.64),y-.1,.59],[t*(w-.64),y-.48,.59],.028,brass,4)
      lantern(b,t*(w-.64),y-.74,.59,.25,ctx.low)
    }
    b.pop()
  }
  eaves(b,y+1.62,w+1.04,1.23,plaza?brass:jade,ctx.low)
  solid(0,y+1.12,2*w+1.47,2.46,1.64)
  if(plaza){
    b.box(0,y+2.54,0,3.19,.81,1.15,red)
    eaves(b,y+2.97,2.17,.95,brass,ctx.low)
    solid(0,y+3,3.5,1.43,1.23)
  }
  b.pop()
}

export function chinatown(ctx){
  for(const site of gates){
    const b=new Batch()
    b.push(0,STREET,0)
    gateway(ctx,b,site)
    if(site[2]){
      b.box(-366,.025,-691,19,.04,14,slate)
      for(const x of [-373,-362]){
        b.box(x,.32,-694,4,.64,2,porcelain)
        ctx.solid(x,STREET+elevation(x,-694)+.32,-694,4,.64,2)
        for(let i=-1;i<=1;i++)b.sphere(x+i,.79,-694,.73,.59,.75,{kind:'leaf',color:0x49744a},6,4)
        b.box(x,.51,-692.55,4,.16,.81,{kind:'wood',color:0xae7148})
      }
      for(let i=0;i<3;i++)b.sphere(-367+i*.94,.59,-697,.85,1.6-i*.35,.8,slate,5,3)
    }
    b.pop()
    drape(b.build(ctx,{name:site[2]?'Facing Heaven Archway':'Little Bourke Street gateway'}))
  }
}
