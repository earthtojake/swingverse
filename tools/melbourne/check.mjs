import {spencerRise} from '../../src/melbourne/spencer.js'
import {archBase,bridgeFloor} from '../../src/melbourne/collinsArch.js'
import archTiers from '../../src/melbourne/arch.json' with {type:'json'}
import marketSurvey from '../../src/melbourne/marketPark.json' with {type:'json'}
import {inside as insideRing} from '../../src/island/polygon.js'
import {arc,tangent,spencerPoint} from '../../src/melbourne/spencerLine.js'
import {junctionPoint,junctionStop} from '../../src/melbourne/normanbyProfile.js'
import {forumDatum,forumDial} from '../../src/melbourne/forum.js'
import {vessel,cruisePeriod} from '../../src/melbourne/cruise.js'
import {stage} from '../../src/melbourne/exhibitionQuay.js'
import {fleetDial} from '../../src/melbourne/olderfleet.js'
import {signalPosts,signalLights} from '../../src/melbourne/signals.js'
import {avenues,crossings} from '../../src/melbourne/streets.js'
import {petitionPoint} from '../../src/melbourne/burston.js'
import mallSurvey from '../../src/melbourne/mallFurniture.json' with {type:'json'}
import {terracePoint} from '../../src/melbourne/centrepiece.js'
import {williamStops} from '../../src/melbourne/william.js'
import fedFurniture from '../../src/melbourne/fedFurniture.json' with {type:'json'}
import {elizabethStops,platforms,centre as swanCentre} from '../../src/melbourne/trams.js'
import {bourkeTree,kerbTree,russellTree,crossStreetTree} from '../../src/melbourne/avenueTrees.js'
import bikeRails from '../../src/melbourne/bicycleRails.json' with {type:'json'}
import buildingStrips from '../../src/melbourne/blocks.json' with {type:'json'}
import quay from '../../src/melbourne/quay.json' with {type:'json'}
import {rampPeriod} from '../../src/melbourne/rampTraffic.js'
import {lonsdaleTree} from '../../src/melbourne/lonsdale.js'
import streetTrees from '../../src/melbourne/trees.json' with {type:'json'}
import {collectSolids} from './solids.js'
import {victoriaWalks} from '../../src/melbourne/victoriaWalks.js'
import {treasuryWalks} from '../../src/melbourne/treasuryWalks.js'
import {gardenWalks} from '../../src/melbourne/flagstaffWalks.js'
import {cityRoad} from '../../src/melbourne/cityRoad.js'
import {southPoint,access} from "../../src/melbourne/southWay.js"
import {routes as footTraffic} from '../../src/world/sidewalk/routes.js'
import {kPoint,kLevel,upper,lower,wayPoint,way} from '../../src/melbourne/kingsProfile.js'
import {qPoint,qLevel,qStops} from '../../src/melbourne/queensProfile.js'
import {PerspectiveCamera} from 'three'
import {createLens} from '../../src/game/camera.js'
import {degraves,railFloor,riverRamps,riverLanding,passage,ramps,stationGrade,trackCentres,platformCentres,platformLevel,stationLevel} from '../../src/melbourne/cutting.js'
import {eastLines} from '../../src/melbourne/eastRail.js'
import {bells} from "../../src/melbourne/federationBells.js"
import {beneathWalk,barakWalk,treetopWalk,courtLink,stopAccess} from '../../src/melbourne/barak.js'
import {pedestrianRise} from '../../src/melbourne/life.js'
import {parkTrack,parkStops,parkCar} from '../../src/melbourne/batman.js'
import {westernBanks,parkPoint,courtWalks,shelterLine} from '../../src/melbourne/parkWalks.js'
import {parliamentCuts} from '../../src/melbourne/stationCuts.js'
import {springZ,springLane} from '../../src/melbourne/spring.js'
import marr from '../../src/melbourne/birrarung.json' with {type:'json'}
import northbank from '../../src/melbourne/northbank.json' with {type:'json'}
import {boarding,platformRise} from '../../src/melbourne/tramStops.js'
import {stopLabel} from '../../src/melbourne/platformSigns.js'
import {walk} from '../../src/melbourne/walker.js'
import {elevation,roadElevation} from '../../src/melbourne/grade.js'
import {lanes} from '../../src/melbourne/shops.js'
import {gates} from '../../src/melbourne/chinatown.js'
import {shedHeight} from '../../src/melbourne/southern.js'
import stationCourt from '../../src/melbourne/stationCourt.json' with {type:'json'}
import {coverage} from './coverage.mjs'
import {precinct} from '../../src/melbourne/precinct.js'
import {towers} from '../../src/melbourne/landmarks.js'
import {createMotor} from "../../src/game/motor.js"
import {traffic} from "../../src/melbourne/life.js"
import {bridges,bank} from "../../src/melbourne/yarra.js"
import assert from 'node:assert/strict'
import {DoubleSide,Raycaster,Scene,MeshBasicMaterial,Vector3} from 'three'
import {city} from '../../src/melbourne/index.js'
import {course} from '../../src/game/routes/chosen.js'
import {geometry} from '../../src/game/motion/geometry.js'
import {hooks} from '../../src/game/motion/hooks.js'
import {chosenMap,cityName} from '../../src/map.js'
globalThis.localStorage={getItem:()=> 'melbourne'}
assert.equal(chosenMap('',''),'melbourne')
assert.equal(cityName('melbourne'),'Melbourne CBD')
assert.equal(new Set(buildingStrips.map(row=>row.join())).size,buildingStrips.length,'duplicate building strips')
const scene=new Scene(),shapes=[]
const ctx={scene,shapes,low:process.argv.includes("--low"),u:{},material:()=>new MeshBasicMaterial(),
  solid:collectSolids(shapes),ticks:[],tick(fn){this.ticks.push(fn)},advance(t){for(const tick of this.ticks)tick(t)},step(){},finish(){}}
const tramCount=34
const trainNames=['Western commuter train','Glen Waverley train','Frankston train']
await city(ctx,()=>{})
const coaches=scene.children.filter(m=>trainNames.includes(m.name))

for(const t of [0,12,44,110,192,205,222,247,311]){
  ctx.advance(t)
  const trams=scene.children.filter(m=>m.name.endsWith(' Street tram'))
  assert.equal(trams.length,tramCount)
  for(const name of trainNames)assert.equal(coaches.filter(m=>m.name===name).length,3)
  trams.push(...coaches)
  assert.equal(ctx.movers(t).length,trams.length+2+(ctx.low?12:24))
  for(const [i,body] of ctx.movers(t).slice(0,trams.length).entries()){
    assert.equal(body.x,trams[i].position.x)
    assert.equal(body.z,trams[i].position.z)
    if(i<tramCount){
      assert.equal(body.yaw,trams[i].rotation.y)
      assert.ok(Math.abs(body.y-trams[i].position.y-1.72)<1e-5)
      assert.ok(Math.abs(body.slope+Math.tan(trams[i].rotation.x))<1e-5)
    }
  }
}
const rise=ctx.elevation
const spawn=new Vector3(...ctx.summit.position)
const geo=geometry(ctx,spawn)
const {pick}=hooks(geo)
assert.equal(course.title,'Collins Street')
assert.ok(scene.children.length>1)
for(const mesh of scene.children){
  mesh.geometry.computeBoundingSphere()
  assert.ok(Number.isFinite(mesh.geometry.boundingSphere.radius))
}
const at=(x,y,z)=>geo.query(x-1,z-1,x+1,z+1,[],y,y+1).filter(s=>geo.overlap(s,x,z,.45)&&s.maxY>=y&&s.minY<=y+1)
assert.equal(quay.length,100)
const inventory=scene.getObjectByName('North bank park furniture')
const coords=inventory.geometry.attributes.position
for(let i=0;i<coords.count;i++){
  const x=coords.getX(i),z=coords.getZ(i)
  assert.ok(!ctx.waterAt(x,z),'quay fixture over water '+[x,z])
}
for(const [x,z,type] of quay){
  const pier=type==='timber'||type==='mooring'
  const gap=bank(z,0)-x
  assert.ok(pier?gap<1:gap>4.1,'promenade clearance '+[x,z])
  if(type==='seat'||type==='table'||type==='grill')
    assert.ok(at(x,-18.65,z).some(s=>s.tag===(type==='seat'?'bench':'table')),'north bank furniture '+[x,z])
}
console.log('North bank inventory, waterline, seating and barbecue collision checked')
const rampMeshes=scene.children.filter(m=>m.name==='Crown ramp car')
assert.equal(rampMeshes.length,ctx.low?6:12)
let lastRamp
for(let j=0;j<=2400;j++){
  const t=rampPeriod*j/2400
  const cars=ctx.movers(t).filter(s=>s.tag==='car')
  const hood=cars[0],cab=cars[1],{x,z,yaw,slope}=hood
  const y=hood.y-hood.h/2,dx=Math.sin(yaw),dz=Math.cos(yaw)
  if(lastRamp)assert.ok(Math.hypot(x-lastRamp[0],z-lastRamp[1])<.4,'continuous ramp loop')
  lastRamp=[x,z]
  for(const [i,mesh] of rampMeshes.entries()){
    const body=cars[2*i]
    assert.equal(mesh.position.x,body.x)
    assert.equal(mesh.position.z,body.z)
    assert.equal(mesh.rotation.y,body.yaw)
    assert.ok(Math.abs(mesh.position.y+body.h/2-body.y)<1e-5)
  }
  assert.ok(Math.abs(cab.y+cab.h/2-y-slope*cab.offset-1.503)<.001)
  for(const d of [-2.3,0,2.3])for(const u of [-.94,.94]){
    const a=x+d*dx+u*dz,c=z+d*dz-u*dx,h=y+slope*d
    let supported=Math.abs(h+19.2-rise(a,c))<.15
    for(const s of geo.query(a-1,c-1,a+1,c+1,[],h-.3,h+1.65)){
      if(s.dynamic||!geo.overlap(s,a,c,.01))continue
      const top=geo.top(s,a,c)
      if(Math.abs(top-h)<.15)supported=true
      assert.ok(top<h+.15||geo.bottom(s,a,c,.01)>h+1.65,'ramp car obstruction '+[t,a,c,s.tag,top,h])
    }
    assert.ok(supported,'ramp wheel off deck '+[t,a,c,h])
  }
}
console.log('Crown ramp traffic full loop, steering, body clearance and wheel heights checked')
assert.equal(at(spawn.x,spawn.y,spawn.z).length,0)
assert.ok(at(spawn.x,spawn.y-.1,spawn.z).length)
let grips=0
for(const [x,y,z] of course.rings){
  assert.equal(at(x,y,z).length,0,'blocked checkpoint at '+z)
  if(pick(new Vector3(x,y,z),new Vector3(0,0,-1),new Vector3(0,0,-35),null,1,false,y+19.2))grips++
}
assert.equal(grips,course.rings.length)
const stats={}
for(const {geometry:g,name} of scene.children){
  const row=stats[name]??={triangles:0,bytes:0}
  row.triangles+=(g.index?.count??g.attributes.position.count)/3
  for(const attr of [...Object.values(g.attributes),g.index])row.bytes+=attr?.array.byteLength??0
}
const visible=coverage(scene,ctx)
for(const count of Object.values(visible)){
  assert.ok(count>0&&count<stats['Melbourne CBD'].triangles+stats['Grid storefronts'].triangles,'city batches must be spatially culled')
}
if(process.argv.includes('--stats')){
  console.table(stats)
  console.log('CBD views',JSON.stringify(visible))
}
console.log({meshes:scene.children.length,solids:shapes.length,grips,checkpoints:course.rings.length})

function checkRoute(x,z,extra=0){
  assert.ok(Number.isFinite(x+z))
  // Check fixed obstacles along the entire route
  // and moving conflicts throughout the playable area.
  const y=-18.9+roadElevation(x,z)+extra
  // A sloped platform spans the subway. Its low end can be below the
  // pedestrian even when the underside above their head is clear.
  const hits=at(x,y,z).filter(s=>geo.top(s,x,z)>=y&&geo.bottom(s,x,z,.45)<=y+1&&
    (!s.dynamic||z>=-1190&&z<=1020))
  assert.equal(hits.length,0,'blocked route at '+[x,z])
  if(ctx.waterAt(x,z))assert.ok(at(x,y-.6,z).some(s=>s.tag==='bridge'),'unbridged route at '+[x,z])
}
const kerbTrees=streetTrees.map(p=>kerbTree(...p)).filter(Boolean)
const kerbBins=new Map()
for(const [line,count] of [[-696,27],[0,93],[232,28]]){
  const row=kerbTrees.filter(([x])=>Math.abs(x-line)<14)
  assert.equal(row.length,count)
  for(const [x,z] of row){
    assert.ok(Math.abs(x-line)>=10.79)
    assert.ok(!ctx.waterAt(x,z))
    for(let j=Math.floor((z-3.8)/8);j<=Math.floor((z+3.8)/8);j++){
      if(!kerbBins.has(j))kerbBins.set(j,[])
      kerbBins.get(j).push([x,z])
    }
  }
}
for(let d=0;d<=80;d+=.25){
  const [x,z]=parkTrack(d)
  for(const [u,v] of kerbTrees)
    assert.ok(Math.hypot(x-u,z-v)>5.4,'tree on Batman Avenue curve '+[u,v])
}
console.log('La Trobe, Collins and Flinders kerbs and curved tram clearance checked')
const bourkeTrees=streetTrees.map(p=>bourkeTree(...p)).filter(Boolean)
assert.equal(bourkeTrees.length,153)
assert.equal(bourkeTrees.filter(([,z])=>z> -296&&z< -64).length,12)
for(const [x,z] of bourkeTrees){
  const mall=z> -296&&z< -64
  assert.ok(Math.abs(x+232)>=(mall?8.39:10.79),'Bourke tree clearance '+[x,z])
  assert.ok(bourkeTrees.filter(([u,v])=>Math.hypot(x-u,z-v)<1.5).length===1)
}
const crossTrees=streetTrees.map(p=>crossStreetTree(...p)).filter(Boolean)
const crossBins=new Map()
for(const [line,count,grates] of [[-760,61,52],[-64,11,0],[168,45,45],[400,16,7],[632,25,23]]){
  const row=crossTrees.filter(([,z])=>Math.abs(z-line)<15)
  assert.equal(row.length,count)
  assert.equal(row.filter(p=>p[2]).length,grates)
  for(const [x,z,median] of row){
    assert.ok(median?z===line:Math.abs(z-line)>=10.69)
    assert.equal(row.filter(([a,b])=>Math.hypot(x-a,z-b)<(median?2.75:1.5)).length,1)
    for(let j=Math.floor((x-3.8)/8);j<=Math.floor((x+3.8)/8);j++){
      if(!crossBins.has(j))crossBins.set(j,[])
      crossBins.get(j).push([x,z,median])
    }
  }
}
const russellTrees=streetTrees.map(p=>russellTree(...p)).filter(Boolean)
assert.equal(russellTrees.length,83)
assert.equal(russellTrees.filter(t=>t[2]).length,32)
for(const [x,z,median] of russellTrees){
  assert.ok(median?z===-528:Math.abs(z+528)>10.69)
  if(median)assert.ok(Math.abs(x-232*Math.round(x/232))>=21)
}
const lonsdaleTrees=streetTrees.map(p=>lonsdaleTree(...p)).filter(Boolean)
assert.equal(lonsdaleTrees.length,186)
assert.equal(lonsdaleTrees.filter(t=>t[2]).length,47)
for(const [x,z,median] of lonsdaleTrees){
  assert.ok(median?x===-464:Math.abs(x+464)>=10.69)
  if(median)assert.ok(Math.abs((z+992)%232-116)<=95,'median crossing '+z)
}
function separated(a,b){
  // Project both oriented cars onto each side and end normal.
  return [a,b].some(p=>{
    const q=p===a?b:a,cos=Math.abs(Math.cos(p.yaw-q.yaw)),sin=Math.abs(Math.sin(p.yaw-q.yaw))
    const dx=p.x-q.x,dz=p.z-q.z
    return Math.abs(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))*2>=p.w+q.w*cos+q.d*sin||
      Math.abs(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))*2>=p.d+q.d*cos+q.w*sin
  })
}
for(const fleet of [ctx.mapTraffic,traffic(!ctx.low)]){
  assert.ok(fleet.cars.length>0)
  const pos=new Float32Array(fleet.cars.length*4)
  fleet.positions(pos,0)
  const initial=pos.slice(),springSides=new Set()
  for(let t=0;t<600;t+=.25){
    geo.update(t,spawn)
    fleet.positions(pos,t)
    const moving=ctx.movers(t),elizabeth=moving.slice(29,32),spencer=moving.slice(27,29)
    const northSouth=moving.filter(s=>s.tag==='tram'&&s.yaw)
    for(let i=0;i<pos.length;i+=4){
      const x=pos[i],z=pos[i+1]
      if(x> -252&&x<320&&z>765&&z<890)for(const tram of spencer){
        if(Math.abs(x-tram.x)>18||Math.abs(z-tram.z)>18)continue
        const car={x,z,w:2,d:5,yaw:Math.atan2(pos[i+2],pos[i+3])}
        assert.ok(separated(car,tram),'Spencer tram traffic conflict '+[t,x,z])
      }
      if(x> -106&&x< -19&&Math.abs(z-864)<10)
        assert.ok(Math.abs(z-864)>7.3,'Southern Cross platform traffic '+[t,x,z])
      if(x>580&&x<820&&z>840&&z<970)for(const car of northSouth){
        const dx=x-car.x,dz=z-car.z
        if(Math.abs(dx)>18||Math.abs(dz)>18)continue
        const s=Math.sin(car.yaw),c=Math.cos(car.yaw)
        assert.ok(Math.abs(dx*s+dz*c)>13.45+2.5*s+c||
          Math.abs(dx*c-dz*s)>1.325+2.5*c+s,'Clarendon turn conflict '+[x,z,t])
      }
      checkRoute(x,z)
      const near=kerbBins.get(Math.floor(z/8))
      if(near)for(const [a,b] of near){
        if(Math.abs(z-b)<3.8)assert.ok(Math.abs(x-a)>1.45,'tree in traffic '+[a,b,x,z])
      }
      const adjacent=crossBins.get(Math.floor(x/8))
      if(adjacent)for(const [a,b,median] of adjacent){
        if(Math.abs(x-a)>3.8)continue
        assert.ok(Math.abs(z-b)>(median?2:1.45),'cross street tree clearance '+[x,z,a,b])
      }
      if(Math.abs(z+528)<15&&x>=-690&&x<=224){
        for(const [a,b,median] of russellTrees){
          if(Math.abs(x-a)>3.8)continue
          assert.ok(Math.abs(z-b)>(median?2:1.45),'Russell tree clearance '+[x,z,a,b])
        }
      }
      if(Math.abs(x+232)<14&&z>=-980&&z<=852){
        for(const [a,b] of bourkeTrees){
          if(Math.abs(z-b)>3.8)continue
          assert.ok(Math.abs(x-a)>1.45,'Bourke tree traffic clearance '+[x,z,a,b])
        }
      }
      if(Math.abs(x+464)<14&&z>=-980&&z<=852){
        for(const [a,b,median] of lonsdaleTrees){
          if(Math.abs(z-b)>3.8)continue
          assert.ok(Math.abs(x-a)>(median?2:1.45),'Lonsdale tree clearance '+[x,z,a,b])
        }
      }
      if(x>=292&&x<=545&&Math.abs(z-862)<12)
        assert.ok(Math.abs(z-862)>7.5,"Spencer boarding island clearance "+[x,z])
      if(x> -440&&x< -268&&Math.abs(z+992)<14){
        const side=Math.sign(z-springZ(x))
        assert.ok(Math.abs(z-springLane(x,side))<.002,'Spring Street lane '+[x,z])
        if(x> -400&&x< -348)springSides.add(side)
      }
      if((Math.abs(x+669)<13||Math.abs(x-72)<13)&&Math.abs(z+64)<9)
        for(const car of elizabeth)
          assert.ok(Math.abs(x-car.x)>=16||Math.abs(z-car.z)>=2.8,'Elizabeth turnaround '+[t,x,z])
      // Check extra clearance at both car turnarounds on St Kilda Road.
      if((Math.abs(x-400)<15||Math.abs(x-1135)<15)&&Math.abs(z+298)<9){
        for(const car of northSouth){
          if(Math.abs(x-car.x)>=16||Math.abs(z-car.z)>=2.8)continue
          // Railcars passing under Swanston Street share the tram body
          // type. Require their full roof to clear the underside of the deck.
          assert.ok(car.y+car.h/2+Math.abs(car.slope)*car.d/2<=-19.92,
            'vehicle conflict at turnaround '+[x,z,t])
        }
      }
    }
  }
  assert.ok(pos.some((v,i)=>i%4<2&&Math.abs(v-initial[i])>1))
  assert.equal(springSides.size,2,'both directions at Tianjin Garden')
  console.log(fleet.cars.length,'cars')
}
assert.ok(ctx.mapBlocks.list.length>0)
for(const {S:e} of ctx.mapBlocks.list){
  for(let i=-25;i<=25;i++){
    const d=i*e.length/50
    const x=e.x+Math.cos(e.yaw)*d,z=e.z-Math.sin(e.yaw)*d
    checkRoute(x,z,pedestrianRise(x,z))
  }
}
for(const [name,x,z,u,v] of lanes.filter(([name])=>['Centre Place','Scott Alley','Cocker Alley','The Causeway'].includes(name))){
  const route=ctx.mapBlocks.list.map(g=>g.S).filter(e=>Math.abs(e.z-z)<1&&e.x>x&&e.x<u)
  assert.equal(route.length,1,name+" pedestrian loop")
  assert.ok(route[0].room<=.5&&route[0].length>=u-x-7,name+" walking space")
  for(let i=4;i<=u-x-4;i++)for(const side of [-1,1])checkRoute(x+i,z+side*.64)
}
console.log(ctx.mapBlocks.list.length,'walks')
{
  const camera=new PerspectiveCamera(76,1.6,.1,250)
  camera.position.set(370,14,645)
  camera.lookAt(430,-14,650)
  camera.updateMatrixWorld()
  const people=footTraffic(ctx)
  const paths=ctx.mapBlocks.list.filter(g=>g.S.length>150&&Math.abs(g.S.x-421)<5&&Math.abs(g.S.z-649)<21)
  assert.equal(paths.length,2)
  for(let t=0;t<=120;t+=2){
    people(t,0,camera,new Vector3(370,14,645))
    for(const g of paths){
      assert.ok(g.people.length>0)
      for(const a of g.people){
        const offset=((a.x-365)*.264-(a.z-634))/Math.hypot(1,.264)
        assert.ok(Math.abs(Math.abs(offset)-18)<1.9,'Kings pedestrian '+[a.role,a.x,a.z,offset])
      }
    }
  }
  console.log('Both Kings Bridge crowds stay on the outer footways')
}
const motor=createMotor(ctx)
for(const start of [8,23,73,89]){
  const cab=t=>ctx.movers(t).find(s=>s.id===260001)
  const a=cab(start)
  motor.reset([a.x,a.y+a.h/2,a.z],0,start)
  for(let j=1;j<=180;j++)motor.step(start+j/60,1/60)
  const c=cab(start+3),p=motor.position
  assert.ok(Math.hypot(c.x-p.x,c.z-p.z,c.y+c.h/2-p.y)<.2,'Crown ramp roof ride '+[start,...p.toArray(),c.x,c.y,c.z])
}
console.log('Crown car roofs on the ascent, bridge and descent checked')
function land(x,z){
  motor.reset([x,2,z])
  for(let i=1;i<=240;i++)motor.step(i/60,1/60)
  return motor.action.mode
}
assert.equal(land(391,26),'swim')
for(const [name,x,z,a,b] of bridges){
  assert.ok(ctx.waterAt((x+a)/2,(z+b)/2),name)
  assert.equal(land((x+a)/2,(z+b)/2),'ground',name)
}
console.log('Swimming and',bridges.length,'bridge decks checked')
function followPath(route,initial,final){
  const [x,z]=route[0]
  motor.reset([x,initial+.015,z])
  let t=0,previousLevel=route[0][2]
  for(const [u,v,level] of route.slice(1)){
    const p=motor.position
    const distance=()=>Math.hypot(p.x-u,p.z-v)
    const ticks=Math.ceil(100+distance()*10)
    for(let j=0;j<ticks&&distance()>.4;j++){
      motor.step(++t/60,1/60,{y:1},Math.atan2(p.x-u,p.z-v))
      assert.notEqual(motor.action.mode,'swim','off deck '+p.toArray())
      if(level!==undefined&&previousLevel===level)
        assert.ok(Math.abs(p.y+19.2-level)<.04,'gallery contact '+p.toArray())
    }
    if(level!==undefined)assert.ok(Math.abs(p.y+19.2-level)<.04,'gallery height '+p.toArray())
    previousLevel=level
    assert.ok(distance()<.45,'walk to '+[u,v]+' blocked at '+p.toArray())
  }
  assert.ok(Math.abs(motor.position.y-final)<.05,'deck level '+motor.position.toArray())
}
assert.equal(marr.items.length,247)
assert.ok(scene.getObjectByName('Birrarung Marr furniture'))
for(const [kind,n] of [['seat',59],['platform',6],['woodPost',112],['security',15],
  ['post',10],['hoop',10],['grill',2],['table',3],['bin',17],['recycle',9],['water',4]])
  assert.equal(marr.items.filter(row=>row[2]===kind).length,n,kind)
for(const [x,z,type,yaw] of marr.items){
  assert.ok(Number.isFinite(yaw)&&x<=bank(z,0)-1.3&&railFloor(x,z)===undefined)
  const w=type==='seat'||type==='platform'||type==='table'||type==='grill'?1:.4
  for(const u of [-w,w])assert.ok(x+u*Math.cos(yaw)<bank(z-u*Math.sin(yaw),0))
}
assert.equal(bells.length,39)
assert.ok(scene.getObjectByName('Federation Bells'))
for(const [x,z,h,r] of bells){
  assert.ok(!beneathWalk(x,z,r),'bell under bridge '+[x,z])
  assert.ok(h>=2&&h<=6&&r<=1.4)
  for(const [u,v,,a] of bells){
    if(x===u&&z===v)continue
    assert.ok(Math.hypot(x-u,z-v)>r+a,'overlapping bells')
  }
  assert.equal(land(x,z),'ground')
  assert.ok(Math.abs(motor.position.y+19.2-h-r*1.8/1.4)<.05,'bell landing '+[x,z])
}
for(const path of [[[557.4,-796],[557.4,-815]],[[548,-803.3],[564,-803.3]]]){
  followPath(path,-19.2,-19.2)
  followPath(path.reverse(),-19.2,-19.2)
}
console.log('Federation Bells, 39 landings and both aisles checked')
assert.equal(bikeRails.length,29)
assert.equal(bikeRails.filter(a=>a[2]==='hoop').length,15)
assert.ok(scene.getObjectByName('North bank bicycle parking'))
for(const [x,z] of bikeRails){
  const nearby=at(x,-18.9,z).filter(s=>!s.dynamic)
  assert.ok(nearby.some(s=>s.tag==='rack'&&!s.grip),'bicycle rack '+[x,z])
  assert.ok(nearby.every(s=>s.tag==='rack'),'rail obstruction '+[x,z])
}
for(const route of [
  [[298,783],[306,785]],
  [[301,696],[313,694.5]],
  [[301,691.5],[313,689.9]],
  [[289,440],[289,450]]
]){
  followPath(route,-19.2,-19.2)
  followPath(route.slice().reverse(),-19.2,-19.2)
}
console.log('North bank 29 bicycle rails, pier clearance and four aisles checked')
// Cross the transition where the survey deck projects over game water.
{
  const atStage=(x,z)=>{
    const [u,,v]=stage.world(x,0,z)
    return [u,v]
  }
  const path=[atStage(5,0),atStage(0,0),atStage(0,2),atStage(0,8.4),atStage(0,32)]
  followPath(path,-19.2,-21.54)
  followPath(path.reverse(),-21.54,-19.2)
  for(const z of [9,17,32]){
    assert.equal(land(...atStage(0,z)),'ground')
    assert.equal(land(...atStage(-10,z)),'swim')
  }
}
console.log('Exhibition Centre boarding stage, stair return and adjacent water checked')
{
  for(let t=0;t<cruisePeriod;t+=.4){
    const boat=vessel(t),sn=Math.sin(boat.yaw),cs=Math.cos(boat.yaw)
    const cabin=ctx.movers(t)[tramCount+coaches.length]
    assert.equal(cabin.yaw,boat.yaw)
    assert.ok(Math.abs(cabin.y+cabin.h/2-boat.y-boat.h/2)<.001)
    for(const u of [-2.3,0,2.3])for(const d of [-9.5,-5,0,5,9.5]){
      const x=boat.x+cs*u+sn*d,z=boat.z+cs*d-sn*u
      assert.ok(z<1020&&x>bank(z,0)&&x<bank(z,1),'cruise channel '+[x,z])
      for(const s of geo.query(x-1,z-1,x+1,z+1,[],-22.2,-17.69)){
        if(!s.dynamic&&geo.overlap(s,x,z,.05))
          assert.ok(geo.top(s,x,z)<=-22.2||s.minY>=-17.69,'cruise obstruction '+[s.tag,x,z,t,s.minY])
      }
    }
  }
}
for(const start of [0,15,62,70,158,365,451,460,525]){
  const boat=ctx.movers(start)[tramCount+coaches.length]
  motor.reset([boat.x,boat.y+boat.h/2,boat.z],0,start)
  for(let i=1;i<=600;i++){
    const t=start+i/60
    motor.step(t,1/60)
    const p=motor.position,q=ctx.movers(t)[tramCount+coaches.length]
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.1,'boat roof ride at '+t)
  }
}
console.log('Yarra channel clearance, boarding stage and six bridge transits checked')
const basinWalk=[[296,408],[301.4,408.8],[314.65,406.9],[327.2,405.1],[325.6,396],[323.4,381]]
for(const path of [basinWalk,basinWalk.slice().reverse()])followPath(path,-19.2,-19.2)
for(const [x,z] of [[307,409.4],[315,408.2],[325,406.4]]){
  assert.ok(ctx.waterAt(x,z),'projecting deck '+[x,z])
  assert.equal(land(x,z),'ground')
  assert.ok(Math.abs(motor.position.y+19.122)<.035,'wharf return '+motor.position.toArray())
  assert.equal(land(x,z+2.1),'swim')
}
console.log('Turning basin return, over-water landings and open channel checked')
for(const dir of [1,-1]){
  const anchor=pick(new Vector3(390,-17,-26-dir*25),new Vector3(0,.3,dir),
    new Vector3(0,0,20*dir),null,1,false,4)
  assert.ok(anchor&&anchor.y> -12&&anchor.distanceTo(new Vector3(390,-7,-26))<15,
    'Evan Walker arch grip '+anchor?.toArray())
  motor.reset([390,-17,-26-dir*25])
  motor.velocity.z=20*dir
  let attached=0
  for(let i=1;i<=65;i++){
    motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},dir>0?Math.PI:0)
    if(motor.action.mode==='swing'&&motor.action.anchor)attached++
  }
  assert.ok(attached>30&&dir*(motor.position.z+26)>0,'arch swing '+motor.position.toArray())
  const route=dir>0?walk:walk.slice().reverse()
  followPath(route,-19.2,-19.2)
  const stairs=[[404.5,-10],[404.5,-6.65],[404.5,2],[405,5.9]]
  const approach=dir>0?[walk[0],walk[1],[404,-15]]:[walk[4],walk[3],[408,-7.4]]
  const visit=[...approach,...stairs]
  followPath(visit,-19.2,-21.54)
  followPath(visit.reverse(),-21.54,-19.2)
}
// Return from Hamer Hall's stairs along the elevated Southgate gallery.
const hallTerrace=[[484,-241,5.8],[486,-249,5.8],[490,-259,5.8],[497,-271,5.8],
  [504,-278],[528,-278],[528,-287]]
