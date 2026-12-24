import {bridgeFriends} from './friends.js'
import {advertising} from './ads.js'
import {landmarks} from './landmarks.js'
import {street,level,summit,valiasr,places,reserved} from './layout.js'
import {Batch,rng} from './batch.js'
import {CanvasTexture,FrontSide} from 'three'
import {traffic} from './traffic.js'
import {block,storey,facadeCode,facadePaint} from './facades.js'
import {groundPaint} from './ground.js'
import {alborz} from './alborz.js'
import {plane,grove} from './plane.js'

const stone={color:0xe2d8c6,kind:'stone'}, glass={color:0x3f5a68,kind:'glass'}
const steel=0x34363d, turquoise=0x1c8a8c, gold={color:0xffcf8a,kind:'light',glow:.9}
const sides=[-1,1]

function slab(ctx,b,x,z,w,d,bottom,top,style){
  b.box(x,(bottom+top)/2,z,w,top-bottom,d,style)
  ctx.solid(x,(bottom+top)/2,z,w,top-bottom,d)
}

export function terrain(ctx){
  const b=new Batch(), rand=rng(3958)
  const road={kind:'asphalt',color:0x4a4b50}
  b.quad([-3100,street,3060],[3100,street,3060],[3100,street,-240],[-3100,street,-240],road)
  for(let z=-240;z> -2160;z-=80){
    const y=level(z),h=level(z-80)
    b.quad([-3100,y,z],[3100,y,z],[3100,h,z-80],[-3100,h,z-80],road)
    ctx.solid(0,(y+h)/2-5,z-40,2300,10,80,{slope:-.084,grip:false,roof:false})
  }
  b.build(ctx,{name:'Streets and pavements',shadow:false,finish:groundPaint}).renderOrder=2
  alborz(ctx)
  // The metropolis beyond the playable blocks keeps the same street grid.
  const roofs=new Batch(),shells=new Batch()
  for(let i=0;i<5200;i++){
    const x=rand()*5800-2900,z=rand()*4700-1900
    if(Math.abs(x)<1050&&Math.abs(z)<1330||z<-1330)continue
    const pick=rand(),h=pick<.045?120+rand()*170:pick<.2?55+rand()*60:16+rand()**2*34
    const X=Math.round(x/40)*40+(rand()-.5)*8,Z=Math.round(z/40)*40+(rand()-.5)*8
    if(Math.abs(X)%80<14&&Math.abs(X)%80>66)continue
    const w=22+rand()*11,d=22+rand()*11,y=level(Z)
    const color=masonry[Math.floor(rand()*masonry.length)]
    const style=h>110?['curtain','fins','ribbon'][Math.floor(rand()*3)]:rand()<.24?'brick':rand()<.3?'ribbon':'stone'
    block(shells,style,style==='brick'?0xb9603f:style==='curtain'?glazing[Math.floor(rand()*4)]:color,X,Z,w,d,y-4,y+h,y)
    lid(roofs,X,Z,w,d,y+h)
  }
  roofs.build(ctx,{name:'Distant roofs',shadow:false})
  shells.build(ctx,{name:'Distant Tehran',shadow:false,...facadeFinish})
}

// Tehran builds in travertine, pale granite and brick.
const masonry=[0xe6d3b4,0xe0b48e,0xf0e2cc,0xd59a7c,0xc9c0cc,0xd9ab5e,0x93a9b4,0xe8c39c,0xc98a86,0x7fa8a4]
const glazing=[0x5f8fc0,0x4fa3a6,0xb98468,0x7a78b8]
const roofing={color:0x8d8983,kind:'tar'}
const facadeFinish={side:FrontSide,finish:facadePaint}
function lid(b,x,z,w,d,y){
  b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],roofing)
}

