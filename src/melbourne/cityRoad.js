import {pave} from './grade.js'
import {Batch,STREET,ashlar,steel,lamp} from '../island/water/kit.js'

// Road Segment, west of Power Street. Keep the split at Queensbridge
// Street clear for turning movements under the Kings Way viaduct.
export const cityRoad=[[846,531],[881,601],[916,670],[955,746],[995,824]]
export const cityPoint=(z,offset)=>[846+(z-531)*149/293+offset*1.122,z]
export const cityWalks=[[545,580],[600,633],[665,720],[765,818]]

export function cityMarkings(ctx){
  const b=new Batch(),white={kind:'paint',color:0xf1e9d2}
  function strip(a,c,u,w,y,style){
    const point=(d,t)=>[cityPoint(d,t)[0],STREET+y,d]
    const l=u-w/2,r=u+w/2
    pave(b,[point(a,l),point(c,l),point(c,r),point(a,r)],style)
  }
  for(const [a,c] of cityWalks){
    for(const side of [-1,1]){
      strip(a,c,side*.18,.14,.072,white)
      strip(a,c,side*10.8,.18,.072,white)
      strip(a,c,side*12.9,3.6,.085,ashlar)
      for(let z=a+1;z<c-3;z+=7)
        for(const t of [3.7,7.2])strip(z,z+2.7,t*side,.15,.072,white)
      for(const d of [a+3,c-3]){
        const [x,z]=cityPoint(d,side*11.4)
        b.rod([x,STREET,z],[x,STREET+5.8,z],.09,steel,6)
        b.box(x,STREET+5.8,z,.47,.24,.47,lamp)
      }
    }
    for(const z of [a,c-2.6]){
      for(let i=-10;i<=10;i+=2)strip(z,z+2.6,i,.72,.09,white)
    }
  }
  b.build(ctx,{name:'City Road western approaches'})
}