const hallLower=[[479,-236],[479,-248],[484,-258],[491,-267],[497,-276],[497,-301]]
for(const [route,a,c] of [[hallTerrace,5.8,5],[hallLower,0,0]]){
  followPath(route,a-19.2,c-19.2)
  followPath(route.slice().reverse(),c-19.2,a-19.2)
}
console.log('Hamer Hall terrace connection and lower river walk checked')
for(const [x,z,h] of [[527,-274,10.725],[492,-256,5.8],[513,-278,5.8-3*.8/7]]){
  assert.equal(land(x,z),'ground')
  assert.ok(Math.abs(motor.position.y+19.2-h)<.04,'Hamer Hall landing '+motor.position.toArray())
}
const galleryWalk=[[490.2,-222],[490.2,-241],[484,-241],[484,-207],[490,-201],
  [490,-166],[474,-166],[474,-126],[463,-126],[463,-53],[460.2,-51],[460.2,-45],[457.7,-43],
  [457.7,-23],[453.5,-22],[453.5,-3]].map(([x,z],i,path)=>[x,z,i>0&&i<path.length-1?5.8:0])
for(const path of [galleryWalk,[[469,-183],[507,-183]],[[448,-80.5],[536,-80.5]],[[505,-172],[504,-7]]]){
  const a=rise(...path[0])-19.2,b=rise(...path.at(-1))-19.2
  followPath(path,a,b)
  followPath(path.slice().reverse(),b,a)
}
for(const [x,y,z] of [[524,47,-45],[524,32,-104],[431,7,-25]]){
  motor.reset([x,y,z])
  motor.velocity.set(22,0,0)
  let attached=0
  for(let i=1;i<=50;i++){
    motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},-Math.PI/2)
    if(motor.action.mode==='swing'&&motor.action.anchor)attached++
  }
  assert.ok(attached>10,'Southgate swing '+[x,y,z,attached])
}
console.log('Hamer Hall gallery, Southgate footbridge, underpass, atrium and swing approaches checked')
assert.equal(land(394,4),'swim')
assert.equal(land(405,4),'ground')
assert.ok(Math.abs(motor.position.y+21.54)<.025)
console.log('Evan Walker Bridge, Ponyfish stairs, island floor and adjacent water checked')
for(const path of [
  [[350.4,-41],[350.4,-60],...Array.from({length:11},(_,i)=>[bank(-80-i*20,0)-2.6,-80-i*20]),[386,-285],[392,-305],[396,-317]],
  [[351,-104],[351,-126,.85],[351.8,-144,.85],[355,-155,.85],[356,-185,.85],
    [356,-235,.85],[357,-248],[359,-262],[364,-272],[282,-272]]
]){
  followPath(path,-19.2,-19.2)
  followPath(path.slice().reverse(),-19.2,-19.2)
}
console.log('Flinders Walk under Princes Bridge and both Arbory ramps checked')
{
  const point=(x,z)=>[382+(x-.19*z)/Math.hypot(1,.19),-163+(z+.19*x)/Math.hypot(1,.19)]
  const path=[point(-20.4,0),point(-6,0),point(0,0),point(0,16.5),point(4.85,16.5),
    point(4.85,5),point(0,4.6),point(0,-12)]
  followPath(path,-19.2,-17.64)
  followPath(path.slice().reverse(),-17.64,-19.2)
  for(const x of [-4.5,4.5]){
    const aisle=[point(0,-33),point(0,-15),point(x,-15),point(x,0),point(0,0),point(0,33)]
    followPath(aisle,-21.34,-21.34)
  }
  assert.equal(land(...point(10,0)),'swim')
  assert.equal(land(...point(-12,8)),'swim')
  assert.equal(land(...point(0,-6)),'ground')
  assert.ok(Math.abs(motor.position.y+17.64)<.025)
}
console.log('Afloat gangway, terrace stairs, lower aisles and adjacent water checked')


assert.equal(rise(450,-298),0)
assert.equal(roadElevation(450,-298),5)
assert.ok(rise(1050,-550)>15,'gardens hill')
for(const [from,to] of [[304,1080],[1080,304]]){
  const dir=Math.sign(to-from),z=-287
  motor.reset([from,-19.19+roadElevation(from,z),z])
  for(let i=1;i<9000&&dir*(to-motor.position.x)>1;i++){
    motor.step(i/60,1/60,{y:1},-dir*Math.PI/2)
    const p=motor.position
    assert.ok(Math.abs(p.y+19.2-roadElevation(p.x,p.z))<.12,'bridge foot contact '+p.toArray())
  }
  assert.ok(Math.abs(motor.position.x-to)<1.1,'Princes Bridge ramp '+motor.position.toArray())
}
motor.reset([499,-19.19,-310])
for(let j=1;j<450&&motor.position.z< -282;j++)motor.step(j/60,1/60,{y:1},Math.PI)
assert.ok(motor.position.z>=-282&&Math.abs(motor.position.y+19.2)<.04,'below deck '+motor.position.toArray())
for(const {name,x,z,top,yaw,perch=[0,0]} of towers){
  const high=rise(x,z)+top
  const [u,v]=perch
  const mesh=scene.getObjectByName(name)
  assert.ok(mesh,name)
  mesh.geometry.computeBoundingBox()
  assert.ok(Math.abs(mesh.geometry.boundingBox.max.y-(high-19.2))<.5,name)
  motor.reset([x+u*Math.cos(yaw)+v*Math.sin(yaw),high-15,z-u*Math.sin(yaw)+v*Math.cos(yaw)])
  for(let i=1;i<=120;i++)motor.step(i/60,1/60)
  assert.equal(motor.action.mode,'ground',name)
  assert.ok(Math.abs(motor.position.y-(high-19.2))<.1,name)
}
assert.equal(shapes.filter(s=>s.tag==='kiosk').length,5)
for(const dir of [1,-1]){
  const start=dir===1?883:958
  motor.reset([319,-19.18,start])
  for(let i=1;i<1100&&dir*(motor.position.z-start)<75;i++){
    motor.step(i/60,1/60,{y:1},dir===1?Math.PI:0)
    assert.ok(Math.abs(motor.position.y+19.2)<.04,'North Wharf lane floor')
  }
  assert.ok(dir*(motor.position.z-start)>=75,'North Wharf passage '+motor.position.toArray())
}
console.log('Southbank and North Wharf rooftops, passage and promenade kiosks checked')

assert.equal(rise(610,84),1)
assert.equal(rise(522,515),0)
for(const dir of [1,-1]){
  const [x,z,a,b]=dir===1?[334,94,426,278]:[426,278,334,94]
  motor.reset([x,-19.18,z])
  const yaw=Math.atan2(x-a,z-b)
  for(let i=1;i<3000&&Math.hypot(a-motor.position.x,b-motor.position.z)>.8;i++){
    motor.step(i/60,1/60,{y:1},yaw)
    assert.notEqual(motor.action.mode,'swim')
  }
  assert.ok(Math.hypot(a-motor.position.x,b-motor.position.z)<1,'Sandridge '+motor.position.toArray())
}
motor.reset([444+Math.sin(-.84)*2,-19.18,265+Math.cos(-.84)*2])
for(let i=1;i<180&&motor.position.y< -15.65;i++)motor.step(i/60,1/60,{y:1},-.84)
assert.ok(Math.abs(motor.position.y+15.6)<.08,'Red Stair '+motor.position.toArray())
for(const dir of [1,-1]){
  const start=dir===1?300:830,end=1130-start
  motor.reset([bank(start,1)+5,-19.18,start])
  for(let i=1;i<6000&&dir*(end-motor.position.z)>1;i++){
    const {x,z}=motor.position
    const target=z+dir*2
    motor.step(i/60,1/60,{y:1},Math.atan2(x-bank(target,1)-5,z-target))
    assert.notEqual(motor.action.mode,'swim')
  }
  assert.ok(Math.abs(motor.position.z-end)<1.1,'Crown promenade '+motor.position.toArray())
}
const forms=scene.getObjectsByProperty('name','Sandridge moving sculpture')
assert.equal(forms.length,9)
ctx.advance(0)
const startForms=forms.map(m=>m.position.clone())
ctx.advance(225)
forms.forEach((m,i)=>assert.ok(m.position.distanceTo(startForms[i])>.01))
ctx.advance(900)
forms.forEach((m,i)=>assert.ok(m.position.distanceTo(startForms[i])<.001))
assert.equal(shapes.filter(s=>s.tag==='beacon').length,8)
const flames=scene.getObjectByName('Crown evening display')
ctx.u.dusk={value:1}
ctx.advance(2)
assert.ok(flames.visible)
flames.geometry.computeBoundingBox()
assert.ok(flames.geometry.boundingBox.max.y> -5)
assert.ok(flames.geometry.attributes.position.array.every(Number.isFinite))
{
  // Centres picked from the 2020 orthophoto, with allowance for the
  // small offset to the projected 2018 cloud and the height of the caps.
  const sites=[[439.3,422.7],[454.3,488.3],[465.3,537.7],[474.7,578.3],
    [486,627.7],[502.8,701.6],[514,750.4],[521.6,783.4]]
  const towers=shapes.filter(s=>s.tag==='beacon')
  const p=flames.geometry.attributes.position
  for(const [i,[x,z]] of sites.entries()){
    const base=towers.find(s=>Math.hypot(s.x-x,s.z-z)<2)
    assert.ok(base,'Crown tower '+i)
    ctx.advance(.42*i+1.3)
    let foot=false,tip=false,count=0
    for(let j=0;j<p.count;j++){
      const r=Math.hypot(p.getX(j)-base.x,p.getZ(j)-base.z)
      if(r>5)continue
      const h=p.getY(j)-(base.y+base.h/2)
      if(h>=0&&h<.08&&r<.35)foot=true
      if(h>6)tip=true
      count++
    }
    assert.ok(foot&&tip&&count>90,'flame rooted on Crown tower '+i)
  }
  console.log('All eight Crown fire caps and staggered plume heights checked')
}
ctx.advance(10)
assert.ok(!flames.visible)
ctx.u.dusk.value=0
ctx.advance(1)
assert.ok(!flames.visible)
console.log('Sandridge crossings, sculptures, Red Stair and Crown display checked')
const landings=[
  [261.5,-258,39],[149.2,-336.6,93.2],[281,-399,22.5],
  [527,-241,18.8],[679,-228,162],[818,-222,19.5],
  [-634.5,-402,43.5],[-633,-208,84],[-737,-329,23.9],
  [-620.46,-110.74,211],
  [-236,-1036,25.1],[-5,-1035,20],[-324,-972,21.5],[-165,-974,37.1],[-117,900,17.6],
  [25,362,148.3],
  [-252,-86,53.1],[-321,-150.5,44],[-296,-201,29],
  [-212,-131,14],[-25,-130,29],[-19.72,-320.09,34],
  [-20.5,-277.5,59.6],[103.75,-393,41],[-23,-382.5,22.8],
  [31,-325,9.76],[31,-363.5,59.5],
  [-55,-267,43],[135.5,-271,49.5],[206,-260,10.5],[170,-268,8.44],[-724,-270,14],
  [489,-147,30.5],[581,-104,106.5],[580,-45,131.5],[512,-26,84.5],[-651,424,11.6],[-631.33,358.8,14.5],[-631.3,339,4.17],[327,570,15],[-416.1,-698,16.5],[-369.35,-996.32,3.795],
  [...parkPoint(-86,-80),16.1],[1040.58,-1038.33,26.2],[910.62,-1013.64,19.25],
  [...parkPoint(-144,55),.5],[...parkPoint(-72,153),.5],[...parkPoint(-182,105),.5],
  [262,190,6.124],[194.5,347.9,17.5],[-185,-161,37.7],[441.58,-607.03,11.5],
  [403.41,832.87,9],[433.16,924.19,51.1],[596.07,794.05,36],[-251,-1119,8.6]
]
assert.equal(landings.length,precinct.length)
for(const [i,[x,z,roof]] of landings.entries()){
  const name=precinct[i].name,dy=rise(...(precinct[i].entry??precinct[i].at))
  assert.ok(scene.getObjectByName(name),name)
  motor.reset([x,dy+roof-15,z])
  for(let j=1;j<=120;j++)motor.step(j/60,1/60)
  assert.equal(motor.action.mode,'ground',name)
  assert.ok(Math.abs(motor.position.y-(dy+roof-19.2))<.1,name)
}
// Enter through the roof opening, land on the court, then swing out.
motor.reset([1003,19,-1060])
for(let i=1;i<=240;i++)motor.step(i/60,1/60)
assert.equal(motor.action.mode,'ground')
assert.ok(Math.abs(motor.position.y+18.7)<.02)
for(const yaw of [-1.6,1.6]){
  motor.reset([1000-3*Math.sign(yaw),-18.69,-1060])
  let frames=0,peak=-20
  for(let i=1;i<=280;i++){
    motor.step(i/60,1/60,{y:1,run:true,grip:i>=12&&i<49,gripDown:i===12,jump:i===5},yaw)
    if(motor.action.mode==='swing')frames++
    peak=Math.max(peak,motor.position.y)
  }
  assert.ok(frames>30&&peak>10&&Math.abs(motor.position.x-1000)>65,'arena exit '+[yaw,frames,peak,motor.position.x])
}
for(const route of [...courtWalks,shelterLine.slice(0,4),[[1091.58,-1038.3],[1068.97,-995.96]]]){
  followPath(route,-19.2,-19.2)
  followPath(route.slice().reverse(),-19.2,-19.2)
}
for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
  const route=[-28,0,28].map(d=>parkPoint(-124+d*Math.cos(a),-10+d*Math.sin(a)))
  followPath(route,-19.2,-19.2)
}
console.log("Garden Square approaches and both grass diameters checked")
for(const [u,v,side] of [[-147,55,1],[-75,153,-1]]){
  const path=[37,25,17,7].map(d=>parkPoint(u+d*side,v))
  followPath(path,-19.2,-18.7)
  followPath(path.reverse(),-18.7,-19.2)
}
for(const [,u,v] of westernBanks){
  const path=[15.4,8,-8,-15.4].map(d=>parkPoint(u+1.2,v+d))
  followPath(path,-19.2,-19.2)
  followPath(path.reverse(),-19.2,-19.2)
  const [x,z]=parkPoint(u,v)
  assert.ok(at(x,-18.45,z).some(s=>s.h===.94))
}
console.log('Both show court tunnels and ten Western Courts entrances checked')
console.log('Melbourne Park court, two swing exits and both entrance plazas checked')
assert.equal(land(305,-361),'ground')
assert.equal(at(305,-18.9,-361).length,0,'square remains open')
assert.ok(Math.abs(motor.position.y+19.2)<.01,'square deck at grade')
{
  const start=[[219.1,-169],[219.1,-153.5],[230,-153.5],[256,-153.5],[258,-153.5],[278,-153.5]]
  for(const u of platformCentres){
    const path=[...start,[u,-153.5],[u,-172]]
    followPath(path,-19.2,-25.44)
    followPath(path.reverse(),-25.44,-19.2)
  }
  console.log('Campbell Arcade, Degraves subway and five island stairs checked')
}
for(const z of [-155.6,-153.5,-151.4]){
  for(const x of trackCentres.slice(0,5)){
    assert.ok(Math.abs(rise(x,z)+11.52)<.01)
    assert.ok(at(x,-19.2-7.45-.1,z).some(s=>s.tag==='bridge'&&Math.abs(geo.top(s,x,z)+19.2+7.45)<.01))
  }
  for(const x of [219.1,223,232,241]){
    assert.ok(at(x,-19.3,z).some(s=>Math.abs(geo.top(s,x,z)+19.2)<.01),'Flinders deck')
    assert.ok(Math.abs(rise(x,z)+5.28)<.01)
  }
}
for(const x of [221.7,242]){
  followPath([[x,-163],[x,-144]],-19.2,-19.2)
  followPath([[x,-144],[x,-163]],-19.2,-19.2)
}
{
  const station=scene.getObjectByName('Flinders Street Station')
  const down=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  function tread(x,z){
    const feet=rise(x,z)-19.2
    down.ray.origin.set(x,feet+1.4,z)
    const hit=down.intersectObject(station)[0]
    assert.ok(hit&&Math.abs(hit.point.y-feet)<.18,'Degraves tread '+[x,z,hit?.point.y,feet])
  }
  for(let i=0;i<32;i++){
    tread(219.1,-167.4+11.4*(i+.5)/32)
    for(const x of platformCentres)tread(x,-169+13*(i+.5)/32)
  }
  for(let i=0;i<38;i++)tread(260+16*(i+.5)/38,-153.5)
}
for(const x of platformCentres){
  const bay=x<310?298.45:333.55
  const way=[[bay,-282.3],[bay,-272],[x+1.24,-272],[x+1.24,-246],[x+1.24,-172]]
  followPath(way,-19.2,-19.2+platformLevel)
  followPath(way.reverse(),-19.2+platformLevel,-19.2)
  assert.equal(at(x+1.24,-19.2+platformLevel+1.5,-203).length,0,'platform has clearance')
}
for(const x of [0,...ramps]){
  const z=x?-67.45:-64.55
  const route=[[243,z],[252,z],[272,z,passage],[x||339.3,z,passage]]
  if(x)route.push([x,-72],[x,-98],[x+1.92,-103],[x+1.92,-167])
  else route.push([339.3,-62],[339.3,-46],[341,-43],[365,-38])
  for(const dir of [1,-1]){
    const end=x?-19.2+platformLevel:-19.2
    followPath(dir>0?route:route.slice().reverse(),dir>0?-19.2:end,dir>0?end:-19.2)
  }
}
for(const x of trackCentres.filter(x=>x<342)){
  const route=[[x,-56],[x,-76]]
  const level=d=>-19.2+stationGrade(d)
  followPath(route,level(56),level(76))
  followPath(route.reverse(),level(76),level(56))
}
const toTurn=[[365,-38],[347.5,-41.5],[347.5,-46],[347.5,-108],[347.5,-112,riverLanding],[344.5,-112,riverLanding]]
for(const [path,end] of [
  [[...toTurn,[344.5,-68,passage],[344.5,-64.55,passage],[331,-64.55],[272,-64.55],[243,-64.55]],-19.2],
  [[...toTurn,[341.2,-112],[341.2,-170]],-19.2+platformLevel]
]){
  followPath(path,-19.2,end)
  followPath(path.slice().reverse(),end,-19.2)
}
for(const [a,c,points] of riverRamps){
  for(let i=1;i<points.length;i++){
    const [d,y]=points[i-1],[e,h]=points[i]
    assert.ok(Math.abs(h-y)/(e-d)<.072,'river ramp pitch')
    for(const x of [a+.75,(a+c)/2,c-.75]){
      const z=-(d+e)/2
      assert.ok(Math.abs(rise(x,z)-(y+h)/2)<.001,'river ramp contact')
      assert.equal(at(x,-19.2+(y+h)/2+.5,z).length,0,'ramp clearance')
    }
  }
}
const west=[[350,-41],[347,-36],...Array.from({length:12},(_,i)=>[bank(10*i-26,0)-2.3,10*i-26]),[334,94],[357,140]]
for(const path of [west,west.slice().reverse()])followPath(path,-19.2,-19.2)
console.log('Evan Walker Bridge ramp, platform 10 landing and western walk to Sandridge checked')
for(const path of [
  [[244,190],[320,190]],[[244,196],[320,196]],
  [[244,190],[267.5,190],[267.5,196],[285.5,196],[285.5,190],[303.5,190],[303.5,196],[320,196]],
  [[249.6,151],[255.6,255]],[[320.6,154],[313.6,253]],
  [[334,94],[330,122],[325.3,152],[320.7,209],[316,260],[312,295]]
]){
  followPath(path,-19.2,-19.2)
  followPath(path.slice().reverse(),-19.2,-19.2)
}
const bananaDock=[[318,256],[322,256],[329.9,256.34],[330.9,238.4],[331.8,230.3],[332.2,227],[335.4,166]]
const bananaSpur=[[317,261.2],[321,261.2],[329,261.54],[327.4,273.9]]
for(const way of [bananaDock,bananaSpur]){
  followPath(way,-19.2,-21.34)
  followPath(way.slice().reverse(),-21.34,-19.2)
}
for(let i=0;i<7;i++){
  const z=170+10*i,x=335.5-(z-165)*.067
  const way=[[x,z],[x+9.7,z+.57]]
  followPath(way,-21.34,-21.34)
  followPath(way.reverse(),-21.34,-21.34)
  if(i<6)assert.equal(land(x+6,z+5),'swim')
}
console.log('Banana Alley vaults, both jetty gangways, seven finger piers and open water checked')
// Cross the Flinders Street frontage and turn into the Customs House portico.
const customsWalk=[[216,324,0],[216,347.9,0],[210.3,347.9,0],[210.3,355,0]]
followPath(customsWalk,-19.2,-19.2)
followPath([...customsWalk].reverse(),-19.2,-19.2)
const entranceRay=new Raycaster(new Vector3(243,-18.2,-64.55),new Vector3(1,0,0),0,9)
assert.equal(entranceRay.intersectObject(scene.getObjectByName('Flinders Street Station')).length,0,'clock tower doorway')
const vaultDetail=scene.getObjectByName('Banana Alley Vaults vault details')
for(const [x,y,z,visible] of [[242,-17,193,true],[341,-20,180,true],[90,230,558,false]]){
  const saved=ctx.camera
  ctx.camera=new PerspectiveCamera()
  ctx.camera.position.set(x,y,z)
  ctx.advance(0)
  assert.equal(vaultDetail.visible,visible,'Banana Alley detail range')
  ctx.camera=saved
}
const subwayDetail=scene.getObjectByName('Flinders Street Station subway details')
for(const [position,visible] of [[[302,-24,-65],true],[[92,211,552],false]]){
  const saved=ctx.camera
  ctx.camera=new PerspectiveCamera()
  ctx.camera.position.set(...position)
  ctx.advance(0)
  assert.equal(subwayDetail.visible,visible)
  ctx.camera=saved
}
console.log('Elizabeth Street subway, Evan Walker Bridge and four platform ramps checked')
followPath([[364,-272],[282,-272]],-19.2,-19.2)
followPath([[282,-272],[364,-272]],-19.2,-19.2)
assert.ok(at(305,-19.5,-361).some(s=>s.tag==='bridge'),'walkable Fed Square deck')
assert.equal(rise(305,-361),stationLevel)

// The dry station, tunnel and cutting lie below the Yarra plane.
const eye=new PerspectiveCamera(50,1.6,.1,4000)
const stationLens=createLens(eye,motor,ctx)
for(const [x,z,y] of [[344.5,-80,rise(344.5,-80)],[347.5,-105,rise(347.5,-105)],[302,-64.55,passage],[288.3,-172,platformLevel],[310,-383,stationLevel],[302,-572,rise(302,-572)]]){
  motor.reset([x,-19.2+y,z])
  stationLens.reset({yaw:z===-64.55?-Math.PI/2:0,pitch:.03,zoom:5})
  for(let i=1;i<=45;i++){
    motor.step(i/60,1/60)
    stationLens.update(1/60)
  }
  assert.equal(motor.action.mode,'ground')
  const chest=motor.position.clone()
  chest.y+=1
  assert.ok(Math.abs(chest.project(eye).y)<.6,'rail camera lost player '+[x,z,eye.position.y])
  // On the upper run the player's feet are below water level while the
  // lens is above it. The lens must follow the player through that plane.
  assert.ok(Math.abs(eye.position.y-motor.position.y-1.506)<.06,'rail camera lost its normal height')
  if(z===-105)assert.ok(motor.position.y< -22.2&&eye.position.y> -22.2,'ramp camera transition')
  else assert.ok(eye.position.y< -22.2,'rail camera stuck at waterline')
}
{
  const yaw=-3*Math.PI/4,c=Math.cos(yaw),s=Math.sin(yaw)
  const point=(u,d)=>[257+c*u+s*d,-262.5-s*u+c*d]
  for(const u of [-5,0,5]){
    const path=[point(u,13),point(u,6.98)]
    followPath(path,-19.2,-18.12)
    followPath(path.reverse(),-18.12,-19.2)
  }
}
console.log('Three approaches to the Flinders Street departure clocks and back checked')
console.log('Flinders Street precinct roofs, platform clearance and square checked')

