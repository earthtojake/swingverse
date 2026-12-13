import {bridgeFriends} from './friends.js'
import {advertising} from './ads.js'
import {street,level,summit,valiasr} from './layout.js'
import {Batch,rng} from './batch.js'
import {CanvasTexture,FrontSide} from 'three'
import {traffic} from './traffic.js'

const stone={color:0xffe6bc,kind:'stone'}, glass={color:0x38778e,kind:'glass'}
const steel=0x343451, turquoise=0x138d91, gold={color:0xffbd56,kind:'light',glow:.55}
const sides=[-1,1]

function slab(ctx,b,x,z,w,d,bottom,top,style){
  b.box(x,(bottom+top)/2,z,w,top-bottom,d,style)
  ctx.solid(x,(bottom+top)/2,z,w,top-bottom,d)
}

export function terrain(ctx){
  const b=new Batch(), rand=rng(3958)
  const road={kind:'asphalt',color:0x514c59}
  b.box(0,street-.5,1410,6200,1,3300,road)
  for(let z=-240;z> -2160;z-=80){
    const y=level(z),h=level(z-80)
    b.quad([-3100,y,z],[3100,y,z],[3100,h,z-80],[-3100,h,z-80],road)
    ctx.solid(0,(y+h)/2-5,z-40,2300,10,80,{slope:-.084,grip:false,roof:false})
  }
  // Fold a sequence of ridges toward Tochal, with snow above the rock faces.
  for(let k=0;k<3;k++){
    let prev
    for(let i=-85;i<=85;i++){
      const x=i*55, crest=320+k*190+420*Math.exp(-((x-160)**2)/430000)+130*Math.sin(i*.32+k)+rand()*145
      const row=[]
      for(let j=0;j<=8;j++){
        row.push([x+rand()*43,crest*j/8+rand()*75-85,-1370-k*345-j*82-rand()*130])
        if(!prev||!j)continue
        const snowy=row[j][1]>810+rand()*85
        b.tri(prev[j-1],row[j-1],row[j],snowy?0xffeadf:0x685877)
        b.tri(prev[j-1],row[j],prev[j],snowy?0xc0c7ef:0x423e60)
      }
      prev=row
    }
  }
  for(let i=0;i<4600;i++){
    const x=rand()*5600-2800,z=rand()*4700-1900
    if(Math.abs(x)<1000&&Math.abs(z)<1320)continue
    const h=20+rand()**3*146
    b.box(x,level(z)+h/2,z,24+rand()*29,h,32,rand()<.5?0xc8a998:0xa38586)
  }
  b.build(ctx,{name:'Alborz • Tochal',shadow:false}).renderOrder=3
}

function milad(ctx,b){
  const [x,,z]=summit
  // Twelve-sided observation pod and tapered mast above a terraced hill.
  const profile=[[street,69],[17,47],[25,37],[34,30],[38,16],[91,12],[263,8],[272,11],
    [288,22],[292,24],[306,29],[309,30],[314,29],[319,25],[325,21],[327,22],
    [331,14],[339,11],[340,12],[342,5],[380,4],[412,2],[450,1],[460,.85]]
  for(let i=1;i<profile.length;i++){
    const [y,r]=profile[i-1],[top,end]=profile[i]
    const style=[4,9,11,13,16].includes(i)?glass:i>18&&i%2?0xd04535:stone
    b.rod([x,y,z],[x,top,z],r,style,12,end)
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
      b.rod([x,y,z],[x,y+.55,z],r,gold,12)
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
      b.rod([x,street+i*6,-160],[x,street+(i+1)*6,-160],radius,0x628345,24)
      ctx.solid(x,street+i*6+3,-160,radius*2,6,radius*2,{r:radius})
    }
    for(let j=0;j<90;j++){
      const X=320+s*(24+garden()*119),Z=-232+garden()*144
      if(Math.hypot(X-x,Z+160)<39)continue
      const h=5+garden()*8
      b.rod([X,street,Z],[X,street+h,Z],.29,0x875741,6)
      b.sphere(X,street+h,Z,4,h*.58,4,j%3?0x456637:0x9e9f45,6,4)
      ctx.disc(X,street+h/2,Z,.25,h)
    }
    b.box(320+s*77,street+.02,-160,124,.04,150,0x587b44)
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
  // Keep each landmark independently frustum-cullable.
  let b=new Batch()
  function flush(name){
    b.build(ctx,{name})
    b=new Batch()
  }
  // Tehran International Tower has three residential wings at 120 degrees.
  for(let i=0;i<3;i++){
    const yaw=i*2*Math.PI/3
    b.push(-160,street,160,yaw)
    b.box(0,81,20,17,162,43,stone)
    ctx.solid(-160+20*Math.sin(yaw),street+81,160+20*Math.cos(yaw),17,162,43,{yaw})
    for(let j=1;j<=54;j++){
      b.box(0,3*j-1.6,20,17.1,1.8,42,glass)
      b.box(0,3*j-.25,20,18,.48,43,0xeab88d)
    }
    for(let n=0;n<6;n++)b.box(0,81,6+n*7,18.3,162,.55,stone)
    b.pop()
  }
  flush('Tehran International Tower')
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
  b.rod([0,y,-800],[0,y+1,-800],21,turquoise,36)
  ctx.solid(0,y,-800,42,2,42,{r:21})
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
  const words=['نانوایی سنگک','چایخانه سنتی','کتاب‌فروشی','کبابی البرز','داروخانه','میوه و تره‌بار','فرش ایرانی','کافه تهران','خیابان ولیعصر','میدان تجریش','میدان آزادی','بازار بزرگ تهران','مترو تهران','بزرگراه مدرس','۱۲ ب ۳۴۵ | ۶۸','برج میلاد']
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=2048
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
    const v=1-(i+1)/16,h=w/4
    batch.push(x,y,z,yaw)
    batch.quad([-w/2,0,0],[w/2,0,0],[w/2,h,0],[-w/2,h,0],{color:0xffffff,glow:.24},
      [[0,v],[1,v],[1,v+.0625],[0,v+.0625]])
    batch.pop()
  }
  return {sign,map,finish:()=>b.build(ctx,{map,shadow:false})}
}

