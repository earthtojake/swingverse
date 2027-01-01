import {junctionPoint,junctionRise,junctionStop} from './normanbyProfile.js'
import {signalPosts,signals,signalLights} from './signals.js'
import {williamStops} from './william.js'
import {platforms,centre,elizabethStops} from './trams.js'
import {hallLevel} from './hamerWalk.js'
import {rampTraffic} from './rampTraffic.js'
import {victoriaWalks} from './victoriaWalks.js'
import {treasuryWalks} from './treasuryWalks.js'
import {gardenWalks} from './flagstaffWalks.js'
import {spencerRise} from './spencer.js'
import {bourkeLevel,northLevel,upperLevel} from './stationLevels.js'
import {crossingEnds,spencerStops} from './spencerLine.js'
import {cityRoad,cityWalks,cityPoint} from './cityRoad.js'
import {kPoint,wayPoint} from './kingsProfile.js'
import {qx,qz,qPoint,qStops} from './queensProfile.js'
import {afloatRise,terraceWalks} from './afloat.js'
import {riverAccess,passage,platformCentres,platformLevel} from './cutting.js'
import {barakWalk} from './barak.js'
import {courtWalks} from './parkWalks.js'
import {parliamentCuts} from './stationCuts.js'
import {springBends,springLane} from './spring.js'
import {parkStops,parkTrack} from './batman.js'
import {boarding,platformRise} from './tramStops.js'
import {walk,walker} from './walker.js'
import {lanes} from './shops.js'
// The island's path solver handles phase changes, cornering and queues.
// Melbourne drives on the left. Keep the inner lanes clear for the trams.
import {geometry} from '../game/motion/geometry.js'
import {Sphere} from 'three'
import {path} from '../island/traffic/routes.js'
import {blocks,walkway,CROWD} from '../island/traffic/people.js'
import {sidewalk} from '../world/sidewalk.js'
import {fleet,convoys,drive,separate} from '../world/street/fleet.js'
import {optics} from '../world/street/light.js'
import {roadElevation as elevation} from './grade.js'
import {walkY} from '../world/street/map.js'
import {rng} from '../world/batch.js'
import {avenues,crossings} from './streets.js'
import {bank,bridges,wet} from './yarra.js'

// A closed run with a round turn at each end. Points on the way are the
// junction centres. Stop bars stand back from the crossing by 21 metres.
function circuit(nodes,lane){
  const points=[],stops=[]
  for(const direction of [1,-1]){
    const ordered=direction===1?nodes:nodes.slice().reverse()
    for(let i=0;i<ordered.length;i++){
      const [x,z]=ordered[i]
      const [a,b]=ordered[i+1]??ordered[i-1]
      const length=Math.hypot(a-x,b-z)
      const sign=i===ordered.length-1?-1:1
      const dx=sign*(a-x)/length,dz=sign*(b-z)/length
      const u=x+dz*lane
      // Widen the two lanes around Southern Cross and Batman Park.
      const v=z===864&&(x===396||x===552||x===742)?862-dx*8.6:
        z===864&&(x===-232||x===0)?864-dx*8.05:z-dx*lane
      // Widen before the Batman Park boarding islands, clear of the
      // Flinders junction. Retain the original traffic signal nodes.
      if(z===864&&ordered[i-1]?.[1]===864&&Math.min(x,ordered[i-1][0])===232)
        points.push(285,862-direction*8.6)
      if(i&&z===-992&&ordered[i-1][1]===-992){
        // Insert bend vertices between junctions without adding signals.
        const bends=direction===1?springBends:springBends.slice().reverse()
        for(const q of bends)if((q-ordered[i-1][0])*dx>0&&(x-q)*dx>21)
          points.push(q,springLane(q,-direction))
      }
      if(i&&i<ordered.length-1){
        stops.push([points.length/2,nodes.indexOf(ordered[i]),Math.abs(dz)>.7])
        points.push(u-dx*21,v-dz*21)
      }
      points.push(u,v)
      if(i===ordered.length-1)for(let j=1;j<10;j++){
        const t=Math.PI*j/10,c=Math.cos(t)*lane,s=Math.sin(t)*lane
        points.push(x+dz*c+dx*s,z-dx*c+dz*s)
      }
    }
  }
  return path({points,stops,band:4},nodes)
}

