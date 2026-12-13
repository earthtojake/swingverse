import {Batch} from './batch.js'
import {level as ground,metroZ} from './layout.js'
const fleet=[
  ['Pride',1.64,3.94,1.42,0xf5ebda],
  ['Peykan',1.65,4.35,1.46,0xb2c9bc],
  ['Peugeot 206',1.66,3.82,1.44,0x9ca8ba],
  ['Samand',1.73,4.5,1.49,0xedece4],
  ['Taxi',1.73,4.5,1.49,0xffbb11],
  ['BRT',2.55,13,3.3,0xd73132],
  ['Tehran Metro',3,19,3.8,0x63acbe]
]
export function traffic(ctx,sign,map){
  const models=fleet.map(([name,w,d,h,color],i)=>{
    const b=new Batch(),plates=new Batch(),bus=i>=5
    b.box(0,.61,0,w,.8,d,color)
    const length=bus?d-.1:d*(i===1?.49:.61),z=i===2?-.53:-.12
    b.box(0,(h+1)/2,z,w-.19,h-1,length,0x293449)
    b.box(0,h,z,w-.14,.09,length-.09,color)
    for(const s of [-1,1]){
      for(let j=0;j<length;j+=bus?1.8:1.13)
        b.box(s*(w/2-.09),(h+1)/2,z+j-length/2,.08,h-1,.095,color)
      for(const f of [-1,1]){
        b.rod([s*(w/2-.2),.34,f*d*.32],[s*(w/2+.03),.34,f*d*.32],.34,0x211e31,10)
        b.box(s*w*.34,.72,f*d/2,.37,.16,.08,{kind:'light',color:f>0?0xffefac:0xee3030})
      }
      sign(14,0,.39,s*(d/2+.015),.55,s<0?Math.PI:0,plates)
      plates.box(-s*.25,.46,s*(d/2+.024),.055,.14,.012,0x143494)
    }
    if(!bus){
      // Raked windscreen, bumper strips and headlamp treatment by model.
      b.beam([0,1,z+length/2+(i===1?.18:.52)],[0,h,z+length/2],w-.19,.065,0x40566a,[0,0,1])
      b.box(0,.35,d/2,w,.15,.13,0x373649)
      b.box(0,.72,d/2+.011,w*.39,i===1?.24:.12,.05,i===1?0xc2bbb2:0x302a37)
      for(const s of [-1,1]){
        b.box(s*w/2,1.05,z+length*.31,.22,.11,.15,color)
        b.box(s*w/2,.61,0,.03,.067,d*.78,0x454053)
      }
    }
    if(i===5)sign(8,0,h-.68,d/2+.01,2.1,0,plates)
    if(i===4)b.box(0,h+.14,0,.54,.24,.3,0xffe6aa)
    if(i===6)sign(12,0,1.7,d/2+.02,2.4,0,plates)
    const mesh=b.build(ctx,{dynamic:true,name})
    plates.build(ctx,{map,dynamic:true,parent:mesh})
    return mesh
  })
  const cars=[]
  for(const [x,type,count,speed] of [[0,0,24,10],[320,0,40,17],[327,1,39,19],[560,2,47,13],[0,5,10,11],[-240,6,5,22]]){
    for(let i=0;i<count;i++){
      const model=type>=5?type:(type+i)%5
      const [,w,d,h]=fleet[model],s=i%2&&type!==6?-1:1
      const mesh=models[model].clone()
      ctx.scene.add(mesh)
      const north=x===0&&type===0
      const min=north?-750:type===5?44:-235,span=north?731:x===320||x===327?681:type===5?1140:1420
      const offset=type===6?i*20:i*span/count
      const shape={id:cars.length,x:x===327?320-s*7.2:x-s*2.7,y:-19.2+h/2,z:0,w,h,d,vz:s*speed,tag:'vehicle'}
      mesh.rotation.y=s<0?Math.PI:0
      cars.push({mesh,shape,at:type===6?t=>metroZ(t,i):t=>min+((span+offset+s*speed*t%span)%span)})
    }
  }
  for(const m of models)ctx.scene.remove(m)
  ctx.tick((t,dt,camera,p)=>{
    for(const {mesh,shape,at} of cars){
      const z=at(t)
      mesh.position.set(shape.x,ground(z),z)
      mesh.rotation.x=z< -240?Math.sign(shape.vz)*.084:0
      mesh.visible=mesh.position.distanceTo(p)<(ctx.low?160:350)
    }
  })
  ctx.movers=(t,p)=>{
    const nearby=[]
    for(const {shape,at} of cars){
      shape.z=at(t)
      shape.y=ground(shape.z)+shape.h/2
      shape.vy=shape.z< -240?-.084*shape.vz:0
      if(!p||Math.abs(shape.x-p.x)<95&&Math.abs(shape.z-p.z)<95)nearby.push(shape)
    }
    return nearby
  }
}