function facade(ctx,b,detail,sign,x,z,w,d,baseHeight,rand){
  const y=level(z),high=baseHeight>72
  const top=y+baseHeight*(high?1.35:1.45)
  const wall=high?glass:{kind:rand()<.3?'brick':'stone',color:[0xb66e50,0xe3c7a6,0xe9d6bc,0xc0ad9d,0xcba277][Math.floor(rand()*5)]}
  slab(ctx,b,x,z,w,d,y-2,top,wall)
  if(high)slab(ctx,b,x,z,w*.74,d*.74,top,top+6,steel)
  const near=Math.abs(x)<540&&Math.abs(z)<920
  if(!near)return
  const cap=high?0xf9dbac:0x806860
  b.box(x,top-.24,z,w+.45,.5,d+.45,cap)
  const rx=x+w*.29
  detail.box(rx,top+.75,z,3,1.5,3,0x849e9e)
  ctx.box(rx,top+.75,z,3,1.5,3)
  for(let k=0;k<4;k++){
    const yaw=k*Math.PI/2,span=k%2?d:w,offset=(k%2?w:d)/2
    const X=x+offset*Math.sin(yaw),Z=z+offset*Math.cos(yaw)
    detail.push(X,0,Z,yaw)
    // Extra floors have their own lighting seed so neighbouring lots stay put.
    const extra=rng(71*x+31*z+k)
    for(let floor=top-2.2,original=y+baseHeight-2.2;floor>y+5;floor-=3.55,original-=3.55){
      const size=high?span-.5:span*.77
      detail.quad([-size/2,floor-1,.04],[size/2,floor-1,.04],[size/2,floor+1,.04],[-size/2,floor+1,.04],(original>y+5?rand():extra())<.08?gold:high?steel:glass)
      if(!high&&k%2===0){
        detail.box(0,floor-1.22,.36,span*.52,.24,1,stone)
        detail.box(0,floor-.5,.82,span*.52,.09,.08,steel)
      }
    }
    for(let a=-span*.37;a<span*.45;a+=span/4)
      detail.box(a,(top+y)/2,0,.49,top-y,.34,high?stone:wall)
    detail.box(0,y+1.6,0,span*.88,3.2,.23,steel)
    if(k===0||Math.abs(X)<15){
      sign(Math.floor(rand()*8),X+.26*Math.sin(yaw),level(Z)+3,Z+.26*Math.cos(yaw),8,yaw)
      detail.box(0,level(Z)+2.92,.55,10,.18,1.2,rand()<.5?turquoise:0xcb4834)
      ctx.solid(X+.55*Math.sin(yaw),level(Z)+2.92,Z+.55*Math.cos(yaw),10,.18,1.2,{yaw,tag:'awning',grip:false,roof:false})
    }
    detail.pop()
  }
}

