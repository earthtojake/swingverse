import {deckHeight,deckStart} from './collinsDeck.js'
import {spencerRise} from './spencer.js'
import {kingsGround} from './kingsProfile.js'
// Local metres. Rows run north to south and columns east to west.
// Use the same triangular facets for road paving and physical support.
import {queensGround} from './queensProfile.js'
import survey from './levels.json' with {type:'json'}
import river from './river.json' with {type:'json'}
const {levels}=survey,columns=survey.columns.slice()
export const southEdge=350
const rows=levels.map(([x])=>x).concat(southEdge)
// Relative to 10 m AHD. Cap the transitions to horizontal entrances,
// concourses and railway decks rather than flattening whole neighbourhoods.
const datum=10
const heights=levels.map(([x,samples])=>samples.map((h,j)=>{
  const z=columns[j]
  let y=Math.max(0,h-datum)
  function landing(x0,x1,z0,z1,level){
    const distance=Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1))
    const allowance=.078*distance
    y=Math.min(level+allowance,Math.max(level-allowance,y))
  }
  landing(-745,-580,-350,-182,11.5) // Library and Melbourne Central
  landing(-350,-174,-317,-47,0) // Bourke Street Mall and arcade approaches
  landing(-116,115,-350,0,0) // Swanston porticos and City Square
  // Parliament and Gordon Reserve stand at 34 m AHD. Descend to the
  // Treasury steps at 30 m instead of lowering the whole precinct.
  landing(-350,-86,-1100,-900,24)
  landing(-5,0,-1100,-900,20)
  landing(-58,-58,-1100,-900,22.5)
  landing(-350,115,760,985,0) // Southern Cross
  landing(58,115,515,985,0) // Rialto launch
  // The level station approach reaches up to the cathedral. East of
  // Hosier Lane let Russell descend as far as the Flinders tram tracks.
  landing(175,southEdge,-431,985,0)
  landing(232,southEdge,-520,985,0)
  return Math.min(y,.08*(southEdge-x),.075*(985-z))
}))
heights.push(columns.map(()=>0))

// Limit abrupt drops where a historical cutting meets a modern level deck.
// Propagate the permitted rise in both directions along each grid axis.
function limit(axis,read,write){
  for(const step of [1,-1]){
    for(let i=step>0?1:axis.length-2;i>=0&&i<axis.length;i+=step){
      const cap=read(i-step)+.08*Math.abs(axis[i]-axis[i-step])
      if(read(i)>cap)write(i,cap)
    }
  }
}
for(const row of heights)limit(columns,j=>row[j],(j,y)=>row[j]=y)
for(const j of columns.keys())limit(rows,i=>heights[i][j],(i,y)=>heights[i][j]=y)

