import {Batch,STREET,crossing,planks,steel,lamp} from '../island/water/kit.js'
import {stopLabel} from './platformSigns.js'

const white={kind:'zinc',color:0xe4e2d7},rubber={kind:'iron',color:0x292736}
const sign={kind:'paint',color:0x345761},gold={kind:'paint',color:0xffc346}
const upper=-1.08,lower=-2.14

// 2023 council structure 800762. XY outlines follow the two floating
// jetties, finger piers and gangways. Y heights are fixed to game water.
export function alleyJetty(ctx,bank){
  const b=new Batch()
  b.push(0,STREET,0)
  function span(x,z,y,u,v,k,w,rails=false){
    const {frame,world,yaw}=crossing([x,z],[u-x,v-z])
    const len=Math.hypot(u-x,v-z),slope=(k-y)/len
    b.push(frame)
    const box=(a,h,width,t,tag)=>{
      b.beam([a,y+h,0],[a,k+h,len],width,t,tag==='rail'?steel:planks)
      ctx.solid(...world(a,STREET+(y+k)/2+h,len/2),width,t,len+.025,{tag,yaw,slope})
    }
    box(0,-.18,w,.36,'bridge')
    for(const side of [-1,1]){
      const a=side*(w/2-.045)
      b.beam([a,y-.16,0],[a,k-.16,len],.14,.31,rubber)
      b.beam([a,y+.014,0],[a,k+.014,len],.093,.026,white)
      if(rails){
        box(a,.98,.09,.09,'rail')
        for(const h of [.36,.64])b.rod([a,y+h,0],[a,k+h,len],.026,white,5)
        const n=Math.ceil(len/1.6)
        for(let i=0;i<=n;i++)b.box(a,y+.49+(k-y)*i/n,len*i/n,.075,.98,.075,white)
      }
    }
    if(!ctx.low)for(let d=.25;d<len;d+=.48)b.box(0,y+slope*d+.007,d,w-.18,.016,.014,steel)
    b.pop()
  }
  const trunk=z=>335.5-(z-165)*.067
  const high=z=>331.06-(z-237.6)*.067
  span(trunk(165),165,lower,trunk(230.8),230.8,lower,3.56)
  span(trunk(230.6)+.82,230.6,lower,330.91,237.8,upper,1.88,true)
  span(high(237.6),237.6,upper,high(263),263,upper,3.56)
  for(const z of [256,261.2]){
    const start=bank(z,0)
    span(start-.4,z,0,start+.28,z,0,2.05)
    span(start+.25,z,0,high(z)-1.69,z+.34,upper,2.05,true)
  }
  span(high(262.9)-.58,262.9,upper,327.25,273.25,lower,3.12,true)
  span(327.25,273.25,lower,327.12,274.55,lower,3.12)
  for(let i=0;i<7;i++){
    const z=170+10*i,x=trunk(z)
    span(x+1.64,z,lower,x+11.2,z+.64,lower,1.16)
    const u=x+10.72
    b.rod([u,-3.72,z+.64],[u,lower+.87,z+.64],.19,rubber,8)
    b.box(u,lower+.7,z+.64,.38,.18,.38,white)
    b.sphere(u,lower+.95,z+.64,.14,.14,.14,lamp,6,4)
    b.box(x-1.35,lower+.33,z,.29,.66,.45,white)
    b.box(x-1.35,lower+.6,z,.32,.11,.46,gold)
    b.push(x-1.18,lower+.37,z,Math.PI/2)
    b.box(0,0,0,.44,.38,.06,sign)
    stopLabel(b,String(i+1),.04,.26,white)
    b.pop()
  }
  for(let z=166;z<230;z+=12){
    const x=trunk(z)-1.9
    b.rod([x,-4.2,z],[x,.44,z],.27,steel,9)
    b.rod([x,.44,z],[x,.76,z],.28,white,9,.04)
    b.rod([x,lower-.1,z],[x,lower+.22,z],.36,rubber,9)
  }
  b.push(bank(254,0)-.8,1.62,254,-Math.PI/2)
  b.box(0,-.6,0,.095,2,.095,steel)
  b.box(0,0,0,3.5,.9,.12,sign)
  stopLabel(b,'BANANA ALLEY',.07,.28,white)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Banana Alley jetty'})
}