function milad(ctx,b){
  const [x,,z]=summit
  // Observation pod and tapered mast above a terraced hill.
  const profile=[[street,69],[17,47],[25,37],[34,30],[38,16],[91,12],[263,8],[272,11],
    [288,22],[292,24],[306,29],[309,30],[314,29],[319,25],[325,21],[327,22],
    [331,14],[339,11],[340,12],[342,5],[380,4],[412,2],[450,1],[460,.85]]
  for(let i=1;i<profile.length;i++){
    const [y,r]=profile[i-1],[top,end]=profile[i]
    const style=[4,9,11,13,16].includes(i)?glass:i>18&&i<22&&i%2?0xc8402f:stone
    b.rod([x,y,z],[x,top,z],r,style,48,end)
    const n=Math.ceil(Math.abs(r-end)/1.5)
    for(let j=0;j<n;j++){
      const h=(top-y)/n,R=r+(end-r)*(j+.5)/n
      ctx.solid(x,y+h*(j+.5),z,2*R,h,2*R,{r:R})
    }
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, at=(r,y)=>[x+r*Math.sin(a),y,z+r*Math.cos(a)]
    b.beam(at(15,38),at(8,263),1.2,1.3,0xbca99a)
    b.beam(at(11,272),at(30,309),.75,.85,stone)
    b.beam(at(30,309),at(21,325),.7,.8,stone)
    if(i===0)for(let y=292;y<319;y+=4){
      const r=24+Math.min(y-292,326-y)*.34
      b.rod([x,y,z],[x,y+.3,z],r+.05,gold,48)
    }
  }
  ctx.light(x,460,z,4,0xff4333)
}

function azadi(ctx,b){
  b.push(-400,street,160)
  for(let i=0;i<4;i++){
    b.push(0,.01,0,i*Math.PI/2)
    for(let j=0;j<3;j++){
      const a=j*.45
      b.push(0,0,0,a)
      b.quad([1,0,19],[6,0,18],[26,0,57],[2,0,63],j===0?turquoise:0x589358)
      b.pop()
    }
    b.pop()
  }
  // Ruled marble surfaces between the four splayed feet and the crown.
  for(const s of sides)for(const f of sides){
    const ring=t=>{
      const outer=16+16*(1-t)**3, inner=13*Math.sqrt(Math.max(0,1-(t/.58)**2))
      const z=5+7*(1-t)**3, y=45*t
      return [[s*inner,y,f*z],[s*outer,y,f*(z+1)],[s*outer,y,f*Math.max(0,z-6)],[s*inner,y,f*Math.max(0,z-7)]]
    }
    for(let i=0;i<36;i++){
      const a=ring(i/36),c=ring((i+1)/36)
      for(let k=0;k<4;k++){
        const l=(k+1)%4
        b.quad(a[k],a[l],c[l],c[k],k===3&&i<21?turquoise:stone)
      }
      if(i%2===0)b.beam(a[0],a[1],.055,.06,0x927c74)
      for(let j=1;j<=7;j++){
        const blend=r=>r[0].map((v,k)=>v+(r[1][k]-v)*j/8)
        b.rod(blend(a),blend(c),.064,i>=29?turquoise:0xa69587,4)
      }
      const [x,y,z]=a[0],w=Math.abs(a[1][0]-x)
      ctx.solid(-400+x+s*w/2,street+y+.625,160+z-f*2.5,w,1.25,7)
    }
    for(let i=0;i<9;i++)b.box(s*(i+1)*1.47,41,f*5.25,.78,3,.5,glass)
  }
  b.box(0,44.88,0,32,.24,12,stone)
  b.sphere(0,45,0,6,1.6,4,turquoise,20)
  b.pop()
}

