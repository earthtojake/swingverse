import {Batch,rng} from './batch.js'
import {street,level,places} from './layout.js'
import {skin} from './surface.js'
import {block} from './facades.js'
import {plane} from './plane.js'
import {height} from './alborz.js'

const sides=[-1,1],stone=0xe6dac4,pale=0xf0e8d8,brick=0xc27a4c,dark=0x2c2f38
const tile={color:0x138fa0,kind:'ceramic'},cobalt={color:0x1f4fa8,kind:'ceramic'},gold={color:0xe0b04a,kind:'ceramic'}
const glass={color:0x35566a,kind:'glass'},lamp={color:0xffd08a,kind:'light',glow:1}

// A pointed Persian arch: [x,y] from the left springing to the right.
function arch(w,h,n=12){
  const out=[]
  for(let i=0;i<=n;i++){
    const t=i/n*2-1
    out.push([t*w/2,h*(1-Math.abs(t)**2.4)**.62])
  }
  return out
}
// A wall panel with a pointed opening, drawn as strips above the curve.
function portal(b,x,y,z,w,h,open,spring,rise,style,back,depth=.5){
  const curve=arch(open,rise)
  for(const s of sides)b.box(x+s*(w+open)/4,y+h/2,z,(w-open)/2,h,depth,style)
  for(let i=1;i<curve.length;i++){
    const [a,p]=curve[i-1],[c,q]=curve[i]
    b.quad([x+a,y+spring+p,z+depth/2],[x+c,y+spring+q,z+depth/2],[x+c,y+h,z+depth/2],[x+a,y+h,z+depth/2],style)
    b.quad([x+c,y+spring+q,z-depth/2],[x+a,y+spring+p,z-depth/2],[x+a,y+h,z-depth/2],[x+c,y+h,z-depth/2],style)
    b.quad([x+a,y+spring+p,z-depth/2],[x+c,y+spring+q,z-depth/2],[x+c,y+spring+q,z+depth/2],[x+a,y+spring+p,z+depth/2],gold)
  }
  if(back)b.box(x,y+(spring+rise)/2,z-depth*.42,open,spring+rise,.08,back)
}
function lattice(b,x,y,z,w,h){
  // Banding of small star tiles in two blues.
  const n=Math.max(2,Math.round(w/1.1))
  b.box(x,y,z,w,h,.10,cobalt)
  for(let i=0;i<n;i++){
    const X=x+(i+.5-n/2)*w/n
    b.quad([X-.38,y,z+.06],[X,y-.38,z+.06],[X+.38,y,z+.06],[X,y+.38,z+.06],i%2?gold:tile)
  }
}

function theatre(ctx,b,[x,z]){
  // Teatr-e Shahr: a round hall inside a ring of slender flared columns.
  const y=street
  for(let i=0;i<3;i++)b.rod([x,y+i*.32,z],[x,y+(i+1)*.32,z],27-i*.9,0xc9beac,72)
  ctx.solid(x,y+.48,z,52,.96,52,{r:26,grip:false})
  b.rod([x,y+.9,z],[x,y+11.2,z],16.4,0xc89b6c,72)
  b.rod([x,y+13,z],[x,y+17,z],13.5,0xd8c4a2,72)
  b.rod([x,y+17,z],[x,y+17.6,z],14.1,stone,72)
  ctx.solid(x,y+6,z,33,12,33,{r:16.5})
  ctx.solid(x,y+15.3,z,27.4,4.6,27.4,{r:13.7})
  for(let i=0;i<36;i++){
    const a=i*Math.PI/18,p=(r,h)=>[x+r*Math.sin(a),y+h,z+r*Math.cos(a)]
    b.rod(p(22.6,.95),p(22.6,8.4),.30,pale,12,.24)
    b.rod(p(22.6,8.4),p(23.0,11.1),.24,pale,12,1.35)
    ctx.disc(...[p(22.6,4)[0],y+5,p(22.6,4)[2]],.32,9)
    b.push(x+16.46*Math.sin(a),0,z+16.46*Math.cos(a),a)
    if(i%3)b.box(0,y+4.6,0,1.9,6.4,.14,i%2?tile:cobalt)
    else b.box(0,y+3.2,0,2.1,4.5,.14,glass)
    b.box(0,y+9.4,0,2.75,1.1,.16,i%2?gold:tile)
    b.pop()
    b.push(x+24.1*Math.sin(a),0,z+24.1*Math.cos(a),a)
    b.box(0,y+12.1,0,4.25,1.7,.24,pale)
    b.box(0,y+12.1,.14,3.1,.8,.10,i%2?tile:cobalt)
    b.pop()
  }
  b.rod([x,y+11.1,z],[x,y+13,z],24,stone,72)
  b.rod([x,y+11.05,z],[x,y+11.1,z],22,lamp,72)
  ctx.solid(x,y+12.05,z,48,1.9,48,{r:24})
  ctx.light(x,y+8,z+20,20,0xffc27a,.9)
}

