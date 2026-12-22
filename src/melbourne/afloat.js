import {Batch,STREET,WATER,crossing,steel,planks,lamp} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'

const blue={kind:'paint',color:0x1659aa},lime={kind:'stone',color:0xfff9e9}
const clay={kind:'stone',color:0xc56949},canvas={kind:'cloth',color:0xfff4d9}
const teak={kind:'wood',color:0x905736},leaf={kind:'leaf',color:0x608049}
const base=WATER+.86,rise=3.7
// +z points downstream along the straight pontoon. The quay curves independently.
const berth=crossing([382,-163],[-.19,1])
const aisle=(x,a,b)=>{
  const [u,,v]=berth.world(x,0,a),[r,,s]=berth.world(x,0,b)
  return [u,v,r,s]
}
export const terraceWalks=[aisle(0,-31,-17),aisle(0,9,31),aisle(0,-11,4)]

export function afloatRise(x,z){
  const along=(x-382)*berth.ax+(z+163)*berth.az
  const across=(x-382)*berth.az-(z+163)*berth.ax
  if(Math.abs(across)>2||Math.abs(along)>34)return 0
  return base-STREET-.15+(along> -14&&along<6?rise:0)
}

export function afloat(ctx,bank){
  const b=new Batch()
  b.push(berth.frame)
  b.push(0,base,0)
  function solid(x,y,z,w,h,d,tag='bridge',yaw=0,slope=0){
    ctx.solid(...berth.world(x,base+y,z),w,h,d,{tag,yaw:berth.yaw+yaw,slope})
  }
  function block(x,y,z,w,h,d,m){
    b.box(x,y,z,w,h,d,m)
    solid(x,y,z,w,h,d)
  }
  function rail(x,z,u,v,y=0,t=y){
    const len=Math.hypot(u-x,v-z)
    for(const h of [.43,.74,1.08])
      b.rod([x,y+h,z],[u,t+h,v],h===1.08?.064:.025,h===1.08?teak:lime,6)
    const n=Math.ceil(len/1.8)
    for(let j=0;j<=n;j++){
      const f=j/n
      b.box(x+f*(u-x),y+.54+f*(t-y),z+f*(v-z),.09,1.08,.09,lime)
    }
    solid((x+u)/2,(y+t)/2+.54,(z+v)/2,.12,1.08,len,'rail',Math.atan2(u-x,v-z),(t-y)/len)
  }
  block(0,-.65,0,16,1.3,69,steel)
  b.box(0,-.15,0,16.12,.29,69.12,lime)
  b.box(0,-.05,0,16,.12,69,planks)
  rail(7.9,-34.4,7.9,34.4)
  for(const s of [-1,1]){
    rail(-7.9,s*34.4,7.9,s*34.4)
    rail(-7.9,s*1.8,-7.9,s*34.4)
    for(let z=-32;z<=32;z+=8)b.box(s*8.07,-.46,z,.24,.85,.42,steel)
  }

  // Intersect the perpendicular gangway with the shoreline before grading it.
  let land=-8
  while(land> -24){
    const [x,,z]=berth.world(land,0,0)
    if(x<=bank(z,0))break
    land-=.05
  }
  const h=STREET-base
  b.quad([land,h,-1.8],[land,h,1.8],[-8,0,1.8],[-8,0,-1.8],teak)
  solid((land-8)/2,h/2-.13,0,3.6,.26,-8-land,'bridge',Math.PI/2,h/(land+8))
  for(const s of [-1,1]){
    rail(land,1.75*s,-8,1.75*s,h,0)
    b.rod([land,h-.12,1.75*s],[-8,-.12,1.75*s],.17,steel,6)
    block(-7.5,1.78,1.73*s,.22,3.56,.22,blue)
  }
  function sign(x,y,z,yaw,size){
    b.push(x,y,z,yaw)
    b.box(0,0,0,6*size,1.38*size,.15,blue)
    lettering(b,'AFLOAT',0,0,.09,size,lamp,.8)
    b.pop()
  }
  sign(-7.5,3.25,0,-Math.PI/2,.8)

  // Terrace above the serving bays. Open the western rail at the stair head.
  block(0,rise-.17,-4,14,.34,20,lime)
  rail(-6.9,-13.9,6.9,-13.9,rise)
  rail(-6.9,5.9,2.8,5.9,rise)
  for(const s of [-1,1]){
    rail(s*6.9,-13.9,s*6.9,5.9,rise)
    for(const z of [-13.6,-6,5.6])block(s*6.62,1.69,z,.27,3.38,.27,blue)
  }
  for(let i=0;i<20;i++){
    const top=rise*(i+1)/20
    block(4.85,top-.1,15-(i+.5)*.45,3.9,.2,.45,planks)
  }
  for(const x of [2.9,6.8])rail(x,15,x,6,0,rise)
  block(0,1.7,-7,3.4,3.4,10,lime)
  for(const s of [-1,1]){
    block(s*2.1,.54,-7,.8,1.08,10,blue)
    b.box(s*2.1,1.11,-7,1.1,.11,10.3,teak)
    for(let z=-11;z<=-3;z+=2){
      b.box(s*1.73,1.68,z,.1,1.1,1.68,steel)
      b.sphere(s*1.73,2.18,z,.07,.71,.84,steel,10,6)
      b.sphere(s*2.46,2.75,z,.17,.25,.17,lamp,6,4)
    }
  }
  sign(7.08,3.5,-5,Math.PI/2,1.2)
  function cabana(x,y,z){
    block(x,y+.39,z,1.44,.78,2.3,lime)
    for(const s of [-1,1])b.box(x+s*1.14,y+.25,z,.55,.5,2.2,blue)
    b.rod([x,y+.78,z],[x,y+3.46,z],.055,teak,6)
    const rim=i=>[x+2.14*Math.sin(i*Math.PI/6),y+2.84,z+2.14*Math.cos(i*Math.PI/6)]
    for(let j=0;j<12;j++){
      const a=rim(j),c=rim(j+1),m=j%2?blue:canvas
      b.tri([x,y+3.46,z],a,c,m)
      b.quad(a,c,[c[0],c[1]-.18,c[2]],[a[0],a[1]-.18,a[2]],m)
    }
  }
  for(const s of [-1,1]){
    for(const z of [-30,-24,-18,19,25,31])cabana(s*4.6,0,z)
    for(const z of [-10,-4,2])cabana(s*3.6,rise,z)
    for(const z of [-33,-21,16,28]){
      const x=s*6.85
      b.box(x,.41,z,.94,.82,.94,clay)
      b.rod([x,.8,z],[x,2.35,z],.09,teak,6)
      for(let j=0;j<3;j++)b.sphere(x+.42*Math.cos(j*2),2.56+j*.21,z+.42*Math.sin(j*2),.88,.81,.85,leaf,7,5)
    }
  }
  b.pop()
  b.pop()
  b.build(ctx,{name:'Afloat on the Yarra'})
}
