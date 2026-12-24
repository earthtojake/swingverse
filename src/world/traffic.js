import {Group} from 'three'
import {Batch,rng} from './batch.js'
import {saloon,coach} from './cars.js'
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
  // Mostly white and silver, like the real queue on Valiasr.
  const paints=[0xeeefec,0xb9bdc2,0x17191d,0xe6e3da,0x6d7178,0xa81f2b,0x1f4f8c]
  const models=fleet.map(([name,w,d,h,color],i)=>{
    const colors=i>=4?i===4?[0xf2b410,0x2f8f52]:[color]:i===1?[0xe8e2d2,0x9fb8a6,0xb5652f]:paints
    return colors.map(tint=>{
      const b=new Batch(),plates=new Batch()
      if(i<5)saloon(b,name,w,d,h,tint)
      else coach(b,w,d,h,tint,i===6)
      // The road beneath a car is always in shade.
      b.box(0,.012,0,w*.86,.01,d*.90,{color:0x22222b,ao:.6})
      for(const s of [-1,1]){
        const y=i<5?s>0?.40:.60:.52
        sign(14,0,y,s*(d/2+.045),.52,s<0?Math.PI:0,plates)
        plates.box(-s*.235,y+.065,s*(d/2+.05),.05,.125,.012,0x143494)
      }
      if(i===5)sign(8,0,h-.62,d/2+.012,1.9,0,plates)
      if(i===6)sign(12,0,h-.62,d/2+.02,2.1,0,plates)
      const model=new Group(),near=b.build(ctx,{dynamic:true,name,parent:model})
      plates.build(ctx,{map,dynamic:true,parent:near})
      if(i<5){
        const far=new Batch()
        saloon(far,name,w,d,h,tint,true)
        far.build(ctx,{dynamic:true,name:name+' in the distance',parent:model})
      }
      ctx.scene.add(model)
      return model
    })
  })
  const cars=[]
  const pick=(set,n)=>set[Math.imul(n+7,2654435761)%set.length+(Math.imul(n+7,2654435761)%set.length<0?set.length:0)]
  for(const [x,type,count,speed] of [[0,0,24,10],[320,0,40,17],[327,1,39,19],[560,2,47,13],[0,5,10,11],[-240,6,5,22]]){
    for(let i=0;i<count;i++){
      const model=type>=5?type:(type+i)%5
      const [,w,d,h]=fleet[model],s=i%2&&type!==6?-1:1
      const mesh=pick(models[model],cars.length).clone()
      ctx.scene.add(mesh)
      const north=x===0&&type===0
      const min=north?-750:type===5?44:-235,span=north?731:x===320||x===327?681:type===5?1140:1420
      const offset=type===6?i*20:i*span/count
      const shape={id:cars.length,x:x===327?320-s*7.2:x-s*2.7,y:-19.2+h/2,z:0,w,h,d,vz:s*speed,tag:'vehicle'}
      mesh.rotation.y=s<0?Math.PI:0
      cars.push({mesh,shape,at:type===6?t=>metroZ(t,i):t=>min+((span+offset+s*speed*t%span)%span)})
    }
  }
  // Kerbside parking, with gaps for crossings and the northern incline.
  const rand=rng(8061)
  for(const s of [-1,1])for(let z=-745;z<1130;z+=6.1){
    const cross=((z%80)+80)%80
    if(cross<15||cross>65||rand()<.36||z> -262&&z< -205||Math.abs(z-16)<26)continue
    const model=Math.floor(rand()*5),[,w,d,h]=fleet[model]
    const mesh=pick(models[model],cars.length*3+1).clone(),place=z
    ctx.scene.add(mesh)
    mesh.rotation.y=s>0?Math.PI:0
    const shape={id:cars.length,x:s*6.85,y:ground(z)+h/2,z,w,h,d,vz:0,face:s>0?-1:1,tag:'vehicle'}
    cars.push({mesh,shape,at:()=>place})
  }
  for(const m of models.flat())ctx.scene.remove(m)
  ctx.tick((t,dt,camera,p)=>{
    for(const {mesh,shape,at} of cars){
      const z=at(t)
      mesh.position.set(shape.x,ground(z),z)
      mesh.rotation.x=z< -240?(Math.sign(shape.vz)||shape.face)*.084:0
      const away=mesh.position.distanceTo(p)
      mesh.visible=away<(ctx.low?160:shape.vz?380:240)
      if(mesh.children.length>1){
        const close=away<(ctx.low?28:48)
        mesh.children[0].visible=close
        mesh.children[1].visible=!close
      }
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