function university(ctx,b,[x,z],rand){
  // Tehran University's concrete gateway: tall piers opening like pages.
  const y=street,front=z+26
  for(const [i,px,h,reach] of [[0,-17,8.4,4.2],[1,-8.6,10.2,4.4],[2,0,13.6,4.2],[3,8.6,10.2,4.4],[4,17,8.4,4.2]]){
    for(const s of sides){
      const rows=[]
      for(let k=0;k<=14;k++){
        const t=k/14,out=.42+reach*t**3.1,d=.75+1.5*t*t
        rows.push([[px+s*out,y+h*t,front+d],[px+s*(out-.5*(1-t*.5)),y+h*t+.32*t,front+d*.35],
          [px+s*(out-.5*(1-t*.5)),y+h*t+.32*t,front-d*.35],[px+s*out,y+h*t,front-d]])
      }
      skin(b,s>0?rows:rows.map(r=>r.slice().reverse()),{color:i===2?0xe0dcd2:0xd3cec3,kind:'stone'})
    }
    b.box(px,y+h*.5,front,.84,h,1.5,{color:0xc9c4b8,kind:'stone'})
    b.box(px,y+h+.1,front,2*reach+.8,.34,4.4,{color:0xe0dcd2,kind:'stone'})
    ctx.solid(px,y+h/2,front,1,h,1.6)
    ctx.solid(px,y+h-.05,front,2*reach+.8,.7,4.4)
  }
  for(const s of sides)for(let i=0;i<22;i++)b.box(s*(22.5+i*.42),y+1.4,front,.05,2.8,.05,dark)
  // Faculty of Medicine behind an avenue of planes.
  for(const s of sides)for(let i=0;i<4;i++)plane(ctx.grove.trunks,ctx.grove.crowns,s*9,street,z+16-i*11,rand,.9)
}

function shams(ctx,b,[x,z],rand){
  // Shams-ol-Emareh, the twin pavilion towers of Golestan Palace.
  const y=street,front=z-6
  b.box(x,y+7,front-8,40,14,14,{color:0xd9b27c,kind:'brick'})
  ctx.solid(x,y+7,front-8,40,14,14)
  for(let i=-3;i<=3;i++){
    if(!i)continue
    for(const f of [0,1]){
      portal(b,x+i*5.4,y+f*6.9,front-.8,4.9,6.4,3.1,3.0,2.1,{color:f?0xe6cfa0:0xdcb986,kind:'ceramic'},f?glass:tile)
      lattice(b,x+i*5.4,y+6.55+f*6.9,front-.45,4.9,.7)
    }
  }
  portal(b,x,y,front-.5,6.2,14,4.6,7.2,4.2,cobalt,glass,1)
  lattice(b,x,y+13.1,front+.06,6,1.2)
  b.box(x,y+14.3,front-8,41,.6,15,pale)
  for(const s of sides){
    const tx=x+s*8.5
    b.box(tx,y+20,front-7,8.6,11.4,8.6,{color:0xe3c793,kind:'brick'})
    ctx.solid(tx,y+20,front-7,8.6,11.4,8.6)
    for(let k=0;k<4;k++){
      b.push(tx,0,front-7,k*Math.PI/2)
      for(const f of [0,1]){
        portal(b,-1.9,y+14.8+f*5.3,4.4,3.4,4.6,2.1,2.0,1.5,f?cobalt:tile,glass,.3)
        portal(b,1.9,y+14.8+f*5.3,4.4,3.4,4.6,2.1,2.0,1.5,f?cobalt:tile,glass,.3)
      }
      lattice(b,0,y+25.2,4.42,8.2,.8)
      b.pop()
    }
    b.box(tx,y+25.9,front-7,9.6,.4,9.6,pale)
    // Open belvedere with a swept roof.
    for(const a of sides)for(const c of sides)b.rod([tx+a*3,y+26,front-7+c*3],[tx+a*3,y+29.6,front-7+c*3],.24,pale,10)
    const ring=(r,h)=>Array.from({length:33},(_,j)=>[tx+r*Math.sin(-j*Math.PI/16),y+h,front-7+r*Math.cos(-j*Math.PI/16)])
    skin(b,[ring(5.6,29.5),ring(4.4,30.1),ring(3,31.2),ring(1.5,33),ring(.2,35)],{color:0x2f7f78,kind:'ceramic'})
    ctx.solid(tx,y+30,front-7,8,1.2,8)
  }
  // Square clock turret between the towers.
  b.box(x,y+18,front-7,4,7,4,{color:0xe3c793,kind:'brick'})
  b.rod([x,y+19.5,front-4.95],[x,y+19.5,front-4.85],1.35,pale,28)
  b.beam([x,y+19.5,front-4.8],[x,y+20.5,front-4.8],.10,.04,dark)
  b.beam([x,y+19.5,front-4.8],[x+.6,y+19.2,front-4.8],.12,.04,dark)
  ctx.solid(x,y+18,front-7,4,7,4)
  // Long reflecting pool and garden court.
  b.box(x,y+.22,z+14,9,.44,26,pale)
  b.box(x,y+.40,z+14,8,.12,25,{color:0x1f7d8e,kind:'glass'})
  ctx.solid(x,y+.22,z+14,9,.46,26,{grip:false})
  for(const s of sides){
    b.box(x+s*13,y+.04,z+14,14,.08,27,0x4f7038)
    for(let i=0;i<3;i++)plane(ctx.grove.trunks,ctx.grove.crowns,x+s*13,street,z+5+i*9,rand,.72)
  }
}

