import {podiumContact,rialtoPlaza} from './rialtoPlaza.js'
import {marketPark} from './marketPark.js'
import {edges} from './bounds.js'
import {railHotelStrip} from './railHotel.js'
import {normanby} from './normanby.js'
import {junctionRise} from './normanbyProfile.js'
import {metropolStrip} from './metropol.js'
import {littleSite,littleBourke} from './littleBourke.js'
import {strip333} from './collins333.js'
import {forumDatum,forumStrip} from './forum.js'
import {queenStrip,queenDatum} from './queenCollins.js'
import {datum530,strip530} from './collins530.js'
import {strip555,shell555} from './collins555.js'
import {sightseeing} from './cruise.js'
import {exhibition} from './exhibition.js'
import {overTrack,trackBuilding} from './collinsDeck.js'
import {fleetStrip,fleetDatum} from './olderfleet.js'
import {collins80,strip80,datum80,soffit80} from './collins80.js'
import {collinsPlace,placeStrip,placeDatum} from './collinsPlace.js'
import {collins101,datum101,strip101} from './collins101.js'
import {collins120,datum120,strip120} from './collins120.js'
import {melbourneSquare,squareDatum,squareStrip,squareDeck} from './bale.js'
import {abode,abodeStrip,abodeDatum} from './abode.js'
import {sapphire,sapphireStrip,sapphireDatum,skyBase} from './sapphire.js'
import {southMall,mallShell} from './southMall.js'
import {centreStrip} from './centrepiece.js'
import {upperWest,upperStrip,upperDatum} from './upperWest.js'
import {aspire,aspireDatum,aspireStrip} from './aspire.js'
import {freshwater,freshwaterStrip} from './freshwater.js'
import {prima,primaStrip} from './prima.js'
import {rotundaStrip} from './victoriaArt.js'
import {aurora,auroraStrip,auroraDatum} from './aurora.js'
import {bourkePlace,bourkeStrip,bourkeDatum} from './bourkePlace.js'
import {collins568,strip568} from './collins568.js'
import {grand,grandStrip,grandDatum} from './grand.js'
import {meriton,meritonDatum,meritonStrip} from './meriton.js'
import {collinsHouse,houseStrip} from './collinsHouse.js'
import {westSide,westSideStrip,westDatum} from './westSide.js'
import {premier,premierStrip} from './premier.js'
import {rialto,rialtoStrip} from './rialto.js'
import {cityMarkings} from './cityRoad.js'
import {southWay} from './southWay.js'
import {railFloor,subwayFloor} from './cutting.js'
import {barakBridge} from './barak.js'
import {parliamentStation,liftTower} from './parliamentStation.js'
import {platformRise} from './tramStops.js'
import {stationGround} from './stationCuts.js'
import {facesStreet,storefront,windowBays,roofTrim} from './frontage.js'
import {laneSpans,laneWindows} from './laneFronts.js'
import {elevation} from './grade.js'
import {shops} from './shops.js'
import {section8,yardStrip} from './section8.js'
import {viaduct} from './viaduct.js'
import {ordinary,landmarks,towers} from './landmarks.js'
import {Batch} from '../world/batch.js'
import {choose} from '../game/routes/chosen.js'
import * as course from './course.js'
import {life} from './life.js'
import {waterfront,wet} from './yarra.js'
import {streets} from './streets.js'
import {trams} from './trams.js'
import {precinct,precinctLandmarks} from './precinct.js'
import blocks from './blocks.json' with {type:'json'}
import surrounds from './surrounds.json' with {type:'json'}

const street=-19.2
const walls=[0x626483,0x487487,0xa57064,0xd6aa86,0x875e6b,0x7a89a7]
const glazing={kind:'glass',color:0x334366}
const lamp={kind:'glass',color:0xffc47e}

// The survey splits one footprint into many abutting rectangular strips.
// Skip windows buried in a neighbouring strip only when the entire face
// fits inside that neighbour. Convexity makes the two ends sufficient.
function neighbours(rows){
  const grid=new Map(),cell=x=>Math.floor(x/24)
  for(const [x,z,w,d,h,yaw] of rows){
    if(h<6||wet(x,z))continue
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const a=(Math.abs(c)*w+Math.abs(s)*d)/2,r=(Math.abs(s)*w+Math.abs(c)*d)/2
    const box={x,z,w:w/2,d:d/2,h,c,s}
    for(let i=cell(x-a);i<=cell(x+a);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
      const key=i*1000+j
      if(!grid.has(key))grid.set(key,[])
      grid.get(key).push(box)
    }
  }
  return (x,z,yaw,front,a)=>{
    const u=Math.sin(yaw),v=Math.cos(yaw)
    const mx=x+front*u,mz=z+front*v
    let base=0
    const near=grid.get(cell(mx)*1000+cell(mz))
    if(!near)return 0
    for(const box of near){
      if(box.h<=base)continue
      const dx=mx-box.x,dz=mz-box.z
      if(Math.abs(dx*box.c-dz*box.s)+a*Math.abs(v*box.c+u*box.s)>box.w)continue
      if(Math.abs(dx*box.s+dz*box.c)+a*Math.abs(v*box.s-u*box.c)>box.d)continue
      base=box.h
    }
    return base
  }
}

