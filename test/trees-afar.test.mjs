import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferAttribute,BufferGeometry,MeshBasicMaterial,Vector3} from 'three'
import {NET,NAME,ROWS,taken,nearest,span,cards,levels,tileOf,treeViews} from '../src/world/trees/views.js'
import {sheetBudget} from '../src/render/budget.js'
import {parks} from '../src/island/park/shapes.js'
import {plantPark} from '../src/island/park/plant.js'
import {dressParks} from '../src/island/park/dress.js'
import {features} from '../src/island/park/features.js'
import {KINDS} from '../src/island/dress/tile.js'
import {Instances,STRIDE} from '../src/island/dress/common.js'
import {ground} from '../src/island/park/ground.js'

// The share each picture has of a direction, as one list.
const shares = d => {
  const all = new Float64Array(NET*NET)
  for (const [i,j,share] of nearest(...d)) all[j*NET+i] += share
  return all
}
const bearing = (turn,lift) => [Math.cos(lift)*Math.cos(turn),Math.sin(lift),Math.cos(lift)*Math.sin(turn)]

test('a picture seen from where it was taken is shown alone',() => {
  for (let i = 0; i < NET; i++) for (let j = 0; j < NET; j++) {
    const d = taken(i,j)
    assert.ok(Math.abs(Math.hypot(...d)-1) < 1e-9 && d[1] >= -1e-9,'on the upper half')
    // (the last row and column are held a thousandth inside the net)
    assert.ok(shares(d)[j*NET+i] > .99,`${i},${j}`)
  }
})

test('walking round a tree or over it, no picture jumps in or out',() => {
  for (let lift = 0; lift <= 1.57; lift += .0785) {
    let was = shares(bearing(0,lift))
    for (let turn = .005; turn < 6.3; turn += .005) {
      const now = shares(bearing(turn,lift))
      assert.ok(Math.abs(now.reduce((a,b) => a+b)-1) < 1e-9)
      assert.ok(now.every(s => s >= -1e-9))
      assert.ok(now.every((s,k) => Math.abs(s-was[k]) < .06),`jump at ${turn.toFixed(3)},${lift.toFixed(3)}`)
      was = now
    }
  }
})

// A study as the camera takes it: a crown with the two loose leaves at its
// end (eight corners), which are not part of the tree's bounds.
function study(wide,tall) {
  const crown = new BufferGeometry()
  const corners = [wide,tall,0, 0,tall/2,-wide/2, ...new Array(8).fill([90,90,90]).flat()]
  crown.setAttribute('position',new BufferAttribute(new Float32Array(corners),3))
  return {crown,size:new Vector3(2*wide,tall,2*wide)}
}

test('a study\'s bounds are its widest reach from the trunk and half its height',() => {
  const [wide,half] = span(study(5,16))
  assert.ok(Math.abs(wide-5.05) < 1e-9 && Math.abs(half-8.08) < 1e-9)
  assert.equal(span({...study(5,16),radius:7})[0],7.07)
})

test('a card is two triangles over its own four corners',() => {
  assert.deepEqual([...cards(2)],[0,1,3,0,3,2,4,5,7,4,7,6])
  assert.ok(cards(16383) instanceof Uint16Array && cards(16384) instanceof Uint32Array)
  assert.equal(Math.max(...cards(16384).subarray(-6)),4*16384-1)
})

test('the pictures are smaller on the light setting and on a device short of memory',() => {
  const full = sheetBudget(), short = sheetBudget()
  short.atMost(.5)
  assert.equal(full.kindOf(NAME+' · colour'),'trees')
  assert.equal(tileOf({low:false,sheets:full}),96)
  assert.equal(tileOf({low:true,sheets:full}),64)
  assert.equal(tileOf({low:true,sheets:short}),32)
  // Even arbitrary non-half shares land on a whole multiple of their coarsest mip step.
  for (const low of [false,true]) for (const share of [.2,.33,.45,.6,.75,.85,1]) {
    const tile = tileOf({low,sheets:{share:() => share}})
    const step = 1 << levels(tile)
    assert.equal(tile % step,0,`low=${low} share=${share} tile=${tile} step=${step}`)
    assert.ok(tile/step >= 8 && tile/step < 16,String(tile))
  }
})

