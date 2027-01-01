// Timber fenders and a low boarding stage outside the exhibition hall.
// The fixed stage leaves the Yarra water test active under the structure.
import {Batch,STREET,crossing,planks,steel,lamp,ashlar} from '../island/water/kit.js'

const timber={kind:'wood',color:0xa48260},dark={kind:'wood',color:0x524138}
const granite={kind:'stone',color:0xa0978b},grass={kind:'leaf',color:0x62793d}
const metal={kind:'iron',color:0x516069}
const drop=2.34
export const stage=crossing([522.9,962.5],[-3.1,37])
export function exhibitionQuay(ctx,bank){
  const b=new Batch()
  b.push(0,STREET,0)
  for(let z=885;z<1020;z+=5){
    const x=bank(z,1),c=bank(z+5,1)
    for(const h of [-.52,-1.21,-1.9,-2.59])
      b.beam([x-.24,h,z],[c-.24,h,z+5],.27,.25,timber)
    b.beam([x-.1,-.16,z],[c-.1,-.16,z+5],.48,.4,granite)
    for(const u of [0,2.5]){
      const v=bank(z+u,1)
      b.box(v-.44,-1.85,z+u,.32,3.78,.34,dark)
      for(const h of [-.49,-1.89])b.box(v-.63,h,z+u,.06,.17,.17,metal)
    }
    if(z%15===0){
      b.rod([x-.08,.04,z],[x-.08,.45,z],.19,steel,7)
      b.rod([x-.08,.43,z],[x-.08,.52,z],.27,metal,7)
    }
    // The gap between the colonnade and the quay widens to the west.
    if(z<910)continue
    const edge=v=>546+(v-897)*.315
    const p=(d,y)=>[bank(z+d,1)+10,y,z+d]
    const q=(d,y)=>[edge(z+d),y,z+d]
    b.quad(p(0,.075),p(5,.075),q(5,.075),q(0,.075),granite)
    b.beam(p(0,.088),q(0,.088),.11,.024,steel)
    if(z%10||z<920)continue
    const u=x+15
    b.box(u,.21,z,4.2,.32,7.4,ashlar)
    b.box(u,.39,z,3.9,.09,7.1,grass)
    b.rod([u,.4,z],[u,4,z],.19,planks,7,.11)
    for(const s of [-1,1]){
      b.rod([u,2.4,z],[u+s*.78,4.78,z+s*.59],.13,planks,6,.066)
      b.sphere(u+s*.78,4.96,z+s*.59,1.86,2.16,1.8,grass,8,5)
    }
    ctx.solid(u,STREET+.19,z,4.2,.38,7.4,{tag:'planter'})
    ctx.solid(u,STREET+2,z,.43,4,.43,{tag:'tree',r:.215,grip:false})
    b.box(u-2,.52,z,1,.18,4.3,planks)
    b.box(u-1.64,.84,z,.15,.58,4.3,planks)
    for(const s of [-1,1])b.box(u-2.21,.28,z+s*1.6,.25,.39,.16,steel)
  }
  b.pop()
  b.push(stage.frame)
  b.push(0,STREET,0)
  function deck(x,y,z,w,d,style){
    b.box(x,y-.12,z,w,.24,d,style)
    ctx.solid(...stage.world(x,STREET+y-.12,z),w,.24,d,{yaw:stage.yaw,tag:'bridge'})
  }
  deck(.69,.025,0,4.48,4,planks)
  for(let j=0;j<13;j++){
    const h=-drop*(j+1)/13,d=2+(j+.5)*.46
    deck(0,h,d,2.95,.46,timber)
    b.box(0,h+.009,d-.18,2.93,.02,.065,ashlar)
  }
  deck(0,-drop,21,3.08,26.04,planks)
  for(let j=0;j<65;j++)b.box(0,-drop+.009,8.15+.4*j,3.06,.018,.037,dark)
  for(const s of [-1,1]){
    const u=s*1.44
    for(const [l,h,r,k] of [[2,0,7.98,-drop],[7.98,-drop,10,-drop]]){
      for(const a of [.56,1.04])b.rod([u,h+a,l],[u,k+a,r],.051,metal,6)
      for(let j=0;j<=3;j++){
        const y=h+(k-h)*j/3,v=l+(r-l)*j/3
        b.rod([u,y,v],[u,y+1.05,v],.055,metal,6)
      }
    }
  }
  for(const z of [-1.72,1.76,9.7,16,24,33.55]){
    const h=z>2?-drop:0
    b.rod([-1.52,-4.6,z],[-1.52,h+.59,z],.18,dark,8)
    b.rod([-1.52,h+.59,z],[-1.52,h+.68,z],.2,lamp,8)
    ctx.solid(...stage.world(-1.52,STREET+h-.35,z),.36,2,.36,{r:.18,tag:'pier'})
  }
  b.pop()
  b.pop()
  b.build(ctx,{name:'Exhibition Centre quay'})
}
