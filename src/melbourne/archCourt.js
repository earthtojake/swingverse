// The public room at the base of Collins Arch. Leave the links to
// William Street, Flinders Lane, Market Street and Collins Street open.
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {number} from './platformSigns.js'
import {planeTree} from './planeTree.js'
import {elevation,pave} from './grade.js'

const white={kind:'stone',color:0xe4d6be},shadow={kind:'stone',color:0xa6978b}
const bronze={kind:'iron',color:0x805439},brass={kind:'zinc',color:0xc19063}
const ink={kind:'iron',color:0x202835},bar={kind:'light',color:0xffda94}
const glass={kind:'glass',color:0x335467},sky={kind:'glass',color:0x597384}
const paving={kind:'stone',color:0x9c9796},rim={kind:'stone',color:0x615d66}
const leaf={kind:'leaf',color:0x659046},bark={kind:'wood',color:0x7b4934}
const wood=[0xae6333,0xe99045,0xd58037,0xc87946].map(color=>({kind:'wood',color,glow:.129}))
const sides=[-1,1]

// The faceted supports flare at the ceiling. Keep collision narrow at
// pavement level, under the projecting edge of the upper facade.
function pier(b,solid,x,z,h,yaw=0){
  b.push(x,0,z,yaw)
  const lower=[[0,-.89],[.47,0],[0,.89],[-.47,0]]
  const upper=[[-1.2,-1.05],[1.2,-1.05],[1.2,1.05],[-1.2,1.05]]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    const a=[lower[i][0],-.7,lower[i][1]],c=[lower[j][0],-.7,lower[j][1]]
    const u=[upper[i][0],h,upper[i][1]],v=[upper[j][0],h,upper[j][1]]
    b.tri(a,u,c,i%2?white:shadow)
    b.tri(u,v,c,i%2?shadow:white)
  }
  b.pop()
  solid(x,(h-.7)/2,z,1.24,h+.7,1.59,yaw)
}

function lobbies(shell,b,solid,low,datum,h){
  // Set back the four shop blocks to open the perimeter colonnade.
  for(const [x,u,z,v,name] of [
    [26,70.2,350.6,374.1,'OFFICES'],[79.3,96,350.6,370.2,'DINING'],
    [36,60,317.6,332.8,'RESIDENCES'],[82,96,317.6,332.8,'HOTEL']
  ]){
    const cx=(x+u)/2,cz=(z+v)/2
    shell.box(cx,(h-.6)/2,cz,u-x,h+.6,v-z,glass)
    solid(cx,(h-.6)/2,cz,u-x,h+.6,v-z)
    for(let i=0;i<4;i++){
      const w=i%2?v-z:u-x,d=i%2?u-x:v-z
      const n=Math.round(w/2.23),pitch=w/n
      b.push(cx,0,cz,i*Math.PI/2)
      b.push(0,0,d/2+.024)
      for(let j=0;j<n;j++){
        const a=j*pitch-w/2
        if(j%3===0)inset(b,a+pitch/2,h/2,.015,pitch-.07,h,sky)
        b.box(a,h/2,0,.092,h,.185,bronze)
        if(!low)inset(b,a+.045,h/2,.1,.034,h,brass)
        if((j+1)%3===0){
          inset(b,a+pitch/2,6.42,.05,pitch-.12,.14,brass)
          inset(b,a+pitch/2,6.17,.053,pitch-.12,.04,bar)
        }
      }
      inset(b,0,5.73,.17,w,.113,ink)
      b.box(0,h-.18,.09,w,.35,.31,ink)
      const doors=z<340?i===0:i===2
      if(doors){
        const g=elevation(cx,z<340?v:z)-datum
        b.box(0,g+4.38,.57,8,.36,1.46,bronze)
        b.box(0,g+4.18,1.15,7.68,.043,.092,bar)
        inset(b,0,g+4.99,.13,8,1.08,ink)
        lettering(b,name,0,g+4.99,.16,.56,bar)
        inset(b,0,g+1.94,.15,4.61,4.5,ink)
        for(const s of sides){
          inset(b,s*1.1,g+1.98,.18,2.11,4.1,sky)
          b.box(s*.31,g+1.51,.26,.077,1.56,.1,brass)
        }
      }
      b.pop()
      b.pop()
    }
  }
}