function garden(ctx,b,[x,z]){
  // Sardar-e Bagh-e Melli: a broad tiled gate with a pavilion above it.
  const y=street,wall={color:0xcb8f56,kind:'brick'}
  portal(b,x,y,z,12,15,8,6.2,4.6,wall,null,7)
  for(const s of sides){
    portal(b,x+s*10.5,y,z,9,11,3.6,3.6,2.4,wall,null,6)
    lattice(b,x+s*10.5,y+9.6,z+3.05,8.6,1.5)
    b.push(x+s*10.5,0,z,Math.PI);lattice(b,0,y+9.6,3.05,8.6,1.5);b.pop()
    for(const f of sides){
      ctx.solid(x+s*(4+1),y+7.5,z,2,15,7)
      b.rod([x+s*(10.5+f*3.6),y,z+3.3],[x+s*(10.5+f*3.6),y+10.8,z+3.3],.52,pale,16)
    }
    ctx.solid(x+s*7.4,y+5.5,z,2.7,11,6);ctx.solid(x+s*13.6,y+5.5,z,2.7,11,6)
    ctx.solid(x+s*10.5,y+9,z,9,4,6)
  }
  ctx.solid(x,y+13,z,12,4,7)
  for(const f of [0,Math.PI]){
    b.push(x,0,z,f);lattice(b,0,y+13.4,3.56,11.4,2.2);b.pop()
  }
  b.box(x,y+15.3,z,13.4,.6,8.2,pale)
  for(let i=0;i<6;i++)for(const f of sides)b.rod([x-5+i*2,y+15.6,z+f*2.6],[x-5+i*2,y+19.4,z+f*2.6],.2,pale,10)
  b.box(x,y+17.4,z,8,3.6,3.4,tile)
  b.box(x,y+19.7,z,12.6,.5,7.2,pale)
  b.beam([x-6.2,y+20.6,z],[x+6.2,y+20.6,z],7,1.5,{color:0x2f7f78,kind:'ceramic'},[0,0,1])
  ctx.solid(x,y+17.8,z,12,5,6)
}

function parliament(ctx,b,[x,z]){
  // The Baharestan pyramid with its glazed ribs.
  const y=street,R=33,H=36
  b.box(x,y+2.2,z,56,4.4,56,{color:0xd9d2c2,kind:'stone'})
  ctx.solid(x,y+2.2,z,56,4.4,56)
  const at=(k,h,r=R)=>[x+r*(1-h/H)*Math.sin(k*2*Math.PI/3),y+4.4+h,z+r*(1-h/H)*Math.cos(k*2*Math.PI/3)]
  for(let k=0;k<3;k++)for(let i=0;i<12;i++){
    const lo=i*3,hi=i*3+3
    b.quad(at(k,lo),at(k+1,lo),at(k+1,lo+2.1),at(k,lo+2.1),{color:pale,kind:'stone'})
    b.quad(at(k,lo+2.1,R-.4),at(k+1,lo+2.1,R-.4),at(k+1,hi,R-.4),at(k,hi,R-.4),i%3===1?lamp:glass)
  }
  for(let i=0;i<16;i++){
    const h=i*H/16,r=R*.62*(1-h/H)+.5
    ctx.solid(x,y+4.4+h+H/32,z,2*r,H/16,2*r,{r})
  }
}

