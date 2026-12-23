// The hills behind the harbour: Victoria Peak and its ridge over Central,
// and the slopes north of Kowloon. The streets of the game are level, so
// the hills begin where the building stops (tools/hongkong/scenery.mjs):
// a wooded, faceted ground from the survey's contours, raised as the
// buildings are (scale.js), that can be landed on and run over. The towers
// that stand on the slopes are built by a worker, as Manhattan's far
// shores are (uphill.js).
import {Mesh} from 'three'
import {CELL,X0,Z0,COLS,ROWS,HEIGHTS} from './hills-data.js'
import {scaleAt} from '../scale.js'
import {Layer} from '../landmarks/kit.js'
import {alone} from '../../render/free.js'

const STREET = -19.2
const at = (i,j) => i < 0 || j < 0 || i >= COLS || j >= ROWS ? 0 : HEIGHTS[i*ROWS+j] || 0
// A little unevenness, the same every time: the woods' own crowns.
const noise = (i,j) => { const v = Math.sin(i*127.1+j*311.7)*43758.5453; return v-Math.floor(v) }
const lift = (i,j) => { const h = at(i,j); return h ? h*scaleAt()+Math.min(1,h/40)*(noise(i,j)-.5)*22 : 0 }

// The height of the hills over the street at a point, 0 where there are none.
export function hillAt(x,z) {
  const u = (x-X0)/CELL, v = (z-Z0)/CELL, i = Math.floor(u), j = Math.floor(v), p = u-i, q = v-j
  return (lift(i,j)*(1-p)+lift(i+1,j)*p)*(1-q)+(lift(i,j+1)*(1-p)+lift(i+1,j+1)*p)*q
}

// Woods, in the parks' own dusk greens, darker in the folds and barer up.
const greens = [[.115,.215,.12],[.15,.26,.115],[.19,.29,.12],[.23,.27,.14],[.13,.23,.16]]
function tone(h,n) {
  const g = greens[Math.floor(n*greens.length)%greens.length], bare = Math.min(1,Math.max(0,(h-480)/260))
  return {color:g.map((c,k) => c*(1-.35*bare)+[.36,.3,.25][k]*.35*bare),kind:'leaf'}
}

export function hillside() {
  const L = new Layer(), solids = []
  for (let i = 0; i+1 < COLS; i++) for (let j = 0; j+1 < ROWS; j++) {
    const a = lift(i,j), b = lift(i+1,j), c = lift(i+1,j+1), d = lift(i,j+1)
    if (a+b+c+d <= 0) continue
    const x = X0+i*CELL, z = Z0+j*CELL, y = h => STREET-.4+h
    const P = [[x,y(a),z],[x+CELL,y(b),z],[x+CELL,y(c),z+CELL],[x,y(d),z+CELL]]
    // Split along the shorter fall, so a ridge stays a ridge.
    const cut = Math.abs(a-c) <= Math.abs(b-d) ? [[0,1,2],[0,2,3]] : [[1,2,3],[1,3,0]]
    cut.forEach((t,k) => {
      const [p,q,r] = t.map(m => P[m]), ux = q[0]-p[0], uy = q[1]-p[1], uz = q[2]-p[2], vx = r[0]-p[0], vy = r[1]-p[1], vz = r[2]-p[2]
      const n = [uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx]
      if (n[1] < 0) n.forEach((v,m) => { n[m] = -v })
      L.tri(p,q,r,n,tone((p[1]+q[1]+r[1])/3-STREET,noise(i*3+k,j*5)))
    })
    // A slab along the fall of the ground, to land on.
    const gx = (b+c-a-d)/2/CELL, gz = (c+d-a-b)/2/CELL, fall = Math.hypot(gx,gz), h = (a+b+c+d)/4, yaw = Math.atan2(gx,gz)
    const wide = CELL*(Math.abs(Math.cos(yaw))+Math.abs(Math.sin(yaw)))
    solids.push([x+CELL/2,STREET+h-15,z+CELL/2,wide,30,wide,yaw,0,fall])
  }
  return {geometry:L.geometry(),solids}
}

export const hills = {
  id:'hills',
  name:'Victoria Peak and the Kowloon slopes',
  build({ctx,far,build,collide}) {
    const {geometry,solids} = hillside()
    build({kind:'shores',cell:far.cell,...far.cut ? {} : {plain:true}}).then(r => {
      if (r.shapes) collide(r.shapes)
      for (const [g,m,name,sorted] of [[r.walls,far.walls,'Hillside · walls',r.wallCells],[r.decks,far.decks,'Hillside · roofs',r.deckCells]]) {
        if (!g) continue
        const mesh = new Mesh(alone(g),m)
        mesh.name = name
        mesh.matrixAutoUpdate = false
        mesh.userData.dynamic = false
        mesh.frustumCulled = false
        if (sorted) mesh.userData.sorted = sorted
        ctx.scene.add(mesh)
        far.cut?.(mesh)
      }
    }).catch(error => console.warn('hillside',error))
    return {items:[{geometry,material:'ground',shadow:false}],colliders:solids}
  }
}