function tabiat(ctx,b){
  // The park terraces at either end meet the lower deck.
  const garden=rng(42)
  for(const s of sides){
    const x=320+117*s
    for(let i=0;i<4;i++){
      const radius=40-6*i
      b.rod([x,street+i*6,-160],[x,street+(i+1)*6,-160],radius,0x55703c,48)
      ctx.solid(x,street+i*6+3,-160,radius*2,6,radius*2,{r:radius})
    }
    for(let j=0;j<90;j++){
      const X=320+s*(24+garden()*119),Z=-232+garden()*144
      if(Math.hypot(X-x,Z+160)<39)continue
      const h=5+garden()*8
      plane(ctx.grove.trunks,ctx.grove.crowns,X,street,Z,garden,h/13)
      ctx.disc(X,street+h/2,Z,.25,h)
    }
    b.box(320+s*77,street+.02,-160,124,.04,150,0x516b38)
  }
  // Two winding promenades over the Modarres expressway.
  const bend=x=>-160+10*Math.sin(x/35)
  for(let x=208;x<432;x+=7){
    const z=bend(x),next=bend(x+7),yaw=-Math.atan2(next-z,7)
    for(const y of [5,11]){
      const width=9+4*Math.cos(x/27)**2
      b.box(x+3.5,y,(z+next)/2,7.36,.7,width,0xbc7544,yaw)
      ctx.solid(x+3.5,y,(z+next)/2,7.36,.7,width,{yaw,tag:'bridge'})
      for(const s of sides){
        const edge=z+s*width/2
        b.rod([x,y+1.4,edge],[x+7,y+1.4,next+s*width/2],.1,steel)
        b.rod([x,y,edge],[x,y+1.4,edge],.1,steel)
        if(y===5)b.beam([x,5,edge],[x+7,11,next+s*width/2],.37,.37,steel)
      }
    }
  }
  for(const x of [221,277,361,417]){
    const z=bend(x)
    b.rod([x,street,z],[x,-6,z],4,steel,10,2)
    ctx.solid(x,-7,z,6,24,6,{r:3})
    for(const s of sides)for(const f of sides)
      b.rod([x,-7,z],[x+15*s,5,z+f*5],.69,steel)
    if(x===277||x===361){
      for(let j=0;j<20;j++){
        const point=(k,r,y)=>[x+r*Math.cos(k*Math.PI/10),y,z+r*Math.sin(k*Math.PI/10)]
        if(j%2===0)b.rod(point(j,3,11),point(j,9,14),.28,steel)
        b.rod(point(j,9.9,15),point(j,9.9,16.2),.08,steel,4)
        b.rod(point(j,9.9,16.2),point(j+1,9.9,16.2),.09,steel,4)
      }
      b.rod([x,14,z],[x,15,z],10,0xdb9959,20)
      ctx.solid(x,14.5,z,20,1,20,{r:10})
    }
  }
}