function building(ctx,b,detail,[x,z,w,d,h,yaw],visibility){
  if(podiumContact(ctx,x,z,w,d,h,yaw))return
  if(strip555(x,z,h))return shell555(ctx,x,z,w,d,h,yaw)
  if(overTrack(x,z,h,yaw))return trackBuilding(ctx,b,x,z,w,d,h,yaw)
  if(h===167&&strip80(x,z,h)){
    ctx.solid(x,street+datum80+(h+soffit80)/2,z,w,h-soffit80,d,{yaw})
    return
  }
  if(h===169.6&&sapphireStrip(x,z,h)){
    ctx.solid(x,street+sapphireDatum+(h+skyBase)/2,z,w,h-skyBase,d,{yaw})
    return
  }
  if(wet(x,z)||houseStrip(x,z,h)||rotundaStrip(x,z,h))return
  // Replace the solid Exhibition Street extension with a graded deck.
  if(h===9.5&&yaw===.3311&&x>300&&x<420)return
  // 815626, 810458 and 810459 have walkable spans above the park.
  if(h===13&&yaw===-.4088&&x>540&&x<730)return
  if(h===8&&yaw===.2665&&x>520&&x<525)return
  if(h===5.5&&(yaw===.2649||yaw===.2644)&&x>630&&x<670)return
  if(h===10.5&&yaw===-.7403&&x>630&&x<790)return
  // The City Road underpass and Princes Bridge parapet appear as full
  // extrusions. The road deck is at grade in the flat map.
  if(h===11.1&&x>590&&x<640&&z> -332&&z< -221)return
  if(h===9.5&&x>480&&x<520&&z> -316&&z< -309)return
  // Replace the flat survey strips of 806142 and the small ramp obstruction.
  if(h===13&&yaw===.3209&&x>640&&z>520&&z<740)return
  if(h===3&&yaw===-.6552&&x>739&&x<746&&z>638&&z<643)return
  if((h===10&&x>215&&x<290&&Math.abs(z-864)<40)||
     (h===8&&Math.abs(x+696)<18&&z>970)){
    b.box(x,street+h-1,z,w,2,d,{kind:'iron',color:0x584856},yaw)
    ctx.solid(x,street+h-1,z,w,2,d,{yaw,tag:'bridge'})
    return
  }
  facade(ctx,b,detail,[x,z,w,d,h,yaw],visibility)
}

function landmarkDatum(x,z,h){
  if(strip333(x,z,h))return 0
  if(forumStrip(x,z,h))return forumDatum
  if(queenStrip(x,z,h))return queenDatum
  if(strip530(x,z,h))return datum530
  if(centreStrip(x,z,h))return 0
  if(upperStrip(x,z,h))return upperDatum
  if(sapphireStrip(x,z,h))return sapphireDatum
  if(abodeStrip(x,z,h))return abodeDatum
  if(squareStrip(x,z,h))return squareDatum
  if(fleetStrip(x,z,h))return fleetDatum
  if(strip80(x,z,h))return datum80
  if(placeStrip(x,z,h))return placeDatum
  if(strip120(x,z,h))return datum120
  if(strip101(x,z,h))return datum101
  if(aspireStrip(x,z,h))return aspireDatum
  if(freshwaterStrip(x,z,h))return 0
  if(primaStrip(x,z,h))return 0
  if(westSideStrip(x,z,h))return westDatum(z)
  if(bourkeStrip(x,z,h))return bourkeDatum
  if(auroraStrip(x,z,h))return auroraDatum
  if(meritonStrip(x,z,h))return meritonDatum
  if(grandStrip(x,z,h))return grandDatum
}

