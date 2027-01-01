// Public walkway beside the station concourse. The council footway
// changes width twice between Spencer Street and the edge of the map.
import {lettering} from '../world/bridge/landing/relief.js'
import {bridgeStart,bridgeLanding,publicLevel,northLevel} from './stationLevels.js'
import survey from './stationCourt.json' with {type:'json'}

const stone={kind:'stone',color:0xc5bab0},dark={kind:'iron',color:0x273843}
const metal={kind:'zinc',color:0x98aaba},glass={kind:'glass',color:0x32648b}
const white={kind:'paint',color:0xf4eee3},yellow={kind:'paint',color:0xf9c748}
const light={kind:'light',color:0xffedcb},opal={kind:'glass',color:0x84bfd7,glow:.13}
const sides=[-1,1],axis=-230.6,landing=bridgeLanding,level=publicLevel

function entrance(b,block,solid,low){
  const a=bridgeStart,c=landing,d=c-a,slope=level/d
  // Two separate flights from the Spencer crossing. The side walls are
  // solid all the way to the ground so there is no exposed wedge below.
  for(const s of sides){
    const x=axis+2.5*s
    const band=(u,y,w,t,style)=>b.beam([x+u,y,a],[x+u,level+y,c],w,t,style)
    band(0,-.19,5,.38,metal)
    solid(x,level/2-.19,(a+c)/2,5,.38,d,0,0,slope)
    for(const dir of sides){
      const u=dir*2.4
      band(u,.37,.19,.83,dark)
      band(u,.85,.18,.14,light)
      band(u,.98,.22,.1,yellow)
      solid(x+u,level/2+.5,(a+c)/2,.2,1,d,0,0,slope)
    }
    const point=(z,side)=>[x+side*2.3,(z-a)*slope+.04,z]
    for(let i=0;i<30;i+=low?3:1){
      const z=a+(i+.43)*d/30
      b.quad(point(z,-1),point(z+.08,-1),point(z+.08,1),point(z,1),i%3?dark:yellow)
    }
    const wing=axis+8.02*s
    block(wing,level/2,(a+c)/2,6.06,level,d,glass)
    for(let i=-2;i<=2;i++)b.box(wing+i*1.37,level/2,a-.06,.09,level,.16,metal)
    for(const y of [.32,3.38,4.86])b.box(wing,y,a-.06,6.16,.19,.23,dark)
    b.box(wing,3.62,a-.12,5.86,.1,.24,light)
    b.box(wing,level+.45,c-.12,6.04,.92,.19,opal)
    solid(wing,level+.45,c-.12,6.04,.92,.19)
    // Tie the low canopy to the higher flat roof above the landing.
    const u=axis+s*7.76
    for(let j=0;j<4;j++){
      const z=a+.28+j*5.12,h=5.5+j*.85
      b.rod([u,0,z],[u,h,z],.22,metal,8)
      b.beam([u,h-.22,z],[u,h-1.86,z+2.7],.16,.16,dark)
    }
  }
  b.push(axis,0,a-.23,Math.PI)
  b.box(0,4.42,0,16.3,1.33,.49,dark)
  b.box(0,3.73,0,16.28,.085,.55,light)
  lettering(b,'BOURKE STREET BRIDGE',0,4.42,.261,.803,white)
  b.pop()
  solid(axis,4.42,a-.23,16.3,1.33,.49)
  const rise=2.55,run=15.9
  b.beam([axis,5.54,a],[axis,8.09,a+run],16.1,.26,opal)
  solid(axis,6.815,a+run/2,16.1,.26,run,0,0,rise/run)
  for(let j=-4;j<=4;j++)
    b.beam([axis+j*1.98,5.34,a],[axis+j*1.98,7.89,a+run],.16,.26,dark)
  for(let i=0;i<=6;i++){
    const y=5.34+i*rise/6,z=a+i*run/6
    b.box(axis,y,z,16.45,.21,.16,dark)
    if(i%2===0)b.box(axis,y-.14,z,10.18,.06,.14,light)
  }
  // Record 3304, a low flat cap in the station survey at the northern
  // edge of the wave roof. Keep the pedestrian passage open below it.
  block(-232.5,8.12,905.61,15.9,.36,22.94,metal)
  for(const s of sides){
    for(const z of [898.65,907.12,916.42])
      block(-232.5+s*7.52,6.52,z,.29,2.95,.29,dark)
    b.box(-232.5+s*5.6,7.88,905.61,.16,.09,22.96,light)
  }
}

export function bourkeBridge(b,block,solid,low,{balustrade,incline,readers}){
  entrance(b,block,solid,low)
  let start=898.9
  for(const [front,c,l,r] of survey.bridge){
    const a=Math.max(landing,front),d=c-a,w=r-l,z=(a+c)/2
    block((l+r)/2,level-.3,z,w,.6,d,stone)
    for(const x of [l+.33,r-.33])b.box(x,level-.62,z,.53,.37,d,dark)
    for(const x of [-233.1,-228.1])b.box(x,level+.018,z,.22,.03,d,yellow)
    if(!low)for(let v=a;v<c;v+=2.5)
      b.box((l+r)/2,level+.012,v,w,.018,.058,metal)
    balustrade(l+.11,level,a,c)
    let edge=a
    // Keep the cross-links in the high bays, clear of all Y supports.
    for(const v of [906,942,973,1005]){
      if(v<a||v>=c)continue
      balustrade(r-.11,level,edge,v-2.75)
      balustrade(-212.89,northLevel,start,v-2.75)
      incline(-213,northLevel,r,level,v,5.5)
      readers((r-213)/2,(level+northLevel)/2,v,-1,'TRAINS 1 TO 16','BOURKE ST')
      start=edge=v+2.75
    }
    balustrade(r-.11,level,edge,c)
    if(d<6)continue
    for(let v=a+4;v<c;v+=11.5){
      for(const x of [l+1.26,r-1.26])block(x,2.24,v,.66,4.48,.8,metal)
      b.box((l+r)/2,level-.78,v,w,.41,.82,dark)
      b.box((l+r)/2,level-1.01,v,w-.54,.08,.25,light)
    }
  }
  balustrade(-212.89,northLevel,start,1016)
  // Guard the short return where the survey steps in and the portion
  // that would continue out of the playable area towards Docklands.
  const [first,second,last]=survey.bridge
  const diff=first[3]-second[3]
  block(first[3]-diff/2,level+.56,first[1]-.08,diff,1.12,.16,opal)
  block((last[2]+last[3])/2,level+.56,last[1]-.1,last[3]-last[2],1.12,.2,opal)
}
