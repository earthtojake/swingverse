import {spencerTram} from './spencer.js'
import {williamSchedule,williamCar,williamDwell} from './william.js'
import {parkCar,parkLength,parkStops} from './batman.js'
import {routes} from './tramStops.js'
import {number} from './platformSigns.js'
import {roadElevation as elevation} from './grade.js'
import {phase} from '../world/street/fleet.js'
import {Batch} from '../world/batch.js'

const cream={kind:'paint',color:0xf1e5c8}
const jade={kind:'paint',color:0x077352}
const glass={kind:'glass',color:0x203449}
const trim={kind:'iron',color:0x393541}
const light={kind:'light',color:0xffde8e}

// Only the platform side moves. The fixed dark recess on the body
// substitutes for the sliding leaves beyond the platform viewing radius.
function doors(ctx,mesh){
  const recess=new Batch(),leaves=[new Batch(),new Batch()]
  for(const z of [-11.9,-2.9,6.1]){
    recess.box(1.38,1.55,z,.035,2.03,1.36,0x795e47)
    recess.box(1.41,2.48,z,.04,.09,1.33,light)
    recess.box(1.41,.58,z,.04,.11,1.33,cream)
    recess.box(1.41,1.52,z,.035,1.88,.047,0xffc545)
    for(const [i,s] of [-1,1].entries()){
      const b=leaves[i],v=z+s*.34
      b.box(1.445,1.55,v,.03,2.04,.66,jade)
      b.box(1.468,1.77,v,.024,1.26,.53,glass)
      b.box(1.47,.7,v,.025,.06,.65,cream)
    }
  }
  const parts=[recess,...leaves].map((b,i)=>b.build(ctx,{
    parent:mesh,name:'Tram door '+i,dynamic:true,shadow:false
  }))
  return (side,open)=>{
    for(const [i,part] of parts.entries()){
      part.visible=open>0
      part.scale.x=side
      part.position.z=(i===1?-1:i===2?1:0)*.65*open
    }
  }
}

// Articulated low-floor car with a pantograph reaching the Collins St wire.
function car(ctx,name,route){
  const b=new Batch()
  for(const z of [-9,0,9]){
    b.box(0,.48,z,2.3,.6,9,trim)
    b.box(0,1.16,z,2.56,.99,8.76,jade)
    b.box(0,2.14,z,2.55,1.2,8.73,glass)
    b.box(0,2.98,z,2.61,.57,8.8,cream)
    b.box(0,3.34,z,1.99,.29,5.5,trim)
    for(const side of [-1,1]){
      b.box(side*1.29,1.37,z,.05,.23,8.76,cream)
      for(let j=-4;j<=4;j+=2)b.box(side*1.282,2.1,z+j,.08,1.3,.095,cream)
      b.box(side*1.3,1.59,z-2.9,.07,2.21,1.48,trim)
      for(const v of [-.34,.34])b.box(side*1.34,1.62,z-2.9+v,.04,2.08,.61,glass)
    }
  }
  for(const end of [-1,1]){
    b.box(0,2.86,end*13.42,1.76,.43,.08,trim)
    if(route){
      b.push(0,2.86,end*13.48,end===1?0:Math.PI)
      number(b,route,0,0,0,.39,light)
      b.pop()
    }else b.box(0,2.85,end*13.47,1.27,.13,.04,light)
    for(const side of [-1,1]){
      b.box(side*.89,1.01,end*13.4,.42,.19,.1,light)
      b.box(side*1.14,2.1,end*13.4,.18,1.3,.1,cream)
    }
  }
  b.beam([0,3.4,0],[0,5.08,1.8],.15,.12,trim)
  b.beam([0,5.08,1.8],[0,6.67,.15],.11,.1,trim)
  b.box(0,6.67,.15,1.5,.07,.14,trim)
  return b.build(ctx,{name,dynamic:true,shadow:false})
}