export function monuments(ctx){
  ctx.grove=grove(ctx)
  // Keep each landmark independently frustum-cullable.
  let b=new Batch()
  const shells=new Batch()
  function flush(name){
    b.build(ctx,{name})
    b=new Batch()
  }
  // Tehran International Tower has three residential wings at 120 degrees.
  for(let i=0;i<3;i++){
    const yaw=i*2*Math.PI/3
    b.push(places.international[0],street,places.international[1],yaw)
    shells.push(places.international[0],street,places.international[1],yaw)
    block(shells,'stone',0xe3dccd,0,20,17,43,0,216)
    lid(b,0,20,17,43,216)
    ctx.solid(places.international[0]+20*Math.sin(yaw),street+108,places.international[1]+20*Math.cos(yaw),17,216,43,{yaw})
    for(let j=1;j<=60;j++)for(const f of sides){
      b.box(f*8.9,3.6*j-3.55,20,1.1,.2,12,stone)
      b.box(f*9.4,3.6*j-2.95,20,.05,1,12,glass)
    }
    for(let n=0;n<6;n++)for(const f of sides)b.box(f*8.7,108,.5+n*7.8,.5,216,.5,stone)
    b.box(0,217,20,18,2,44,stone)
    b.pop()
    shells.pop()
  }
  shells.build(ctx,{name:'Tehran International facades',...facadeFinish})
  flush('Tehran International Tower')
  landmarks(ctx,facadeFinish)
  milad(ctx,b)
  flush('Milad')
  azadi(ctx,b)
  flush('Azadi')
  tabiat(ctx,b)
  bridgeFriends(ctx)
  flush('Tabiat')
  slab(ctx,b,valiasr[0],16,19,23,street,0,stone)
  // Covered bazaar lanes with lanterns and ribbed brick vaults.
  for(let i=-3;i<=3;i++)for(let j=0;j<10;j++){
    const x=320+i*14,z=496+j*14
    for(const s of sides)slab(ctx,b,x+s*5,z,3.8,13.8,street,-12,{kind:'brick',color:0xc17950})
    for(const side of sides){
      const X=x+side*3
      b.box(X,-17,z,.18,4,11,0x573537)
      for(let m=-2;m<=2;m++){
        b.box(X-side*.13,-17,z+m*2,.15,3.8,1.76,[0xbb4835,0x236375,0xffb644][(m+j+2)%3])
        b.box(X-side*.24,-16,z+m*2,.12,.19,1.8,stone)
      }
      for(let k=0;k<6;k++){
        const point=n=>[x+side*3.1*Math.cos(n*.262),-15+2.9*Math.sin(n*.262),z+6.8]
        b.beam(point(k),point(k+1),.43,.5,k%2?stone:0xbf7945)
      }
    }
    slab(ctx,b,x,z,14,14,-12,-11,0xd99057)
    b.sphere(x,-11,z,7,5,7,j%3?0xd69461:0xc28358,12,6)
    for(let k=0;k<4;k++)ctx.solid(x,-10.4+k*1.25,z,12-k,1.25,12-k,{r:6-k*.6})
    b.rod([x,-6,z],[x,-5,z],1,gold)
    b.rod([x,-12,z],[x,-14,z],.05,steel)
    b.sphere(x,-14,z,.4,.6,.4,gold)
    if(j%3===0)ctx.light(x,-14,z,7,0xffb464)
  }
  flush('Grand Bazaar')
  const y=level(-800)
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24
    for(const r of [23,36]){
      const z=-800+r*Math.cos(a)
      b.box(r*Math.sin(a),level(z)+.1,z,r*.132,.22,.45,i%2?stone:turquoise,a)
    }
  }
  // A level basin set into the slope, tiled outside and brimming with water.
  b.rod([0,y-2,-800],[0,y+2.1,-800],21,turquoise,64)
  b.rod([0,y+2.1,-800],[0,y+2.35,-800],21.3,stone,64)
  b.rod([0,y+2.35,-800],[0,y+2.4,-800],20.3,{color:0x2f8c96,kind:'glass'},64)
  ctx.solid(0,y+.2,-800,42,4.4,42,{r:21})
  for(const s of sides){
    const x=49+s*18
    b.rod([x,y-5,-850],[x,y+31,-850],2,stone,12)
    b.rod([x,y+31,-850],[x,y+37,-850],3,turquoise,12,.1)
    ctx.solid(x,y+13,-850,4,36,4,{r:2})
  }
  slab(ctx,b,49,-850,36,30,y-4,y+12,stone)
  b.sphere(49,y+12,-850,14,15,14,turquoise,24,12)
  for(let i=0;i<10;i++){
    const r=14*Math.sqrt(1-((i+.5)/10)**2)
    ctx.solid(49,y+12.75+i*1.5,-850,2*r,1.5,2*r,{r})
  }
  for(let i=-3;i<=3;i++){
    const x=49+i*4.6
    b.box(x,y+5,-834.86,3.6,8,.35,turquoise)
    b.sphere(x,y+9,-834.89,1.8,2,.22,turquoise)
    b.box(x,y+4,-834.6,2.4,6,.26,steel)
  }
  flush('Tajrish')
}

