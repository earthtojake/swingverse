// Route 70, measured from the tangent on Flinders Street. The +z axis
// of the car points back towards the CBD even when travelling east.
import {CatmullRomCurve3,Vector3} from 'three'
import {railFloor} from './cutting.js'
import {elevation} from './grade.js'
import {Batch,STREET} from '../island/water/kit.js'
import {stopLabel} from './platformSigns.js'

const curve=new CatmullRomCurve3([
  [232,-720],[233,-731],[237,-742],[245,-752],[257,-759],[272,-762],
  [304,-770],[343,-784],[386,-809],[423,-840],[488,-910],
  [534,-957],[582,-1001],[620,-1047],[674,-1082],[719,-1114],
  [767,-1149],[818,-1186],[866,-1221]
].map(([x,z])=>new Vector3(x,0,z)))
curve.arcLengthDivisions=1200
export const parkLength=curve.getLength()
const samples=[],parkStart=curve.getPointAt(51/parkLength)
for(let i=0;i<=Math.ceil(parkLength);i++){
  const t=Math.min(1,i/parkLength),p=curve.getPointAt(t),v=curve.getTangentAt(t)
  const yaw=i?Math.atan2(-v.x,-v.z):0
  // The deck holds its approach elevation across the railway cutting
  // then returns to the park surface before William Barak Bridge.
  const y=i<52?elevation(p.x,p.z):i<165?elevation(parkStart.x,parkStart.z):
    Math.max(0,1-(i-165)/177)*elevation(parkStart.x,parkStart.z)
  samples.push([p.x,p.z,y,yaw])
}
export function parkTrack(d,lateral=0){
  if(d<0)return [232+lateral,-720-d,elevation(232+lateral,-720-d),0]
  const i=Math.min(Math.floor(d),samples.length-2),t=Math.min(1,d-i)
  const a=samples[i],b=samples[i+1]
  const yaw=a[3]+(b[3]-a[3])*t
  return [a[0]+(b[0]-a[0])*t+lateral*Math.cos(yaw),
    a[1]+(b[1]-a[1])*t-lateral*Math.sin(yaw),a[2]+(b[2]-a[2])*t,yaw]
}

export const parkStops=[[435,'7A  BARAK BRIDGE'],[720,'7B  ROD LAVER ARENA']]
export function parkCar(d,side){
  // Change tracks beyond the last platform, outside the player boundary.
  const t=Math.min(1,Math.max(0,(d-780)/(parkLength-780)))
  const offset=side<0?-1.9:1.9*(1-2*t*t*(3-2*t))
  const [x,z,y,yaw]=parkTrack(d,offset)
  const slope=(parkTrack(d-13,offset)[2]-parkTrack(d+13,offset)[2])/26
  return [x,z,y,yaw,slope]
}

const concrete={kind:'stone',color:0xa39a91},steel={kind:'iron',color:0x4b515e}
const rail={kind:'iron',color:0xd4d9e3},yellow={kind:'paint',color:0xffcb48}
const green={kind:'paint',color:0x147758},road={kind:'asphalt',color:0x494c58}
const point=(d,u,h)=>{
  const [x,z,y]=parkTrack(d,u)
  return [x,STREET+y+h,z]
}

function platform(ctx,b,d,side,label){
  const [x,z,,yaw]=parkTrack(d,4.93*side)
  const angle=yaw+(side<0?Math.PI:0)
  b.push(x,STREET,z,angle)
  function box(u,y,v,w,h,l,m){
    b.box(u,y,v,w,h,l,m)
    ctx.solid(x+u*Math.cos(angle)+v*Math.sin(angle),STREET+y,z-u*Math.sin(angle)+v*Math.cos(angle),
      w,h,l,{yaw:angle,tag:'platform'})
  }
  box(0,.15,0,2.9,.3,40,concrete)
  b.box(-1.29,.315,0,.22,.03,40,yellow)
  for(const s of [-1,1]){
    if(d!==720||s===side)box(0,.075,s*20.57,2.9,.15,1.14,concrete)
    box(1.13,1.74,s*7,.14,2.96,.14,steel)
    box(.94,.58,s*5,.54,.56,2.9,steel)
    b.box(.94,.89,s*5,.58,.06,3,concrete)
    b.push(1,2.62,s*7,Math.PI/2)
    b.box(0,0,0,1.44,1.13,.13,green)
    stopLabel(b,'70',.08,.61,yellow)
    b.pop()
  }
  box(.12,3.34,0,2.67,.19,16,green)
  b.box(.12,3.21,0,1.62,.06,14,{kind:'light',color:0xffefd4})
  b.push(.93,2.67,0,-Math.PI/2)
  b.box(0,0,0,10.2,.85,.16,steel)
  for(const a of [0,Math.PI]){
    b.push(0,0,0,a)
    stopLabel(b,label,.097,.47,yellow)
    b.pop()
  }
  b.pop()
  b.pop()
}

