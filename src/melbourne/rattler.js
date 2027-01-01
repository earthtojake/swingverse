// City artwork 1552145. Local +Z runs from the buried cab to the skyward one.
import {Matrix4} from 'three'
import {Batch,STREET} from '../island/water/kit.js'
import {elevation} from './grade.js'

const stone={kind:'stone',color:0x596275},trim={kind:'stone',color:0x9295a1}
const shadow={kind:'iron',color:0x292c3b},lamp={kind:'light',color:0xffdb91}
const glass={kind:'glass',color:0x374258}

export function rattler(ctx){
  const b=new Batch(),x=207.9,z=887.5,y=STREET+elevation(x,z)-.25
  const tilt=Math.PI/18,length=14.17
  b.push(new Matrix4().makeRotationX(tilt-Math.PI/2).setPosition(x,y,z))
  b.box(0,0,7,2.64,2.58,14,stone)
  b.box(0,1.32,7,2.74,.18,14.1,trim)
  b.box(0,1.5,7,2.25,.21,13.8,stone)
  b.box(0,1.65,7,1.55,.12,12.6,trim)
  b.box(0,-1.37,7,2.25,.19,13.7,shadow)
  for(const s of [-1,1]){
    for(const h of [-1.14,-.23,1.12])b.box(s*1.34,h,7,.075,.085,14,trim)
    for(let i=0;i<14;i++){
      const d=.63+i*.98,door=i===4||i===9
      if(door)b.box(s*1.33,-.07,d,.08,2.36,.96,shadow)
      b.box(s*1.38,.44,d,.075,1.21,.91,shadow)
      b.box(s*1.43,.44,d,.04,1.09,.8,(i%4===1||door)?glass:lamp)
      b.box(s*1.46,.76,d,.04,.067,.87,trim)
      if(door)b.box(s*1.47,-.06,d,.05,2.27,.06,trim)
    }
    const truck=7+s*4.26
    b.box(0,-1.54,truck,1.95,.42,2.76,shadow)
    for(const d of [truck-.83,truck+.83]){
      b.rod([-1.14,-1.58,d],[1.14,-1.58,d],.41,shadow,12)
      b.rod([-1.17,-1.58,d],[1.17,-1.58,d],.23,trim,10)
    }
    b.rod([s*.97,-.65,14],[s*.97,-.65,14.1],.1,lamp,8)
  }
  b.box(0,0,14.08,2.53,2.55,.18,stone)
  for(const u of [-.8,0,.8])b.box(u,.41,length,.69,1.03,.033,lamp)
  b.box(0,1.11,length,1.33,.23,.06,shadow)
  b.rod([0,-.57,length],[0,-.57,length+.09],.25,shadow,16)
  b.rod([0,-.57,length+.09],[0,-.57,length+.11],.18,lamp,16)
  b.pop()
  b.build(ctx,{name:'Raising the Rattler Pole'})

  // Step the leaning body and use the actual cab plane for landings.
  const h=length*Math.cos(tilt),slope=-Math.tan(tilt)
  for(let i=0;i<7;i++){
    const mid=h*(i+.5)/7
    const cut=i===6?.7:0
    ctx.solid(x,y+mid-cut/2,z-mid*slope,2.69,h/7-cut,2.77,{tag:'building'})
  }
  ctx.solid(x,y+h-.5,z+length*Math.sin(tilt),2.56,1,2.56,{slope,tag:'building'})
}