function lettering(ctx){
  const words=['نانوایی سنگک','چایخانه سنتی','کتاب‌فروشی','کبابی البرز','داروخانه','میوه و تره‌بار','فرش ایرانی','کافه تهران','خیابان ولیعصر','میدان تجریش','میدان آزادی','بازار بزرگ تهران','مترو تهران','بزرگراه مدرس','۱۲ ب ۳۴۵ | ۶۸','برج میلاد','چهارراه ولیعصر','میدان انقلاب','دانشگاه تهران','بلوار میرداماد','میدان ونک','کاخ گلستان','باغ ملی','بهارستان','مصلی تهران','تئاتر شهر','خیابان آزادی','بانک مرکزی']
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=128*words.length
  const g=canvas.getContext('2d'),b=new Batch()
  g.textAlign='center'
  g.font='bold 70px sans-serif'
  words.forEach((word,i)=>{
    g.fillStyle=i===14?'white':i>=8?'#145394':['#08726b','#ae392f','#20406b'][i%3]
    g.fillRect(0,i*128,512,128)
    g.fillStyle=i===14?'black':'#fff3c6'
    g.fillText(word,256,i*128+84,470)
    g.strokeStyle='#ffdc99'
    g.lineWidth=5
    g.strokeRect(5,i*128+5,502,118)
  })
  const map=new CanvasTexture(canvas)
  function sign(i,x,y,z,w,yaw=0,batch=b){
    const row=1/words.length,v=1-(i+1)*row,h=w/4
    batch.push(x,y,z,yaw)
    batch.quad([-w/2,0,0],[w/2,0,0],[w/2,h,0],[-w/2,h,0],{color:0xffffff,glow:.24},
      [[0,v],[1,v],[1,v+row],[0,v+row]])
    batch.pop()
  }
  return {sign,map,finish:()=>b.build(ctx,{map,shadow:false})}
}

