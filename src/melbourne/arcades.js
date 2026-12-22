import {Batch} from '../world/batch.js'
// Council Road Segment centre lines, straightened between entrances.
// Local +X runs along each gallery. Keep the shop walls, glazed roofs and
// upper floors separate so the street solver can see through the arcade.
import {inset,ring,slash,lettering,iron,brass,pitch,milk,glass,both} from '../world/bridge/landing/relief.js'

const cream={kind:'stone',color:0xffe7bc},stucco={kind:'stone',color:0xe9c4a0}
const white={kind:'ceramic',color:0xfff5e4},green={kind:'iron',color:0x215452}
const red={kind:'ceramic',color:0xa44832},oak={kind:'wood',color:0x613831}
const sky={kind:'glass',color:0xafd9ed,glow:.46},gold={kind:'zinc',color:0xe0aa56}
const labels=['BOOKS','TEA ROOMS','JEWELS','COCOA','WATCHES','SILK','PAPER','PARFUM']
const turn=Math.PI/2

function rosette(b,x,r,y){
  const p=(i,d)=>[x+Math.cos(i*Math.PI/8)*d*r,y,Math.sin(i*Math.PI/8)*d*r]
  for(let i=0;i<16;i++){
    const a=i%2?.45:.88,c=i%2?.88:.45
    b.tri([x,y,0],p(i+1,c),p(i,a),i%2?red:gold)
    b.quad(p(i,.91),p(i+1,.91),p(i+1,1),p(i,1),green)
  }
}

function paving(b,len,r,royal){
  b.box(0,.086,0,len,.1,2*r,royal?white:cream)
  const n=Math.round(len/.6),w=len/n
  for(const s of both){
    b.box(0,.14,s*(r-.32),len,.02,.19,royal?pitch:green)
    b.box(0,.14,s*(r-.53),len,.02,.08,royal?pitch:red)
  }
  const m=Math.round((r-.6)/.6),d=(r-.6)/m
  for(let i=0;i<n;i++){
    const x=i*w-len/2
    if(royal){
      for(let j=-m+i%2;j<m;j+=2){
        const z=j*d
        b.quad([x,.15,z],[x,.15,z+d],[x+w,.15,z+d],[x+w,.15,z],pitch)
      }
    }else for(const s of both){
      const z=s*(r-.81),a=x+w/2
      b.quad([a,.15,z-.19],[x,.15,z],[a,.15,z+.19],[x+w,.15,z],i%2?red:green)
    }
  }
  if(!royal)for(let i=2;i<len-1;i+=4)rosette(b,i-len/2,Math.min(.95,r-.98),.15)
}

function shop(b,w,i,royal,low){
  const frame=royal?pitch:green
  inset(b,0,2,.04,w,4,frame)
  inset(b,0,1.73,.07,w-.27,2.92,glass)
  for(const s of both){
    inset(b,s*w*.28,1.76,.1,.085,2.98,brass)
    inset(b,s*w*.13,1.63,.12,.07,2.7,frame)
    inset(b,s*.14,1.49,.14,.05,.73,gold)
    b.box(s*w*.32,.76,.12,w*.32,.12,.24,oak)
    if(!low)for(const k of [-1,0,1]){
      const a=s*w*.32+k*w*.093
      inset(b,a,1.16,.16,.31,.68,k===0?red:cream)
      ring(b,a,1.16,.18,.12,0,gold,8)
    }
  }
  b.box(0,3.58,.13,w,.7,.24,frame)
  lettering(b,labels[i%labels.length],0,3.58,.27,.34,milk)
  b.box(0,4,.16,w,.13,.36,gold)
  inset(b,0,5.85,.04,w-.6,2.92,glass)
  for(const s of both)inset(b,s*w*.15,5.85,.07,.11,2.92,cream)
  inset(b,0,6.42,.08,w-.6,.13,cream)
  b.box(0,7.65,.14,w,.22,.39,cream)
  b.rod([-w/2,0,.13],[-w/2,7.8,.13],.13,royal?white:green,8)
  if(!low){
    b.box(0,5,.34,w,.09,.1,frame)
    for(let j=-5;j<=5;j++)inset(b,j*w/11,4.61,.34,.049,.75,frame)
    ring(b,0,4.64,.36,.29,.23,gold,10)
    b.box(w*.31,3.33,.49,.07,.07,.98,frame)
    b.rod([w*.31,3,.83],[w*.31,3.33,.83],.04,frame,5)
    b.sphere(w*.31,2.89,.83,.16,.22,.16,milk,7,4)
  }
}

