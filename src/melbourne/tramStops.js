// [stop label, eastbound centre, westbound centre, length, optional westbound length].
// Platforms share a longitudinal centre where the two survey strips line
// up. Use separate centres for staggered stops and simulated approaches.
export const routes=new Map([
  [0,{number:11,east:'8  SPRING ST',stops:[
    ['7  101 COLLINS ST',-678,-687,42],
    ['6  TOWN HALL',-252,-251,51],
    ['5  ELIZABETH ST',-23,-20,46],
    ['3  WILLIAM ST',338,349,42],
    ['1  SOUTHERN CROSS',771,773,46]
  ]}],
  [232,{number:70,stops:[
    ['6  RUSSELL ST',-585,-585,41],
    ['5  FLINDERS ST STATION',-234,-234,55],
    ['4  ELIZABETH ST',-21,-19,48],
    ['3  MARKET ST',245,247,50],
    ['2  MELBOURNE AQUARIUM',581,588,49],
    ['1  SPENCER ST',814,814,46]
  ]}],
  [-232,{number:86,east:'9  SPRING ST',west:'1  SOUTHERN CROSS',stops:[
    ['7  RUSSELL ST',-619,-568,36],
    ['6  SWANSTON ST',-239,-239,33],
    ['5  BOURKE ST MALL',-107,-101,33],
    ['4  QUEEN ST',231,235,33],
    ['3  WILLIAM ST',437,439,33]
  ]}],
  // DTP stop complexes on La Trobe Street. The two western complexes
  // have separate entrance pairs, including the two-metre ramps.
  [-696,{number:30,east:'9  VICTORIA ST',stops:[
    ['8  EXHIBITION ST',-636.5,-636.5,39],
    ['6  CENTRAL  STATE LIBRARY',-346.5,-346.5,53],
    ['5  MELBOURNE CENTRAL',-17.9,-17.9,41],
    ['3  FLAGSTAFF STATION',344.1,346.1,53,49],
    ['1  SPENCER ST',745.05,745.05,47.3,46.3]
  ]}]
])

// DTP 17849 is staggered east of the existing Route 86 terminus.
export const bourkeEnds=[784.52,811]
export function* islands(x){
  const line=routes.get(x)
  if(line.east)yield [-939,-1,line.east,33]
  if(line.west){
    yield [bourkeEnds[1],1,line.west,39]
    // DTP 17849, eastbound platform between entrances EN3 and EN4.
    yield [bourkeEnds[0],-1,line.west,35.9,96]
  }
  for(const [name,east,west,length,westLength=length] of line.stops){
    yield [east,-1,name,length]
    yield [west,1,name,westLength]
  }
}

// Platforms sit 30 cm above the datum and ramp back to road paving.
export const boarding=[...routes.keys()].flatMap(x=>[...islands(x)].map(
  ([z,side,name,length])=>({x:x+side*4.9,z,side,name,length})))
export function platformRise(x,z){
  if(x< -703||x>239||Math.abs(x-Math.round(x/232)*232)>6.35)return 0
  for(const p of boarding){
    if(Math.abs(x-p.x)>1.45)continue
    const edge=Math.abs(z-p.z)-p.length/2
    if(edge<=2)return .3-.085*Math.max(0,edge)
  }
  return 0
}

// Cubic Hermite timetable with keys [time, distance, velocity].
export function interpolate(keys){
  return t=>{
    if(t<keys[0][0])return keys[0][1]
    for(let i=1;i<keys.length;i++){
      const [a,p,v]=keys[i-1],[b,q,w]=keys[i]
      if(t>=b)continue
      const u=(t-a)/(b-a)
      return p+(q-p)*u*u*(3-2*u)+(b-a)*u*(1-u)*(v*(1-u)-w*u)
    }
    return keys.at(-1)[1]
  }
}