export const junctions=[-992,-760,-528,-296,-64,168,400,632,864]
export const lines=[
  [0,'Collins',4], [232,'Flinders',2], [-232,'Bourke',2], [-696,'La Trobe',2]
]
// The fleet releases a car queue on each 30 s signal. Centre the tram in
// the same green window, allowing room for both ends to clear the junction.
// Keep every signal key and insert each platform dwell between adjacent
// crossings. Multiple stops can share a block in Bourke Street Mall.
const cycle=600
function schedule(x,side){
  const served=routes.get(x).stops.map(row=>row[side<0?1:2])
  if(side<0)served.reverse()
  const route=side>0?junctions:junctions.slice().reverse()
  const keys=[]
  for(const [i,z] of route.entries()){
    const time=30*i+6-phase(x,z,true)
    keys.push([time,z,12*side])
  }
  // Reverse short of Spring Street. Only the western terminus is off-map.
  if(x===232){
    // Continue the longitudinal coordinate as negative chainage beyond
    // the bend. Preserve the grid signal slots in both directions.
    const [[barak],[arena]]=parkStops
    const extension=[[218,-720,-9],[226,-789,-10],[251,-720-barak,0],[254,-720-barak,0],
      [276,-720-arena,0],[279,-720-arena,0],[297,-720-parkLength,0]]
    // Clear the park-side car lane ahead of the Flinders traffic wave.
    if(side<0)keys.splice(-2,2,...extension.map(([t,p,v])=>[t<230?t-4:t,p,v]))
    else keys.splice(0,2,...extension.reverse().map(([t,p,v])=>[264-t-(t<230?4:0),p,-v]))
  }else if(side>0)keys[0]=[keys[0][0]+4,-939,0]
  else keys[keys.length-1]=[keys.at(-1)[0]-4,-939,0]
  if(x===-232){
    // Bourke ends at Southern Cross station, before Spencer Street.
    if(side<0)keys[0]=[keys[0][0]+4,811,0]
    else keys[keys.length-1]=[keys.at(-1)[0]-4,811,0]
  }else if(side<0)keys.unshift([keys[0][0]-15,route[0]-185*side,12*side])
  else keys.push([keys.at(-1)[0]+15,route.at(-1)+185*side,12*side])
  const timetable=[keys[0]]
  for(let i=1;i<keys.length;i++){
    const [a,p]=keys[i-1],[b,q]=keys[i]
    const between=served.filter(z=>(z-p)*side>0&&(q-z)*side>0)
    const travel=b-a-3*between.length
    for(const [j,z] of between.entries()){
      const arrival=a+travel*(z-p)/(q-p)+3*j
      timetable.push([arrival,z,0],[arrival+3,z,0])
    }
    timetable.push(keys[i])
  }
  const position=interpolate(timetable)
  const dwells=timetable.filter((k,i)=>timetable[i+1]?.[1]===k[1])
  position.open=time=>{
    for(const [arrival] of dwells){
      const t=time-arrival
      if(t>0&&t<3)return Math.min(1,t*2,(3-t)*2)
    }
    return 0
  }
  return position
}

