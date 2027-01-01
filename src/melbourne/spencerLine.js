// Spencer Street north of Batman Park. Use x as chainage up to the
// Bourke turnout and continue along the arc, then east on Bourke.
// DTP 18194/18187 are the two stopping points within complex 302497.
import {phase} from '../world/street/fleet.js'
import {bourkeEnds,interpolate} from './tramStops.js'

// DTP directional stop pairs 18186/18196 and 18197/18185. A common
// midpoint keeps both directions alongside the same in-game platform.
export const spencerStops=[[320.2,'124  BATMAN PARK'],[523.5,'124A  CASINO MCEC']]
export const crossingStops=[-87.09,-40.19]
export const crossingEnds=[-106.5,-19.2]
export const tangent=-208
const radius=24,west=840
export const arc=radius*Math.PI/2

export function spencerPoint(d,u){
  if(d>=tangent){
    // Blend the grid's 3.8 m track centres to the bridge's 3.32 m.
    const f=Math.min(1,Math.max(0,(d-265)/27))
    return [d,864-u+f*(u*.24/1.9-2)]
  }
  const s=tangent-d,t=Math.min(s/radius,Math.PI/2)
  const r=radius-u
  return [tangent-r*Math.sin(t),west+r*Math.cos(t)-Math.max(0,s-arc)]
}

// Use the signal window of the north-south fleet at both crossings.
// The two short workings share Bourke with the 86 between its layovers.
function north(side){
  const index=side<0?0:1,end=tangent-arc-west+bourkeEnds[index]
  const station=crossingStops[index],batman=spencerStops[0][0]
  const green=(slot,x)=>slot+6-phase(x,864,false)
  const keys=[
    [270,batman,0],[279,batman,0],[green(300,232),232,-7],
    [green(360,0),0,-6.8],[374,station,0],[382,station,0],
    [406,tangent,-6],[413,tangent-arc,-6],
    [424,end,0],[438,end,0],
    [450,tangent-arc,6],[457,tangent,6],
    [487,station,0],[500,station,0],[green(510,0),0,6.8],
    [green(570,232),232,7],[600,batman,0]
  ]
  const travel=interpolate(keys),point=l=>spencerPoint(l,side*1.9)
  const dwells=keys.filter(([,d],i)=>i>0&&keys[i+1]?.[1]===d)
  return t=>{
    const d=travel(t)
    let open=0
    for(const [a] of dwells)if(t>a&&t<a+6)open=Math.min(1,2*(t-a),2*(a+6-t))
    // Derive the heading from two bogies so a rigid tram doesn't flick
    // through ninety degrees at the tangent. The motor uses the same pose.
    const [ax,az]=point(d-9),[bx,bz]=point(d+9)
    return [(ax+bx)/2,(az+bz)/2,0,Math.atan2(bx-ax,bz-az),0,open]
  }
}

const east=north(-1),westbound=north(1)
export const spencerNorth=(t,side)=>(side<0?east:westbound)(t)
