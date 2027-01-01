import {exhibitionQuay} from './exhibitionQuay.js'
import {riverLandings} from './riverLandings.js'
import {onCrownQuay} from './crownQuay.js'
import {spencerWalk} from './spencerWalk.js'
import {crowneWalk} from './crowneWalk.js'
import {spencer,spencerBridge} from './spencer.js'
import {kings} from './kingsProfile.js'
import {kingsBridge} from './kings.js'
import {alleyJetty} from './alleyJetty.js'
import {queensBridge} from './queens.js'
import {afloat} from './afloat.js'
import {flindersWalk} from './arbory.js'
import {outsideRail} from './cutting.js'
import {northbank} from './northbank.js'
import {outsideStairs} from './stationCuts.js'
import {evanWalker,walker} from './walker.js'
import {sandridge,redStair} from './sandridge.js'
import {pave,southEdge,southTerrain,deckRise} from './grade.js'
import {gardens} from './gardens.js'
import {promenade} from './promenade.js'
import {BufferGeometry,Float32BufferAttribute,ShapeUtils,Vector2} from 'three'
import {Batch,STREET,WATER,crossing,steel,ashlar,granite,planks,lamp,asphalt} from '../island/water/kit.js'
import {river} from '../island/water/river.js'
import {mirror} from '../island/water/mirror.js'
import {aerial} from '../render/aerial.js'
import data from './river.json' with {type:'json'}

const {banks,roads}=data
const step=5,half=(banks.length-1)*step/2
export function bank(z,side){
  const row=Math.min(banks.length-1,Math.max(0,(z+half)/step))
  const i=Math.min(banks.length-2,Math.floor(row))
  return banks[i][side]+(banks[i+1][side]-banks[i][side])*(row-i)
}

export const wet=(x,z)=>Math.abs(z)<=half&&x>bank(z,0)&&x<bank(z,1)

// Endpoints overlap the quay so bridge decks and the bank share a floor.
export const bridges=[
  ['Princes Bridge',377,-298,522,-298,29],
  walker,
  ['Sandridge Bridge',334,94,426,278,9],
  ['Queens Bridge',319,302,410,333,30],
  kings,
  spencer
]

function bridge(ctx,b,[name,x,z,endX,endZ,width]){
  const dx=endX-x,dz=endZ-z,len=Math.hypot(dx,dz)
  const {frame,world,yaw}=crossing([x,z],[dx,dz])
  const princes=name==='Princes Bridge'
  const lift=princes?deckRise:0,deck=STREET+lift
  const walk=width<12
  b.push(frame)
  b.box(0,deck-.54,len/2,width,1.08,len,walk?planks:asphalt)
  ctx.solid(...world(0,deck-.54,len/2),width,1.08,len,{yaw,tag:'bridge'})
  // Decks overlap dry land. End the barriers at the water so both quays
  // stay walkable, measuring the two edges separately on skew bridges.
  function barrier(edge){
    let start=0,end=len
    function dry(d){
      const [x,,z]=world(edge,0,d)
      return !wet(x,z)
    }
    if(!princes){
      while(start+1<len/2&&dry(start+1))start++
      while(end-1>len/2&&dry(end-1))end--
    }
    return [start,end]
  }
  for(const sign of [-1,1]){
    const edge=sign*(width/2-.2)
    b.box(edge,deck-.58,len/2,.6,1.2,len,ashlar)
    const [start,end]=barrier(edge),mid=(start+end)/2
    b.box(edge,deck+1.13,mid,.16,.16,end-start,steel)
    ctx.solid(...world(edge,deck+.58,mid),.25,1.16,end-start,{yaw,tag:'rail'})
    if(!walk){
      b.box(sign*(width/2-1.8),deck+.05,len/2,3,.1,len,granite)
      for(let d=4;d<len;d+=9)b.box(sign*1.4,deck+.024,d,.14,.04,4,0xffe2a1)
    }
    for(let d=start;d<end;d+=2.5){
      const lit=(d-start)%20===0
      const h=lit?5:1.1
      b.box(edge,deck+h/2,d,.15,h,.15,steel)
      if(lit)b.sphere(edge,deck+h,d,.32,.49,.32,lamp,7,5)
    }
    // The iron arches of Princes Bridge, in three spans.
    if(princes)for(let i=0;i<3;i++){
      const arc=[]
      for(let j=0;j<=18;j++){
        const t=j/18
        const y=deck-3.7+10.8*t*(1-t),s=len*(i+t)/3
        arc.push([edge,y,s])
        if(j<18){
          const u=(j+1)/18,v=deck-3.7+10.8*u*(1-u)
          b.rod([edge,y,s],[edge,deck-.32,s+len/54],.1,steel,5)
          b.rod([edge,deck-.32,s],[edge,v,s+len/54],.1,steel,5)
        }
        b.box(edge,(y+deck)/2,s,.22,deck-y,.25,steel)
      }
      b.line(arc,.35,steel,6)
    }
  }
  if(princes){
    for(const side of [-1,1]){
      for(const r of [1.2,2.6])b.box(side*r,deck+.08,len/2,.13,.075,len,steel)
      for(const t of [0,1/3,2/3,1]){
        const edge=side*(width/2-.2),d=t*len
        b.box(edge,deck+.61,d,1.23,1.45,1.6,granite)
        b.box(edge,deck+1.41,d,1.46,.21,1.89,ashlar)
        b.rod([edge,deck+1.51,d],[edge,deck+6.4,d],.14,steel,8,.08)
        for(const u of [-.68,0,.68]){
          b.rod([edge,deck+5.5,d],[edge,deck+6.32,d+u],.055,steel,5)
          b.sphere(edge,deck+6.55+(u===0?.4:0),d+u,.28,.34,.28,lamp,7,5)
        }
      }
    }
  }
  const rail=name==='Sandridge Bridge'
  if(rail)sandridge(ctx,b,world,yaw,len,barrier(4.18))
  for(const t of rail?[.2,.4,.6,.8]:[1/3,2/3]){
    b.box(0,WATER-1+lift/2,len*t,width+1.2,6+lift,3.6,granite)
    ctx.solid(...world(0,WATER-1+lift/2,len*t),width+1.2,6+lift,3.6,{yaw,tag:'pier'})
  }
  b.pop()
}