function mosalla(ctx,b,[x,z]){
  // Imam Khomeini Mosalla: a monumental iwan between two tall minarets.
  const y=street,wall={color:0xd9a869,kind:'brick'}
  portal(b,x,y,z+16,34,46,22,24,14,wall,tile,5)
  ctx.solid(x-14,y+23,z+16,6,46,5);ctx.solid(x+14,y+23,z+16,6,46,5);ctx.solid(x,y+42,z+16,34,8,5)
  ctx.solid(x,y+19,z+14.2,22,38,1)
  lattice(b,x,y+43,z+18.6,32,3)
  for(const s of sides)for(let i=0;i<9;i++)lattice(b,x+s*14,y+3+i*4.4,z+18.6,4.4,2.2)
  b.box(x,y+14,z-6,52,28,36,wall)
  ctx.solid(x,y+14,z-6,52,28,36)
  for(let i=-3;i<=3;i++)for(const s of sides){
    b.push(x+s*26,0,z-6+i*5,s*Math.PI/2)
    portal(b,0,y+2,.3,4.6,22,3,12,5,cobalt,glass,.5)
    b.pop()
  }
  const ring=(r,h)=>Array.from({length:49},(_,j)=>[x+r*Math.sin(-j*Math.PI/24),y+h,z-6+r*Math.cos(-j*Math.PI/24)])
  b.rod([x,y+28,z-6],[x,y+33,z-6],14,tile,48)
  const dome=[]
  for(let i=0;i<=16;i++){const t=i/16;dome.push(ring(15*Math.cos(t*Math.PI/2)**.72*(1+.06*Math.sin(t*3)),33+19*Math.sin(t*Math.PI/2)**1.05))}
  skin(b,dome,(i,j)=>(i+j)%6<1?gold:i%5===2?cobalt:tile)
  b.rod([x,y+52,z-6],[x,y+57,z-6],.3,{color:0xe0b04a,kind:'iron'},10,.05)
  for(let i=0;i<9;i++){
    const r=15*Math.sqrt(1-((i+.5)/9)**2)
    ctx.solid(x,y+29+i*2.55,z-6,2*r,2.6,2*r,{r})
  }
  for(const s of sides){
    const mx=x+s*22
    b.rod([mx,y,z+16],[mx,y+78,z+16],3.1,wall,28,2.3)
    for(let i=1;i<12;i++)b.rod([mx,y+i*6.2,z+16],[mx,y+i*6.2+1.3,z+16],3.2-i*.063,i%2?tile:cobalt,28)
    b.rod([mx,y+78,z+16],[mx,y+80,z+16],2.3,gold,28,4)
    b.rod([mx,y+80,z+16],[mx,y+86,z+16],1.7,pale,20)
    b.rod([mx,y+86,z+16],[mx,y+94,z+16],2.5,tile,28,.1)
    ctx.solid(mx,y+40,z+16,5.4,80,5.4,{r:2.7})
    ctx.solid(mx,y+84,z+16,4,8,4,{r:2})
  }
}

