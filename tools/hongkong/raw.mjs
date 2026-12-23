// Put Hong Kong's open data in the shape the island's tools read
// (tools/island/build.mjs, centreline.mjs), so both cities are cut by one
// tool.
//
//   node tools/hongkong/raw.mjs <folder of the downloads> <folder to write>
//
// Reads <in>/{buildings,streets,land,parks,contours}.geojson, writes
// <out>/raw/{buildings,lots,shore,parks,streets}.geojson and
// <out>/ground.json, the lie of the land on a 40 m grid.
//
// The streets of the game are level, and Hong Kong's are not: a tower on
// the slopes above Central starts where one on the harbour is twenty
// storeys up. So every height here is measured from the harbour's streets
// (LEVEL metres above the datum), not from the building's own door: the
// skyline keeps its true line, and the streets on the slopes become deeper
// canyons. What stands higher than SLOPE is left out, and is the hills.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {tangent} from '../island/project.mjs'
import {inside} from '../../src/island/polygon.js'

const [from,to] = process.argv.slice(2)
if (!from || !to) { console.log('Usage: node tools/hongkong/raw.mjs <downloads> <out>'); process.exit(1) }
const read = name => JSON.parse(readFileSync(join(from,name+'.geojson'),'utf8')).features
const FT = .3048, LEVEL = 4, SLOPE = 62
// The box the city is drawn in, in degrees.
export const BOX = [114.108,22.2605,114.2125,22.3335]
const [W,S,E,N] = BOX
const plane = tangent((W+E)/2,(S+N)/2)

const buildings = read('buildings'), streets = read('streets'), land = read('land'), parks = read('parks'), contours = read('contours')

// Cut a ring to a box in degrees (Sutherland and Hodgman's way).
function cut(ring,[w,s,e,n]) {
  const sides = [[p => p[0] >= w,(a,b) => [w,a[1]+(b[1]-a[1])*(w-a[0])/(b[0]-a[0])]],[p => p[0] <= e,(a,b) => [e,a[1]+(b[1]-a[1])*(e-a[0])/(b[0]-a[0])]],
    [p => p[1] >= s,(a,b) => [a[0]+(b[0]-a[0])*(s-a[1])/(b[1]-a[1]),s]],[p => p[1] <= n,(a,b) => [a[0]+(b[0]-a[0])*(n-a[1])/(b[1]-a[1]),n]]]
  let out = ring
  for (const [ok,meet] of sides) {
    const next = []
    out.forEach((b,k) => {
      const a = out[(k+out.length-1)%out.length]
      if (ok(b)) { if (!ok(a)) next.push(meet(a,b)); next.push(b) } else if (ok(a)) next.push(meet(a,b))
    })
    out = next
    if (!out.length) break
  }
  return out
}
const polygons = f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates

// 1. The land, within a box a little wider than the city's.
const SHORE = [W-.004,S-.004,E+.004,N+.004]
const shore = []
for (const f of land) for (const rings of polygons(f)) {
  const outer = cut(rings[0],SHORE)
  if (outer.length < 3) continue
  const flat = outer.flatMap(p => plane(...p))
  let a = 0
  for (let i = 0, n = flat.length, j = n-2; i < n; j = i, i += 2) a += flat[j]*flat[i+1]-flat[i]*flat[j+1]
  if (Math.abs(a/2) < 8000) continue
  const close = r => [...r,r[0]]
  shore.push([close(outer),...rings.slice(1).map(r => cut(r,SHORE)).filter(r => r.length > 2).map(close)])
}

// 2. The lie of the land: what the buildings' feet and the contours say,
// spread smoothly between them, the sea at LEVEL.
const CELL = 40
const [gx0,gy0] = plane(114.095,22.225), [gx1,gy1] = plane(114.265,22.345)
const cols = Math.ceil((gx1-gx0)/CELL), rows = Math.ceil((gy1-gy0)/CELL)
const known = new Float32Array(cols*rows).fill(NaN), h = new Float32Array(cols*rows).fill(LEVEL)
const at = (x,y) => { const c = Math.floor((x-gx0)/CELL), r = Math.floor((y-gy0)/CELL); return c < 0 || r < 0 || c >= cols || r >= rows ? -1 : r*cols+c }
const coast = land.flatMap(polygons).map(rings => rings.map(r => r.flatMap(p => plane(...p))))
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
  const x = gx0+(c+.5)*CELL, y = gy0+(r+.5)*CELL
  if (!coast.some(rings => inside(rings,x,y))) known[r*cols+c] = LEVEL
}
for (const f of contours) {
  const p = f.geometry.coordinates.map(q => plane(...q))
  for (let k = 1; k < p.length; k++) {
    const n = Math.ceil(Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1])/20)
    for (let q = 0; q <= n; q++) {
      const i = at(p[k-1][0]+(p[k][0]-p[k-1][0])*q/n,p[k-1][1]+(p[k][1]-p[k-1][1])*q/n)
      if (i >= 0) known[i] = f.properties.HEIGHT
    }
  }
}
const middle = f => { const r = f.geometry.coordinates[0]; let x = 0, y = 0; for (const [a,b] of r) { x += a; y += b } return [x/r.length,y/r.length] }
const feet = new Map()
for (const f of buildings) {
  const p = f.properties
  if (p.BaseHeight == null) continue
  const i = at(...plane(...middle(f)))
  if (i >= 0) feet.set(i,Math.min(feet.get(i) ?? Infinity,p.BaseHeight))
}
for (const [i,v] of feet) known[i] = Math.max(LEVEL,v)
// A tower on a podium stands on its roof: a cell far above all round it is not ground.
for (const [i,v] of feet) {
  const around = [i-1,i+1,i-cols,i+cols].map(k => feet.get(k)).filter(k => k !== undefined).sort((a,b) => a-b)
  if (around.length > 1 && v > around[around.length>>1]+14) known[i] = NaN
}
for (let i = 0; i < h.length; i++) if (!Number.isNaN(known[i])) h[i] = known[i]
for (let pass = 0; pass < 900; pass++) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
  const i = r*cols+c
  if (!Number.isNaN(known[i])) continue
  const l = h[c ? i-1 : i], q = h[c < cols-1 ? i+1 : i], u = h[r ? i-cols : i], d = h[r < rows-1 ? i+cols : i]
  h[i] += 1.7*((l+q+u+d)/4-h[i])
}
const ground = (lon,lat) => { const i = at(...plane(lon,lat)); return i < 0 ? 0 : h[i] }
const within = ([lon,lat]) => lon > W && lon < E && lat > S && lat < N