// Sloped northern approach between Swanston Street and the bridge.
// Keep this independent of the flat station and square either side.
function ramp(ctx,b){
  const length=67,slope=deckRise/length
  const {frame,yaw,world}=crossing([310,-298],[1,0])
  b.push(frame)
  const strip=(u,w,y,style)=>{
    const a=u-w/2,c=u+w/2,h=STREET+y
    b.quad([a,h,0],[a,h+deckRise,length],[c,h+deckRise,length],[c,h,0],style)
  }
  strip(0,29,.02,asphalt)
  ctx.solid(...world(0,STREET+deckRise/2-.35,length/2),29,.7,length,{yaw,slope,tag:'bridge'})
  for(const sign of [-1,1]){
    strip(sign*12.8,3,.08,granite)
    for(const r of [1.2,2.6]){
      const rail=sign*r
      b.rod([rail-2,STREET+.12,0],[rail,STREET+deckRise+.12,length],.065,steel,5)
    }
    const u=sign*14.4
    b.tri([u,STREET,0],[u,STREET+deckRise,length],[u,STREET,length],granite)
    b.rod([u,STREET+1,0],[u,STREET+deckRise+1,length],.09,steel,6)
    for(let d=0;d<length;d+=2.5)b.box(u,STREET+d*slope+.5,d,.11,1,.11,steel)
    ctx.solid(...world(u,STREET+deckRise/2+.5,length/2),.2,1,length,{yaw,slope,tag:'rail'})
  }
  b.pop()
}

// The street grid and council road polygons stop short of some decks.
function approach(b,x,z,a,c,width){
  const len=Math.hypot(a-x,c-z)
  b.push(crossing([x,z],[a-x,c-z]).frame)
  b.box(0,STREET+.044,len/2,width,.012,len,asphalt)
  for(const sign of [-1,1]){
    b.box(sign*(width/2-1.5),STREET+.067,len/2,3,.06,len,granite)
    for(let d=3;d<len-2;d+=9)b.box(sign*1.4,STREET+.065,d,.14,.02,4,0xffe2a1)
  }
  b.pop()
}