function interpolate(keys){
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

// The same Hermite timetable in the other direction through the grid.
// Each through movement takes the opposing signal window at a crossing.
// Transport Victoria stop complexes projected onto the straight track.
// Centre, sign, middle of four-second dwell, parent STOP_ID.
export const platforms=[
  [-637.7,'8  MELBOURNE CENTRAL',40,302208],[-296.4,'10  BOURKE ST MALL',79,302206],
  [60.5,'11  COLLINS ST',130,302205],[327.5,'13  FLINDERS ST',163,302204],
  [736.6,'14  ARTS PRECINCT',223,302203],[1055.5,'17  GRANT ST',252,302200]
]
function swanston(side){
  const keys=[]
  function point(slot,x,speed,signal=false){
    const time=(side>0?slot:cycle-slot)+(signal?6-phase(x,x>310?-298:-296,false):0)
    keys.push([time,x,side*speed])
  }
  for(const [slot,x] of [[0,-894],[30,-696],[60,-464],[90,-232],[120,0],[150,232],
    [210,618],[240,921],[264,1130],[277,1190]]){
    const junction=slot>0&&slot<=240
    point(slot,x,slot>0&&slot<277?10:0,junction)
  }
  for(const [x,,mid] of platforms){
    point(mid-2,x,0)
    point(mid+2,x,0)
  }
  return interpolate(keys.sort((a,b)=>a[0]-b[0]))
}
export const centre=x=>-296-2*Math.min(1,Math.max(0,(x-310)/67))
const slope=(x,z,across)=>across?(elevation(x+13,z)-elevation(x-13,z))/26:
  (elevation(x,z+13)-elevation(x,z-13))/26
// Department of Transport and Planning parent stops, projected onto the
// Elizabeth Street alignment. Stop 1 uses the midpoint of the two berths.
export const elizabethStops=[
  [-633.6,'5  MELBOURNE CENTRAL',43,302718],[-291.9,'3  BOURKE ST MALL',77,302720],
  [-51.4,'2  COLLINS ST',110,302721],[180,'1  FLINDERS ST',150,17850]
]
function elizabethSchedule(){
  const keys=[[0,-805,0],[300,-805,0]]
  for(const side of [1,-1]){
    for(const [t,x] of [[30,-696],[60,-464],[90,-232],[120,0]])
      keys.push([(side>0?t:300-t)+6-phase(x,-64,false),x,side*10])
    for(const [x,,mid] of elizabethStops){
      if(mid===150&&side<0)continue
      const t=side>0?mid:300-mid,d=mid===150?5:2
      keys.push([t-d,x,0],[t+d,x,0])
    }
  }
  return interpolate(keys.sort((a,b)=>a[0]-b[0]))
}
const elizabethX=elizabethSchedule()
export function elizabethCar(t){
  const time=(t%300+300)%300,x=elizabethX(time)
  const dir=time<150?1:-1
  // Depart the station on the arrival track and cross over before Collins.
  const change=Math.max(0,Math.min(1,(148-x)/48))
  const north=Math.max(0,Math.min(1,(-750-x)/55))
  const offset=dir===1?-1.9+1.9*north:-1.9+3.8*change-1.9*north
  const yaw=Math.PI/2+(dir<0&&x>100&&x<148?Math.atan(3.8/48):0)
  const z=-64+offset
  return [x,z,elevation(x,z),yaw,slope(x,z,true)]
}
export function trams(ctx,street){
  const fleet=[]
  for(const [x,name,count] of lines){
    const inbound=schedule(x,-1),outbound=schedule(x,1)
    for(let i=0;i<count*2;i++){
      const mesh=car(ctx,name+' Street tram',routes.get(x).number)
      // Alternating four and six signal cycles keeps opposite cars off
      // the tight Exhibition Street curve while the other one turns.
      const offset=x===232?[30,150,330,450][i]:30*(Math.floor(i*10/count)+lines.findIndex(line=>line[0]===x))
      const at=t=>{
        const time=x===232?(t+offset+cycle)%cycle:((t+offset+5)%cycle+cycle)%cycle-5
        const eastbound=time<(x===232?297:270)
        const z=eastbound?inbound(time):outbound(time-(x===232?330:270))
        if(x===232){
          const side=eastbound?-1:1
          if(z<=-720)return parkCar(-720-z,side)
          return [x+side*1.9,z]
        }
        // Cross to the opposite track while rolling out of a terminus.
        const distance=eastbound?(x===-232?811-z:100):z+939
        const u=Math.min(1,Math.max(0,distance/36))
        return [x+(eastbound?-1:1)*1.9*(2*u*u*(3-2*u)-1),z]
      }
      const move=doors(ctx,mesh)
      function board(t){
        const time=x===232?(t+offset+cycle)%cycle:((t+offset+5)%cycle+cycle)%cycle-5
        const east=time<(x===232?297:270)
        const near=!ctx.camera||ctx.camera.position.distanceTo(mesh.position)<(ctx.low?55:115)
        move(east?-1:1,near?(east?inbound.open(time):outbound.open(time-(x===232?330:270))):0)
      }
      fleet.push({mesh,at,board})
    }
  }
  const south=swanston(1),north=swanston(-1)
  for(let i=0;i<5;i++){
    const mesh=car(ctx,'Swanston Street tram',[6,16,64,67,72][i]),move=doors(ctx,mesh)
    const at=t=>{
      const time=(t+120*i+cycle)%cycle,down=time<300
      const x=down?south(time):north(time)
      return [x,centre(x)+(down?-1.9:1.9)]
    }
    function board(t){
      const time=(t+120*i+cycle)%cycle,down=time<300
      const local=down?time:cycle-time
      const near=!ctx.camera||ctx.camera.position.distanceTo(mesh.position)<(ctx.low?55:115)
      let open=0
      if(near)for(const [,,mid] of platforms){
        const remain=2-Math.abs(local-mid)
        if(remain>0)open=Math.min(1,remain/.65)
      }
      move(down?1:-1,open)
    }
    fleet.push({mesh,at,across:true,board})
  }
  const william=williamSchedule(interpolate)
  function route58(offset){
    const mesh=car(ctx,'Queens Bridge Street tram',58),move=doors(ctx,mesh)
    const time=t=>((t+offset)%480+480)%480
    const at=t=>williamCar(william(t+offset),time(t)<240?1:-1)
    function board(t){
      const v=time(t),local=Math.min(v,480-v)
      let open=0
      if(!ctx.camera||ctx.camera.position.distanceTo(mesh.position)<(ctx.low?55:115))
        for(const [,mid,wait] of williamDwell)open=Math.max(open,Math.min(1,(wait-Math.abs(local-mid))/.65))
      move(v<240?1:-1,open)
    }
    fleet.push({mesh,at,board})
  }
  route58(0)
  route58(240)
  for(const side of [-1,1]){
    const mesh=car(ctx,'Spencer Street tram',96),move=doors(ctx,mesh)
    const at=t=>spencerTram(t,side,elevation)
    fleet.push({mesh,at,board:t=>move(side,at(t)[5])})
  }
  for(const [i,route] of [19,57,59].entries()){
    const mesh=car(ctx,'Elizabeth Street tram',route),move=doors(ctx,mesh)
    const offset=i*90
    const at=t=>elizabethCar(t+offset)
    function board(t){
      const local=((t+offset)%300+300)%300,time=Math.min(local,300-local)
      const near=!ctx.camera||ctx.camera.position.distanceTo(mesh.position)<(ctx.low?55:115)
      let open=0
      if(near)for(const [,,mid] of elizabethStops){
        const remain=(mid===150?5:2)-Math.abs(time-mid)
        if(remain>0)open=Math.min(1,remain/.65)
      }
      move(local<155?1:-1,open)
    }
    fleet.push({mesh,at,across:true,board})
  }
  route58(90)
  route58(330)
  function update(t){
    for(const {mesh,at,across,board} of fleet){
      const [x,z,height=elevation(x,z),yaw=across?Math.PI/2:0,grade=slope(x,z,across)]=at(t)
      mesh.position.set(x,street+.25+height,z)
      mesh.rotation.set(-Math.atan(grade),yaw,0,'YXZ')
      board?.(t)
    }
  }
  update(0)
  ctx.tick(update)
  ctx.movers=t=>fleet.map(({at,across})=>{
    const [x,z,height=elevation(x,z),yaw=across?Math.PI/2:0,grade=slope(x,z,across)]=at(t)
    return {x,y:street+1.97+height,slope:grade,yaw,
      z,w:2.65,h:3.13,d:26.9,tag:'tram',grip:true,roof:true}
  })
}
