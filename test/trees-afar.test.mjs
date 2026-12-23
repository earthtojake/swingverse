import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferAttribute,BufferGeometry,Color,Matrix4,MeshBasicMaterial,Vector3} from 'three'
import {grow} from '../src/world/trees.js'
import {studies} from '../src/world/trees/specimens.js'
import {transition} from '../src/world/trees/profiles.js'
import {pictured} from '../src/world/trees/avenues.js'
import {NET,NAME,ROWS,taken,nearest,span,rings,cards,CORNERS,RINGS,levels,tileOf,treeViews} from '../src/world/trees/views.js'
import {sheetBudget} from '../src/render/budget.js'
import {parks} from '../src/island/park/shapes.js'
import {plantPark} from '../src/island/park/plant.js'
import {dressParks} from '../src/island/park/dress.js'
import {features} from '../src/island/park/features.js'
import {KINDS} from '../src/island/dress/tile.js'
import {Instances,STRIDE} from '../src/island/dress/common.js'
import {ground} from '../src/island/park/ground.js'
import {glsl} from './glsl.mjs'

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

test('a card is four triangles over its own six corners',() => {
  assert.deepEqual([...cards(2)],[0,1,3,0,3,2,2,3,5,2,5,4,6,7,9,6,9,8,8,9,11,8,11,10])
  assert.ok(cards(10922) instanceof Uint16Array && cards(10923) instanceof Uint32Array)
  assert.equal(Math.max(...cards(10923).subarray(-12)),6*10923-1)
})

test('a study\'s rings hold every corner of it',() => {
  for (const model of grown) {
    const hull = rings(model), half = span(model)[1]
    assert.equal(hull.length,RINGS)
    for (const [part,loose] of [['crown',8],['wood',0]]) {
      const p = model[part].attributes.position
      for (let v = 0; v < p.count-loose; v++) for (let t = -1.5; t <= 1.5; t += .25) {
        const reach = (r,y) => r*Math.cos(t)+y*Math.sin(t)
        assert.ok(reach(Math.hypot(p.getX(v),p.getZ(v)),p.getY(v)-half) <= Math.max(...hull.map(h => reach(...h)))+1e-6)
      }
    }
  }
})

test('the pictures are smaller on the light setting and on a device short of memory',() => {
  const full = sheetBudget(), short = sheetBudget()
  short.atMost(.5)
  assert.equal(full.kindOf(NAME+' · colour'),'trees')
  assert.equal(tileOf({low:false,sheets:full}),96)
  assert.equal(tileOf({low:true,sheets:full}),64)
  assert.equal(tileOf({low:true,sheets:short}),32)
  // A card that holds no sheet over 2048 dots, the least WebGL2 allows.
  for (const [maxTextureSize,tile] of [[2048,64],[4096,96],[16384,96]]) {
    const ctx = {...stage,low:false,sheets:full,renderer:{capabilities:{maxTextureSize}}}
    assert.equal(tileOf(ctx),tile)
    assert.ok(treeViews(ctx,[study(5,16)]).sheet.width <= maxTextureSize)
  }
  // Even arbitrary non-half shares land on a whole multiple of their coarsest mip step.
  for (const low of [false,true]) for (const share of [.2,.33,.45,.6,.75,.85,1]) {
    const tile = tileOf({low,sheets:{share:() => share}})
    const step = 1 << levels(tile)
    assert.equal(tile % step,0,`low=${low} share=${share} tile=${tile} step=${step}`)
    assert.ok(tile/step >= 8 && tile/step < 16,String(tile))
  }
})

const wash = readFileSync(new URL('../src/render/wash.frag',import.meta.url),'utf8')
// What ctx.material keeps of the shaders, without a card to draw with.
const stage = {low:true,material:({bend,bendDecl,finish,uniforms}) =>
  ({bend,bendDecl,uniforms,fragmentShader:wash.replace('/* finish */',() => finish),defines:{},userData:{cutoutMap:1}})}