for(let x=527;x<=1070;x+=2){
  assert.equal(at(x,-18.8+rise(x,-298),-298).length,0,'St Kilda Road blocked at '+x)
}
assert.equal(at(818,-18.8+rise(818,-255),-255).length,0,'NGV arch clearance')
assert.ok(at(818,-18.8+rise(818,-249),-249).length,'NGV waterwall')
assert.ok(at(679,105,-228).some(s=>s.grip),'spire grip')
assert.ok(scene.getObjectByName('Yarra park trees'))
console.log('Arts Precinct roofs, gallery entrance, spire and St Kilda Road checked')
assert.ok(scene.getObjectByName('Greater Melbourne skyline'))
// Verify the submitted road triangles independently of the ground solver.
const road=scene.getObjectByName('Graded roads')
road.material.side=DoubleSide
const probe=new Raycaster(new Vector3(),new Vector3(0,-1,0))
const mallFixtures=scene.getObjectByName('Bourke Street Mall furniture')
assert.equal(mallSurvey.items.length,152)
for(const [x,z,kind,length] of mallSurvey.items){
  probe.ray.origin.set(x,-16,kind==='bins'?z+.34:z)
  const hit=probe.intersectObject(mallFixtures)[0]
  assert.ok(hit&&hit.point.y> -18.61,'Mall fixture '+[kind,x,z])
  assert.ok(Math.abs(x+232)>=5&&Math.abs(x+232)<=9.7,'Mall aisle '+[x,z])
  assert.ok(!boarding.some(p=>Math.abs(p.x-x)<2.1&&Math.abs(p.z-z)<p.length/2+2+length/2),'Mall platform '+[x,z])
}
const [purseX,purseZ]=mallSurvey.purse
probe.ray.origin.set(purseX,-16,purseZ)
const purseTop=probe.intersectObject(scene.getObjectByName('The Public Purse'))[0]
motor.reset([purseX,-16,purseZ])
for(let j=1;j<=90;j++)motor.step(j/60,1/60)
assert.ok(purseTop&&Math.abs(purseTop.point.y-motor.position.y)<.085,'Public Purse landing '+motor.position.toArray())
for(const x of [purseX-1.45,purseX+1.45])followPath([[x,-94],[x,-88]],-19.2,-19.2)
console.log('Bourke Street inventory, boarding clearance and Public Purse landing checked')
for(const [x,z] of [[304,412],[309,413],[306,400]]){
  probe.ray.origin.set(x,0,z)
  assert.equal(probe.intersectObject(road).length,0,"William Street beyond Flinders "+[x,z])
}
const cp=scene.getObjectByName('Centrepiece')
for(const [u,v,h] of [[-86,-80,16.1],[-72,-86,16.1],[-116,-77,16.1],[-132,-74,7.8]]){
  const [x,z]=parkPoint(u,v),y=h-19.2
  probe.ray.origin.set(x,42,z)
  const hit=probe.intersectObject(cp)[0]
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'Centrepiece roof '+[x,z])
  assert.ok(Math.abs(motor.position.y-y)<.04,'Centrepiece landing '+[x,z])
}
for(const u of [-4.4,0,4.4]){
  const path=[-3,0,9.9,20.5,29].map(d=>terracePoint(d,u))
  followPath(path,-19.2,-13.8)
  followPath(path.reverse(),-13.8,-19.2)
}
const cpPath=[parkPoint(-99,-30),terracePoint(-2),terracePoint(10),terracePoint(38)]
followPath(cpPath,-19.2,-13.8)
followPath(cpPath.reverse(),-13.8,-19.2)
console.log('Centrepiece roof and Garden Square stairs checked')
for(const [name,points] of [
  ['Royal Arcade neighbours',[[-218.3,-145],[-218,-110],[-218,-89],[-199,-78.6]]],
  ['East mall frontages',[[-218.3,-201],[-218.3,-232],[-218.3,-264],[-205,-283]]]
])for(const [x,z] of points){
  const y=-19.2+4.31
  probe.ray.origin.set(x,y+1,z)
  // A support rod may cross the vertical ray above the awning.
  const hit=probe.intersectObject(scene.getObjectByName(name)).find(h=>h.face.normal.y>.99)
  assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'South mall awning '+[x,z])
  motor.reset([x,y+1,z])
  for(let j=1;j<=75;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'South mall awning landing '+[x,z])
}
for(const [x,z,h] of [[-204,-144,39.5],[-210,-145,34.5],[-205,-84,40],[-180,-94,47],[-206,-109,17.5],[-205,-118,13],
  [-209,-207,42.4],[-202,-207,37.8],[-207,-198,31],[-210,-223,15],
  [-208,-246,10.5],[-209,-267,28.5],[-211,-276,26],[-215,-267,23.5]]){
  motor.reset([x,h-17.2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-h+19.2)<.04,'South mall roof '+[x,z,motor.position.y])
}
for(const path of [[[-221,-149],[-221,-81]],[[-218,-76],[-179,-76]],
  [[-221,-193],[-221,-279]],[[-219,-285],[-185,-285]]]){
  followPath(path,-19.2,-19.2)
  followPath(path.reverse(),-19.2,-19.2)
}
console.log('South mall fourteen roofs, eight awnings and both corners checked')
const petition=scene.getObjectByName('Great Petition')
for(const d of [-8.25,.4,2.25,7.9]){
  const [x,z]=petitionPoint(d)
  probe.ray.origin.set(x,15,z)
  const hit=probe.intersectObject(petition)[0]
  motor.reset([x,hit.point.y+1.54,z])
  for(let i=1;i<=90;i++)motor.step(i/60,1/60)
  assert.ok(Math.abs(hit.point.y-motor.position.y)<.055,'Great Petition landing '+d)
}
for(const r of [[[-165.2,-1155.8],[-158.45,-1177.2]],...[-1,1].map(s=>[-11,0,11].map(d=>petitionPoint(d,s*2.6)))]){
  followPath(r,4.8,4.8)
  followPath(r.slice().reverse(),4.8,4.8)
}
console.log('Burston Reserve return walks and Great Petition landings checked')
const lawn=scene.getObjectByName('Western Courts')
for(const [u,v] of [[-124,-10],[-112,-11],[-136,-9],[-123,3],[-125,-23]]){
  const [x,z]=parkPoint(u,v)
  probe.ray.origin.set(x,-18,z)
  const surface=probe.intersectObject(lawn)[0]
  assert.ok(surface&&Math.abs(surface.point.y+19.131)<.001,'Garden Square grass '+[x,z])
}
const treeMeshes=scene.children.filter(m=>m.name==='Melbourne street trees')
const posts=signalPosts(avenues,crossings)
assert.equal(posts.length,148)
const signalMesh=scene.getObjectByName('CBD signal posts')
const faceRay=new Raycaster(new Vector3(),new Vector3())
const codes=new Set()
signalLights({signal(x,y,z,dx,dz,sx,sz){
  const key=[x,z,dx,dz].join()
  assert.ok(!codes.has(key),'duplicate signal '+key)
  codes.add(key)
  assert.ok(Math.abs(x-sx)>=9.7&&Math.abs(z-sz)>=9.7,'signal outside traffic')
  faceRay.ray.direction.set(-dx,0,-dz)
  for(const h of [-.32,0,.32]){
    faceRay.ray.origin.set(x+.4*dx,y+h,z+.4*dz)
    const hit=faceRay.intersectObject(signalMesh)[0]
    assert.ok(hit&&Math.abs(hit.distance-.413)<.006,'signal lens '+[x,z,h])
  }
}},posts)
assert.equal(codes.size,296)
console.log('Hoddle Grid signal posts and 888 lens positions checked')
assert.equal(treeMeshes.length,30,"street tree tiles")
for(const mesh of treeMeshes){
  mesh.geometry.computeBoundingBox()
  const {min,max}=mesh.geometry.boundingBox
  assert.ok(max.x-min.x<426&&max.z-min.z<426,"street tree tile bounds")
}
// Trace the fork above the camera on both sides of the tram track.
for(const [line,z] of [[-232,-346.6],[-232,-399],[0,-430]]){
  const row=streetTrees.filter(([,s,r])=>r>=2.25&&Math.abs(s-z)<24)
    .map(p=>line?bourkeTree(...p):kerbTree(...p)).filter(p=>p&&Math.abs(p[0]-line)<14)
    .sort((a,b)=>Math.abs(a[1]-z)-Math.abs(b[1]-z))
  assert.ok(row.length,'missing avenue tree '+[line,z])
  const [u,v]=row[0]
  for(const dx of [-.85,.85]){
    const ground=rise(u+dx,v)-19.2
    probe.ray.origin.set(u+dx,ground+16,v)
    const leaves=probe.intersectObjects(treeMeshes)
    assert.ok(leaves.length&&leaves[0].point.y>ground+5,'avenue crown '+[u,v])
    assert.ok(leaves.every(hit=>hit.point.y>ground+2.8||hit.point.y<ground+.4),'low branch '+[u,v])
  }
}
for(const [x,z,median] of [...lonsdaleTrees,...russellTrees,...crossTrees]){
  if(!median)continue
  const y=rise(x+.5,z)-19.2+.125
  probe.ray.origin.set(x+.5,y+1,z)
  const hit=probe.intersectObjects(treeMeshes)[0]
  assert.ok(hit&&hit.point.y>y+.045&&hit.point.y<y+.135,'Street tree grate '+z)
}
console.log('Median grates and both traffic settings checked')
const westRoof=scene.getObjectByName('West Side Place')
for(const [x,z,h] of [[-510,833,266.5],[-551,817,205.4],[-498,747,237.5],[-549,742,230.6]]){
  const y=h+elevation(-524,z>784?818:750)-19.2
  probe.ray.origin.set(x,285,z)
  assert.ok(Math.abs(probe.intersectObject(westRoof)[0].point.y-y)<.02,'West Side roof '+x)
  assert.ok(at(x,y-.05,z).some(s=>s.grip),'West Side grip '+x)
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'West Side landing '+motor.position.toArray())
}
for(const [a,c] of [[-476,-572],[-572,-476]])
  followPath([[a,784],[c,784]],rise(a,784)-19.2,rise(c,784)-19.2)
console.log('Four West Side Place roof landings and both lane directions checked')
{
  const sculpture=scene.getObjectByName('Red Centre rods'),p=sculpture.geometry.attributes.position
  assert.ok(scene.getObjectByName('Federation Square furniture'))
  for(const [type,n] of [['security',55],['hoop',9],['recycle',1],['bin',2]])
    assert.equal(fedFurniture.items.filter(r=>r[2]===type).length,n)
  const fixtures=scene.getObjectByName('Federation Square furniture')
  fixtures.material.side=DoubleSide
  for(const [x,z,type] of fedFurniture.items)if(type==='security'){
    probe.ray.origin.set(x,0,z)
    const hit=probe.intersectObject(fixtures)[0]
    assert.ok(hit&&Math.abs(hit.point.y+19.2-roadElevation(x,z)-1.1)<.06,'Ramp bollard '+[x,z])
  }
  ctx.advance(0)
  const start=p.array.slice()
  ctx.advance(.76)
  assert.ok(p.array.some((v,i)=>Math.abs(v-start[i])>.08),'Red Centre wind')
  for(let i=0;i<p.count;i++)if(p.getY(i)<.3)assert.ok(Math.abs(p.getX(i)-start[3*i])<.001)
  assert.ok(at(384.8,-13,-361.7).some(s=>s.tag==='Red Centre'&&s.grip))
  for(const route of [[[377,-358],[382,-358],[389,-358],[389,-366],[378,-366]],
    [[351,-315],[363,-315]]])
    for(const path of [route,route.slice().reverse()])followPath(path,-19.2,-19.2)
  const aisle=[[306,-309.4],[344,-309.4],[373,-309.4]]
  const top=roadElevation(...aisle.at(-1))-19.2
  followPath(aisle,-19.2,top)
  followPath(aisle.reverse(),top,-19.2)
}
console.log('Red Centre wind, terrace walks and Swanston bollard and bike aisles checked')
const riverPavilions=scene.getObjectByName('Federation Square')
for(const [x,z,h] of [[358.5,-346,18.3],[363.25,-334,14.3],[371.75,-355.5,11.6],
  [354,-354.25,7.9],[349,-325.5,5.4],[368.5,-429.75,25.9],[363.75,-411.75,20.4],[373.5,-403.25,16]]){
  const y=h-19.2
  probe.ray.origin.set(x,36,z)
  const hit=probe.intersectObject(riverPavilions)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'Fed roof '+[x,z,hit?.point.y,y])
  assert.ok(at(x,y-.05,z).some(s=>s.grip),'Fed grip '+[x,z])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Fed landing '+motor.position.toArray())
}
for(const path of [[[330,-319],[330,-367],[382,-370]],[[382,-370],[330,-367],[330,-319]]])
  followPath(path,-19.2,-19.2)
console.log('Federation Square eight pavilion landings and both directions across the deck checked')
const parliamentRoof=scene.getObjectByName('Parliament House')
for(const [x,z,h] of [[-251.6,-1098,25.6],[-223.6,-1096,25.7],[-245,-1090,25.6],
  [-237,-1095,22],[-277,-1101,18.7],[-262,-1093,18.7],[-215,-1092,10.2]]){
  const y=rise(-236,-1053)-19.2+h
  probe.ray.origin.set(x,45,z)
  const hit=probe.intersectObject(parliamentRoof)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.12,'Library roof '+[x,z,hit?.point.y,y])
  assert.ok(at(x,y-.07,z).some(s=>s.grip),'Library grip '+[x,z])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Library landing '+motor.position.toArray())
}
const eastYard=[[-190,-1087],[-209,-1087],[-209,-1107.6],[-269,-1107.6]]
for(const path of [eastYard,eastYard.slice().reverse()])followPath(path,4.8,4.8)
console.log('Parliament library pavilions, eastern roof landings and south service yard checked')
const annexeY=rise(-251,-1119)-19.2
const gardenPath=[[-265,-1174],[-273,-1164],[-279,-1152],[-276,-1139],[-273,-1123],
  [-267,-1118],[-255,-1119],[-242,-1117],[-230,-1119],[-226,-1125],
  [-229,-1140],[-228,-1150],[-230,-1160]]
for(const [route,h] of [[gardenPath,8.6],[[[-251,-1162],[-251,-1130]],0]]){
  const y=annexeY+h
  for(const path of [route,route.slice().reverse()])followPath(path.map(([x,z])=>[x,z,y+19.2]),y,y)
}
for(const [x,z,h] of [[-278,-1114,13.5],[-279,-1118,12.7],[-279,-1152,8.6],[-229,-1140,8.6]]){
  const y=annexeY+h
  probe.ray.origin.set(x,48,z)
  const hit=probe.intersectObject(scene.getObjectByName('Members Annexe'))[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.05,'Annexe visible landing '+[x,z,hit?.point.y,y])
  assert.ok(at(x,y-.05,z).some(s=>s.grip),'Annexe grip '+[x,z])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Annexe roof '+motor.position.toArray())
}
console.log('Members Annexe roof garden, courtyard and both stair towers checked')
const upperRoof=scene.getObjectByName('Upper West Side')
for(const [x,z,h] of [[-425,779,153],[-410,781,150.7],[-435,790,145],[-440,783,139.5],
  [-425,737,148.2],[-433,748,140.1],[-389,828,124],[-388,816,122.1],[-371,835,117.4],
  [-390,735,82.7],[-379,735,80.9],[-375,727,76.8],[-410,761,16.6],[-412,798,16.6]]){
  const y=h-19.2+elevation(-406,777)
  probe.ray.origin.set(x,200,z)
  const hit=probe.intersectObject(upperRoof)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'Upper West roof '+[x,z])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Upper West grip '+[x,z])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Upper West landing '+[x,z])
}
for(const path of [[[-425,764],[-402,764],[-383,764],[-383,794]],[[-445,798],[-397,798]]]){
  const y=elevation(-406,777)-19.2+16.6
  followPath(path,y,y)
  followPath(path.reverse(),y,y)
}
console.log('Upper West Side fourteen landings and both garden walks checked')
const sapphireRoof=scene.getObjectByName('Sapphire by the Gardens')
const sapphireY=elevation(-664,-818)-19.2
for(const [x,z,h] of [[-664,-839,213.2],[-664,-794,226.3],[-661,-818,169.6],[-661,-818,45]]){
  const y=sapphireY+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(sapphireRoof)[0].point.y-y)<.04,'Sapphire roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Sapphire grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Sapphire landing '+motor.position.toArray())
}
for(const h of [47,90,159])for(let x=-685;x<=-642;x++)
  assert.equal(at(x,sapphireY+h,-818).length,0,'Sapphire clearance '+[x,h])
console.log('Sapphire twin towers, podium and level 46 bridge checked')
const abodeRoof=scene.getObjectByName('Abode318')
const abodeY=elevation(-639,-554)-19.2
for(const [x,z,h] of [[-639,-554,188.5],[-648,-555,185.5],[-658,-553,179.5],[-619,-545,36.5]]){
  const y=abodeY+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(abodeRoof)[0].point.y-y)<.04,'Abode318 roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Abode318 grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Abode318 landing '+motor.position.toArray())
}
for(const path of [[[-660,-541],[-618,-541]],[[-618,-541],[-660,-541]]])
  followPath(path,elevation(...path[0])-19.2,elevation(...path[1])-19.2)
console.log('Abode318 podium, upper tiers and Russell frontage checked')
const squareRoof=scene.getObjectByName('Melbourne Square')
const squareY=elevation(992,333)-19.2
for(const [x,z,h] of [[977.43,313.70,231],[1006.89,348.09,180.4],[995,318,227.6],[1015,318,223.4],[1001,361,176.9],[1016,357,177.2],[988,364,177.2],[997,369,172.9],[1005,338,31.7],[953,322,14.7]]){
  const y=squareY+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(squareRoof)[0].point.y-y)<.04,'Melbourne Square roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Melbourne Square grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Melbourne Square landing '+motor.position.toArray())
}
console.log('Melbourne Square crowns, plant decks and podium checked')
const fragmentRoof=scene.getObjectByName('Architectural Fragment')
for(const u of [-1.65,0,1.35]){
  const x=-666.2+u,z=-305,y=elevation(-666.2,z)-19.2+.08+1.08-.43*u
  probe.ray.origin.set(x,y+2,z)
  const hit=probe.intersectObject(fragmentRoof)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.025,'Fragment stone '+[u,hit?.point.y,y])
  motor.reset([x,y+1,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.05,'Fragment landing '+motor.position.toArray())
}
for(const path of [[[-676,-308],[-655,-308]],[[-655,-308],[-676,-308]]])
  followPath(path,elevation(...path[0])-19.2,elevation(...path[1])-19.2)
console.log('Architectural Fragment sloped cornice and library pavement checked')
// Survey strip on the north-east corner of Bourke and Swanston.
{
  const [x,z,w,d,h,yaw]=buildingStrips.find(([x,z])=>x===-274&&z===-327.88)
  const tiles=scene.children.filter(m=>m.name==='Melbourne CBD')
  const y=elevation(x,z)-19.2
  const c=Math.cos(yaw),s=Math.sin(yaw)
  for(const [u,v,level] of [[1,0,ctx.low?1.28:1.298],[0,d/2-.12,.38],[w/2-.12,0,.38],[4,4,0]]){
    probe.ray.origin.set(x+c*u+s*v,y+h+3,z-s*u+c*v)
    const hit=probe.intersectObjects(tiles)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y-h-level)<.005,'Bourke rooftop '+[u,v,level,hit?.point.y])
  }
  probe.ray.direction.set(-c,0,s)
  probe.ray.origin.set(x+c*(w/2+1),y+h-.42,z-s*(w/2+1))
  const cap=probe.intersectObjects(tiles)[0]
  assert.ok(cap&&Math.abs(cap.distance-.885)<.005,'Bourke window cap '+cap?.distance)
  probe.ray.direction.set(0,-1,0)
}
console.log('Bourke Street window cap, coping, roof deck and plant grille checked')
const exhibitionMesh=scene.getObjectByName('Melbourne Exhibition Centre')
for(const [x,z,h] of [[548.5,889.58,18.945],[570,950,10.34],[544,905,10.46],[568,916,12.1],[603,918,24.4],[585,941,29.4],[645,994,21.7]]){
  const y=h-19.2
  probe.ray.origin.set(x,y+2,z)
  const hit=probe.intersectObject(exhibitionMesh)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.05,'Exhibition Centre roof '+[x,z,h,hit?.point.y])
  assert.ok(at(x,y-.08,z).some(s=>s.grip),'Exhibition Centre grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.055,'Exhibition Centre landing '+motor.position.toArray())
}
for(const route of [[[532,890],[543,890],[547,901],[557,918],[582,997]]]){
  followPath(route,-19.2,-19.2)
  followPath(route.reverse(),-19.2,-19.2)
}
console.log('Exhibition Centre blade, verandah, hall and riverside walk checked')
const fleetRoof=scene.getObjectByName('Olderfleet')
const fleetY=elevation(16,474)-19.2
for(const [x,z,h] of [[62,480,167.7],[54,468,163.3],[40,485,158],[89,472,150.1],[104,473,129.9],[21,489,38.5],[21,478,32],[19,458,28.9],[20.6,463.4,43.6]]){
  const y=fleetY+h
  probe.ray.origin.set(x,y+2,z)
  const hit=probe.intersectObject(fleetRoof)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'Olderfleet roof '+[x,z,h,hit?.point.y])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Olderfleet grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Olderfleet landing '+motor.position.toArray())
}
console.log('Olderfleet turret, three heritage roofs and five office terraces checked')
const forumRoof=scene.getObjectByName('Forum Melbourne')
const forumBase=-19.2+forumDatum
for(const [x,z,h] of [[188,-495,23],[165,-481,24.5],[165,-510,26],[208.6,-506.6,34.5],[211.6,-509.77,45.44],[218,-490,4.5]]){
  const y=forumBase+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(forumRoof)[0].point.y-y)<.04,'Forum roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Forum grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Forum landing '+motor.position.toArray())
}
console.log('Forum auditorium, rear roofs, clock finial and marquee checked')
const roof333=scene.getObjectByName('333 Collins Street')
const base333=-19.2
for(const [x,z,h] of [[48.8,40.48,127.28],[32,40,118.5],[28,35,111.5],[79,35,99.5],[94,40,81],[21,40,34.5],[106,40,31],[22,17,24.5]]){
  const y=base333+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(roof333)[0].point.y-y)<.04,'333 Collins roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'333 Collins grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'333 Collins landing '+motor.position.toArray())
}
console.log('333 Collins dome, drum, office setbacks and three lower roofs checked')
const railOffice=scene.getObjectByName('Grand Hotel Melbourne')
for(const [x,z,h] of [[116,896,38],[105,894,36],[163,895,36],[68,905,35.5],[165,905,35.5],[84,891,33],[60,913,33],[171,918,33],[116,925,9]]){
  const y=h-19.2
  probe.ray.origin.set(x,y+3,z)
  const top=probe.intersectObject(railOffice)[0]?.point.y
  assert.ok(Math.abs(top-y)<.04,'Railway offices '+[x,z,h,top])
  assert.ok(at(x,y-.09,z).some(s=>s.grip),'Hotel grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Hotel landing '+[x,z,h,motor.position.y])
}
console.log('Grand Hotel nine landings including both rear wings checked')
const rattlerMesh=scene.getObjectByName('Raising the Rattler Pole')
for(const dz of [-.84,0,.84]){
  const z=887.5+14.17*Math.sin(Math.PI/18)+dz
  const y=-19.45+14.17*Math.cos(Math.PI/18)-dz*Math.tan(Math.PI/18)
  probe.ray.origin.set(208.3,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(rattlerMesh)[0].point.y-y)<.04,'Rattler cab '+z)
  motor.reset([208.3,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.05,'Rattler landing '+motor.position.toArray()+' expected '+y)
}
for(const x of [205,211])followPath([[x,883],[x,893]],-19.2,-19.2)
console.log('Rattler tilted cab and both footpaths checked')
const metroTop=scene.getObjectByName('Crown Metropol')
const metroBase=-19.2
for(const [x,z,h] of [[796,823,99],[833,832,99],[856,829,94.5],[750,705,30],[762,721,30.5],[765,762,26],[730,754,22],[884,785,22],[810,844,15.5]]){
  const y=metroBase+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(metroTop)[0].point.y-y)<.04,'Metropol roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Metropol grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Metropol landing '+motor.position.toArray())
}
for(const x of [787,800,814]){
  probe.ray.origin.set(x,100,798)
  assert.equal(probe.intersectObject(metroTop).length,0,'Metropol court opening '+x)
  assert.equal(at(x,-18,798).filter(s=>!s.dynamic).length,0,'Metropol court collision '+x)
}
console.log('Metropol double plant roofs, curved tower, podium setbacks and open court checked')
const littleRoof=scene.getObjectByName('Little Bourke heritage row')
for(const [x,z,h] of [[-354.8,-447.77,9.38],[-354.8,-441.43,10],[-354.8,-435.4,10.5],[-346.24,-670.08,11.5],[-346.32,-675.73,11.5],[-346.42,-681.51,13.5]]){
  const y=-19.2+elevation(x,z)+h,u=x+Math.sign(x+350)*.66
  probe.ray.origin.set(u,y+3,z)
  const hit=probe.intersectObject(littleRoof)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'Little Bourke roof '+[x,z,h,hit?.point.y])
  assert.ok(at(u,y-.06,z).some(s=>s.grip),'Little Bourke grip '+[x,z,h])
  motor.reset([u,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Little Bourke landing '+motor.position.toArray())
}
for(const [x,z,end] of [[-353,-458,-429],[-348,-677,-666]]){
  const y=-19.2+elevation(x,z)
  followPath([[x,z],[x,end],[x,z]],y,y)
}
console.log('Mission Church ridge, five heritage roofs and both Little Bourke footways checked')
const roof80=scene.getObjectByName('80 Collins')
const ground80=elevation(-18,-720)-19.2
for(const [x,z,h] of [[-48,-720,189.1],[-30,-721,167],[-91,-718,183.6],[-82,-720,180.1],[-94,-728,175.7],[-72,-719,171.9],[-69,-704,10.2],[-29,-705,17],[-30,-718,13.8],[-31,-730,12.7]]){
  const y=ground80+h
  probe.ray.origin.set(x,y+2,z)
  const hit=probe.intersectObject(roof80)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'80 Collins roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'80 Collins grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'80 Collins landing '+motor.position.toArray())
}
assert.equal(at(-29,ground80+27,-705).length,0)
assert.ok(at(-29,ground80+29.5,-705).some(s=>s.grip))
console.log('80 Collins lantern clearance, octagon and all ten roof levels checked')
const placeRoof=scene.getObjectByName('Collins Place')
const placeGround=elevation(11,-837)-19.2
for(const [x,z,h] of [[45,-870,184.5],[27,-870,180.5],[36,-801,160.5],[20,-801,157],[78,-846,23.5],[21,-836,12.5]]){
  const y=placeGround+h
  probe.ray.origin.set(x,y+2,z)
  const hit=probe.intersectObject(placeRoof)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'Collins Place roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Collins Place grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Collins Place landing '+motor.position.toArray())
}
console.log('Collins Place hotel, office tower, plant rooms and podium landings checked')
for(const [a,c] of [[-900,-780],[-780,-900]]){
  followPath([[10,a],[10,c]],elevation(10,a)-19.2,elevation(10,c)-19.2)
}
{
  const mesh=scene.getObjectByName('Queen and Collins')
  for(const [x,z,h] of [[-86,127,161.8],[-69,139,161.8],[-85,147,87.5],[-103,149,39.5],
    [-60,145,33],[-25,121,33],[-28,131,11.4],[-29,143,21.2],[-39,133,8.2]]){
    const y=-19.2+rise(-14.3,132)+h
    probe.ray.origin.set(x,y+3,z)
    assert.ok(Math.abs(probe.intersectObject(mesh)[0].point.y-y)<.04,'Queen and Collins '+[x,z,h])
    assert.ok(at(x,y-.06,z).some(s=>s.grip),'Queen and Collins grip '+[x,z,h])
    motor.reset([x,y+2,z])
    for(let j=1;j<=90;j++)motor.step(j/60,1/60)
    assert.ok(Math.abs(motor.position.y-y)<.04,'Queen and Collins landing '+motor.position.toArray())
  }
  const path=[[-49.2,155],[-49.2,133],[-43.5,133]]
  const level=([x,z])=>rise(x,z)-19.2
  followPath(path,level(path[0]),level(path[2]))
  path.reverse()
  followPath(path,level(path[0]),level(path[2]))
}
console.log('Queen and Collins roofs, courtyard and Queen Street lane checked')
const roof530=scene.getObjectByName('530 Collins Street')
const base530=elevation(-18,590)-19.2
for(const [x,z,h] of [[-45,590,159.5],[-27,588,154.5],[-91,594,59.5],[-41,614,53],[-16,570,33.5],[-20,590,12.5],[-16.95,590,5.66]]){
  const y=base530+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(roof530)[0].point.y-y)<.04,'530 Collins roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'530 Collins grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'530 Collins landing '+motor.position.toArray())
}
console.log('530 Collins stepped tower, podium and entrance canopy checked')
const roof555=scene.getObjectByName('555 Collins Street')
const base555=-19.2
for(const [x,z,h] of [[31,664,144.8],[50,676,144.8],[23,666,134.1],[18,665,50.5],[60,648,40.6],[18,670,4.935]]){
  const y=base555+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(roof555)[0].point.y-y)<.04,'555 Collins roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'555 Collins grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'555 Collins landing '+motor.position.toArray())
}
console.log('555 Collins twin roof sections, podium and entrance canopy checked')
followPath([[10,670],[19.87,670],[10,670]],-19.2,-19.2)
const roof120=scene.getObjectByName('120 Collins Street')
const base120=elevation(-83,-606)-19.2
for(const [x,z,h] of [[-83.45,-605.75,265],[-81,-604,220],[-90,-605,217.1],[-72,-596,209.4],[-66,-606,202.9],[-102,-620,196.8],[-59,-622,88.4],[-58,-604,81.9],[-85,-583,64.8],[-108,-602,45.2],[-22,-606,15.7]]){
  const y=base120+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(roof120)[0].point.y-y)<.04,'120 Collins roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'120 Collins grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'120 Collins landing '+motor.position.toArray())
}
console.log('120 Collins setbacks, mast, plant and entrance roof checked')
const roof101=scene.getObjectByName('101 Collins Street')
const base101=elevation(64,-660)-19.2
for(const [x,z,h] of [[60.7,-659.9,260],[63.3,-659.9,248],[65.9,-659.9,254],[63.3,-657,224.235],[67.4,-656,200],[55,-660,194],[50,-660,186.5],[44,-660,183],[40,-660,170],[37,-660,131],[63,-630,124],[31,-660,35.5],[85,-703,30.5],[22,-666,19.5]]){
  const y=base101+h
  probe.ray.origin.set(x,y+3,z)
  assert.ok(Math.abs(probe.intersectObject(roof101)[0].point.y-y)<.04,'101 Collins roof '+[x,z,h])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'101 Collins grip '+[x,z,h])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'101 Collins landing '+motor.position.toArray())
}
console.log('101 Collins setbacks, mast, plant and entrance roof checked')
const aspireRoof=scene.getObjectByName('Aspire Melbourne')
for(const [x,z,h] of [[-600,666,213.7],[-604,666,210.2],[-612,668,206.9],
  [-600,677,206.9],[-617,664,41.2],[-606,649,34.2],[-586,665,34.2],[-587,678,30.1]]){
  const y=h-19.2+elevation(-602,666)
  probe.ray.origin.set(x,230,z)
  assert.ok(Math.abs(probe.intersectObject(aspireRoof)[0].point.y-y)<.04,'Aspire roof '+[x,z])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Aspire grip '+[x,z])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Aspire landing '+motor.position.toArray())
}
for(const path of [[[-620,645],[-584,645]],[[-584,645],[-620,645]]])
  followPath(path,elevation(...path[0])-19.2,elevation(...path[1])-19.2)
console.log('Aspire Melbourne six tiers and King Street frontage checked')
const freshRoof=scene.getObjectByName('Freshwater Place')
for(const [x,z,h] of [[523.29,321.82,204.5],[530.93,320.62,204.5],[525.89,330.74,197],
  [535.47,303.27,154.5],[520.35,300.95,39.5],[510.56,277.85,36],[558.02,332.74,16.5]]){
  const y=h-19.2
  probe.ray.origin.set(x,230,z)
  assert.ok(Math.abs(probe.intersectObject(freshRoof)[0].point.y-y)<.04,'Freshwater roof '+[x,z])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Freshwater grip '+[x,z])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Freshwater landing '+motor.position.toArray())
}
for(const path of [[[477,284],[491,325]],[[491,325],[477,284]]])followPath(path,-19.2,-19.2)
console.log('Freshwater Place six tiers and Queensbridge Square frontage checked')
const primaRoof=scene.getObjectByName('Prima Pearl')
for(const [x,z,h] of [[620,414,253.5],[615,404,244.5],[619,425,244.5],[604,412,244.5],
    [635,422,244.5],[613,380,36.5],[588,413,36.5],[649,407,43],[654,405,36.5]]){
  const y=h-19.2
  probe.ray.origin.set(x,275,z)
  assert.ok(Math.abs(probe.intersectObject(primaRoof)[0].point.y-y)<.04,'Prima Pearl roof '+[x,z])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Prima Pearl grip '+[x,z])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Prima Pearl landing '+motor.position.toArray())
}
for(const path of [[[597,427],[623,445]],[[623,445],[597,427]]])followPath(path,-19.2,-19.2)
console.log('Prima Pearl plant, bronze tower, two podium levels and frontage checked')
const artRoof=scene.getObjectByName('ArtPlay')
const artPoint=(u,v)=>{
  const yaw=Math.PI/2-.4139,c=Math.cos(yaw),s=Math.sin(yaw)
  return [441.58+u*c+v*s,-607.03-u*s+v*c]
}
for(const [x,z,h] of [[...artPoint(.5,-4),11.5-3.1*4/8.125],
  [...artPoint(.5,4),11.5-3.1*4/8.125],[448.81,-621.63,7.5],[444.8,-626.95,4.5]]){
  const y=h-19.2
  probe.ray.origin.set(x,50,z)
  assert.ok(Math.abs(probe.intersectObject(artRoof)[0].point.y-y)<.045,'ArtPlay roof '+[x,z])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'ArtPlay grip '+[x,z])
  assert.equal(land(x,z),'ground')
  assert.ok(Math.abs(motor.position.y-y)<.09,'ArtPlay contact '+motor.position.toArray())
}
for(const s of [-1,1])followPath([artPoint(-12*s,10.5),artPoint(12*s,10.5)],-19.2,-19.2)
console.log('ArtPlay roof pitches, annex landings and river frontage checked')
const grandRoof=scene.getObjectByName('Melbourne Grand')
for(const [x,z,h] of [[-524,538,196.3],[-486,543,186.8],[-535,527,186.8],[-518,524,186.8],
    [-482,546,33.8],[-524,553,36.3],[-542,527,36.3],[-543,548,9.1]]){
  const y=elevation(-516,540)-19.2+h
  probe.ray.origin.set(x,240,z)
  assert.ok(Math.abs(probe.intersectObject(grandRoof)[0].point.y-y)<.04,'Melbourne Grand roof '+[x,z])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Melbourne Grand grip '+[x,z])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Melbourne Grand landing '+motor.position.toArray())
}
for(const [a,c] of [[514,562],[562,514]])
  followPath([[-475.5,a],[-475.5,c]],rise(-475.5,a)-19.2,rise(-475.5,c)-19.2)
