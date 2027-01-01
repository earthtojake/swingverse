// The City Road fleet is at street level underneath this circuit. Sample the
// ramp profiles explicitly, including pitch, instead of using roadElevation.
import {Batch,STREET} from '../island/water/kit.js'
import {motor} from '../world/street/motors.js'
import {carShape} from '../world/street/motors/car.js'
import {southPoint,access} from './southWay.js'
import {kLevel} from './kingsProfile.js'

const route=[]
let length=0
function add(d,u,h){
  const [x,z]=southPoint(d,u),last=route.at(-1)
  if(last)length+=Math.hypot(x-last.x,z-last.z)
  route.push({x,z,y:STREET+.064+h,s:length})
}
for(const side of [1,-1]){
  const profile=access(side),start=profile[0][0]
  for(let d=side>0?start:222;d>=start&&d<=222;d+=side){
    const t=Math.min(1,Math.max(0,(d-59)/41))
    add(d,side*(15-5.5*t*t*(3-2*t)),d>59?13:kLevel(d,profile))
  }
  // Return off the playable end of the southern viaduct.
  if(side===1)for(let i=1;i<48;i++){
    const a=Math.PI*i/48
    add(222+9.5*Math.sin(a),9.5*Math.cos(a),13)
  }
}
// Simplified carpark turnaround beneath the flyover. The western ramp
// reaches its toe ten metres before the eastern ramp.
for(let i=1;i<=72;i++){
  const t=i/72,f=t*t*(3-2*t)
  add(-186+10*f-60*t*(1-t),-15+30*f,0)
}
const speed=8
export const rampPeriod=length/speed
function sample(s){
  s=(s%length+length)%length
  let a=0,c=route.length-1
  while(c-a>1){
    const m=(a+c)>>1
    if(route[m].s<=s)a=m
    else c=m
  }
  const p=route[a],q=route[c],t=(s-p.s)/(q.s-p.s)
  return [p.x+t*(q.x-p.x),p.y+t*(q.y-p.y),p.z+t*(q.z-p.z)]
}

export function rampTraffic(ctx){
  const colors=[0x773343,0xd9d5ca,0x435876,0x393a46,0x919ca8,0x376963]
  const count=ctx.low?6:12,cars=[],shapes=[]
  for(let i=0;i<count;i++){
    const type=i%3===1?'wagon':'sedan',variant=i%3
    const {w,length:l,waist,roofY,wind,back}=carShape(type,variant)
    const b=new Batch()
    motor(b,type,colors[i%colors.length],ctx.low?2:1,false,variant)
    const mesh=b.build(ctx,{name:'Crown ramp car',dynamic:true})
    function body(offset,w,h,d){
      const s={id:260000+shapes.length,w,h,d,tag:'car',camera:true,player:true,roof:true,grip:false,offset}
      shapes.push(s)
      return s
    }
    const hood=body(0,2*w,waist,2*l),cab=body((wind-back)/2,2*w-.24,roofY-waist,wind+back)
    cars.push({mesh,hood,cab,phase:i*length/count})
  }
  let last
  function update(t){
    if(t===last)return shapes
    last=t
    for(const {mesh,hood,cab,phase} of cars){
      const s=t*speed+phase,[x,y,z]=sample(s)
      const [a,b,c]=sample(s-1),[u,v,w]=sample(s+1)
      const yaw=Math.atan2(u-a,w-c),dx=Math.sin(yaw),dz=Math.cos(yaw),grade=(v-b)/2
      const omega=speed*(dz*(u+a-2*x)-dx*(w+c-2*z))
      mesh.position.set(x,y,z)
      mesh.rotation.set(-Math.atan(grade),yaw,0,'YXZ')
      for(const box of [hood,cab]){
        const o=box.offset
        box.x=x+dx*o
        box.z=z+dz*o
        box.y=y+grade*o+box.h*.5+(box===cab?hood.h:0)
        box.yaw=yaw
        box.slope=grade
        box.vx=dx*speed+dz*o*omega
        box.vz=dz*speed-dx*o*omega
        box.omega=omega
      }
    }
    return shapes
  }
  update(0)
  ctx.tick(update)
  const previous=ctx.movers
  ctx.movers=(t,p)=>{
    const list=previous(t,p)
    // Keep numbered bodies out of distant physics queries. Drawing has
    // its own tick, including when the camera is detached from the player.
    if(p&&(p.x<585||p.x>1250||p.z<395||p.z>800))return list
    for(const s of update(t))list.push(s)
    return list
  }
}