test('the card is drawn by the painted shader, which still holds what is changed in it',() => {
  const views = treeViews(stage,[study(5,16),study(6,18)])
  assert.equal(views.sheet.width,ROWS*NET*64)
  assert.ok(views.sheet.textures.every(t => !t.generateMipmaps),'mipmaps stay off until the last picture')
  const m = views.material('Test',{place:''})
  assert.ok(m.fragmentShader.includes('leafSheet') && !m.fragmentShader.includes('vec4 mark=texture2D(card,vCard);'))
  assert.equal(m.defines.DISTANT,undefined)
  assert.equal(m.userData.cutoutMap,undefined)
})

test('once open sky is let go, no picture is read at a sharpness of the card\'s own finding',() => {
  const {fragmentShader} = treeViews(stage,[study(5,16)]).material('Test',{place:''})
  const after = fragmentShader.slice(fragmentShader.indexOf('discard;'),fragmentShader.indexOf('leaves/=mark.a;'))
  assert.ok(after.includes('textureLod(leafSheet,'))
  assert.doesNotMatch(after,/texture2D|texture\(|dFd|fwidth/)
})

test('the leaf pictures are read as sharp as the card is drawn: one step softer each time it halves',() => {
  for (const low of [true,false]) {
    const views = treeViews({...stage,low},[study(5,16)]), wide = views.sheet.width
    const paint = views.material('Test',{place:''}).fragmentShader
    const dot = glsl('',paint.slice(paint.indexOf('vec4 mark=vec4(0.)'),paint.indexOf('leaves/=mark.a;')))
    // Dots of the sheet to a dot of the screen, along each of its sides.
    for (const [across,down,step] of [[1,1,0],[2,2,1],[4,1,2],[1,8,3],[.5,.5,-1]]) {
      const told = []
      dot({looks:[[0,0],[0,0],[0,0]],lean:[0,0,0],rise:0,pages:[[0,0],[1,1],[1,0]],share:[.5,.3,.2,1],cutoff:.5,gl_FragCoord:[.5,.5],
        card:'card',leafSheet:'leaves',dFdx:() => [across/wide,0],dFdy:() => [0,down/wide],
        texture2D:() => [1,1,1,1],textureLod:(which,at,level) => { told.push(level); return [1,1,1,1] }})
      assert.equal(told.length,3)
      assert.ok(told.every(l => Math.abs(l-step) < .001),`${across} by ${down}: ${told}`)
    }
  }
})

test('the card\'s shader and the fade of its near edge name nothing twice',() => {
  for (const finish of ['',transition(130,false)]) {
    const {fragmentShader} = treeViews(stage,[study(5,16)]).material('Test',{place:'',finish})
    glsl('',fragmentShader.slice(fragmentShader.indexOf('void main(){')+12,fragmentShader.lastIndexOf('}')))
  }
})

test('Sunset City\'s distant trees are drawn as pictures, its crossed elevations no more',() => {
  const added = [], ctx = {...stage,crossing:true,scene:{add:o => added.push(o)}}
  const cast = {visible:true}, matrix = new Matrix4().makeScale(.9,1.2,.8).setPosition(12,3,-40)
  const trees = [{model:0,matrix,color:new Color(.5,.4,.3),start:123},{model:1,matrix,color:[.9,.8,.7],start:307}]
  const update = pictured(ctx,[study(5,16),study(6,18)],trees,{bend:''},cast), [mesh] = added
  assert.ok(ctx.studio.views.take,'its pictures are taken once the city is built (world.js)')
  assert.ok(cast.visible && mesh.count === 0,'the elevations are there to cast their shadows')
  update([trees[1],trees[0]])
  assert.ok(!cast.visible && mesh.count === 2)
  const {study:kind,onset} = mesh.geometry.attributes
  assert.deepEqual([...kind.array],[1,0])
  assert.deepEqual([...onset.array],[307,123],'each fades in at its own range')
  assert.deepEqual([...mesh.instanceColor.array].map(v => +v.toFixed(3)),[.9,.8,.7,.5,.4,.3])
  assert.deepEqual([...mesh.instanceMatrix.array.slice(16)].map(v => +v.toFixed(3)),matrix.elements.map(v => +v.toFixed(3)))
  // What a tree brings must not be hidden by a name of the card's own.
  assert.doesNotMatch(mesh.material.bend,/\b(float|int|vec\d|mat\d)\s[^;]*\bonset\b/)
  const paint = mesh.material.fragmentShader
  glsl('',paint.slice(paint.indexOf('void main(){')+12,paint.lastIndexOf('}')))
})

// The sixteen studies as they are grown, and a card of any of them run as the
// graphics card runs it: `seen` takes a study, a bearing and a lift, and
// gives what the shader reads and whether it draws, at a place on the card in
// metres (right and up from the tree's middle).
const grown = studies(grow,true,true)
const {seen,framed} = (() => {
  const views = treeViews(stage,grown), m = views.material('Test',{place:'int kindred=study; vec3 foot=vec3(0.); mat3 turned=mat3(1.);'})
  const net = m.bendDecl.slice(m.bendDecl.indexOf('const float NET')), paint = m.fragmentShader
  const corner = glsl(net,m.bend)
  const dot = glsl('',paint.slice(paint.indexOf('vec4 mark=vec4(0.)'),paint.indexOf('leaves/=mark.a;')))
  const frame = glsl(net,'framed(n,half_,right,up,size);')
  const given = {treeSpan:m.uniforms.treeSpan.value.map(v => [v.x,v.y]),treeHeart:m.uniforms.treeHeart?.value,
    treeRings:m.uniforms.treeRings.value.map(v => [v.x,v.y,v.z,v.w])}
  return {
    framed(n,half_) { const io = {n,half_}; frame(io); return io },
    seen(k,turn,lift) {
      const d = bearing(turn,lift), [,half] = views.spans[k], corners = []
      for (let id = 0; id < CORNERS; id++) {
        const io = {...given,study:k,gl_VertexID:id,cameraPosition:[d[0]*1e5,d[1]*1e5+half,d[2]*1e5],looks:[],pages:[],lean:[]}
        corner(io)
        corners.push(io)
      }
      const {right,up} = framed(d,views.spans[k])
      const flat = corners.map(o => { const q = [o.wp[0],o.wp[1]-half,o.wp[2]]; return [along(q,right),along(q,up)] })
      // Three corners tell what every dot of the plane reads: the pair at the
      // sides and the one above.
      const [a,b,c] = [2,3,4].map(i => corners[i]), [[x0,y0],[x1],[,y2]] = [2,3,4].map(i => flat[i])
      const wide = 2*Math.max(...flat.map(p => Math.abs(p[0]))), tall = 2*Math.max(...flat.map(p => Math.abs(p[1])))
      // Whether the card's outline holds a place on it.
      const holds = (x,y) => [0,1,3,5,4,2].every((at,i,round) => {
        const [p,q] = [flat[at],flat[round[(i+1)%6]]]
        return (q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]) >= -1e-6
      })
      const io = {...a,cutoff:.5,card:'card',leafSheet:'leaves'}
      return {d,right,up,wide,tall,holds,pages:a.pages,share:a.share,at(x,y,texture2D,pixel = [.5,.5]) {
        const u = (x-x0)/(x1-x0), v = (y-y0)/(y2-y0), blend = f => f(a,b,c)
        io.looks = [0,1,2].map(i => [0,1].map(j => blend((p,q,r) => p.looks[i][j]+(q.looks[i][j]-p.looks[i][j])*u+(r.looks[i][j]-p.looks[i][j])*v)))
        io.rise = blend((p,q,r) => p.rise+(q.rise-p.rise)*u+(r.rise-p.rise)*v)
        io.texture2D = io.textureLod = texture2D
        io.dFdx = io.dFdy = () => [0,0]
        io.gl_FragCoord = pixel
        return dot(io)
      }}
    }
  }
})()
const along = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2], deg = Math.PI/180, sheet = NET*ROWS
// Where the three pictures are read for a dot of the card: in metres on each picture.
function places(k,view,x,y) {
  const found = [], half = span(grown[k])
  view.at(x,y,(which,at) => { if (which === 'card') found.push(at); return [0,0,0,1] })
  return found.map((at,i) => {
    const page = view.pages[i], n = taken(page[0]%NET,page[1]%NET), f = framed(n,half)
    return {n,...f,share:view.share[i],on:[0,1].map(j => ((at[j]*sheet-page[j])*2-1)/.875*f.size[j])}
  })
}

