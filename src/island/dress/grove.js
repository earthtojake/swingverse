// The island's street trees, drawn by the city's own tree studies: the
// same sixteen grown specimens, painted sprays, bark and wind as the home
// map's avenues. The tiles only say where a tree stands, which study, how
// tall and which colour; here the nearest few hundred are drawn in full
// detail and the rest of the near tiles' trees as pictures of them taken from
// every side (views.js), refilled as the player moves.
import {BufferAttribute,BufferGeometry,Color,DynamicDrawUsage,InstancedBufferAttribute,InstancedMesh,Matrix4,Vector3} from 'three'
import {grow,bend,flutter,hues} from '../../world/trees.js'
import {studies,nearby} from '../../world/trees/specimens.js'
import {sprays} from '../../world/trees/sprays.js'
import {barkPrint} from '../../world/trees/bark.js'
import {sightline,transition} from '../../world/trees/profiles.js'
import {under} from '../perf/order.js'
import {treeViews,cards,CORNERS} from '../../world/trees/views.js'

// Metres: full detail inside NEAR, pictures past it.
export const NEAR = 130

// The studies, their paintings and their pictures from every side (views.js),
// made once for the streets' trees and the parks' woods.
export function studio(ctx) {
  if (ctx.studio) return ctx.studio
  const models = studies(grow,true,true), foliage = sprays(true), bark = barkPrint()
  return ctx.studio = {models,foliage,bark,views:treeViews(ctx,models,foliage,bark)}
}

// ctx: the stage; find(): the near tiles' tree meshes (instanced, their
// colours holding study, hue and light); capacity of each layer.
export function grove(ctx,find,{near = 600,far = 7000} = {}) {
  const {models,foliage,bark,views} = studio(ctx)
  const palette = {bend,flutter,map:foliage,grain:bark,partCanopy:sightline(ctx)}
  const fill = nearby(ctx,models,palette,near,transition(NEAR))
  // The far layer: one card a tree, turned to the eye (views.js).
  const N = models.length
  const geometry = new BufferGeometry()
  for (const name of ['position','normal','color']) geometry.setAttribute(name,new BufferAttribute(new Float32Array(3*CORNERS).fill(1),3))
  geometry.setIndex(new BufferAttribute(cards(1),1))
  const study = new InstancedBufferAttribute(new Float32Array(far),1).setUsage(DynamicDrawUsage)
  geometry.setAttribute('study',study)
  const material = views.material('Island trees · afar',{
    declare:'attribute float study;\n#define surface vec3(10.,.065,1.)\n',
    place:'int kindred=int(study+.5); vec3 foot=m[3].xyz; mat3 turned=basis;',
    bend,finish:transition(NEAR,false)})
  const mesh = new InstancedMesh(geometry,material,far)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(3*far),3).setUsage(DynamicDrawUsage)
  mesh.count = 0
  mesh.frustumCulled = false
  mesh.name = 'Island trees · afar'
  mesh.userData.dynamic = true
  ctx.scene.add(under(mesh,'trees'))

  const pool = Array.from({length:near},() => ({model:0,matrix:new Matrix4(),color:new Color()}))
  const list = [], M = new Matrix4(), S = new Matrix4(), seen = new Vector3(Infinity,0,0)
  let signature = '', last = -1, frames = 0
  const ranked = []
  function refill(p) {
    ranked.length = 0
    for (const m of find()) {
      const a = m.instanceMatrix.array, c = m.instanceColor?.array
      if (!a || !c) continue
      for (let k = 0; k < m.count; k++) {
        const x = a[16*k+12], z = a[16*k+14]
        ranked.push({d:Math.hypot(x-p.x,z-p.z),a,c,k})
      }
    }
    ranked.sort((u,v) => u.d-v.d)
    list.length = 0
    let n = 0
    for (const {d,a,c,k} of ranked) {
      const model = Math.min(N-1,Math.round(c[3*k]))
      // The tile gives the height in metres on y: the study is 1 tall here.
      M.fromArray(a,16*k)
      S.makeScale(1,1/models[model].size.y,1)
      M.multiply(S)
      const tint = hues[Math.round(c[3*k+1])%hues.length], light = c[3*k+2]
      if (d < NEAR+40 && list.length < near) {
        const tree = pool[list.length]
        tree.model = model
        tree.matrix.copy(M)
        tree.color.setRGB(tint[0]*light,tint[1]*light,tint[2]*light)
        list.push(tree)
      }
      if (d > NEAR-40 && n < far) {
        M.toArray(mesh.instanceMatrix.array,16*n)
        mesh.instanceColor.array.set([tint[0]*light,tint[1]*light,tint[2]*light],3*n)
        study.array[n] = model
        n++
      }
    }
    fill(list)
    mesh.count = n
    for (const attribute of [mesh.instanceMatrix,mesh.instanceColor,study]) {
      attribute.clearUpdateRanges()
      if (n) { attribute.addUpdateRange(0,n*attribute.itemSize); attribute.needsUpdate = true }
    }
  }
  ctx.tick((t,dt,camera,p) => {
    // Four times a second, or every fifteen frames for a held clock.
    if (!p || (t-last < .25 && t >= last && ++frames < 15)) return
    last = t
    frames = 0
    const meshes = find()
    const now = meshes.map(m => m.name).join('|')
    if (now === signature && seen.distanceToSquared(p) < 12*12) return
    signature = now
    seen.copy(p)
    refill(p)
  })
  return {models,refill}
}