export function traffic(low){
  const random=rng(3000),cars=[],paths=[]
  function add(nodes,lane,busy=false){
    const p=circuit(nodes,lane)
    if(!p)throw Error('No viable traffic phase for Melbourne street')
    p.near=busy&&!low
    convoys(random,cars,p,false,0,p.stops.length-1,!busy,low)
    for(const {line} of p.groups)for(let i=1;i<line.length;i++)separate(line[i],line[i-1],null)
    paths.push(p)
  }
  for(const x of avenues){
    if(x===-232)continue // Bourke Street Mall is for people and trams.
    // Keep the signal at Spencer before the viaduct. Without it the
    // two long blocks can put the tail of a convoy across Route 96.
    const zs=[-967,...crossings.slice(1)]
    if(x!==-464)zs.push(1030)
    add(zs.map(z=>[x,z]),x===-464?6:7.84,x===0||x===232)
  }
  for(const z of crossings.slice(0,-1)){
    if(z===-296)continue // Swanston Street
    // Stay outside the Elizabeth platforms and turn before the crossover.
    if(z===400)add([-669,...avenues.slice(1,-1),70].map(x=>[x,z]),7.25)
    else if(z===-64)add([-669,...avenues.slice(1,-1),72].map(x=>[x,z]),7.25)
    else add([-669,...avenues.slice(1,-1),205].map(x=>[x,z]),5.8)
  }
  // Clarendon Street via Spencer Street Bridge.
  add([-669,...avenues.slice(1),396,552,742,945].map(x=>[x,864]),5.6)
  // City Road follows the bend inland past the Southbank towers.
  add([[619,-120],[632,-16],[652,86],[671,190],[726,300],
    [774,390],[820,480],...cityRoad],4)
  // The turnarounds clear the rail pair between tram passes.
  add([[400,-298],[455,-298],[618,-298],[778,-298],[921,-298],[1135,-298]],6.6)
  // Outside the two tram islands, with turns beyond the terminal cars.
  add([-65,-19,48,115,169].map(d=>qPoint(d)),8.5,true)
  add([-48,45,152,207,258,308].map(d=>wayPoint(d)),4.6,true)
  return {cars,positions:drive(paths),parked:[]}
}