console.log('Melbourne Grand five roof tiers, curved ends and Lonsdale frontage checked')
const hotel=scene.getObjectByName('Meriton Suites')
for(const [x,z,h] of [[-179,594,188.3],[-178,601,188.3],[-172.7,600,180.1],
    [-177,587,180.1],[-187.5,599,42.3],[-181,613,42.3],[-170.48,597,188.3],[-178,610.28,188.3]]){
  const y=elevation(-180,598)-19.2+h
  probe.ray.origin.set(x,240,z)
  assert.ok(Math.abs(probe.intersectObject(hotel)[0].point.y-y)<.04,'Meriton roof '+[x,z])
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Meriton grip '+[x,z])
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.04,'Meriton landing '+motor.position.toArray())
}
for(const [a,c] of [[-209,-149],[-149,-209]])
  followPath([[a,620],[c,620]],rise(a,620)-19.2,rise(c,620)-19.2)
console.log('Meriton plant, screen, podium, shaft and King Street frontage checked')
const house=scene.getObjectByName('Collins House')
const houseY=elevation(-35.6,434.7)-19.2
for(const [x,z,h] of [[-38,434,183.6],[-26,426,183.6],[-49,426,180.8],[-18.7,435,12.45]]){
  const y=houseY+h
  probe.ray.origin.set(x,240,z)
  assert.ok(Math.abs(probe.intersectObject(house)[0].point.y-y)<.04,'Collins House roof '+x)
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'Collins House grip '+x)
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.03,'Collins House landing '+x)
}
assert.ok(!at(-33,houseY+40,426).length,'clear below Collins House extension')
assert.ok(at(-33,houseY+45,426).some(s=>s.grip),'Collins House extension')
for(const [a,c] of [[416,451],[451,416]])
  followPath([[-12,a],[-12,c]],rise(-12,a)-19.2,rise(-12,c)-19.2)
console.log('Collins House terrace, level 14 cantilever, roof grips and footway checked')
// The arch should be traversable at street and swinging heights. Check
// every public approach and its return, including the stone stair.
{
  const building=scene.getObjectByName('Collins Arch')
  const ground=([x,z])=>roadElevation(x,z)-19.2
  for(const route of [
    [[16.8,342],[102.5,342]],
    [[75,386],[75,342],[17,342]],
    [[65.4,303.3],[62.3,312.6],[62.3,342],[99.9,342]],
    [[90,312],[79.55,312],[79.55,316],[79.55,325.55],[79.55,342],[75,342],[75,386]],
    [[24.1,313.6],[24.1,341.5],[24.1,383]]
  ])for(const path of [route,route.slice().reverse()]){
    followPath(path,ground(path[0]),ground(path.at(-1)))
  }
  assert.equal(archTiers.length,39)
  assert.ok(!buildingStrips.some(([x,z])=>x>20&&x<101&&z>312&&z<385),'arch filled by survey boxes')
  const level=archBase-19.2
  const beds=shapes.filter(p=>p.x>47&&p.x<96&&p.z>350&&p.z<375&&p.w===1.25&&p.d===4.31)
  assert.equal(beds.length,24)
  for(const p of beds)for(const dx of [-.625,.625])for(const dz of [-2.155,2.155]){
    const top=archTiers.findLast(([,a,h,r])=>insideRing([r],p.x+dx,p.z+dz))
    assert.ok(top&&Math.abs(p.y-p.h/2-level-top[2])<.01,'unsupported terrace planting '+[p.x,p.z])
  }
  for(const [x,z,h] of [[25,362,148.3],[31,340,143.1],[41,321,130.7],[57,319,111.5],
    [71.5,326,95.4],[89.5,329,69.8],[99,332,56.8],[57,358,130.7],[72,360,124.1],[91,365,112.3]]){
    probe.ray.origin.set(x,140,z)
    const hit=probe.intersectObject(building)[0]
    assert.ok(hit&&Math.abs(hit.point.y-level-h)<.035,'arch profile '+[x,z,h])
    motor.reset([x,level+h+2,z])
    for(let i=1;i<=90;i++)motor.step(i/60,1/60)
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.abs(motor.position.y-level-h)<.035,'arch landing '+[x,z,h])
  }
  for(let x=23;x<48;x+=3){
    assert.equal(at(x,level+bridgeFloor-1.6,342).length,0,'skybridge clearance')
    assert.ok(at(x,level+bridgeFloor,342).length,'skybridge support')
  }
  for(const dir of [-1,1]){
    motor.reset([dir<0?58:8,64,342])
    motor.velocity.x=25*dir
    let frames=0
    for(let i=1;i<=103;i++){
      motor.step(i/60,1/60,{y:1,grip:i<=77,gripDown:i===1},dir>0?-Math.PI/2:Math.PI/2)
      if(motor.action.mode==='swing'&&motor.action.anchor)frames++
    }
    assert.ok(frames>60&&dir*(motor.position.x-34)>27,'swing through Collins Arch')
  }
  for(const [x,z] of [[59,342],[75,366],[62.3,324]])
    assert.ok(ctx.mapBlocks.list.some(g=>Math.hypot(g.center[0]-x,g.center[1]-z)<3),'arch walking line '+[x,z])
  console.log('Collins Arch four street links, amphitheatre, ten roof levels and both swings checked')
}
// Market Street Park. Traverse the cycle lanes and the crossing, and
// use the lower tread to walk on and off both raised lawns.
{
  const pathLevel=([x,z])=>roadElevation(x,z)-19.2
  const routes=[
    [[15.5,298.74],[18,300.47],[59.5,300.47],[59.34,311.31],[102.3,311.31]],
    [[16,311.39],[100,311.39]],
    [[67.1,312],[67.1,305.9],[64.7,303.1],[64.73,298.74],[62.44,298.09],[62.49,286.17]],
    [[18,293.54],[99.3,293.54]],
    [[18,295.04],[99.3,295.04]],
    [[18,288.16],[99.3,288.16]],
    [[19.7,300.37],[99,300.37]]
  ]
  for(const route of routes)for(const path of [route,route.slice().reverse()])
    followPath(path,pathLevel(path[0]),pathLevel(path.at(-1)))
  for(const route of [
    [[36.86,306.7],[34.1,306.7],[26,306.7]],
    [[24,323],[26.72,323],[29,323]]
  ]){
    const [x,z]=route.at(-1),start=pathLevel(route[0]),end=pathLevel([x,z])+(x===26?.346:.414)
    followPath(route,start,end)
    assert.equal(motor.action.mode,'ground')
    followPath(route.slice().reverse(),end,start)
  }
  assert.equal(marketSurvey.items.length,19)
  for(const [x,z,type] of marketSurvey.items){
    const point=at(x,pathLevel([x,z])+.24,z)
    assert.ok(point.some(p=>p.tag==='fixture'),type+' at Market Street '+[x,z])
  }
  assert.ok(ctx.mapBlocks.list.some(p=>Math.abs(p.center[1]-311.35)<.02&&p.S.length>75))
  const market=scene.getObjectByName('Market Street Park')
  const flow=scene.getObjectByName('Market Street Park runnels'),saved=ctx.camera
  ctx.camera=new PerspectiveCamera()
  ctx.camera.position.set(46,-16,304)
  ctx.advance(0)
  assert.ok(market.visible)
  if(ctx.low)assert.ok(!flow)
  else{
    const pos=flow.geometry.attributes.position
    assert.equal(pos.count,24)
    const x0=pos.getX(0)
    const a=new Vector3(),c=new Vector3()
    // Include the ends of both channels and a full wrap.
    for(const t of [.4,4,6.7,9.6,9.74,9.86,9.97,12.8]){
      ctx.advance(t)
      assert.ok(flow.visible)
      if(t===.4)assert.ok(pos.getX(0)>x0+.04)
      for(let i=0;i<pos.count;i+=4){
        a.fromBufferAttribute(pos,i)
        c.fromBufferAttribute(pos,i+2)
        assert.ok(a.distanceTo(c)<.73,'stream wrap '+[i,t])
        assert.ok(Math.abs(a.y-pathLevel([a.x,a.z])-.174)<.004,'stream grading')
      }
    }
  }
  ctx.camera.position.set(-420,135,635)
  ctx.advance(13)
  assert.ok(!market.visible&&!flow?.visible)
  ctx.camera=saved
  ctx.advance(0)
  console.log('Market Street Park two lawns, central crossing, cycle lanes, paths, inventory and runnels checked')
}
const collinsTower=scene.getObjectByName('568 Collins Street')
for(const [x,z,h] of [[-36,730,222.5],[-37,739,217.5],[-37,722,217.5],[-16,732,40.5]]){
  const y=h-19.2
  probe.ray.origin.set(x,240,z)
  assert.ok(Math.abs(probe.intersectObject(collinsTower)[0].point.y-y)<.01,'568 Collins roof '+z)
  assert.ok(at(x,y-.06,z).some(s=>s.grip),'568 Collins roof grip '+z)
  motor.reset([x,y+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-y)<.03,'568 Collins landing '+z)
}
for(const [a,c] of [[711,750],[750,711]])followPath([[-11.5,a],[-11.5,c]],-19.2,-19.2)
console.log('568 Collins spine, both shoulders, podium and two-way footway checked')
{
  const tower=scene.getObjectByName('Melbourne Central Tower')
  const datum=rise(-586,-98)-19.2
  const heading=Math.atan2(.46,61.76),c=Math.cos(heading),s=Math.sin(heading)
  assert.ok(!buildingStrips.some(([x,z,,,h])=>x> -680&&x< -586&&z> -140&&z< -79&&h===211),
    'flat tower cap left inside pitched roof')
  const landings=[[-620.5,-138,151.5],[-654,-91,15],[-596,-88,15],[-635.8,-78.36,6.88]]
  // Independently sampled glass cross-sections of the 2018 cloud.
  for(const [d,h] of [[-24,187.5],[-17,194.5],[-7,204.5],[0,211],[7,204.5],[17,194.5],[24,187.5]])
    landings.push([-620.46+d*s,-110.74+d*c,h])
  for(const end of [-29.25,29.25])landings.push([-620.46+end*c,-110.74-end*s,246])
  for(const [x,z,h] of landings){
    const top=datum+h
    probe.ray.origin.set(x,top+5,z)
    const hit=probe.intersectObject(tower)[0]
    assert.ok(hit&&Math.abs(hit.point.y-top)<.18,'Central glass, ribs or mast '+[x,z,h])
    assert.ok(at(x,top-.07,z).some(p=>p.grip),'Central grip '+[x,z])
    motor.reset([x,top+4,z])
    for(let i=1;i<=100;i++)motor.step(i/60,1/60)
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.abs(motor.position.y-top)<.035,'Central landing '+[x,z,h])
  }
  const ground=([x,z])=>rise(x,z)-19.2
  for(const route of [
    [[-678,-76.6],[-588,-76.6]],[[-680,-75],[-579,-75]],
    [[-686,-80],[-686,-126]],[[-587,-81],[-586,-103],[-582,-127]]
  ])for(const path of [route,route.slice().reverse()])followPath(path,ground(path[0]),ground(path.at(-1)))
  for(const [x,y,z,yaw] of [[-620,103,-52,0],[-562,95,-111,Math.PI/2],
    [-619,112,-164,Math.PI],[-681,118,-109,-Math.PI/2]]){
    motor.reset([x,y,z])
    motor.velocity.set(-20*Math.sin(yaw),2,-20*Math.cos(yaw))
    let swings=0,anchor
    for(let i=1;i<=70;i++){
      motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},yaw)
      anchor??=motor.action.anchor
      if(motor.action.mode==='swing')swings++
    }
    assert.ok(swings>45&&anchor&&Math.abs(anchor.x+620.46)+Math.abs(anchor.z+110.74)<33,
      'Central Tower swing '+[x,z,swings])
  }
  console.log('Melbourne Central Tower glass slopes, twin aerials, podium, street walks and four swings checked')
}
{
  const links=scene.getObjectByName('Melbourne Central retail bridges')
  const up=new Raycaster(new Vector3(),new Vector3(0,1,0))
  // Each end laps the host wall. Check above the shop awnings and below
  // the cornices, independently of the rendering of the glass.
  for(const [a,c,ends] of [[-587,-574,[-201,-191,-174]],[-481,-448,[-197,-192,-188]]]){
    const y=25-29.2
    for(const z of ends){
      const walls=geo.query(a,z-.1,c,z+.1,[],y,y+.1).filter(s=>!s.dynamic&&s.minY<=y&&s.maxY>=y)
      for(let x=a;x<=c;x+=.1)
        assert.ok(walls.some(s=>geo.overlap(s,x,z,.01)),'gap at link '+[x,z])
      for(const x of [a,c])
        assert.ok(walls.some(s=>s.tag!=='bridge'&&geo.overlap(s,x,z,.01)),'missing landing wall '+[x,z])
    }
  }
  for(const [x,z,h] of [[-581,-199.7,31.66],[-584,-191.67,34.2],[-579,-191,34.2],
    [-581,-185.3,30.91],[-581,-175.86,32.28],[-583,-180.3,29.8],
    [-477,-192.5,29.15],[-466,-196,29.15],[-452,-188,29.15]]){
    const top=h-29.2
    probe.ray.origin.set(x,top+6,z)
    const hit=probe.intersectObject(links)[0]
    assert.ok(hit&&Math.abs(hit.point.y-top)<.125,'retail bridge glass '+[x,z,h,hit?.point.y])
    assert.ok(at(x,top-.06,z).some(p=>p.tag==='bridge'&&p.grip),'retail bridge grip '+[x,z])
    motor.reset([x,top+2,z])
    for(let i=1;i<=90;i++)motor.step(i/60,1/60)
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.abs(motor.position.y-top)<.035,'retail bridge landing '+[x,z,h,motor.position.y])
  }
  for(const [lines,a,c,lo] of [[[-584.5,-581,-577],-202,-173,21.8],
    [[-477,-471,-464,-458,-452],-198,-187,19.45]])for(const x of lines){
    for(let z=a;z<=c;z++){
      const floor=rise(x,z)-19.2
      up.ray.origin.set(x,floor,z)
      const hit=up.intersectObject(links)[0]
      assert.ok(hit&&hit.distance>5.4&&Math.abs(hit.point.y-(lo-29.2))<.17,
        'soffit clearance '+[x,z,hit?.distance])
      assert.ok(!geo.query(x-.4,z-.4,x+.4,z+.4,[],floor,floor+5.4)
        .some(s=>s.tag==='bridge'&&geo.overlap(s,x,z,.4)&&geo.bottom(s,x,z,.4)<floor+5.4),
        'bridge collision in traffic lane '+[x,z])
    }
    const run=[[x,a-8],[x,c+8]]
    for(const path of [run,run.slice().reverse()])
      followPath(path,rise(...path[0])-19.2,rise(...path.at(-1))-19.2)
  }
  for(const [a,c,z,h] of [[-584.6,-576.6,-191.8,34.2],[-478,-451,-192.2,29.15]]){
    const path=[[a,z],[c,z]]
    for(const run of [path,path.slice().reverse()])followPath(run,h-29.2,h-29.2)
  }
  // A high swing should clear the glass from either side of each street.
  for(const [x,z,d] of [[-581,-187.5,16],[-465,-192.25,6]])for(const dir of [-1,1]){
    const start=z-dir*(d+17)
    motor.reset([x,rise(x,start)-.5,start])
    motor.velocity.set(0,2,dir*28)
    let swings=0
    for(let i=1;i<=125;i++){
      motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},dir===1?Math.PI:0)
      if(motor.action.mode==='swing')swings++
    }
    assert.ok(swings>80&&dir*(motor.position.z-z)>5,'swing over retail bridge '+[x,z,dir])
  }
  console.log('Melbourne Central retail bridges, nine roof contacts, two-way walks, street clearances and four swings checked')
}
const auroraRoof=scene.getObjectByName('Aurora Melbourne Central')
auroraRoof.material.side=DoubleSide
for(const [x,z,h] of [[-735,-175,270.2],[-742,-195,270.2],[-724,-196,270.2],
  [-743,-156,270.2],[-723,-154,270.2],[-735,-155,29.7],[-735,-197,29.7],
  [-742,-134,29.7],[-715,-163,25.1]]){
  const roof=rise(-735,-175)-19.2+h
  probe.ray.origin.set(x,280,z)
  assert.ok(Math.abs(probe.intersectObject(auroraRoof)[0].point.y-roof)<.04,'Aurora roof '+[x,z])
  assert.ok(at(x,roof-.03,z).some(s=>s.grip),'Aurora grip '+[x,z])
  motor.reset([x,roof+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-roof)<.08,'Aurora landing '+motor.position.toArray())
}
console.log('Aurora four lobes, central roof, recessed shoulders and podium landings checked')
const bp=scene.getObjectByName('Bourke Place')
bp.material.side=DoubleSide
for(const [x,z,h] of [[-281,568,202.6],[-268,576,207.95],[-268,588,218.65],
  [-270.4,596,224],[-291,606,54.1],[-253,567,54.1],
  [-266,606,202.6],[-278,566,202.6]]){
  const roof=rise(-272,587)-19.2+h
  probe.ray.origin.set(x,265,z)
  assert.ok(Math.abs(probe.intersectObject(bp)[0].point.y-roof)<.09,'Bourke Place roof '+[x,z])
  assert.ok(at(x,roof-.03,z).some(s=>s.grip),'Bourke Place grip '+[x,z])
  motor.reset([x,roof+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-roof)<.08,'Bourke Place landing '+motor.position.toArray())
}
assert.ok(at(-272,230,596).some(s=>s.tag==='mast'&&s.grip))
console.log('Bourke Place lower shoulder, diagonal crown, antenna grip and service platform checked')
const premierRoof=scene.getObjectByName("Premier Tower")
probe.ray.origin.set(-190,260,829)
assert.ok(Math.abs(probe.intersectObject(premierRoof)[0].point.y-227)<.02,"Premier plant roof")
assert.ok(at(-190,226.95,829).some(s=>s.grip),"Premier rooftop grip")
for(const path of [[[-219,815],[-219,852]],[[-219,852],[-155,852]]]){
  followPath(path,-19.2,-19.2)
  followPath(path.reverse(),-19.2,-19.2)
}
{
  const plaza=scene.getObjectByName('Rialto plaza')
  const walk=[[14,593],[26,593],[31,592.5],[34,589],[34,571]]
  followPath(walk,-19.2,-19.2)
  followPath(walk.toReversed(),-19.2,-19.2)
  for(const [x,z,h] of [[35,576,9.67],[36,582,9.67],[28,549,32],[23,606,31.5],[23,613,33]]){
    const y=h-19.2
    probe.ray.origin.set(x,y+2,z)
    const top=probe.intersectObject(plaza)[0]?.point.y
    assert.ok(Math.abs(top-y)<.04,'Rialto roof '+[x,z,h,top])
    motor.reset([x,y+1.9,z])
    for(let j=1;j<=90;j++)motor.step(j/60,1/60)
    assert.ok(Math.abs(motor.position.y-y)<.04,'Rialto landing '+[x,z,h,motor.position.y])
  }
  for(const z of [573,585])assert.ok(at(40,-18,z).some(s=>s.tag==='pier'))
  console.log('Rialto Collins passage, court return, glazed canopy and podium landings checked')
}
{
  const riverHotel=scene.getObjectByName('Crowne Plaza Melbourne')
  const deck=scene.getObjectByName('North Wharf hotel boardwalk')
  assert.ok(riverHotel&&deck)
  riverHotel.geometry.computeBoundingBox()
  const {min,max}=riverHotel.geometry.boundingBox
  assert.ok(min.x>368&&min.z>883&&max.x<441&&max.z<967,'Crowne Plaza survey extent')
  // From under the Spencer crossing to the quay beyond the hotel.
  const walk=[[410,878],[412.25,885],[415,889],[424,894],[430.2,899],[435.5,905],[439,910],
    [441.04,916],[441.9,924],[441.5,930],[439.98,936],[437.1,943],[433.65,949],
    [428.88,955],[422.7,960],[421,969],[421,975]]
  for(const path of [walk,walk.slice().reverse()])followPath(path,-19.2,-19.2)
  for(const [x,z,h] of [[433.16,924.19,51.1],[408,924,18],[403,944,4.5],
    [416,898,44.2],[422,946,44.2],[386,958,51.1],[386,889,51.1],[400,920,20.1],
    [383,926,25.7],[442,924,.035],[434.7,901,.035],[429.3,955,.035]]){
    const y=-19.2+h
    if(h<1)assert.ok(ctx.waterAt(x,z),'deck projects over channel')
    probe.ray.origin.set(x,60,z)
    const hit=probe.intersectObject(h<1?deck:riverHotel)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.05,'hotel surface '+[x,z,h])
    motor.reset([x,y+3,z])
    for(let j=1;j<=90;j++)motor.step(j/60,1/60)
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.abs(motor.position.y-y)<.04,'hotel landing '+[x,z,h])
  }
  for(const [x,z] of [[447,924],[440,950]])assert.equal(land(x,z),'swim')
  for(const dir of [-1,1]){
    motor.reset([455,-12,924-26*dir])
    motor.velocity.z=22*dir
    let held=0
    for(let j=1;j<=99;j++){
      motor.step(j/60,1/60,{y:1,grip:true,gripDown:j===1},dir>0?Math.PI:0)
      const a=motor.action.anchor
      if(motor.action.mode==='swing'&&a&&Math.hypot(a.x-440,a.z-924)<7)held++
    }
    assert.ok(held>60&&dir*(motor.position.z-924)>17,'swing past Crowne Plaza stair tower')
  }
  console.log('North Wharf boardwalk, channel, hotel terraces and both Yarra swings checked')
}
{
  const quay=scene.getObjectByName('Crown west promenade')
  for(const u of [2.1,4]){
    const path=[]
    for(let z=625;z<830;z+=5){
      const x=bank(z+2.5,1)+u
      probe.ray.origin.set(x,-17,z+2.5)
      const top=probe.intersectObject(quay)[0]
      assert.ok(top&&Math.abs(top.point.y+19.16)<.025,'Crown walk '+[x,z,top?.point.y])
      path.push([x,z+2.5])
    }
    followPath(path,-19.2,-19.2)
    followPath(path.toReversed(),-19.2,-19.2)
  }
  console.log('Crown west promenade, 82 paving samples and two return paths checked')
}
{
  const pads=scene.getObjectByName('Batman Park floating helipad')
  const berths=scene.getObjectByName('Crown promenade jetties')
  const park=[[397.44,768.83],[400.91,768.13],[409.76,766.36],[413.13,765.69]]
  const crown=[[511.8,769.4],[508.29,770.2],[503.87,771.21]]
  // World coordinates from the 2023 polygons. Sample each branch,
  // switching between the landing, the sloping gangway and the pontoon.
  for(const [mesh,y,path,water] of [
    [pads,-21.2,[...park,[411.07,755.35]],[416.95,754.18]],
    [pads,-21.2,[...park,[415.14,775.75]],[421.03,774.57]],
    [berths,-21.7,[...crown,[502.98,767.31],[501.32,760.05],[499.07,751.59]],[496.1,754.52]],
    [berths,-21.7,[...crown,[504.76,775.11],[506.41,782.38],[508.05,790.98]],[504.1,789.64]]
  ]){
    const [x,z]=path.at(-1)
    assert.ok(ctx.waterAt(x,z))
    assert.equal(land(x,z),'ground')
    assert.ok(Math.abs(motor.position.y-y)<.02,mesh.name)
    assert.equal(land(...water),'swim')
    followPath(path,-19.2,y)
    followPath(path.toReversed(),y,-19.2)
    for(const [u,v] of [path.at(-1),path.at(-2)]){
      probe.ray.origin.set(u,-17,v)
      const hit=probe.intersectObject(mesh)[0]
      assert.ok(hit&&Math.abs(hit.point.y-y)<.065,'pontoon surface '+[u,v,hit?.point.y])
      assert.ok(at(u,y-.03,v).some(s=>s.grip&&Math.abs(geo.top(s,u,v)-y)<.015))
    }
  }
  console.log('Batman Park helipads and Crown jetties, four return walks and open water checked')
}
const launchRoof=scene.getObjectByName("Rialto Towers")
probe.ray.origin.set(spawn.x,260,spawn.z)
assert.ok(Math.abs(probe.intersectObject(launchRoof)[0].point.y-spawn.y)<.1,"Rialto launch roof")
{
  const bridge=scene.getObjectByName('Spencer Street Bridge')
  // Interleaved medians not used as profile vertices. The model holds
  // its 5.5 m crest, so compare differences from the 5.18 m AHD summit.
  for(const [x,h] of [[398,3.25],[419,3.91],[437,4.55],[461,5.17],[471,5.18],
    [493,4.64],[511,4.02],[520,3.68],[530,3.04],[539,2.57]]){
    assert.ok(Math.abs(spencerRise(x)-5.5-(h-5.18))<.11,'Spencer survey '+x)
    for(const z of [848,854,862,870,876]){
      const y=roadElevation(x,z)-19.2
      probe.ray.origin.set(x,y+.29,z)
      const hit=probe.intersectObject(bridge)[0]
      assert.ok(hit&&Math.abs(hit.point.y-y)<.14,'Spencer surface '+[x,z])
      const deck=at(x,y-.01,z).find(s=>s.tag==='bridge'&&s.grip)
      assert.ok(deck&&Math.abs(geo.top(deck,x,z)-y-.04)<.01,'Spencer solid '+[x,z])
    }
  }
  const up=new Raycaster(new Vector3(),new Vector3(0,1,0))
  for(const side of [0,1])for(let z=846;z<=878;z+=.5){
    const x=bank(z,side)+(side?3:-3)
    up.ray.origin.set(x,-19.2,z)
    const hit=up.intersectObject(bridge)[0]
    assert.ok(hit&&hit.distance>=2.2,'Spencer quay soffit '+[x,z,hit?.distance])
  }
  console.log('Spencer crest and approach grades, 10 survey controls and 50 deck samples checked')
}
// Cross each level independently, then follow both river paths below.
for(const z of [848,862,876]){
  const path=[339,390,408,447,485,523,545,598].map(x=>[x,z])
  followPath(path,-19.2,-19.2)
  followPath(path.reverse(),-19.2,-19.2)
}
for(const side of [0,1]){
  const path=[]
  for(let z=842;z<=882;z+=4)path.push([bank(z,side)+(side?3:-3),z,0])
  followPath(path,-19.2,-19.2)
  followPath(path.reverse(),-19.2,-19.2)
}
console.log("Spencer Street Bridge deck, footways and river walks checked")
{
  const mesh=scene.getObjectByName('Spencer Street covered footbridge')
  assert.ok(mesh)
  const north=[[339,876],[390,876],[412.6,876],[412.6,885]]
  const gallery=[[416,885],[447,885],[485,885],[519.6,885]]
  for(const south of [[[519.6,876],[545,876],[598,876]],[[526.25,885],[532,885],[544.6,885]]]){
    const path=[...north,...gallery,...south]
    followPath(path,-19.2,-19.2)
    followPath(path.reverse(),-19.2,-19.2)
  }
  const roofY=x=>-19.2+spencerRise(x)+2.99
  const roof=[412,447,485,519,524].map(x=>[x,885])
  followPath(roof,roofY(412),roofY(524))
  followPath(roof.reverse(),roofY(524),roofY(412))
  assert.ok(ctx.mapBlocks.list.some(({center:[x,z]})=>Math.hypot(x-469,z-885)<.01),'gallery crowd')
  for(const x of [412.5,426,458,482,499,519.6,525]){
    const y=roofY(x)
    probe.ray.origin.set(x,y+1,885.7)
    const top=probe.intersectObject(mesh)[0]
    assert.ok(top&&Math.abs(top.point.y-y)<.05,'Spencer gallery roof '+x)
    probe.ray.origin.set(x,y-1,885.7)
    const deck=probe.intersectObject(mesh)[0]
    assert.ok(deck&&Math.abs(deck.point.y-y+2.89)<.02,'Spencer gallery paving '+x)
    assert.ok(Math.abs(pedestrianRise(x,885)+roadElevation(x,885)-spencerRise(x)+.05)<.01)
    assert.ok(at(x,y-.07,885).some(s=>s.tag==='shelter'&&s.grip))
    motor.reset([x,y+1.4,885])
    for(let j=1;j<=90;j++)motor.step(j/60,1/60)
    assert.ok(Math.abs(motor.position.y-y)<.05,'Spencer gallery landing '+x)
  }
  for(const side of [0,1]){
    const path=[]
    for(let z=874;z<=894;z+=1)path.push([bank(z,side)+(side?3:-1.55),z,0])
    followPath(path,-19.2,-19.2)
    followPath(path.reverse(),-19.2,-19.2)
  }
  console.log('Covered Spencer crossing, both approaches, stairs, roof, riverside paths and landings checked')
}
{
  const mesh=scene.getObjectByName('Batman Park river pavilion')
  assert.ok(mesh)
  for(const [u,v] of [[0,0],[2,0],[-2,0],[0,3],[0,-3]]){
    const x=403.41+u,z=832.87+v
    const y=-19.2+9-.83*Math.max(Math.abs(u),Math.abs(v)-.52)/4.53
    probe.ray.origin.set(x,0,z)
    const hit=probe.intersectObject(mesh)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.07,'pavilion hip '+[x,z,hit?.point.y,y])
    motor.reset([x,y+2,z])
    for(let j=1;j<=90;j++)motor.step(j/60,1/60)
    assert.ok(Math.abs(motor.position.y-y)<.16,'pavilion landing '+[x,z,motor.position.y,y])
  }
  const road=scene.getObjectByName('Spencer Street Bridge')
  for(const s of [-1,1]){
    const side=new Raycaster(new Vector3(466,-19.2+4.63,862-s*20),new Vector3(0,0,s))
    const hit=side.intersectObject(road)[0]
    assert.ok(hit&&Math.abs(hit.distance-3.77)<.03,'Spencer plaque')
  }
  console.log('Batman Park river pavilion hipped roof and bridge name plates checked')
}
for(const side of [-1,1]){
  const main=[-205,-175,-75,0,75,155,200].map(d=>southPoint(d,7.1*side))
  followPath(main,-6.2,-6.2)
  followPath(main.reverse(),-6.2,-6.2)
  const ramp=access(side).map(([d])=>southPoint(d,17.1*side))
  ramp.push(southPoint(76,15*side),southPoint(105,7.1*side))
  followPath(ramp,-19.2,-6.2)
  followPath(ramp.reverse(),-6.2,-19.16)
}
const throughCity=cityRoad.slice()
followPath(throughCity,-19.2+rise(846,531),-19.2+rise(995,824))
followPath(throughCity.reverse(),-19.2+rise(995,824),-19.2+rise(846,531))
console.log("Both southern access ramps, Kings Way and City Road checked")
const kingsMesh=scene.getObjectByName('Kings Bridge split decks')
kingsMesh.material.side=DoubleSide
{
  // Check three longitudinal cuts at independent stations. At d=30
  // high returns obscure the eastern lane, so use the neighbouring cuts.
  for(const [d,west,main,east] of [[15,3.62,3.78,3.83],[30,4.30,4.36,null],
    [45,4.91,5.10,4.75],[70,5.21,6.19,4.78],[75,5.11,6.30,4.64],
    [90,4.91,6.94,4.32],[110,4.14,7.79,null],[140,null,9.15,null]]){
    for(const [s,h] of [[-1,west],[0,main],[1,east]]){
      if(h===null)continue
      const [x,z]=kPoint(d,13*s)
      assert.ok(Math.abs(roadElevation(x,z)-1.4-h)<.16,'Kings survey grade '+[d,s])
    }
  }
  const up=new Raycaster(new Vector3(),new Vector3(0,1,0))
  for(const side of [0,1])for(let z=610;z<=700;z+=.5){
    const x=bank(z,side)+(side?4:-4)
    up.ray.origin.set(x,-19.2,z)
    const hit=up.intersectObject(kingsMesh)[0]
    if(hit)assert.ok(hit.distance>2.4,'Kings quay headroom '+[x,z,hit.distance])
  }
  console.log('Kings three carriageway profiles and clearance over both river walks checked')
}
for(const s of [-1,0,1]){
  const spans=s?lower(s):upper
  const route=s?spans.map(([d])=>kPoint(d,18*s)):
    [...upper.filter(([d])=>d<152),...way].map(([d])=>wayPoint(d))
  route.unshift(kPoint(spans[0][0]-2,18*s))
  if(s)route.push(wayPoint(225,11*s),wayPoint(240,11*s))
  const end=s?-19.2:-6.2
  followPath(route,-19.2,end)
  followPath(route.reverse(),end,-19.2)
  for(let d=-24;d<spans.at(-1)[0];d+=4){
    const [x,z]=s?kPoint(d,18*s):wayPoint(d)
    probe.ray.origin.set(x,20,z)
    const hit=probe.intersectObject(kingsMesh)[0]
    assert.ok(hit&&Math.abs(hit.point.y+19.2-kLevel(d,spans)-(s?.12:.104))<.02,'Kings deck '+[d,s])
  }
}
// Follow both traffic lanes through the covered bend, and both
// descending carriageways into the surface road under the high deck.
for(const s of [-1,1]){
  const high=way.map(([d])=>wayPoint(d,s*4.6))
  high.push(kPoint(340,41+s*4.6))
  followPath(high,-8.2,-6.2)
  followPath(high.reverse(),-6.2,-8.2)
  const low=lower(s).filter(([d])=>d>=100).map(([d])=>kPoint(d,13*s))
  const start=-19.2+roadElevation(...low[0])+.04
  low.push(wayPoint(225,6*s),wayPoint(240,6*s))
  followPath(low,start,-19.2)
  followPath(low.reverse(),-19.2,start)
}
for(const side of [0,1]){
  const route=[]
  for(let z=side?630:605;z<=(side?700:665);z+=5)route.push([bank(z,side)+(side?4:-4),z,0])
  followPath(route,-19.2,-19.2)
  followPath(route.reverse(),-19.2,-19.2)
}
console.log('Kings Way through Crown, both low ramps, footways and river underpasses checked')
{
  // Council paths 1383898 and 1383824. Include both portal corners
  // where the old straight walls trapped the controller at street level.
  const walk=[[648,675],[649.2,678],[651.4,682.5],[653.8,687.4],[656.6,693.1],
    [659,698.7],[661.6,704],[666.7,713.7],[672,723],[678.1,735],[685.6,750],
    [694.85,769],[700,779.6],[705,791],[706.32,798.6]]
  const ground=([x,z])=>-19.2+rise(x,z)
  followPath(walk,ground(walk[0]),ground(walk.at(-1)))
  followPath(walk.slice().reverse(),ground(walk.at(-1)),ground(walk[0]))
  for(const s of [-1,1]){
    const ramp=lower(s).filter(([d])=>d>=100).map(([d])=>kPoint(d,18*s))
    const start=-19.2+roadElevation(...ramp[0])+.04
    const exit=s===1?[649.3,678.4]:[659,699]
    ramp.push(...[225,245,260,275].map(d=>wayPoint(d,11*s)),
      wayPoint(s===1?284:288,10.7*s),exit)
    followPath(ramp,start,ground(exit))
    followPath(ramp.reverse(),ground(exit),start)
  }
  console.log('Both Kings footways and Whiteman Street past the Crown podium checked')
}
{
  const podium=scene.getObjectByName('Crown river podium')
  const c=Math.cos(.225),s=Math.sin(.225)
  const point=(u,v)=>[530+c*u+s*v,604-s*u+c*v]
  for(const [u,v,h] of [[14,54,23.21],[-7,60,19.5],[45,90,19.5],[63,103,30.4],
    [-14.1,112,23.5],[-19,112,21.915],[8,-54,25.4],[28,-3,23.967],[10,0,23.58],
    [22,200,36],[58,-1,22.1],[52,197,23.2],[3,200,24.1],[-10,151,23.5]]){
    const [x,z]=point(u,v),y=h-19.2
    probe.ray.origin.set(x,40,z)
    const hit=probe.intersectObject(podium)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'Crown roof '+[u,v,h])
    motor.reset([x,y+3,z])
    for(let j=1;j<=90;j++)motor.step(j/60,1/60)
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.abs(motor.position.y-y)<.04,'Crown landing '+[u,v,h])
  }
  // Across the covered carriageways and beneath the garden canopy.
  for(const [u,a,v] of [[-7,26,80],[0,32,83],[14,38,69],[28,19,82],[17,95,132]]){
    const route=[a,(a+v)/2,v].map(t=>[...point(u,t),19.5])
    followPath(route,.3,.3)
    followPath(route.reverse(),.3,.3)
  }
  for(const dir of [-1,1]){
    const [x,z]=point(-43,60-dir*25)
    motor.reset([x,-6,z])
    motor.velocity.x=s*dir*22
    motor.velocity.z=c*dir*22
    let held=0
    for(let j=1;j<=99;j++){
      motor.step(j/60,1/60,{y:1,grip:true,gripDown:j===1},dir>0?Math.PI+.225:.225)
      const a=motor.action.anchor
      if(motor.action.mode==='swing'&&a&&Math.hypot(a.x-530,a.z-670)<11)held++
    }
    const p=motor.position
    assert.ok(held>70&&dir*((p.z-604)*c+(p.x-530)*s-60)>6,'swing over the Kings Bridge approach')
  }
  console.log('Crown terrace runs, sloping Aviary, barrel vault, plant landings and swings checked')
}