const facadePaint=/* glsl */`
  if(abs(N.y)<.2){
    vec2 grid=page/vec2(3.25,3.55);
    vec2 frame=abs(fract(grid)-.5);
    float pane=(1.-smoothstep(.31,.39,frame.x))*(1.-smoothstep(.23,.32,frame.y));
    float room=fract(sin(dot(floor(grid),vec2(12.71,31.43)))*943.4);
    vec3 tint=mix(vec3(.24,.43,.58),vec3(.72,.74,.85),room);
    vec3 windowColor=room>.92?vec3(.96,.61,.29)*(.44+.55*night):lit*tint;
    lit=mix(lit,windowColor,pane*(1.-smoothstep(390.,770.,dist)));
  }
`

export async function districts(ctx){
  const ads=await advertising(ctx)
  const rand=rng(1399),letters=lettering(ctx)
  ctx.letters=letters
  for(let i=-13;i<13;i+=3)for(let j=-17;j<16;j+=3){
    const b=new Batch(),detail=new Batch()
    for(let u=i;u<i+3;u++)for(let v=j;v<j+3;v++){
      const X=u*80+40,Z=v*80+40
      if(Math.hypot(X+160,Z-160)<75||Math.hypot(X-94,Z-294)<110||Math.hypot(X+400,Z-160)<112||
        Math.hypot(X,Z+800)<91||Math.abs(X-320)<130&&Math.abs(Z+160)<80||
        Math.abs(X-320)<80&&Math.abs(Z-560)<90)continue
      const tower=rand()<.16&&Z<350||Math.abs(X)===40&&Z===-40
      const n=tower?1:2
      for(let a=0;a<n;a++)for(let c=0;c<n;c++){
        const x=X+(a-(n-1)/2)*29,z=Z+(c-(n-1)/2)*29
        const w=tower?35:23+rand()*5,d=tower?38:22+rand()*6
        const h=tower?81+rand()*103:14+rand()**1.6*(Z>440?23:46)
        facade(ctx,b,detail,letters.sign,x,z,w,d,h,rand)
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
      // A low-cost window grid stays on the shells outside the balcony LOD.
      b.build(ctx,{name:'Tehran blocks',side:FrontSide,finish:facadePaint}).renderOrder=-1
    }
    if(detail.indexCount){
      const mesh=detail.build(ctx,{shadow:false})
      ctx.tick((t,dt,camera,p)=>{
        mesh.visible=Math.hypot(p.x-i*80-120,p.z-j*80-120,p.y*.65)<(ctx.low?315:440)
      })
    }
  }
  ads.finish()
}

export function streetLife(ctx){
  const b=new Batch(),rand=rng(1996),{sign,map,finish}=ctx.letters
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
      b.rod([x,y,z],[x,y+8,z],.41,0x967558,7,.21)
      ctx.disc(x,y+4,z,.34,8)
      for(const f of sides){
        b.rod([x,y+4,z],[x+f*2,y+8,z],.2,0xab8760,5,.1)
        b.sphere(x+f*1.7,y+9+rand()*2,z,3.2,4.2,3.6,{kind:'leaf',color:rand()<.5?0x688444:0x375d47},7,5)
      }
      if(z%50===0){
        b.rod([x,y,z+3],[x,y+6,z+3],.1,steel)
        b.box(x-s,y+6,z+3,2,.2,.4,gold)
        b.box(x,y+.51,z-3,.6,1,2.4,turquoise)
        ctx.box(x,y+.51,z-3,.6,1,2.4)
      }
      for(let i=0;i<5;i++){
        const Z=z+i*2
        b.box(s*8,level(Z)+.1,Z,.33,.32,2,i%2?stone:0x287562)
      }
    }
  }
  for(const [i,x,z] of [[8,2,-65],[9,0,-768],[10,-437,214],[11,320,638],[12,-235,89],[13,320,-91],[15,94,371]]){
    const y=level(z)
    sign(i,x,y+5,z,10)
    for(const s of sides)b.box(x+s*4,y+2.7,z-.2,.15,5.5,.15,steel)
  }
  // Zebra crossings, divided carriageways and alternating painted kerbs.
  for(let z=-240;z<1210;z+=80){
    for(let x=-880;x<900;x+=80){
      if(Math.abs(x-320)<100&&Math.abs(z-560)<90||Math.hypot(x+400,z-160)<95||
        Math.hypot(x-94,z-294)<80||Math.abs(x-320)<160&&Math.abs(z+160)<80)continue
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
  traffic(ctx,sign,map)
  finish()
  delete ctx.letters
}