function williamLink(b,solid,low){
  const x=74.75,z=363.5
  b.push(x,0,z)
  // The lane rises on the same graded surface as both footways.
  b.box(0,7.54,0,9.4,1.27,25.9,shadow)
  solid(x,7.54,z,9.4,1.27,25.9)
  for(const s of sides){
    b.box(s*4.27,3.46,0,.52,7.14,25.82,bark)
    solid(x+s*4.27,3.46,z,.52,7.14,25.82)
    b.box(s*4.63,4.02,12.35,.99,8.1,1.21,shadow)
    b.box(s*3.78,1.95,0,.068,.074,24.76,brass)
    b.box(s*3.92,1.24,0,.055,.051,25.2,bar)
    b.push(0,0,s*12.96,s<0?Math.PI:0)
    inset(b,0,7.54,0,8.43,.93,ink)
    lettering(b,s>0?'MARKET STREET':'WILLIAM STREET',0,7.54,.02,.55,bar)
    b.pop()
  }
  for(let i=0;i<=40;i+=low?2:1){
    const v=-12.74+.637*i
    b.box(0,6.85,v,8.14,.17,.1,brass)
    for(const s of sides)b.box(s*3.97,3.4,v,.17,6.91,.1,brass)
    if(i%5===2)b.box(0,6.73,v,1.7,.08,.17,bar)
  }
  b.pop()
}

function ceiling(b,h,low){
  // The timber lattice turns the corner above the public steps.
  for(const [x,u,z,v] of [[21.4,100,313.3,334.6],[21.6,100,349.2,373.4]]){
    b.box((x+u)/2,h-.11,(z+v)/2,u-x,.22,v-z,bark)
    for(let a=x+.36;a<u;a+=low?2.18:1.09){
      b.box(a,h-.27,(z+v)/2,.105,.28,v-z,brass)
      if(!low&&a>60&&a<82&&z<340)for(let k=z+.1;k<v-1.2;k+=1.09){
        b.beam([a,h-.26,k],[a+1.09,h-.26,k+1.09],.077,.24,bronze)
      }
    }
    for(let c=z+.4;c<v;c+=low?4.36:2.18){
      b.box((x+u)/2,h-.25,c,u-x,.19,.094,brass)
    }
    for(const c of [z+.72,v-.72]){
      b.box((x+u)/2,h-.45,c,u-x,.45,.46,white)
      b.box((x+u)/2,h-.69,c,u-x,.061,.081,bar)
    }
  }
  b.push(21.07,h-1.01,357.5,-Math.PI/2)
  b.box(0,0,0,15.26,1.83,.67,ink)
  number(b,447,-5.58,0,.35,1.17,bar)
  lettering(b,'COLLINS ARCH',1.51,0,.36,1.03,bar)
  b.pop()
}

function court(b,solid,low,datum){
  function slab(x,z,u,v,dy,style){
    const y=dy-datum
    pave(b,[[x,y,z],[x,y,v],[u,y,v],[u,y,z]],style)
  }
  slab(16.5,312.6,100.3,377,.052,paving)
  slab(17,377,73,382.9,.052,paving)
  for(let x=17;x<100;x+=low?4:2)slab(x,333.02,x+.052,350.6,.066,rim)
  for(const z of [336.7,346.6])slab(16.5,z,100.3,z+.28,.072,rim)
  slab(70.3,350,79.2,383.2,.069,shadow)
  for(const x of [70.8,78.8])slab(x,350,x+.2,383.2,.076,rim)
  for(const z of [336.3,347]){
    for(const x of [27,41,54,88]){
      if(z<340&&x===54)continue
      const y=elevation(x,z)-datum
      b.box(x,y+.24,z,5.46,.51,1.69,rim)
      b.box(x,y+.51,z,5.65,.14,1.84,white)
      b.box(x,y+.6,z,5.06,.09,1.31,leaf)
      solid(x,y+.3,z,5.6,.61,1.77)
      planeTree(b,x,y+.62,z,2.33,((x+z)*.47)%1,low)
      solid(x,y+2.7,z,.35,4.36,.35,0,.175)
    }
  }
}

