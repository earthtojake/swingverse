// 477 Collins Street, City of Melbourne structure 807033.
// Keep the historic Collins frontage in front of the setback office floors.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,slash,lettering} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import {towerClock} from './towerClock.js'
import tiers from './olderfleet.json' with {type:'json'}

export const fleetDatum=elevation(16,474)
const levels=new Set(tiers.map(([h])=>h))
export const fleetStrip=(x,z,h)=>x>15&&x<113&&z>452&&z<495&&levels.has(h)
const buff={kind:'stone',color:0xd0aa76},cream={kind:'stone',color:0xf2d7a6}
const oak={kind:'stone',color:0x93654e},sand={kind:'stone',color:0xb58b67}
const metal={kind:'iron',color:0x332e38},slate={kind:'tar',color:0x3f4151}
const brass={kind:'zinc',color:0xc39956},steel={kind:'zinc',color:0x929da1}
const lamp={kind:'light',color:0xffca76}
const windows=[0x242337,0x344055,0x475968,0x586d81].map(color=>({kind:'glass',color}))

function arch(b,x,y,w,h,pointed,low){
  const r=w*.5,spring=y+h-r
  inset(b,x,(y+spring)/2,.1,w,h-r,windows[0])
  const count=pointed?4:8
  function point(i){
    const a=i*Math.PI/count
    return [x+r*Math.cos(a),spring+r*Math.sin(a)*(pointed?1.35:1),.11]
  }
  for(let i=0;i<count;i++){
    const a=point(i),c=point(i+1)
    b.tri([x,spring,.11],a,c,windows[0])
    slash(b,a[0],a[1],c[0],c[1],.18,.17,cream)
  }
  for(const s of [-1,1]){
    inset(b,x+r*s,(y+spring)/2,.16,.18,h-r,buff)
    inset(b,x+r*s,spring,.23,.4,.24,cream)
  }
  if(!low){
    inset(b,x,spring,.15,w,.13,brass)
    inset(b,x,y+h*.45,.16,.07,h*.9,brass)
    inset(b,x,y+.07,.19,w+.36,.14,cream)
  }
}

function heritage(b,z,w,h,bays,style,low){
  const gothic=style===sand,dx=w/bays
  b.push(gothic?16.25:15.81,0,z,-Math.PI/2-.0031)
  inset(b,0,h/2,0,w,h,style)
  const step=(h-7)/4
  for(let i=0;i<bays;i++){
    const x=(i+.5)*dx-w/2
    arch(b,x,.6,dx*.71,5.1,gothic,low)
    for(let j=0;j<4;j++){
      const y=7+j*step
      arch(b,x,y+.43,dx*.62,step-1.3,gothic,low)
    }
    if(i%2===0){
      inset(b,x-dx*.45,h/2,.25,.25,h,buff)
      b.box(x-dx*.45,h-.25,.28,.61,.5,.55,cream)
    }
  }
  for(let i=0;i<5;i++){
    const y=7+i*step
    b.box(0,y-.24,.15,w,.45,.45,buff)
    inset(b,0,y-.11,.39,w,.15,cream)
    if(!low)inset(b,0,y-.56,.32,w,.1,metal)
  }
  if(gothic){
    for(let i=-4;i<=4;i++){
      const x=i*dx
      for(const s of [-1,1])slash(b,x+s*dx*.48,h-.48,x,h+1.05,.32,.22,cream)
      b.rod([x,h+.92,.17],[x,h+1.65,.17],.16,brass,5,.02)
    }
  }else if(style===buff){
    b.box(0,h-.27,.35,6.6,1.17,.42,cream)
    lettering(b,'RECORD CHAMBERS',0,h-.28,.58,.44,metal)
  }
  b.pop()
}

export const fleetDial=[20.6,32.1,463.4,1.22,[2.08,2.08,2.08,2.08]]
function spire(ctx,b,y,start){
  const [x,,z]=fleetDial
  b.box(x,31.25,z,4,4.7,4,oak)
  for(const a of [-1,1])for(const c of [-1,1]){
    b.box(x+a*1.94,31.55,z+c*1.94,.31,5.3,.31,cream)
    b.rod([x+2*a,34,z+2*c],[x+2*a,36.4,z+2*c],.27,metal,5,.03)
  }
  b.box(x,33.74,z,4.52,.28,4.52,brass)
  b.rod([x,33.88,z],[x,41.2,z],2.84,slate,8,.18)
  b.rod([x,41.2,z],[x,43.6,z],.13,brass,6,.055)
  b.rod([x,41.85,z],[x,42.35,z],.33,brass,8,.21)
  ctx.solid(x,y+31.4,z,4.1,5,4.1)
  ctx.solid(x,y+35.4,z,3.3,3,3.3)
  ctx.solid(x,y+39.05,z,1.74,4.3,1.74)
  ctx.solid(x,y+42.4,z,.34,2.4,.34)
  towerClock(ctx,b,'Olderfleet',y,start,...fleetDial)
}

function office(b,w,base,h,low){
  const mid=(base+h)/2,rows=Math.round((h-base)/4.05)
  inset(b,w/2,mid,0,w,h-base,windows[1])
  if(w<1.3)return
  const n=Math.ceil(w/1.65)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w/n
    inset(b,x,mid,.024,w/n-.085,h-base,windows[2+(i%5===0?1:0)])
    if(i%10===0)inset(b,x-w/n*.42,mid,.138,.33,h-base,metal)
  }
  for(let j=0;j<rows;j++){
    const y=base+(h-base)*j/rows
    inset(b,w/2,y+.38,.056,w,.76,metal)
    inset(b,w/2,y+.81,.07,w,.14,steel)
    if(w>11&&!low)for(let k=1;k<=3;k++)inset(b,w*.76,y+.86*k,.095,w*.48,.16,metal)
    if(j%8===0&&w>11){
      b.box(w*.24,y+.27,.29,w*.48,.54,.65,metal)
      inset(b,w*.24,y+.46,.63,w*.48,.094,lamp)
    }
  }
}

export function olderfleet(ctx,start){
  const b=new Batch(),y=STREET+fleetDatum
  b.push(0,y,0)
  for(const [h,base,ring] of tiers){
    // Several intermediate survey slices overlap the same street walls.
    if(h===28.4||h===33.9)continue
    surveyTier(b,ring,h,.095,slate,w=>{
      if(h>45.4)office(b,w,base,h,ctx.low)
      else{
        const bottom=h===28.9?-3:h===29.9?28.9:h===33.4?32:base
        inset(b,w/2,(bottom+h)/2,0,w,h-bottom,h===28.9?oak:sand)
      }
    })
  }
  heritage(b,463.39,18.24,28.9,9,sand,ctx.low)
  heritage(b,477.98,10.88,32,6,buff,ctx.low)
  heritage(b,488.92,10.94,38.5,6,oak,ctx.low)
  spire(ctx,b,y,start)
  b.pop()
  b.build(ctx,{name:'Olderfleet'})
}
