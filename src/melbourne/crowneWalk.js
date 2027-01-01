// FP00000153 bows out over the river, beyond the Vicmap bank line.
// Retain the water under the timber deck and meet both stone quays.
import {Batch,STREET,planks,lamp} from '../island/water/kit.js'
import hotel from './crowne.json' with {type:'json'}

const beam={kind:'iron',color:0x3e3741},rail={kind:'zinc',color:0xb3a69a}
const timber={kind:'wood',color:0xad7855},edge={kind:'stone',color:0x92705a}

export function crowneWalk(ctx,bank){
  const b=new Batch(),level=.068
  b.push(0,STREET,0)
  for(let i=1;i<hotel.rim.length;i++){
    const [x,z]=hotel.rim[i-1],[u,v]=hotel.rim[i]
    const a=bank(z,0)-2,c=bank(v,0)-2,d=Math.hypot(v-z,u-x),yaw=Math.atan2(u-x,v-z)
    const dx=(v-z)/d,dz=(x-u)/d
    // The chord's outward normal points along local +X. Take collision
    // back under the land, without extending it through the river rail.
    const span=Math.max(x-a,u-c)*dx+.7
    const cx=(x+u)/2,cz=(z+v)/2
    ctx.solid(cx-span*dx/2,STREET-.2,cz-span*dz/2,span,.47,d+.56,{yaw,tag:'bridge'})
    ctx.solid(cx,STREET+.61,cz,.112,1.14,d+.02,{yaw,tag:'rail',grip:false})
    b.quad([x,level,z],[a,level,z],[c,level,v],[u,level,v],i%3?planks:timber)
    if(i===1)b.quad([x,-.34,z],[a,-.34,z],[a,level,z],[x,level,z],beam)
    if(i===hotel.rim.length-1){
      b.quad([c,-.34,v],[u,-.34,v],[u,level,v],[c,level,v],beam)
      b.box(u,.6,v,.076,1.2,.075,beam)
    }
    b.quad([x,-.34,z],[u,-.34,v],[c,-.34,v],[a,-.34,z],beam)
    b.push(cx,0,cz,yaw)
    b.box(0,-.166,0,.35,.47,d+.05,edge)
    b.box(0,-.49,0,.28,.19,d+.041,beam)
    b.box(0,1.17,0,.09,.082,d+.052,rail)
    for(const h of [.29,.55,.83])b.box(0,h,0,.03,.031,d+.04,beam)
    const n=Math.ceil(d/2.3)
    for(let j=0;j<n;j++)b.box(0,.59,(j/n-.5)*d,.076,1.18,.075,beam)
    if(i%2){
      b.rod([-.48,-3.45,0],[-.48,-.32,0],.31,beam,7)
      ctx.solid(cx-.48*dx,STREET-1.88,cz-.48*dz,.55,3.14,.55,{yaw,tag:'pier'})
    }
    if(i%5===1){
      b.box(0,.59,0,.19,1.18,.19,beam)
      b.box(0,1.31,0,.173,.23,.173,lamp)
      b.box(0,1.44,0,.23,.051,.23,beam)
    }
    b.pop()
    if(!ctx.low)for(let j=0;j<8;j++){
      const f=j/8,t=z+f*(v-z),l=a+f*(c-a),r=x+f*(u-x)
      b.quad([l,.073,t],[l,.073,t+.017],[r-.16,.073,t+.017],[r-.16,.073,t],beam)
    }
  }
  b.pop()
  b.build(ctx,{name:'North Wharf hotel boardwalk'})
}