// 3. The buildings, as footprints, and a lot for each with what its name
// and storeys tell of its use.
const uses = [
  [/school|college|church|temple|hospital|museum|cathedral|mosque|library|univers|court|theatre|city hall|cultural/i,'W3'],
  [/industr|godown|factory|warehouse|depot|workshop/i,'E9'],
  [/hotel|hostel/i,'H2'],
  [/centre|center|commercial|bank|office|trade|finance|plaza|exchange|insurance/i,'O6'],
  [/estate|house|court|mansion|garden|terrace|villa|apartment|building|block|tower/i,'D4']]
const kept = [], lots = [], left = {}, uphill = []
const leave = why => { left[why] = (left[why] ?? 0)+1 }
for (const f of buildings) {
  const p = f.properties, m = middle(f)
  if (!within(m)) { leave('outside'); continue }
  if (p.TopHeight == null) { leave('no height'); continue }
  const foot = ground(...m)
  const height = p.TopHeight-LEVEL, own = p.TopHeight-(p.BaseHeight ?? foot)
  if (foot > SLOPE) {
    leave('on the hills')
    if (own >= 12) uphill.push([f.geometry.coordinates[0],foot,p.TopHeight])
    continue
  }
  if (height < 2.5) { leave('low'); continue }
  const name = (p.BuildingNameEN || '').trim(), id = String(p.BuildingID)
  const size = (() => { const r = f.geometry.coordinates[0].map(q => plane(...q)); let a = 0; for (let i = 0; i < r.length; i++) { const j = (i+1)%r.length; a += r[i][0]*r[j][1]-r[j][0]*r[i][1] } return Math.abs(a/2) })()
  let cls = uses.find(([test]) => test.test(name))?.[1] ?? (own > 30 ? 'D4' : 'C4')
  // The old tenements (tong lau): narrow, up to nine or ten storeys.
  let year = own < 34 && size < 420 && cls !== 'W3' && cls !== 'E9' ? 1936 : cls === 'D4' && own < 80 ? 1968 : 1994
  if (year === 1936) cls = 'C4'
  if (p.BuildingBlockType === 'Podium') { cls = 'O6'; year = 1994 }
  kept.push({type:'Feature',geometry:{type:'MultiPolygon',coordinates:[f.geometry.coordinates]},properties:{
    bin:id,base_bbl:id,construction_year:year,feature_code:'2100',ground_elevation:(foot-LEVEL)/FT,height_roof:height/FT}})
  lots.push({type:'Feature',geometry:null,properties:{bbl:id,bldgclass:cls,landuse:0,
    numfloors:p.Storeys ? Math.round(p.Storeys*height/Math.max(1,own)) : 0,yearbuilt:year,lotarea:size/FT/FT}})
}

// 4. The streets on the ground (no flyovers, no tunnels).
const roads = []
for (const f of streets) {
  const p = f.properties, c = f.geometry.coordinates
  if (p.ELEVATION) { leave('street off the ground'); continue }
  if (!c.some(within) || c.some(q => ground(...q) > SLOPE)) { leave('street outside'); continue }
  const name = p.STREET_ENAME === '-99' ? '' : p.STREET_ENAME
  roads.push({type:'Feature',geometry:{type:'MultiLineString',coordinates:[c]},properties:{full_street_name:name,rw_type:'1',
    streetwidth:0,number_total_lanes:0,trafdir:p.TRAVEL_DIRECTION === 1 ? 'FT' : 'TW'}})
}

// 5. The parks and pitches.
const greens = parks.filter(f => within(middle({geometry:{coordinates:polygons(f)[0]}})) && ground(...polygons(f)[0][0][0]) <= SLOPE)
  .map(f => ({type:'Feature',geometry:{type:'MultiPolygon',coordinates:polygons(f)},properties:{typecategory:f.properties.TYPE}}))

mkdirSync(join(to,'raw'),{recursive:true})
const write = (name,features) => writeFileSync(join(to,'raw',name+'.geojson'),JSON.stringify({type:'FeatureCollection',features}))
write('buildings',kept); write('lots',lots); write('streets',roads); write('parks',greens)
write('shore',[{type:'Feature',properties:{},geometry:{type:'MultiPolygon',coordinates:shore}}])
writeFileSync(join(to,'raw','sources.json'),'{}')
writeFileSync(join(to,'ground.json'),JSON.stringify({cell:CELL,cols,rows,uphill,x0:gx0,y0:gy0,lon0:(W+E)/2,lat0:(S+N)/2,level:LEVEL,slope:SLOPE,heights:Array.from(h,v => Math.round(v))}))
console.log({buildings:kept.length,streets:roads.length,parks:greens.length,land:shore.map(s => s[0].length),left,top:h.reduce((a,b) => Math.max(a,b))})
