// Forum Melbourne, former State Theatre. Four City profiles (806370)
// separate the auditorium, rear fly towers and Russell Street clock.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering,ring,slash} from '../world/bridge/landing/relief.js'
import {towerClock} from './towerClock.js'
import {elevation} from './grade.js'

const facade={kind:'stone',color:0xb39075},carving={kind:'stone',color:0xe3c39b}
const trim={kind:'stone',color:0x8a6653},roof={kind:'zinc',color:0x594b4b}
const green={kind:'zinc',color:0x347473},brass={kind:'iron',color:0xc89b51}
const lamp={kind:'light',color:0xffe1a3},red={kind:'light',color:0xff5034}
const recess={kind:'glass',color:0x201d29},metal={kind:'iron',color:0x35323a}
const tau=2*Math.PI
export const forumDatum=elevation(216,-510)
export const forumStrip=(x,z,h)=>x>160&&x<217&&z> -514&&z< -477&&[23,24.5,26,34.5].includes(h)
export const forumDial=[211.6,37.1,-509.77,1.28,[2.95,2.95,2.95,2.95]]

// Horseshoe lights narrow at the spring line and flare into a pointed arch.
function window(b,x,y,w,h,low){
  const r=w/2,k=y+h-r*1.6
  inset(b,x,(y+k)/2,.061,w*.8,k-y,recess)
  const profile=[[.8,0],[1,.48],[.91,.9],[.53,1.28],[0,1.6]]
  for(const s of [-1,1]){
    inset(b,x+s*.8*r,(y+k)/2,.084,.128,k-y,carving)
    for(let i=1;i<profile.length;i++){
      const point=([u,v])=>[x+s*r*u,k+r*v,.061]
      const a=point(profile[i-1]),c=point(profile[i]),d=[x,k,.061]
      if(s>0)b.tri(d,a,c,recess)
      else b.tri(d,c,a,recess)
      if(!low)slash(b,a[0],a[1],c[0],c[1],.095,.14,carving)
    }
  }
  inset(b,x,y,.15,w+.22,.18,trim)
}

function cupola(b,x,y,z,r,low){
  const course=[[0,.86],[.21,.97],[.49,1],[.77,.91],[.99,.66],[1.14,.34],[1.23,.07]]
  const p=(i,a)=>[x+Math.cos(a)*r*course[i][1],y+r*course[i][0],z+Math.sin(a)*r*course[i][1]]
  const count=low?10:r>2?20:12
  for(let i=1;i<course.length;i++){
    const a=i-1
    for(let j=0;j<count;j++){
      const u=tau*j/count,v=tau*(j+1)/count,offset=i%2?tau/(count*2):0
      const start=offset?0:tau/(count*2)
      const q=p(a,u+start),t=p(i,u+offset)
      b.quad(q,t,p(i,v+offset),p(a,v+start),green)
      if(!low&&r>2){
        b.rod(q,t,.044,brass,5)
        b.rod(q,p(i,u+offset+(offset?-1:1)*tau/count),.044,brass,5)
      }
    }
  }
  b.rod([x,y+1.18*r,z],[x,y+2*r,z],.088*r,green,8,.018*r)
  b.sphere(x,y+1.48*r,z,r*.13,r*.18,r*.13,brass,8,5)
}

function minaret(b,x,z,y,r,low){
  const top=y+6*r
  b.rod([x,y,z],[x,top,z],r*.93,facade,8,.66*r)
  for(const h of [top-3*r,top-.55*r]){
    b.rod([x,h-.27*r,z],[x,h,z],.88*r,carving,8,1.07*r)
    b.rod([x,h,z],[x,h+.17*r,z],1.07*r,trim,8)
  }
  for(let j=0;j<8;j++){
    b.push(x,top,z,j*tau/8)
    inset(b,0,-1.78*r,.749*r,.42*r,1.59*r,recess)
    b.pop()
  }
  cupola(b,x,top,z,r,low)
}

function elevationBays(b,w,low){
  const bays=Math.round(w/8.7),dx=w/bays
  for(const y of [4.38,8.03,20.2,21.46,22.7])b.box(w/2,y,.14,w,.29,.42,carving)
  for(let i=0;i<bays;i++){
    const x=dx*(i+.5)
    for(let j=-1;j<=1;j++)window(b,x+j*1.86,8.22,1.34,3.35,low)
    b.box(x,8,.4,5.92,.44,.94,trim)
    for(const s of [-1,1]){
      b.box(x+s*dx*.43,13,.22,.48,17.7,.56,carving)
      b.box(x+s*dx*.43,20,.28,.84,1.13,.78,trim)
    }
    if(!low)for(let j=0;j<4;j++){
      for(let k=0;k<4;k++){
        const a=x+(j-1.5)*1.48,h=12.78+k*1.66
        for(const s of [-1,1]){
          slash(b,a,h-.81,a+s*.74,h,.066,.076,trim)
          slash(b,a,h+.81,a+s*.74,h,.066,.076,trim)
        }
      }
    }
  }
  for(let i=0;i<w-.3;i+=1.18){
    b.box(i+.24,21.1,.26,.46,.9,.56,trim)
    b.rod([i+.24,22.69,.12],[i+.24,23.57,.12],.29,carving,5,.05)
  }
}

