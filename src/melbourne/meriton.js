// Meriton Suites, 140 King Street. Council survey 903016 has three
// stepped tiers. Retain the service core within the crown screens.
import {Batch,STREET} from '../island/water/kit.js'
import {elevation} from './grade.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {stopLabel} from './platformSigns.js'

export const meritonDatum=elevation(-180,598)
export const meritonStrip=(x,z,h)=>x> -182&&x< -177&&z>582&&z<614&&[42.3,180.1,188.3].includes(h)
const deck={kind:'tar',color:0x515460},frame={kind:'iron',color:0x182739}
const bronze={kind:'zinc',color:0xc0924d},white={kind:'paint',color:0xe6e6d6}
const rail={kind:'zinc',color:0xb6c1c6},lit={kind:'light',color:0xffda8c}
const panes=[0x123041,0x284456,0x3a6176,0x467488,0x406c83,0x223b4b].map(color=>({kind:'glass',color}))

function glazing(b,w,a,c,rows,low,side){
  const cols=Math.max(1,Math.round(w/1.54)),dx=w/cols,h=(c-a)/rows
  for(let i=0;i<cols;i++){
    const x=(i+.5)*dx-w/2
    for(let j=0;j<rows;j+=low?2:1){
      const y=a+j*h,height=Math.min(c-y,low?2*h:h)
      const style=panes[(i*7+Math.floor(j/4)+side*2+(j%7===1?2:0))%6]
      inset(b,x,y+height/2,.03,dx-.055,height-.083,style)
      if(!low)inset(b,x,y+.25,.048,dx-.06,.43,panes[0])
    }
    if(i%2===0)b.box(x-dx/2,(a+c)/2,.095,.155,c-a,.18,rail)
  }
  for(let j=0;j<rows;j+=2)inset(b,0,a+h*j+.09,.21,w,.18,rail)
}

function screen(ctx,b,x,z,yaw,w,text){
  b.push(x,0,z,yaw)
  b.box(0,184.2,0,w,8.2,.38,bronze)
  for(let i=0;i<=(ctx.low?15:42);i++)
    inset(b,0,180.23+i*(ctx.low?.52:.19),.21,w,.065,frame)
  const n=Math.round(w/2.6)
  for(let i=0;i<=n;i++)b.box(w*(i/n-.5),184.2,.24,.37,8.2,.52,frame)
  b.box(0,188.16,.14,w+.46,.28,.93,rail)
  if(text)lettering(b,text,0,184.43,.54,text==='M'?4.85:3.86,white)
  ctx.solid(x,STREET+meritonDatum+184.2,z,w,8.2,.52,{yaw})
  b.pop()
}

function entrance(b){
  const x=-181.4,z=615.7
  for(let j=-2;j<=2;j++){
    const u=j*3.26,y=elevation(x+u,z)-meritonDatum
    b.push(x+u,y,z+.22,0)
    b.box(0,2.35,.083,3.27,5.06,.14,frame)
    for(const s of [-1,1]){
      inset(b,s*.765,1.97,.16,1.46,3.89,panes[j===0?0:2])
      b.box(s*1.57,2.44,.2,.135,5.1,.33,bronze)
      if(!j)b.box(s*.18,1.16,.25,.055,1.05,.12,rail)
    }
    b.pop()
  }
  const y=elevation(x,z)-meritonDatum
  b.push(x,y+4.12,z,0)
  b.box(0,0,.92,9.84,.23,1.84,frame)
  b.box(0,.39,1.74,9.84,.77,.27,frame)
  for(const s of [-1,1])b.box(s*3.13,-.13,1.6,3.03,.05,.18,lit)
  b.push(0,.4,1.9,0)
  stopLabel(b,'MERITON SUITES',0,.45,lit)
  b.pop()
  b.pop()
}

export function meriton(ctx){
  const b=new Batch()
  b.push(0,STREET+meritonDatum,0,0)
  // The street podium widens to the north. A pair of shallow returns
  // flanks the central window wall of the shaft.
  function tier(points,a,c,rows){
    const bottom=Math.max(0,a)
    for(let j=0;j<points.length;j++){
      const [x,z]=points[j],[u,v]=points[(j+1)%points.length]
      const w=Math.hypot(u-x,v-z)
      b.push((x+u)/2,0,(z+v)/2,-Math.atan2(v-z,u-x))
      b.box(0,(a+c)/2,-.07,w,c-a,.14,frame)
      if(w>1)glazing(b,w,bottom,c,rows,ctx.low,j)
      b.pop()
    }
  }
  tier([[-189.8,615.7],[-173.1,615.7],[-173.1,610.7],[-170,610.7],
    [-170,583.9],[-173.1,583.9],[-173.1,581.7],[-189.8,581.7]],-1.6,42.3,13)
  tier([[-184.9,610.7],[-170,610.7],[-170,583.8],[-184.9,583.8],
    [-184.9,591.5],[-184.4,591.5],[-184.4,602.8],[-184.9,602.8]],42.3,180.1,46)
  for(const [x,z,w,d,h] of [
    [-181.45,598.7,16.7,34,42.3],[-171.55,597.3,3.1,26.8,42.3],
    [-177.25,597.25,14.5,26.9,180.1],[-184.7,587.65,.4,7.7,180.1],[-184.7,606.75,.4,7.9,180.1]
  ])b.box(x,h-.12,z,w,.24,d,deck)
  for(const [x,z,w,d] of [[-180,594.39,8.75,5.75],[-177.74,601.76,4.25,4.5],[-177.12,598.39,3,2.25]])
    b.box(x,184.2,z,w,8.2,d,deck)
  screen(ctx,b,-177.45,610.28,0,14.3,'M')
  screen(ctx,b,-177.45,584.21,Math.PI,14.3)
  screen(ctx,b,-170.48,597.25,Math.PI/2,26.1,'MERITON')
  screen(ctx,b,-184.24,597.25,-Math.PI/2,26.1,'MERITON')
  entrance(b)
  b.pop()
  b.build(ctx,{name:'Meriton Suites'})
}