// Test rendered paving at triangle centres, including the split at each
// change of grade. A mesh with heights only at the original polygon corners
// can pass a vertex test while cutting straight across a steep street.
const footways=scene.getObjectsByProperty('name','Council street footways')
let northPaths=0,southPaths=0,slopedPaths=0
for(const {geometry:g} of footways){
  const p=g.attributes.position,idx=g.index.array
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2]
    const x=(p.getX(a)+p.getX(b)+p.getX(c))/3
    const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3
    const y=(p.getY(a)+p.getY(b)+p.getY(c))/3
    if(x< -745||x>1100||z< -1190||z>1020)continue
    assert.ok(!ctx.waterAt(x,z),'footway over water '+[x,z])
    assert.ok(Math.abs(y+19.2-.047-elevation(x,z))<.006,'footway grade '+[x,z,y,elevation(x,z)])
    if(x<310){
      northPaths++
      if(Math.abs(x+696)<20&&Math.abs(p.getY(a)-p.getY(c))>.1)slopedPaths++
      for(const line of [-992,-760,-528,-296,-64,168,400,632,864])
        assert.ok(Math.abs(z-line)>9.59,'footway over traffic '+[x,z])
    }else if(x>500)southPaths++
  }
}
assert.ok(northPaths>5000&&southPaths>1000&&slopedPaths>20,'footway counts '+[northPaths,southPaths,slopedPaths])
console.log('Street footway triangles checked',northPaths,southPaths,slopedPaths)
const northFloor=scene.getObjectByName('Enterprize and Batman park paths').geometry
const vertices=northFloor.attributes.position
for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),z=vertices.getZ(i)
  assert.ok(!ctx.waterAt(x,z),'north bank paving over water '+[x,z])
}
assert.equal(northbank.scar.length,27)
assert.equal(northbank.wharf.length,5)
for(const [x,z] of [...northbank.scar,...northbank.wharf])
  assert.ok(at(x,-17,z).some(s=>s.tag==='pole'),'wharf timber '+[x,z])
for(const [x,z] of northbank.trees){
  assert.ok(x<bank(z,0)-5,'river path clear of trunks')
  assert.ok(at(x,-18,z).some(s=>s.tag==='tree'),'park tree '+[x,z])
}
const terrain=scene.getObjectByName('Yarra and Southbank')
terrain.material.side=DoubleSide
const park=scene.getObjectByName('Melbourne park footways')
assert.ok(scene.getObjectByName('Flagstaff Gardens furniture'))
park.material.side=DoubleSide
probe.ray.origin.set(115,50,-1020.3)
assert.ok(Math.abs(probe.intersectObject(park)[0].point.y+19.2-rise(115,-1020.3)-.045)<.003)
// The northern backdrop has foot traffic but the player stops at x -745.
assert.ok(scene.getObjectByName('Treasury Gardens furniture'))
const victoriaCircle=Array.from({length:25},(_,i)=>[840+9*Math.cos(i*Math.PI/12),-548.9+9*Math.sin(i*Math.PI/12)])
const circleLevel=rise(...victoriaCircle[0])-19.2
for(const [x,z] of victoriaCircle){
  probe.ray.origin.set(x,50,z)
  assert.ok(Math.abs(probe.intersectObject(park)[0].point.y+19.2-rise(x,z)-.055)<.003,'Victoria circle paving')
}
followPath(victoriaCircle,circleLevel,circleLevel)
followPath(victoriaCircle.slice().reverse(),circleLevel,circleLevel)
for(const [x,z,h] of [[840,-548.9,11],[726,-430.1,2.95]]){
  assert.equal(land(x,z),'ground')
  assert.ok(Math.abs(motor.position.y+19.2-rise(x,z)-h)<.04,'Victoria memorial landing')
}
console.log('Queen Victoria Memorial circuit and both sculpture landings checked')
const fallsSpray=scene.getObjectByName('Victoria cascade spray')
const streamPos=fallsSpray.geometry.attributes.position
ctx.camera={position:new Vector3(835,-14,-481)}
ctx.advance(12)
assert.ok(fallsSpray.visible)
const firstFall=streamPos.getY(0)
ctx.advance(12.13)
assert.ok(Math.abs(streamPos.getY(0)-firstFall)>.001)
ctx.camera.position.set(0,0,0)
ctx.advance(13)
assert.ok(!fallsSpray.visible)
ctx.camera=null
const rotundaY=rise(869.4,-476.25)-19.2
for(const [x,z,u,v] of [[859,-476.25,880,-476.25],[869.4,-486,869.4,-466]]){
  for(const [a,b] of [[[x,z],[u,v]],[[u,v],[x,z]]]){
    followPath([a,[869.4,-476.25]],rise(...a)-19.2,rotundaY+.51)
    followPath([[869.4,-476.25],b],rotundaY+.51,rise(...b)-19.2)
  }
}
for(const [x,z,y] of [[869.4,-476.25,rotundaY+10.5],[845.5+1.06,-484.3,rise(845.5,-484.3)-19.2+2.97]]){
  assert.equal(land(x,z),'ground')
  assert.ok(Math.abs(motor.position.y-y)<.04,'Victoria Gardens landing '+motor.position.toArray())
}
console.log('Lady Clarke colonnade in four directions, finial and cascade landings checked')
const victoriaWater=scene.getObjectByName('Queen Victoria Gardens lake')
for(const [x,z,offset] of [[806,-485,.046],[823,-482,.046],[798,-466,.046],[802,-476,.1],[820,-493,.1]]){
  probe.ray.origin.set(x,50,z)
  assert.ok(Math.abs(rise(x,z)-3)<.001)
  assert.ok(probe.intersectObject(victoriaWater).some(hit=>Math.abs(hit.point.y+16.2-offset)<.002),'Victoria lake '+[x,z])
}
for(const [x,z] of [[780,-500],[833,-450],[860,-500],[820,-516]]){
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])
    assert.ok(Math.abs(rise(x+u,z+v)-rise(x,z))<.081,'Victoria bank slope')
}
console.log('Queen Victoria Gardens water plane, both tree islands and graded banks checked')
const pondMesh=scene.getObjectByName('Treasury Gardens lake')
const pondLevel=rise(111,-1150)-19.2
for(const [x,z] of [[111,-1150],[120,-1186],[97,-1174],[105,-1148]]){
  probe.ray.origin.set(x,40,z)
  assert.ok(probe.intersectObject(pondMesh).some(hit=>Math.abs(hit.point.y-pondLevel-.04)<.003),'level pond '+[x,z])
  assert.ok(Math.abs(rise(x,z)-19.2-pondLevel)<.003)
}
for(const [x,z] of [[71,-1160],[142,-1170],[105,-1118],[120,-1127]]){
  probe.ray.origin.set(x,40,z)
  const y=probe.intersectObject(park)[0].point.y
  assert.ok(Math.abs(y+19.2-rise(x,z))<.06,'graded lake bank '+[x,z])
}
const pondWalk=[[137,-1171],[128,-1171],[119,-1168],[109,-1172],[104,-1175]]
for(const route of [pondWalk,pondWalk.slice().reverse()])
  followPath(route,rise(...route[0])-19.2,rise(...route.at(-1))-19.2)
assert.ok(at(102.7,pondLevel+1,-1179.3).some(s=>s.tag==='monument'))
console.log('Treasury lake plane, graded banks and both memorial approaches checked')
const gardenArt=scene.getObjectByName('Spring Street garden memorials')
for(const [x,z,h] of [[43.7,-1012.5,5.2],[128.1,-1017,5.2],[202.9,-1009.6,1.24]]){
  const base=rise(x,z)-19.2
  probe.ray.origin.set(x,30,z)
  assert.ok(Math.abs(probe.intersectObject(gardenArt)[0].point.y-base-h)<.08,'Spring Street monument '+x)
  if(h<2)continue
  motor.reset([x,base+h+2,z])
  for(let j=1;j<=90;j++)motor.step(j/60,1/60)
  assert.ok(Math.abs(motor.position.y-base-h)<.035,'monument landing '+x)
  for(const dir of [-1,1]){
    const a=x-dir*5,c=x+dir*5
    followPath([[a,z+3],[c,z+3]],rise(a,z+3)-19.2,rise(c,z+3)-19.2)
  }
}
console.log('Spring Street monuments, landings and two-way frontage checked')
for(const route of [...gardenWalks,...treasuryWalks,...victoriaWalks]){
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[u,v]=route[i]
    for(let j=0;j<=10;j++){
      const a=x+(u-x)*j/10,b=z+(v-z)*j/10
      probe.ray.origin.set(a,50,b)
      const hit=probe.intersectObject(park)[0]
      assert.ok(hit&&Math.abs(hit.point.y+19.2-rise(a,b)-.055)<.003,'Garden paving '+[a,b])
    }
  }
  const path=route.filter(([x])=>x>=-745)
  if(!path.length)continue
  if(path.length<route.length){
    const [x,z]=path.at(-1),[u,v]=route[path.length]
    path.push([-744,z+(v-z)*(-744-x)/(u-x)])
  }
  const a=rise(...path[0])-19.2,b=rise(...path.at(-1))-19.2
  followPath(path,a,b)
  followPath(path.slice().reverse(),b,a)
}
console.log('Flagstaff, Treasury and Queen Victoria Gardens footways, furniture and playable approaches checked')
const steps=scene.getObjectByName('Flagstaff Station')
steps.material.side=DoubleSide
for(let i=0;i<=22;i++){
  const z=420+(i+.5)*.34,y=rise(-716,z)-19.2
  probe.ray.origin.set(-716,50,z)
  for(const mesh of [terrain,park])
    assert.ok(probe.intersectObject(mesh).every(hit=>hit.point.y<y),'Flagstaff excavation '+z)
  const hit=probe.intersectObject(steps)[0]
  assert.ok(hit&&Math.abs(hit.point.y-y)<.025,'Flagstaff tread '+z)
}
assert.ok(Math.abs(rise(-716,420)-rise(-716,429)-3.63)<.001)
console.log('Flagstaff garden stairs, terrain clearance and landing checked')
for(const [x,z] of [[610,84],[722,205],[665,120],[710,186]]){
  probe.ray.origin.set(x,50,z)
  const ground=-19.201+rise(x,z)
  assert.ok(probe.intersectObject(terrain).some(hit=>Math.abs(hit.point.y-ground)<.005),'Southbank ground '+[x,z])
}
for(let x=524;x<1100;x+=5){
  for(const [z,offset] of [[-298,.11],[-299.2,.21],[-286,.1425]]){
    probe.ray.origin.set(x,50,z)
    const hit=probe.intersectObject(road)[0]
    assert.ok(hit&&Math.abs(hit.point.y+19.2-rise(x,z)-offset)<.005,'St Kilda Road paving '+[x,z])
  }
}
for(let z=-860;z<-340;z+=10)assert.equal(rise(bank(z,1)-1,z),0,'river below gardens')
for(const z of [50,180,360,480,550]){
  const x=bank(z,0)+9
  assert.ok(ctx.waterAt(x,z))
  probe.ray.origin.set(x,25,z)
  assert.ok(!probe.intersectObject(terrain).some(hit=>Math.abs(hit.point.y+19.2)<.01),'river covered at '+z)
}
for(const x of [-696,-464,-232,0,232])for(let z=-945;z<920;z+=7.5){
  probe.ray.origin.set(x,50,z)
  const hit=probe.intersectObject(road)[0]
  if(x===-232&&z>873.6){
    if(z<=878.25)
      assert.ok(hit&&Math.abs(hit.point.y+19.2-.0605)<.005,'west Spencer pavement at Bourke')
    else assert.ok(!hit,'Bourke road terminates at the far Spencer kerb')
    // Probe below the canopy to distinguish the public incline from the
    // station roof and check the transition onto the elevated deck.
    if(z>878.25){
      const h=5.05*Math.min(1,(z-878.25)/19)
      probe.ray.origin.set(x,-19.2+h+.42,z)
      const floor=probe.intersectObject(scene.getObjectByName('Southern Cross Station'))[0]
      assert.ok(floor&&Math.abs(floor.point.y+19.2-h)<.06,'Bourke bridge paving '+z)
    }
    continue
  }
  assert.ok(hit&&Math.abs(hit.point.y-(-19.2+.125+roadElevation(x,z)))<.005,'road mesh '+[x,z])
  if(x===-464||x===-232&&z>838||x===232&&z<=-720)continue
  probe.ray.origin.x=x+1.2
  const rail=probe.intersectObject(road)[0]
  assert.ok(rail&&Math.abs(rail.point.y-(-19.2+.225+roadElevation(x+1.2,z)))<.005,'rail mesh '+[x,z])
}
for(const z of [881,925,967,975,996,1017]){
  const y=-19.2+Math.min(7.5,(z-880)/12)
  for(const [x,offset] of [[0,.125],[1.2,.225],[12,.1575]]){
    probe.ray.origin.set(x,60,z)
    const hit=probe.intersectObject(road)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y-offset)<.005,'Collins railway deck grade '+[x,z])
  }
}
assert.ok(Math.abs(ctx.movers(0)[tramCount+1].z-1000.97)<.01,'western train alongside platform')
// Same vertical datum as the original rail, including both steep grades.
// Check the concrete, shoulder channel and rail head on both tracks.
// The safety stripe covers the outer seam at State Library (stop 6).
for(const [x,z] of [[-696,-382],[-696,-347.2],[-696,-338.1],[-696,-322.6],
  [-696,-314.9],[-696,-276.6],[-232,-388],[0,-517],[0,-435],[0,-381],[0,-350],
  [0,-341],[0,-328],[0,-314.6],[232,320]]){
  for(const side of [-1,1])for(const [offset,h] of [[1.9,.145],[1.31,.162],[1.2,.225],[2.6,.225],[3.54,.152]]){
    const u=x+offset*side
    probe.ray.origin.set(u,60,z)
    const hit=probe.intersectObject(road)[0]
    const stripe=x===-696&&offset===3.54&&Math.abs(z+346.5)<26
    const top=stripe?.32:h
    assert.ok(hit&&Math.abs(hit.point.y+19.2-roadElevation(u,z)-top)<.005,'graded tram bed '+[u,z,top])
  }
}
console.log('Concrete slab, rail grooves and outer joints checked on four tram streets')
const diamonds=scene.getObjectByName('Tram crossing diamonds')
for(const [x,z] of [[-696,-296],[-232,-296],[0,-64],[0,400],[232,864]]){
  for(const d of [-2.6,-1.2,1.2,2.6]){
    probe.ray.origin.set(x,60,z+d)
    const hit=probe.intersectObject(diamonds)[0]
    assert.ok(hit&&Math.abs(hit.point.y+19.2-rise(x,z+d)-.219)<.005,'crossing groove '+[x,z,d])
  }
}
const tramway=scene.getObjectByName('Batman Avenue tramway')
tramway.material.side=DoubleSide
for(let d=1;d<810;d+=10)for(const u of [-2.6,-1.2,1.2,2.6]){
  const [x,z,h]=parkTrack(d,u)
  probe.ray.origin.set(x,50,z)
  assert.ok(probe.intersectObject(tramway).some(hit=>Math.abs(hit.point.y+19.2-h-.218)<.018),'Batman rail '+[d,u])
}
// These outlines used to disappear if just one vertex crossed the import bounds.
const paving=scene.getObjectByName('Lane paving')
paving.material.side=DoubleSide
assert.deepEqual(parliamentCuts.map(c=>c.name),['Lonsdale','Nicholson','Bourke','Collins','Macarthur'])
const layers=[terrain,road,park,paving,...footways]
for(const mesh of layers)mesh.material.side=DoubleSide
for(const cut of parliamentCuts){
  const {name,pos,length,steps,top,floor}=cut
  const mesh=scene.getObjectByName('Parliament Station '+name)
  mesh.material.side=DoubleSide
  const flights=['Bourke','Collins'].includes(name)?2:3
  assert.equal(steps.filter(s=>s.depth>1).length,flights,name+' landings')
  assert.ok(Math.abs(top-floor-(flights===2?3.3:3.96))<.001)
  for(const step of steps){
    const [x,z]=pos(step.start+step.depth/2)
    const y=step.floor-19.2
    assert.ok(Math.abs(rise(x,z)-step.floor)<.001,name+' movement floor')
    probe.ray.origin.set(x,50,z)
    assert.ok(probe.intersectObjects(layers,false).every(hit=>hit.point.y<y-.02),name+' pavement over stair '+[x,z])
    const hit=probe.intersectObject(mesh)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.025,name+' rendered tread '+[x,z,hit?.point.y,y])
  }
  if(name==='Macarthur')for(let i=1;i<=7;i++){
    const [x,z]=pos(-i)
    probe.ray.origin.set(x,50,z)
    const path=probe.intersectObject(mesh)[0]
    assert.ok(path&&Math.abs(path.point.y-rise(x,z)+19.2-.083)<.005,'Macarthur approach '+i)
  }
  const route=[pos(name==='Macarthur'?-9:-1.6),pos(length-1.1)]
  for(const path of [route,route.slice().reverse()])
    followPath(path,rise(...path[0])-19.2,rise(...path.at(-1))-19.2)
}
assert.ok(at(-433.35,rise(-433.35,-1015.2)-9,-1015.2).some(s=>s.grip),'lift roof')
console.log('Parliament Station five stair returns, excavations, treads and lift roof checked')
{
  const spray=scene.getObjectByName('Stanford Fountain spray')
  const pos=spray.geometry.attributes.position
  ctx.advance(1)
  const start=pos.getY(0)
  ctx.advance(1.3)
  assert.ok(Math.abs(pos.getY(0)-start)>.01)
  for(const [x,z,h] of [[-97.21,-1027.11,4.94],[-110.91,-1012.37,3.82],[-67.16,-1015,6.9]]){
    const ground=rise(x,z)-19.2
    assert.ok(at(x,ground+h-.1,z).some(s=>Math.abs(s.maxY-ground-h)<.01),'Gordon Reserve '+x)
  }
  const loop=Array.from({length:33},(_,i)=>[-97.65+10.74*Math.cos(i*Math.PI/16),-1027.1+10.74*Math.sin(i*Math.PI/16)])
  for(let x=-116;x<=-70;x++){
    probe.ray.origin.set(x,10,x-960)
    assert.ok(probe.intersectObject(park).some(hit=>Math.abs(hit.point.y+19.145-rise(x,x-960))<.005),'Macarthur pavement '+x)
  }
  followPath(loop,4.8,4.8)
  followPath(loop.reverse(),4.8,4.8)
}
console.log('Gordon Reserve fountain spray, plinths and both directions of the circular path checked')
{
  const x=-389.3,z=-1088.91,y=rise(x,z)-19.2+.55
  const curtain=scene.getObjectByName('Coles Fountain curtain')
  const pos=curtain.geometry.attributes.position
  ctx.advance(1)
  const first=pos.getY(2)
  ctx.advance(1.29)
  assert.ok(Math.abs(first-pos.getY(2))>.01)
  assert.ok(at(-358.21,rise(-358.21,-1092.45)-17,-1092.45).some(s=>Math.abs(s.maxY-(rise(-358.21,-1092.45)-19.2+2.7))<.01))
  assert.ok(at(-408.5,rise(-408.5,-1061.4)-19,-1061.4).some(s=>s.tag==='bench'))
  ctx.camera={position:spawn}
  ctx.advance(2)
  assert.equal(curtain.visible,false)
  ctx.camera=null
  ctx.advance(2.5)
  assert.ok(curtain.visible)
  const garden=scene.getObjectByName('Parliament Gardens')
  garden.material.side=DoubleSide
  // The surveyed pad tilts into the garden walk. Sample the stone border
  // and walk parallel to its downhill and uphill ends.
  const path=[]
  for(const u of [.05,.35,.65,.95]){
    const x=-359.7+2.5*u-.75*(1.4-.1*u),z=-1094.2+4.3*u+.525
    probe.ray.origin.set(x,10,z)
    const h=probe.intersectObject(garden)[0].point.y
    assert.ok(Math.abs(h-(rise(x,z)-19.2+.088))<.004,'Nicholls paving '+[x,z,h])
    path.push([x-.89,z+.46])
  }
  const level=p=>rise(...p)-19.2
  followPath(path,level(path[0]),level(path.at(-1)))
  followPath(path.toReversed(),level(path.at(-1)),level(path[0]))
  for(let i=0;i<8;i++){
    const a=-2.27+(i+.5)*Math.PI/4,u=x+Math.sin(a)*4.9,v=z+Math.cos(a)*4.9
    assert.ok(at(u,y+1,v).some(s=>s.r===.12),'steel support '+i)
    const p=x+Math.sin(a)*2,q=z+Math.cos(a)*2
    probe.ray.origin.set(p,10,q)
    assert.ok(Math.abs(probe.intersectObject(garden)[0].point.y-y)<.005,'level basin '+i)
  }
  for(const a of [-2.27,.42]){
    const path=[[x+11*Math.sin(a),z+11*Math.cos(a)],[x,z]]
    const start=rise(...path[0])-19.2
    followPath(path,start,y)
    followPath(path.reverse(),y,start)
  }
}
console.log('Coles Fountain walk-in opening, downhill steps, flowing curtain and Nicholls memorial paving checked')

