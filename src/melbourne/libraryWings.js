// The four quadrants beside the dome are glazed roofs, well below
// Queen's Hall on La Trobe Street and the old museum on Russell Street.
import profiles from './library.json' with {type:'json'}
import {rectangles,inside} from '../island/polygon.js'
import {ngon} from '../island/landmarks/kit.js'
import {both,inset,slash} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {libraryEntries} from './libraryEntries.js'

const stone={kind:'stone',color:0xcfb597},cream={kind:'stone',color:0xffe2bc}
const brick={kind:'stone',color:0xb3866b},shade={kind:'stone',color:0x946f57}
const slate={kind:'zinc',color:0x566473},flash={kind:'zinc',color:0xb5b4ad}
const iron={kind:'iron',color:0x2c333d},glass={kind:'glass',color:0x324962}
const warm={kind:'light',color:0xffcb84,glow:.58},blue={kind:'glass',color:0x80a8b2}
const courts=new Set([12837,12839,12845,12846])
const wings=new Set([12838,12840,12842,12844])

// Fit regular octagons to 12851 and 12852, centred on the playable
// reading room. The survey has a short extra edge in the lower drum.
export const dome=profiles.filter(([id])=>id===12851||id===12852).map(([,,,y,r])=>{
  const span=k=>{
    const a=r.filter((_,i)=>i%2===k)
    return Math.max(...a)-Math.min(...a)
  }
  return {y,r:(span(0)+span(1))/(4*Math.cos(Math.PI/8))}
})

function arched(b,x,y,z,r,style,trim){
  const arc=(a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r]
  for(let j=0;j<10;j++){
    const p=arc(j*Math.PI/10,r),q=arc((j+1)*Math.PI/10,r)
    b.tri([x,y,z],[...p,z],[...q,z],style)
    slash(b,...p,...q,z+.03,.17,trim)
  }
}

function windowBay(b,x,y,w,h,lit,arch,low){
  const r=w/2,head=y+h-(arch?r:0)
  const frame=(head+y)/2,pane=lit?warm:glass
  inset(b,x,frame,.035,w+.32,head-y+.24,shade)
  inset(b,x,frame,.055,w,head-y,iron)
  inset(b,x,frame,.07,w-.2,head-y-.19,pane)
  if(arch)arched(b,x,head,.09,r-.08,pane,shade)
  inset(b,x,head-(arch?0:h*.3),.14,w,.12,iron)
  inset(b,x,frame,.11,.079,head-y,iron)
  b.box(x,y-.14,.12,w+.64,.24,.43,cream)
  if(low)return
  if(!arch)b.box(x,head+.21,.12,w+.54,.24,.42,cream)
  for(const s of both)inset(b,x+s*(r+.19),frame,.092,.12,head-y+.27,cream)
  if(lit)inset(b,x,head-.49,.092,w-.25,.076,0xffecb4)
}