function clockTower(ctx,b,y,start){
  const [x,,z]=forumDial
  b.box(x,17.25,z,9,34.5,8.5,facade)
  for(let j=0;j<4;j++){
    b.push(x,0,z,j*tau/4)
    const d=j===1?4.61:j===3?4.5:4.25,w=j%2?8.5:9
    b.push(0,0,d)
    for(let i=-1;i<=1;i++){
      window(b,i*1.86,5.1,1.44,i?19:22,ctx.low)
      b.box(i*1.86,17,.18,1.48,.35,.64,trim)
    }
    for(const s of [-1,1]){
      b.box(s*3.63,16,.1,.42,24,.47,carving)
      minaret(b,s*3.58,-.64,33.5,.59,ctx.low)
    }
    for(let i=-4;i<=4;i++)b.box(i*.96,30,.46,.4,2.24,1.04,trim)
    b.box(0,32.58,.43,w,3.6,.92,carving)
    if(!ctx.low)for(let k=-2;k<=2;k++)ring(b,k*1.62,32.89,.92,.66,.48,trim,12)
    for(const h of [30.92,31.6,34.26])b.box(0,h,.63,w,.28,1.18,trim)
    b.pop()
    for(const s of [-1,1])b.box(s*2.44,36.66,2.93,.32,4.6,.38,carving)
    b.pop()
  }
  b.box(x,36.75,z,5.8,4.5,5.8,facade)
  towerClock(ctx,b,'Forum Melbourne',y,start,...forumDial)
  cupola(b,x,39,z,3.22,ctx.low)
  for(const [lo,hi,w] of [[34.5,39,5.8],[39,41.6,5.45],[41.6,42.8,3],[42.8,45.44,.39]]){
    ctx.solid(x,y+(lo+hi)/2,z,w,hi-lo,w)
  }
}

export function forum(ctx,start){
  const b=new Batch(),y=STREET+forumDatum
  b.push(0,y,0)
  b.box(188.4,10,-495.72,55.6,26,36.49,facade)
  b.box(188.4,22.93,-495.72,55.2,.14,36,roof)
  for(const [z,w,h] of [[-510.82,6.25,26],[-481.33,7.25,24.5]]){
    b.box(164.91,23+(h-23)/2,z,8.5,h-23,w,trim)
    b.box(164.91,h-.1,z,8.7,.2,w+.2,roof)
  }
  if(!ctx.low)for(let i=0;i<22;i++)b.box(170+i*1.66,23,-495.72,.09,.07,35,metal)
  b.push(216.2,0,-477.48,Math.PI/2)
  elevationBays(b,28.05,ctx.low)
  for(let i=0;i<14;i++){
    inset(b,1+i*2,2,.08,1.92,4,recess)
    inset(b,1+i*2,3.62,.12,1.84,.14,lamp)
  }
  b.box(14,4.28,1.5,28,.44,3,metal)
  b.box(14,5,2.86,28,1.56,.24,brass)
  b.box(14,5,3,27.88,1.38,.12,recess)
  lettering(b,'FORUM',14,5,3.1,1.24,lamp)
  for(const h of [4.37,5.67])b.box(14,h,3.08,27.96,.08,.12,red)
  b.pop()
  ctx.solid(217.7,y+4.28,-491.48,3,.44,28)
  ctx.solid(219.06,y+5.14,-491.48,.28,1.28,28)
  b.push(207.08,0,-513.96,Math.PI)
  elevationBays(b,37.9,ctx.low)
  b.pop()
  for(const [x,z,r] of [[215,-478.6,1.14],[215,-496,.84],[193,-513,.88],[170.2,-513,.87]]){
    minaret(b,x,z,21,r,ctx.low)
    ctx.solid(x,y+21+3*r,z,1.41*r,6*r,1.41*r)
    ctx.solid(x,y+21+6.55*r,z,1.49*r,1.1*r,1.49*r)
    ctx.solid(x,y+21+7.55*r,z,.13*r,.9*r,.13*r)
  }
  clockTower(ctx,b,y,start)
  b.pop()
  b.build(ctx,{name:'Forum Melbourne'})
}