export function walks(low,shapes){
  const map=blocks({blocks:[]})
  function file(x,z,a,b,spacing,room){
    const length=Math.hypot(x-a,z-b)
    const count=Math.max(3,Math.round(length/(low?spacing*1.7:spacing)))
    const g=walkway(x,z,(a-x)/length,(b-z)/length,length,count)
    for(const e of g.edges){
      if(room)e.room=room
      // A stationary pair needs space beside the moving stream.
      e.talkOffset=e.room-.45
    }
    const sphere=new Sphere()
    sphere.center.set(g.center[0],walkY+elevation(...g.center)+pedestrianRise(...g.center)+.907,g.center[1])
    sphere.radius=g.sphere.radius
    g.sphere=sphere
    map.file(g,Math.min(x,a)-3,Math.min(z,b)-3,Math.max(x,a)+3,Math.max(z,b)+3)
  }
  // Split walks around encroaching buildings and the bends in the water.
  // Only static shapes take part, before the game adds moving vehicles.
  const geo=geometry({shapes}),near=[]
  function clear(x,z,radius){
    if(z< -950&&parliamentCuts.some(({bounds:[a,c,l,h]})=>
      x>a-radius&&x<c+radius&&z>l-radius&&z<h+radius))return false
    const y=walkY+elevation(x,z)
    const solids=geo.query(x-3,z-3,x+3,z+3,near,y-1,y+2)
    let dry=!wet(x,z)
    for(const shape of solids){
      if(shape.tag==='bridge'&&geo.top(shape,x,z)<=y){
        if(geo.overlap(shape,x,z,0))dry=true
      }else if(shape.maxY>y&&geo.overlap(shape,x,z,radius))return false
    }
    return dry
  }
  function add(x,z,a,b,spacing,room){
    const n=Math.ceil(Math.hypot(x-a,z-b)),dx=(a-x)/n,dz=(b-z)/n
    let start=0
    for(let i=0;i<=n;i++){
      if(i!==n&&clear(x+i*dx,z+i*dz,room?room+.66:2.6))continue
      if(i-start>21)file(x+(start+3)*dx,z+(start+3)*dz,x+(i-4)*dx,z+(i-4)*dz,spacing,room)
      start=i+1
    }
  }
  for(const s of [-1,1]){
    for(const x of avenues)for(let j=1;j<crossings.length;j++){
      const u=x+12*s
      add(u,crossings[j-1]+19,u,crossings[j]-19,x===0||x===-232?6:14)
    }
    for(const z of crossings)for(let i=1;i<avenues.length;i++){
      if(z===-992&&avenues[i]===-232&&s===-1){
        add(-443,-1004,-405,-1004,11,.75)
        add(-399,-991.25,-357,-991.25,8,.44)
        add(-344,-1004,-252,-1004,12,.75)
        continue
      }
      add(avenues[i-1]+19,z+12*s,avenues[i]-19,z+12*s,z===-296?6:15)
    }
  }
  for(const s of [-1,1]){
    for(const [a,c] of [[331,590],[640,898],[939,1090]])add(a,-298+s*12.45,c,-298+s*12.45,9,.81)
  }
  // Melbourne Park entrance plazas on the two arena axes.
  file(557.4,-796,557.4,-815,7,.51)
  file(548,-803.3,564,-803.3,7,.51)
  for(const path of [...gardenWalks,...treasuryWalks,...victoriaWalks])for(let i=1;i<path.length;i++)add(...path[i-1],...path[i],17,.61)
  for(const path of courtWalks)for(let i=1;i<path.length;i++)add(...path[i-1],...path[i],10,.64)
  add(1091.58,-1038.3,1068.97,-995.96,7,.81)
  add(-165.2,-1155.8,-158.45,-1177.2,7,.22)
  // Macarthur Street edge of Gordon Reserve.
  add(-116,-1076,-70,-1030,10,.52)
  add(447,-80.5,535,-80.5,6,1.05)
  add(504,-168,504,-10,11,1.25)
  add(249.6,151,255.6,255,9,.4)
  add(320.6,154,313.6,253,9,.41)
  for(const z of [190,196])file(258,z,312,z,11,.32)
  // Short chords keep walkers between the surveyed seats and pier posts.
  for(const [l,r] of [[328,388],[422,507],[657,707],[707,732],[732,757],[757,797],[799,834]])
    add(bank(l,0)-2.33,l,bank(r,0)-2.33,r,8,.21)
  add(308.6,325,310.4,375,7,.65)
  add(283.6,423,293,505,8,.62)
  add(343,700,337,792,9,.64)
  add(377,690,396,785,8,.62)
  add(318,540,353,580,7,.5)
  add(358.5,588,362.5,615,8,.45)
  add(319,886,319,958,9,1.1)
  add(421,285,462,302,6,1.25)
  add(434,294,432,249,6,1.15)
  add(736,-269,896,-269,6)
  add(563,-259,624,-259,7)
  add(-274,-1006,-186,-1006,7)
  // Allow for the width of the island crowd loop and its corner turns.
  for(const [,x,z,a,b,kind] of lanes){
    if(kind==='coffee')continue
    if(kind==='back'||kind==='market'){
      add(x,z,a,b,kind==='market'?8:14,kind==='market'?.88:.48)
      continue
    }
    const wide=kind==='china'||kind==='hill'
    add(x,z,a,b,wide?7:9,wide?2.08:1.05)
  }
  for(const [x] of williamStops)for(const s of [-1,1])
    file(x-13,400+s*4.17,x+13,400+s*4.17,6,.23)
  for(const [x] of elizabethStops)for(const s of x===180?[-1]:[-1,1])
    file(x-13,-64+s*4.17,x+13,-64+s*4.17,6,.23)
  for(const [x] of platforms)for(const s of [-1,1])
    file(x-13,centre(x-13)+s*4.17,x+13,centre(x+13)+s*4.17,6,.23)
  file(502,-278.1,538,-278.1,7,.63)
  file(490,-246,496,-272,8,.57)
  file(-422.69,-349.72,-422.69,-340.68,3,.46)
  add(-340,-83.94,-251,-83.94,8,.61)
  for(const s of [-1,1])add(-232+s*7.55,-274,-232+s*7.55,-85,6,.64)
  add(-217,-175,-122,-175,8,.88)
  add(-217,-131,-121,-131,9,.78)
  add(-173,-126,-173,-80,11,.52)
  add(-59,-132,-15,-132,9,.66)
  add(-63,-128,-63,-80,9,.66)
  add(-65.5,-282,-65.5,-251,8,.62)
  add(-69.5,-247,-69.5,-214,8,.62)
  add(-108,-211,-57,-211,7,.59)
  add(15,-224,109,-224,11,.5)
  // Short out-and-back streams along the surveyed café lanes. The
  // 30 cm loop offset leaves room for returning walkers on the far side.
  for(const [name,x,z,a,b] of lanes){
    if(['Centre Place','The Causeway','Scott Alley','Cocker Alley'].includes(name))
      add(x,z,a,b,11,.48)
  }
  // City Square, station approach, and Westin frontage.
  add(20,-312,94,-312,6,.91)
  add(44,-325,108,-325,6,1.38)
  add(44,-332,108,-332,7,.88)
  add(37,-340,91,-340,7,.78)
  // Queen Street to the former Stock Exchange courtyard.
  file(-49.2,153,-49.2,130,8,.48)
  // Collins Arch. The quieter walk beside the timber steps stays at
  // grade and meets the William Street link in the centre court.
  file(18,342,100,342,7,1.16)
  file(75,349,75,383,8,.83)
  file(62.3,308,62.3,340,8,.61)
  // The wide bluestone path outside the colonnade crosses the park.
  file(19.8,311.35,98.4,311.35,8,.54)
  // Southern Cross concourse and the Spencer Street entrance.
  add(-214,890.7,-20,890.7,5)
  add(-208,896,-26,896,7)
  // Two streams climb the public bridge. Behind the ticket gates the
  // transfer walks follow the two bridge centrelines over the tracks.
  for(const x of [-233.1,-228.1])file(x,880.6,x,1016,10,.86)
  file(-208,902,-208,1013,9,1.1)
  file(-31,964,-31,1013,8,1.03)
  // Melbourne Central, through the two street entrances into the square.
  add(-644,-283,-644,-208,7,.65)
  add(-683,-217,-616,-217,8,.65)
  add(-621,-229,-621,-187,8,.67)
  // State Library forecourt inside the Swanston pavement.
  add(-679,-317,-590,-317,6)
  for(const s of [-1,1])add(-634.5+s*41,-313,-634.5+s*15,-341,8,.48)
  add(-711,-278,-711,-202,6,.56)
  add(-742,-204,-710,-204,6,.56)
  add(-742,-282,-711,-282,6,.52)
  // From the station crossing to the square, stage and atrium.
  add(268,-321,330,-367,4)
  add(122,-244,215,-244,7,.58)
  add(122,-232,196,-232,7,.58)
  add(180,-281,180,-252,7,.5)
  add(279,-368,362,-371,5)
  add(309,-322,327,-409,5)
  add(330,-318,331,-367,6)
  add(219,-315,219,-377,5)
  for(let z=-400;z<800;z+=40)add(bank(z,1)+5,z,bank(z+40,1)+5,z+40,6)
  for(const [a,c] of cityWalks)for(const t of [-13,13])add(...cityPoint(a,t),...cityPoint(c,t),9,.38)
  // Exhibition forecourt and the parallel public walk beside the veranda.
  add(532,892,558,892,5,.38)
  add(546,904,580.8,1014,7,.41)
  add(536,911,534,1009,12,.52)
  for(const s of [-1,1]){
    const z=864-s*4.4
    file(crossingEnds[0]+6,z,crossingEnds[1]-6,z,8,.13)
  }
  for(const [d] of spencerStops)for(const z of [857.3,866.7])file(d-13,z,d+13,z,7,.24)
  for(const s of [-1,1]){
    const [x,z]=junctionPoint(junctionStop-17,s*4.48),[a,c]=junctionPoint(junctionStop+17,s*4.48)
    file(x,z,a,c,6,.13)
  }
  for(const z of [848,876])file(352,z,581,z,14,.29)
  file(414,885,524,885,9,.74)
  // Short tangents clear the drum and the rail of the overwater walk.
  add(424,894,439.45,909,7,.44)
  add(441.7,911,441.94,936,7,.32)
  add(439.5,939,423.1,959,7,.47)
  for(const bridge of bridges){
    if(bridge===walker){
      for(let i=1;i<walk.length;i++)add(...walk[i-1],...walk[i],6,.85)
      continue
    }
    const [,x,z,a,b,w]=bridge
    if(w>12)continue
    add(x,z,a,b,8)
  }
  // Two narrow streams of people between the yellow edge and the seats.
  for(let d=80;d<280;d+=40)file(bank(-d,0)-2.6,-d,bank(-d-40,0)-2.6,-d-40,9,.34)
  for(const {x,z,side,length} of boarding){
    const u=x-side*.43,d=length/2-3
    file(u,z-d,u,z+d,8,.12)
  }
  for(const {x,z,dx,dz} of arenaWalks){
    file(x-16*dx,z-16*dz,x+16*dx,z+16*dz,8,.12)
  }
  for(const [x,z,a,b] of terraceWalks)file(x,z,a,b,5,.32)
  add(301.4,408.8,327.9,405,8,.41)
  for(let z=100;z<260;z+=40)add(bank(z,0)-2.45,z,bank(z+40,0)-2.45,z+40,9,.26)
  for(let z=-28;z<62;z+=30)file(bank(z,0)-2.3,z,bank(z+30,0)-2.3,z+30,10,.22)
  file(347.5,-49,347.5,-105,12,.25)
  for(const side of [-1,1]){
    file(...kPoint(-26,side*18),...kPoint(side>0?136:147,side*18),11,.37)
    file(...qPoint(-54,side*12.64),...qPoint(154,side*12.64),12,.49)
    for(const [d] of qStops)file(...qPoint(d-16,side*4.62),...qPoint(d+16,side*4.62),8,.15)
  }
  for(const z of [-64.55,-67.45])file(277,z,334,z,9,.27)
  file(282,-273,359,-273,7,.55)
  // Covered approach and the interior walk at Rialto.
  file(14,592.55,29,592.55,5,.28)
  file(34,571,34,589,5,.34)
  for(const x of platformCentres)for(const s of [-1,1])
    file(x+s*2.24,-240,x+s*2.24,-155,11,.32)
  for(const [x,z,a,b] of highWalks)file(x,z,a,b,8,.59)
  return map
}