// +Z is the street side. Wide openings and the two storey heights
// change from the west portico to the former museum up the hill.
function frontage(b,id,w,top,door,low){
  const museum=id===12842,hall=id===12838,west=id===12840
  const n=door?(museum?11:7):Math.max(1,Math.round(w/(west?4.3:3.88)))
  const pitch=w/n,skirt=museum?7.5:hall?6.4:west?3.42:5.61
  const head=museum?12.27:hall?10.6:west?11.64:10.03
  const cornice=west?13.09:hall?19.95:museum?18.93:16.96
  for(const y of [skirt-.33,head+.86,cornice]){
    if(door&&y<11.52){
      for(const s of both)b.box(w/2+s*(w+4)/4,y,.086,w/2-1.95,.36,.42,cream)
      continue
    }
    b.box(w/2,y,.086,w+.15,.36,.42,cream)
    if(!low)inset(b,w/2,y-.26,.042,w,.13,shade)
  }
  for(let i=0;i<n;i++){
    const x=pitch*(i+.5)
    if(door&&Math.abs(x-w/2)<(museum?4.7:1.91))continue
    const width=Math.min(pitch*.55,west?2.35:2.04)
    windowBay(b,x,skirt+.1,width,head-skirt-.1,museum||i%5===1,!museum&&!west,low)
    if(museum||hall)windowBay(b,x,skirt-2.67,width,1.76,false,true,low)
    if(!west&&(!museum||!door))
      windowBay(b,x,head+1.94,width*.91,cornice-head-2.87,i%6===2,true,low)
    if(!low&&west){
      for(const s of both)b.box(x+s*pitch*.46,8.21,.11,.39,9.68,.38,stone)
    }
  }
  if(!west){
    for(let i=0;i<=n;i++){
      if(door&&Math.abs(i*pitch-w/2)<(museum?4.6:2.25))continue
      if(museum&&door&&i>0&&i<n)continue
      const u=Math.max(.3,Math.min(w-.3,i*pitch))
      b.box(u,(skirt+cornice)/2,.087,.62,cornice-skirt,.35,stone)
      b.box(u,cornice-.49,.18,.89,.58,.58,cream)
      b.box(u,skirt+.04,.18,.91,.68,.53,cream)
    }
  }
  b.box(w/2,top-.29,.13,w+.26,.32,.58,cream)
}

function shell(b,solid,id,top,w,yaw,p,low){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const x=p.x+c*w/2,z=p.y-s*w/2
  // Project just outside this edge. Coincident edges shared by
  // the courtyard and the wings only need a skirt down to the glass.
  const outer=!profiles.some(([k,,,,r])=>k<=12846&&inside([r],x+s*.2,z+c*.2))
  if(!outer){
    inset(b,w/2,(top+11.8)/2,0,w,top-11.8,id===12844?brick:stone)
    return
  }
  // Keep the existing portico and the 8 m opening to the dome.
  if(id===12840&&x>-651&&x< -619&&z> -350)return
  const door=id===12838&&x< -682&&Math.abs(z+445)<1||
    id===12842&&z< -512&&Math.abs(x+634.5)<1
  const mat=id===12844?brick:stone
  b.box(w/2,top/2,-.24,w+.02,top,.48,mat)
  solid(x-s*.24,top/2,z-c*.24,w+.02,top,.48,yaw)
  if(w>3.15)frontage(b,id,w,top,door,low)
}

// Clip each mullion to its glazing polygon. A few of these lines
// cross a notch, in which case the intersections form two pairs.
function lightCourt(b,r,top,low){
  for(const k of [0,1]){
    const us=r.filter((_,i)=>i%2===k),lo=Math.min(...us),hi=Math.max(...us)
    const n=Math.ceil((hi-lo)/(low?3.6:2.1))
    for(let j=0;j<n;j++){
      const u=lo+(hi-lo)*(j+.5)/n,ends=[]
      for(let i=0;i<r.length;i+=2){
        const l=(i+2)%r.length,a=r[i+k],c=r[l+k]
        if((u<a)===(u<c))continue
        const v=r[i+1-k]
        ends.push(v+(u-a)/(c-a)*(r[l+1-k]-v))
      }
      ends.sort((a,c)=>a-c)
      for(let i=1;i<ends.length;i+=2){
        const d=ends[i]-ends[i-1],v=(ends[i]+ends[i-1])/2
        b.box(k?v:u,top+.038,k?u:v,k?d:.12,.11,k?.12:d,k?flash:slate)
      }
    }
  }
}