// The OCULUS public realm plan puts the amphitheatre between the two
// Market Street lobbies. The stone stair skirts the end grain of the
// timber seats. A second route follows the footway to the north.
function theatre(b,solid,low,datum){
  const base=elevation(79.55,316.5)-datum,rise=.167
  const high=base+16*rise
  for(let i=0;i<16;i++){
    const y=base+(i+1)*rise,z=316.75+.5*i
    b.box(79.55,y/2,z,3.54,y,.5,shadow)
    solid(79.55,y/2,z,3.54,y,.5)
    b.box(79.55,y+.002,z-.223,3.56,.021,.059,white)
  }
  for(let i=0;i<8;i++){
    const z=317+i,y=base+(i+1)*2*rise
    b.box(71.03,y/2,z,13.5,y,1,bark)
    solid(71.03,y/2,z,13.5,y,1)
    for(let j=0;j<9;j++){
      const x=65.03+j*1.5,lip=((j*11+i*5)%7)*.06
      b.box(x,y-.162,z-lip/2,1.492,.33,1+lip,wood[(i+3*j)%4])
      if(!low){
        for(const h of [.11,.223])insetTimber(b,x,y-h,z-.51-lip,1.47)
        b.box(x,y+.01,z+.11,1.47,.017,.018,bark)
      }
    }
  }
  b.box(72.8,high/2,325.6,17.04,high,2.2,shadow)
  solid(72.8,high/2,325.6,17.04,high,2.2)
  // Descend to the natural crossfall on the court side. Split the
  // width into strips to keep each ramp toe close to the terrain.
  const end=334.65,length=end-326.7
  for(let i=0;i<6;i++){
    const x=64.28+i*2.84,endLevel=elevation(x+1.42,end)-datum
    const a=elevation(x,end)-datum,c=elevation(x+2.84,end)-datum
    b.quad([x,high,326.7],[x,a,end],[x+2.84,c,end],[x+2.84,high,326.7],shadow)
    solid(x+1.42,endLevel/2,326.7+length/2,2.84,high,length,0,0,(endLevel-high)/length)
    if(i===0||i===5){
      const u=i?x+2.84:x,y=i?c:a
      b.quad([u,0,326.7],[u,high,326.7],[u,y,end],[u,0,end],rim)
      b.beam([u,high+.94,326.7],[u,y+.94,end],.09,.092,brass)
      for(let k=0;k<=5;k++)b.box(u,high+(y-high)*k/5+.47,326.7+length*k/5,.078,.94,.078,bronze)
      solid(u,(high+y)/2+.47,326.7+length/2,.1,.94,length,0,0,(y-high)/length)
    }
  }
  b.beam([81.22,base+1.1,316.5],[81.22,high+1.02,324.5],.09,.092,brass)
  for(let i=0;i<=4;i++)b.box(81.22,base+i*4*rise+.53,316.5+2*i,.088,1.06,.088,bronze)
}

function insetTimber(b,x,y,z,w){
  b.quad([x+w/2,y-.009,z],[x-w/2,y-.009,z],[x-w/2,y+.009,z],[x+w/2,y+.009,z],bark)
}

export function archCourt(shell,b,solid,low,datum,h){
  lobbies(shell,b,solid,low,datum,h)
  for(let i=0;i<10;i++){
    const x=22.58+i*8.47
    for(const z of [314.12,333.93,350.02,382.64-(x-21.3)*.127]){
      if(x>60&&x<81&&z===333.93||x>70&&x<79&&z>=349)continue
      pier(shell,solid,x,z,h,z>365?.126:0)
    }
  }
  for(const x of [22.58,98.81])for(const z of [320.76,327.34,357.64,365.33])
    pier(shell,solid,x,z,h,Math.PI/2)
  ceiling(b,h,low)
  court(b,solid,low,datum)
  williamLink(b,solid,low)
  theatre(b,solid,low,datum)
}