test('from all sides the three pictures show the trunk in one place, down to its foot',() => {
  grown.forEach((model,k) => {
    const [,half] = span(model)
    for (const lift of [0,10,20,30,40,45]) for (let turn = 0; turn < 360; turn += 11.25) {
      const view = seen(k,turn*deg,lift*deg)
      for (const height of [0,model.fork/2,model.fork]) {
        const point = [0,height-half,0]
        for (const {n,right,up,share,on} of places(k,view,along(point,view.right),along(point,view.up))) {
          if (share < .02) continue
          const off = Math.hypot(on[0]-along(point,right),on[1]-along(point,up))/(2*half)
          assert.ok(off < .003,`study ${k}, ${turn} round, ${lift} up, ${height.toFixed(1)} m: off by ${(100*off).toFixed(1)}% of its height in ${n.map(x => x.toFixed(2))}`)
        }
      }
    }
  })
})

test('a tree ends where its pictures end, with no smear under its foot',() => {
  const view = seen(0,0,0), [,half] = span(grown[0]), solid = () => [1,1,1,1]
  assert.equal(view.at(0,-.99*half,solid),true)
  assert.equal(view.at(0,-1.012*half,solid),false)
})

test('no picture\'s crown is stretched upward to fit the others',() => {
  for (const k of [0,5,13]) for (const lift of [0,15,30,45,60]) for (let turn = 0; turn < 360; turn += 11.25) {
    const view = seen(k,turn*deg,lift*deg), half = span(grown[k])[1], top = .8*half*Math.cos(lift*deg)
    const low = places(k,view,0,.6*top), high = places(k,view,0,top)
    high.forEach((p,i) => {
      const scale = (p.on[1]-low[i].on[1])/(.4*top)
      assert.ok(p.share < .02 || scale > .8 && scale < 1.2,`study ${k}, ${turn} round, ${lift} up: ${scale.toFixed(2)}`)
    })
  }
})

