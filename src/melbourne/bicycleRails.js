// North bank bicycle parking. Rails face across each row. The four
// isolated hoops track the viaduct along the edge of Enterprize Park.
import {Batch,STREET} from '../island/water/kit.js'
import rails from './bicycleRails.json' with {type:'json'}

const chrome={kind:'zinc',color:0xc5cace},zinc={kind:'zinc',color:0x858d98}
const rubber={kind:'iron',color:0x282937},paint=[0xd05632,0x278395,0xf0b038,0x47749e]
const parked=new Set([1,3,7,10,12,16,20,24,27])

export function cycle(b,index,low){
  const frame={kind:'paint',color:paint[index%4]}
  const tube=(a,c,r=.022,m=frame)=>b.rod(a,c,r,m,low?4:6,r,false)
  const n=low?12:20
  for(const x of [-.54,.54]){
    const p=(j,r,z)=>[x+r*Math.cos(j*2*Math.PI/n),.35+r*Math.sin(j*2*Math.PI/n),z]
    for(let i=0;i<n;i++){
      b.quad(p(i,.34,-.025),p(i+1,.34,-.025),p(i+1,.34,.025),p(i,.34,.025),rubber)
      for(const s of [-.025,.025]){
        const j=s>0?i:i+1,k=s>0?i+1:i
        b.quad(p(j,.34,s),p(k,.34,s),p(k,.3,s),p(j,.3,s),rubber)
      }
      if(!low||i%2===0)b.tri([x,.35,0],p(i,.301,0),p(i+.12,.301,0),chrome)
    }
    b.rod([x,.35,-.055],[x,.35,.055],.036,chrome,5)
  }
  const crank=[-.08,.29,0],seat=[-.21,.82,0],head=[.36,.8,0],rear=[-.54,.35,0]
  tube(rear,seat)
  tube(rear,crank)
  tube(seat,crank,.031)
  tube(seat,head,.028)
  tube(crank,head,.032)
  tube([.54,.35,0],head,.029)
  tube(head,[.33,1.06,0],.023,chrome)
  tube([.33,1.06,-.26],[.33,1.06,.26],.021,rubber)
  tube(seat,[-.24,.97,0],.025,chrome)
  b.box(-.24,.98,0,.26,.065,.14,rubber)
}

export function rail(b,hoop,m,low){
  const w=hoop?.39:.48,r=hoop?.22:.08,h=hoop?.84:.76
  const tube=(a,c)=>b.rod(a,c,.036,m,low?5:8,.036,false)
  for(const s of [-1,1]){
    tube([s*w,0,0],[s*w,h-r,0])
    const n=hoop?(low?3:5):2
    const p=j=>[s*(w-r+r*Math.cos(j*Math.PI/(2*n))),h-r+r*Math.sin(j*Math.PI/(2*n)),0]
    for(let j=0;j<n;j++)tube(p(j),p(j+1))
    if(!low)b.rod([s*w,0,0],[s*w,.06,0],.09,m,7)
  }
  tube([r-w,h,0],[w-r,h,0])
  if(!hoop)tube([-w,.33,0],[w,.33,0])
  return {w,h}
}

export function bicycleRails(ctx){
  const b=new Batch()
  for(const [i,[x,z,type]] of rails.entries()){
    const hoop=type==='hoop',m=hoop?chrome:zinc
    const yaw=z<550?-1.46:z<720?Math.PI/2+.14:Math.PI/2-.27
    b.push(x,STREET,z,yaw)
    const {w,h}=rail(b,hoop,m,ctx.low)
    if(parked.has(i)){
      b.push(0,.018,.16,i%2?Math.PI:0)
      cycle(b,i,ctx.low)
      b.pop()
    }
    b.pop()
    ctx.solid(x,STREET+h/2,z,parked.has(i)?1.76:w*2,h,parked.has(i)?.43:.09,{yaw,tag:'rack',grip:false})
  }
  b.build(ctx,{name:'North bank bicycle parking'})
}
