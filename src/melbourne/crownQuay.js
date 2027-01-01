// The west promenade between Crown and the river. Keep the five-metre
// bank cuts shared with the water mesh and both pedestrian routes.
import {Batch,STREET,lamp,planks} from '../island/water/kit.js'
import {palm} from './gardens.js'

const start=625,end=830
export const onCrownQuay=z=>z>=start&&z<end

const stone={kind:'stone',color:0x8a8582},grey={kind:'stone',color:0x73707a}
const trim={kind:'stone',color:0xc4aea0},joint={kind:'stone',color:0x564e52}
const bronze={kind:'iron',color:0x886c54},dark={kind:'iron',color:0x414354}
const cap={kind:'zinc',color:0xbfaf99},timber={kind:'wood',color:0x63473c}
const lawn={kind:'leaf',color:0x698241},bark={kind:'wood',color:0x775447}
const leaves=[0x63763b,0x455e3c,0x78884c].map(color=>({kind:'leaf',color}))

function walk(b,bank,low){
  const point=(z,x,y)=>[bank(z,1)+x,y,z]
  function rail(a,c){
    const count=Math.ceil((c-a)/2.51)
    for(let j=0;j<=count;j++){
      const z=a+(c-a)*j/count
      b.box(...point(z,.33,.57),.098,1.12,.1,dark)
      b.box(...point(z,.33,.13),.19,.23,.18,bronze)
    }
    for(const h of [.28,.56,.84,1.1]){
      const top=h>1
      b.beam(point(a,.33,h),point(c,.33,h),top?.124:.043,top?.09:.04,top?cap:dark)
    }
    if(a>=645&&c<=690)b.beam(point(a,.396,1.055),point(c,.396,1.055),.035,.045,lamp)
  }
  for(let z=start;z<end;z+=5){
    const p=(s,h,d=0)=>point(z+d,s,h)
    const strip=(a,c,h,style)=>b.quad(p(a,h),p(a,h,5),p(c,h,5),p(c,h),style)
    const under=z>=645&&z<690
    strip(0,15,.04,under?stone:grey)
    strip(.03,.68,.052,trim)
    strip(.7,1.12,.053,joint)
    strip(6.12,6.24,.054,trim)
    if(!low){
      for(const x of [1.18,2.83,4.48,7.89,9.54,11.19,12.84])strip(x,x+.026,.052,joint)
      for(let j=0;j<4;j++)b.beam(p(.66,.055,j*1.25),p(15,.055,j*1.25),.026,.008,joint)
    }
    // Cap the bluestone wall and carry the timber fenders along its face.
    b.beam(p(.08,-.14),p(.08,-.14,5),.49,.35,trim)
    for(const y of [-.62,-1.47,-2.33])b.beam(p(-.11,y),p(-.11,y,5),.22,.24,timber)
    b.box(...p(-.254,-1.78),.31,3.45,.32,timber)
    for(const y of [-.53,-2.27])b.box(...p(-.264,y),.37,.12,.37,bronze)
    if(z===765)rail(z,768.53)
    else if(z===770)rail(772.62,z+5)
    else if(z%40!==0)rail(z,z+5)
    if(under||z%10===0){
      b.box(...p(.92,.07,1.38),.27,.064,.9,dark)
      b.box(...p(.92,.104,1.38),.14,.022,.7,lamp)
    }
    if(z%20===0&&!under&&z!==640){
      const [x,,v]=p(.9,0,6.5)
      b.rod([x,0,v],[x,3.69,v],.091,bronze,7,.07)
      b.rod([x,3.6,v],[x,3.79,v],.14,dark,8,.29)
      b.rod([x,3.79,v],[x,4.34,v],.24,lamp,8,.315)
      b.rod([x,4.34,v],[x,4.46,v],.38,bronze,8,.1)
    }
  }
}

function gardens(ctx,b,bank){
  // Two clipped lawns flank the jetty apron. Leave six metres between
  // the front kerb and the river edge for walkers and passing crowds.
  function verge(z,a,c){
    const p=(s,w)=>[bank(z+s,1)+w,.11,z+s]
    b.quad(p(0,6.4),p(5,6.4),p(5,c),p(0,a),lawn)
    for(const [u,v] of [[6.4,6.4],[a,c]])b.beam(p(0,u),p(5,v),.18,.13,trim)
  }
  for(let z=710;z<745;z+=5)verge(z,6.7+(z-710)*.128,6.7+(z-705)*.128)
  for(let z=795;z<820;z+=5)verge(z,10.4,10.4)
  for(const [x,z,h] of [[516.16,776,5.3],[515.62,770.6,3.7],[516.8,762.4,3.6]]){
    b.rod([x,.045,z],[x,.36,z],1.27,trim,12)
    b.rod([x,.35,z],[x,.38,z],1.12,lawn,12)
    ctx.solid(x,STREET+.19,z,2.4,.38,2.4,{tag:'planter',r:1.2})
    tree(x,z,h,1.28)
  }
  for(const z of [715,721,727,733,739,796,802,808,814])
    tree(bank(z,1)+12.85,z,6.4+1.3*Math.sin(z),2.57)
  function tree(x,z,h,r){
    b.rod([x,.06,z],[x,h*.78,z],r*.087,bark,7,.077)
    for(let i=0;i<3;i++){
      const a=x+Math.sin(z+2*i)*r*.56,c=z+Math.cos(z+2*i)*r*.56
      b.rod([x,h*.44,z],[a,h*.8,c],.08,bark,5,.05)
      b.sphere(a,h*.84+i*.36,c,r*.86,r,r*.86,leaves[i],ctx.low?5:8,ctx.low?4:6)
    }
    ctx.solid(x,STREET+h*.34,z,.38,h*.68,.38,{r:.19,tag:'tree',grip:false})
  }
  // The two curved benches face opposite ways beside the three tree pits.
  function seat(points){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],yaw=Math.atan2(u-x,v-z)
      const beam=(y,w,h,style)=>b.beam([x,y,z],[u,y,v],w,h,style)
      beam(.28,.65,.47,trim)
      beam(.53,.74,.105,planks)
      beam(.59,.4,.03,bronze)
      ctx.solid((x+u)/2,STREET+.29,(v+z)/2,.7,.58,Math.hypot(u-x,v-z),{yaw,tag:'seat'})
    }
  }
  seat([[518.2,780.6],[520.1,778.8],[520.64,776.6],[520.12,774.5]])
  seat([[519.7,773],[519.2,769.8],[518.53,768.3],[517.2,767.85]])
  seat([[514.5,766.8],[513.03,766.6],[512.53,765.6],[512.55,763.8],[513.45,761.7],[515.7,757.3]])
}

export function crownQuay(ctx,bank){
  const b=new Batch()
  b.push(0,STREET,0)
  walk(b,bank,ctx.low)
  gardens(ctx,b,bank)
  b.pop()
  // Fan palms on the two sides of the Kings Bridge opening.
  for(const [x,z,h] of [[482.8,636.6,7.3],[497,694,7.65],[501.2,693.4,8.72]]){
    b.rod([x,STREET+.047,z],[x,STREET+.09,z],1.18,bronze,12)
    palm(b,x,z,STREET+h,3.58,ctx.low,true)
    ctx.solid(x,STREET+h/2,z,.6,h,.6,{tag:'tree',r:.3,grip:false})
  }
  b.build(ctx,{name:'Crown west promenade'})
}
