// Gothic Bank, former Stock Exchange and Queen & Collins tower, 807865.
// The survey's narrow notch on Queen Street is the open-air courtyard.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,slash,ring} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import tiers from './queenCollins.json' with {type:'json'}

const levels=new Set(tiers.map(([h])=>h))
export const queenStrip=(x,z,h)=>x>-110&&x< -14&&z>110&&z<152&&levels.has(h)
export const queenDatum=elevation(-14.3,132)
const sandstone={kind:'stone',color:0xc2905c},gold={kind:'stone',color:0xe3b675}
const lintel={kind:'stone',color:0xc7a586},ivory={kind:'stone',color:0xedddba}
const brick={kind:'stone',color:0x78513b},slate={kind:'stone',color:0x4a3b39}
const iron={kind:'iron',color:0x392c32},copper={kind:'zinc',color:0x9b6040}
const zinc={kind:'iron',color:0x585264},amber={kind:'light',color:0xffca79}
const rose={kind:'light',color:0xff9e95},pane={kind:'glass',color:0x201f2d}
const glass=[0x172339,0x27374a,0x443c4a].map(color=>({kind:'glass',color}))

// Two rising arcs around a slender pointed window, local +Z out.
function lancet(b,x,y,w,h,frame,ink,depth=.13){
  const r=w/2,base=y+h-1.46*r
  inset(b,x,(base+y)/2,depth,w,base-y,ink)
  for(const s of [-1,1]){
    inset(b,x+s*r,(base+y)/2,depth+.03,.14,base-y,frame)
    for(let i=0;i<4;i++){
      const pt=t=>[x+s*r*(1-t*t),base+1.46*r*t,depth]
      const a=pt(i/4),c=pt((i+1)/4),d=[x,base,depth]
      if(s>0)b.tri(d,a,c,ink)
      else b.tri(d,c,a,ink)
      slash(b,a[0],a[1],c[0],c[1],depth+.035,.17,frame)
    }
  }
  inset(b,x,y,depth+.04,w+.32,.17,frame)
}

function bank(b,w,n,exchange,low){
  const dx=w/n,trim=exchange?ivory:gold
  const top=exchange?33:21.2
  for(const y of exchange?[1,8,14,20,26,31.9]:[1,8,14,19.9]){
    b.box(w/2,y,.18,w,.34,.39,trim)
    if(!low)b.box(w/2,y-.32,.13,w,.19,.29,brick)
  }
  for(let i=0;i<n;i++){
    const x=dx*(i+.5)
    lancet(b,x,1.32,dx*.6,5.91,trim,pane)
    if(!low){
      inset(b,x,3.4,.24,.095,4.18,trim)
      inset(b,x,4.83,.25,dx*.61,.12,trim)
    }
    for(let j=0;j<(exchange?4:2);j++){
      const y=8.54+6*j
      for(const s of [-1,1])lancet(b,x+s*dx*.176,y,dx*.23,4.35,trim,glass[(i+j)%3])
      if(!low){
        b.box(x,y+1.96,.19,.15,4.19,.22,trim)
        b.box(x,y+4.68,.22,.58,.24,.41,trim)
      }
    }
    b.box(x-dx/2,top*.5,.16,.32,top,.39,trim)
    if(exchange){
      const u=x-dx/2
      b.box(u,30.9,.32,.55,4,.58,lintel)
      b.rod([u,32.8,.32],[u,34.9,.32],.41,slate,5,.025)
      if(!low)for(let k=-2;k<=2;k++)b.box(x+k*.54,31.43,.36,.3,.59,.22,brick)
    }
  }
}

function tower(b,w,h,base,low){
  const height=h-base,y=(h+base)*.5
  inset(b,w/2,y,0,w,height,w<1.2?lintel:iron)
  if(w<1.2)return
  const count=Math.max(1,Math.round(w/1.67)),step=w/count
  for(let j=0;j<count;j++){
    const x=step*j
    inset(b,x+step/2,y,.029,step-.11,height,glass[j%3])
    if(j%3===0)b.box(x,y,.19,.49,height,.48,lintel)
    else if(!low)inset(b,x,y,.075,.09,height,zinc)
  }
  const rows=Math.round(height/3.9)
  for(let j=0;j<rows;j++)inset(b,w/2,base+(j+.14)*height/rows,.055,w,.48,iron)
  if(w<4)return
  b.box(w/2,h-.52,.27,w,1.04,.58,lintel)
  if(h!==87.5&&h!==148)return
  const n=Math.max(1,Math.round(w/5))
  for(let j=0;j<n;j++){
    const x=(j+.5)*w/n
    for(const s of [-1,1])slash(b,x,h-1,x+s*w/(2*n),h-5.4,.52,.58,lintel)
  }
}

