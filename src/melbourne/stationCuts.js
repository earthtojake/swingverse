// World-space stairwells. One profile drives the treads, the movement
// floor and the holes in the road, footpath, lawn and terrain batches.
import {subwayFloor,railFloor,outsideRail} from './cutting.js'
import {elevation,pave,split} from './grade.js'

function stair(name,x,z,dx,dz,r,flights,n,tread,landing,apron){
  const pos=(d,u=0)=>[x+d*dx+u*dz,z+d*dz-u*dx]
  const top=elevation(x,z),steps=[]
  let length=0,floor=top
  function add(depth,edge){
    steps.push({start:length,depth,floor,edge})
    length+=depth
  }
  for(let j=0;j<flights;j++){
    if(j)add(landing,false)
    for(let k=0;k<n;k++){
      floor-=.165
      add(tread,k===0||k===n-1)
    }
  }
  add(apron,false)
  const [a,c]=pos(0,-r),[u,v]=pos(length,r)
  const bounds=[Math.min(a,u),Math.max(a,u),Math.min(c,v),Math.max(c,v)]
  return {name,x,z,dx,dz,pos,r,top,steps,length,floor,bounds,yaw:Math.atan2(dx,dz)}
}

export const flagstaffCut=stair('Flagstaff',-716,420,0,1,2.8,1,22,.34,0,4.52)
export const parliamentCuts=[
  stair('Lonsdale',-448,-1004.25,1,0,1.94,3,8,.35,1.15,2.2),
  stair('Nicholson',-443,-1027.7,0,1,2.36,3,8,.35,1.15,2.2),
  stair('Bourke',-217.4,-980.86,1,0,1.38,2,10,.35,1.22,2.4),
  stair('Collins',-73.4,-971.53,-1,0,2.13,2,10,.35,1.22,2.4),
  stair('Macarthur',-132.2,-1014,0,-1,2.71,3,8,.35,1.15,2.2)
]
const cuts=[flagstaffCut,...parliamentCuts]

export function stationGround(x,z){
  if(z< -960||x< -710&&z>=420&&z<=432){
    for(const cut of cuts){
      const [a,c,l,h]=cut.bounds
      if(x<=a||x>=c||z<=l||z>=h)continue
      const d=(x-cut.x)*cut.dx+(z-cut.z)*cut.dz
      for(const step of cut.steps)if(d<=step.start+step.depth)return step.floor
      return cut.floor
    }
  }
  return subwayFloor(x,z)??railFloor(x,z)??elevation(x,z)
}

export function outsideStairs(b,points,style){
  // Only split polygons that overlap a stairwell. Submit the outside
  // pieces to the remaining cuts before applying the terrain grade.
  function clip(poly,index){
    for(let i=index;i<cuts.length;i++){
      const [a,c,l,h]=cuts[i].bounds
      if(poly.every(p=>p[0]<=a)||poly.every(p=>p[0]>=c)||
        poly.every(p=>p[2]<=l)||poly.every(p=>p[2]>=h))continue
      for(const edge of [p=>p[0]-a,p=>c-p[0],p=>p[2]-l,p=>h-p[2]]){
        const [out,inside]=split(poly,edge)
        if(out.length>=3)clip(out,i+1)
        if(inside.length<3)return
        poly=inside
      }
      return
    }
    outsideRail(poly,part=>pave(b,part,style))
  }
  clip(points,0)
}
