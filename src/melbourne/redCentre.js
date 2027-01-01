// City outdoor artwork 1560994. A flexible bundle above the River Terrace.
import {Batch,rng} from '../world/batch.js'
import {STREET} from '../island/water/kit.js'

const red=[0xa72519,0xca3728,0xde3522,0xf15529,0xfa772a].map(color=>({kind:'paint',color}))
const rim={kind:'iron',color:0x672c27},light={kind:'light',color:0xffb150}
export function redCentre(ctx){
  const x=384.8,z=-361.7,base=new Batch(),stems=new Batch(),random=rng(1560994)
  base.push(x,STREET,z)
  base.rod([0,.06,0],[0,.23,0],1.04,rim,24)
  for(let i=0;i<12;i++){
    base.push(0,0,0,i*Math.PI/6)
    base.box(0,.068,2.31,.46,.024,2.56,i%2?0xac7563:0xc29476)
    base.rod([0,.08,2],[0,.115,2],.13,light,8)
    base.pop()
  }
  base.pop()
  const count=ctx.low?48:106
  for(let i=0;i<count;i++){
    const angle=i*2.39996,r=.9*Math.sqrt((i+.5)/count)
    const h=5.8+random()*1.7,tilt=1.1+random()*.87
    const pt=t=>{
      const d=r*(1+tilt*t*t)
      return [d*Math.sin(angle),.22+t*h,d*Math.cos(angle)]
    }
    const n=ctx.low?2:4
    for(let j=0;j<n;j++)stems.rod(pt(j/n),pt((j+1)/n),.033,red[i%5],4,.03,false)
  }
  base.build(ctx,{name:'Red Centre paving'})
  ctx.solid(x,STREET+.15,z,2.08,.3,2.08,{r:1.04,tag:'Red Centre base',grip:false})
  ctx.solid(x,STREET+3.34,z,1.72,6.28,1.72,{r:.86,tag:'Red Centre',grip:true})
  const mesh=stems.build(ctx,{name:'Red Centre rods',dynamic:true,shadow:false})
  mesh.position.set(x,STREET,z)
  const pos=mesh.geometry.attributes.position,rest=pos.array.slice()
  mesh.geometry.computeBoundingSphere()
  mesh.geometry.boundingSphere.radius+=.55
  ctx.tick(t=>{
    if(ctx.camera&&ctx.camera.position.distanceTo(mesh.position)>(ctx.low?48:92))return
    const wind=.22*Math.sin(t*1.53)+.11*Math.sin(t*2.1)
    for(let i=0;i<pos.count;i++){
      const a=rest[i*3],y=rest[i*3+1],v=rest[i*3+2]
      pos.setX(i,a+(y/8)**2*(wind+.094*Math.sin(2.3*t+v)))
    }
    pos.needsUpdate=true
  })
}
