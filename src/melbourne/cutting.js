// Sections [distance east, north lip, south lip, rail bed]. Keep the
// rectangular park surface outside the same opening as the graded hill.
import {split} from './grade.js'

// The five station islands share a flat stopping zone. Beyond the west
// end the ballast rises to meet the existing viaduct at street level.
export const stationLevel=-7.45
export const platformLevel=stationLevel+1.21
export const platformCentres=[286.5,299.7,312.9,326.1,339.3]
export const trackCentres=[281.36,293.1,306.3,319.5,332.7,345.9]
export const stationGrade=d=>stationLevel*Math.max(0,Math.min(1,(d-28)/122))

// The subway is the lowest floor. The ballast above it is a separate
// sloping deck so both levels can carry the player at the same coordinates.
export const passage=-6.4
export const ramps=platformCentres.slice(1)
// River approach. Both the walk mesh and the motor use these profiles.
// Each pair is [metres east, height]. Insert flat rests between runs.
export const riverLanding=stationGrade(112)+platformLevel-stationLevel
function profile(start,end,a,b,n){
  const points=[[start,a]],rest=1.6,run=(end-start-rest*(n-1))/n
  for(let j=1;j<=n;j++){
    const d=start+j*run+(j-1)*rest,h=a+(b-a)*j/n
    points.push([d,h])
    if(j<n)points.push([d+rest,h])
  }
  return points
}
export const riverRamps=[
  [343,346,profile(69,110,passage,riverLanding,4)],
  [346,349,profile(45,110,0,riverLanding,7)]
]
export function riverAccess(x,z){
  if(x<342||x>349||z> -41||z< -114)return
  const d=-z
  if(d>=110&&x>=343)return riverLanding
  if(x>=346&&d<=45)return 0
  if(x<346&&d>=63&&d<=69)return passage
  for(const [left,right,points] of riverRamps){
    if(x<left||x>right||d<points[0][0])continue
    for(let i=1;i<points.length;i++){
      const [a,h]=points[i-1],[b,k]=points[i]
      if(d<=b)return h+(k-h)*(d-a)/(b-a)
    }
  }
}

// Campbell Arcade lies under Flinders Street. The second flight leads
// below the station ballast, with five independent island stairwells.
export const arcade=-5.28,degraves=platformLevel+arcade
export const entryX=219.1,entryHalf=1.48,entryZ=-167.4
export const islandHalf=1.15
export function campbellFloor(x,z){
  if(x<entryX-entryHalf||x>342||z< -169||z> -151)return
  if(z>=-156){
    if(x<=260)return arcade
    return arcade+(degraves-arcade)*Math.min(1,(x-260)/16)
  }
  if(x<entryX+entryHalf&&z>=entryZ)return arcade*(z-entryZ)/(-156-entryZ)
  if(platformCentres.some(u=>Math.abs(u-x)<=islandHalf))
    return degraves+(platformLevel-degraves)*(-156-z)/13
}

export function subwayFloor(x,z){
  if(z>=-169&&z<=-151)return campbellFloor(x,z)
  if(x>=342)return riverAccess(x,z)
  if(x<253||x>342||z> -43||z< -100)return
  if(z>=-69&&z<=-63)return passage*Math.min(1,(x-253)/18)
  if(z> -63&&x>=337.3&&x<=341.3)return passage*Math.max(0,(-z-46)/17)
  if(z< -69&&ramps.some(u=>Math.abs(u-x)<=1.6))
    return passage+(-z-69)/31*(stationGrade(100)+platformLevel-stationLevel-passage)
}

export const sections=[
  [545,270,353,stationLevel],[650,270,354,-4.65],[700,272,356,-3.35],
  [750,277,366,-3.35],[800,288,381,-3.35],[835,299,396,-3.35],
  [865,313,413,-3.35],[900,330,437,-1.55],[932,350,464,0]
]
export function limits(d){
  if(d<545||d>932)return
  let i=1
  while(d>sections[i][0])i++
  const a=sections[i-1],b=sections[i],t=(d-a[0])/(b[0]-a[0])
  return [1,2,3].map(k=>a[k]+t*(b[k]-a[k]))
}

export function railFloor(x,z){
  if(x<270||x>464||z> -28||z< -932)return
  if(z> -266)return x>=280&&x<=349?stationGrade(-z):undefined
  if(z> -545)return x<=353?stationLevel:undefined
  const [a,b,y]=limits(-z)
  if(x>=a&&x<=b)return y
}

// Input polygons are convex. Split into horizontal bands first, then
// keep only the pieces on either side of each retaining wall.
export function outsideRail(poly,emit){
  if(!poly.every(p=>p[0]<=entryX-entryHalf)&&!poly.every(p=>p[0]>=entryX+entryHalf)&&
    !poly.every(p=>p[2]<=entryZ)&&!poly.every(p=>p[2]>=-156)){
    for(const f of [p=>p[2]-entryZ,p=>-156-p[2],p=>p[0]-entryX+entryHalf,p=>entryX+entryHalf-p[0]]){
      const [out,inside]=split(poly,f)
      if(out.length>=3)outsideClock(out,emit)
      if(inside.length<3)return
      poly=inside
    }
    return
  }
  outsideClock(poly,emit)
}

function outsideClock(poly,emit){
  // The clock tower stair descends through the land north of the rail cut.
  if(!poly.every(p=>p[0]<=253)&&!poly.every(p=>p[0]>=280)&&
    !poly.every(p=>p[2]<=-69)&&!poly.every(p=>p[2]>=-63)){
    for(const f of [p=>p[2]+69,p=>-63-p[2],p=>p[0]-253,p=>280-p[0]]){
      const [out,inside]=split(poly,f)
      if(out.length>=3)clipRail(out,emit)
      if(inside.length<3)return
      poly=inside
    }
    return
  }
  clipRail(poly,emit)
}

function clipRail(poly,emit){
  if(poly.every(p=>p[0]<=280)||poly.every(p=>p[0]>=349)||
    poly.every(p=>p[2]<=-266)||poly.every(p=>p[2]>=-28))return outsideEast(poly,emit)
  for(const f of [p=>p[2]+266,p=>-28-p[2],p=>p[0]-280,p=>349-p[0]]){
    const [out,inside]=split(poly,f)
    if(out.length>=3)outsideEast(out,emit)
    if(inside.length<3)return
    poly=inside
  }
}

function outsideEast(poly,emit){
  if(poly.every(p=>p[0]<=270)||poly.every(p=>p[0]>=464)||
    poly.every(p=>p[2]>=-545)||poly.every(p=>p[2]<=-932))return emit(poly)
  const [west,east]=split(poly,p=>-p[2]-545)
  if(west.length>=3)emit(west)
  let rest=east
  for(let i=1;i<sections.length&&rest.length>=3;i++){
    const [d,a,b]=sections[i-1],[e,c,f]=sections[i]
    const [band,next]=split(rest,p=>-p[2]-e)
    rest=next
    if(band.length<3)continue
    const [north]=split(band,p=>p[0]-a-(-p[2]-d)*(c-a)/(e-d))
    const [,south]=split(band,p=>p[0]-b-(-p[2]-d)*(f-b)/(e-d))
    if(north.length>=3)emit(north)
    if(south.length>=3)emit(south)
  }
  if(rest.length>=3)emit(rest)
}
