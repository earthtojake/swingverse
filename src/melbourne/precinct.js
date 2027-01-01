import {crowne} from './crowne.js'
import {collinsArch} from './collinsArch.js'
import {crownPodium} from './crownPodium.js'
import {riverPavilion} from './riverPavilion.js'
import {railHotel} from './railHotel.js'
import {rattler} from './rattler.js'
import {metropol} from './metropol.js'
import {collins333} from './collins333.js'
import {forum} from './forum.js'
import {queenCollins} from './queenCollins.js'
import {collins530} from './collins530.js'
import {collins555} from './collins555.js'
import {olderfleet} from './olderfleet.js'
import {annexe} from './annexe.js'
import {artPlay} from './artPlay.js'
import {melbourneWalk} from './melbourneWalk.js'
import {customs} from './customs.js'
import {bananaAlley} from './bananaAlley.js'
import {arenas} from './melbournePark.js'
import {tianjin} from './tianjin.js'
import {chineseMuseum} from './chineseMuseum.js'
import {aquarium} from './aquarium.js'
import {mintYard} from './mintYard.js'
import {mint} from './mint.js'
import {flagstaff} from './flagstaff.js'
import {southgate} from './southgate.js'
import {towerClock} from './towerClock.js'
import {centralWatch,melbourneTime} from './central.js'
import {libraryStation} from './libraryStation.js'
import {flinders} from './flinders.js'
import {swanston} from './swanston.js'
import {citySquare,waterWall} from './citySquare.js'
import {collins} from './collins.js'
import {civic} from './townHall.js'
import {arcades} from './arcades.js'
import {mall} from './mall.js'
import {southernCross} from './southern.js'
import {east} from './east.js'
import {north} from './north.js'
import {centralTower} from './centralTower.js'
import {retailLinks} from './retailLinks.js'
// As in island/landmarks, suppress the survey massing only where a custom
// model replaces it. Share projected centres with the atlas and the mirror.
import {Batch} from '../world/batch.js'
import {STREET} from '../island/landmarks/kit.js'
import {station} from './station.js'
import {cathedral} from './cathedral.js'
import {arts,waterwall as galleryWaterwall} from './arts.js'
import {square} from './square.js'

export const precinct=[
  {name:'Flinders Street Station',at:[261.5,-258],build:station,
    pediment:[257,22.39,-262.5,1.52,[7.53],-3*Math.PI/4],
    dial:[252,24.4,-65.8,2.68,[4.88,4.83,4.88,4.83]],
    contains:(x,z)=>(x>=244&&x<285&&z>=-278&&z< -11)||
      (x>=280&&x<381&&z>=-284&&z< -36)||
      (x>231&&x<237&&z> -262&&z< -214),
    mirror:[[258,-135,21,245,22,0],[261,-258,17,17,40,0],[252,-66,9,9,31,0]]},
  {name:"St Paul's Cathedral",at:[149.2,-336.6],build:cathedral,
    contains:(x,z)=>x>=123&&x<212&&z>=-355&&z<=-320,
    mirror:[[167,-337,81,25,26,0],[149,-337,12,12,93,0],[203,-337,9,25,53,0]]},
  {name:'Federation Square',at:[305,-361],entry:[248,-361],build:square,
    contains:(x,z)=>x>=247&&x<398&&z>=-524&&z<=-311,
    mirror:[[281,-399,57,37,23,0],[318,-476,135,49,24,-.16],[360,-343,36,27,15,0]]},
  ...arts,
  ...north,
  centralTower,
  ...east,
  southernCross,
  collinsArch,
  ...mall,
  ...arcades,
  civic,
  ...collins,
  ...citySquare,
  ...swanston,
  ...flinders,
  libraryStation,
  ...southgate,
  flagstaff,
  mint,
  mintYard,
  aquarium,
  chineseMuseum,
  tianjin,
  ...arenas,
  bananaAlley,
  customs,
  melbourneWalk,
  artPlay,
  riverPavilion,
  crowne,
  crownPodium,
  annexe
]
export function precinctLandmarks(ctx){
  waterWall(ctx)
  galleryWaterwall(ctx)
  const start=ctx.clockStart??melbourneTime()
  centralWatch(ctx,start)
  olderfleet(ctx,start)
  collins555(ctx)
  collins530(ctx)
  queenCollins(ctx)
  collins333(ctx)
  metropol(ctx)
  rattler(ctx)
  railHotel(ctx)
  retailLinks(ctx)
  forum(ctx,start)
  for(const {name,build,at,entry=at,dial,pediment,animate} of precinct){
    const level=STREET+ctx.elevation(...entry)
    const b=new Batch()
    b.push(0,level,0)
    function solid(x,y,z,w,h,d,yaw=0,r=0,slope=0){
      ctx.solid(x,level+y,z,w,h,d,{yaw,r,slope})
    }
    function block(x,y,z,w,h,d,style,yaw=0){
      b.box(x,y,z,w,h,d,style,yaw)
      solid(x,y,z,w,h,d,yaw)
    }
    // Interior ornament can disappear at distance while the roof, outer
    // shell and the complete collision model remain in the world.
    function interior(draw,label='interior'){
      const detail=new Batch()
      detail.push(0,level,0)
      draw(detail)
      detail.pop()
      const mesh=detail.build(ctx,{name:name+' '+label})
      mesh.geometry.computeBoundingSphere()
      const {center,radius}=mesh.geometry.boundingSphere
      ctx.tick(()=>{
        if(ctx.camera)mesh.visible=ctx.camera.position.distanceTo(center)<radius+(ctx.low?70:145)
      })
    }
    build(b,block,solid,ctx.low,interior)
    animate?.(ctx,level,start)
    if(pediment)towerClock(ctx,b,name+' pediment',level,start,...pediment)
    if(dial)towerClock(ctx,b,name,level,start,...dial)
    b.pop()
    b.build(ctx,{name})
  }
}
