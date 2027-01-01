// Bourke Street, either side of Royal Arcade. The surveyed strips retain
// the two light courts, stepped side wall and lift overruns.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,slash,lettering} from '../world/bridge/landing/relief.js'

const pale={kind:'stone',color:0xe3e1d9},sage={kind:'stone',color:0x97906d}
const ivory={kind:'stone',color:0xf4e1c0},bronze={kind:'iron',color:0x796652}
const slate={kind:'iron',color:0x363340},light={kind:'light',color:0xffdd9d}
const red={kind:'cloth',color:0xa83533},navy={kind:'cloth',color:0x1c324c}
const glass=[0x293341,0x425160,0x606671,0x514649].map(color=>({kind:'glass',color}))
export function mallShell(x,z,h){
  if(x> -218&&x< -140&&z> -282&&z< -192){
    if(z> -214&&[7.9,31,37.8,42.4].includes(h))return bronze
    if(z< -252&&[23.5,26,28.5].includes(h))return pale
    if(z> -253&&[9.5,10.5,15].includes(h)&&x< -165)return ivory
  }
  if(x> -217&&x< -169&&z< -141&&z> -150&&h>=23)return pale
  if(x> -217&&x< -177&&z> -121&&z< -79&&h>=13)return h>=22?sage:ivory
}

function windowBay(b,x,y,w,h,tone,low){
  inset(b,x,y,.04,w+.18,h+.22,bronze)
  inset(b,x,y,.06,w,h,glass[Math.abs(Math.floor(x*3+y))%4])
  inset(b,x,y+h*.19,.075,w,.082,tone)
  inset(b,x,y,.08,.075,h,tone)
  if(!low)b.box(x,y-h/2-.05,.09,w+.35,.16,.32,tone)
}

function retail(b,w,seed,low){
  const n=Math.round(w/3.8),unit=w/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*unit-w/2
    inset(b,x,2.12,.05,unit-.12,4.24,glass[(j+seed)%4])
    b.box(x-unit/2,2.15,.13,.15,4.3,.26,slate)
    inset(b,x,3.32,.15,unit,.14,bronze)
    inset(b,x,.2,.16,unit,.4,slate)
    if(!low)for(const s of [-1,1]){
      inset(b,x+s*.86,1.83,.1,.06,3.1,pale)
      inset(b,x+s*.15,1.25,.13,.045,.67,light)
    }
    const color=[navy,slate,red,bronze][(seed+Math.floor(j/2))%4]
    b.box(x,4.19,1.24,unit,.24,2.52,slate)
    inset(b,x,4.03,2.52,unit-.025,.47,color)
    inset(b,x,3.84,2.54,unit-.15,.05,light)
    if(!low)b.rod([x,4.3,2.3],[x,5.99,0],.03,slate,4)
  }
}

function narrow(b,low){
  retail(b,8,0,low)
  for(const x of [-3.59,-1.21,1.21,3.59]){
    b.box(x,8.36,.24,.51,8.1,.54,pale)
    b.box(x,12.28,.33,.77,.54,.72,pale)
    b.box(x,30.85,.25,.37,6.26,.5,pale)
    b.box(x,33.74,.3,.68,.42,.67,pale)
  }
  for(const x of [-2.4,0,2.4]){
    windowBay(b,x,8.36,2,6.86,ivory,low)
    for(let j=0;j<5;j++)windowBay(b,x,14.48+2.98*j,1.29,1.97,pale,low)
    windowBay(b,x,30.85,1.98,4.89,pale,low)
  }
  for(const y of [12.59,27.99,34.12]){
    b.box(0,y,.39,8.17,.35,.88,pale)
    b.box(0,y-.31,.29,8.06,.27,.62,bronze)
  }
  for(let j=-4;j<=4;j++)b.box(j*.87,27.54,.32,.22,.43,.58,pale)
  b.box(-3.6,19.8,1.18,.26,7.47,1.7,red)
  for(const s of [-1,1]){
    b.push(-3.6+s*.14,19.8,1.18,s*Math.PI/2)
    for(const [i,ch] of [...'CAUSEWAY'].entries())lettering(b,ch,0,3.04-i*.88,.015,.63,light)
    b.pop()
  }
}

function corner(b,w,low){
  retail(b,w,1,low)
  const count=Math.round(w/3.36),unit=w/count
  for(let i=0;i<count;i++){
    const x=(i+.5)*unit-w/2
    windowBay(b,x,8.53,unit*.69,6.78,ivory,low)
    for(let j=0;j<7;j++)windowBay(b,x,15.95+j*3.56,unit*.45,2.29,ivory,low)
    if(i===1||i===count-2){
      b.box(x,10.71,.64,unit*1.31,.38,1.45,sage)
      for(let j=-3;j<=3;j++)b.box(x+j*.51,11.21,1.25,.23,.69,.24,sage)
      b.box(x,11.66,1.22,unit*1.29,.17,.26,sage)
    }
    if(!low)for(const s of [-1,1])b.box(x+s*unit*.4,8.9,.21,.19,7.92,.37,sage)
  }
  for(const y of [4.6,13.18,14.21,37.34,39.76])b.box(0,y,.18,w,.28,.46,sage)
}