for(const [name,x,z,h] of [['Rodda Lane',-723,-348,.014],['West End Lane',-736,821,.014],
  ['Treasury Place',33,-1095,.035],['Albert Street',-468,-1022,.035]]){
  probe.ray.origin.set(x,50,z)
  const hit=probe.intersectObject(paving)[0]
  assert.ok(hit&&Math.abs(hit.point.y+19.2-h-rise(x,z))<.005,name+' paving')
}
for(const [x,z,h] of [[-730,-571,22.1],[876,1017,100.6]]){
  assert.ok(at(x,-19.2+rise(x,z)+h-1,z).length,'boundary building '+[x,z])
}
// The former 168 m level concourse must not extend into the road.
// Check the descent across both running lanes as well as the centre.
for(const [x,start] of [[-703,-350],[-696,-350],[-689,-320]]){
  for(let z=start;z< -120;z++)
    assert.ok(rise(x,z)>rise(x,z+1),'La Trobe descent '+[x,z])
}
assert.ok(rise(-696,-350)>12.7&&rise(-696,-182)<8.5)
assert.equal(rise(-657,-216),11.5)
assert.equal(rise(-648.5,-350),11.5)
for(const route of [
  [[-676,292.6],[-632,292.6],[-632,310.6],[-586,310.6]],
  [[-632,310.6],[-632,328],[-641,328],[-641,339],[-621,339],[-621,348]],
  [[-631.3,389],[-631.3,369.5]],
  [[-660,389],[-660,369.3],[-631.3,369.3],[-603,369.3],[-603,389]],
  [[-708,418],[-716,418],[-716,429]],
  [[-711.5,418],[-711.5,434],[-716,434]],
  [[-675,424],[-658,424],[-652,424],[-658,424],[-658,418],[-652,418]],
  [[-678,-216],[-658,-216],[-646,-216]],
  [[-710,-277],[-710,-206]]
]){
  for(const path of [route,route.slice().reverse()])
    followPath(path,rise(...path[0])-19.2,rise(...path.at(-1))-19.2)
}
motor.reset([-631.33,6,391])
motor.velocity.set(0,0,-20)
for(let i=1;i<=55&&!motor.action.anchor;i++)
  motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},0)
assert.ok(motor.action.anchor?.z<=370,'Royal Mint swing from William Street')
assert.ok(at(-634.4,rise(-634.4,335.08)-18.63,335.08).length,'pavilion table')
const parked=shapes.filter(s=>s.x> -658&&s.x< -592&&s.z>283&&s.z<320&&s.d===4.6)
assert.ok(parked.length>40&&parked.length<92,'Mint car park occupancy')
for(const car of parked){
  assert.ok(Math.abs(car.y-car.h/2+19.2-rise(car.x,car.z)-.067)<.001,'parked car on grade')
  assert.ok(!parked.some(c=>c!==car&&Math.abs(c.z-car.z)<4.6&&Math.abs(c.x-car.x)<1.87),
    'parked car overlap')
}
const settings=scene.getObjectByName('Mint Garden Pavilion dining')
ctx.camera={position:new Vector3(-631.3,2,339)}
ctx.advance(0)
assert.ok(settings.visible,'pavilion details at ground level')
ctx.camera.position=spawn
ctx.advance(0)
assert.ok(!settings.visible,'pavilion details culled at Rialto')
ctx.camera=null
console.log('Mint parking aisles, pavilion crossing, roofs, gates and William Street swing checked')
// The Swanston crossing now sits above the portico. Check the 22 m
// crossing on Swanston and the library footway independently of the rails.
assert.equal(rise(-696,-296),12.5)
assert.ok(Math.abs(rise(-656.9,-296)-12)<.01)
for(const z of [-350,-338.1,-314.9,-296])assert.equal(rise(-648.5,z),11.5)
for(const [z,h] of [[-377.2,25],[-331.1,24],[-318.5,23],[-278.4,22]])
  assert.ok(Math.abs(rise(-680,z)+10-h)<.2,'library footway contour '+z)
for(const [z,h] of [[-367.6,25],[-338.1,24],[-314.9,23],[-274.4,22]])
  assert.ok(Math.abs(rise(-696,z)+10-h)<.02,'library contour '+z)
for(const x of [-698,-694])for(let z=-400;z<=-250;z+=.5){
  const mid=(rise(x,z-13)+rise(x,z+13))*.5
  assert.ok(Math.abs(rise(x,z)-mid)<.2,'La Trobe tram chord '+[x,z])
}
// The northern lawn and the council paths must follow the same grade.
{
  const grass=scene.getObjectByName('State Library Victoria')
  for(const [x,z,path] of [[-675,-332],[-658,-322],[-649,-315],[-620,-316],
    [-660,-329.96,true],[-671,-339.17,true],[-680.3,-321.64,true],[-668,-313,true]]){
    const y=rise(x,z)-19.2
    probe.ray.origin.set(x,y+1.3,z)
    const surface=probe.intersectObject(grass)[0]
    assert.ok(surface&&Math.abs(surface.point.y-y-.023)<.002,'library grass '+[x,z])
    const walk=probe.intersectObjects(footways)[0]
    if(path)assert.ok(walk&&Math.abs(walk.point.y-y-.047)<.002,'library path '+[x,z])
    else assert.ok(!walk,'lawn covered by paving '+[x,z])
  }
  for(const x of [-696,-680,-671,-657,-650])for(let z=-396;z<-253;z++){
    assert.ok(Math.abs(rise(x+1,z)-rise(x,z))<.10,'library crossfall '+[x,z])
    assert.ok(Math.abs(rise(x,z+1)-rise(x,z))<.081,'library grade '+[x,z])
  }
  const level=p=>rise(...p)-19.2
  for(const route of [
    [[-710,-296],[-648,-296]],
    [[-712,-312.67],[-685,-312.67],[-683,-319],[-679.77,-321.96],[-666.54,-321.85],[-652.99,-335.75]],
    [[-683,-335.3],[-675.72,-335.3],[-670,-339.19],[-663,-339.19]],
    [[-679,-317],[-590,-317]],
    [[-675.5,-313],[-649.5,-341]],
    [[-702.7,-397],[-702.7,-238]],
    [[-688.9,-397],[-688.9,-238]],
    [[-699.1,-401],[-699.1,-242]],
    [[-692.7,-401],[-692.7,-242]]
  ])for(const path of [route,route.slice().reverse()])
    followPath(path,level(path[0]),level(path.at(-1)))
  // Stop 8 straddles the end of the northern lawn slope. The rendering
  // and the collision deck should both remain 36 cm above the road
  // between the two 3 m boarding ramps.
  const islands=scene.getObjectByName('Swanston tram platforms and wires')
  for(const z of [-300.28,-291.72]){
    for(let i=-39;i<=39;i++){
      const x=-637.7+i*.5,y=rise(x,z)-19.2
      const deck=y+.36-.08*Math.max(0,Math.abs(i)*.5-17)
      probe.ray.origin.set(x,y+.6,z)
      const hit=probe.intersectObject(islands)[0]
      assert.ok(hit&&Math.abs(hit.point.y-deck)<.003,'Stop 8 mesh '+[x,z,hit?.point.y,deck])
      assert.ok(at(x,deck-.09,z).some(s=>s.tag==='bridge'&&Math.abs(geo.top(s,x,z)-deck)<.003),
        'Stop 8 surface '+[x,z,deck])
    }
    const north=[-660,z],south=[-615,z]
    for(const [a,c] of [[north,south],[south,north]])
      followPath([a,c],level(a),level(c))
  }
  console.log('La Trobe north lawn, Swanston crossing, stop 8 decks, council paths and both tracks checked')
}
// Independent Vicmap crossings in metres AHD, including both ends
// of the Elizabeth valley and William crest.
for(const [z,ahd] of [[-955,34],[-461,28],[-431,27],[-396,26],[-211,19],
  [-197,18],[-180,17],[-150,16],[149,21],[587,21],[-735,26],[-559,29],[-483,29],[-114,15],[-12,15],
  [106,19],[192,22],[383,29],[409,29],[435,28],[485,25],[813,17]])
  assert.ok(Math.abs(rise(-696,z)+10-ahd)<.06,'La Trobe contour '+z)
assert.equal(rise(-696,-64),5)
assert.equal(rise(-696,400),19)
for(const [z,ahd] of [[-793,24],[-253,15],[-145,12],[-47,12],[29,16],
  [126,21],[259,26],[289,27],[674,15],[738,13]])
  assert.ok(Math.abs(rise(-464,z)+10-ahd)<.06,'Lonsdale contour '+z)
assert.equal(rise(-464,-64),2)
assert.equal(rise(-232,-64),0)
for(const [z,h] of [[-445,15],[-411,14],[-367,13],[-20,11],[-6,12],[10,13],[43,15],[57,16],[106,19]])
  assert.ok(Math.abs(rise(-232,z)+10-h)<.26,'Bourke contour '+z)
assert.equal(rise(0,350),5)
assert.ok(rise(232,-950)>8&&rise(232,-760)>4)
assert.equal(rise(232,-520),0)
assert.equal(rise(0,-296),0)
{
  // Ten Vicmap crossings of Little Lonsdale from 22 m to 13 m AHD.
  const axis=[-343.098,-317.368,-278.341,-262.548,-246.32,-225.646,-206.751,-182.879,-153.341,-97.886]
  for(const [i,z] of axis.entries())
    assert.ok(Math.abs(elevation(-580,z)+10-22+i)<.12,'Little Lonsdale contour '+z)
  for(let x=-615;x<=-464;x++){
    for(const z of [-297.9,-294.1]){
      const chord=(rise(x-13,z)+rise(x+13,z))/2
      assert.ok(Math.abs(rise(x,z)-chord)<.22,'Swanston tram pitch '+[x,z])
    }
    if(x<=-580)assert.ok(Math.abs(rise(x,-294.1)-rise(x,-297.9))<.001,'Swanston rail pair '+x)
  }
  // Stop 8 and the internal passage stay level while both kerbs fall.
  for(const z of [-300.28,-291.72])assert.ok(Math.abs(rise(-615.2,z)-11.5)<1e-6)
  for(let x=-636;x<=-609;x+=3)for(let z=-230;z<=-185;z+=3)
    assert.ok(Math.abs(rise(x,z)-11.5)<1e-6,'Shot Tower Square floor '+[x,z])
  const level=([x,z])=>elevation(x,z)-19.2
  for(const path of [
    [[-584.7,-280],[-584.7,-136]],[[-582,-291],[-582,-72]],[[-580,-291],[-580,-75]],
    [[-578,-286],[-578,-82]],[[-584.5,-278],[-584.5,-290],[-620,-290]],
    [[-618,-305],[-580,-305],[-545,-305]],[[-614,-317],[-590,-317]],
    [[-642,-273],[-642,-285]],[[-600,-75],[-580,-75],[-521,-75]],[[-615,-224],[-615,-192]]
  ])for(const route of [path,path.slice().reverse()])
    followPath(route,level(route[0]),level(route.at(-1)))
  const main=scene.getObjectByName('Melbourne Central'),lane=scene.getObjectByName('Lane paving')
  const sight=new Raycaster(new Vector3(),new Vector3(-1,0,0),0,2.1)
  for(let z=-280;z<=-136;z+=1.5){
    const y=level([-585.9,z])
    sight.ray.origin.set(-584,y+.12,z)
    assert.ok(sight.intersectObject(main).length&&at(-586.2,y+.05,z).length,'south wall base '+z)
    for(const x of [-584,-581,-578]){
      const h=level([x,z])
      probe.ray.origin.set(x,h+.2,z)
      const hit=probe.intersectObject(lane)[0]
      assert.ok(hit&&Math.abs(hit.point.y-h-.035)<.005,'Little Lonsdale paving '+[x,z])
      assert.ok(Math.abs(rise(x,z+1)-rise(x,z))<=.081,'Little Lonsdale pitch '+[x,z])
    }
  }
  for(const [x,z] of streetTrees){
    if(x< -586||x> -584||z< -276||z> -143)continue
    probe.ray.origin.set(-584.9,level([-584.9,z])+5.5,z)
    assert.equal(probe.intersectObject(main).length,0,'awning through tree '+z)
  }
  for(const z of [-148,-156,-166,-208,-218,-235,-253,-272]){
    const x=-584.9,y=level([x,z])
    probe.ray.origin.set(x,y+7,z)
    const hit=probe.intersectObject(main)[0]
    assert.ok(hit&&hit.point.y>y+3.5&&hit.point.y<y+5,'stepped awning clearance '+z)
    motor.reset([x,y+7,z])
    for(let i=1;i<=90;i++)motor.step(i/60,1/60)
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.abs(motor.position.y-hit.point.y)<.02,'stepped awning landing '+z)
  }
  console.log('Little Lonsdale contours, two-way walks, Central shopfronts, eight awnings and Stop 8 checked')
}
// The high side of City Square meets the hill. Keep the station gates,
// hotel entrance and the Town Hall portico on their level landings.
assert.equal(rise(62.5,-344),0)
assert.equal(rise(36,-325),0)
assert.equal(rise(-43.5,-313),0)
{
  // Vicmap crossings on Little Collins (23 to 11 m AHD) and Collins
  // (24 to 11 m). Check the actual contour positions between grid nodes.
  for(const [x,first,axis] of [
    [-116,23,[-523.188,-489.702,-472.139,-450.12,-433.236,-416.787,-399.319,
      -379.596,-368.833,-346.979,-331.211,-318.026,-302.611]],
    [0,24,[-513.689,-497.269,-484.187,-469.188,-455.171,-439.484,-426.766,
      -408.62,-393.293,-379.621,-363.592,-346.02,-328.475,-315.235]]
  ]){
    const errors=axis.map((z,i)=>Math.abs(elevation(x,z)+10-first+i))
    assert.ok(Math.max(...errors)<.53&&errors.reduce((a,b)=>a+b)/axis.length<.16,
      'Russell to Swanston contour fit '+[x,...errors])
  }
  for(let z=-520;z<=-296;z+=.25){
    assert.ok(Math.abs(elevation(-1.9,z)-elevation(1.9,z))<.001,'Collins track pair '+z)
    for(const x of [-1.9,1.9]){
      const mean=(elevation(x,z-13)+elevation(x,z+13))/2
      assert.ok(Math.abs(elevation(x,z)-mean)<.22,'Collins tram pitch '+[x,z])
    }
  }
  const level=([x,z])=>elevation(x,z)-19.2
  for(const route of [
    [[-121,-509],[-121,-307]], [[-116,-512],[-116,-310]], [[-113.4,-509],[-113.4,-311]],
    [[-120,-313],[-57,-313]], [[-10.6,-312],[-10.6,-517]], [[10.6,-312],[10.6,-517]],
    [[12,-320],[33,-320]], [[14,-340],[20,-340],[20,-330]], [[30,-312],[30,-336]]
  ])for(const path of [route,route.slice().reverse()])
    followPath(path,level(path[0]),level(path.at(-1)))
  for(const [name,x,start,end,offset] of [['Lane paving',-119,-510,-313,.035],
    ['City Square',18.64,-343,-311,.1255],['City Square',22,-343,-311,.1255]]){
    const mesh=scene.getObjectByName(name)
    for(let z=start;z<=end;z+=2.25){
      const ground=level([x,z])
      probe.ray.origin.set(x,ground+.25,z)
      const hit=probe.intersectObject(mesh)[0]
      assert.ok(hit&&Math.abs(hit.point.y-ground-offset)<.005,'paving contact '+[name,x,z])
    }
  }
  console.log('Collins and Little Collins hills, 27 crossings, both tracks and City Square apron checked')
}
for(const [x,z,d] of [[15,-384,1],[-17,-382.5,-1]]){
  for(const u of [-8,0,8]){
    const y=rise(x,z+u)-19.2
    assert.ok(at(x+d*.2,y+.05,z+u).length,'theatre wall meets grade '+[x,z+u])
  }
}
assert.ok(rise(-464,-992)>18&&rise(-464,400)>12)
assert.ok(rise(-232,-992)===24&&rise(0,-760)>13)
for(const [x,from,to] of [[-689,-955,858],[-689,858,-955],[-457,-955,858],[-457,858,-955],
  [-225,-949,-320],[-225,-320,-949],[-225,-43,154],[-225,154,-43],[7,-930,-309],[7,-309,-930],[-10.5,-409,-310],[-10.5,-310,-409],[239,-935,-545],[239,-545,-935]]){
  const dir=Math.sign(to-from)
  motor.reset([x,-19.19+rise(x,from),from])
  for(let i=1;i<Math.ceil(Math.abs(to-from)*10+100)&&dir*(to-motor.position.z)>1;i++){
    motor.step(i/60,1/60,{y:1},dir===1?Math.PI:0)
    const p=motor.position
    assert.ok(Math.abs(p.y+19.2-rise(p.x,p.z))<.04,'grade contact '+p.toArray())
  }
  assert.ok(Math.abs(motor.position.z-to)<1.1,'graded street walk '+motor.position.toArray())
}
// Check north–south grades on the traffic lanes beside the tram grid.
for(const [name,z,end] of [['Elizabeth',-57,-235],['Russell',-521,218],['Spring',-992,218],['William',407,215],['Queen',175,215]])
for(const [from,to] of [[-700,end],[end,-700]]){
  const dir=Math.sign(to-from)
  motor.reset([from,-19.19+rise(from,z),z])
  for(let i=1;i<Math.ceil(Math.abs(to-from)*10+100)&&dir*(to-motor.position.x)>1;i++){
    motor.step(i/60,1/60,{y:1},-dir*Math.PI/2)
    const p=motor.position
    assert.ok(Math.abs(p.y+19.2-rise(p.x,p.z))<.04,name+' grade '+p.toArray())
  }
  assert.ok(Math.abs(motor.position.x-to)<1.1,name+' walk '+motor.position.toArray())
}
console.log('Hoddle Grid road and rail elevations, tram pitch and two-way hill runs checked')
const swanston=rise(-634,-320)
assert.equal(land(-634,-320),'ground','library forecourt')
assert.equal(at(-634,-18.8+swanston,-320).length,0)
motor.reset([-634.5,-19.18+swanston,-318])
for(let j=1;j<=720&&motor.position.z> -397;j++)motor.step(j/60,1/60,{y:1},0)
assert.ok(motor.position.z<=-397,'library ascent '+motor.position.toArray())
assert.ok(Math.abs(motor.position.y-swanston+19.2-8.7)<.08,'reading room floor')
assert.ok(at(-634.5,-10+swanston,-402).length,'central desk')
assert.ok(at(-630.86,-10+swanston,-393.22).length,'radial desk')
for(let j=1;j<=720&&motor.position.z< -319;j++)motor.step(12+j/60,1/60,{y:1},Math.PI)
assert.ok(motor.position.z>=-319,'library exit '+motor.position.toArray())
assert.equal(motor.action.mode,'ground')
console.log('Northern landmarks and reading room round trip checked')

// State Library facades. Entries 5 and 6 are solid all the way across,
// including at street level. Keep access to both outside landings.
{
  const datum=rise(-634.5,-329),h=datum+6.68,level=datum-19.2
  const y=([x,z,height])=>(height??rise(x,z))-19.2
  for(const path of [
    [[-634.5,-519.2],[-634.5,-512.95,h]],
    [[-689.5,-445],[-683.67,-445,h]],
    [[-685.51,-460.63],[-685.51,-448,h],[-683.56,-448,h],[-683.56,-445,h]],
    [[-687.98,-477],[-687.98,-400]],
    [[-662,-516.7],[-617,-516.7]],
    [[-583.36,-510],[-583.36,-343]]
  ]){
    for(const route of [path,[...path].reverse()])followPath(route,y(route[0]),y(route.at(-1)))
  }
  for(let d=-1.5;d<=1.51;d+=.5){
    assert.ok(at(-634.5+d,h-18.6,-512.06).length,'Russell facade')
    assert.ok(at(-682.78,h-18.6,-445+d).length,'La Trobe facade')
  }
  const building=scene.getObjectByName('State Library Victoria')
  for(const [x,z,roof] of [
    [-656,-385,13],[-610.3,-380,13],[-656,-420,12.5],[-614,-420,12.5],
    [-672,-444,25],[-674.95,-400,23.5],[-640,-358.83,15.5],[-596.21,-383,15.5],
    [-681.88,-503.48,20.5],[-638.5,-506,24],[-635,-497.9,24.5],[-667.56,-501.33,27],
    [-601.49,-501.32,27.5],[-634.5,-466,20.5],[-644,-466,19.33],[-604.85,-467,20.5],
    [-613.2,-404,33.26],[-634.5,-402,43.5]
  ]){
    probe.ray.origin.set(x,64,z)
    const hit=probe.intersectObject(building)[0]
    // Allow the 9 cm deep glazing ribs and ridge flashings.
    assert.ok(hit&&Math.abs(hit.point.y-level-roof)<.1,'library roof '+[x,z,roof])
    motor.reset([x,level+roof+2,z])
    for(let j=1;j<=110;j++)motor.step(j/60,1/60)
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.abs(motor.position.y-level-roof)<.02,'library landing '+[x,z,roof])
  }
  for(const dir of [-1,1])for(const alongRussell of [false,true]){
    const x=alongRussell?-634.5-dir*28:-696,z=alongRussell?-520.58:-444-dir*29
    const yaw=alongRussell?-dir*Math.PI/2:dir>0?Math.PI:0
    motor.reset([x,8.6,z])
    motor.velocity[alongRussell?'x':'z']=dir*25
    let frames=0
    for(let j=1;j<=103;j++){
      motor.step(j/60,1/60,{y:1,grip:j<=78,gripDown:j===1},yaw)
      if(motor.action.mode==='swing'&&motor.action.anchor)frames++
    }
    const d=alongRussell?motor.position.x-x:motor.position.z-z
    assert.ok(frames>60&&dir*d>40,'library swing '+[x,z,dir])
  }
  console.log('Library street facades, exterior walks, 18 roof contacts and four swings checked')
}

assert.ok(ctx.edges.some(([axis,n])=>axis==='z'&&n<=-1190))
for(let x=-430;x<220;x++)assert.equal(at(x,-18.8+rise(x,-992),-992).length,0,'Spring St '+x)
// The old grid line remains walkable. Check the actual curved rails too.
for(let x=-439;x< -268;x+=2){
  for(const offset of [-2.6,-1.2,1.2,2.6]){
    const z=springZ(x,offset),y=rise(x,z)-19.2
    assert.equal(at(x,y+.34,z).length,0,'Spring rail clearance '+[x,z])
    probe.ray.origin.set(x,50,z)
    const hit=probe.intersectObject(road)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y-.128)<.006,'Spring rail grade '+[x,z,hit?.point.y,y])
  }
}
const garden=scene.getObjectByName('Tianjin Garden')
garden.material.side=DoubleSide
const surfaceHeights=[-382,-378].map(x=>{
  probe.ray.origin.set(x,40,-997.6)
  return probe.intersectObject(garden)[0].point.y
})
assert.ok(Math.abs(surfaceHeights[0]-surfaceHeights[1])<.001,'level garden pool')
assert.ok(surfaceHeights[0]>rise(-382,-997.6)-19.2,'pool above slope')
for(const route of [
  [[-397,-991.3],[-369.35,-991.3],[-369.35,-996.32],[-369.35,-1001]],
  [[-359,-995.8],[-364,-992],[-388,-992],[-390,-997],[-385,-997]]
]){
  for(const path of [route,route.slice().reverse()])
    followPath(path,rise(...path[0])-19.2,rise(...path.at(-1))-19.2)
}
console.log('Tianjin Garden pool, pavilion crossing, both traffic lanes and graded rails checked')
assert.ok(scene.getObjectByName('Swanston tram platforms and wires'))
for(const [t,x] of [[40,-637.7],[79,-296.4],[130,60.5],[163,327.5],[223,736.6],[252,1055.5]]){
  for(const time of [t-1,t+1,600-t-1,600-t+1]){
    const stop=ctx.movers(time)[20]
    assert.equal(stop.x,x,'station dwell')
    assert.ok(Math.abs(stop.y+19.2-1.97-roadElevation(stop.x,stop.z))<.01)
  }
}
// The capital lettering helper skips digits. Count the stop number's
// seven-segment strokes separately, to the left of the station name.
const strokes=[]
stopLabel({quad:(a,b,c,d)=>strokes.push((a[0]+b[0]+c[0]+d[0])/4)},
  '3  FLAGSTAFF STATION',.096,.46,0xffffff)
assert.equal(strokes.filter(x=>x< -3.3).length,5,'Flagstaff stop number')
const through=[
  [0,0,[-678,-252,-23,338,771],[-687,-251,-20,349,773]],
  [8,232,[-585,-234,-21,245,581,814],[-585,-234,-19,247,588,814]],
  [12,-232,[-619,-239,-107,231,437],[-568,-239,-101,235,439]],
  [16,-696,[-636.5,-346.5,-17.9,344.1,745.05],[-636.5,-346.5,-17.9,346.1,745.05]]
]
const visited=through.map(()=>[new Set(),new Set()])
const docked=[]
const laShelters=scene.getObjectByName('La Trobe Street shelters')
for(const p of boarding.filter(p=>Math.abs(p.x+696)<6&&p.z!==-939)){
  const u=p.x+.18*p.side
  for(const k of [-10,-6,-2,2,6,10]){
    const v=p.z+k
    const y=-19.2+3.435+(roadElevation(u,v-2)+roadElevation(u,v+2))/2
    probe.ray.origin.set(u,y+2,v)
    const hit=probe.intersectObject(laShelters)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.01,'Route 30 roof '+[u,v,y,hit?.point.y])
    assert.ok(at(u,y-.06,v).some(s=>s.grip&&s.tag==='shelter'),'Route 30 grip')
    motor.reset([u,y+2,v])
    for(let j=1;j<=90;j++)motor.step(j/60,1/60)
    assert.ok(Math.abs(motor.position.y-y)<.04,'Route 30 landing '+motor.position.toArray())
  }
}
console.log('La Trobe Street ten shelters, sixty grade sections and landings checked')
for(const p of boarding){
  const u=p.x-.43*p.side
  assert.ok(ctx.mapBlocks.list.some(g=>Math.abs(g.center[0]-u)<.01&&Math.abs(g.center[1]-p.z)<.01),
    'missing platform walkers '+p.name)
  assert.equal(platformRise(u,p.z),.3)
  for(const delta of [-.4,0,.4]){
    const v=p.z+delta*p.length
    probe.ray.origin.set(u,50,v)
    const top=probe.intersectObject(road)[0]
    assert.ok(top&&Math.abs(top.point.y+19.2-rise(u,v))<.005,'platform mesh '+[u,v])
  }
  assert.equal(platformRise(p.x-3*p.side,p.z),0)
  const l=p.z-p.length/2-2.6,r=p.z+p.length/2+2.6
  followPath([[u,l],[u,r]],rise(u,l)-19.2,rise(u,r)-19.2)
  followPath([[u,r],[u,l]],rise(u,r)-19.2,rise(u,l)-19.2)
  for(let v=p.z-p.length/2+1;v<p.z+p.length/2;v++){
    assert.equal(at(u,rise(u,v)-19.19,v).filter(s=>!s.dynamic).length,0,'platform clearance '+[u,v])
  }
}
// Route 58 runs on a 480 s loop. Check the joint cycle with 600 s services.
const route58=[25,26,32,33]
for(let t=0;t<2400;t+=.25){
  const trams=ctx.movers(t).slice(0,tramCount)
  const next=ctx.movers(t+.25)
  if(t<600)for(const [k,[i,x]] of through.entries()){
    const car=trams[i],side=Math.sign(car.x-x),set=visited[k][side<0?0:1]
    if(i===8&&car.z<=-720||car.z===-939||car.z>1000||x===-232&&car.z===811||next[i].z!==car.z)continue
    if(!set.has(car.z))docked.push([i,t+1,side,car.z])
    set.add(car.z)
  }
  for(const [i,a] of trams.entries()){
    if(a.z>1020||t>=600&&!route58.includes(i))continue
    const extension=i>=8&&i<12&&a.z<=-720||route58.includes(i)&&a.x>75&&a.x<225
    if(!extension)assert.ok(a.z>=-939,'eastern terminus')
    if(t<600)for(const d of extension?[-13,-7,0,7,13]:[-13,0,13]){
      for(const u of extension?[-1,0,1]:[0]){
        const x=a.x+d*Math.sin(a.yaw)+u*Math.cos(a.yaw)
        const z=a.z+d*Math.cos(a.yaw)-u*Math.sin(a.yaw)
        if(!extension){
          const surface=-18.8+roadElevation(x,z)
          assert.ok(!at(x,surface,z).some(s=>!s.dynamic&&geo.top(s,x,z)>surface),'tram blocked at '+[x,z])
          continue
        }
        const y=a.y+a.slope*d
        const obstacles=geo.query(x-1,z-1,x+1,z+1,[],y-1.55,y+1.55)
        assert.ok(!obstacles.some(s=>!s.dynamic&&geo.overlap(s,x,z,.45)&&geo.top(s,x,z)>y-1.55),
          'tram blocked at '+[i,t,x,z])
      }
    }
    for(const b of t<600?trams.slice(i+1):trams){
      if(a===b)continue
      if(Math.abs(a.x-b.x)>28||Math.abs(a.z-b.z)>28)continue
      assert.ok(separated(a,b),'tram conflict at '+[t,a.x,a.z,b.x,b.z])
    }
  }
}
for(const [k,[,,east,west]] of through.entries())for(const [i,expected] of [east,west].entries())
  assert.deepEqual([...visited[k][i]].sort((a,b)=>a-b),expected)
