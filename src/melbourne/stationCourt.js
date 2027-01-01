// Surveyed street furniture at both ends of Southern Cross Station.
import {deckHeight} from './collinsDeck.js'
import {rail} from './bicycleRails.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import court from './stationCourt.json' with {type:'json'}

const zinc={kind:'zinc',color:0xc1c9ce},black={kind:'iron',color:0x28323b}
const yellow={kind:'paint',color:0xfbc738},blue={kind:'paint',color:0x2d6693}
const white={kind:'paint',color:0xf5eee0},lime={kind:'paint',color:0xbdce56}
const red={kind:'paint',color:0xc84934},sides=[-1,1]

export function stationCourt(b,solid,low){
  for(const [x,z,kind] of court.items){
    // The Collins rows are on the four-lane overpass, never on the tracks.
    const h=x>=-14.6?deckHeight(z):0
    const u=x+(kind==='bin'?-.36:kind==='recycle'?.36:0)
    b.push(u,h,z,Math.PI)
    if(kind==='post'||kind==='socket'){
      // Lower removable posts across both Collins walking lines, leaving
      // the sockets in place. Fixed bollards keep the edge of the street.
      const down=kind==='socket'&&z>888,n=low?5:8
      if(down)b.rod([0,0,0],[0,.2,0],.173,zinc,n)
      else{
        b.rod([0,-.05,0],[0,1.05,0],.14,zinc,n)
        b.rod([0,.84,0],[0,.92,0],.148,kind==='socket'?black:yellow,n,.148,false)
        if(!low)b.rod([0,1.05,0],[0,1.08,0],.136,black,n,.11)
        solid(u,h+.53,z,.28,1.06,.28,0,.14)
      }
    }else if(kind==='hoop'){
      rail(b,true,zinc,low)
      solid(u,h+.43,z,.84,.86,.09)
    }else if(kind==='seat'){
      for(const s of sides){
        b.box(s*.68,.24,0,.13,.48,.48,black)
        b.box(s*.68,.59,0,.07,.22,.09,zinc)
        b.box(s*.68,.72,0,.07,.06,.42,zinc)
      }
      for(let i=0;i<5;i++){
        b.box(0,.48,.11*i-.22,2,.055,.095,zinc)
        b.box(0,.55+i*.078,-.22-i*.019,2,.065,.055,zinc)
      }
      solid(u,h+.24,z,2,.48,.54)
      solid(u,h+.69,z+.24,2,.42,.09)
    }else if(kind==='info'){
      b.box(0,1.4,0,.94,2.8,.29,black)
      inset(b,0,2.35,.151,.87,.79,blue)
      lettering(b,'I',0,2.35,.17,.54,white)
      inset(b,0,1.26,.151,.84,1.28,white)
      for(let i=-2;i<=2;i++)inset(b,i*.14,1.28,.16,.035,1.05,zinc)
      for(let i=-3;i<=3;i++)inset(b,0,1.26+i*.14,.17,.72,.038,i===1?red:blue)
      solid(u,h+1.4,z,.94,2.8,.29)
    }else{
      const stripe=kind==='recycle'?yellow:red
      b.box(0,.63,0,.67,1.26,.68,black)
      inset(b,0,.56,.35,.57,.77,zinc)
      inset(b,0,1.04,.35,.62,.18,stripe)
      inset(b,0,1.04,.36,.44,.094,black)
      b.box(0,1.28,0,.69,.09,.71,blue)
      b.box(.22,1.21,.35,.088,.036,.02,lime)
      solid(u,h+.66,z,.68,1.32,.69)
    }
    b.pop()
  }
}