test('the card is drawn by the painted shader, which still holds what is changed in it',() => {
  const frag = readFileSync(new URL('../src/render/wash.frag',import.meta.url),'utf8')
  const ctx = {low:true,material:({uniforms}) => ({fragmentShader:frag,uniforms,defines:{},userData:{cutoutMap:1}})}
  const views = treeViews(ctx,[study(5,16),study(6,18)])
  assert.equal(views.sheet.width,ROWS*NET*64)
  assert.ok(views.sheet.textures.every(t => !t.generateMipmaps),'mipmaps stay off until the last picture')
  const m = views.material('Test',{place:''})
  assert.ok(m.fragmentShader.includes('leafSheet') && !m.fragmentShader.includes('vec4 mark=texture2D(card,vCard);'))
  assert.ok(m.fragmentShader.includes('step(max(abs(looks[i].x),abs(looks[i].y)),.99)'))
  assert.ok(m.fragmentShader.includes('clamp(looks[i],-0.8750,0.8750)'))
  assert.ok(m.fragmentShader.includes('clamp(leaves.a/max(mark.a,.001),0.,1.)'))
  assert.equal(m.defines.DISTANT,undefined)
  assert.equal(m.userData.cutoutMap,undefined)
})

test('the parks\' woods seen from afar match dressParks on both tiers, including Mall elms',() => {
  const studies = Array.from({length:16},() => ({size:new Vector3(10,2,10)}))
  const buildFor = (low,material) => {
    const ctx = {low,renderer:{},studio:{models:studies,views:{material:() => material}}}
    return ground.build({ctx,STREET:-19.2,materials:{trim:material}}).items[0].children.filter(m => m.name === 'Island parks · woods')
  }
  const matA = new MeshBasicMaterial(), matB = new MeshBasicMaterial()
  const woodsLow = buildFor(true,matA), woodsHigh = buildFor(false,matB)
  // Separate contexts get their own woods material (no module-level cache leak).
  assert.equal(woodsLow[0].material,matA)
  assert.equal(woodsHigh[0].material,matB)

  // Check exact parity against dressParks on tiles covering Central Park + the Mall elms.
  const collect = woods => {
    const stands = new Set()
    let cardsOf = 0
    for (const {geometry} of woods) {
      const at = geometry.attributes.position, stand = geometry.attributes.stand
      cardsOf += geometry.index.count/6
      for (let v = 0; v < at.count; v += 4)
        stands.add([at.getX(v).toFixed(1),at.getZ(v).toFixed(1),stand.getW(v),(2*stand.getZ(v)).toFixed(3)].join())
    }
    return {cardsOf,stands}
  }
  const {list,central} = parks()
  const expectedTotal = list.reduce((s,p) => s+plantPark(p,{central:p === central}).trees.length,0)+features().elms.length
  for (const woods of [woodsLow,woodsHigh]) {
    const {cardsOf,stands} = collect(woods)
    assert.equal(cardsOf,expectedTotal)
    // Sample a Mall tile (elms + woods) dressed by dressParks directly.
    const mall = features().elms[0]
    const x0 = Math.floor(mall.x/256)*256, z0 = Math.floor(mall.z/256)*256
    const out = Object.fromEntries(KINDS.map(k => [k,new Instances()]))
    dressParks([x0,z0,x0+256,z0+256],-19.2,out,[])
    const data = out.tree.array()
    assert.ok(data.length > 0)
    for (let k = 0; k < data.length; k += STRIDE) {
      const x = data[k], z = data[k+2], h = data[k+5], form = Math.floor(data[k+7])
      assert.ok(stands.has([Math.fround(x).toFixed(1),Math.fround(z).toFixed(1),form,h.toFixed(3)].join()),`${x},${z},${form},${h}`)
    }
  }
})
