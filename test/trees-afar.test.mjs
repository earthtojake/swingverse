import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferAttribute,BufferGeometry,MeshBasicMaterial,Vector3} from 'three'
import {NET,NAME,ROWS,taken,nearest,span,cards,levels,tileOf,treeViews} from '../src/world/trees/views.js'
import {sheetBudget} from '../src/render/budget.js'
import {parks} from '../src/island/park/shapes.js'
import {plantPark} from '../src/island/park/plant.js'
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
  // The smallest copy keeps eight dots or more to a picture.
  for (const tile of [96,64,48,32]) assert.ok(tile/2**levels(tile) >= 8 && tile/2**levels(tile) < 16,String(tile))
})

test('the card is drawn by the painted shader, which still holds what is changed in it',() => {
  const frag = readFileSync(new URL('../src/render/wash.frag',import.meta.url),'utf8')
  const ctx = {low:true,material:({uniforms}) => ({fragmentShader:frag,uniforms,defines:{},userData:{cutoutMap:1}})}
  const views = treeViews(ctx,[study(5,16),study(6,18)])
  assert.equal(views.sheet.width,ROWS*NET*64)
  const m = views.material('Test',{place:'',distant:true})
  assert.ok(m.fragmentShader.includes('leafSheet') && !m.fragmentShader.includes('vec4 mark=texture2D(card,vCard);'))
  assert.equal(m.defines.DISTANT,1)
  assert.equal(m.userData.cutoutMap,undefined)
})

test('the parks\' woods seen from afar are the trees the tiles plant, each where it stands',() => {
  const studies = Array.from({length:16},() => ({size:new Vector3(10,2,10)}))
  const material = new MeshBasicMaterial()
  const ctx = {low:true,renderer:{},studio:{models:studies,views:{material:() => material}}}
  const [group] = ground.build({ctx,STREET:-19.2,materials:{trim:material}}).items
  const woods = group.children.filter(m => m.name === 'Island parks · woods')
  const {list,central} = parks()
  const planted = list.flatMap(park => plantPark(park,{central:park === central,low:true}).trees)
  let cardsOf = 0
  const stands = new Set()
  for (const {geometry} of woods) {
    const at = geometry.attributes.position, stand = geometry.attributes.stand
    cardsOf += geometry.index.count/6
    for (let v = 0; v < at.count; v += 4)
      stands.add([at.getX(v).toFixed(1),at.getZ(v).toFixed(1),stand.getW(v),(2*stand.getZ(v)).toFixed(3)].join())
  }
  assert.equal(cardsOf,planted.length)
  for (const t of planted.filter((t,k) => k % 97 === 0))
    assert.ok(stands.has([Math.fround(t.x).toFixed(1),Math.fround(t.z).toFixed(1),t.form,t.height.toFixed(3)].join()),`${t.x},${t.z}`)
})
