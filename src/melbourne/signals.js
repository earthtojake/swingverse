// Hoddle Grid. The two existing diagonal sign posts carry signal heads.
// The other pair has a shorter cap. Keep every post outside the road.
import {Batch,STREET} from '../island/water/kit.js'
import {elevation} from './grade.js'

const housing={kind:'iron',color:0x23212a},edge={kind:'zinc',color:0xb6b3af}
const pole={kind:'iron',color:0x545460},button={kind:'paint',color:0xeab733}
const lens={kind:'glass',color:0x181a22}

export function signalPosts(avenues,crossings){
  const posts=[]
  for(const x of avenues)for(const z of crossings){
    // Keep the original diagonal sign poles on Spencer. At the two
    // crossings used by Route 96 both streets now have a signal stop.
    if(z===crossings[0]||(z===crossings.at(-1)&&x!==0&&x!==232))continue
    for(const a of [-1,1])for(const c of [-1,1]){
      const u=x+10.25*a,v=z+10.25*c
      const y=STREET+elevation(u,v)
      const heads=[]
      for(const [dx,dz] of [[0,-c],[-a,0]]){
        const px=u-(dz? a*.46:0),pz=v-(dx? c*.46:0)
        heads.push({px,pz,dx,dz})
      }
      posts.push({x,z,u,v,y,heads,sign:a===c})
    }
  }
  return posts
}

export function signals(ctx,posts){
  const b=new Batch()
  for(const {u,v,y,heads,sign} of posts){
    if(!sign)b.rod([u,y,v],[u,y+3.64,v],.078,pole,6)
    b.rod([u,y+.1,v],[u,y+.43,v],.14,housing,6,.106)
    b.rod([u,y+.98,v],[u,y+1.16,v],.121,button,6)
    for(const {px,pz,dx,dz} of heads){
      b.rod([u,y+2.95,v],[px,y+2.95,pz],.049,pole,5)
      b.push(px,y+2.95,pz,Math.atan2(dx,dz))
      b.box(0,0,0,.48,1.15,.13,edge)
      b.box(0,0,.057,.436,1.097,.14,housing)
      for(const h of [-.32,0,.32]){
        // The back sits inside the case. Draw the exposed disc only.
        const n=ctx.low?6:10
        const rim=i=>[.125*Math.cos(i*2*Math.PI/n),h+.125*Math.sin(i*2*Math.PI/n),.137]
        for(let i=1;i<n-1;i++)b.tri(rim(0),rim(i),rim(i+1),lens)
        if(!ctx.low)b.box(0,h+.135,.18,.275,.027,.15,housing)
      }
      b.pop()
    }
  }
  b.build(ctx,{name:'CBD signal posts'})
}

// Use the same 30 s phase as the island fleet and Melbourne tram keys.
export function signalLights(lights,posts){
  for(const {x,z,y,heads} of posts)for(const {px,pz,dx,dz} of heads)
    lights.signal(px+.15*dx,y+2.95,pz+.15*dz,dx,dz,x,z)
}