function facade(ctx,b,detail,[x,z,w,d,h,yaw],{hidden,claimed}){
  const seed=Math.abs(Math.round(x*7+z*11))
  const style={kind:h>55?'glass':'stone',color:walls[seed%walls.length]}
  // Keep roofs level and extend the plinth to the downhill edge.
  const site=littleSite(x,z,h)
  const datum=site?elevation(site[0],site[1]):(metropolStrip(x,z,h,yaw)||railHotelStrip(x,z,h,yaw))?0:landmarkDatum(x,z,h)
  if(squareStrip(x,z,h))h=squareDeck(h)
  const rise=datum??elevation(x,z),base=street+rise
  const skirt=datum===undefined?Math.min(rise,Math.hypot(w,d)*.065):rise
  ctx.solid(x,base+(h-skirt)/2,z,w,h+skirt,d,{yaw})
  if(site){
    b.box(x,base+(h-skirt)/2,z,w,h+skirt,d,site[4],yaw)
    return
  }
  const shell=mallShell(x,z,h)
  if(shell){
    b.box(x,base+h/2,z,w,h,d,shell,yaw)
    return
  }
  if(datum!==undefined||strip568(x,z,h)||rialtoStrip(x,z,h)||premierStrip(x,z,h))return
  b.push(x,base,z,yaw)
  b.box(0,(h-skirt)/2,0,w,h+skirt,d,style)
  // Larger roof sections take plant and parapets. Keep the launch clear.
  if(w>9&&d>9&&h>14&&Math.hypot(x-course.start.x,z-course.start.z)>25){
    roofTrim(b,w,d,h,ctx.low)
    ctx.solid(x,base+h+.64,z,4,1.28,3,{tag:'duct',yaw,grip:false})
  }
  const detailed=h>9&&(Math.abs(x)<180||Math.min(w,d)>7)
  if(detailed||h>5&&x<=310){
    for(let i=0;i<4;i++){
      const a=(i%2?d:w)/2-.3,front=(i%2?w:d)/2+.03
      if(a<1.2)continue
      const angle=yaw+i*Math.PI/2
      const frontage=facesStreet(x,z,angle,front)
      const base=hidden(x,z,angle,front,a)
      if(base>=h)continue
      const spans=!frontage&&!base&&x<=280&&x>=-770&&z>=-1060&&z<=945&&h>5&&
        laneSpans(x,z,angle,front,a,hidden,claimed)
      if(spans)laneWindows(detail,spans,x,z,angle,front,h,seed,ctx.low)
      if(!detailed&&!frontage)continue
      b.push(0,0,0,i*Math.PI/2)
      const avenueFront=(Math.abs(x+696)<68||Math.abs(x+464)<58)&&Math.cos(yaw+i*Math.PI/2)**2<.15&&
        (x+(x< -580?696:464))*Math.sin(yaw+i*Math.PI/2)<0
      const close=(avenueFront||Math.abs(x)<120||x>400&&x<600)&&a>2.5
      const baysFront=frontage&&a>2.5&&h>=Math.max(10,base+6)
      if(close&&!baysFront){
        // Stone piers on the older blocks, slim mullions on curtain walls.
        const metal=h>55?{kind:'iron',color:0x242940}:{kind:'stone',color:0xc19883}
        const bays=Math.min(ctx.low?10:22,Math.ceil(a/1.9))
        for(let j=0;j<=bays;j++){
          const u=a*(2*j/bays-1),r=h>55?.09:.23
          b.quad([u-r,base,front+.06],[u+r,base,front+.06],[u+r,h,front+.06],[u-r,h,front+.06],metal)
        }
        if(!frontage&&!spans&&base===0&&h<65&&a>3){
          const awning={kind:'cloth',color:[0x19776a,0xa54c3a,0x38364e][seed%3]}
          b.box(0,1.85,front,2*a,3.7,.14,glazing)
          b.box(0,3.85,front+.68,2*a,.25,1.6,awning)
          b.box(0,3.62,front+1.4,2*a,.44,.14,awning)
          b.box(0,3.39,front+.2,1.7*a,.12,.12,lamp)
        }
      }
      const shop=frontage&&base===0&&a>1.7&&!hidden(x,z,angle,front+1.5,a*.7)
      if(shop||baysFront){
        detail.push(x,street+rise,z,angle)
        if(baysFront)windowBays(b,detail,a,front,h,base,seed,ctx.low)
        if(shop)storefront(detail,x,z,angle,front,a,seed,ctx.low)
        detail.pop()
      }
      if(!baysFront)for(let y=close||shop?5:3;y<h-3;y+=4){
        if(y+2<=base)continue
        b.quad([-a,y,front],[a,y,front],[a,y+2,front],[-a,y+2,front],
          (seed+y)%13===0?lamp:glazing)
      }
      b.pop()
    }
  }
  b.pop()
}