// A shallow barrel vault with matching inclined solids on every facet.
function gallery(b,detail,solid,x,z,len,r,yaw,royal,low,opening=false){
  b.push(x,0,z,yaw)
  detail.push(x,0,z,yaw)
  paving(detail,len,r,royal)
  const n=Math.round(len/4.6),w=len/n,h=len/2
  const at=(u,j)=>[u,8+2.25*Math.sin(j*Math.PI/8),r*Math.cos(j*Math.PI/8)]
  const frame=royal?white:green
  for(let j=0;j<8;j++){
    const [,a,v]=at(0,j),[,c,t]=at(0,j+1),mid=(v+t)/2
    b.quad(at(-h,j),at(h,j),at(h,j+1),at(-h,j+1),sky)
    b.beam(at(-h,j),at(h,j),.07,.09,frame)
    solid(x+mid*Math.sin(yaw),(a+c)/2-.065,z+mid*Math.cos(yaw),len,.13,v-t,yaw,0,(a-c)/(v-t))
  }
  for(let i=0;i<=n;i++){
    const u=-h+i*w
    for(let j=0;j<8;j++)b.beam(at(u,j),at(u,j+1),.15,.19,frame)
    b.box(u,7.9,0,.1,.12,2*r,frame)
    if(i%2===0){
      b.rod([u,7.9,0],[u,6.16,0],.034,brass,5)
      b.sphere(u,5.93,0,.28,.32,.28,milk,8,5)
      b.rod([u,6.13,0],[u,6.29,0],.32,brass,8,.07)
    }
    if(i===n)break
    for(const s of both){
      if(opening&&s===1)continue
      detail.push(u+w/2,0,r*s,s===1?Math.PI:0)
      shop(detail,w,i+Math.round(Math.abs(x))+s+2,royal,low)
      detail.pop()
    }
  }
  detail.pop()
  b.pop()
}

function front(b,x,z,yaw,w,h,name,half,offset=0){
  b.push(x,0,z,yaw)
  const n=Math.round(w/3.5)
  for(let j=0;j<n;j++){
    const u=w*((j+.5)/n-.5)
    if(Math.abs(u-offset)>half+1){
      inset(b,u,2.26,.05,w/n-.34,4.16,glass)
      inset(b,u,3.68,.08,w/n-.34,.15,brass)
    }
    for(let y=8.8;y<h-1.5;y+=4.1){
      inset(b,u,y,.06,2.13,3.1,glass)
      inset(b,u,y,.09,.11,3.1,cream)
      inset(b,u,y+.58,.11,2.13,.13,cream)
      b.box(u,y-1.59,.19,2.53,.25,.39,cream)
      for(const s of both)slash(b,u+s*1.34,y+1.56,u,y+2.06,.22,.19,cream)
    }
    b.box(u-w/(2*n),(h+7)/2,.12,.34,h-7,.32,cream)
  }
  for(const y of [6.95,h-.68,h])b.box(0,y,.19,w+.26,.31,.65,cream)
  b.push(offset,0,0)
  for(const s of both){
    b.rod([s*(half+.28),0,.2],[s*(half+.28),6.56,.2],.28,cream,10)
    b.box(s*(half+.28),.6,.22,.76,1.2,.76,stucco)
  }
  b.box(0,5.75,.21,2*half+1.6,1.35,.44,green)
  lettering(b,name,0,5.75,.46,.53,milk)
  b.box(0,6.43,.26,2*half+1.77,.1,.59,gold)
  b.pop()
  b.pop()
}