// The stepped centre of 808014 stands above the narrower side bays.
function arcadeEast(b,low){
  const clay={kind:'stone',color:0xad664c},sand={kind:'stone',color:0xd19073}
  retail(b,20.8,3,low)
  for(let j=0;j<7;j++){
    const u=(j-3)*2.96,top=j<4?42.4:31
    for(let k=0;k<(j<4?10:7);k++){
      const y=6.61+k*3.5
      windowBay(b,u,y,1.87,2.55,slate,low)
      if(k===0){
        for(let i=0;i<8;i++){
          const a=i*Math.PI/8,c=(i+1)*Math.PI/8
          slash(b,u+1.08*Math.cos(a),7.6+1.08*Math.sin(a),
            u+1.08*Math.cos(c),7.6+1.08*Math.sin(c),.17,.22,sand)
        }
      }
    }
    for(const s of [-1,1]){
      b.box(u+s*1.36,top/2+2,.15,.26,top-4,.4,clay)
      b.box(u+s*1.36,top-.81,.22,.28,1.44,.47,sand)
    }
    inset(b,u,top-1.17,.13,2.65,1.99,clay)
    for(let k=-2;k<=2;k++)inset(b,u+k*.46,top-1.18,.16,.14,1.39,sand)
  }
  b.box(-4.32,42.19,.25,12,.38,.64,sand)
  b.box(6.07,30.8,.25,8.68,.38,.64,sand)
}

function centrepoint(b,low){
  retail(b,39.4,0,low)
  for(const [u,w,h] of [[-13.85,11.7,10.5],[5.85,27.7,15]]){
    inset(b,u,5.79,.11,w,2.75,slate)
    const n=Math.ceil(w/2)
    for(let j=0;j<n;j++){
      const x=u-w/2+(j+.5)*w/n
      inset(b,x,8.62,.13,w/n-.08,2.65,glass[1])
      inset(b,x,8.61,.16,.063,2.66,bronze)
      if(h===15)inset(b,x,12.28,.09,w/n-.021,4.41,pale)
    }
    b.box(u,h-.21,.16,w,.42,.38,ivory)
  }
  lettering(b,'CENTREPOINT',5.85,5.74,.21,1.17,light)
}

// Swanston corner. Deep projecting window frames wrap around the turn.
function eastCorner(b,w,n,low,face){
  retail(b,w,1,low)
  const unit=w/n
  for(let j=0;j<n;j++){
    const x=-w/2+(j+.5)*unit
    for(let k=0;k<5;k++){
      const y=6.53+3.66*k
      inset(b,x,y,.03,unit,3.66,glass[(k+j)%3])
      if(!low)inset(b,x,y,.08,.091,3.66,slate)
    }
    b.box(x-unit/2,13.94,.27,.21,18.99,.64,pale)
  }
  for(let k=0;k<=5;k++)b.box(0,4.69+3.66*k,.26,w,.24,.62,pale)
  if(face){
    // Generic colour panels in place of changing campaign artwork.
    const u=5.4
    b.box(u,13.74,.69,8.62,17.62,.28,slate)
    inset(b,u,13.74,.85,8.35,17.34,red)
    for(let i=0;i<6;i++)slash(b,u-4,6.2+1.64*i,u+4,12.8+1.64*i,.88,.69,i%2?navy:ivory)
  }
}

export function southMall(ctx){
  let b=new Batch()
  function front(x,z,w,yaw,draw){
    b.push(x,STREET,z,yaw)
    draw()
    b.pop()
    ctx.solid(x+1.24*Math.sin(yaw),STREET+4.19,z+1.24*Math.cos(yaw),w,.24,2.52,{yaw})
  }
  const turn=-Math.PI/2
  front(-217,-145,8,turn,()=>narrow(b,ctx.low))
  front(-216.78,-91,22,turn,()=>corner(b,22,ctx.low))
  front(-197,-79.77,39.4,0,()=>corner(b,39.4,ctx.low))
  front(-216.84,-111.5,18.8,turn,()=>{
    retail(b,18.8,2,ctx.low)
    for(const x of [-4.58,4.65]){
      const top=x>0?17.5:13
      for(const y of [6.4,10.2,14.2])if(y<top-1)
        for(const dx of [-2.25,0,2.25])windowBay(b,x+dx,y,1.84,2.86,ivory,ctx.low)
      for(const s of [-1,1])b.box(x+s*4.38,top/2+2,.16,.34,top-4,.39,ivory)
      b.box(x,top-.32,.22,9.31,.39,.51,ivory)
    }
    for(const s of [-1,1])slash(b,4.65,17.42,4.65+s*3.78,15.86,.39,.29,ivory)
  })
  b.build(ctx,{name:'Royal Arcade neighbours'})
  b=new Batch()
  front(-217.17,-202.9,20.8,turn,()=>arcadeEast(b,ctx.low))
  front(-217.22,-233.05,39.4,turn,()=>centrepoint(b,ctx.low))
  front(-217.21,-267.14,28.66,turn,()=>eastCorner(b,28.66,10,ctx.low,false))
  front(-207.14,-281.94,19.8,Math.PI,()=>eastCorner(b,19.8,7,ctx.low,true))
  b.build(ctx,{name:'East mall frontages'})
}
