import {fragment} from './fragment.js'
import {burston} from './burston.js'
import fedFurniture from './fedFurniture.json' with {type:'json'}
import {redCentre} from './redCentre.js'
import birrarung from './birrarung.json' with {type:'json'}
import {federationBells} from './federationBells.js'
import {victoriaMemorial} from './victoriaMemorial.js'
import {victoriaArt} from './victoriaArt.js'
import {victoriaLake} from './victoriaLake.js'
import {treasuryArt} from './treasuryArt.js'
import {treasuryPond,inPond} from './treasuryPond.js'
import treasury from './treasuryGardens.json' with {type:'json'}
import {gardenFurniture} from './gardenFurniture.js'
import flagstaff from './flagstaff.json' with {type:'json'}
import {outsideRail,railFloor} from './cutting.js'
import {beneathWalk} from './barak.js'
import {parliamentGardens} from './parliamentGardens.js'
import {gordonReserve} from './gordon.js'
import {outsideStairs} from './stationCuts.js'
import {elevation,roadElevation} from './grade.js'
import {ShapeUtils,Vector2} from 'three'
import {Batch,rng} from '../world/batch.js'
import {STREET} from '../island/landmarks/kit.js'
import data from './gardens.json' with {type:'json'}

const grass={kind:'leaf',color:0x617841},paving={kind:'stone',color:0xb39885}
const wood={kind:'wood',color:0x68483b}
const greens=[0x345942,0x4c6938,0x60793a,0x768344].map(color=>({kind:'leaf',color}))

export function palm(b,x,z,h,r,low,detail=false){
  b.rod([x,STREET+elevation(x,z),z],[x,h,z],.33,wood,6,.24)
  const reserve=(x>-120&&x< -60&&z<-1007&&z>-1060)||
    (x> -440&&x< -345&&z< -1050&&z> -1120)
  if(reserve){
    b.rod([x,h-1.24,z],[x,h,z],.29,wood,8,.69)
    r*=1.42
  }
  const count=reserve||detail?(low?12:22):(low?6:11)
  for(let i=0;i<count;i++){
    b.push(x,h,z,i*Math.PI*2/count)
    const m=i%2?.4:1.15
    if((reserve||detail)&&!low){
      // Joined, arching fronds with a serrated outer edge.
      const ridge=t=>[0,4*m*t*(1-t)-1.4*t*t,t*r]
      for(let j=0;j<9;j++){
        const t=j/9,a=ridge(t),c=ridge((j+1)/9)
        for(const s of [-1,1]){
          const tip=[s*(.55-.33*t),c[1]-.31,c[2]+.26]
          b.quad(a,[s*(.33-.22*t),a[1]-.16,a[2]+.15],tip,c,greens[(i+j%2)%4])
        }
      }
      b.pop()
      continue
    }
    for(const s of [-1,1]){
      b.tri([0,0,0],[s*.55,m,r*.5],[0,m+.5,r*.5],greens[1])
      b.tri([0,m+.5,r*.5],[s*.55,m,r*.5],[0,m-1.3,r],greens[(i+1)%4])
    }
    b.pop()
  }
}