function towers(ctx,b,shells){
  // Eskan's three residential towers where Mirdamad meets Valiasr.
  {
    const [x,z]=places.eskan,y=level(z)
    for(const [dx,dz] of [[-17,-13],[17,-13],[0,16]]){
      const h=95+dx*.4+dz*.3,X=x+dx,Z=z+dz,g=level(Z)
      block(shells,'fins',0xe4c9a0,X,Z,17,19,g-3,g+h,g)
      block(shells,'stone',0xe4c9a0,X,Z,21,11,g-3,g+h-7,g)
      for(const s of sides)for(const f of sides)b.box(X+s*8.6,g+h/2,Z+f*9.6,1.1,h,1.1,{color:0xd3b283,kind:'stone'})
      b.box(X,g+h+.6,Z,18,1.2,20,0xb99a70)
      b.box(X,g+h-6.6,Z,21,.8,11,0xb99a70)
      b.box(X,g+h+3,Z,8,4,8,0xa88b66)
      ctx.solid(X,g+h/2-1,Z,17.6,h+2,19.6)
      ctx.solid(X,g+h/2-5,Z,21,h-4,11)
    }
    b.box(x,y+3.6,z,58,7.2,56,{color:0xd8bf98,kind:'stone'})
    ctx.solid(x,y+2,z,58,10.4,56)
  }
  {
    // Central Bank headquarters, blue glass drawn in toward the crown.
    const [x,z]=places.bank,y=level(z)
    let h=0
    for(const [w,to] of [[40,14],[31,118],[27,146],[21,166]]){
      block(shells,'curtain',0x4a86c4,x,z,w,w,y+h-(h?0:3),y+to,y)
      ctx.solid(x,y+(h+to)/2-(h?0:1.5),z,w,to-h+(h?0:3),w)
      b.box(x,y+to+.2,z,w+.5,.5,w+.5,0xd7e2ec)
      h=to
    }
    for(const s of sides)for(const f of sides)b.box(x+s*15.7,y+66,z+f*15.7,1.4,104,1.4,0xe8edf0)
    b.rod([x,y+166,z],[x,y+196,z],.7,0xd7e2ec,12,.1)
    for(const f of [0,1,2,3]){b.push(x,0,z,f*Math.PI/2);b.box(0,y+163.6,10.62,20,.5,.12,lamp);b.pop()}
  }
  {
    // Sepehr Tower of Bank Saderat over Somayeh Street.
    const [x,z]=places.sepehr,y=level(z)
    block(shells,'shop',0x8d8078,x,z,44,40,y-3,y+4.2,y)
    b.box(x,y+4.4,z,45,.5,41,0x9a8c80)
    ctx.solid(x,y+.6,z,44,7.4,40)
    for(let k=0;k<3;k++){
      const a=k*2*Math.PI/3,c=Math.cos(a),s=Math.sin(a)
      shells.push(x,0,z,a);b.push(x,0,z,a)
      block(shells,'ribbon',0xc8a88c,0,8.5,13,17,y+4.5,y+139,y)
      for(const q of sides)for(const f of sides)b.box(q*6.4,y+72,8.5+f*8.4,.9,136,.9,{color:0x8a5a45,kind:'stone'})
      b.box(0,y+139.3,8.5,14,.7,17.6,0x8a5a45)
      shells.pop();b.pop()
      ctx.solid(x+8.5*s,y+72,z+8.5*c,13.4,135,17,{yaw:a})
    }
    b.rod([x,y+139,z],[x,y+148,z],6,0xb79a86,32)
    ctx.solid(x,y+143,z,12,9,12,{r:6})
    b.rod([x,y+148,z],[x,y+182,z],.8,0xc8402f,12,.12)
  }
}

function enghelab(ctx,b,[x,z]){
  // Revolution Square's round garden and its ring of plaques.
  const y=street
  b.rod([x,y,z],[x,y+.45,z],15,pale,64)
  b.rod([x,y+.45,z],[x,y+.62,z],14.3,0x55783a,64)
  b.rod([x,y+.6,z],[x,y+1.5,z],5.4,tile,48,4.6)
  b.rod([x,y+1.5,z],[x,y+1.6,z],4.3,{color:0x1f7d8e,kind:'glass'},48)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,at=(r,h)=>[x+r*Math.sin(a),y+h,z+r*Math.cos(a)]
    b.beam(at(3.4,1.4),at(2.2,9),.5,1.1,pale)
    b.beam(at(2.2,9),at(.2,13),.5,1.1,pale)
    b.sphere(...at(10.8,1),1.1,.8,1.1,{color:i%2?0xb8323d:0xe6a13a,kind:'leaf'},10,6)
  }
  ctx.solid(x,y+.3,z,30,.6,30,{r:15,grip:false})
  ctx.solid(x,y+6,z,5,12,5,{r:2.5})
}