// What each dot of a picture shows, of a page of 48: 2 for wood, 1 for the
// crown before it, painted as solid sprays, 0 for sky.
const PAGE = 48
const pictures = new Map()
function picture(k,i,j) {
  const key = [k,i,j].join()
  if (pictures.has(key)) return pictures.get(key)
  const {right,up,size} = framed(taken(i,j),span(grown[k])), half = span(grown[k])[1], page = new Uint8Array(PAGE*PAGE)
  for (const [part,shows,loose] of [['wood',2,0],['crown',1,12]]) {
    const p = grown[k][part].attributes.position, index = grown[k][part].index.array
    const dots = [...Array(p.count).keys()].map(v => {
      const q = [p.getX(v),p.getY(v)-half,p.getZ(v)]
      return [right,up].map((axis,s) => (along(q,axis)/size[s]*.875*.5+.5)*PAGE)
    })
    for (let t = 0; t < index.length-loose; t += 3) {
      const [a,b,c] = [0,1,2].map(n => dots[index[t+n]]), area = (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
      const [x0,x1,y0,y1] = [0,1].flatMap(s => [Math.max(0,Math.floor(Math.min(a[s],b[s],c[s]))),Math.min(PAGE-1,Math.ceil(Math.max(a[s],b[s],c[s])))])
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const e = (u,v) => ((v[0]-u[0])*(y+.5-u[1])-(v[1]-u[1])*(x+.5-u[0]))*Math.sign(area)
        if (e(a,b) >= 0 && e(b,c) >= 0 && e(c,a) >= 0) page[y*PAGE+x] = shows
      }
    }
  }
  pictures.set(key,page)
  return page
}
// Reads a study's pictures as the two sheets hold them.
const sheets = k => (which,at) => {
  const x = at[0]*sheet, y = at[1]*sheet
  if (x < 0 || y < 0) return [0,0,0,0]
  const shows = picture(k,Math.floor(x)%NET,Math.floor(y)%NET)[Math.floor(y%1*PAGE)*PAGE+Math.floor(x%1*PAGE)]
  return Array(4).fill(+(which === 'card' ? shows > 0 : shows === 1))
}
// The dots of a card 40 dots tall that are drawn.
function drawn(k,turn,lift) {
  const view = seen(k,turn*deg,lift*deg), dot = view.tall/40, wide = Math.ceil(view.wide/dot), out = [], read = sheets(k)
  for (let y = 0; y < 40; y++) for (let x = 0; x < wide; x++)
    out.push(view.at((x+.5-wide/2)*dot,(y-19.5)*dot,read,[x+.5,y+.5]))
  return out
}

