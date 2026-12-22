import {Batch,STREET} from '../island/water/kit.js'
import {both,iron,glass,inset,lettering,milk,pitch} from '../world/bridge/landing/relief.js'
import {elevation,pave} from './grade.js'
import {parliamentCuts} from './stationCuts.js'

const concrete={kind:'stone',color:0xb9b2aa},tile={kind:'stone',color:0xe5d5bd}
const steel={kind:'zinc',color:0xa7b6c1},blue={kind:'paint',color:0x125abb}
const yellow={kind:'paint',color:0xffbd32},charcoal={kind:'stone',color:0x605c60}
const lamp={kind:'light',color:0xfff4d4}

function sign(b,y,z,w,label){
  b.box(0,y,z,w,.71,.17,blue)
  for(const turn of [0,Math.PI]){
    b.push(0,y,z,turn)
    lettering(b,label,0,0,.097,Math.min(.39,(w-.24)/(.87*label.length)),milk)
    b.pop()
  }
}

function entrance(ctx,cut){
  const {name,x,z,yaw,pos,r,top,steps,floor,length}=cut
  const b=new Batch(),base=STREET+top,h=floor-top
  // Join the rounded Macarthur stair surround to the Spring Street
  // footpath. The grass otherwise cuts off the top of the stairs.
  if(name==='Macarthur'){
    const y=STREET+.083
    pave(b,[[-134.6,y,-1014],[-134.6,y,-1006.4],[-129.8,y,-1006.4],[-129.8,y,-1014]],concrete)
  }
  b.push(x,base,z,yaw)
  const ground=(d,u)=>elevation(...pos(d,u))-top
  function block(u,y,d,w,height,depth,m){
    b.box(u,y,d,w,height,depth,m)
    const [a,c]=pos(d,u)
    ctx.solid(a,base+y,c,w,height,depth,{yaw})
  }
  const north=name==='Nicholson'||name==='Lonsdale'
  for(const {start,depth,floor:level,edge} of steps){
    const y=level-top
    b.box(0,y-.12,start+depth/2,r*2,.24,depth,concrete)
    if(depth<1)b.box(0,y+.005,start+.035,2*r,.01,.068,edge?yellow:charcoal)
    if(depth>1&&north)b.box(0,y+.006,start+.35,2*r-.35,.012,.49,yellow)
  }
  // The retaining walls follow the surface above each flight. Below
  // the handrails the tile courses follow the steps down to the gates.
  const n=Math.ceil(length/1.5),span=length/n
  for(const s of both){
    const u=s*r
    for(let i=0;i<n;i++){
      const a=i*span,c=a+span,d=(a+c)/2,y=ground(d,u)
      block(u,(y+.32+h)/2,d,.22,y+.74-h,span+.004,concrete)
      b.box(u,y+.36,d,.29,.11,span,iron)
      b.box(u,y+.72,a,.064,.76,.075,steel)
      for(const v of [.57,1.07])
        b.rod([u,ground(a,u)+v,a],[u,ground(c,u)+v,c],.046,steel,6)
      for(let j=1;j<5;j++)b.box(u,y+.72,a+j*span/5,.036,.7,.036,iron)
      if(!ctx.low)for(let j=0;j<6;j++){
        const k=h+.35+j*.65
        if(k<y-.2)insetSide(b,u-s*.116,k,d,span-.023,s)
      }
    }
    let last=0
    for(const step of steps){
      const p=[u-.2*s,last+.93,step.start]
      const q=[p[0],step.floor-top+.93,step.start+step.depth]
      b.rod(p,q,.049,steel,6)
      if(step.edge||step.depth>1)b.rod(p,[u,p[1]-.15,p[2]],.038,iron,5)
      last=step.floor-top
    }
    block(u,1.87,0,.15,4.12,.17,iron)
    b.box(u,2.22,0,.19,.93,.21,blue)
    b.box(u,2.22,-.116,.115,.72,.03,lamp)
    b.box(u-s*.17,h+1.72,length-1.25,.1,.17,1.64,lamp)
  }
  sign(b,3.46,0,2*r+.22,'PARLIAMENT')
  const [a,c]=pos(0)
  ctx.solid(a,base+3.46,c,2*r+.22,.71,.17,{yaw})
  const cap=ground(length,0)+.95
  block(0,(h+cap)/2,length,2*r+.21,cap-h,.34,concrete)
  b.box(0,h+1.28,length-.21,2*r-.26,2.58,.09,pitch)
  for(let u=-r+.23;u<r-.15;u+=.14)b.box(u,h+1.25,length-.28,.036,2.52,.074,steel)
  b.box(0,h+2.54,length-.35,r*2,.09,.28,lamp)
  sign(b,h+2.87,length-.32,r*2-.19,'CITY LOOP')
  b.box(0,cap+.05,length,2*r+.26,.12,.39,iron)
  if(north)b.box(0,.092,-.52,2*r-.19,.025,.61,yellow)
  b.pop()
  b.build(ctx,{name:'Parliament Station '+name})
}

function insetSide(b,u,y,d,w,s){
  b.push(u,y,d,-s*Math.PI/2)
  inset(b,0,0,0,w,.617,tile)
  b.pop()
}

// The lift shaft and adjoining service block use the 902060 roof tiers.
function lift(ctx){
  const x=-433.35,z=-1015.2,base=STREET+elevation(x,z)
  const b=new Batch()
  b.push(x,base,z)
  function block(u,y,v,w,h,d,m){
    b.box(u,y,v,w,h,d,m)
    ctx.solid(x+u,base+y,z+v,w,h,d,{})
  }
  block(0,4.95,0,4.5,11.1,4.75,concrete)
  block(-.04,4.25,3.39,3,9.7,2.5,concrete)
  block(-1.28,2.4,3.25,5.5,6,1.75,charcoal)
  for(const s of both){
    b.push(s*2.26,0,0,s*Math.PI/2)
    for(let i=0;i<12;i++)b.box(i*.35-1.93,8.22,0,.16,3.9,.14,iron)
    b.pop()
  }
  b.box(0,10.49,0,4.78,.15,4.99,iron)
  b.push(-2.27,0,-.12,-Math.PI/2)
  inset(b,0,1.44,.01,2.64,2.92,pitch)
  for(const s of both)inset(b,s*.575,1.36,.04,1.13,2.73,steel)
  inset(b,1.48,1.2,.04,.25,.52,iron)
  inset(b,1.48,1.27,.06,.11,.12,lamp)
  b.box(0,3.18,.5,4,.16,1.17,glass)
  sign(b,3.58,1,4.09,'PARLIAMENT')
  lettering(b,'LIFT',0,2.9,.06,.205,milk)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Parliament Station lift'})
}

export function parliamentStation(ctx){
  for(const cut of parliamentCuts)entrance(ctx,cut)
  lift(ctx)
}

export const liftTower=(x,z,h)=>x> -435&&x< -433&&z> -1016&&z< -1011&&[5.4,9.1,10.5].includes(h)