// Gabled council tram-stop structures 900771 and 900772. Keep the
// boarding edge straight and widen the railway-side rear apron.
function arenaShelter(ctx,b,side){
  const d=side<0?767.4:768.2,offset=side<0?6.4:5.1
  const top=side<0?3.8:3.9,half=side<0?1.5:1.62,length=side<0?6.4:6.14
  const [x,z,,yaw]=parkTrack(d,side*offset),angle=yaw+(side<0?Math.PI:0)
  const c=Math.cos(angle),s=Math.sin(angle)
  function solid(u,y,v,w,h,l,rotation=angle,slope=0){
    ctx.solid(x+u*c+v*s,STREET+y,z-u*s+v*c,w,h,l,{yaw:rotation,slope,tag:'platform'})
  }
  b.push(x,STREET,z,angle)
  const width=side<0?4.4:3.16,edge=3.48-offset,centre=edge+width/2
  const end=775
  const v=side*(d-(740+end)/2)
  b.box(centre,.15,v,width,.3,35.1,concrete)
  solid(centre,.15,v,width,.3,35.1)
  b.box(edge+.16,.315,v,.22,.03,35,yellow)
  b.box(centre,.075,side*(d-end-.57),width,.15,1.14,concrete)
  solid(centre,.075,side*(d-end-.57),width,.15,1.14)
  const eave=top-.55
  for(const sign of [-1,1]){
    const u=sign*half,k=sign*(length/2-.45)
    b.quad([0,top,-length/2],[0,top,length/2],[u,eave,length/2],[u,eave,-length/2],green)
    b.box(u,eave-.08,0,.1,.16,length,steel)
    solid(u/2,(top+eave)/2-.05,0,length,.1,half,angle+Math.PI/2,-sign*.55/half)
    b.box(1.12,(eave+.3)/2,k,.12,eave-.3,.12,steel)
    solid(1.12,(eave+.3)/2,k,.12,eave-.3,.12)
    b.box(0,eave-.1,k,half*2,.13,.12,steel)
    for(const t of [-1,1])b.beam([0,top-.06,k],[t*half,eave-.07,k],.09,.12,rail)
    b.box(.91,1.47,sign*1.14,.08,1.98,2.26,{kind:'glass',color:0x77949b})
    b.box(.85,1.49,sign*1.14,.05,.074,2.26,yellow)
  }
  solid(.91,1.47,0,.08,1.98,4.54)
  b.box(.66,.75,0,.54,.12,3.68,steel)
  solid(.66,.75,0,.54,.12,3.68)
  for(const t of [-1,1])b.box(.66,.5,t*1.39,.39,.44,.13,steel)
  b.box(0,eave-.14,0,.2,.08,4.13,{kind:'light',color:0xffeabd})
  b.push(.85,2.71,0,-Math.PI/2)
  b.box(0,0,0,3,.51,.12,green)
  stopLabel(b,'70   7B',.075,.33,yellow)
  b.pop()
  b.pop()
}

export function batmanAvenue(ctx){
  const b=new Batch()
  // Adjacent strips share endpoints, including on the quarter turn.
  for(let d=0;d<parkLength;){
    const end=Math.min(parkLength,d+(d<80?2:5))
    const strip=(u,w,h,m)=>b.quad(point(d,u-w/2,h),point(end,u-w/2,h),
      point(end,u+w/2,h),point(d,u+w/2,h),m)
    const deck=d>=60&&d<340
    const half=deck?15:4
    strip(0,half*2,.17,road)
    if(deck){
      const [x,y,z]=point(d,0,.17),[a,h,c]=point(end,0,.17)
      const length=Math.hypot(a-x,c-z),yaw=Math.atan2(a-x,c-z)
      ctx.solid((x+a)/2,(y+h)/2-.46,(z+c)/2,2*half,.92,length+.46,
        {yaw,slope:(h-y)/length,tag:'bridge'})
      b.quad(point(d,-half,-.75),point(d,half,-.75),point(end,half,-.75),point(end,-half,-.75),concrete)
      for(const s of [-1,1]){
        b.quad(point(d,s*half,-.75),point(end,s*half,-.75),
          point(end,s*half,.58),point(d,s*half,.58),concrete)
        strip(s*13.6,2.7,.19,concrete)
        strip(s*8.45,.13,.184,rail)
        b.rod(point(d,s*half,1.21),point(end,s*half,1.21),.06,steel,5)
        b.rod(point(d,s*half,.55),point(d,s*half,1.21),.055,steel,5)
        if([60,95,120,155,180,210,240].includes(d)){
          const [u,v,w]=point(d,s*10,-.72)
          const base=STREET+(railFloor(u,w)??0)
          b.rod([u,base,w],[u,v,w],.64,concrete,8)
          ctx.solid(u,(v+base)/2,w,1.28,v-base,1.28,{r:.64,tag:'pier'})
        }
      }
    }
    for(const s of [-1,1]){
      for(const k of [-.7,.7])strip(s*1.9+k,.15,.218,rail)
      b.rod(point(d,s*1.9,6.94),point(end,s*1.9,6.94),.033,steel,4)
    }
    d=end
  }
  for(let d=64;d<parkLength;d+=36){
    if(parkStops.some(([u])=>Math.abs(u-d)<25))continue
    const w=d<340?11.9:d>=740&&d<780?8.55:4.42
    for(const s of [-1,1])b.rod(point(d,s*w,.15),point(d,s*w,7.35),.107,steel,7)
    b.rod(point(d,-w,7),point(d,w,7),.066,steel,5)
  }
  for(const [d,name] of parkStops)for(const s of [-1,1])platform(ctx,b,d,s,name)
  for(const side of [-1,1])arenaShelter(ctx,b,side)
  b.build(ctx,{name:'Batman Avenue tramway'})
}
