// Section 8, 27–29 Tattersalls Lane. Survey 802240 covers the whole
// courtyard. Keep its L-shaped boundary but open up the centre.
import {Batch} from '../world/batch.js'
import {mural} from './shops.js'
import {STREET} from '../island/landmarks/kit.js'
import {iron,pitch,milk,brass,lettering,ring} from '../world/bridge/landing/relief.js'
import {elevation,drape} from './grade.js'

export function yardStrip(x,z,h){
  return h===3&&((x===-424.14&&z===-341.96)||(x===-422.78&&z===-349.34))
}

const rust={kind:'paint',color:0xc5432b},sea={kind:'paint',color:0x256963}
const pine={kind:'wood',color:0xc48c54},charcoal={kind:'wood',color:0x693e37}
const ends=[-1,1]
function container(ctx,b,x,z,yaw,color){
  const base=STREET+elevation(x,z)
  b.push(x,base,z,yaw)
  ctx.solid(x,base+1.25,z,6.06,3.5,2.44,{yaw})
  b.box(0,1.25,0,6.06,3.5,2.44,color)
  for(const s of ends){
    b.box(0,2.93,s*1.22,6.1,.14,.12,iron)
    b.box(s*2.96,1.4,0,.14,3.14,2.5,iron)
    for(let i=-14;i<=14;i+=ctx.low?2:1)
      b.box(i*.2,1.4,s*1.22,.063,2.93,.07,color)
  }
  // Recessed serving hatch and folded steel awning.
  b.box(0,1.72,1.28,4.88,1.48,.09,pitch)
  b.box(0,1,1.48,5,.13,.57,pine)
  b.box(0,2.54,1.69,5.2,.09,.9,color)
  b.box(0,2.47,1.82,4.6,.06,.1,milk)
  for(const s of ends){
    b.rod([s*2.46,1.97,1.29],[s*2.46,2.5,2.09],.039,iron,5)
    b.box(s*1.6,1.75,1.38,1.57,.065,.2,pine)
    if(!ctx.low)for(let i=0;i<8;i++){
      const u=s*(.96+i*.18)
      b.box(u,1.94,1.4,.11,.31,.1,[sea,brass,rust][i%3])
      b.box(u,2.13,1.4,.049,.1,.06,brass)
    }
  }
  b.pop()
}

function fence(ctx,b,x,z,w,yaw){
  b.push(x,STREET,z,yaw)
  const n=Math.ceil(w/2)
  for(let i=0;i<=n;i++)b.box(w*(i/n-.5),1.06,0,.086,2.12,.086,iron)
  for(const y of [.14,2.04])b.box(0,y,0,w,.064,.064,iron)
  for(const s of ends)for(let i=0;i<w+1.9;i+=ctx.low?.44:.24){
    const a=Math.max(0,i-1.9),c=Math.min(w,i)
    b.rod([s*(a-w/2),.14+i-a,0],[s*(c-w/2),.14+i-c,0],.009,iron,3)
  }
  b.pop()
  ctx.solid(x,STREET+elevation(x,z)+1,z,w,2.15,.11,{yaw,tag:'prop',grip:false})
}

export function section8(ctx){
  const b=new Batch(),yard=new Batch()
  container(ctx,b,-424,-337.75,Math.PI,rust)
  container(ctx,b,-419.72,-344.13,-Math.PI/2,sea)
  fence(ctx,yard,-425.81,-351.09,2.55,0)
  fence(ctx,yard,-419.94,-351.09,2.83,0)
  fence(ctx,yard,-427.12,-349.31,3.6,Math.PI/2)
  fence(ctx,yard,-428.45,-347.49,2.68,0)
  fence(ctx,yard,-429.78,-342,11,Math.PI/2)
  fence(ctx,yard,-424.14,-336.5,11.38,0)
  yard.push(-422.94,STREET,-351.09,Math.PI)
  yard.box(0,2.79,0,4.04,.92,.14,pitch)
  for(const s of ends)yard.box(s*1.64,1.52,0,.11,3.04,.12,iron)
  lettering(yard,'SECTION',-.38,2.79,.088,.45,milk)
  for(const y of [2.65,2.93])ring(yard,1.22,y,.093,.2,.126,rust,12)
  yard.pop()
  for(const [x,z] of [[-428.2,-345.7],[-428.2,-342.5],[-420.1,-349.15],[-424.5,-344]]){
    yard.push(x,STREET,z,0)
    for(let j=0;j<4;j++){
      for(const s of ends)yard.box(s*.61,.1+.18*j,0,.14,.14,.86,charcoal)
      for(let k=-2;k<=2;k++)yard.box(0,.18+.18*j,k*.185,1.6,.055,.156,pine)
    }
    yard.pop()
    ctx.solid(x,STREET+elevation(x,z)+.365,z,1.6,.77,.91,{tag:'prop',grip:false})
  }
  yard.push(-418.49,STREET,-343.9,-Math.PI/2)
  mural(yard,13.5,8.2,83,ctx.low)
  yard.pop()
  for(const z of [-348,-344,-340]){
    yard.box(-429.7,2.09,z,.091,4.18,.091,iron)
    let prev=[-429.7,4.1,z]
    for(let i=1;i<=16;i++){
      const t=i/16,p=[-429.7+11.26*t,4.1-2.48*t*(1-t),z]
      yard.rod(prev,p,.018,pitch,4)
      yard.sphere(p[0],p[1]-.08,z,.066,.11,.066,milk,5,3)
      prev=p
    }
  }
  const mesh=yard.build(ctx,{name:'Section 8 courtyard'})
  drape(mesh)
  b.build(ctx,{name:'Section 8 containers'})
  ctx.tick(()=>{
    if(!ctx.camera)return
    const p=ctx.camera.position
    mesh.visible=(p.x+424)**2+(p.z+344)**2+(p.y-STREET-7)**2<(ctx.low?130:235)**2
  })
}