function terrain(ctx,b){
  const land={kind:'stone',color:0x665967}
  for(let i=0;i<banks.length-1;i++){
    const z=i*step-half
    for(const side of [0,1]){
      const a=banks[i][side],c=banks[i+1][side],s=side?1:-1
      const outer=side?3100:-3100
      const base=[[a,STREET,z],[c,STREET,z+step],[outer,STREET,z+step],[outer,STREET,z]]
      if(side||z>=-28||z< -935||z>=-545&&z< -270)b.quad(...base,land)
      else outsideRail(base,part=>{
        for(let j=2;j<part.length;j++)b.tri(part[0],part[j-1],part[j],land)
      })
      b.quad([a,WATER-3,z],[c,WATER-3,z+step],[c,STREET,z+step],[a,STREET,z],granite)
      if(Math.abs(z)>1020)continue
      const width=side?10:5
      // Keep the quay paving on the river side of the subway ramp wall.
      const inland=x=>!side&&z>=-90&&z< -40?Math.max(349,x-width):x+s*width
      if(side&&onCrownQuay(z))continue
      b.quad([a,STREET+.04,z],[c,STREET+.04,z+step],[inland(c),STREET+.04,z+step],
        [inland(a),STREET+.04,z],side?planks:ashlar)
      if(i%5===0&&Math.abs(z)<940&&(side||z<889)&&!bridges.some(r=>Math.abs(z-r[side?4:2])<r[5]/2+4)){
        b.rod([a+s,STREET,z],[a+s,STREET+4,z],.1,steel,6)
        b.sphere(a+s,STREET+4,z,.32,.5,.32,lamp,6,4)
        if(side){
          // Keep trunks on the inland edge, clear of the promenade walk.
          b.rod([a+9,STREET,z],[a+9,STREET+5,z],.22,0x614735,7)
          for(let j=0;j<3;j++){
            const u=a+9+1.22*Math.cos(i+2*j),v=z+1.22*Math.sin(i+2*j)
            const h=STREET+5.4+.6*j
            b.rod([a+9,STREET+3.2,z],[u,h,v],.13,0x614735,5)
            b.sphere(u,h,v,2,2.18,2.14,[0x426444,0x627f48,0x779246][j],7,5)
          }
          b.box(a+2,STREET+.44,z+3,.78,.14,3,planks)
          for(const k of [2,4])b.box(a+2,STREET+.2,z+k,.62,.42,.25,steel)
        }
      }
    }
  }
  for(const s of [-1,1])b.box(0,STREET-.5,s*(3100+half)/2,6200,1,3100-half,land)
  // Only the eastern hill continues past Flinders. A single rectangle
  // extending to x=350 would cover the inside bend of the Yarra.
  for(const [x,lo,hi] of [[southEdge,-3100,-520],[232,-520,985]]){
    const y=STREET-.001
    outsideStairs(b,[[-3100,y,lo],[-3100,y,hi],[x,y,hi],[x,y,lo]],land)
  }
  function surface(ring,height,material){
    const outline=[]
    for(let i=0;i<ring.length;i+=2)outline.push(new Vector2(ring[i],ring[i+1]))
    const points=outline.map(p=>[p.x,STREET+height,p.y])
    for(const [i,j,k] of ShapeUtils.triangulateShape(outline,[]))pave(b,[points[k],points[j],points[i]],material)
  }
  for(const ring of roads)surface(ring,.03,asphalt)
  for(const ring of data.square)surface(ring,.055,ashlar)
  southTerrain(b,STREET-.001,land)
  ramp(ctx,b)
  approach(b,310,864,341,864,30)
  approach(b,433,332,506,349,22)
  approach(b,596,864,607,864,28)
  for(const r of bridges)if(r!==spencer&&r!==walker&&r!==kings&&r[0]!=='Queens Bridge')bridge(ctx,b,r)
  evanWalker(ctx)
  queensBridge(ctx)
  kingsBridge(ctx)
  spencerBridge(ctx)
  spencerWalk(ctx)
}

export function waterfront(ctx,blocks){
  ctx.crossing=true
  ctx.waterAt=wet
  const b=new Batch()
  terrain(ctx,b)
  redStair(ctx)
  promenade(ctx,bank,bridges)
  gardens(ctx,bank)
  northbank(ctx,bank)
  crowneWalk(ctx,bank)
  exhibitionQuay(ctx,bank)
  riverLandings(ctx)
  alleyJetty(ctx,bank)
  flindersWalk(ctx,bank)
  afloat(ctx,bank)
  b.build(ctx,{name:'Yarra and Southbank'})
  const boxes=[]
  for(const [x,z,w,d,h,yaw] of blocks){
    if(w*d<18||wet(x,z)||h<12||(h<65&&Math.abs(x-bank(z,0))>260))continue
    boxes.push(x,z,w,d,yaw*100,h)
  }
  const glass=mirror(ctx,{boxes,sites:[],towers:[]})
  // A rectangular sea shows through the sunken tracks at Jolimont.
  // Keep the island shader but follow the same bank edges as swimming.
  const water=river(ctx,aerial,[180,-half,2050,half],{margin:0,cell:5,glass})
  const vertices=[],indices=[]
  for(const [i,row] of banks.entries()){
    for(const x of row)vertices.push(x-water.position.x,0,i*step-half-water.position.z)
    const k=i*2
    if(i)indices.push(k-2,k,k-1,k-1,k,k+1)
  }
  water.geometry.dispose()
  water.geometry=new BufferGeometry()
  water.geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  water.geometry.setIndex(indices)
}
