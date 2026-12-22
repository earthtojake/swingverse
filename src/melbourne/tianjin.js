// The 4.8 m pavilion is structure 900416. The path follows the slope,
// while the roof, pool surface and bench seats stay horizontal.
import {elevation,pave} from './grade.js'
import {lion} from './chineseMuseum.js'
import {both,iron,lettering,milk} from '../world/bridge/landing/relief.js'

const at=[-369.35,-996.32],datum=elevation(...at)
const ground=(x,z)=>elevation(x,z)-datum
const red={kind:'paint',color:0x973338},ink={kind:'iron',color:0x34333d}
const stone={kind:'stone',color:0xbeb0a0},rim={kind:'stone',color:0x746e72}
const chalk={kind:'stone',color:0xecd4bd},water={kind:'glass',color:0x497777}
const wood={kind:'wood',color:0x785240},leaf={kind:'leaf',color:0x517547}

function pavilion(b,block,solid,low){
  const [x,z]=at
  for(const s of both)for(const t of both){
    const a=x+s*2.08,c=z+t*1.39,h=ground(a,c)
    b.rod([a,h,c],[a,3.53,c],.14,red,10)
    b.rod([a,h,c],[a,h+.26,c],.205,rim,8)
    b.rod([a,3.19,c],[a,3.38,c],.19,ink,8)
    solid(a,(3.53+h)/2,c,.32,3.53-h,.32,0,.16)
  }
  for(const s of both){
    b.box(x,3.44,z+s*1.4,5.25,.21,.25,red)
    b.box(x+s*2.08,3.49,z, .24,.22,3.9,ink)
    block(x+s*1.82,ground(x+s*1.82,z)+.39,z,.52,.19,2.35,rim)
    for(const t of both){
      const a=x+s*1.82,c=z+.83*t
      b.box(a,ground(a,c)+.16,c,.4,.32,.19,stone)
    }
  }
  // Shallow metal canopy with an upturned rim and exposed rafters.
  block(x,3.67,z,5.29,.25,3.67,ink)
  block(x,3.65,z+2.29,3.33,.21,1.05,ink)
  for(const s of both){
    for(let i=-8;i<8;i++){
      const height=(j,t)=>3.79+t*t*(.55+.46*(j/8)**4)
      const q=(j,t)=>[x+s*(1.44+1.35*t),height(j,t),z+j*.24*t]
      const start=(j,t)=>[x+j*(.18+.16875*t),height(j,t),z+s*t*1.92]
      for(let k=0;k<4;k++){
        const a=k/4,c=(k+1)/4
        for(const f of [start,q]){
          const v=[f(i,a),f(i+1,a),f(i+1,c),f(i,c)]
          if((f===start)===(s===1))v.reverse()
          if(f===q&&!k)b.tri(q(i,0),q(s===1?i+1:i,c),q(s===1?i:i+1,c),ink)
          else b.quad(...v,ink)
          if(!low&&i%2===0)b.rod(f(i,a),f(i,c),.032,iron,5)
        }
      }
      for(const f of [start,q])b.beam(f(i,1),f(i+1,1),.09,.09,rim)
    }
  }
  for(let j=-3;j<=3;j++)b.box(x+j*.62,3.56,z,.11,.16,4.02,iron)
  b.box(x,3.27,z+2.71,2.48,.48,.14,ink)
  lettering(b,'TIANJIN GARDEN',x,3.27,z+2.79,.187,milk)
}

// Model the pierced stone as two uneven loops so the far bank is visible
// through it. Each segment tapers towards the opening.
function stoneLoop(b,y,r,phase){
  const point=(i,j)=>{
    const a=i*Math.PI/7,t=j*Math.PI/3
    const v=r*(.68+.29*Math.cos(t)+.12*Math.sin(5*a+phase))
    return [.88*v*Math.cos(a)+.09*Math.sin(y*4),y+v*Math.sin(a),.35*Math.sin(t)+.12*Math.sin(3*a)]
  }
  for(let i=0;i<14;i++)for(let j=0;j<6;j++)
    b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),(i+j)%4?chalk:stone)
}