export function gardens(ctx,bank){
  gordonReserve(ctx)
  burston(ctx)
  fragment(ctx)
  parliamentGardens(ctx)
  treasuryPond(ctx)
  victoriaLake(ctx)
  victoriaArt(ctx)
  victoriaMemorial(ctx)
  federationBells(ctx)
  treasuryArt(ctx)
  const b=new Batch()
  for(let z=-1450;z< -325;z+=5){
    const x=Math.min(2200,bank(z,1)+9),u=Math.min(2200,bank(z+5,1)+9)
    if(x===2200&&u===2200)continue
    const y=STREET+.012
    outsideStairs(b,[[x,y,z],[u,y,z+5],[2200,y,z+5],[2200,y,z]],grass)
  }
  // Birrarung Marr on the opposite bank, between the rail line and river.
  for(let z=-1020;z< -530;z+=5){
    const edge=v=>Math.max(344,344+(-v-530)*.37)
    const y=STREET+.012
    outsideRail([[edge(z),y,z],[edge(z+5),y,z+5],[bank(z+5,0)-5,y,z+5],[bank(z,0)-5,y,z]],part=>{
      for(let i=2;i<part.length;i++)b.tri(part[0],part[i-1],part[i],grass)
    })
  }
  // Treasury Gardens and the reserves along Spring Street.
  const grassAt=points=>outsideStairs(b,points.map(([x,z])=>[x,STREET+.012,z]),grass)
  for(const [a,c] of [[46,220],[-444,-286],[-177,-60]])
    grassAt([[a,a===46?-1240:-1191],[a,-1007],[c,-1007],[c,a===46?-1240:-1191]])
  // Flagstaff Gardens, Carlton Gardens and the eastern triangle.
  outsideStairs(b,[[-970,415],[-970,615],[-711,615],[-711,415]].map(([x,z])=>[x,STREET+.012,z]),grass)
  grassAt([[-970,-1190],[-970,-967],[-778,-775],[-711,-775],[-711,-1190]])
  grassAt([[-711,-1190],[-711,-1007],[-450,-1007],[-450,-1041]])
  // Narrow strip between the surveyed Spring Street entrance polygons.
  const edging=[[112.3,-1014],[118.55,-1028.9],[119,-1028.7],[112.75,-1013.8]]
  outsideStairs(b,edging.map(([x,z])=>[x,STREET+.045,z]),{kind:'stone',color:0x736f69})
  redCentre(ctx)
  // Security posts stand on the climbing footway. The racks beside the
  // retaining wall remain at plaza level.
  gardenFurniture(ctx,fedFurniture,'Federation Square furniture',
    (x,z)=>roadElevation(x,z)+(x>=310&&z>=-312.5?.08:0))
  gardenFurniture(ctx,birrarung,'Birrarung Marr furniture')
  gardenFurniture(ctx,flagstaff,'Flagstaff Gardens furniture')
  gardenFurniture(ctx,treasury,'Treasury Gardens furniture')
  for(const poly of [...data.paths,...flagstaff.paths,...treasury.paths]){
    const [outer,...holes]=poly.map(r=>{
      const points=[]
      for(let i=0;i<r.length;i+=2)points.push(new Vector2(r[i],r[i+1]))
      return points
    })
    const faces=ShapeUtils.triangulateShape(outer,holes)
    const points=[...outer,...holes.flat()].map(p=>[p.x,STREET+.055,p.y])
    for(const [i,j,k] of faces)outsideStairs(b,[points[k],points[j],points[i]],paving)
  }
  b.build(ctx,{name:'Melbourne park footways'})
  const random=rng(3181)
  // Group the crowns by park cell so off-screen groves can be culled.
  const cells=new Map()
  for(const [x,z,r,isPalm] of data.trees){
    if(railFloor(x,z)!==undefined||beneathWalk(x,z,r))continue
    const key=Math.floor(x/180)*100+Math.floor(z/180)
    if(!cells.has(key))cells.set(key,new Batch())
    const batch=cells.get(key)
    const level=STREET+elevation(x,z)
    if(isPalm){
      palm(batch,x,z,level+6+random()*4,r+1,ctx.low)
      continue
    }
    if(inPond(x,z)){random();continue}
    const y=level+2.9+r
    batch.rod([x,level,z],[x,y,z],.22,wood,5,.13)
    batch.sphere(x,y,z,r,1.08*r,r,greens[Math.floor(random()*3)],ctx.low?5:7,4)
    if(!ctx.low&&r>3)batch.sphere(x-.34*r,y+.48*r,z+.3*r,.72*r,.72*r,.75*r,greens[3],5,4)
  }
  for(const batch of cells.values())batch.build(ctx,{name:'Yarra park trees'})
}