// Floor plans as [x,z,w,d,from,to] in fractions of the lot and height.
const plans=[
  [[0,0,1,1,0,1]],
  [[0,0,1,1,0,.56],[0,0,.82,.82,.56,.84],[0,0,.58,.58,.84,1]],
  [[0,0,1,.68,0,.94],[0,0,.68,1,0,1]],
  [[-.14,0,.72,1,0,1],[.36,0,.28,.8,0,.86]],
  [[0,0,1,1,0,.10],[0,0,.78,.80,.10,1]]
]
function facade(ctx,b,detail,shells,sign,x,z,w,d,height,tower,rand){
  const y=level(z),h=Math.round(height/storey)*storey,top=y+h
  const roll=rand(),style=tower?roll<.46?'curtain':roll<.74?'fins':'ribbon':roll<(z>280?.62:.2)?'brick':roll<.36?'ribbon':'stone'
  const color=style==='brick'?[0xb9593c,0xc9744a,0xa3493f][Math.floor(rand()*3)]:
    style==='curtain'?glazing[Math.floor(rand()*4)]:masonry[Math.floor(rand()*masonry.length)]
  const near=Math.abs(x)<700&&Math.abs(z)<1000
  const plan=tower?plans[1+Math.floor(rand()*4)]:plans[0]
  const trim=style==='curtain'?0x6d737a:color
  let roofY=0,crown=[x,z,w,d]
  for(const [px,pz,pw,pd,from,to] of plan){
    const X=x+px*w,Z=z+pz*d,W=pw*w,D=pd*d
    const lo=from?y+Math.round(h*from/storey)*storey:y,hi=y+Math.round(h*to/storey)*storey
    if(!from){
      block(shells,'shop',color,X,Z,W,D,y-3,y+storey+.65,y)
      block(shells,style,color,X,Z,W,D,y+storey+.65,hi,y)
    }else block(shells,style,color,X,Z,W,D,lo,hi,y)
    lid(b,X,Z,W,D,hi)
    ctx.solid(X,(lo-(from?0:3)+hi)/2,Z,W,hi-lo+(from?0:3),D)
    if(hi>roofY){roofY=hi;crown=[X,Z,W,D]}
    // Parapet and coping. The lip is lower than a step so it never trips.
    for(const s of sides){
      b.box(X+s*(W/2-.12),hi+.12,Z,.34,.36,D+.2,trim)
      b.box(X,hi+.12,Z+s*(D/2-.12),W+.2,.36,.34,trim)
    }
    if(near&&!from){
      b.box(X,y+storey+.62,Z,W+.7,.28,D+.7,trim)
      if(style==='stone'||style==='brick')b.box(X,hi-storey+.1,Z,W+.5,.24,D+.5,trim)
    }
  }
  const [cx,cz,cw,cd]=crown
  if(tower){
    // Plant room, a lit crown and a mast with an aircraft warning lamp.
    b.box(cx,roofY+2.2,cz,cw*.52,4.4,cd*.52,0x777b80)
    ctx.solid(cx,roofY+2.2,cz,cw*.52,4.4,cd*.52)
    const mast=rand()<.6?12+rand()*24:0
    if(mast){
      b.rod([cx,roofY+4.4,cz],[cx,roofY+4.4+mast,cz],.42,0xa9adb1,10,.09)
      b.sphere(cx,roofY+4.6+mast,cz,.34,.34,.34,{kind:'light',color:0xff3325},8,6)
    }
    const halo={kind:'light',color:[0xffb84e,0x35e0dc,0xff5c8a,0xffd9a0][Math.floor(rand()*4)],glow:1.15}
    if(rand()<.7)for(const s of sides){
      b.box(cx,roofY-.7,cz+s*(cd/2+.06),cw,.42,.12,halo)
      b.box(cx+s*(cw/2+.06),roofY-.7,cz,.12,.42,cd,halo)
    }
    if(style==='fins')for(const s of sides)for(let i=0;i<=8;i++)
      b.box(cx+(i/8-.5)*cw,(y+storey+roofY)/2+1,cz+s*(cd/2+.22),.34,roofY-y-storey+2,.5,trim)
  }
  if(!near)return
  if(!tower){
    // Rooftop water tanks, evaporative coolers and dishes.
    const rx=x+w*.27,rz=z-d*.2
    detail.rod([rx,top+.5,rz],[rx,top+2.3,rz],.95,0xb9c0c2,16)
    detail.sphere(rx,top+2.3,rz,.95,.32,.95,0xaab2b5,16,6)
    ctx.box(rx,top+1.2,rz,1.9,2.4,1.9)
    for(let i=0;i<3;i++){
      const ax=x-w*.34+i*2.4,az=z+d*.27
      detail.box(ax,top+.62,az,1.25,1.1,1.25,0xc9ccca)
      for(let j=0;j<3;j++)detail.box(ax,top+.32+j*.26,az,1.29,.05,1.29,0x9aa09f)
    }
    b.box(x-w*.2,top+1.35,z-d*.24,3.4,2.7,4.2,color)
    ctx.solid(x-w*.2,top+1.35,z-d*.24,3.4,2.7,4.2)
  }
  const floors=Math.round(h/storey),garden=rand()<.4,railing=rand()<.5
  for(let k=0;k<4;k++){
    const yaw=k*Math.PI/2,span=k%2?d:w,offset=(k%2?w:d)/2
    const X=x+offset*Math.sin(yaw),Z=z+offset*Math.cos(yaw)
    detail.push(X,0,Z,yaw)
    if(!tower&&k%2===(rand()<.5?0:1)){
      // Two stacks of balconies, solid or glass fronted.
      for(let f=2;f<floors;f++)for(const s of sides){
        const by=top-(floors-f)*storey+.12,bx=s*span*.27
        detail.box(bx,by,.62,3.5,.18,1.24,trim)
        if(railing)detail.box(bx,by+.55,1.2,3.4,.9,.04,glass)
        else for(let j=0;j<=4;j++)detail.box(bx,by+.2+j*.19,1.2,3.4,.03,.03,steel)
        detail.box(bx,by+1.02,1.2,3.5,.06,.07,steel)
        if(garden&&rand()<.55)detail.sphere(bx+rand()*2-1,by+.42,.85,.55,.42,.28,{kind:'leaf',color:0x4e6b39},7,5)
        if(rand()<.4)detail.box(bx+s*2.4,by+1.1,.3,.85,.62,.42,0xd3d4d0)
      }
    }
    if(!tower)for(const s of sides)detail.box(s*(span/2-.35),(top+y+storey)/2,.06,.5,top-y-storey,.16,trim)
    if(k===0||Math.abs(X)<24){
      sign(Math.floor(rand()*8),X+.36*Math.sin(yaw),y+3.06,Z+.36*Math.cos(yaw),6.6,yaw)
      detail.box(0,y+2.95,.62,span*.62,.10,1.24,[turquoise,0xa8362c,0x2d3b4d,0x9a7b45][Math.floor(rand()*4)])
      ctx.solid(X+.62*Math.sin(yaw),y+2.95,Z+.62*Math.cos(yaw),span*.62,.10,1.24,{yaw,tag:'awning',grip:false,roof:false})
    }
    detail.pop()
  }
}