function pond(b,block,solid,low){
  const x=-380,z=-997.6,y=ground(x-3.4,z)+.18
  const p=(i,r,h)=>[x+Math.cos(i*Math.PI/20)*r,h,z+Math.sin(i*Math.PI/20)*r]
  solid(x,y-.44,z,7,.88,7,0,3.5)
  for(let i=0;i<40;i++){
    b.tri([x,y,z],p(i+1,3.28,y),p(i,3.28,y),water)
    b.quad(p(i,3.28,y+.09),p(i+1,3.28,y+.09),p(i+1,3.55,y+.09),p(i,3.55,y+.09),rim)
    for(const r of [3.28,3.55]){
      const a=p(i,r,y+.09),c=p(i+1,r,y+.09)
      const end=([u,,v])=>[u,ground(u,v),v]
      const v=[a,c,end(c),end(a)]
      if(r<3.5)v.reverse()
      b.quad(...v,rim)
    }
    if(!low)for(const r of [1.26,1.52,2.48])if((i+Math.round(r*5))%9<6)
      b.rod(p(i,r,y+.015),p(i+1,r,y+.015),.013,stone,4)
  }
  block(x,y+.11,z,1.41,.22,1.39,rim)
  b.push(x,y+.2,z,-Math.PI/2)
  stoneLoop(b,.58,.72,0)
  stoneLoop(b,1.52,.61,1)
  b.sphere(-.33,1.95,0,.49,.29,.39,stone,6,3)
  b.pop()
  solid(x,y+1.35,z,.82,2.26,1.15)
  for(let i=0;i<9;i++){
    const [a,,c]=p(i+25,3.11,y)
    b.sphere(a,y+.04,c,.53,.27+.22*Math.cos(i),.55,i%3?stone:rim,6,4)
  }
}

function build(b,block,solid,low){
  // Follow the two surveyed footway edges around the triangular reserve.
  const edge=[[-399,-991.1],[-357.6,-990],[-358,-1000],[-370,-1006.9],[-399,-1006.9]]
  pave(b,edge.map(([a,c])=>[a,.093-datum,c]),rim)
  pavilion(b,block,solid,low)
  pond(b,block,solid,low)
  for(const [x,z] of [[-374.94,-1002.43],[-372.87,-1000.42]]){
    const h=ground(x,z)
    b.rod([x,h,z],[x+.6,h+3.6,z],.27,wood,7,.13)
    solid(x+.23,h+1.56,z,.47,3.12,.47,0,.235)
    for(let j=0;j<7;j++){
      const a=x+.53+1.8*Math.cos(j*6.28/7),c=z+1.87*Math.sin(j*6.28/7)
      b.rod([x+.39,h+2.34,z],[a,h+4.34,c],.12,wood,6,.045)
      b.sphere(a,h+5.24+.6*Math.cos(j),c,1.77,2.14,1.51,leaf,low?5:8,5)
      if(!low)b.sphere(a+.46,h+4,c-.41,.65,1.67,.58,leaf,6,4)
    }
  }
  for(let j=0;j<9;j++){
    const a=-382+1.96*j,c=-1004.55,h=ground(a,c)
    block(a,h+.91,c,1.97,2.04,.3,ink)
    if(j%3===0)b.box(a,h+1.09,c+.17,1.39,1.31,.12,stone)
    b.sphere(a,h+.24,c+1,.99,.59,.69,stone,6,4)
  }
  for(const x of [-389,-361])for(const s of both){
    const z=-996.3+s*2.62,h=ground(x,z)
    b.push(x,h,z,x===-389?-Math.PI/2:Math.PI/2)
    lion(b,low,s)
    b.pop()
    solid(x,h+1,z,1.02,2,.92)
  }
}
export const tianjin={name:'Tianjin Garden',at,build,
  contains:(x,z,h)=>h===4.8&&Math.abs(x+369)<1&&Math.abs(z+995)<3,mirror:[]}