function courtyard(b,low){
  b.push(-46.1,0,127.36)
  inset(b,0,4.15,.05,8.96,8.14,ivory)
  lancet(b,0,1.67,4,6.3,ivory,iron,.16)
  for(let j=-1;j<=1;j++){
    const x=j*1.18
    lancet(b,x,1.94,1.04,3.91,ivory,pane,.24)
    for(let i=0;i<5;i++){
      const y=2.32+i*.58
      if(!low)ring(b,x,y,.32,.22,.16,(j+i)%2?amber:rose,8)
      inset(b,x,y+.28,.3,1,.035,gold)
    }
  }
  for(const [x,y,r] of [[0,6.69,.56],[-.91,6.17,.35],[.91,6.17,.35]])
    ring(b,x,y,.25,r,r-.12,ivory,12)
  b.pop()
  for(const z of [131,139,145,150]){
    const x=-50.55
    b.rod([x,6.65,z],[x+.67,6.65,z],.047,iron,6)
    b.rod([x+.67,6.65,z],[x+.67,6.18,z],.047,iron,6)
    b.rod([x+.67,5.56,z],[x+.67,6.18,z],.19,rose,8,.26)
    b.rod([x+.67,6.18,z],[x+.67,6.39,z],.31,iron,8,.06)
    b.rod([x+.67,5.48,z],[x+.67,5.56,z],.25,iron,8)
  }
}

function turret(ctx,b){
  const x=-15.23,z=150.9
  for(const [h,k,r,u,style] of [[6.5,8.1,.7,1.59,gold],[8.1,20.5,1.53,1.53,sandstone],
    [20.5,21.2,1.73,1.73,gold],[21.2,25.4,1.49,1.49,sandstone],
    [25.4,25.9,1.7,1.7,gold],[25.9,32.5,1.69,.06,copper],[32.5,33.9,.086,.039,iron]]){
    b.rod([x,h,z],[x,k,z],r,style,8,u)
    ctx.solid(x,STREET+queenDatum+(h+k)/2,z,2*r,k-h,2*r,{r,tag:'mast'})
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4
    b.push(x+1.423*Math.sin(a),0,z+1.423*Math.cos(a),a)
    for(const y of [9,15,21.54])lancet(b,0,y,.55,3.54,gold,pane,.06)
    b.pop()
  }
}

export function queenCollins(ctx){
  const b=new Batch()
  b.push(0,STREET+queenDatum,0)
  for(const [h,base,outline] of tiers){
    const bottom=base||-1
    surveyTier(b,outline,h,.21,slate,(w,a,p)=>{
      if(h>33||p.x< -67){
        tower(b,w,h,bottom,ctx.low)
        return
      }
      const modern=h===11.4
      const y=(bottom+h)/2
      inset(b,w/2,y,0,w,h-bottom,modern?iron:h===21.2?sandstone:brick)
      if(w<4)return
      // The two Collins fronts and the Queen Street return span
      // several survey tiers. Apply each set of windows only once below.
      if(p.y>151.4&&a>-.05&&a<.05||p.x> -15&&w>12)return
      const n=Math.floor(w/3.2)
      for(let i=0;i<n;i++){
        const x=(i+.5)*w/n
        for(let j=bottom+1.3;j<h-2.6;j+=4.32){
          inset(b,x,j+1.34,.056,2.06,2.68,modern?pane:glass[i%3])
          inset(b,x,j+1.34,.07,.1,2.68,lintel)
          inset(b,x,j,.093,2.39,.19,lintel)
        }
      }
    })
  }
  for(const [x,z,yaw,w,n,exchange] of [
    [-14.33,127.25,Math.PI/2+.001,16.46,5,true],
    [-14.3,151.78,Math.PI/2+.001,24.51,6,false],
    [-47.82,151.81,.001,33.5,8,false],
    [-66.3,151.83,.001,15.7,4,true]
  ]){
    b.push(x,0,z,yaw)
    bank(b,w,n,exchange,ctx.low)
    b.pop()
  }
  courtyard(b,ctx.low)
  turret(ctx,b)
  b.pop()
  b.build(ctx,{name:'Queen and Collins'})
}