export async function districts(ctx){
  const ads=await advertising(ctx)
  const rand=rng(1399),letters=lettering(ctx)
  ctx.letters=letters
  for(let i=-13;i<13;i+=3)for(let j=-17;j<16;j+=3){
    const b=new Batch(),detail=new Batch(),shells=new Batch()
    for(let u=i;u<i+3;u++)for(let v=j;v<j+3;v++){
      const X=u*80+40,Z=v*80+40
      if(reserved(X,Z)||
        Math.hypot(X,Z+800)<91||Math.abs(X-320)<130&&Math.abs(Z+160)<80||
        Math.abs(X-320)<80&&Math.abs(Z-560)<90)continue
      // Glass and apartment towers gather in the north, brick low-rise in the south.
      const tower=rand()<(Z<-160?.36:Z<200?.24:.07)&&Z<430||Math.abs(X)===40&&Z===-40
      const n=tower?1:2
      for(let a=0;a<n;a++)for(let c=0;c<n;c++){
        const x=X+(a-(n-1)/2)*29,z=Z+(c-(n-1)/2)*29
        const w=tower?35:23+rand()*5,d=tower?38:22+rand()*6
        const central=Math.max(0,1-Math.hypot(X,Z+60)/900)
        const h=tower?128+rand()*120+central*rand()*110:(Z>280?14:22)+rand()**1.5*(Z>280?22:Z<-160?70:48)
        facade(ctx,b,detail,shells,letters.sign,x,z,w,d,h,tower,rand)
        // The two towers framing the start of Valiasr also carry high signs.
        if(tower&&Math.abs(x)===40&&z===-40){
          ads.panel(x>0?0:2,x,0,z+d/2,0,30)
          ads.panel(x>0?1:4,x-Math.sign(x)*w/2,16,z+3,-Math.sign(x)*Math.PI/2,31)
        }else if(Math.abs(x)<540&&Math.abs(z)<920&&(u+2*v)%3===0&&a===0&&c===n-1){
          const side=tower&&v%2?-1:1
          ads.panel(((u+v)%6+6)%6,x,level(z)+8,z+side*d/2,side>0?0:Math.PI,w*.84)
        }
      }
    }
    if(b.indexCount){
      b.build(ctx,{name:'Tehran roofs'}).renderOrder=-1
      shells.build(ctx,{name:'Tehran facades',...facadeFinish}).renderOrder=-1
    }
    if(detail.indexCount){
      const mesh=detail.build(ctx,{shadow:false})
      ctx.tick((t,dt,camera,p)=>{
        mesh.visible=Math.hypot(p.x-i*80-120,p.z-j*80-120,p.y*.65)<(ctx.low?300:460)
      })
    }
  }
  ads.finish()
}

