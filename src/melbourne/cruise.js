// Approximate in-bounds segment of the downstream sightseeing cruise.
// A return loop uses the adjacent channel through each bridge.
import {CatmullRomCurve3,Vector3} from 'three'
import {Batch,WATER} from '../island/water/kit.js'

const course=new CatmullRomCurve3([
  [515.8,983],[516.55,974],[517.35,964],[518,950],[510,930],[473,890],[470,862],[459,810],
  [422,700],[408,649],[395,597],[358,491],[353,438],[361,417],
  [382,413],[397,435],[392,503],[416,570],[441,654],[448,721],
  [459,816],[461,862],[464,917],[470,974],[481,1000],[496,1006],[506,1002],[512,996],[514.7,990]
].map(([x,z])=>new Vector3(x,0,z)),true)
course.arcLengthDivisions=1400
const length=course.getLength(),speed=2.5,ramp=12,wait=15
export const cruisePeriod=length/speed+ramp+wait
const sample=new Vector3(),direction=new Vector3()
export function vessel(t){
  const a=Math.max(0,(t%cruisePeriod+cruisePeriod)%cruisePeriod-wait)
  const b=cruisePeriod-wait-a
  const distance=a<ramp?speed*a*a/(2*ramp):
    b<ramp?length-speed*b*b/(2*ramp):speed*(a-ramp/2)
  // Fit the chord between bow and stern so the stern clears the boarding stage.
  course.getPointAt((distance+length-9.5)%length/length,sample)
  course.getPointAt((distance+9.5)%length/length,direction).sub(sample)
  sample.addScaledVector(direction,.5)
  return {x:sample.x,y:WATER+1.195,z:sample.z,yaw:Math.atan2(direction.x,direction.z),
    w:4.6,d:19,h:3.05,tag:'tram',grip:true,roof:true}
}

const enamel={kind:'paint',color:0xfaf3e0},navy={kind:'paint',color:0x183353}
const brass={kind:'iron',color:0xc79a56},rail={kind:'zinc',color:0xd1d8dd}
const tyre={kind:'iron',color:0x19202c},lamp={kind:'light',color:0xffdb93}
const glazing=[0x153849,0x2c536d,0x204154].map(color=>({kind:'glass',color}))

function launch(b){
  // Taper the hull in plan, with a raised rub rail above the water.
  for(const [h,k,style] of [[-.6,.38,navy],[.38,.57,enamel],[.57,.71,tyre],[.71,.83,enamel]]){
    b.box(0,(h+k)/2,-1.5,4.5,k-h,16,style)
    const fore=(x,y)=>[x,y,9.5],aft=(x,y)=>[x,y,6.5]
    b.quad(fore(-.8,h),fore(.8,h),fore(.8,k),fore(-.8,k),style)
    b.quad(aft(2.25,h),aft(2.25,k),fore(.8,k),fore(.8,h),style)
    b.quad(aft(-2.25,k),aft(-2.25,h),fore(-.8,h),fore(-.8,k),style)
    b.quad(aft(-2.25,k),fore(-.8,k),fore(.8,k),aft(2.25,k),style)
  }
  b.box(0,1.05,-.8,4.28,.46,14.6,enamel)
  b.box(0,1.88,-.8,4.18,1.25,14.5,glazing[0])
  b.box(0,2.56,-.8,4.56,.2,14.98,enamel)
  b.box(0,2.69,-.8,4.32,.06,14.82,navy)
  for(const s of [-1,1]){
    for(let i=0;i<11;i++){
      const z=-8.05+i*1.32
      b.box(s*2.1,1.88,z+.66,.035,1.16,1.27,glazing[i%3])
      b.box(s*2.13,1.88,z,.085,1.35,.085,enamel)
      b.box(s*2.145,1.18,z+.66,.032,.089,1.32,brass)
      if(i%3===0)b.box(s*2.14,2.38,z+.66,.04,.046,.72,lamp)
    }
    b.box(s*2.13,1.88,6.45,.085,1.35,.085,enamel)
    for(const z of [-8.6,-4.6,1,5.7])b.rod([s*2.28,.27,z],[s*2.28,1.01,z],.105,tyre,8)
    for(const x of [.7,2.02])b.beam([s*x,1.26,7.33],[s*x,2.47,6.45],.1,.1,enamel)
    b.rod([s*2.11,.83,6.67],[s*2.11,1.5,6.67],.04,rail,6)
    b.rod([s*.7,.83,9.29],[s*.7,1.5,9.29],.04,rail,6)
    b.rod([s*.7,1.5,9.29],[s*2.11,1.5,6.67],.04,rail,6)
  }
  b.quad([-2,1.26,7.33],[2,1.26,7.33],[2,2.47,6.45],[-2,2.47,6.45],glazing[1])
  b.box(0,1.04,6.88,4.06,.46,.82,enamel)
  b.box(0,1.5,9.29,1.42,.069,.069,rail)
  b.box(0,1.12,-9.39,4.45,.58,.12,enamel)
  for(let i=-7;i<6;i++)b.box(0,2.73,i,4.32,.043,.05,rail)
}

export function sightseeing(ctx){
  const b=new Batch()
  b.push(0,-1.195,0)
  launch(b)
  b.pop()
  const mesh=b.build(ctx,{name:'Yarra sightseeing launch',dynamic:true,shadow:false})
  function update(t){
    const {x,y,z,yaw}=vessel(t)
    mesh.position.set(x,y,z)
    mesh.rotation.y=yaw
  }
  update(0)
  ctx.tick(update)
  // Use the same swept, moving roof support as the trains.
  const previous=ctx.movers
  ctx.movers=t=>{
    const hull=vessel(t)
    const cabin={...hull,x:hull.x-.8*Math.sin(hull.yaw),z:hull.z-.8*Math.cos(hull.yaw),
      d:14.98,h:1.89,y:WATER+1.775}
    hull.h=1.16
    hull.y=WATER+.25
    return [...previous(t),cabin,hull]
  }
}
