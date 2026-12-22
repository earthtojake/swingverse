import {wayOffset,kYaw,passageWidth} from './kingsProfile.js'

// The footprint export stacks solid strips from ground to roof even
// where Kings Way passes through 811161. Preserve the outer lengths of
// each strip and the surveyed roof above the carriageways.
export function crownPassage(ctx,b,street,x,z,w,depth,h,yaw,outer){
  if(x<490||x>680||z<610||z>780||yaw<.17||yaw>.26||h>31)return false
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const dx=Math.sin(kYaw),dz=Math.cos(kYaw)
  function lateral(t,v){
    const a=x+c*t+s*v-365,r=z-s*t+c*v-634
    const d=a*dx+r*dz
    // Leave room for the separate descending decks at the north portal.
    const width=passageWidth(d)
    return [a*dz-r*dx-wayOffset(d),width]
  }
  // Crown's strip axis crosses both boundaries monotonically. Clip at
  // the outside corners so no solid projects into the usable lanes.
  function cut(side,v){
    let lo=-w/2,hi=w/2
    for(let i=0;i<16;i++){
      const mid=(lo+hi)/2,[u,width]=lateral(mid,v)
      if(u<side*width)lo=mid
      else hi=mid
    }
    return (lo+hi)/2
  }
  const left=Math.min(cut(-1,-depth/2),cut(-1,depth/2))
  const right=Math.max(cut(1,-depth/2),cut(1,depth/2))
  if(right-left<.01)return false
  function part(a,e,base){
    if(e-a<.01||h<=base)return
    const mid=(a+e)/2,X=x+c*mid,Z=z-s*mid,Y=street+(base+h)/2
    if(!base)return outer([X,Z,e-a,depth,h,yaw])
    b.box(X,Y,Z,e-a,h-base,depth,{kind:'stone',color:0xb6a292},yaw)
    ctx.solid(X,Y,Z,e-a,h-base,depth,{yaw})
    // Continue the horizontal glazing across the taller Whiteman end.
    if(h>24&&e-a>2){
      b.push(X,street,Z,yaw)
      for(const sign of [-1,1])for(const level of [20,24,28]){
        b.box(0,level,sign*(depth/2+.03),e-a-.4,1.8,.08,{kind:'glass',color:0x334366})
        b.box(0,level-1,sign*(depth/2+.1),e-a,.16,.3,{kind:'iron',color:0xb69852})
      }
      b.pop()
    }
  }
  part(-w/2,left,0)
  part(right,w/2,0)
  part(left,right,17.8)
  return true
}