function pitch(b,solid,low,x,z,w,d,eave,top,yaw=0,hip=0,panes=false){
  const l=w/2,r=d/2,h=top-eave,c=Math.cos(yaw),s=Math.sin(yaw)
  b.push(x,0,z,yaw)
  for(const a of both){
    const left=[-a*l,eave,a*r],right=[a*l,eave,a*r]
    const p=[a*(l-hip),top,0],q=[-a*(l-hip),top,0]
    b.quad(left,right,p,q,panes?blue:slate)
    b.tri(right,[a*l,eave,-a*r],p,hip?slate:brick)
    if(hip)for(const v of both)b.rod([a*l,eave,v*r],p,.09,flash,5)
    const count=Math.ceil(w/(low?4:2.15))
    for(let i=1;i<count;i++){
      const f=2*i/count-1
      b.rod([l*f,eave,a*r],[(l-hip)*f,top,0],panes?.09:.052,flash,4)
    }
    // Two sloped boxes meet exactly at the ridge. Taper the collision
    // strips on a hipped roof and run the two short faces across them.
    if(!hip){
      solid(x+s*a*r/2,(eave+top)/2-.16,z+c*a*r/2,w,.32,r,yaw,0,-a*h/r)
    }else{
      const strips=6
      for(let i=0;i<strips;i++){
        const t=(i+.5)/strips
        const u=l-hip+hip*t,v=r*t
        solid(x+s*a*v,top-h*t-.16,z+c*a*v,2*u,.32,r/strips,yaw,0,-a*h/r)
        solid(x+c*a*u,top-h*t-.16,z-s*a*u,2*v,.32,hip/strips,yaw+Math.PI/2,0,-a*h/hip)
      }
    }
  }
  b.box(0,top,.01,w-2*hip,.14,.21,flash)
  b.pop()
}

export function libraryWings(b,block,solid,low){
  const hole=ngon(-634.5,-402,26.4,8,Math.PI/8)
  for(const [id,form,base,top,r] of profiles){
    if(id===12851||id===12852)continue // occupied reading room and lantern
    if(form==='Gable'&&id!==12844){
      // Four nearly rectangular gables. Preserve the slight skew of
      // each roof including the long, shallow ridge over Queen's Hall.
      const [x,z,u,v,x2,z2]=r
      const w=Math.hypot(u-x,v-z),d=Math.hypot(x2-u,z2-v)
      const turn=-Math.atan2(v-z,u-x)
      pitch(b,solid,low,(x+x2)/2,(z+z2)/2,Math.max(w,d),Math.min(w,d),
        base,top,turn+(d>w?Math.PI/2:0),0,id===12841)
      continue
    }
    const roof=id===12840?13.9:id===12844?17.8:top
    const holes=id===12838?[hole]:[]
    const glazed=courts.has(id)
    surveyTier(b,r,roof,0,glazed?blue:slate,(w,yaw,p)=>{
      if(wings.has(id))shell(b,solid,id,roof,w,yaw,p,low)
      else if(glazed)inset(b,w/2,roof-.38,0,w,.76,slate)
      else inset(b,w/2,(roof+base)/2,0,w,roof-base,id===12853?stone:brick)
      if(w>1.4)b.box(w/2,roof-.075,.014,w,.15,.32,glazed?slate:flash)
    },false,holes)
    const boxes=rectangles([r,...holes],0,2.4,38)
    for(let i=0;i<boxes.length;i+=4){
      const [left,rear,right,front]=boxes.slice(i,i+4)
      solid((left+right)/2,roof-.21,(front+rear)/2,right-left,.42,front-rear)
    }
    if(glazed)lightCourt(b,r,roof,low)
    if(id===12840){
      pitch(b,solid,low,-634.6,-358.83,86.8,18,roof,top,0,7.1)
      pitch(b,solid,low,-596.21,-383.47,30.3,9.56,roof,top,Math.PI/2,3.2)
    }
    if(id===12844){
      // The survey groups the hall and side rooms into one gable.
      // The ridge layout is inferred from the ground floor plan.
      for(const side of both)pitch(b,solid,low,-634.5+side*29.65,-470.6,45,15.1,roof,top,Math.PI/2)
      pitch(b,solid,low,-634.5,-470.6,45,43.8,roof,top,Math.PI/2,0,true)
    }
  }
  libraryEntries(b,block,solid,low)
}