const streetTrams=scene.children.filter(m=>m.name.endsWith(' Street tram'))
for(const [x,,mid] of elizabethStops)for(const side of mid===150?[1]:[1,-1]){
  const time=side>0?mid:300-mid
  ctx.advance(time)
  const door=streetTrams[29].getObjectByName('Tram door 1')
  assert.ok(door.visible&&door.scale.x===side&&door.position.z<-.6,'Elizabeth boarding '+x)
  ctx.advance(time+6)
  assert.ok(!door.visible)
  const z=-64-side*4.15,path=[-22,-15,0,15,22].map(d=>[x+d,z])
  const start=-19.2+roadElevation(x-22,z),end=-19.2+roadElevation(x+22,z)
  followPath(path,start,end)
  followPath(path.reverse(),end,start)
}
for(const start of [23,57,91,137,161,173,217]){
  const car=ctx.movers(start)[29]
  motor.reset([car.x,car.y+car.h/2,car.z],0,start)
  for(let j=1;j<=120;j++)motor.step(start+j/60,1/60)
  const p=motor.position,q=ctx.movers(start+2)[29]
  assert.equal(motor.action.mode,'ground')
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.15,'Elizabeth roof ride '+start)
}
console.log('Elizabeth Street boarding, seven platform walks and moving roof rides checked')
for(const [x,,mid] of platforms)for(const side of [-1,1]){
  const time=side===1?mid:600-mid
  ctx.advance(time)
  const door=streetTrams[20].getObjectByName('Tram door 1')
  assert.ok(door.visible&&door.scale.x===side&&door.position.z<-.6,'Swanston boarding '+x)
  ctx.advance(time+3)
  assert.ok(!door.visible)
  const path=[-22,-15,0,15,22].map(d=>[x+d,swanCentre(x+d)-side*4.15])
  const y=point=>-19.2+roadElevation(...point)
  const start=y(path[0]),end=y(path.at(-1))
  followPath(path,start,end)
  followPath(path.reverse(),end,start)
}
for(const [i,side] of [-1,1].entries()){
  const index=27+i,tram=streetTrams[index]
  assert.equal(tram.name,'Spencer Street tram')
  for(const [stop,x] of [320.2,523.5].entries()){
    const time=3+50*stop+(side<0?150:0)
    ctx.advance(time)
    const body=ctx.movers(time)[index],door=tram.getObjectByName('Tram door 1')
    assert.ok(Math.abs(body.x-x)<.01&&Math.abs(body.z-862+side*1.66)<.01)
    assert.ok(door.visible&&door.scale.x===side&&door.position.z<-.6,'Spencer boarding side')
    ctx.advance(time+4)
    assert.ok(!door.visible)
    for(const k of [-8,6]){
      const z=862-side*4.7,y=roadElevation(x+k,z)-19.2+3.29
      assert.ok(at(x+k,y-.06,z).some(s=>s.grip&&s.tag==='shelter'),'Spencer shelter grip')
      motor.reset([x+k,y+2,z])
      for(let j=1;j<=90;j++)motor.step(j/60,1/60)
      assert.ok(Math.abs(motor.position.y-y)<.04,'Spencer shelter landing')
    }
    const z=862-side*4.7,path=[-21,-15,0,15,21].map(d=>[x+d,z])
    const y=d=>-19.2+roadElevation(x+d,z)+(stop?.04:0)
    followPath(path,y(-21),y(21))
    followPath(path.reverse(),y(21),y(-21))
  }
  for(const start of [13,21,29,37,63,71,79,87]){
    const car=ctx.movers(start)[index]
    motor.reset([car.x,car.y+car.h/2,car.z],0,start)
    for(let j=1;j<=120;j++)motor.step(start+j/60,1/60)
    const p=motor.position,q=ctx.movers(start+2)[index]
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.1,'Spencer roof ride '+start)
  }
}
console.log('Route 96 Batman Park and Casino stops, doors and roof rides checked')
const exchange=scene.getObjectByName('Southern Cross tram interchange')
for(const [i,side] of [-1,1].entries()){
  const offset=i===0?150:0,index=27+i,tram=streetTrams[index],z=864-side*4.4
  const station=i===0?-87.09:-40.19,bourke=i===0?784.52:811
  assert.ok(ctx.mapBlocks.list.some(({center:[x,v]})=>Math.hypot(x+62.85,v-z)<.01),'stop 122 passengers')
  assert.equal(pedestrianRise(station,z),.19)
  const path=[[-108,z],[-99,z,.34],[-26,z,.34],[-17,z]]
  followPath(path,-19.2,-19.2)
  followPath(path.reverse(),-19.2,-19.2)
  for(const centre of [-87.09,-62.85,-40.19]){
    const x=centre+.6 // Avoid the raised seam on the high-detail roof.
    const y=-19.2+3.465
    probe.ray.origin.set(x,y+2,z)
    const hit=probe.intersectObject(exchange)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'stop 122 roof')
    assert.ok(at(x,y-.06,z).some(s=>s.grip&&s.tag==='shelter'),'stop 122 shelter grip')
    motor.reset([x,y+2,z])
    for(let j=1;j<=90;j++)motor.step(j/60,1/60)
    assert.ok(Math.abs(motor.position.y-y)<.04,'stop 122 shelter landing')
  }
  for(const gauge of [1.2,2.6])for(let j=0;j<22;j++){
    const [x,v]=spencerPoint(tangent-arc*(j+.5)/22,gauge*side)
    probe.ray.origin.set(x,-18,v)
    const hit=probe.intersectObject(exchange)[0]
    assert.ok(hit&&Math.abs(hit.point.y+19.2-.228)<.004,'Bourke turnout rail '+[x,v])
  }
  for(const local of [375,425,488]){
    const time=local+offset,onBourke=local===425
    const x=onBourke?-232+side*1.9:station,v=onBourke?bourke:864-side*1.9
    ctx.advance(time)
    const car=ctx.movers(time)[index],door=tram.getObjectByName('Tram door 1')
    assert.ok(Math.hypot(car.x-x,car.z-v)<.01&&Math.abs(car.yaw-(onBourke?0:Math.PI/2))<.001)
    assert.ok(door.visible&&door.scale.x===side&&door.position.z<-.6,'Southern Cross doors')
    ctx.advance(time+6)
    assert.ok(!door.visible,'doors closed before departure')
  }
  for(const local of [300,362,405,408,411,414,450,453,456,512,570]){
    const start=local+offset,car=ctx.movers(start)[index]
    motor.reset([car.x,car.y+car.h/2,car.z],0,start)
    for(let j=1;j<=120;j++)motor.step(start+j/60,1/60)
    const p=motor.position,q=ctx.movers(start+2)[index]
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.1,'Southern Cross tram ride '+start)
  }
}
console.log('Route 96 Southern Cross ramps, six shelters, Bourke rails, door sides and moving roof rides checked')
const junctionMesh=scene.getObjectByName('Clarendon Street Junction')
for(const [index,side] of [[27,-1],[28,1]]){
  const time=129+(side<0?150:0)
  ctx.advance(time)
  const body=ctx.movers(time)[index],door=streetTrams[index].getObjectByName('Tram door 1')
  const [x,z,yaw]=junctionPoint(junctionStop,side*1.66)
  assert.ok(Math.hypot(body.x-x,body.z-z)<.01&&Math.abs(body.yaw-yaw)<.001)
  assert.ok(door.visible&&door.scale.x===side&&door.position.z<-.6,'Normanby doors')
  ctx.advance(time+4)
  assert.ok(!door.visible)
  const path=[-25,-19,0,19,25].map(k=>junctionPoint(junctionStop+k,side*4.41).slice(0,2))
  const a=rise(...path[0])-19.2,c=rise(...path.at(-1))-19.2
  followPath(path,a,c)
  followPath(path.reverse(),c,a)
  for(const k of [-11,11]){
    const [u,v]=junctionPoint(junctionStop+k,side*4.85),y=-19.2+elevation(u,v)+3.42
    probe.ray.origin.set(u,y+2,v)
    const hit=probe.intersectObject(junctionMesh)[0]
    assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'Normanby roof')
    motor.reset([u,y+2,v])
    for(let j=1;j<=90;j++)motor.step(j/60,1/60)
    assert.ok(Math.abs(motor.position.y-y)<.04,'Normanby shelter landing')
  }
  for(const t of [73,99,103,162,167,194]){
    const start=t+(side<0?150:0),car=ctx.movers(start)[index]
    motor.reset([car.x,car.y+car.h/2,car.z],0,start)
    for(let j=1;j<=120;j++)motor.step(start+j/60,1/60)
    const p=motor.position,q=ctx.movers(start+2)[index]
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.1,'Normanby tram ride '+start)
  }
}
console.log('Route 96 junction, boarding, four shelters and roof rides through both turns checked')
for(const [x,,mid] of williamStops)for(const side of [-1,1]){
  const t=side>0?mid:480-mid
  ctx.advance(t)
  const tram=ctx.movers(t)[25],door=streetTrams[25].getObjectByName('Tram door 1')
  assert.ok(Math.hypot(tram.x-x,tram.z-400+side*1.9)<.01,'William stop '+x)
  assert.ok(door.visible&&door.scale.x===side&&door.position.z<-.6,'William door '+x)
  ctx.advance(t+3)
  assert.ok(!door.visible)
  const z=400-side*4.15,path=[-22,-15,0,15,22].map(d=>[x+d,z])
  const y=d=>roadElevation(x+d,z)-19.2
  followPath(path,y(-22),y(22))
  followPath(path.reverse(),y(22),y(-22))
}
for(const start of [48,93,132,136,142,151,157,165,177,182,294,325,344,416]){
  const car=ctx.movers(start)[25]
  motor.reset([car.x,car.y+car.h/2,car.z],0,start)
  for(let j=1;j<=120;j++)motor.step(start+j/60,1/60)
  const p=motor.position,q=ctx.movers(start+2)[25]
  assert.equal(motor.action.mode,'ground')
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.16,'William roof ride '+start+' '+p.toArray())
}
console.log('William Street six platforms, both turns and Market Street roof rides checked')
const queensMesh=scene.getObjectByName('Queens Bridge and Route 58')
queensMesh.material.side=DoubleSide
for(const [i,s] of [-1,1].entries()){
  const index=26-i
  const path=[-55,0,24,48,72,96,154].map(d=>[...qPoint(d,s*12.64),qLevel(d)+.04])
  followPath(path,-19.16,-19.16)
  followPath(path.slice().reverse(),-19.16,-19.16)
  for(let d=1;d<96;d+=2){
    const [x,z]=qPoint(d,s*12.64)
    probe.ray.origin.set(x,30,z)
    assert.ok(probe.intersectObject(queensMesh).some(hit=>Math.abs(hit.point.y+19.2-qLevel(d)-.122)<.01),'Queens footway '+d)
    assert.ok(at(x,-19.4+qLevel(d),z).some(p=>p.tag==='bridge'&&Math.abs(geo.top(p,x,z)+19.16-qLevel(d))<.01),'Queens support')
  }
  for(const [stop,[d,label]] of qStops.entries()){
    const way=[d-23,d-16,d+16,d+23].map(t=>qPoint(t,s*4.62))
    followPath(way,-19.16,-19.16)
    followPath(way.reverse(),-19.16,-19.16)
    const t=s>0?193+stop*30:47-stop*30,[x,z]=qPoint(d,s*1.9)
    ctx.advance(t)
    const body=ctx.movers(t)[index],door=streetTrams[index].getObjectByName('Tram door 1')
    assert.ok(Math.hypot(body.x-x,body.z-z)<.01,label+' tram position')
    assert.ok(door.visible&&door.scale.x===s&&door.position.z<-.6,label+' boarding side')
    ctx.advance(t+4)
    assert.ok(!door.visible,label+' door closed')
  }
  for(const start of (s>0?[199,202,205,208,211,214]:[23,26,29,32,35,38])){
    const car=ctx.movers(start)[index]
    motor.reset([car.x,car.y+car.h/2,car.z],0,start)
    for(let j=1;j<=120;j++)motor.step(start+j/60,1/60)
    const p=motor.position,q=ctx.movers(start+2)[index]
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.1,'Queens tram roof ride '+start)
  }
}
console.log('Queens Bridge deck contact, both walks, four Route 58 platforms and roof rides checked')
for(const [i,time,side,z] of docked){
  const tram=streetTrams[i],door=tram.getObjectByName('Tram door 1')
  ctx.advance(time)
  assert.equal(tram.position.z,z)
  assert.ok(door.visible&&door.scale.x===side&&door.position.z<-.6,'boarding side '+[i,time,z])
  ctx.advance(time+3)
  assert.ok(!door.visible,'closed before departure '+[i,time,z])
}
for(const [index,[d,name]] of parkStops.entries()){
  for(const side of [-1,1]){
    const [x,z,,yaw]=parkTrack(d,side*4.5)
    assert.ok(ctx.mapBlocks.list.some(({center:[a,b]})=>Math.hypot(a-x,b-z)<.01),name+' passengers')
    const walk=[-18,18].map(v=>[x+v*Math.sin(yaw),z+v*Math.cos(yaw)])
    followPath(walk,-18.9,-18.9)
    followPath(walk.reverse(),-18.9,-18.9)
    const start=index===0?251:276,time=(side<0?start:594-start-3)+1.5-30
    const [u,v]=parkCar(d,side)
    ctx.advance(time)
    const body=ctx.movers(time)[8],door=streetTrams[8].getObjectByName('Tram door 1')
    assert.ok(Math.hypot(body.x-u,body.z-v)<.01&&body.yaw===yaw,name+' position '+side)
    assert.ok(door.visible&&door.scale.x===side&&door.position.z<-.6,name+' open')
    ctx.advance(time+2)
    assert.ok(!door.visible,name+' closed')
  }
}
// The northern gable straddles the map edge. Raycast both, then
// traverse only the playable part of each platform.
for(const [side,d,offset,h] of [[-1,767.4,6.4,3.8],[1,768.2,5.1,3.9]]){
  const [x,z]=parkTrack(d,side*offset)
  probe.ray.origin.set(x,10,z)
  const hit=probe.intersectObject(tramway)[0]
  assert.ok(hit&&Math.abs(hit.point.y+19.2-h)<.01,'7B ridge '+side)
  const walk=[720,739,746,755,side<0?764:774].map(v=>parkTrack(v,side*4.5).slice(0,2))
  followPath(walk,-18.9,-18.9)
  followPath(walk.reverse(),-18.9,-18.9)
  const [a,b]=parkTrack(755,side*4.5)
  assert.ok(ctx.mapBlocks.list.some(({center:[u,v]})=>Math.hypot(u-a,v-b)<.01),'7B eastern passengers')
  for(let pos=740;pos<=775;pos++){
    const [u,v]=parkCar(pos,side),[a,b]=parkTrack(pos,side*3.48)
    assert.ok(Math.hypot(u-a,v-b)>1.54,'7B car clearance '+pos)
  }
}
console.log('Both Rod Laver Arena gables and extended platform walks checked')
for(const u of [13.5,-13.5]){
 const path=Array.from({length:28},(_,i)=>parkTrack(65+i*10,u).slice(0,2))
 followPath(path,-19.03+parkTrack(65)[2],-19.03+parkTrack(335)[2])
 followPath(path.reverse(),-19.03+parkTrack(335)[2],-19.03+parkTrack(65)[2])
}
// Ride both directions through the turn and down the grade. Beyond
// 7B the map edge must stop the rider while the tram turns off-map.
for(const start of [184,187,195,203,215,240,247,260,312,327,338,343]){
  const car=ctx.movers(start)[8]
  motor.reset([car.x,car.y+car.h/2,car.z],0,start)
  for(let i=1;i<=120;i++)motor.step(start+i/60,1/60)
  const p=motor.position,q=ctx.movers(start+2)[8]
  if(q.z< -1190){
    assert.ok(p.z>=-1190,'rider escaped map')
    continue
  }
  assert.equal(motor.action.mode,'ground')
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.1,'tram roof ride '+start)
}
const barakStairs=[[545.9,-961.93,0],...stopAccess]
const barakDeck=scene.getObjectByName('William Barak Bridge')
barakDeck.material.side=DoubleSide
for(const path of [barakWalk.slice(0,-1),treetopWalk,
  [...treetopWalk.slice(0,3),...courtLink,[832,-978,0]],
  barakStairs.concat(barakWalk.slice(5,-1)),barakStairs.concat(barakWalk.slice(0,4).reverse())]){
  for(const way of [path,path.slice().reverse()]){
    followPath(way.map(p=>p.slice(0,2)),way[0][2]-19.2,way.at(-1)[2]-19.2)
  }
}
for(const path of [barakWalk,treetopWalk,courtLink,stopAccess]){
  for(let i=1;i<path.length;i++){
    const [x,z,h]=path[i-1],[a,c,k]=path[i]
    for(const t of [.25,.5,.75]){
      const u=x+t*(a-x),v=z+t*(c-z),top=-19.2+h+t*(k-h)
      probe.ray.origin.set(u,45,v)
      assert.ok(probe.intersectObject(barakDeck).some(hit=>Math.abs(hit.point.y-top)<(path===stopAccess ? .17 : .025)),
        'footbridge mesh '+[u,v])
    }
  }
}
for(const [x,z,dir] of [[551,-925,1],[600,-977,-1],[554,-1010,1]]){
  motor.reset([x,-15,z])
  motor.velocity.set(dir*20,0,0)
  let attached=0
  for(let i=1;i<=45;i++){
    motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},-dir*Math.PI/2)
    const anchor=motor.action.anchor
    if(motor.action.mode==='swing'&&anchor&&anchor.x>560&&anchor.x<594&&
      anchor.z< -910&&anchor.z> -1015&&anchor.y> -9)attached++
  }
  assert.ok(attached>25,'Barak swing '+[x,z,dir,attached])
}
console.log('Barak Bridge, treetop crossing, stop stairs and Western Courts link checked')
console.log('Route 70 platforms, dwells and doors checked in both directions')
console.log(boarding.length,'platform walks and',docked.length,'directional stops with door motion checked')
console.log('Spring Street landmarks, roadway and 600 second tram cycle checked')

for(const [x,z,n] of [[-236,-1024,24],[-16,-1026,23],[-5,-1026,23],[6,-1026,23]]){
  motor.reset([x,-19.19+rise(x,z+14),z+14])
  for(let i=1;i<=125&&motor.position.z>z+.4;i++)motor.step(i/60,1/60,{y:1})
  assert.ok(motor.position.z<=z+.4,'stairway blocked')
  assert.equal(motor.action.mode,'ground')
  assert.ok(Math.abs(motor.position.y+19.2-rise(x,z)-.18*n)<.1,'top tread')
}
// Approach the steps from Bourke and Collins in free flight.
// The taller Collins corner wins from further back. Check both that
// natural anchor and the Treasury roof once the player crosses the road.
for(const [x,z,target] of [[-236,-982,-1024],[-5,-982,-977],[-5,-998,-1026]]){
  motor.reset([x,-9+rise(x,z),z])
  motor.velocity.z=-22
  let hooked=false
  for(let i=1;i<=60;i++){
    motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1})
    if(motor.action.anchor&&Math.abs(motor.action.anchor.z-target)<1)hooked=true
  }
  assert.ok(hooked,'missing Spring St grip at '+[x,z,target])
}
console.log('Parliament and Treasury stairs and swing approaches checked')

// Walk across and along the wave roof. The collider follows one gradient
// per strip, so allow the transverse variation within half a strip.
for(const yaw of [Math.PI,-Math.PI/2]){
  motor.reset([-117,shedHeight(-117,900)-19.1,900])
  for(let i=1;i<=300;i++){
    motor.step(i/60,1/60,{y:1},yaw)
    const p=motor.position
    assert.ok(Math.abs(p.y+19.2-shedHeight(p.x,p.z))<.45,'roof contact')
  }
  assert.ok(Math.hypot(motor.position.x+117,motor.position.z-900)>35,'roof traversal')
}
motor.reset([-117,-14,851])
motor.velocity.z=20
for(let i=1;i<=60&&!motor.action.anchor;i++)motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},Math.PI)
assert.ok(Math.abs(motor.action.anchor?.z-878)<1,'Spencer Street canopy grip')
assert.equal(at(-117,-18.8,879).length,0,'concourse entrance')
assert.ok(at(-117,-12,879).length,'upper glazing')
motor.reset([-175,-19.18,901])
let tick=0
for(const [yaw,count,level] of [[Math.PI/2,270,6.25],[Math.PI,116,6.25],[-Math.PI/2,255,.58]]){
  for(let i=0;i<count;i++)motor.step(++tick/60,1/60,{y:1},yaw)
  assert.equal(motor.action.mode,'ground')
  assert.ok(Math.abs(motor.position.y+19.2-level)<.1,'platform ramp')
}
// Approach from the street on foot. At each level make the player
// turn onto the landing, descend and pass the first posts and seats.
for(const [i,z] of [915,927.8,940.6,953.4,966.2,979,995,1011].entries()){
  const paths=[
    [[-191,876,0],[-191,893,0],[-175,893,0],[-175,901,0],[-208,901,6.25],
     [-208,z,6.25],[-181.5,z,.58],[-180.9,z+1.46,.58],[-72,z+1.46,.58]]
  ]
  if(i>=4)paths.push([[-11.4,946,5.5],[-11.4,972.75,7.5],[-31,972.75,8.28],
    [-31,z,8.28],[-60.5,z,.58],[-61,z+1.46,.58],[-72,z+1.46,.58]])
  for(const path of paths)for(const r of [path,path.slice().reverse()]){
    followPath(r,r[0][2]-19.2,r.at(-1)[2]-19.2)
    assert.equal(motor.action.mode,'ground','platform '+(2*i+1))
  }
}
assert.ok(at(-14.45,-11.55,969).length&&at(-14.45,-11.55,976).length,'Collins edge guards')
assert.ok(at(14.45,-11.55,972.75).length,'opposite footway guard')
console.log('Southern Cross wave roof, Spencer entrance, all eight islands and four Collins ramps checked both ways')
{
  for(const [x,z,y] of [[-24.5,884.8,7.42],[-151,903,4],[-83,903,4]]){
    motor.reset([x,y-18.4,z])
    for(let i=1;i<=60;i++)motor.step(i/60,1/60)
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.abs(motor.position.y+19.2-y)<.04,'concourse roofs '+[x,z,y])
  }
  for(const route of [
    [[-27.4,876],[-27.4,888],[-21.5,888],[-21.5,880],[-27.4,880]],
    [[-117,877],[-117,894],[-152,894],[-152,898.3],[-166,898.3],[-166,907.7],[-137,907.7],[-137,894]],
    [[-26,895],[-68,895],[-68,907.7],[-98,907.7],[-98,895],[-119,895]]
  ])for(const r of [route,route.slice().reverse()]){
    followPath(r,-19.2,-19.2)
  }
  for(const x of [-193,-117,-43])assert.ok(at(x,-13.6,898).length,'suspended sign')
  for(const z of [891,925,964])assert.ok(at(-14.69,-19.2+(z-880)/12+1.7,z).length,'Collins screen')
  console.log('Southern Cross clock, retail circuits, suspended signs and Collins glazing checked')
}
{
  // Both public flights to each of the four ticket banks. Turn onto the
  // station bridge once through the gate and check the full public deck too.
  for(const x of [-233.1,-228.1]){
    for(const [z,platform] of [[906,915],[942,940.6],[973,966.2],[1005,1011],[1017]]){
      const route=[[x,874.9,0],[x,899,5.05],[x,z,5.05]]
      if(platform)route.push([-208,z,6.25],[-208,platform,6.25])
      for(const r of [route,route.slice().reverse()]){
        followPath(r,r[0][2]-19.2,r.at(-1)[2]-19.2)
        assert.equal(motor.action.mode,'ground')
      }
    }
    assert.ok(ctx.mapBlocks.list.some(g=>Math.abs(g.center[0]-x)<.01&&g.S.length>130),'Bourke stream')
    for(const z of [883,887,895,920,1008]){
      const h=5.05*Math.min(1,(z-878.25)/19)
      assert.ok(Math.abs(pedestrianRise(x,z)+.15-h)<.001,'Bourke crowd height')
    }
  }
  const grid=scene.getObjectByName('Hoddle Grid')
  for(const z of [899,940,979,1007]){
    probe.ray.origin.set(-232,-17,z)
    assert.equal(probe.intersectObject(grid).length,0,'Bourke road beyond Spencer')
  }
  const furniture=scene.getObjectByName('Southern Cross Station street furniture')
  assert.ok(furniture)
  assert.equal(stationCourt.items.length,112)
  for(const [type,count] of [['post',88],['socket',13],['hoop',4],['seat',2],['info',1],['bin',2],['recycle',2]])
    assert.equal(stationCourt.items.filter(p=>p[2]===type).length,count,type)
  for(const [x,z,kind] of stationCourt.items){
    if(kind!=='post'&&kind!=='socket')continue
    const h=-19.2+roadElevation(x,z),down=kind==='socket'&&z>888
    probe.ray.origin.set(x,h+1.3,z)
    const hit=probe.intersectObject(furniture)[0]
    assert.ok(hit&&Math.abs(hit.point.y-h-(down?.2:1.06))<.035,'station post '+[x,z])
    const posts=at(x,h+.2,z).filter(p=>p.r===.14)
    assert.equal(posts.length,down?0:1,'removable post clearance '+[x,z])
  }
  console.log('Bourke public bridge, four gated links, street approaches and station inventory checked')
}

const yarra=scene.getObjectByName('Island · rivers')
yarra.updateMatrixWorld()
for(let z=-1178;z<1010;z+=13){
  const [a,c]=[bank(z,0),bank(z,1)]
  for(const x of [a-1,a+1,(a+c)/2,c-1,c+1]){
    probe.ray.origin.set(x,30,z)
    assert.equal(probe.intersectObject(yarra).length>0,ctx.waterAt(x,z),'Yarra edge '+[x,z])
  }
}
const rails=scene.children.filter(m=>m.name==='Richmond approach rails')
const floor=scene.getObjectByName('Jolimont railway cutting')
for(const m of [...rails,floor])m.material.side=DoubleSide
for(const line of Object.values(eastLines)){
  for(let i=1;i<line.length;i++){
    const [x,z,y]=line[i-1],[a,c,h]=line[i]
    const len=Math.hypot(x-a,z-c)
    for(let d=1;d<len;d+=8){
      const u=x+(a-x)*d/len,v=z+(c-z)*d/len,level=y+(h-y)*d/len
      if(v< -1190)continue
      if((v<=-63&&v>=-69||v<=-151&&v>=-156)&&u<342){
        assert.equal(rise(u,v),v< -100?degraves:passage)
        assert.ok(at(u,-19.2+level-.2,v).some(s=>s.tag==='bridge'&&
          Math.abs(geo.top(s,u,v)+19.2-level)<.01),'rail deck above subway')
      }else assert.ok(Math.abs(rise(u,v)-level)<.01,'rail floor '+[u,v,rise(u,v),level])
      probe.ray.origin.set(u,30,v)
      assert.equal(probe.intersectObject(yarra).length,0,'water over railway '+[u,v])
      if(v>=-932)assert.ok(probe.intersectObject(floor).some(hit=>Math.abs(hit.point.y+19.2-level)<.01),'cutting floor '+[u,v])
      for(const s of [-.8,.8]){
        probe.ray.origin.set(u+s*(c-z)/len,30,v-s*(a-x)/len)
        assert.ok(probe.intersectObjects(rails).some(hit=>Math.abs(hit.point.y+19.2-level-.267)<.02),'rail head '+[u,v])
      }
    }
  }
}
for(const [index,times] of [[tramCount+4,[5,15,21,35,80,94,110]],[tramCount+7,[0,14,86,99,109,134,169]]]){
  for(const start of times){
    const c=ctx.movers(start)[index]
    motor.reset([c.x,c.y+c.h/2,c.z],0,start)
    for(let i=1;i<=120;i++)motor.step(start+i/60,1/60)
    const p=motor.position,q=ctx.movers(start+2)[index]
    assert.ok(motor.action.mode==='ground'&&Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.1,'roof '+[index,start,p.toArray(),q.x,q.z])
  }
}
for(const [index,arrival,x] of [[tramCount+4,52,293.1],[tramCount+7,141,319.5]]){
  const centre=ctx.movers(arrival)[index]
  assert.ok(Math.abs(centre.x-x)<.005&&Math.abs(centre.z+205)<.005)
  for(const dt of [-6,6])assert.equal(ctx.movers(arrival+dt)[index].z,centre.z)
  // Remain on a single roof through the portal, the deck, and the stop.
  const start=arrival-39,car=ctx.movers(start)[index]
  motor.reset([car.x,car.y+car.h/2,car.z],0,start)
  for(let tick=1;tick<=78*60;tick++){
    const t=start+tick/60
    motor.step(t,1/60)
    if(tick%15)continue
    const p=motor.position,q=ctx.movers(t)[index]
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.12,'through ride '+[t,index,p.toArray(),q.z])
  }
}
console.log('Richmond tracks, cutting levels and east train roof rides checked')

// Check both ends and sides of each coach against the fixed survey,
// including platform edges, on the full outbound and return journey.
for(let t=0;t<180;t+=.25){
  ctx.advance(t)
  for(const [i,car] of ctx.movers(t).slice(tramCount,tramCount+coaches.length).entries()){
    const mesh=coaches[i]
    assert.equal(mesh.position.y,car.y)
    assert.equal(mesh.rotation.y,car.yaw)
    for(const d of [-9,-4.5,0,4.5,9])for(const u of [-1.5,0,1.5]){
      const x=car.x+d*Math.sin(car.yaw)+u*Math.cos(car.yaw)
      const z=car.z+d*Math.cos(car.yaw)-u*Math.sin(car.yaw)
      const y=car.y+car.slope*d
      for(const s of geo.query(x-1,z-1,x+1,z+1,[],y-1.6,y+1.75)){
        if(!s.dynamic&&geo.overlap(s,x,z,.01)){
          assert.ok(geo.top(s,x,z)<=y-1.6||s.minY>=y+1.75,'train obstruction at '+[x,z])
        }
      }
    }
  }
}
for(const start of [0,16,45,82,115]){
  const c=ctx.movers(start)[tramCount+1]
  motor.reset([c.x,c.y+c.h/2,c.z],0,start)
  for(let i=1;i<=120;i++)motor.step(start+i/60,1/60)
  const p=motor.position,q=ctx.movers(start+2)[tramCount+1]
  assert.equal(motor.action.mode,'ground')
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.1,'train roof ride')
}
for(const route of [
  [[308.6,325],[310.4,375],[307,383],[302,390]],
  [[283.6,423],[288,458],[292,500]],
  [[277,448],[275,474],[277,490]],
  [[343,700],[343,736],[337,792]],
  [[377,690],[385,730],[396,785]],
  [328,348,368,388].map(z=>[bank(z,0)-2.33,z]),
  [422,442,462,482,507].map(z=>[bank(z,0)-2.33,z]),
  [655,675,695,715,735,755,775,795,815,825].map(z=>[bank(z,0)-2.4,z]),
  [[244,580],[247,605],[252,605],[247,615],[303,618]],
  [540,550,560,570,580,585,590,595,600,605,610].map(z=>[bank(z,0)-2.4,z])
]){
  followPath(route,-19.2,-19.2)
  followPath(route.slice().reverse(),-19.2,-19.2)
}
motor.reset([375,-12,532])
motor.velocity.set(-17,0,16)
for(let i=1;i<=55&&!motor.action.anchor;i++)
  motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},2.32)
