// Route 58 follows William, Flinders Lane and Market before Queens Bridge.
// Distances are William Street x up to the first turn, then arc length.
import {qPoint,qYaw,qLevel} from './queensProfile.js'
import {roadElevation} from './grade.js'
import {phase} from '../world/street/fleet.js'

export const williamStops=[
  [-634.7,'7  FLAGSTAFF',43,303104],[-283.5,'5  BOURKE ST',78,303106],
  [-61.4,'4  COLLINS ST',109,303107]
]
const path=[[92,92,400]]
function vertex(x,z){
  const [d,a,b]=path.at(-1)
  path.push([d+Math.hypot(x-a,z-b),x,z])
}
for(let j=1;j<=16;j++){
  const t=j*Math.PI/32
  vertex(92+24*Math.sin(t),376+24*Math.cos(t))
}
vertex(116,320)
for(let j=1;j<=16;j++){
  const t=j*Math.PI/32
  vertex(140-24*Math.cos(t),320-24*Math.sin(t))
}
vertex(196,296)
vertex(214,296)
vertex(225,296)
vertex(232,295)
const crossing=path.at(-1)[0]
vertex(242,291)
vertex(252,284)
vertex(257,282.5)
vertex(...qPoint(-58))
export const bridgeStart=path.at(-1)[0]+58
export const williamDwell=[...williamStops.map(([d,,mid])=>[d,mid,2]),
  [bridgeStart-36,193,3],[bridgeStart+137,223,3]]
const turn=bridgeStart+164
const south=qPoint(164),heading=Math.atan2(498.15-south[0],373.65-south[1])
function line(d){
  if(d<=92)return [d,400]
  if(d>turn)return [south[0]+(d-turn)*Math.sin(heading),south[1]+(d-turn)*Math.cos(heading)]
  if(d>=bridgeStart-58)return qPoint(d-bridgeStart)
  let i=0,j=path.length-1
  while(j-i>1){
    const k=(i+j)>>1
    if(path[k][0]>d)j=k
    else i=k
  }
  const [l,x,z]=path[i],[r,a,b]=path[j],t=(d-l)/(r-l)
  return [x+(a-x)*t,z+(b-z)*t]
}
export function williamPoint(d,u=0){
  if(d<90)return [d,400-u,Math.PI/2]
  const [x,z]=line(d),[a,b]=line(d-3),[c,k]=line(d+3)
  const yaw=d>bridgeStart-55&&d<turn-3?qYaw:Math.atan2(c-a,k-b)
  return [x+u*Math.cos(yaw),z-u*Math.sin(yaw),yaw]
}
export function williamSchedule(interpolate){
  const keys=[[0,-804,0],[240,bridgeStart+195,0],[480,-804,0]]
  for(const side of [1,-1]){
    const at=t=>side>0?t:480-t
    for(const [slot,x,z,d=x] of [[30,-696,400],[60,-464,400],[90,-232,400],[120,0,400],[180,232,295,crossing]])
      keys.push([at(slot)+6-phase(x,z,false),d,side*10])
    for(const [t,d,v] of [[132,92,6],[151,186,5],[162,224,5]])
      keys.push([at(t),d,side*v])
    for(const [d,mid,wait] of williamDwell)
      keys.push([at(mid)-wait,d,0],[at(mid)+wait,d,0])
  }
  const run=interpolate(keys.sort((a,b)=>a[0]-b[0]))
  return t=>run((t%480+480)%480)
}
export function williamCar(d,side){
  const merge=Math.min(1,(d+804)/50,(bridgeStart+195-d)/33)
  const [x,z,yaw]=williamPoint(d,side*1.9*merge)
  const level=u=>{
    if(u>bridgeStart-58)return qLevel(u-bridgeStart)
    const [a,b]=williamPoint(u,side*1.9)
    return roadElevation(a,b)
  }
  const a=level(d-13),b=level(d+13)
  return [x,z,(a+b)/2,yaw,(b-a)/26]
}