export function streetLife(ctx){
  const b=new Batch(),rand=rng(1996),{sign,map,finish}=ctx.letters
  const {trunks,crowns,plant}=ctx.grove
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16
    if(i%8===0||i>10&&i<16)continue
    const x=53*Math.sin(a),z=-800+53*Math.cos(a),y=level(z)
    const style=[0xaa4934,turquoise,0xba8a3c][i%3]
    b.push(x,y,z,a)
    b.box(0,2.4,0,9.9,6.6,8,stone)
    b.box(0,1.9,-4,8.6,4,.2,steel)
    b.box(0,3.8,-4.65,10,.23,1.7,style)
    b.box(0,5.75,0,10.2,.22,8.3,style)
    b.pop()
    ctx.solid(x,y+2.4,z,9.9,6.6,8,{yaw:a})
    sign(i%8,x-4.2*Math.sin(a),y+4,z-4.2*Math.cos(a),6,a+Math.PI)
  }
  for(let z=-1180;z<1160;z+=10){
    if(Math.abs(z+800)<30)continue
    for(const s of sides){
      const x=s*10,y=level(z)
      if(Math.abs(z-16)<20)continue
      plane(trunks,crowns,x,y,z,rand)
      ctx.disc(x,y+4,z,.34,8)
      if(z%50===0){
        b.rod([x-s,y,z+4],[x-s,y+8.6,z+4],.11,steel,12,.07)
        b.beam([x-s,y+8.5,z+4],[x-s*3.2,y+8.9,z+4],.09,.09,steel)
        b.box(x-s*3.4,y+8.9,z+4,1.1,.12,.34,steel)
        b.box(x-s*3.4,y+8.83,z+4,.9,.03,.26,{kind:'light',color:0xffe2ad})
        if(z%100===0)ctx.light(x-s*3.4,y+8.4,z+4,15,0xffc98a,.8)
        b.box(x,y+.51,z-3,.6,1,2.4,turquoise)
        ctx.box(x,y+.51,z-3,.6,1,2.4)
      }
      for(let i=0;i<5;i++){
        const Z=z+i*2
        b.box(s*8,level(Z)+.1,Z,.33,.32,2,i%2?stone:0x287562)
      }
    }
  }
  for(const [i,x,z] of [[8,2,-65],[9,0,-768],[10,-437,214],[11,320,638],[12,-235,89],[13,320,-91],[15,-360,-78],[16,2,196],[17,-160,186],[18,-88,150],[19,2,-398],[20,2,-300],[21,240,492],[22,80,480],[23,400,410],[24,80,-150],[25,24,176],[26,-330,186],[27,176,-398]]){
    const y=level(z)
    sign(i,x,y+5,z,10)
    for(const s of sides)b.box(x+s*4,y+2.7,z-.2,.15,5.5,.15,steel)
  }
  // Zebra crossings, divided carriageways and alternating painted kerbs.
  for(let z=-240;z<1210;z+=80){
    for(let x=-880;x<900;x+=80){
      if(Math.abs(x-320)<100&&Math.abs(z-560)<90||Math.hypot(x+400,z-160)<95||
        Math.hypot(x-summit[0],z-summit[2])<80||Math.hypot(x+160,z-160)<30||Math.abs(x-320)<160&&Math.abs(z+160)<80)continue
      for(let j=1;j<=6;j++)b.box(x+j*10+5,street+.018,z,4,.02,.15,0xc0ad8e)
      if(Math.abs(x)<420&&z<440&&z!==0)
        for(let j=-4;j<=4;j++)b.box(x+j*1.42,street+.02,z+10,.69,.03,3,stone)
    }
  }
  for(const x of [0,320,-240,560])for(let z=-235;z<1240;z+=9){
    if(x===320&&z>470&&z<650||!x&&Math.abs(z-16)<20)continue
    b.box(x,street+.02,z,.17,.025,4,stone)
    if(x===320&&z<450)for(const s of sides)b.box(x+7*s,street+.02,z,.16,.03,4,stone)
  }
  for(let i=0;i<70;i++){
    const a=i*Math.PI/35
    b.box(-400+74*Math.sin(a),street+.09,160+68*Math.cos(a),6.72,.23,.5,i%2?stone:turquoise,a)
  }
  for(const s of sides)b.box(-242.7+s*.72,street+.05,475,.12,.1,1420,steel)
  for(let z=-235;z<1185;z+=2)b.box(-242.7,street+.01,z,3,.06,.22,0x927057)
  slab(ctx,b,-235,60,6,56,street,street+.89,stone)
  for(let z=38;z<=82;z+=11){
    b.box(-233,street+3,z,.3,5,.3,steel)
    ctx.box(-233,street+3,z,.3,5,.3)
  }
  slab(ctx,b,-235,60,6,56,street+5.4,street+5.6,turquoise)
  b.build(ctx)
  plant()
  delete ctx.grove
  traffic(ctx,sign,map)
  finish()
  delete ctx.letters
}