const mast=motor.action.anchor
assert.ok(mast&&Math.hypot(mast.x-322,mast.z-557)<.4&&mast.y>4,'Aquarium mast swing from Yarra')
console.log('Enterprize Wharf, Scar grove, Batman Park, Aquarium entrance, riverside walk and mast swing checked')
// Verify that both pairs of rails physically meet the station throat.
{
  const tracks=scene.children.filter(m=>m.name==='Flinders Street viaduct')
  const shed=scene.getObjectByName('Southern Cross Station platform fittings')
  const hall=scene.getObjectByName('Southern Cross Station concourse fittings')
  const saved=ctx.camera
  ctx.camera=new PerspectiveCamera()
  for(const [x,y,z,visible] of [[-5,-9,972,true],[-214,-12,904,true],[100,90,425,false]]){
    ctx.camera.position.set(x,y,z)
    ctx.advance(0)
    assert.equal(shed.visible,visible,'Southern Cross fittings range')
    assert.equal(hall.visible,visible,'concourse fittings range')
  }
  ctx.camera=saved
  for(const centre of [987,1003])for(const side of [-1,1])for(const rail of [-.72,.72]){
    const z=centre+side*2.03+rail
    probe.ray.origin.set(-13.6,-18,z)
    const hit=probe.intersectObjects(tracks)[0]
    assert.ok(hit&&Math.abs(hit.point.y+19.2-.21)<.04,'Southern Cross running rail '+[z,hit?.point.y])
    probe.ray.origin.set(-30,-18,z)
    const inside=probe.intersectObject(shed)[0]
    assert.ok(inside&&Math.abs(inside.point.y+19.2-.26)<.015,'through rail below new bridge '+z)
  }
}
for(const start of [14,149]){
  const c=ctx.movers(start)[tramCount+1]
  motor.reset([c.x,c.y+c.h/2,c.z],0,start)
  for(let j=1;j<=17*60;j++){
    const t=start+j/60
    motor.step(t,1/60)
    if(j%15)continue
    const p=motor.position,q=ctx.movers(t)[tramCount+1]
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y-q.h/2)<.12,'Collins rail ride '+[t,p.toArray(),q.x,q.z])
  }
}
for(const x of [-11.4,11.4])for(const [a,c] of [[879,1013],[1013,879]]){
  const y=z=>roadElevation(x,z)-19.2
  followPath([[x,a],[x,939],[x,c]],y(a),y(c))
}
console.log('Collins overpass footways and Southern Cross through rides in both directions checked')
console.log('Western commuter clearance, mesh alignment and roof rides checked')

// Test the same pedestrian corridors with the actual movement controller.
// Start and finish just inside the junction to avoid the crossing traffic.
assert.ok(at(170,-18.9,-273.7).length)
assert.ok(at(258.3,-18.9,-330).length)
assert.ok(at(-725,-18.9+swanston,-259).length,'State Library gate')
for(const x of [-645.3,-623.7])assert.ok(at(x,-18.8+swanston,-324).length,'mounted bronze')
assert.ok(at(-634.5,-18.8+swanston,-313.8).length,'Barry monument')
assert.ok(at(-633,-18.8+swanston,-208).length,'shot tower base')
assert.ok(at(-633,29+swanston,-208).length,'shot tower crown')
const mallPaths=[
  ['Melbourne Central Swanston entrance',-642,-285,-642,-217],
  ['Melbourne Central La Trobe entrance',-684,-216,-614,-216],
  ['Shot Tower east',-620,-225,-620,-187],
  ['Shot Tower west',-646,-225,-646,-187],
  ['Shot Tower rear',-646,-189,-620,-189],
  ['Library north lawn',-675.5,-313,-649.5,-341],
  ['Library south lawn',-593.5,-313,-619.5,-341],
  ['Library plaza',-674,-317,-594,-317],
  ['Library approach',-638,-307,-638,-327],
  ['La Trobe colonnade',-711,-280,-711,-202],
  ['Literature Lane',-709,-204,-742,-204],
  ['Library station Swanston',-725,-286,-725,-262],
  ['Library station La Trobe',-707,-271,-733,-271],
  ['Hotel Swanston door',208.5,-285,208.5,-265],
  ['Hotel Flinders door',220,-267,208,-267],
  ['Swanston footpath',150,-285,218,-285],
  ['Cocker Alley link',120,-244,220,-244],
  ['Scott Alley link',120,-232,196,-232],
  ['Station piazza',170,-232,170,-252],
  ['Swanston to Cocker',180,-287,180,-244],
  ['Swanston metro',170,-286,170,-276],
  ['Fed Square metro',246,-330,255,-330],
  ['Fed Square link',268.5,-349,268.5,-312],
  ['Elizabeth colonnade',-339,-84,-250,-84],
  ['Bourke colonnade',-250,-84,-250,-117],
  ['Royal Arcade',-221,-131,-116,-131],
  ['Royal Elizabeth exit',-173,-131,-173,-76],
  ['Block Arcade',-11,-132,-63,-132],
  ['Block Elizabeth exit',-63,-132,-63,-76],
  ['Block Place',-116,-122.35,-63,-122.35],
  ['Town Hall portico',-57,-313,-30,-313],
  ['Collins east footpath',10.6,-311,10.6,-410],
  ['Station entry',12,-320,33,-320],
  ['Station canopy crossing',30,-312,30,-336],
  ['City Square',45,-325,110,-325],
  ['Square to Flinders Lane',45,-332,110,-332],
  ['Cathedral Arcade Swanston',135.5,-286,135.5,-263],
  ['Cathedral Arcade Flinders Lane',135.5,-263,117,-263],
  ['Capitol Arcade front',-65.5,-286,-65.5,-249],
  ['Capitol Arcade rear',-69.5,-249,-69.5,-211],
  ['Presgrave to Howey',-81,-249,-55.5,-249],
  ['Presgrave elbow',-81,-251,-98,-251],
  ['North mall',-243,-275,-243,-85],
  ['Melbourne Walk',-222,-175,-117,-175],
  ['South mall',-221,-275,-221,-85]
]
// Through the courtyard gate, around the pallet seating and back to the lane.
const yardRoute=[[-423,-353.56],[-423,-348],[-422.65,-341],[-426.5,-341],[-426.5,-346],[-423,-348],[-423,-353.56]]
const yardStart=rise(...yardRoute[0])-19.2
followPath(yardRoute,yardStart,yardStart)
followPath([...yardRoute].reverse(),yardStart,yardStart)
for(const [x,z] of [[-424,-337.75],[-419.72,-344.13]]){
  assert.equal(land(x,z),'ground')
  assert.ok(Math.abs(motor.position.y+19.2-rise(x,z)-3)<.04,'Section 8 container roof')
}
console.log('Section 8 courtyard in both directions and both container roofs checked')
const chinaSides=lanes.filter(row=>row[5]==='market'||row[5]==='back')
assert.equal(chinaSides.length,8)
for(const [name,x,z,u,v] of chinaSides){
  const mesh=scene.getObjectByName(name+' shopfronts')
  assert.ok(mesh&&mesh.geometry.index.count>600,name+' frontage geometry')
  followPath([[u,v],[x,z]],rise(u,v)-19.2,rise(x,z)-19.2)
}
console.log('Eight Chinatown side lanes checked on the return approach')
for(const [index,[name,x,z,u,v]] of lanes.slice(0,4).entries()){
  const tables=shapes.filter(s=>s.tag==='prop'&&s.x>x&&s.x<u&&Math.abs(s.z-z)<7&&Math.abs(s.w-2.07)<.01)
  assert.equal(tables.length,[9,0,14,9][index],name+' outdoor settings '+x)
  for(const table of tables){
    assert.ok(!table.grip&&Math.abs(table.z-z-(v-z)*(table.x-x)/(u-x))>2,'clear dining lane '+name)
  }
  followPath([[u,v],[x,z]],elevation(u,v)-19.2,elevation(x,z)-19.2)
}
for(const [name,x,z,u,v] of [...lanes,...mallPaths]){
  const length=Math.hypot(u-x,v-z),yaw=Math.atan2(x-u,z-v)
  motor.reset([x,-19.18+rise(x,z),z])
  let tick=0
  const remaining=()=>Math.hypot(motor.position.x-u,motor.position.z-v)
  while(tick<length*10&&remaining()>1.5)motor.step(++tick/60,1/60,{y:1},yaw)
  assert.ok(remaining()<=1.5,name+' obstructed')
  assert.equal(motor.action.mode,'ground',name)
}
// Ascend to the first gallery, walk the balcony and return to the square.
motor.reset([-650,-19.18+swanston,-208])
for(let i=1;i<=260&&motor.position.z< -186;i++)motor.step(i/60,1/60,{y:1},Math.PI)
assert.ok(Math.abs(motor.position.y-swanston+19.2-6)<.09,'gallery ascent '+motor.position.toArray())
for(let i=1;i<=280&&motor.position.x< -619;i++)motor.step(5+i/60,1/60,{y:1},-Math.PI/2)
assert.ok(motor.position.x>=-619&&Math.abs(motor.position.y-swanston+13.2)<.1,'gallery crossing')
for(let i=1;i<=280&&motor.position.x> -650;i++)motor.step(10+i/60,1/60,{y:1},Math.PI/2)
for(let i=1;i<=260&&motor.position.z> -208;i++)motor.step(15+i/60,1/60,{y:1},0)
assert.ok(motor.position.z<=-208&&motor.action.mode==='ground','gallery return '+motor.position.toArray())
console.log('Shot Tower Square, Melbourne Central through routes and gallery return checked')
// Enter from Swanston, climb the full stair, then descend the stalls.
motor.reset([-74,-19.18,-280])
for(let j=1;j<=450&&motor.position.z< -253;j++)motor.step(j/60,1/60,{y:1},Math.PI)
assert.ok(motor.position.z>=-253,'Capitol stair '+motor.position.toArray())
assert.ok(Math.abs(motor.position.y+19.2-9.36)<.1,'theatre landing')
for(let j=1;j<=160&&motor.position.x< -69.2;j++)motor.step(8+j/60,1/60,{y:1},-Math.PI/2)
assert.ok(Math.abs(motor.position.x+69)<.55,'centre aisle approach')
for(let j=1;j<=360&&motor.position.z< -223;j++)motor.step(11+j/60,1/60,{y:1},Math.PI)
assert.ok(motor.position.z>=-223,'Capitol centre aisle '+motor.position.toArray())
// Walk out through the same stair with no reset at the stage.
for(let j=1;j<=400&&motor.position.z> -252;j++)motor.step(18+j/60,1/60,{y:1},0)
assert.ok(motor.position.z<=-252,'return up stalls '+motor.position.toArray())
for(let j=1;j<=160&&motor.position.x> -73.9;j++)motor.step(25+j/60,1/60,{y:1},Math.PI/2)
assert.ok(Math.abs(motor.position.x+74)<.55,'return stair approach')
for(let j=1;j<=450&&motor.position.z> -284;j++)motor.step(28+j/60,1/60,{y:1},0)
assert.ok(motor.position.z<=-284,'theatre exit '+motor.position.toArray())
assert.equal(motor.action.mode,'ground')
for(const x of [-725,-65.5,135.5,170,208.5]){
  motor.reset([x,-10+rise(x,-304),-304])
  motor.velocity.set(0,0,21)
  for(let j=1;j<=55&&!motor.action.anchor;j++)
    motor.step(j/60,1/60,{y:1,grip:true,gripDown:j===1},Math.PI)
  assert.ok(motor.action.anchor,'Swanston approach '+x)
}
motor.reset([227,-10,-330])
motor.velocity.set(21,0,0)
for(let j=1;j<=55&&!motor.action.anchor;j++)
  motor.step(j/60,1/60,{y:1,grip:true,gripDown:j===1},-Math.PI/2)
assert.ok(motor.action.anchor,'Federation Square entrance approach')
console.log('Hotel doors, metro entrances, lane links and swing approaches checked')
console.log('Cathedral Arcade, Capitol cross passages, return theatre trip and swing approaches checked')
// Drop directly onto the curved glass roofs, then inspect the interior
// culling from outside the district and from both pedestrian junctions.
for(const [x,z,height] of [[-181,-131,10.25],[-45,-132,10.25],[-63,-132,12.8],[-97,-211,7.4]]){
  motor.reset([x,height-15,z])
  for(let i=1;i<=120;i++)motor.step(i/60,1/60)
  assert.equal(motor.action.mode,'ground','arcade roof '+x)
  assert.ok(Math.abs(motor.position.y+19.2-height)<.12,'glazing height '+x)
}
ctx.camera={position:spawn}
ctx.advance(0)
const interiors=scene.children.filter(m=>m.name.endsWith(' interior'))
assert.equal(interiors.length,8)
assert.ok(interiors.every(m=>!m.visible))
const dining=scene.getObjectByName('Southgate terrace dining')
assert.ok(!dining.visible)
ctx.camera.position=new Vector3(449,-17,-80)
ctx.advance(0)
assert.ok(dining.visible)
for(const [name,x,z] of [['Melbourne Walk',-171,-175],['Royal Arcade',-173,-131],['Block Arcade',-63,-132],['The Capitol',-69,-240],['Nicholas Building',135,-263],['Young & Jackson',208.5,-267],['State Library Victoria',-634.5,-400],['Melbourne Central',-642,-220]]){
  ctx.camera.position=new Vector3(x,-17,z)
  ctx.advance(0)
  assert.ok(scene.getObjectByName(name+' interior').visible)
}
for(const [unit,period] of [['hour',43200],['minute',3600],['second',60]]){
  const hand=scene.getObjectByName('Central watch '+unit)
  ctx.advance(0)
  assert.ok(hand.visible)
  const angle=hand.rotation.z
  ctx.advance(15)
  assert.ok(Math.abs(hand.rotation.z-angle-30*Math.PI/period)<1e-8)
}
const clocks=precinct.filter(p=>p.dial)
clocks.push({name:'Olderfleet',dial:fleetDial})
clocks.push({name:'Forum Melbourne',dial:forumDial})
for(const {name,pediment} of precinct)if(pediment)clocks.push({name:name+' pediment',dial:pediment})
assert.equal(clocks.reduce((n,{dial})=>n+dial[4].filter(d=>d!==null).length,0),26)
for(const {name,dial} of clocks){
  const [,,,r,offsets,heading=0]=dial,mesh=scene.getObjectByName(name+' clock hands')
  const pos=mesh.geometry.attributes.position
  assert.equal(pos.count,8*offsets.filter(d=>d!==null).length)
  ctx.camera.position.set(1000,1000,1000)
  ctx.advance(0)
  assert.ok(!mesh.visible)
  ctx.camera.position.copy(mesh.position)
  for(const t of [0,900,10800,43200]){
    ctx.advance(t)
    assert.ok(mesh.visible)
    let i=0
    offsets.forEach((d,k)=>{
      if(d===null)return
      const u=Math.cos(heading+k*Math.PI/2),v=Math.sin(heading+k*Math.PI/2)
      for(const unit of ['hour','minute']){
        const a=scene.getObjectByName('Central watch '+unit).rotation.z
        const tip=new Vector3().fromBufferAttribute(pos,i+1)
          .add(new Vector3().fromBufferAttribute(pos,i+2)).multiplyScalar(.5)
        const length=r*(unit==='hour'?.5:.74)
        assert.ok(Math.abs(tip.x*u-tip.z*v-length*Math.sin(a))<.0001,name+' horizontal '+unit)
        assert.ok(Math.abs(tip.y-length*Math.cos(a))<.0001,name+' vertical '+unit)
        assert.ok(Math.abs(tip.x*v+tip.z*u-d-(unit==='hour'?.06:.075))<.0001)
        i+=4
      }
    })
  }
}
{
  const pair=[-1,1].map(s=>scene.getObjectByName('Gaunt hammer '+s))
  ctx.advance(0)
  const epoch=Math.round(scene.getObjectByName('Central watch hour').rotation.z*43200/(2*Math.PI))
  const noon=Math.ceil((epoch+1)/43200)*43200-epoch
  ctx.camera.position.set(1000,1000,1000)
  ctx.advance(noon)
  assert.ok(pair.every(m=>!m.visible))
  ctx.camera.position.copy(pair[0].position)
  for(const [delay,count] of [[0,12],[3600,1],[7200,2]]){
    for(let i=0;i<=count;i++){
      ctx.advance(noon+delay+1.5*i+.6)
      pair.forEach((m,k)=>{
        const target=i<count&&i%2===k?(k?-1:1)*.23:0
        assert.ok(m.visible&&Math.abs(m.rotation.z-target)<1e-6,'Gaunt strike '+[delay,i,k])
      })
      ctx.advance(noon+delay+1.5*i+1.45)
      assert.ok(pair.every(m=>m.rotation.z===0))
    }
  }
}
console.log('Twenty-six civic clock faces synchronised with Central, near and far visibility checked')
console.log('Royal and Block arcade passages, Block Place, vaults, dome and interior culling checked')
motor.reset([-43.5,-10,-313])
for(let i=1;i<=120;i++)motor.step(i/60,1/60)
assert.equal(motor.action.mode,'ground')
assert.ok(Math.abs(motor.position.y+19.2-5.65)<.08,'Town Hall balcony landing')
assert.ok(at(-43.5,-18.9,-313).length===0,'Town Hall undercroft')
motor.reset([-43.5,-10,-279])
motor.velocity.set(0,0,-25)
for(let i=1;i<=45&&!motor.action.anchor;i++)
  motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},0)
assert.ok(motor.action.anchor?.z<=-309,'Town Hall swing approach')
{
  // Compare the faces seen from above with actual motor landings. Shoot
  // below the pavilion ceiling for the rear stone sill and its top rail.
  for(const [x,z,h] of [[-19.72,-320.09,34],[-47,-323,22.4],[-47,-333,22.4],
    [-42,-346.5,27.7],[-42,-363.5,27.7],[30,-326,9.76],[39.6,-327,1.1],[40.1,-327,3]]){
    const mesh=scene.getObjectByName(x>0?'City Square':'Melbourne Town Hall')
    const top=h-19.2
    probe.ray.origin.set(x,top+3,z)
    const hit=probe.intersectObject(mesh)[0]
    assert.ok(hit&&Math.abs(hit.point.y-top)<.01,'civic roof or sill '+[x,z])
    motor.reset([x,top+3,z])
    for(let i=1;i<=90;i++)motor.step(i/60,1/60)
    assert.equal(motor.action.mode,'ground')
    assert.ok(Math.abs(motor.position.y-top)<.02,'civic landing '+[x,z])
  }
  const square=scene.getObjectByName('City Square')
  for(const x of [24,30,33])for(const z of [-329,-325,-320.5]){
    const ground=elevation(x,z)-19.2
    probe.ray.origin.set(x,ground+.3,z)
    const hit=probe.intersectObject(square)[0]
    assert.ok(hit&&Math.abs(hit.point.y-ground-.155)<.005,'tactile strip on slope '+[x,z])
  }
  for(const h of [2,4.17,5.2]){
    const sight=new Raycaster(new Vector3(48,h-19.2,-325.7),new Vector3(-1,0,0),0,25)
    assert.equal(sight.intersectObject(square).length,0,'clear view from City Square '+h)
  }
}
console.log('Town Hall roof landings, balcony, portico, swing, City Square sightlines and paving checked')
// Check the cascade in motion and ensure it disappears from distant views.
const cascade=scene.getObjectByName('NGV Waterwall')
ctx.camera.position.set(818,-12,-264)
ctx.advance(0)
assert.ok(cascade.visible)
const falls=cascade.geometry.attributes.position
assert.equal(falls.count,(ctx.low?70:140)*12)
const drop=falls.getY(0)
ctx.advance(.5)
assert.notEqual(falls.getY(0),drop)
for(let i=0;i<falls.count;i++)assert.ok(falls.getY(i)>-14&&falls.getY(i)<-3.1)
ctx.camera.position.set(20,-17,-331)
ctx.advance(1)
assert.ok(!cascade.visible,'NGV highlights culled from CBD')
// Check the digital wall from two camera positions at the same time.
const wall=scene.getObjectByName('City Square digital wall')
const samples=()=>wall.geometry.attributes.position.array.slice()
ctx.camera.position.set(13,-17,-330)
ctx.advance(2)
const initialWave=samples()
ctx.advance(3)
assert.notDeepEqual(initialWave,samples())
ctx.camera.position.set(42,-17,-330)
ctx.advance(2)
assert.notDeepEqual(initialWave,samples())
const still=samples()
ctx.camera.position.copy(spawn)
ctx.advance(6)
assert.ok(!wall.visible)
assert.deepEqual(still,samples())
assert.ok(at(16,-18+elevation(16,-330),-330).length,'digital wall above the terrace')
assert.ok(at(36,-19,-325).length,'ticket line')
for(const [x,z,yaw] of [[7,-321,-Math.PI/2],[6,-278,Math.PI/2],[-6,-384,-Math.PI/2],[6,-382,Math.PI/2]]){
  motor.reset([x,-12,z])
  motor.velocity.set(-22*Math.sin(yaw),0,0)
  for(let i=1;i<=45&&!motor.action.anchor;i++)
    motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},yaw)
  assert.ok(motor.action.anchor,'Collins approach '+[x,z])
}
console.log('City Square routes, station canopy, animated wall and Collins swing approaches checked')
for(const z of [-86,-150,-201]){
  motor.reset([-223,-10,z])
  motor.velocity.set(-21,0,0)
  for(let i=1;i<=45&&!motor.action.anchor;i++)
    motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},Math.PI/2)
  const anchor=motor.action.anchor
  assert.ok(anchor&&anchor.x<=-244,'mall grip at '+z)
}
assert.ok(at(-248,-18.8,-86).length,'GPO corner pier')
assert.ok(at(-246,-15.1,-150).length,'Myer canopy')
assert.ok(at(-246,-15.1,-210).length,'David Jones canopy')
for(const z of [-190.7,-175,-150.55]){
  const path=[[-221,z],[-169,z],[-118,z]]
  followPath(path,-19.2,-19.2)
  followPath(path.reverse(),-19.2,-19.2)
}
assert.ok(at(-219,-14.41,-175).some(s=>s.grip),'Melbourne Walk canopy')
assert.ok(at(-158,-8.35,-175).some(s=>s.grip),'Melbourne Walk skylight')
motor.reset([-240,-10,-165])
motor.velocity.set(21,0,0)
for(let i=1;i<=45&&!motor.action.anchor;i++)
  motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},-Math.PI/2)
assert.ok(motor.action.anchor?.x>=-221,'Melbourne Walk approach')
console.log('Melbourne Walk and both lanes in both directions, canopy, skylight and swing checked')
console.log('GPO colonnade, mall walks, canopies and swing approaches checked')
assert.equal(scene.children.filter(m=>m.name==='Little Bourke Street gateway').length,4)
assert.ok(scene.getObjectByName('Facing Heaven Archway'))
for(const [x,z,yaw] of gates){
  const h=rise(x,z)
  assert.equal(at(x,-18.8+h,z).length,0,'gate passage')
  motor.reset([x,-6+h,z])
  for(let i=1;i<=95;i++)motor.step(i/60,1/60)
  assert.equal(motor.action.mode,'ground')
  assert.ok(Math.abs(motor.position.y+19.2-h-(yaw?8.215:7.75))<.05,'gateway landing')
  motor.reset([x+11*Math.sin(yaw),-16+h,z+11*Math.cos(yaw)])
  motor.velocity.set(-20*Math.sin(yaw),0,-20*Math.cos(yaw))
  for(let i=1;i<=55&&!motor.action.anchor;i++)motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},yaw)
  assert.ok(motor.action.anchor,'swing approach at '+[x,z])
}
const cohen=[[-355,-684.5],[-365,-684.5],[-415.9,-684.5],[-416.1,-688.25]]
for(const route of [cohen,cohen.slice().reverse()])
  followPath(route,rise(...route[0])-19.2,rise(...route.at(-1))-19.2)
for(const [x,z] of [[-418.08,-686.83],[-414.12,-686.83],[-358.73,-690.47],[-358.73,-682.85]])
  assert.ok(at(x,rise(x,z)-18.66,z).some(s=>s.d===1.02),'guardian '+[x,z])
assert.ok(at(-416.1,rise(-416.1,-689.32)-18.64,-689.32).length,'warehouse doors')
const signs=scene.getObjectByName('Chinese Museum guardians and signs')
ctx.camera.position.set(-416,-6,-684)
ctx.advance(0)
assert.ok(signs.visible,'museum entrance detail')
motor.reset([-396,0,-683])
motor.velocity.set(-18,0,-5)
for(let i=1;i<=50&&!motor.action.anchor;i++)
  motor.step(i/60,1/60,{y:1,grip:true,gripDown:i===1},1.28)
assert.ok(motor.action.mode==='swing'&&motor.action.anchor,'Cohen Place swing')
assert.ok(at(-416.1,7,-687.75).some(s=>s.grip),'museum upper brickwork grip')
console.log('Museum threshold return, four guardians, detail culling and Cohen Place swing checked')
const shops=scene.children.filter(m=>m.name.endsWith(' shopfronts'))
assert.equal(shops.length,lanes.length)
ctx.camera={position:spawn}
ctx.advance(0)
assert.ok(!signs.visible,'distant museum detail')
assert.ok(shops.every(m=>!m.visible),'distant lane decorations')
const fronts=scene.children.filter(m=>m.name==='Grid storefronts')
assert.ok(fronts.length>10&&fronts.every(m=>!m.visible),'hide street detail at launch')
const mallDetail=scene.getObjectByName('Bourke Street Mall furniture')
assert.ok(!mallDetail.visible,'distant mall furniture')
ctx.camera.position=new Vector3(-242,-17,-90)
ctx.advance(0)
assert.ok(mallDetail.visible,'near mall furniture')
ctx.camera.position=spawn
ctx.advance(0)
const upperShops=scene.getObjectByName('Upper West Side retail')
assert.ok(!upperShops.visible,'hide Upper West Side retail at launch')
ctx.camera.position=new Vector3(-459,-13,734)
ctx.advance(0)
assert.ok(upperShops.visible,'Upper West Side street glazing')
ctx.camera.position=new Vector3(-605,-13,-57)
ctx.advance(0)
assert.ok(fronts.some(m=>m.visible)&&fronts.some(m=>!m.visible),'Elizabeth shop windows')
ctx.camera.position=new Vector3(155,-18,-474.5)
ctx.advance(0)
assert.ok(scene.getObjectByName('Hosier Lane shopfronts').visible,'street details')
console.log(lanes.length,'laneway runs, five gate landings and near/far detail checked')

{
  // Independent walks along the City Road Segment centre lines. Check
  // the visible skin of a wall against its supporting building rather
  // than counting all faces hidden behind other survey strips.
  const shops=scene.children.filter(m=>m.name==='Grid storefronts')
  const blocks=scene.children.filter(m=>m.name==='Melbourne CBD')
  const ray=new Raycaster()
  ray.far=12
  const street=([x,z])=>rise(x,z)-19.2
  let lower=0,upper=0
  for(const [name,x,z,u,v] of [
    ['trobePlace',-343,-416.59,-249,-415.81],
    ['bankPlace',-108,252.7,-16,252.6],
    ['crossley',-346,-830.6,-254,-830.8],
    ['jones',-577,-684.49,-485,-683.71],
    ['rose',-447,716.6,-355,716.4],
    ['bligh',77,0.1,110,-0.02],
    ['russellPlace',-216,-432.39,-126,-431.61],
    ['meyers',-220,-897,-128,-896.8],
    ['niagara',-447,32.9,-354,32.8],
    ['guildford',-634.2,15,-634.5,149],
    ['katherine',142,705.24,217,705.6],
    ['hardwareSt',-573,71.2,-482,71.2],
    ['goldie',-422,109.7,-354,109.8],
    ['mckillop',-213,91.9,-123,91.9],
    ['langs',-341,716.3,-249,716.4],
    ['littleWilliam',-340,351.2,-248,350.8],
    ['bullens',-343,-487.63,-273.04,-489.87],
  ]){
    const route=[[x,z],[u,v]]
    followPath(route,street(route[0]),street(route[1]))
    followPath([...route].reverse(),street(route[1]),street(route[0]))
    const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
    let a=0,b=0
    for(let d=3;d<length-2;d+=5){
      const px=x+d*dx,pz=z+d*dz
      for(const side of [-1,1])for(const h of [1.56,6.7]){
        ray.ray.direction.set(side*dz,0,-side*dx)
        ray.ray.origin.set(px,rise(px,pz)-19.2+h,pz)
        const pane=ray.intersectObjects(shops,false)[0]
        if(!pane)continue
        const support=ray.intersectObjects(blocks,false)[0]
        assert.ok(support&&pane.distance>=support.distance-.34,'detached pane '+[name,px,pz])
        if(pane.distance>support.distance+.34)continue
        if(h<3)a++
        else b++
      }
    }
    assert.ok(a>=4&&b>=6,'missing lane facade '+[name,a,b])
    lower+=a
    upper+=b
  }
  assert.ok(lower>240&&upper>400,'covered lane samples '+[lower,upper])
  console.log('17 two-way lane walks and visible ground and upper wall samples checked',lower,upper)
}
