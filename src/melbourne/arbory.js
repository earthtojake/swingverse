import {Batch,STREET,steel,planks,lamp} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'

const glow={kind:'light',color:0xfff1ce},white={kind:'zinc',color:0xf2f2e8}
const wood={kind:'wood',color:0xab6741},shade={kind:'cloth',color:0xf5e3b9}
const space=.85
// Along the former platform. Keep council paths 1532973/4 open beside the deck.
// Distance east, railway edge, river edge, walking height relative to the street.
const edges=[[112,350,352.1,0],[124,350,352.9,space],[151,350,356.2,space],
  [186,350,362.6,space],[236,350,363,space],[248,353,361,.425],[260,357,361,0]]

export function flindersWalk(ctx,bank){
  const b=new Batch()
  b.push(0,STREET,0)
  function block(x,y,z,w,h,d,m){
    b.box(x,y,z,w,h,d,m)
    ctx.solid(x,STREET+y,z,w,h,d,{tag:'bridge'})
  }
  for(let i=1;i<edges.length;i++){
    const [a,l,r,h]=edges[i-1],[c,u,v,k]=edges[i]
    const slope=(h-k)/(c-a)
    const at=d=>{
      const f=(d-a)/(c-a)
      return [l+(u-l)*f,r+(v-r)*f,h-slope*(d-a)]
    }
    for(let d=a;d<c;d++){
      const [x,w,y]=at(d),[p,q,t]=at(d+1)
      b.quad([x,y,-d],[w,y,-d],[q,t,-d-1],[p,t,-d-1],d%4?planks:wood)
      ctx.solid((x+w+p+q)/4,STREET+(y+t)/2-.18,-d-.5,(w+q-x-p)/2,.36,1,{slope,tag:'bridge'})
    }
    for(const side of [0,1]){
      const x=side?r:l,p=side?v:u
      b.quad([x,h,-a],[p,k,-c],[p,0,-c],[x,0,-a],wood)
      for(const y of [.42,.68,1.02])
        b.rod([x,h+y,-a],[p,k+y,-c],y===1.02?.064:.025,y===1.02?wood:steel,5)
      for(let d=a;d<c;d+=2){
        const pt=at(d)
        b.box(pt[side],pt[2]+.5,-d,.075,1,.075,steel)
      }
      const yaw=Math.atan((x-p)/(c-a))
      ctx.solid((x+p)/2,STREET+(h+k)/2+.51,-(a+c)/2,.09,1.02,
        Math.hypot(x-p,c-a),{tag:'rail',yaw,slope:slope*Math.cos(yaw)})
    }
  }

  // Ribbed light boxes on the railway side, with recessed timber serving bays.
  for(const [d,len,bar] of [[162,15,true],[181,18,false],[201,15,false],[222,19,true]]){
    block(351.6,2.53,-d,3,3.36,len,glow)
    b.box(351.9,4.24,-d,3.8,.16,len+.22,white)
    for(let j=1;j<len*2;j++)b.box(353.13,2.57,-d+j/2-len/2,.09,3.22,.06,white)
    if(!bar)continue
    b.box(353.2,2.54,-d,.1,2.28,len-2,wood)
    b.box(353.27,2.56,-d,.08,1.55,len-3,steel)
    block(353.64,1.38,-d,.77,1.06,len-2,wood)
    b.box(353.7,1.93,-d,1,.1,len-1.8,white)
    for(let j=-5;j<=5;j++){
      b.box(353.4,2.41,-d+j,.13,.34,.18,j%2?lamp:wood)
      b.box(353.4,2.66,-d+j,.08,.16,.09,white)
    }
    b.push(353.88,3.94,-d,Math.PI/2)
    b.box(0,0,0,8,1.16,.18,steel)
    lettering(b,'ARBORY',0,0,.1,.82,glow)
    b.pop()
  }
  for(let d=185;d<235;d+=5){
    const x=360.5,z=-d
    block(x,1.26,z,1.18,.82,2.5,planks)
    for(const s of [-1,1]){
      b.box(x+s,1.31,z,.5,.11,2.4,wood)
      for(const j of [-1,1])b.box(x+s,1.06,z+j,.38,.44,.16,steel)
    }
    if(d%10)continue
    b.rod([x,1.65,z],[x,4,z],.045,steel,6)
    const rim=i=>[x+1.94*Math.sin(i*Math.PI/4),3.37,z+1.94*Math.cos(i*Math.PI/4)]
    for(let i=0;i<8;i++)b.tri([x,4,z],rim(i),rim(i+1),i%2?shade:white)
  }
  for(let d=150;d<=230;d+=10){
    const point=(t,y)=>[Math.min(362.5,355.5+.18*(t-150)),y,-t]
    b.rod(point(d,space),point(d,4.56),.055,steel,6)
    if(d===230)break
    for(let j=0;j<10;j++){
      const pt=t=>point(d+t,4.55-.02*t*(10-t))
      b.rod(pt(j),pt(j+1),.018,steel,4)
      b.sphere(...pt(j),.087,.12,.087,lamp,5,4)
    }
  }
  for(let d=92;d<270;d+=16){
    const x=bank(-d,0)-4.85
    b.rod([x,0,-d],[x,5,-d],.22,wood,7)
    for(let j=0;j<3;j++){
      const u=x+1.6*Math.cos(d+j*2),v=-d+1.6*Math.sin(d+j*2)
      b.rod([x,3,-d],[u,6,v],.13,wood,6)
      b.sphere(u,6.6+j*.6,v,3.1,2.7,3.2,[0x647e3c,0x849c54,0x506d44][j],8,5)
    }
  }
  b.pop()
  b.build(ctx,{name:'Arbory and Flinders Walk'})
}
