const {PI,sin,cos,abs,min,max,sqrt,acos,atan2,exp,floor,hypot}=Math
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t
const ease=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const upper=.427,lower=.40,sole=.060,hipY=-.013

// Joint channels. Each side holds arm x/y/z, elbow, hip x/z, knee, ankle.
export const blank=()=>({y:0,pitch:0,roll:0,yaw:0,hipYaw:0,hipRoll:0,spineX:0,spineY:0,spineZ:0,neckX:0,neckY:0,neckZ:0,
  arm:[[0,0,0,0],[0,0,0,0]],leg:[[0,0,0,0],[0,0,0,0]]})

// Place a sole in the plane of the leg and bend the knee to reach it.
function plant(out,z,y,tilt,body,splay=0){
  const ty=y+sole-body-.90-hipY
  const d=min(upper+lower-.002,max(.16,hypot(z,ty)))
  const thigh=atan2(z,-ty)+acos(min(1,(upper*upper+d*d-lower*lower)/(2*upper*d)))
  const knee=PI-acos(max(-1,min(1,(upper*upper+lower*lower-d*d)/(2*upper*lower))))
  out[0]=-thigh;out[1]=splay;out[2]=knee;out[3]=tilt+thigh-knee
}

export function choreography(){
  let phase=0,idle=0,prior='ground',trick=0,flip=null,climb=0,spent=0,flown=0
  const speedOf=v=>hypot(v.x,v.z)
  const state={contact:0,flipX:0,flipY:0,rate:18}

  function gait(p,speed,t){
    // Long, low steps when walking. Running adds flight, heel kick and drive.
    const run=ease(2.9,6.6,speed),dash=ease(9,17,speed)
    const length=mix(mix(1.42,2.75,run),4.7,dash)
    const duty=mix(mix(.61,.36,run),.25,dash)
    const reach=min(1.02,length*duty),lift=mix(mix(.085,.30,run),.46,dash)
    p.y=mix(-.018,-.055,run)+mix(.016,.050,run)*cos(2*phase*1-(run>.5?.9:PI))
    ;[0,1].forEach(i=>{
      const u=((phase/(2*PI)+i*.5)%1+1)%1
      if(u<duty){
        const w=u/duty
        plant(p.leg[i],reach*(.46-w),max(0,w-.72)*.10*(1+run),mix(-.26*(1-run),0,sat(w*5))+ease(.62,1,w)*.62,p.y,(i?-1:1)*.02)
      }else{
        const w=(u-duty)/(1-duty),kick=sin(PI*w**.72)
        plant(p.leg[i],reach*(-.54+ease(0,1,w))+run*.20*sin(PI*w)*w,lift*kick+.02,
          mix(.95*(1-w),-.30,ease(.35,.95,w))+run*.35*(1-w),p.y,(i?-1:1)*.02)
      }
      const s=i?-1:1,drive=sin(phase+i*PI+.35)
      const a=p.arm[i]
      a[0]=drive*mix(.42,.86,run)*(1+.22*dash)-run*.05
      a[1]=0
      a[2]=s*mix(.09,.17,run)
      a[3]=-mix(.28,1.42,run)-mix(.10,.32,run)*max(0,-drive)
    })
    const twist=sin(phase+.35)
    p.pitch=mix(.025,.13,run)+.13*dash
    p.hipYaw=-.10*twist*(1+run*.6)
    p.hipRoll=.035*cos(phase)
    p.spineY=.17*twist*(1+run*.55)
    p.spineX=.03+.06*run
    p.neckX=-.75*(p.pitch+p.spineX)
    p.neckY=-.72*(p.spineY+p.hipYaw)
    p.spineZ=-.03*cos(phase)
    state.rate=30
  }

  function rest(p,t){
    // Breathe, trade weight between the feet and look around the skyline.
    const breath=sin(t*1.75),sway=sin(t*.42)+.4*sin(t*.93+1),shift=.022*sway
    p.y=-.014-.004*abs(sway)
    p.hipRoll=.028*sway
    p.spineZ=-.035*sway
    p.spineX=.020*breath-.015
    plant(p.leg[0],.035,0,0,p.y,.075-shift);plant(p.leg[1],-.045,0,0,p.y,-.075-shift)
    const look=(a,b,x)=>x*(ease(a,a+.5,idle%19)-ease(b,b+.7,idle%19))
    p.neckY=look(2.2,4.6,.62)+look(6.3,8.8,-.70)+look(12,14.5,.30)
    p.spineY=p.neckY*.22
    p.neckX=.03+look(6.3,8.8,.14)-.018*breath
    p.neckZ=-.06*p.neckY
    for(const i of [0,1]){
      const s=i?-1:1
      p.arm[i][0]=.05+.022*breath+.03*sway*s
      p.arm[i][1]=0
      p.arm[i][2]=s*(.135+.012*breath)
      p.arm[i][3]=-.30-.03*breath
    }
    // Now and then he pushes his glasses back up with two fingers.
    const fix=ease(9.7,10.25,idle%19)-ease(11.1,11.7,idle%19)
    if(fix>0){
      const a=p.arm[1]
      a[0]=mix(a[0],-1.02+.05*sin(idle*9),fix);a[1]=mix(a[1],.62,fix);a[2]=mix(a[2],.10,fix);a[3]=mix(a[3],-2.42,fix)
      p.neckX+=.16*fix
    }
    state.rate=7
  }

  function flight(p,t,v,action,ground){
    const up=v.y,fast=sat((-up-18)/30),flutter=sin(t*13)*.05*fast
    if(action.dive){
      // Head first, arms swept back, ankles crossed.
      p.pitch=1.55+.75*sat((-up-4)/28)
      p.spineX=-.16
      p.neckX=-.95
      p.roll=.06*sin(t*2.1)
      for(const i of [0,1]){
        const s=i?-1:1
        p.arm[i][0]=.42+flutter;p.arm[i][1]=0;p.arm[i][2]=s*(.30+flutter);p.arm[i][3]=-.12
        p.leg[i][0]=.10+flutter*s;p.leg[i][1]=-s*.03;p.leg[i][2]=.22+(i?.16:0);p.leg[i][3]=.95
      }
      state.rate=8
      return
    }
    // Opening leap: one knee drives while the other leg trails.
    const leap=(action.mode==='jump'?1:sat(up/12))*(1-fast)
    const swap=floor(spent)%2,lead=swap
    p.pitch=mix(.30+.10*sin(t*1.7),.10,leap)+.45*fast
    p.roll=.07*sin(t*1.35)*(1-leap)
    p.spineX=mix(-.18,.06,leap)
    p.spineY=(lead?-1:1)*.22*leap
    p.neckX=-.55*p.pitch-.05+.25*sat(-up/40)
    for(const i of [0,1]){
      const s=i?-1:1,front=i===lead
      const bob=.10*sin(t*4.1+i*2.4)
      p.leg[i][0]=mix(-.42+bob+(i?.34:0),front?-1.55:.62,leap)
      p.leg[i][1]=s*mix(.17,.04,leap)
      p.leg[i][2]=mix(.92+bob+(i?.35:0),front?1.70:.55,leap)
      p.leg[i][3]=mix(.55,.45,leap)
      p.arm[i][0]=mix(-.55+bob,front?.75:-2.25,leap)-.45*fast
      p.arm[i][1]=0
      p.arm[i][2]=s*(mix(1.12+.10*sin(t*3.3+i),.38,leap)+flutter+.25*fast)
      p.arm[i][3]=mix(-.52,front?-1.05:-.35,leap)
    }
    state.rate=11
  }

  function swing(p,t,v,action,rope,forward){
    // Hang under the line. Tuck through the drop, then kick out of the arc.
    const drop=sat(-v.y/16),rise=sat(v.y/14),speed=sat(speedOf(v)/45)
    const hold=action.hand>0?0:1,free=1-hold,fs=free?-1:1,hs=-fs
    p.pitch=max(-.75,min(1.0,atan2(rope.z,max(.2,rope.y))*.72))+.18*drop
    p.roll=-max(-.7,min(.7,atan2(rope.x,max(.25,rope.y))*.70))
    p.spineX=mix(.20,-.24,rise)
    p.spineY=hs*.30
    p.hipYaw=-hs*.18
    p.neckX=-.55*p.pitch-.10
    p.neckY=-hs*.20
    const pump=sin(t*2.2)*.05
    const near=p.leg[free],far=p.leg[hold]
    near[0]=mix(mix(-.55,.20,drop),-1.42,rise)+pump;near[1]=fs*.07;near[2]=mix(mix(.95,1.38,drop),.36,rise);near[3]=.62
    far[0]=mix(mix(-.15,.42,drop),-.86,rise)-pump;far[1]=hs*.05;far[2]=mix(mix(.80,1.05,drop),.92,rise);far[3]=.72
    const a=p.arm[free]
    a[0]=mix(mix(.35,.95,drop),-.75,rise)+pump*2;a[1]=0;a[2]=fs*(.72+.35*speed+.08*sin(t*3.1));a[3]=-.45-.25*drop
    const h=p.arm[hold]
    h[0]=-2.85;h[1]=0;h[2]=hs*.10;h[3]=-.12
    state.rate=9
  }

  function wall(p,t,v,action){
    // Opposite hand and foot travel together. Knees open to stay close in.
    const moving=sat(hypot(v.x,v.y,v.z)/2.4),fast=sat(hypot(v.x,v.y,v.z)/12)
    p.pitch=.06;p.spineX=-.10;p.neckX=-.34;p.y=-.02
    for(const i of [0,1]){
      const s=i?-1:1,c=sin(climb+i*PI)*mix(.12,1,moving)
      p.arm[i][0]=-2.35-.46*c;p.arm[i][1]=0;p.arm[i][2]=s*(.40-.12*c);p.arm[i][3]=-.70+.52*c
      p.leg[i][0]=-1.02+.52*c;p.leg[i][1]=s*mix(.42,.16,fast);p.leg[i][2]=1.38-.62*c;p.leg[i][3]=.42
    }
    p.spineZ=.09*sin(climb)*moving
    p.hipRoll=-.11*sin(climb)*moving
    p.roll=.03*sin(climb)*moving
    state.rate=16
  }

  function vault(p,action){
    const k=ease(0,.35,action.age)
    p.pitch=.62-.35*k;p.roll=.22*sin(PI*sat(action.age*2.2));p.spineX=.18;p.neckX=-.5
    for(const i of [0,1]){
      const s=i?-1:1
      p.arm[i][0]=i?-.85:.25;p.arm[i][1]=0;p.arm[i][2]=s*.32;p.arm[i][3]=i?-.22:-.9
      p.leg[i][0]=-1.62+(i?.30:0);p.leg[i][1]=s*.10;p.leg[i][2]=1.72-(i?.3:0);p.leg[i][3]=.5
    }
    state.rate=20
  }

  function land(p,t,speed,action){
    // Absorb the drop through ankles, knees and hips. A big one ends low,
    // with one hand near the ground, before he drives upright again.
    if(speed>1.4)gait(p,speed,t);else rest(p,t)
    const hit=sat((abs(action.impact)||6)/34),k=ease(0,.07,action.age)*(1-ease(.14,.42+.45*hit,action.age))*(.32+.68*hit)
    if(k<=0)return
    p.y-=.40*k
    p.pitch+=.42*k;p.spineX+=.34*k;p.neckX-=.62*k
    if(speed<=1.4){plant(p.leg[0],.24*k+.03,0,0,p.y,.13);plant(p.leg[1],-.22*k-.04,.05*k,.55*k,p.y,-.13)}
    const down=p.arm[1],back=p.arm[0]
    down[0]=mix(down[0],-.75,k);down[2]=mix(down[2],-.22,k);down[3]=mix(down[3],-.18,k)
    back[0]=mix(back[0],.95,k);back[2]=mix(back[2],.75,k);back[3]=mix(back[3],-.35,k)
    state.rate=26
  }

  // rope is the direction to the anchor in the runner's own frame.
  function pose(p,t,dt,speed,reset,action,rope){
    const v=action.velocity,mode=action.mode
    for(const key in p)if(typeof p[key]==='number')p[key]=0
    if(reset){phase=idle=climb=0;flip=null;prior=mode;state.flipX=state.flipY=0;state.contact=0}
    const on=mode==='ground'||mode==='land',standing=on&&speed<.35
    if(on&&!standing){
      const run=ease(2.9,6.6,speed),dash=ease(9,17,speed)
      const before=floor(phase/PI)
      phase+=dt*2*PI*speed/mix(mix(1.42,2.75,run),4.7,dash)
      state.contact=before!==floor(phase/PI)?(floor(phase/PI)%2?1:-1):0
    }else state.contact=0
    idle=standing?idle+dt:0
    climb+=dt*min(15,3.1*hypot(v.x,v.y,v.z))
    if(prior!==mode){
      if(mode==='jump'||mode==='air')spent++
      // Let go on a strong upswing and he turns it into a trick.
      if(prior==='swing'&&mode==='air'&&v.y>7&&!action.dive){
        flip={t:0,kind:trick++%3,span:mix(.92,.74,sat(v.y/40))}
      }
      flown=0
      prior=mode
    }
    flown+=dt
    if(mode==='ground')standing?rest(p,t):gait(p,speed,t)
    else if(mode==='land')land(p,t,speed,action)
    else if(mode==='swing')swing(p,t,v,action,rope,speed)
    else if(mode==='wall')wall(p,t,v,action)
    else if(mode==='vault')vault(p,action)
    else flight(p,t,v,action)
    state.flipX=state.flipY=0
    if(flip){
      const hurry=mode==='air'||mode==='jump'?1:3.4
      flip.t+=dt*hurry/flip.span
      if(flip.t>=1)flip=null
      else{
        const a=2*PI*ease(0,1,flip.t),tuck=sin(PI*flip.t)
        if(flip.kind===0)state.flipX=a
        else if(flip.kind===1)state.flipX=-a
        else{state.flipY=a;state.flipX=.55*sin(PI*flip.t)}
        if(hurry===1)for(const i of [0,1]){
          const s=i?-1:1,k=tuck*(flip.kind===2?.55:1)
          p.leg[i][0]=mix(p.leg[i][0],flip.kind===2?.10:-1.95,k)
          p.leg[i][2]=mix(p.leg[i][2],flip.kind===2?.25:2.05,k)
          p.arm[i][0]=mix(p.arm[i][0],flip.kind===2?-1.2:-1.0,k)
          p.arm[i][2]=mix(p.arm[i][2],flip.kind===2?-s*.45:s*.12,k)
          p.arm[i][3]=mix(p.arm[i][3],flip.kind===2?-1.7:-1.35,k)
        }
        state.rate=max(state.rate,16)
      }
    }
    return state
  }
  return pose
}

// Critically damped follow-through, slower at the ends of each chain.
export function follow(now,goal,rate,dt,snap){
  const k=r=>snap?1:1-exp(-r*dt)
  for(const key of Object.keys(goal)){
    if(key==='arm'||key==='leg'){
      for(const i of [0,1])for(let j=0;j<4;j++){
        const r=rate*(key==='arm'?[.85,.85,.85,.70][j]:[1,1,1.05,1.1][j])
        now[key][i][j]+=(goal[key][i][j]-now[key][i][j])*k(r)
      }
    }else now[key]+=(goal[key]-now[key])*k(rate*(key==='y'?1.3:key.startsWith('neck')?.55:.75))
  }
  return now
}
