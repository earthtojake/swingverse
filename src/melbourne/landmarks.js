import {wharf} from './wharf.js'
// Local axes and setbacks follow the 2023 survey. Keep each podium and
// replace only the slices above it, in both the scene and its reflection.
import {elevation} from './grade.js'
import {Batch} from '../world/batch.js'
import {STREET,chamfer,edges,fins,bands,every,outline} from '../island/landmarks/kit.js'

const blue={kind:'glass',color:0x235a92},teal={kind:'glass',color:0x236579}
const gold={kind:'glass',color:0xffbb35},bronze={kind:'iron',color:0xbd6d14}
const white={kind:'zinc',color:0xe2ecf3},steel={kind:'iron',color:0x172e4b}
const light={kind:'light',color:0xffdc7d}
const southbank=[
  {name:'Eureka Tower',x:574,z:98,yaw:.5367,top:297.5,build:eureka},
  {name:'Australia 108',x:722,z:205,yaw:.4732,top:319,build:australia},
  {name:'Crown Towers',x:529,z:499,yaw:.23,top:152.5,build:crown,perch:[14,10]}
]
export const towers=[...southbank,...wharf]
export function ordinary([x,z,w,d,h,yaw]){
  // Open both banks below the custom deck of 806853.
  if(h===5.5&&yaw===.0041&&x>408&&x<524&&z>841&&z<883)return false
  // Surveyed shelters 804300, 804299 and 813000 are open platforms on
  // Bourke and Collins. Their solid extrusions block the passenger paths.
  if((x===-238.31&&z===-106.61&&h===3.5)||(x===-225.06&&z===-101.13&&h===3)||
    (x===-3.55&&z===326.6&&h===3))return false
  // The two decks of structure 800617 are open underneath.
  if(x>360&&x<510&&z>600&&z<696&&((h===11&&yaw===-.2343)||(h===5&&yaw===-.1522)))return false
  // Structure 809752 is a continuous girder deck over the river.
  if(yaw===-.2699&&h===5.5&&x>317&&x<412&&z>285&&z<350)return false
  // Bridge 817391 spans the public path along the north bank.
  if(h===9.5&&x>380&&x<410&&z> -316&&z< -280&&yaw===-.0423)return false
  // A 3 m survey strip crosses the replacement Princes Bridge ramp.
  if(h===3&&x>300&&x<350&&Math.abs(z+298)<10)return false
  // Former structure 903393 sits inside the replacement office podium.
  if(x===348.88&&z===897.74&&h===8.4)return false
  return h<40||!southbank.some(t=>Math.hypot(t.x-x,t.z-z)<32)
}

function rounded(w,d,k){
  const ring=[]
  for(let i=0;i<4;i++){
    const x=(i===0||i===3?1:-1)*(w/2-k),z=(i<2?1:-1)*(d/2-k)
    for(let j=0;j<=4;j++){
      const a=(i+j/4)*Math.PI/2
      ring.push(x+k*Math.cos(a),z+k*Math.sin(a))
    }
  }
  return ring
}

function model(ctx,t){
  const b=new Batch(),c=Math.cos(t.yaw),s=Math.sin(t.yaw)
  const baseY=STREET+elevation(t.x,t.z)
  b.push(t.x,baseY,t.z,t.yaw)
  function solid(x,y,z,w,h,d,angle=0){
    ctx.solid(t.x+c*x+s*z,baseY+y,t.z-s*x+c*z,w,h,d,{yaw:t.yaw+angle})
  }
  // A pair of overlapping boxes leaves the clipped corners free to swing past.
  function tier(z,w,d,base,top,k,glass,trim,{pitch,vertical=true}={}){
    const ring=(glass===teal||pitch)?rounded(w,d,k):chamfer(0,z,w/2,d/2,k)
    const mid=(base+top)/2,h=top-base
    solid(0,mid,z,w-2*k,h,d)
    solid(0,mid,z,w,h,d-2*k)
    edges(b,ring,(b,len,i)=>{
      b.quad([-len/2,base,0],[len/2,base,0],[len/2,top,0],[-len/2,top,0],glass)
      if(len>6&&i%2===0)for(let y=base+6;y<top-3;y+=15){
        const x=(Math.floor(y*11)%7-3)*len/9
        b.box(x,y,.04,Math.min(2,len/5),1.85,.05,light)
      }
    })
    for(let i=0;i<ring.length;i+=2){
      const j=(i+2)%ring.length
      b.tri([0,top,z],[ring[j],top,ring[j+1]],[ring[i],top,ring[i+1]],steel)
    }
    if(vertical)fins(b,ring,base,top,glass===gold?bronze:steel,{step:2.8,w:.14,d:.14})
    bands(b,ring,every(base,top,pitch??3.15),trim,{h:pitch ? .46 : .32,d:pitch ? .33 : .19})
    outline(b,ring,top,white,.24)
    return ring
  }
  t.build(b,tier,solid)
  b.pop()
  b.build(ctx,{name:t.name})
}