function telecabin(ctx){
  // Tochal's gondola climbs from the edge of the city to the snow line.
  const b=new Batch(),from=[150,level(-1010),-1010],line=[]
  const ground=(x,z)=>z>-1400?level(z):height(x,z)
  for(let i=0;i<=8;i++){
    const z=-1010-i*150,x=150+i*9
    line.push([x,ground(x,z)+24+i*2,z])
    b.rod([x,ground(x,z)-6,z],[x,line[i][1]+1,z],1.3,0xd7dadd,14,.6)
    b.box(x,line[i][1]+1,z,9,.7,.8,0xc8402f)
  }
  for(const s of sides)for(let i=1;i<line.length;i++){
    const p=line[i-1],q=line[i],points=[]
    for(let k=0;k<=8;k++){const t=k/8;points.push([p[0]+(q[0]-p[0])*t+s*4,p[1]+(q[1]-p[1])*t-6*4*t*(1-t)*.5,p[2]+(q[2]-p[2])*t])}
    b.line(points,.11,dark,5)
  }
  b.box(from[0],from[1]+7,from[2]+4,26,14,20,{color:0xe9e4da,kind:'stone'})
  b.box(from[0],from[1]+9,from[2]+14.1,22,7,.2,glass)
  b.box(from[0],from[1]+14.4,from[2]+4,29,.8,23,0xc8402f)
  ctx.solid(from[0],from[1]+7,from[2]+4,26,14,20)
  b.build(ctx,{name:'Tochal telecabin',shadow:false})
  const cars=[]
  for(let i=0;i<22;i++){
    const c=new Batch(),color=[0xd83a34,0xf0b429,0x2c7fb8][i%3]
    c.rod([0,0,0],[0,-1.6,0],.08,dark,8)
    c.box(0,-2.9,0,2,2.4,2.4,{color,kind:'paint'})
    c.box(0,-2.6,0,2.06,1.1,2.46,glass)
    c.box(0,-1.62,0,2.1,.16,2.5,0xe9e4da)
    cars.push(c.build(ctx,{dynamic:true,name:'Gondola'}))
  }
  ctx.tick(t=>cars.forEach((mesh,i)=>{
    const s=i%2?1:-1,run=((t*.011+i/22)%1+1)%1,f=(s>0?run:1-run)*(line.length-1)
    const k=Math.min(line.length-2,Math.floor(f)),u=f-k,p=line[k],q=line[k+1]
    mesh.position.set(p[0]+(q[0]-p[0])*u+s*4,p[1]+(q[1]-p[1])*u-12*u*(1-u),p[2]+(q[2]-p[2])*u)
    mesh.rotation.z=.05*Math.sin(t*1.3+i)
  }))
}

export function landmarks(ctx,finish){
  const rand=rng(1353),shells=new Batch()
  for(const [name,draw,at] of [
    ['City Theatre',theatre,places.theatre],['Golestan Palace',shams,places.golestan],
    ['National Garden gate',garden,places.melli],['Parliament',parliament,places.majlis],
    ['Mosalla',mosalla,places.mosalla],['Enghelab Square',enghelab,places.enghelab]
  ]){
    const b=new Batch()
    draw(ctx,b,at,rand)
    b.build(ctx,{name})
  }
  {
    const b=new Batch(),[x,z]=places.university
    // The gate is drawn about its own axis, then moved onto the avenue.
    const shifted={...ctx,solid:(X,...rest)=>ctx.solid(X+x,...rest),
      grove:{trunks:ctx.grove.trunks,crowns:ctx.grove.crowns}}
    b.push(x,0,0)
    const trees=ctx.grove
    shifted.grove={trunks:q=>({rod:(a,c,...r)=>trees.trunks(q).rod([a[0]+x,a[1],a[2]],[c[0]+x,c[1],c[2]],...r)}),crowns:q=>{
      const g=trees.crowns(q)
      return {_reserve:g._reserve.bind(g),_normal:g._normal.bind(g),_face:g._face.bind(g),get _count(){return g._count},
        _vertex(p,u,v){p.x+=x;g._vertex(p,u,v)}}
    }}
    university(shifted,b,[0,z],rand)
    b.pop()
    block(shells,'stone',0xdccfb6,x,z-18,46,15,street-2,street+18,street)
    b.box(x,street+18.3,z-18,47,.7,16,0xcfc3ab)
    for(let i=-4;i<=4;i++)b.box(x+i*2.6,street+8,z-9.6,.9,16,1.6,{color:0xe6dcc8,kind:'stone'})
    b.box(x,street+16.4,z-9.4,24,1.2,2.4,{color:0xe6dcc8,kind:'stone'})
    ctx.solid(x,street+8.3,z-18,46,20.6,15)
    b.build(ctx,{name:'University of Tehran'})
  }
  const b=new Batch()
  towers(ctx,b,shells)
  b.build(ctx,{name:'Eskan, Central Bank and Sepehr'})
  shells.build(ctx,{name:'Landmark facades',...finish})
  telecabin(ctx)
}
