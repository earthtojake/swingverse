import {Batch} from '../world/batch.js'
import {ring,slash} from '../world/bridge/landing/relief.js'
import {clock} from './station.js'
import {Sphere,Vector3} from 'three'

const ink={kind:'iron',color:0x262635}
const cycle=Math.PI*2

// One moving batch per building, with offsets measured outwards from
// the centre in +Z, +X, -Z and -X order. Skip absent faces in the arcade.
export function towerClock(ctx,b,name,level,start,x,y,z,r,offsets,heading=0){
  const hands=new Batch(),faces=[]
  offsets.forEach((d,i)=>{
    if(d===null)return
    const yaw=heading+i*Math.PI/2
    b.push(x,y,z,yaw)
    clock(b,0,0,d,r)
    ring(b,0,0,d+.09,r*.079,0,ink,12)
    b.pop()
    hands.push(0,0,0,yaw)
    slash(hands,0,-r*.09,0,r*.5,d+.06,r*.107,ink,r*.045)
    slash(hands,0,-r*.12,0,r*.74,d+.075,r*.063,ink,r*.026)
    hands.pop()
    faces.push([Math.cos(yaw),Math.sin(yaw)])
  })
  const mesh=hands.build(ctx,{name:name+' clock hands',dynamic:true,shadow:false})
  mesh.position.set(x,level+y,z)
  mesh.geometry.boundingSphere=new Sphere(new Vector3(),Math.max(...offsets)+r)
  const pos=mesh.geometry.attributes.position,rest=pos.array.slice()
  let last
  function update(t){
    const seconds=Math.floor(start+t)
    if(seconds===last)return
    last=seconds
    for(const hand of [0,1]){
      const a=cycle*seconds/(hand?3600:43200),c=Math.cos(a),s=Math.sin(a)
      for(let i=0;i<faces.length;i++){
        const [u,v]=faces[i]
        for(let j=i*8+hand*4;j<i*8+hand*4+4;j++){
          const k=j*3,h=rest[k]*u-rest[k+2]*v,w=rest[k+1]
          const delta=h*(c-1)+w*s
          pos.setXYZ(j,rest[k]+u*delta,w*c-h*s,rest[k+2]-v*delta)
        }
      }
    }
    pos.needsUpdate=true
  }
  update(0)
  ctx.tick(t=>{
    mesh.visible=!ctx.camera||ctx.camera.position.distanceTo(mesh.position)<r*(ctx.low?64:118)
    if(mesh.visible)update(t)
  })
}
