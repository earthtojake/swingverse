// Southern Cross. Bourke gives access to all eight islands. The upper
// entrance from Collins meets the four metro islands above the viaduct.
import {deckCrest,deckHeight,stationEntryEnd} from './collinsDeck.js'
import {number,stopLabel} from './platformSigns.js'
import {lettering} from '../world/bridge/landing/relief.js'
import {bourkeBridge} from './bourkeBridge.js'
import {northLevel,upperLevel} from './stationLevels.js'

export const islands=[915,927.8,940.6,953.4,966.2,979,995,1011]
const sky={kind:'glass',color:0x74a5b2},metal={kind:'zinc',color:0x9da8aa}
const steel={kind:'iron',color:0x354757},black={kind:'iron',color:0x1f2a34}
const white={kind:'paint',color:0xf4f4f0},gold={kind:'paint',color:0xf9bd34}
const paving={kind:'stone',color:0xaea39b},blue={kind:'paint',color:0x165e99}
const light={kind:'light',color:0xffefce},green={kind:'light',color:0xbada55}
const sides=[-1,1],halfTurn=Math.PI/2

export function stationAccess(b,block,solid,low){
  // A single inclined collision surface under the full width of each
  // flight, with two continuous side guards following the same grade.
  function incline(x,h,end,k,z,w=3.5){
    const run=end-x,slope=(k-h)/run,centre=(x+end)/2,y=(h+k)/2,half=w/2
    const along=(offset,dy,width,t,style)=>
      b.beam([x,h+dy,z+offset],[end,k+dy,z+offset],width,t,style)
    along(0,-.18,w,.36,steel)
    solid(centre,y-.18,z,w,.36,Math.abs(run),halfTurn,0,slope)
    for(const s of sides){
      const u=s*(half-.07)
      along(u,.21,.13,.48,metal)
      along(u,.94,.11,.11,gold)
      along(u,.74,.06,.055,light)
      solid(centre,y+.5,z+u,.14,1,Math.abs(run),halfTurn,0,slope)
      for(let i=0;i<=8;i+=low?2:1)b.box(x+run*i/8,h+(k-h)*i/8+.64,z+u,.08,.62,.08,steel)
    }
    if(w>4)return
    // Shallow tread strips distinguish the descents from the level deck.
    const n=Math.round(Math.abs(k-h)*5)
    for(let i=0;i<n;i+=low?4:1){
      const a=x+run*(i+.5)/n,c=a+.07
      const at=(u,s)=>[u,h+slope*(u-x)+.022,z+s*(half-.12)]
      b.quad(at(a,-1),at(a,1),at(c,1),at(c,-1),i%4?metal:gold)
    }
  }
  function balustrade(x,y,a,c){
    if(c<=a)return
    const z=(a+c)/2,d=c-a
    b.box(x,y+.45,z,.1,.9,d,sky)
    b.box(x,y+1.07,z,.14,.12,d,steel)
    solid(x,y+.56,z,.14,1.12,d)
    const n=Math.ceil(d/(low?5.2:2.6))
    for(let i=0;i<=n;i++)b.box(x,y+.52,a+d*i/n,.13,1.06,.14,metal)
  }
  // Face the signed portals towards the bridge. Leave both ramps and
  // the walking line along its centre completely unobstructed.
  function portal(x,y,z,i,dir){
    b.push(x,y,z,dir*halfTurn)
    for(const s of sides){
      b.box(s*1.89,1.72,0,.14,3.44,.16,steel)
      solid(x,y+1.72,z+s*1.89,.16,3.44,.14)
    }
    b.box(0,3.14,0,3.95,.93,.25,black)
    b.box(0,2.64,0,3.92,.08,.25,light)
    for(const s of sides){
      b.box(s*.97,3.14,.13,1.65,.84,.04,i<4?steel:blue)
      number(b,i*2+(s*dir>0?1:2),s*.97,3.14,.168,.71,white)
    }
    b.pop()
    b.push(x,y,z,-dir*halfTurn)
    lettering(b,dir>0?'COLLINS ST':'BOURKE ST',0,3.14,.136,.39,gold)
    b.pop()
    solid(x,y+3.14,z,.25,.93,3.95)
  }
  function bridge(x,y,dir,a,c,stops){
    const z=(a+c)/2,d=c-a,w=dir===1?10:8,lip=x+dir*w/2
    block(x,y-.33,z,w,.66,d,paving)
    for(const s of sides){
      const u=x+s*(w/2-.32)
      b.box(u,y-.68,z,.45,.46,d,steel)
      b.box(u,y-.93,z,.26,.06,d,light)
      b.box(x+s*.62,y+.018,z,.21,.03,d,gold)
      block(x,y+.54,z+s*(d/2-.08),w,1.08,.16,sky)
    }
    let start=a
    for(const v of stops){
      const i=islands.indexOf(v)
      balustrade(lip-dir*.11,y,start,v-1.84)
      start=v+1.84
      if(i<0)continue
      portal(lip,y,v,i,-dir)
      incline(lip,y,dir===1?-183:-59,.58,v)
      for(const s of sides)block(x+s*(w/2-2),(y-.66+.58)/2,v,.54,y-.66-.58,.55,metal)
    }
    balustrade(lip-dir*.11,y,start,c)
  }
  bridge(-208,northLevel,1,898.9,1016,[901,...islands])
  bourkeBridge(b,block,solid,low,{balustrade,incline,readers})
  incline(-203,northLevel,-178,0,901)

  const upper=upperLevel,entry=(deckCrest+stationEntryEnd)/2,road=deckHeight(entry)
  bridge(-31,upper,-1,961.5,1016,islands.slice(4))
  balustrade(-27.11,upper,961.5,deckCrest)
  balustrade(-27.11,upper,stationEntryEnd,1016)
  incline(-27,upper,-14.6,road,entry,stationEntryEnd-deckCrest)

  readers(-23,upper+(road-upper)*4/12.4,entry,1,'TRAINS 9 TO 16','COLLINS ST')

  // Four readers leave three walk-through gates, including a wide
  // central opening aligned with the approach from the footway.
  function readers(x,h,z,dir,inbound,outbound){
    for(const off of [-2.32,-.92,.92,2.32]){
      block(x,h+.45,z+off,1.6,1,.29,steel)
      b.box(x,h+.97,z+off,1.64,.11,.3,metal)
      for(const s of sides){
        b.box(x+s*.58,h+1.05,z+off,.31,.08,.24,black)
        b.box(x+s*.6,h+1.1,z+off,.14,.04,.16,green)
      }
    }
    for(const s of sides)block(x,h+1.65,z+s*2.51,.17,3.3,.15,steel)
    block(x,h+3.16,z,.35,.99,5.42,black)
    b.box(x,h+2.64,z,.37,.08,5.32,light)
    b.push(x,h+3.16,z,dir*halfTurn)
    stopLabel(b,inbound,.193,.406,white)
    b.pop()
    b.push(x,h+3.16,z,-dir*halfTurn)
    lettering(b,outbound,0,0,.193,.48,gold)
    b.pop()
  }
}