test('the card closes round the tree and cuts nothing of it',() => {
  let empty = 0, all = 0, lost = 0
  grown.forEach((model,k) => {
    for (const lift of [0,10,20,30,45,60,75,85]) for (let turn = 7*k%30; turn < 360; turn += 30) {
      const view = seen(k,turn*deg,lift*deg), [wide,half] = span(model), {size} = framed(bearing(turn*deg,lift*deg),[wide,half])
      const dot = 2*size[1]/48, across = Math.ceil(2*size[0]/dot), read = sheets(k)
      let cut = 0
      for (let i = 0; i < 48; i++) for (let j = 0; j < across; j++) {
        const x = (j+.5-across/2)*dot, y = (i-23.5)*dot
        all++
        if (view.holds(x,y)) continue
        empty++
        if (view.at(x,y,read,[j+.5,i+.5])) cut++
      }
      // (of some 250 to 700 a tree: a stray dot of a picture taken from
      // elsewhere may go, not a branch)
      assert.ok(cut <= 4,`study ${k}, ${turn} round, ${lift} up: ${cut} dots cut`)
      lost += cut
    }
  })
  assert.ok(lost <= 30,`${lost} dots cut in all`)
  assert.ok(empty > .12*all,`${(100*empty/all).toFixed(0)}% of the box is left out`)
})

test('walking round any study, its outline passes from one picture to the next without a jump',() => {
  let parted = 0
  grown.forEach((model,k) => {
    for (const lift of [0,15,30,45]) {
      // Where the picture shown most, or the one that holds half, changes.
      const state = turn => { const l = nearest(...bearing(turn*deg,lift*deg)).filter(p => p[2] > .5); return l.length ? l[0].slice(0,2).join() : '' }
      const turns = []
      for (let turn = 11.25*(k%4)+.013, was = state(turn), end = turn+90; turn < end && turns.length < 2; turn += .02) {
        const now = state(turn)
        if (now !== was) turns.push(turn-.01)
        was = now
      }
      for (const turn of turns) {
        const [far,a,b,past] = [-6,-.02,.02,6].map(by => drawn(k,turn+by,lift)), all = b.filter(Boolean).length
        const changed = (u,v) => u.filter((on,i) => on !== v[i]).length/all
        parted = Math.max(parted,changed(far,past))
        assert.ok(all > 60,`study ${k} is drawn`)
        assert.ok(changed(a,b) < .02,`study ${k}, ${turn.toFixed(2)} round, ${lift} up: ${(100*changed(a,b)).toFixed(1)}% at once`)
      }
    }
  })
  assert.ok(parted > .1,'the pictures do differ')
})

test('a card that fades in keeps its share of thick and thin dots alike',() => {
  // The stipple of the fade and that of the outline must not follow each other.
  const fade = transition(130,false)
  assert.ok(fade.includes('vec2(.385,.713)'))
  const kept = []
  const view = seen(0,.3,.2)
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
    if ((x*.385+y*.713)%1 >= .25) continue
    // A dot half covered: about half of them stand.
    kept.push(view.at(0,0,() => [.5,.5,.5,.5],[x+.5,y+.5]))
  }
  const share = kept.filter(Boolean).length/kept.length
  assert.ok(share > .4 && share < .6,share.toFixed(2))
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
      cardsOf += geometry.index.count/12
      for (let v = 0; v < at.count; v += CORNERS)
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