// Gaunt's clock and the two carved bell strikers over Little Collins.
function gaunt(b){
  b.push(-128.1,0,-131,-turn)
  ring(b,0,7,.22,1.36,1.23,gold)
  for(const s of both){
    const u=s*1.88
    // Bells hang outboard of the guards, inside the gallery walls.
    const q=s*2.72
    b.rod([q,7.82,.18],[q,7.82,.93],.045,iron,8)
    b.rod([q,7.82,.93],[q,7.59,.93],.035,iron,8)
    b.rod([q,7.24,.93],[q,7.33,.93],.23,brass,12,.16)
    b.rod([q,7.33,.93],[q,7.58,.93],.16,brass,12,.11)
    b.sphere(q,7.58,.93,.11,.07,.11,gold,8,5)
    b.sphere(q,7.22,.93,.05,.07,.05,iron,8,5)
    b.box(u,5.38,.34,1.04,.2,.85,cream)
    for(const t of both){
      b.rod([u+t*.21,5.47,.43],[u+t*.13,6.28,.41],.105,oak,7,.14)
      b.rod([u+t*.28,7.01,.45],[u+t*.31,6.63,.68],.103,oak,8)
    }
    b.rod([u,6.1,.42],[u,6.56,.42],.42,red,8,.23)
    b.rod([u,6.55,.42],[u,7.13,.42],.23,oak,8,.38)
    b.sphere(u,7.36,.44,.21,.27,.22,oak,8,5)
    b.rod([u,7.5,.44],[u,7.84,.44],.28,gold,8,.04)
    b.rod([u,6.46,.42],[u,6.54,.42],.28,gold,10)
    b.rod([u,7.03,.55],[u,7.34,.53],.065,cream,8,.17)
    b.rod([u-s*.31,6.63,.68],[u-s*.27,6.46,.89],.09,oak,7)
    b.rod([u-s*.27,6.34,.9],[u-s*.27,6.34,.99],.34,iron,12)
    b.rod([u-s*.27,6.34,1],[u-s*.27,6.34,1.06],.14,gold,10)
  }
  b.pop()
}

// The two figures share the dial epoch. Derive each swing directly
// from time so entering the arcade mid-strike needs no event replay.
function strikers(ctx,level,start){
  for(const s of both){
    const arm=new Batch()
    arm.rod([0,0,0],[-.14*s,.13,.25],.095,oak,8)
    arm.sphere(-.14*s,.13,.25,.115,.115,.115,oak,8,5)
    arm.rod([-.2*s,-.1,.25],[0,.73,.25],.048,brass,8)
    arm.box(0,.73,.25,.29,.22,.25,iron)
    for(const t of both)arm.box(t*.1,.73,.25,.033,.24,.27,gold)
    const mesh=arm.build(ctx,{name:'Gaunt hammer '+s,dynamic:true})
    mesh.position.set(-128.78,level+6.63,-131+s*2.19)
    mesh.rotation.order='YXZ'
    mesh.rotation.y=-turn
    ctx.tick(t=>{
      mesh.visible=!ctx.camera||ctx.camera.position.distanceToSquared(mesh.position)<75*75
      if(!mesh.visible)return
      const seconds=start+t,hour=Math.floor(seconds/3600)
      const elapsed=seconds-hour*3600,index=Math.floor(elapsed/1.5)
      const active=index<(hour%12||12)&&s===(index%2?1:-1)
      const phase=elapsed-index*1.5
      const swing=phase<.6?phase/.6:(1.4-phase)/.8
      mesh.rotation.z=active&&swing>0?-s*.115*(1-Math.cos(Math.PI*swing)):0
    })
  }
}

function royal(b,block,solid,low,interior){
  block(-169,6,-137.5,96,12,7,cream)
  for(const [x,w] of [[-196,42],[-146,50]])block(x,6,-124.5,w,12,7,cream)
  for(const s of both)block(-173+s*3.25,6,-100.5,2.5,12,41,stucco)
  // Leave the side turn open through the north shop row.
  interior(detail=>{
    gallery(b,detail,solid,-196,-131,42,3,0,true,low)
    gallery(b,detail,solid,-173,-131,4,3,0,true,low,true)
    gallery(b,detail,solid,-146,-131,50,3,0,true,low)
    gallery(b,detail,solid,-173,-104,48,2,-turn,true,low)
  })
  for(const [x,w,h] of [[-212,10,14],[-124.5,7,14.5]]){
    block(x,(h+5)/2,-131,w,h-5,20,stucco)
    front(b,x< -180?-217:-121,-131,x< -180?-turn:turn,20,h,'ROYAL ARCADE',3)
  }
  block(-173,10,-86,9,10,12,stucco)
  front(b,-173,-80,0,9,15,'ROYAL ARCADE',2)
  gaunt(b)
}

