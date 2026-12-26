// src/game/equipment.js
import * as T from 'three'

// A swept, cambered wing. All the painted panels share a single draw.
function glider() {
  const vertices=[],colors=[]
  function triangle(a,b,c,ink) {
    vertices.push(...a,...b,...c)
    const color = new T.Color(ink).convertLinearToSRGB()
    for (let i=0;i<3;i++) colors.push(color.r,color.g,color.b)
  }
  function cloth(side,u,v) {
    const chord = 1.85-1.46*u
    return [side*u*2.45,.16*u+.19*Math.sin(v*Math.PI)*chord,1.12-2*u-v*chord]
  }
  const strips=[0,.06,.13,.29,.73,.79,.93,1]
  for (const side of [-1,1]) for (let i=0;i<12;i++) {
    const u=i/12,w=(i+1)/12
    const palette=[0x20182f,0xffcf77,0xe55232,i%2?0xb63835:0xce4030,0xffdda4,0x36c6bf,0x242340]
    for (let j=0;j<palette.length;j++) {
      const v=strips[j],z=strips[j+1]
      const a=cloth(side,u,v),b=cloth(side,w,v),c=cloth(side,w,z),d=cloth(side,u,z)
      const ink=i===11||i===0 ? 0x251f39 : palette[j]
      triangle(a,b,c,ink)
      triangle(a,c,d,ink)
    }
    if (!i) {
      const pin=[side*.17,-.53,.12]
      for (const u of [.12,.31]) triangle(pin,cloth(side,u,.26),cloth(side,u+.018,.26),0x251f39)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
}

// A dark edge and a warm thread in one ribbon. A loose cast coils open,
// then pulls straight under load. Reuse the same vertices for every shot.
function filament() {
  const sections=32, geo=new T.BufferGeometry(), colors=[], indices=[]
  const positions=new T.BufferAttribute(new Float32Array((sections+1)*12),3)
  positions.setUsage(T.DynamicDrawUsage)
  for(let i=0;i<=sections;i++){
    colors.push(.06,.03,.13, 1.1,1,.87, .67,1,1, .06,.03,.13)
    if(i)for(let j=0;j<3;j++){
      const k=4*i+j
      indices.push(k-4,k-3,k,k-3,k+1,k)
    }
  }
  geo.setIndex(indices)
  geo.setAttribute('position',positions)
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const ribbon=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
  ribbon.frustumCulled=false
  const right=new T.Vector3(),up=new T.Vector3(),point=new T.Vector3()
  const edges=[-1,-.52,.52,1]
  function draw(start,end,camera,shot){
    right.setFromMatrixColumn(camera.matrixWorld,0)
    up.setFromMatrixColumn(camera.matrixWorld,1)
    const coil=shot.state==='flying' ? Math.min(.36,start.distanceTo(end)*.035) : 0
    for(let i=0;i<=sections;i++){
      const u=i/sections, phase=u*14-shot.age*26
      const r=coil*Math.sin(Math.PI*u)
      point.lerpVectors(start,end,u).addScaledVector(right,r*Math.cos(phase)).addScaledVector(up,r*Math.sin(phase))
      const size=Math.max(.026,point.distanceTo(camera.position)*.0035)
      for(let j=0;j<4;j++){
        const d=edges[j]*size
        positions.setXYZ(i*4+j,point.x+up.x*d,point.y+up.y*d,point.z+up.z*d)
      }
    }
    positions.needsUpdate=true
  }
  return {ribbon,draw}
}

export function equipment(scene) {
  const wing=glider()
  const lime=0x66fff0, gold=0xffb43e, hot=0xff402e
  const mesh=(geometry,color)=>new T.Mesh(geometry,new T.MeshBasicMaterial({color}))
  const target=new T.Group()
  const hull=mesh(new T.IcosahedronGeometry(.71,1),0x594c7c)
  hull.scale.set(1,.65,1)
  const eye=mesh(new T.SphereGeometry(.26,12,8),gold)
  eye.position.z=.59
  const rim=mesh(new T.TorusGeometry(.78,.088,6,24),gold)
  rim.rotation.x=Math.PI/2
  const net=mesh(new T.IcosahedronGeometry(.9,1),lime)
  net.material.wireframe=true
  target.add(hull,rim,eye,net)
  const {ribbon:thread,draw:stretch}=filament()
  const bead=mesh(new T.IcosahedronGeometry(.145,1),lime)
  const ring=mesh(new T.TorusGeometry(.32,.026,5,18),0xffedb0)
  const warning=mesh(new T.CylinderGeometry(.034,.034,1,5),hot)
  const objects=[wing,target,thread,bead,ring,warning]
  scene.add(...objects)
  const axis=new T.Vector3(0,1,0),delta=new T.Vector3()
  function line(object,start,stop) {
    delta.subVectors(stop,start)
    object.position.lerpVectors(start,stop,.5)
    object.scale.y=delta.length()
    object.quaternion.setFromUnitVectors(axis,delta.normalize())
  }
  function clear() {
    for (const o of objects) o.visible=false
  }
  clear()
  function draw(actor,motor,run,camera,t,dt) {
    const {action,velocity}=motor
    const {shot,drone}=run
    wing.visible=action.soaring
    if (wing.visible) {
      wing.position.copy(motor.position).y+=1.83
      const pitch=-Math.atan2(velocity.y,Math.max(12,Math.hypot(velocity.x,velocity.z)))
      wing.rotation.set(pitch*.64,motor.yaw,wing.rotation.z+(.48*action.bank-wing.rotation.z)*(1-Math.exp(-dt*7)),'YXZ')
    } else wing.rotation.z=0
    target.visible=drone.active
    warning.visible=drone.active && drone.phase==='warn'
    if (target.visible) {
      target.position.copy(drone.p)
      target.lookAt(camera.position)
      rim.rotation.y=.25*Math.sin(t*5)
      net.visible=drone.pinned>0
      hull.material.color.setHex(drone.flash>0?0xffffff:0x594c7c)
      eye.material.color.setHex(drone.phase==='track'?gold:hot)
      rim.material.color.copy(eye.material.color)
      if (warning.visible) line(warning,drone.p,drone.aim)
    }
    bead.visible=thread.visible=shot.state!=='off'
    ring.visible=action.punch>.05
    const wrist=actor.wrists[action.hand===-1?0:1]
    if (thread.visible) {
      bead.position.copy(shot.tip)
      if (shot.state==='fade') bead.position.lerp(wrist,Math.min(1,shot.age/.13))
      stretch(wrist,bead.position,camera,shot)
    }
    if (ring.visible) {
      ring.position.copy(wrist)
      ring.quaternion.copy(camera.quaternion)
      ring.scale.setScalar(action.punch)
    }
  }
  return {draw,clear}
}