// Continue the skyline outside the playable streets without feeding
// distant objects to collision, hooks, the atlas or the street solver.
function horizon(ctx){
  const cells=new Map()
  for(const [x,z,w,d,h,yaw] of surrounds){
    if(wet(x,z)||ctx.low&&h<16)continue
    const key=Math.floor(x/750)*100+Math.floor(z/750)
    if(!cells.has(key))cells.set(key,new Batch())
    const b=cells.get(key)
    b.push(x,street,z,yaw)
    b.box(0,h/2,0,w,h,d,{kind:h>55?'glass':'stone',color:walls[Math.abs(Math.round(x+z))%walls.length]})
    if(h>70){
      b.box(0,h+1.5,0,w*.72,3,d*.69,0x514e64)
      for(let y=8;y<h;y+=12)b.box(0,y,0,w+.2,.75,d+.2,glazing)
    }
    b.pop()
  }
  for(const b of cells.values())b.build(ctx,{name:'Greater Melbourne skyline'})
}

export async function city(ctx,progress){
  ctx.dryBelowWater=(x,z)=>railFloor(x,z)!==undefined||subwayFloor(x,z)!==undefined
  ctx.elevation=(u,v)=>stationGround(u,v)+platformRise(u,v)+junctionRise(u,v)
  choose(course)
  const {x,y,z}=course.start
  ctx.summit={position:[x,y,z],yaw:Math.atan2(x,z-course.rings[0][2])}
  ctx.edges=edges
  const cityBlocks=blocks.filter(row=>ordinary(row)&&!yardStrip(row[0],row[1],row[4])&&!liftTower(row[0],row[1],row[4])&&!precinct.some(p=>p.contains(row[0],row[1],row[4])))
  waterfront(ctx,cityBlocks.concat(precinct.flatMap(p=>p.mirror),towers.map(t=>[t.x,t.z,t.w??43,t.d??25,t.top,t.yaw])))
  horizon(ctx)
  landmarks(ctx)
  rialto(ctx)
  rialtoPlaza(ctx)
  premier(ctx)
  westSide(ctx)
  collins568(ctx)
  collinsHouse(ctx)
  meriton(ctx)
  grand(ctx)
  bourkePlace(ctx)
  aurora(ctx)
  prima(ctx)
  aspire(ctx)
  collins101(ctx)
  collins120(ctx)
  collinsPlace(ctx)
  collins80(ctx)
  exhibition(ctx)
  melbourneSquare(ctx)
  abode(ctx)
  sapphire(ctx)
  upperWest(ctx)
  southMall(ctx)
  freshwater(ctx)
  southWay(ctx)
  cityMarkings(ctx)
  // Group by position, not height. The camera can then cull whole blocks.
  // Preserve survey order for collider IDs and release each finished batch.
  const visibility={hidden:neighbours(cityBlocks),claimed:new Map()}
  const last=new Map(),tiles=new Map()
  const tile=([x,z])=>Math.floor(x/232)*100+Math.floor(z/232)
  cityBlocks.forEach((row,i)=>last.set(tile(row),i))
  for(const [i,row] of cityBlocks.entries()){
    const id=tile(row)
    if(!tiles.has(id))tiles.set(id,[new Batch(),new Batch()])
    const [b,detail]=tiles.get(id)
    building(ctx,b,detail,row,visibility)
    if(last.get(id)===i){
      b.build(ctx,{name:'Melbourne CBD'},true)
      if(detail.indexCount){
        const mesh=detail.build(ctx,{name:'Grid storefronts'},true)
        mesh.geometry.computeBoundingBox()
        const box=mesh.geometry.boundingBox
        ctx.tick(()=>{
          if(ctx.camera)mesh.visible=box.distanceToPoint(ctx.camera.position)<(ctx.low?110:195)
        })
      }
      tiles.delete(id)
    }
    if(i%3000===0)await progress(i/cityBlocks.length)
  }
  streets(ctx,street)
  marketPark(ctx)
  normanby(ctx)
  barakBridge(ctx)
  precinctLandmarks(ctx)
  parliamentStation(ctx)
  shops(ctx)
  littleBourke(ctx)
  section8(ctx)
  trams(ctx,street)
  viaduct(ctx)
  sightseeing(ctx)
  life(ctx)
  await progress(1)
  await ctx.step('baked')
  ctx.finish()
}