// Keep the two elevated loops away from the tram platforms below.
const highWalks=[[2,3],[5,8]].map(([i,j])=>{
  const [x,z]=barakWalk[i],[a,b]=barakWalk[j]
  return [x,z,a,b,Math.atan2(a-x,b-z)]
})

const arenaWalks=[...parkStops,[755]].flatMap(([d])=>[-1,1].map(side=>{
  const [x,z,,yaw]=parkTrack(d,4.5*side)
  return {x,z,dx:Math.sin(yaw),dz:Math.cos(yaw)}
}))

export function pedestrianRise(x,z){
  if(z>878&&z<1020){
    if(x> -236&&x< -225)return bourkeLevel(z)-.15
    if(z>899&&Math.abs(x+208)<2.2)return northLevel-.15
    if(z>961.5&&Math.abs(x+31)<2.2)return upperLevel-.15
  }
  if(x>=411&&x<=526&&Math.abs(z-885)<2)return spencerRise(x)-.05-elevation(x,z)
  if(x>crossingEnds[0]+4&&x<crossingEnds[1]-4&&Math.abs(Math.abs(z-864)-4.4)<.88)return .19
  if(junctionRise(x,z))return .17
  if(Math.abs(Math.abs(z-400)-4.17)<.83&&williamStops.some(([u])=>Math.abs(x-u)<17))return .21
  if(Math.abs(Math.abs(z+64)-4.17)<.83&&elizabethStops.some(([u])=>Math.abs(x-u)<17&&(u!==180||z< -64)))return .21
  if(Math.abs(Math.abs(z-centre(x))-4.17)<.83&&platforms.some(([u])=>Math.abs(x-u)<17))
    return .21
  if(x>=487&&x<541&&z< -244&&z> -281)return hallLevel(z)-elevation(x,z)-.15
  if(Math.abs(Math.abs(z-862)-4.7)<1&&spencerStops.some(([d])=>Math.abs(x-d)<15))return .19
  if(x>255&&x<470&&z>267&&z<366){
    for(const [d] of qStops){
      const [a,b]=qPoint(d)
      if(Math.abs((x-a)*qx+(z-b)*qz)<18.5&&Math.abs(Math.abs((x-a)*qz-(z-b)*qx)-4.62)<.85)return .19
    }
  }
  if(x>346&&x<349&&z> -110&&z< -45)return riverAccess(x,z)-.15
  if(x>275&&x<336&&z< -63&&z> -69)return passage-.15
  if(x>371&&x<393&&z> -199&&z< -127)return afloatRise(x,z)
  if(z< -150&&z> -243&&x>280&&x<349)return platformLevel-.15
  if(x>545&&x<681&&z< -850&&z> -1187){
    for(const [a,b,c,d,yaw] of highWalks){
      if(z<=b+3&&z>=d-3&&Math.abs((x-a)*Math.cos(yaw)-(z-b)*Math.sin(yaw))<2.6)
        return barakWalk[2][2]-.15
    }
  }
  if(x>530&&z< -940&&arenaWalks.some(p=>
    Math.abs((x-p.x)*p.dx+(z-p.z)*p.dz)<20&&
    Math.abs((x-p.x)*p.dz-(z-p.z)*p.dx)<.9))return .15
  return Math.max(0,platformRise(x,z)-.15)
}

export function life(ctx){
  const posts=signalPosts(avenues,crossings)
  signals(ctx,posts)
  ctx.mapBlocks=walks(ctx.low,ctx.shapes)
  ctx.crowdTiers=low=>low?CROWD.low:CROWD.high
  ctx.mapTraffic=traffic(ctx.low)
  rampTraffic(ctx)
  // The headless map checks exercise routes without the canvas atlases.
  if(!ctx.renderer)return
  // People and vehicles cross the deck. Ground physics stays independent
  // so players can also follow the promenade beneath Princes Bridge.
  const streets=Object.create(ctx,{elevation:{value:elevation}})
  sidewalk(Object.create(ctx,{elevation:{value:(x,z)=>elevation(x,z)+pedestrianRise(x,z)}}))
  const lights=optics()
  signalLights(lights,posts)
  const cars=fleet(streets,[],lights)
  lights.build(ctx)
  const trams=ctx.movers
  ctx.movers=(t,p)=>{
    // Trams and train carriages occupy the first stable slots. The engine offsets
    // the fleet's persistent IDs by that count, even when cars are culled.
    const list=trams(t)
    for(const vehicle of cars(t,p,100))list.push(vehicle)
    return list
  }
}