// Insert the Library lawn edge and the Central concourse threshold.
// The two decks stay level while La Trobe falls beneath the station roof.
const street=rows.indexOf(-696)
function between(x){
  const t=(x-rows[street])/(rows[street+1]-rows[street])
  return heights[street].map((h,j)=>h+t*(heights[street+1][j]-h))
}
heights.splice(street+1,0,between(-680),between(-657))
rows.splice(street+1,0,-680,-657)
// Keep the lawn level at x = -680. Match the 11% transverse limit
// used at Central while retaining the 6.4% longitudinal approach.
const lawnCrest=11.5+.11*16
for(const [j,z] of columns.entries()){
  const measured=levels[street][1][j]-datum
  // The library lawn ends 16 metres south of the roadway. Approach
  // the landing in two axes rather than clamping the whole road to it.
  if(z>=-405&&z<=-350){
    const road=Math.min(measured,lawnCrest+.064*(-350-z))
    heights[street-1][j]=heights[street][j]=road
  }
  if(z<=-350||z>=-64)continue
  // Keep the fixed Swanston crossing and a continuous descent through
  // the two adjacent tram stops, then recover the Elizabeth contours.
  const road=z< -253?11.5+(levels[street][1][columns.indexOf(-253)]-datum-11.5)*(z+296)/43:measured
  heights[street-1][j]=heights[street][j]=road
  if(z> -296){
    // Inside the Central podium the terrain meets the fixed concourse.
    // Spread the rise across the whole 39 m instead of a step at the kerb.
    const floor=heights[street+2][j]
    heights[street+1][j]=road+(floor-road)*16/39
  }
}
// Split at the 24 m Vicmap crossing after grading the rest of the grid.
// Adding a column before the mall constraint would flatten Bourke Street.
// Ease off the crest to keep the 26 m tram close to the rails.
{
  const z=-338.1,j=columns.indexOf(-296)
  const t=(z-columns[j-1])/(columns[j]-columns[j-1])
  const road=Math.min(24-datum,lawnCrest-.014*(z+350))
  for(const [i,row] of heights.entries()){
    const interpolated=row[j-1]+(row[j]-row[j-1])*t
    row.splice(j,0,i<=street?road:interpolated)
  }
  columns.splice(j,0,z)
}
// The fountain needs a level apron and the Treasury stair is 26 m wide.
// Keep the original profile outside Spring Street and blend to the kerb.
function apron(x,y){
  const i=rows.findIndex(v=>v>x)
  const t=(x-rows[i-1])/(rows[i]-rows[i-1])
  heights.splice(i,0,columns.map((z,j)=>{
    const ground=heights[i-1][j]+(heights[i][j]-heights[i-1][j])*t
    const blend=Math.min(1,Math.max(0,(-z-900)/100))
    return ground+(y-ground)*blend
  }))
  rows.splice(i,0,x)
}
apron(-86,24)
apron(-20,20)
apron(10,20)
const north={rows,columns,heights}
const south={columns:survey.south.columns,rows:survey.south.levels.map(([x])=>x)}
export const deckRise=5
// Each raised vertex affects the adjoining cells. Keep even their outer
// corners inland, so no triangle can bridge over the river on the bend.
const margin=south.columns.map((z,j)=>{
  const mid=(river.banks.length-1)/2
  const start=mid+(south.columns[j-1]??z)/5,end=mid+(south.columns[j+1]??z)/5
  return Math.max(...river.banks.slice(start,end+1).map(p=>p[1]))
})
south.heights=survey.south.levels.map(([x,data],i)=>data.map((h,j)=>{
  const z=south.columns[j]
  if(!i||!j||south.rows[i-1]<margin[j]||z===985)return 0
  if(z>=0){
    // Western Southbank is low floodplain. Isolated high contour readings
    // at Kings Way and the freeway are decks rather than terrain.
    if(x<=610&&z>=300||x<=565&&z>=230)return 0
    const ground=Math.min(h,3,data[j-1]+1,data[j+1]+1)
    return Math.max(0,ground-1)
  }
  if(z===-70)return 0
  // The promenade is the local datum. Keep the bridge landing, tram
  // reservation and gallery pools level across their width.
  if(x<=565&&z>=-314&&z<=-282)return deckRise
  if(x===522)return 0
  if(x>=735&&x<=900&&z>=-282&&z<=-230)return 5
  if(z>=-314&&z<=-282)h=data[south.columns.indexOf(-298)]
  return Math.max(0,h-3)
}))
// Limit park slopes away from the retaining wall at the bridge abutment.
for(const [i,row] of south.heights.entries()){
  if(i<2)continue
  limit(south.columns,j=>row[j],(j,y)=>row[j]=y)
}
for(const [j,z] of south.columns.entries()){
  if(z>=-330)continue
  limit(south.rows,i=>south.heights[i][j],(i,y)=>south.heights[i][j]=y)
}

// Return distant scenery to the base plane beyond the playable limit.
south.rows.push(1400)
south.heights.push(south.columns.map(()=>0))

function interval(axis,p){
  let a=0,b=axis.length-1
  while(b-a>1){
    const i=(a+b)>>1
    if(p<axis[i])b=i
    else a=i
  }
  return a
}

// Beyond the easternmost survey column, join the level pond to the
// original north grid along three edges. The fourth is outside play.
const lakeRows=[58,92,115,131,175]
function shore(x){
  const i=interval(rows,x),t=(x-rows[i])/(rows[i+1]-rows[i])
  return heights[i][0]*(1-t)+heights[i+1][0]*t
}
const lake={rows:lakeRows,columns:[-1200,-1135,-1100],heights:lakeRows.map(x=>{
  const y=shore(x),bed=x===58||x===175?y:shore(111)
  return [bed,bed,y]
})}

// Queen Victoria Gardens. Refine only the twelve south cells around
// the lake. The perimeter interpolates the existing triangular surface.
const victoria={rows:[735,780,820,833,860,900],columns:[-550,-516,-500,-450,-405]}
const inVictoria=(x,z)=>x>=735&&x<=900&&z>=-550&&z<=-405
victoria.heights=victoria.rows.map(x=>victoria.columns.map(z=>
  x>=780&&x<=860&&z>=-516&&z<=-450?(x===860?5.05:3):interpolate(south,x,z)))

export function elevation(x,z){
  if(z>=985)return 0
  if(x>=southEdge&&(x<=south.rows[0]||z<=south.columns[0]))return 0
  if(x>=southEdge)return interpolate(inVictoria(x,z)?victoria:south,x,z)
  return interpolate(z< -1100&&x>=58&&x<=175?lake:north,x,z)
}
function interpolate({rows,columns,heights},x,z){
  x=Math.min(x,rows.at(-1))
  const i=interval(rows,x),j=interval(columns,z)
  const u=Math.max(0,(x-rows[i])/(rows[i+1]-rows[i]))
  const v=Math.max(0,(z-columns[j])/(columns[j+1]-columns[j]))
  const a=heights[i][j],b=heights[i+1][j+1]
  return u>=v?a*(1-u)+heights[i+1][j]*(u-v)+b*v:
    a*(1-v)+heights[i][j+1]*(v-u)+b*u
}

