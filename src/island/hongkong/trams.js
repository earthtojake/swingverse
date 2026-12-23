// The double-decked trams of the island's north shore, from Sheung Wan by
// Des Voeux Road, Queensway, Johnston Road and Hennessy Road to Causeway
// Bay, on the line the data gives (tools/hongkong/streetlife.mjs). They run
// on the left, turn at each end, and their roofs can be landed on and ridden.
import {InstancedMesh,Matrix4} from 'three'
import {Batch} from '../../world/batch.js'
import {Layer} from '../landmarks/kit.js'
import {LINE} from './trams-data.js'

const STREET = -19.2, SPEED = 6.4, GAUGE = 1.72, L = 10.2, W = 2.1, H = 5.05
export const COUNT = 40

// The line's points in metres and the chainage of each.
const points = [], chain = [0]
for (let i = 0; i < LINE.length; i += 2) points.push([LINE[i]/10,LINE[i+1]/10])
for (let i = 1; i < points.length; i++) chain.push(chain[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
export const LENGTH = chain.at(-1)
function spot(s) {
  let a = 0, b = chain.length-1
  while (b-a > 1) { const m = (a+b) >> 1; chain[m] <= s ? a = m : b = m }
  const k = (s-chain[a])/(chain[b]-chain[a] || 1), p = points[a], q = points[b]
  return [p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]
}
// Where the tram k is at time t: its middle, its heading (x, z) and speed.
export function tram(k,t,out = {}) {
  const loop = 2*LENGTH, f = (((t*SPEED+k*loop/COUNT)%loop)+loop)%loop, back = f > LENGTH
  const s = Math.min(LENGTH-5,Math.max(5,back ? loop-f : f)), a = spot(s-4), b = spot(s+4), m = spot(s)
  let dx = b[0]-a[0], dz = b[1]-a[1]
  const l = Math.hypot(dx,dz) || 1, way = back ? -1 : 1
  dx *= way/l; dz *= way/l
  // On the left of its way: x north, z east, so east has its left to +x.
  out.x = m[0]+dz*GAUGE; out.z = m[1]-dx*GAUGE; out.dx = dx; out.dz = dz
  return out
}

// One tram, its length along +z, a plain coat to be tinted by its livery.
function car(b,coat,band) {
  const glass = {color:0xffd9a0,kind:'glass',glow:.55}, dark = 0x23202c, cream = 0xf3e6c8
  b.box(0,.42,0,W*.86,.5,L*.62,dark)
  b.box(0,1.02,0,W,.86,L,coat)
  b.box(0,1.84,0,W*.97,.82,L*.985,glass)
  b.box(0,2.62,0,W+.04,.78,L,coat)
  b.box(0,2.66,0,W+.07,.34,L*.8,band)
  b.box(0,3.42,0,W*.97,.86,L*.985,glass)
  b.box(0,4.12,0,W,.56,L,coat)
  b.box(0,4.52,0,W*.86,.26,L*.97,cream)
  // The posts between the windows.
  for (const s of [-1,1]) for (let i = 0; i <= 8; i++) for (const y of [1.84,3.42]) b.box(s*W*.488,y,-L/2+.12+i*(L-.24)/8,.05,.88,.13,coat)
  for (const e of [-1,1]) {
    for (const x of [-.98,-.33,.33,.98]) for (const y of [1.84,3.42]) b.box(x,y,e*L*.4935,.08,.88,.05,coat)
    // Its route on a blind, its lamps and its bumper.
    b.box(0,2.62,e*(L/2+.02),1.5,.36,.05,{color:0xfff0c0,kind:'light',glow:1.15})
    for (const x of [-.62,.62]) b.box(x,.98,e*(L/2+.03),.24,.24,.06,{color:e > 0 ? 0xfff2cf : 0xff3a2a,kind:'light',glow:1.6})
    b.box(0,.5,e*(L/2+.05),W*.8,.16,.2,dark)
  }
  // The pole up to the wire.
  b.box(0,4.74,0,.9,.18,1.6,dark)
  b.rod([0,4.8,.4],[0,6.3,-2.2],.045,dark,5)
}
const COATS = [[0x0f7a4c,0xf5e7c4],[0xd2322c,0xffd84a],[0x1d5fb8,0xffffff],[0xf0b429,0xc4242c],[0xe05a92,0xfff0d8]]

export const trams = {
  id:'trams',
  name:'The island tramway',
  build({ctx}) {
    // The track: a paler bed along each way, and its rails.
    const bed = new Layer(), slab = {color:[.37,.35,.38],kind:'stone'}, rail = {color:[.62,.6,.66],kind:'zinc',glow:.12}
    for (let k = 1; k < points.length; k++) {
      const at = i => { const p = points[Math.max(0,i-1)], q = points[Math.min(points.length-1,i+1)], l = Math.hypot(q[0]-p[0],q[1]-p[1]) || 1; return [(q[1]-p[1])/l,-(q[0]-p[0])/l] }
      const [a,b] = [points[k-1],points[k]], [m,n] = [at(k-1),at(k)]
      const strip = (u,v,y,st) => bed.quad([a[0]+m[0]*u,STREET+y,a[1]+m[1]*u],[a[0]+m[0]*v,STREET+y,a[1]+m[1]*v],[b[0]+n[0]*v,STREET+y,b[1]+n[1]*v],[b[0]+n[0]*u,STREET+y,b[1]+n[1]*u],[0,1,0],st)
      for (const s of [-1,1]) {
        strip(s*GAUGE-1.05,s*GAUGE+1.05,.035,slab)
        for (const r of [-.53,.53]) strip(s*GAUGE+r-.045,s*GAUGE+r+.045,.05,rail)
      }
    }
    const material = ctx.material({name:'Hong Kong trams',dynamic:true}), fleet = COATS.map(([coat,band],c) => {
      const b = new Batch()
      car(b,coat,band)
      const mesh = new InstancedMesh(b.geometry(),material,Math.ceil(COUNT/COATS.length))
      mesh.name = 'Hong Kong trams'
      mesh.userData.dynamic = true
      mesh.frustumCulled = false
      ctx.scene.add(mesh)
      return mesh
    })
    const now = {}, m = new Matrix4(), far = ctx.low ? 500 : 1100
    const run = (t,dt,camera) => {
      for (const mesh of fleet) mesh.count = 0
      for (let k = 0; k < COUNT; k++) {
        tram(k,t,now)
        if (camera && Math.hypot(camera.position.x-now.x,camera.position.z-now.z) > far) continue
        const mesh = fleet[k%fleet.length], yaw = Math.atan2(now.dx,now.dz)
        // A little sway on the old springs.
        m.makeRotationY(yaw).setPosition(now.x,STREET+.05+.012*Math.sin(t*5+k*2),now.z)
        mesh.setMatrixAt(mesh.count++,m)
      }
      for (const mesh of fleet) { mesh.visible = mesh.count > 0; mesh.instanceMatrix.needsUpdate = true }
    }
    run(0)
    ctx.tick(run)
    // Each a body to land on, near the player.
    const bodies = Array.from({length:COUNT},(_,k) => ({id:760000+k,tag:'car',vx:0,vz:0,roof:true,grip:false,player:true,camera:true,
      x:0,y:STREET+(H-.35)/2,z:0,w:W,h:H-.35,d:L,yaw:0,r:0,slope:0})), near = []
    ;(ctx.islandMovers ??= []).push((t,p) => {
      near.length = 0
      if (p && p.y > 60) return near
      for (let k = 0; k < COUNT; k++) {
        tram(k,t,now)
        if (p && (Math.abs(now.x-p.x) > 90 || Math.abs(now.z-p.z) > 90)) continue
        const s = bodies[k]
        s.x = now.x; s.z = now.z; s.vx = now.dx*SPEED; s.vz = now.dz*SPEED; s.yaw = Math.atan2(now.dx,now.dz)
        near.push(s)
      }
      return near
    })
    return {items:[{geometry:bed.geometry(),material:'ground',shadow:false}]}
  }
}