function rotunda(b,solid,low){
  b.push(-63,0,-132)
  b.box(0,.085,0,10,.1,10,cream)
  rosette(b,0,3.9,.15)
  rosette(b,0,1.35,.17)
  const r=5/Math.cos(Math.PI/8)
  const p=(i,j)=>{
    const a=(i+.5)*Math.PI/4,t=j*Math.PI/12
    return [r*Math.cos(t)*Math.sin(a),8+4.8*Math.sin(t),r*Math.cos(t)*Math.cos(a)]
  }
  for(let i=0;i<8;i++){
    const [x,,z]=p(i,0)
    b.rod([x,0,z],[x,8,z],.19,green,10)
    solid(x-63,4,z-132,.38,8,.38)
    for(const y of [.37,3.89,7.84])b.rod([x,y-.15,z],[x,y+.15,z],.31,gold,8)
    for(let j=0;j<6;j++){
      b.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),j===5?gold:sky)
      b.beam(p(i,j),p(i,j+1),.14,.18,green)
      b.beam(p(i,j),p(i+1,j),.12,.13,brass)
    }
    if(i===0||i===2)continue
    b.push(0,0,0,i*Math.PI/4)
    b.push(0,0,5,Math.PI)
    b.box(0,4,-.11,4.14,8,.2,stucco)
    shop(b,4.14,i,false,low)
    b.pop()
    b.pop()
    solid(-63+5.11*Math.sin(i*Math.PI/4),4,-132+5.11*Math.cos(i*Math.PI/4),4.14,8,.2,i*Math.PI/4)
  }
  for(let i=0;i<6;i++){
    const y=p(0,i)[1],top=p(0,i+1)[1],d=10*Math.cos((i+.5)*Math.PI/12)
    solid(-63,(y+top)/2,-132,d,top-y,d)
  }
  b.rod([0,12.8,0],[0,6.1,0],.045,brass,6)
  for(let i=0;i<8;i++){
    b.push(0,0,0,i*Math.PI/4)
    b.beam([0,6.1,0],[0,6.53,1],.066,.066,gold)
    b.sphere(0,6.67,1,.17,.22,.17,milk,8,5)
    b.pop()
  }
  b.pop()
}

function blockArcade(b,block,solid,low,interior){
  block(-73,11.5,-132.5,10,23,17,stucco)
  block(-58,9.5,-139,20,19,4,stucco)
  block(-36.5,9.5,-137.75,43,19,6.5,stucco)
  block(-36.5,9.5,-126.75,43,19,5.5,stucco)
  block(-41.5,11.5,-122.1,13,23,3.8,stucco)
  for(const s of both)block(-63+s*6.25,12,-100,7.5,24,40,stucco)
  for(const s of both)block(-63+s*3.75,6,-125.5,2.5,12,3,stucco)
  // Two shop galleries, with the narrow Block Place path crossing the
  // Elizabeth arm just outside the domed intersection.
  interior(detail=>{
    gallery(b,detail,solid,-36.5,-132,43,2.5,0,false,low)
    gallery(b,detail,solid,-63,-100,40,2.5,-turn,false,low)
    detail.push(-63,0,-123.5,-turn)
    paving(detail,7,2.5,false)
    detail.pop()
  })
  rotunda(b,solid,low)
  block(-25,17,-130,20,24,20,stucco)
  block(-63,16.65,-85,20,23.3,10,stucco)
  front(b,-15,-130,turn,20,29,'BLOCK ARCADE',2.5,2)
  front(b,-63,-80,0,20,28.3,'BLOCK ARCADE',2.5)
  block(-40,25.75,-138,7,13.5,5,stucco)
  block(-57,27.25,-96,5,6.5,5,stucco)
}

export const arcades=[
  {name:'Royal Arcade',at:[-173,-131],build:royal,animate:strikers,
    dial:[-128.1,7,-131,1.23,[null,null,null,.14]],
    contains:(x,z)=>x> -218&&x< -121&&z> -141&&z< -120||
      x> -177.5&&x< -168&&z>=-120&&z< -79,
    mirror:[[-169,-131,96,20,12,0],[-173,-100,9,40,12,0]]},
  {name:'Block Arcade',at:[-63,-132],build:blockArcade,
    contains:(x,z)=>x> -78.5&&x< -14&&z> -141&&z< -123||
      x> -72&&x< -52&&z>=-120&&z< -79,
    mirror:[[-46.5,-132.5,63,17,19,0],[-63,-100,20,40,24,0],[-25,-130,20,20,29,0]]}
]
