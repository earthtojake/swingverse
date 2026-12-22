// Route 96, from the end of the Spencer Street Bridge approach to
// Clarendon Street Junction. Distances along the centre line in metres.
import {Batch,STREET,steel,lamp,ashlar} from '../island/water/kit.js'
import {elevation} from './grade.js'
import {junctionPoint,junctionStop} from './normanbyProfile.js'
import {stopLabel} from './platformSigns.js'

const iron={kind:'iron',color:0x303143},bed={kind:'stone',color:0x78727a}
const asphalt={kind:'asphalt',color:0x464353},stripe={kind:'paint',color:0xffeda3}
const green={kind:'paint',color:0x187963},white={kind:'paint',color:0xe5dfd5}
const sides=[-1,1]
function point(d,u,h){
  const [x,z]=junctionPoint(d,u)
  return [x,STREET+elevation(x,z)+h,z]
}
function strip(b,a,c,u,w,y,k,m){
  const l=u-w/2,r=u+w/2
  b.quad(point(a,l,y),point(c,l,k),point(c,r,k),point(a,r,y),m)
}

function island(ctx,b,s){
  const d=junctionStop,u=s*4.85
  const [x,z,yaw]=junctionPoint(d,u)
  for(let j=-23;j<23;j++){
    const top=n=>.32-.06*Math.max(0,Math.abs(n)-19)
    const a=d+j,c=a+1
    strip(b,a,c,u,2.88,top(j),top(j+1),ashlar)
    strip(b,a,c,u-s*1.28,.23,top(j)+.018,top(j+1)+.018,stripe)
    for(const side of sides){
      const v=u+side*1.44
      b.quad(point(a,v,.046),point(c,v,.046),point(c,v,top(j+1)),point(a,v,top(j)),ashlar)
    }
  }
  // The boarding strip is part of the ground field. Each canopy has
  // separate inclined solids, leaving a clear aisle by the safety line.
  for(const k of [-11,11]){
    const v=d+k,[cx,cz]=junctionPoint(v,u)
    const h=elevation(cx,cz)+STREET
    const slope=(point(v+5,u,0)[1]-point(v-5,u,0)[1])/10
    b.push(cx,h,cz,yaw)
    b.beam([0,3.32-slope*5,-5],[0,3.32+slope*5,5],2.62,.2,green)
    b.beam([0,3.17-slope*5,-5],[0,3.17+slope*5,5],2.48,.1,lamp)
    ctx.solid(cx,h+3.32,cz,2.62,.2,10,{yaw,slope,tag:'shelter'})
    for(const j of [-4,4]){
      b.box(s*1.08,1.81+j*slope,j,.14,3.02,.16,iron)
      const [a,c]=junctionPoint(v+j,u+s*1.08)
      ctx.solid(a,h+1.81+j*slope,c,.14,3.02,.16,{yaw,grip:false,tag:'prop'})
    }
    b.box(s*.93,.81,0,.57,.12,5,steel)
    for(const j of [-2,0,2])b.box(s*.96,.55,j,.32,.5,.12,iron)
    const [a,c]=junctionPoint(v,u+s*.93)
    ctx.solid(a,h+.61,c,.58,.52,5,{yaw,slope,tag:'prop'})
    for(const face of sides){
      b.push(.85*s,2.68,0,face*Math.PI/2)
      if(face===1)b.box(0,0,0,7.9,.73,.16,iron)
      stopLabel(b,'125  CLARENDON ST JUNCTION',.1,.31,lamp)
      b.pop()
    }
    b.pop()
  }
  b.push(x,STREET+elevation(x,z),z,yaw)
  b.box(1.14*s,1.96,0,.12,3.43,.12,steel)
  b.box(1.14*s,3.22,0,1.19,1.14,.15,green)
  for(const face of sides){
    b.push(1.14*s,3.22,0,face>0?0:Math.PI)
    stopLabel(b,'96',.1,.55,lamp)
    b.pop()
  }
  b.pop()
}

export function normanby(ctx){
  const b=new Batch()
  for(let i=0;i<90;i++){
    const a=i*3,c=a+3
    strip(b,a,c,0,6.48,.079,.079,bed)
    if(c<=108)for(const s of sides){
      strip(b,a,c,s*3.38,.11,.094,.094,white)
      strip(b,a,c,s*11.22,.15,.094,.094,white)
      if(i%3===0)strip(b,a,c,s*7.35,.14,.094,.094,white)
    }
    if(a>=177)for(const s of sides){
      strip(b,a,c,s*8.24,10,.055,.055,asphalt)
      strip(b,a,c,s*12.62,.18,.083,.083,white)
      if(i%3===0)strip(b,a,c,s*9.49,.14,.083,.083,white)
    }
    for(const s of sides){
      for(const u of [.94,2.38]){
        strip(b,a,c,u*s,.21,.091,.091,iron)
        strip(b,a,c,u*s,.093,.104,.104,steel)
      }
      b.beam(point(a,s*1.66,6.92),point(c,s*1.66,6.92),.069,.069,iron)
    }
  }
  // Short pedestrian crossings meet the ramps beyond both ends.
  for(const d of [199,251])for(const s of sides){
    for(const k of [-1,1])strip(b,d+k*1.74,d+k*1.74+.16,s*7.97,9.25,.107,.107,white)
    for(let i=0;i<4;i++)strip(b,d-1.57,d+1.57,s*(4.47+i*.29),.16,.109,.109,stripe)
    strip(b,d-4.6*s,d-4.6*s+.38,s*9.46,6.11,.114,.114,white)
  }
  for(const d of [34,72,108,143,178,201,225,249,269]){
    const reach=d<178?11.9:13.5
    const anchor=d===143?24:reach
    b.beam(point(d,-reach,6.99),point(d,anchor,6.99),.07,.07,iron)
    for(const s of sides){
      // Span the intersection from the outside of the curve.
      const [x,y,z]=point(d,s>0?anchor:-reach,0)
      b.rod([x,y,z],[x,y+7.72,z],.135,iron,7,.084)
      b.box(x,y+7.69,z,.48,.56,.48,lamp)
    }
  }
  for(const s of sides)island(ctx,b,s)
  b.build(ctx,{name:'Clarendon Street Junction'})
}