// Clip long road faces at every change of slope. Interpolating just the
// two ends of a tram rail would leave it floating over Elizabeth Street.
export function split(vertices,f){
  const left=[],right=[]
  let p=vertices.at(-1),a=f(p)
  for(const q of vertices){
    const b=f(q)
    if((a<0&&b>0)||(a>0&&b<0)){
      const t=a/(a-b),m=p.map((v,i)=>v+t*(q[i]-v))
      left.push(m)
      right.push(m)
    }
    if(b<=0)left.push(q)
    if(b>=0)right.push(q)
    p=q
    a=b
  }
  return [left,right]
}

// The player can also pass underneath, so only road traffic and walkers
// use the deck height directly. The motor uses the actual deck colliders.
export function roadElevation(x,z){
  if(Math.abs(x)<=14.6&&z>=deckStart)return deckHeight(z)
  if(x>=341&&x<=596&&Math.abs(z-862)<16)return spencerRise(x)
  if(x>300&&x<690&&z>600&&z<720)return kingsGround(x,z)??elevation(x,z)
  if(x>=313&&x<=416&&z>285&&z<350)return queensGround(x,z)
  if(x>=310&&x<=522&&Math.abs(z+298)<=14.5)
    return deckRise*Math.min(1,(x-310)/67)
  return elevation(x,z)
}

export function pave(b,points,style){
  if(points.every(p=>p[0]<=southEdge))return surface(b,points,style,north)
  if(points.every(p=>p[0]>=southEdge))return surface(b,points,style,south)
  const [a,c]=split(points,p=>p[0]-southEdge)
  surface(b,a,style,north)
  surface(b,c,style,south)
}

function surface(b,points,style,grid){
  const {rows,columns}=grid
  function face(poly){
    if(poly.length<3)return
    const v=poly.map(([x,y,z])=>[x,y+elevation(x,z),z])
    for(let i=2;i<v.length;i++)b.tri(v[0],v[i-1],v[i],style)
  }
  if(points.every(p=>p[2]>=985))return face(points)
  // Split only at the grid lines crossed by this polygon. Outside the
  // survey rectangle elevation is constant along the outlying axis.
  function strips(poly,axis,k,emit){
    let lo=Infinity,hi=-Infinity
    for(const p of poly){lo=Math.min(lo,p[k]);hi=Math.max(hi,p[k])}
    if(hi<=axis[0]||lo>=axis.at(-1))return emit(poly,-1)
    let i=lo<axis[0]?-1:interval(axis,lo)
    while(i+1<axis.length&&axis[i+1]<hi){
      const [piece,next]=split(poly,p=>p[k]-axis[i+1])
      if(piece.length>=3)emit(piece,i)
      poly=next
      i++
    }
    if(poly.length>=3)emit(poly,i===axis.length-1?-1:i)
  }
  strips(points,rows,0,(band,i)=>strips(band,columns,2,(cell,j)=>{
    if(grid===south&&i>=0&&j>=0&&inVictoria(rows[i],columns[j])&&rows[i]<900&&columns[j]< -405)
      return surface(b,cell,style,victoria)
    if(grid===north&&j<0&&i>=0&&rows[i]>=58&&rows[i]<175&&cell.every(p=>p[2]<=-1100))
      return surface(b,cell,style,lake)
    if(i<0||j<0)return face(cell)
    const dx=rows[i+1]-rows[i],dz=columns[j+1]-columns[j]
    const diagonal=p=>(p[0]-rows[i])*dz-(p[2]-columns[j])*dx
    if(cell.every(p=>diagonal(p)>=0)||cell.every(p=>diagonal(p)<=0))return face(cell)
    for(const triangle of split(cell,diagonal))face(triangle)
  }))
}

export function southTerrain(b,y,style){
  const {rows,columns,heights}=south
  for(let i=1;i<rows.length;i++)for(let j=1;j<columns.length;j++){
    if(!heights[i-1][j-1]&&!heights[i][j-1]&&!heights[i][j]&&!heights[i-1][j])continue
    if(inVictoria(rows[i-1],columns[j-1])&&inVictoria(rows[i],columns[j])){
      surface(b,[[rows[i-1],y,columns[j-1]],[rows[i-1],y,columns[j]],
        [rows[i],y,columns[j]],[rows[i],y,columns[j-1]]],style,victoria)
      continue
    }
    const p=(r,c)=>[rows[r],y+heights[r][c],columns[c]]
    const a=p(i-1,j-1),d=p(i,j)
    b.tri(a,p(i-1,j),d,style)
    b.tri(a,d,p(i,j-1),style)
  }
}

// Short pieces (street signs, tram shelters, kerbs and tree trunks).
export function drape(mesh,collins=false){
  const p=mesh.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    p.setY(i,p.getY(i)+(collins&&Math.abs(x)<16&&z>=deckStart?deckHeight(z):elevation(x,z)))
  }
  mesh.geometry.boundingBox=null
  mesh.geometry.boundingSphere=null
}
