import {Batch,STREET,ashlar,steel,planks,lamp} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'

const silver={kind:'zinc',color:0xb4c0c2}
const glass={kind:'glass',color:0x6aa4ab}
const iron={kind:'iron',color:0x364044}
const red={kind:'paint',color:0xc52d24}
const edge={kind:'paint',color:0xff5342}

// The rail alignment follows survey 800304. Keep the passenger deck and
// the open girders separate. The nine moving outlines are interpretations.
export function sandridge(ctx,b,world,yaw,length,[start,end]){
  for(const u of [-8.1,-5.4,-4.5,4.5]){
    b.box(u,STREET-.57,length/2,.33,1.23,length,iron)
    for(const y of [.1,-1.23])b.box(u,STREET+y,length/2,.55,.15,length,steel)
  }
  for(let d=1;d<length;d+=2.6){
    b.box(-6.25,STREET-.21,d,4.6,.26,.31,steel)
    b.rod([-8,STREET-.42,d],[-5.5,STREET-.42,d+2.55],.08,silver,4)
  }
  for(const x of [-7.6,-6])b.box(x,STREET+.16,length/2,.1,.18,length,silver)
  const span=(end-start)/128
  for(let i=0;i<128;i++){
    const d=start+(i+.5)*span
    b.box(4.18,STREET+1.05,d,.08,2.1,span-.045,glass)
    b.box(4.11,STREET+1.05,d-span/2,.1,2.12,.065,silver)
    if(!ctx.low){
      b.box(4.12,STREET+1.66,d,.06,.077,span*.72,silver)
      for(let j=0;j<4;j++)b.box(4.12,STREET+1.4-j*.16,d,.06,.028,span*(j===3?.39:.71),iron)
    }
  }
  for(let i=0;i<9;i++){
    const form=new Batch(),h=6+i%4*.85
    form.box(0,.38,0,2,.4,3.4,iron)
    for(const z of [-1.3,1.3])for(const x of [-.8,.8])
      form.rod([x-.1,.21,z],[x+.1,.21,z],.28,steel,8)
    for(const sign of [-1,1]){
      const p=j=>{
        const t=j/18
        const width=.31+1.36*Math.sin(Math.PI*t)**2+.33*Math.sin((3+i%3)*t*Math.PI)
        return [sign*.46*Math.sin(6*t+i),.54+t*h,sign*width+t*(i%3-1)]
      }
      for(let j=0;j<18;j++){
        form.rod(p(j),p(j+1),.104,silver,5)
        if(sign===1&&j%2===0){
          const [x,y,z]=p(j)
          form.rod([x,y,z],[-x,y,-z+2*j/18*(i%3-1)],.058,silver,4)
        }
      }
      form.rod([0,h+.46,i%3-1],[sign*.39,h+1.21,i%3-1+sign*.45],.087,silver,5)
      form.rod([sign*.39,h+1.21,i%3-1+sign*.45],[0,h+1.9,i%3-1],.087,silver,5)
    }
    const mesh=form.build(ctx,{name:'Sandridge moving sculpture',dynamic:true,shadow:false})
    mesh.rotation.y=yaw
    function update(t){
      const d=22+i*(length-44)/8+7*Math.sin(2*Math.PI*t/900+i*.51)
      mesh.position.set(...world(-6.8,STREET,d))
    }
    update(0)
    ctx.tick(update)
  }
}

// Tiered seating in the south-east corner faces across the square.
// Split the central aisle into shallow steps for the character controller.
export function redStair(ctx){
  const b=new Batch(),x=444,z=265,yaw=-.84
  const c=Math.cos(yaw),s=Math.sin(yaw)
  b.push(x,STREET,z,yaw)
  function step(u,v,width,depth,h){
    b.box(u,h/2,v,width,h,depth,red)
    b.box(u,h-.036,v+depth/2,width,.073,.035,edge)
    ctx.solid(x+u*c+v*s,STREET+h/2,z-u*s+v*c,width,h,depth,{yaw,tag:'seating'})
  }
  for(let i=0;i<20;i++)step(0,-.25-i*.5,3.2,.5,.18*(i+1))
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const h=.36*(i+1),w=9.6+i*.21
      step(side*(1.6+w/2),-.5-i,w,1,h)
      b.box(side*(1.6+w/2),h+.02,-.66-i,w-.4,.04,.53,planks)
    }
    for(let i=0;i<=10;i++)b.box(side*1.61,.57+i*.36,-i,.062,1.04,.062,steel)
    b.rod([side*1.61,1.08,0],[side*1.61,4.68,-10],.055,steel,6)
    b.box(side*13.7,.36,-7,1.3,.72,7.4,ashlar)
    for(let i=0;i<7;i++)b.sphere(side*13.7,1.01,-10+i,.61,.55,.67,0x487134,7,4)
  }
  step(0,-11.2,26,2.4,3.6)
  b.push(0,1.9,-12.44,Math.PI)
  lettering(b,'QUEENSBRIDGE SQUARE',0,0,.035,.62,lamp,.83)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Queensbridge Square Red Stair'})
}