// Survey 816936. The long oval sits on the retained podium and the
// rectangular service core rises above the roof on the south-west side.
function crown(b,tier,solid){
  const stone={kind:'stone',color:0xd8c4a0},pane={kind:'glass',color:0x497b82}
  const brass={kind:'iron',color:0xaf8853}
  const oval=[]
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24
    oval.push(34*Math.cos(a),13.5*Math.sin(a))
  }
  const roof=141.5
  edges(b,oval,(b,len,i)=>{
    const u=len/2
    b.quad([-u,19,0],[u,19,0],[u,roof,0],[-u,roof,0],pane)
    b.box(-u,80.25,.09,.17,122.5,.24,brass)
    for(let j=0;j<35;j++){
      const y=20+j*3.46
      b.quad([-u,y,.05],[u,y,.05],[u,y+.65,.05],[-u,y+.65,.05],stone)
      if((j*17+i*7)%23===0)b.box(0,y+1.88,.07,len*.67,1.7,.08,light)
    }
    if(i%12===0)b.box(-u,80,.22,.94,122,.66,stone)
  })
  for(let i=0;i<48;i+=2){
    const j=(i+2)%96
    for(const k of [i,i+48]){
      const v=(k+2)%96
      b.tri([0,roof,0],[oval[v],roof,oval[v+1]],[oval[k],roof,oval[k+1]],steel)
    }
    // Opposite sections of the ellipse have equal width.
    const z=(oval[i+1]+oval[j+1])/2
    if(i<24)solid(0,80.25,0,68*Math.cos((i+1)*Math.PI/48),122.5,z*2)
  }
  bands(b,oval,[22,120,138.6,141],stone,{h:.88,d:.43})
  outline(b,oval,141.5,light,.15)
  for(const side of [-1,1]){
    b.box(side*17,143,0,18,3,10,brass)
    solid(side*17,143,0,18,3,10)
    for(let i=-3;i<=3;i++)b.box(side*17+2*i,144.6,0,.78,.2,8,steel)
  }
  b.box(14,85.75,10,11,133.5,20,stone)
  solid(14,85.75,10,11,133.5,20)
  for(const y of [117,139,144,150,152])b.box(14,y,10,11.4,.48,20.4,brass)
  for(const x of [10,12,14,16,18])b.box(x,85,20.1,.35,130,.29,steel)
}

function eureka(b,tier,solid){
  tier(0,52,25,22,265,3,blue,steel)
  for(const sign of [-1,1]){
    const h=sign<0?207:178.5
    const wing=tier(sign*18.5,48,13,23,h,3,blue,white)
    bands(b,wing,every(23,h,12.6),white,{h:1.05,d:.52})
    // White vertical trim extending to the shoulders of the tower.
    for(const x of [-24,24])b.box(x,(h+23)/2,sign*14,1.1,h-23,2,white)
    b.box(sign*26.2,144,0,.8,242,2.5,white)
    for(const y of [58,101,144,187,230])b.box(sign*26.2,y,0,.9,2.1,19,white)
  }
  tier(0,52,25,265,291.5,3,gold,bronze)
  tier(0,44,23,291.5,297.5,2,gold,bronze)
  for(const x of [-1,1]){
    b.box(x*26.32,271,3,.7,41,3.3,{kind:'paint',color:0xf31d24})
    b.box(x*22.25,294.5,3,.55,6,3.3,{kind:'paint',color:0xf31d24})
  }
  // The Edge, a projecting glass room on the observation floor.
  b.box(-27.5,285,-4,3,3.2,3.3,teal)
  solid(-27.5,285,-4,3,3.2,3.3)
  for(const y of [283.4,286.6])b.box(-27.5,y,-4,3.2,.18,3.5,white)
}

function australia(b,tier,solid){
  const lower=tier(0,41,46,29,268.5,6,teal,steel)
  const upper=tier(0,41,21,268.5,319,5,teal,steel)
  for(const [ring,base,top] of [[lower,30,268],[upper,269,319]]){
    bands(b,ring,every(base,top,9.45),0x87a4ad,{h:.38,d:.26})
    outline(b,ring,top,light,.28)
  }
  for(const sign of [-1,1]){
    for(const z of [-4,4])b.box(sign*20.72,174,z,.46,289,.68,0x82afbb)
    for(const z of [-15,15])b.box(sign*20.72,149,z,.46,238,.68,0x82afbb)
  }
  // Folded gold faces above and below a recessed two-level sky lobby.
  // Alternate long projecting tips with valleys against the glass.
  const ring=[]
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,r=i%2?1.24:1.42
    ring.push([22*r*Math.cos(a),24*r*Math.sin(a)])
  }
  for(let i=0;i<16;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%16]
    const a=i*Math.PI/8,r=(i+1)*Math.PI/8
    for(const s of [-1,1]){
      const p=[x,210+s*3,z],q=[u,210+s*3,v]
      const m=[22*Math.cos(a),210+s*(i%2?8:5),24*Math.sin(a)]
      const n=[22*Math.cos(r),210+s*(i%2?5:8),24*Math.sin(r)]
      b.tri(p,q,m,i%2?0xffa20d:0xffdf63)
      b.tri(q,n,m,i%2?0xffc327:0xf09115)
      b.rod(m,n,.23,light,5)
      b.rod(p,q,.22,light,5)
      b.rod(p,m,.18,bronze,4)
    }
    if(i%4===0||i%4===3)b.quad([x,207,z],[u,207,v],[u,213,v],[x,213,z],steel)
    if(i%4===1||i%4===2){
      b.quad([x,206,z],[u,206,v],[u,214,v],[x,214,z],0xfbb43d)
    }
    for(let j=0;j<6;j++)b.box(x+(u-x)*j/6,210,z+(v-z)*j/6,.32,6,.32,gold)
    solid((x+u)/2,210,(z+v)/2,Math.hypot(u-x,v-z),6,1,Math.atan2(z-v,u-x))
  }
}

export function landmarks(ctx){
  for(const t of towers)model(ctx,t)
}
