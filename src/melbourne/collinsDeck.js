// Collins Street west of Spencer. Separate the bridge from ground level
// so the train and a rider can pass under the road and structure 817829.
import {Batch,STREET,ashlar,steel,granite,lamp} from '../island/water/kit.js'
import {inset} from '../world/bridge/landing/relief.js'

export const deckStart=880,deckCrest=970
// Southern Cross Upper Ground opens only onto the station-side footway.
export const stationEntryEnd=deckCrest+5.5
export const deckHeight=z=>Math.min(7.5,Math.max(0,(z-deckStart)/12))
export const overTrack=(x,z,h,yaw)=>x>15&&x<51&&z>923&&z<1024&&yaw===.0018&&[13.5,29.5,32,33.5].includes(h)
const lining={kind:'stone',color:0x544e57},blue={kind:'glass',color:0x486476}
const edge={kind:'zinc',color:0xacb2b8}

export function trackBuilding(ctx,b,x,z,w,d,h,yaw){
  const under=9.45
  b.push(x,STREET,z,yaw)
  b.box(0,(h+under)/2,0,w,h-under,d,lining)
  ctx.solid(x,STREET+(h+under)/2,z,w,h-under,d,{yaw})
  if(h>14)for(let i=0;i<4;i++){
    b.push(0,0,0,i*Math.PI/2)
    const width=i%2?d:w,front=(i%2?w:d)/2
    inset(b,0,(h+under)/2,front+.03,width,h-under,blue)
    for(let u=-width/2+.24;u<=width/2;u+=3.6)inset(b,u,(h+under)/2,front+.05,.19,h-under,edge)
    for(let y=h-.5;y>under;y-=4)inset(b,0,y,front+.08,width,.98,steel)
    b.pop()
  }
  b.pop()
}

export function collinsDeck(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  for(const [a,c] of [[deckStart,deckCrest],[deckCrest,stationEntryEnd],[stationEntryEnd,1020]]){
    const h=deckHeight(a),k=deckHeight(c),mid=(a+c)/2
    const span=(x,y,w,t,style)=>b.beam([x,h+y,a],[x,k+y,c],w,t,style)
    span(0,-.38,29.2,.82,granite)
    ctx.solid(0,STREET+(h+k)/2-.41,mid,29.2,.82,c-a,{slope:(k-h)/(c-a),tag:'bridge'})
    for(const s of [-1,1]){
      if(s===-1&&a===deckCrest)continue
      span(s*14.45,-.24,.34,1.02,ashlar)
      for(const y of [.64,1.2])span(s*14.45,y,.12,.1,steel)
      for(let z=a;z<c;z+=2.5)b.box(s*14.45,deckHeight(z)+.68,z,.12,1.12,.12,steel)
      ctx.solid(s*14.45,STREET+(h+k)/2+.59,mid,.3,1.18,c-a,{slope:(k-h)/(c-a),tag:'rail'})
    }
  }
  for(const z of [906,932,957,976,1015]){
    const h=deckHeight(z)-.8
    for(const x of [-11,11]){
      b.box(x,h/2,z,1.3,h,1.36,granite)
      ctx.solid(x,STREET+h/2,z,1.3,h,1.36,{tag:'pier'})
    }
    b.box(0,h-.22,z,27,.45,1.48,ashlar)
  }
  // The station-side development rests on a transfer deck. Keep the
  // paired western tracks free of columns through the entire bend.
  for(const z of [928,944,959,974,993,1011]){
    for(const x of [20,35]){
      b.box(x,4.72,z,1.55,9.46,1.55,granite)
      ctx.solid(x,STREET+4.72,z,1.55,9.46,1.55,{tag:'pier'})
    }
  }
  for(let x=-10;x<51;x+=8){
    const h=x<16?6.57:9.35
    for(const z of [987,1003])b.box(x,h,z,.45,.09,10,lamp)
  }
  b.pop()
  b.build(ctx,{name:'Collins Street rail bridge'})
}
