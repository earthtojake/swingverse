// La Trobe Reading Room. A straightened stair connects the Swanston
// portico to the first floor. All distances are metres above the street.
import {ngon,edges} from '../island/landmarks/kit.js'
import {both,brass,iron,inset,lettering,milk} from '../world/bridge/landing/relief.js'

const x=-634.5,z=-402,floor=8.7,span=114*.3048
const cream={kind:'stone',color:0xffebcd},stone={kind:'stone',color:0xd5b78d}
const oak={kind:'wood',color:0xb67742},walnut={kind:'wood',color:0x573023}
const lino={kind:'paint',color:0x985d44},green={kind:'ceramic',color:0x088153}
const glow={kind:'light',color:0xffefbf},sky={kind:'light',color:0xc3e1ef}
const books=[0x504946,0x804348,0x42455d,0x316058,0x965644,0xb09365]

function desk(b,low){
  b.box(0,.81,9.5,1.57,.11,9.6,oak)
  b.box(0,.95,9.5,.09,.22,9.6,walnut)
  for(let i=0;i<8;i++){
    const v=5.3+1.2*i
    if(i%2===0)b.box(0,.41,v-.53,1.31,.82,.12,walnut)
    b.rod([0,1,v],[0,1.45,v],.035,brass,6)
    b.box(0,1.43,v,.57,.18,.39,green)
    b.box(0,1.33,v,.51,.05,.34,glow)
    for(const s of both){
      b.box(s*1.09,.48,v,.49,.09,.51,oak)
      b.box(s*1.32,.75,v,.08,.55,.46,walnut)
      if(low)continue
      for(const a of both)for(const c of both)
        b.box(s*1.09+.19*a,.24,v+c*.19,.053,.48,.053,walnut)
      if((i+s)%3===0)b.box(s*.43,.88,v,.42,.04,.55,milk,.13*i)
    }
  }
}

function galleries(b,low){
  const radius=span/2/Math.cos(Math.PI/8)
  const oct=ngon(0,0,radius,8,Math.PI/8)
  edges(b,oct,(b,len)=>{
    // +Z in the edge frame faces out. Leave a 7 m central
    // opening at every bay, with one through door to the foyer.
    for(const s of both){
      b.box(s*(len+7)/4,2.5,-.11,(len-7)/2,5,.22,walnut)
      for(let i=0;i<8;i++){
        const u=s*(3.74+i*.44)
        b.box(u,2.25,-.24,.39,4.16,.08,books[i%6])
      }
      for(let j=0;j<10;j++)b.box(s*5.34,.31+j*.44,-.33,3.68,.07,.31,oak)
    }
    for(let j=0;j<4;j++){
      const y=5+j*3.78
      b.box(0,y,-.35,len,.55,.95,cream)
      b.box(0,y+.97,-.76,len,.11,.12,walnut)
      for(let k=-10;k<=10;k+=low?2:1)b.box(k*len/21,y+.57,-.76,.06,.85,.07,iron)
      for(let k=-2;k<2;k++){
        const u=(k+.5)*len/5
        inset(b,u,y+1.92,-.04,2.28,2.81,walnut)
        inset(b,u,y+1.92,-.06,2.06,2.58,j===3?sky:0x405062)
        if(!low){
          b.box(u,y+1.92,-.09,.085,2.58,.075,cream)
          b.box(u,y+2.47,-.09,2.06,.08,.075,cream)
          b.box(u,y+.59,-.17,2.4,.14,.4,cream)
        }
      }
      for(let k=-2;k<=2;k++){
        b.box(k*len/5,y+1.89,-.08,.39,3.78,.37,cream)
        inset(b,k*len/5,y+2,-.3,.22,2.65,stone)
      }
    }
    b.box(0,20.26,-.15,len,.62,.42,cream)
    b.box(0,19.65,-.22,len,.14,.58,brass)
  })
  // Luminous internal skylight within the stepped metal exterior.
  const levels=[[20.7,radius],[25.25,16.6],[29.6,11.65],[31.25,4.54],[34.74,3.7]]
  for(let i=1;i<levels.length;i++){
    const [y,r]=levels[i-1],[h,t]=levels[i]
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4-Math.PI/8
      function point(l,d,f){
        return [d*(Math.sin(a)*(1-f)+Math.sin(a+Math.PI/4)*f),l,
          d*(Math.cos(a)*(1-f)+Math.cos(a+Math.PI/4)*f)]
      }
      const p=f=>point(y,r,f),q=f=>point(h,t,f)
      b.quad(p(0),p(1),q(1),q(0),i===4?cream:sky)
      b.rod(p(0),p(1),.16,cream,6)
      for(let j=0;j<6;j++)b.rod(p(j/6),q(j/6),j?.06:.29,j?iron:cream,6)
    }
  }
  b.rod([0,34.68,0],[0,34.75,0],3.82,glow,8)
}

export function readingRoom(b,block,solid,low,interior){
  // Return the recessed Swanston frontage to the stairwell.
  for(const s of both){
    block(x+s*7.7,6.88,-349.36,7.4,13.76,.64,stone)
    block(x+s*4.23,6.88,-361,.46,13.76,24,stone)
    block(x+s*7,4.35,-379,6,8.7,12,stone)
  }
  block(x,13.24,-367,8,.56,36,cream)
  block(x,1.2,-351.5,8,2.4,5,stone)
  for(let j=0;j<35;j++){
    const h=2.4+(j+1)*.18
    block(x,h/2,-354.25-j*.5,8,h,.501,cream)
  }
  block(x,4.35,-378.5,8,8.7,14,stone)
  for(const s of both){
    block(x+s*3.76,10.8,-379,.48,4.2,12,stone)
    for(let i=0;i<5;i++){
      const v=-355.75-3.5*i,y=5.45+1.26*i
      b.box(x+s*3.92,y,v,.18,2.74,1.94,walnut)
      b.box(x+s*3.8,y,v,.07,2.55,1.77,brass)
      b.box(x+s*3.75,y,v,.06,2.32,1.58,i%2?0x28514d:0x83413c)
      for(let k=-2;k<=2;k++)
        b.box(x+s*3.69,y+.24*k,v,.04,.046,1.2-Math.abs(k)*.21,cream)
    }
    b.rod([x+s*3.65,3.34,-354],[x+s*3.65,9.64,-371.5],.07,brass,7)
    for(let j=0;j<=7;j++)b.rod([x+s*3.65,2.4+j*.9,-354-j*2.5],
      [x+s*3.65,3.34+j*.9,-354-j*2.5],.045,iron,6)
  }
  b.box(x,11.29,-348.91,7.94,3.4,.2,cream)
  lettering(b,'READING ROOM',x,10.93,-348.77,.58,iron)
  solid(x,11.29,-348.91,7.94,3.4,.2)
  for(const v of [-353,-359,-365,-371,-377,-383])b.box(x,12.88,v,5,.12,.46,glow)

  // Faceted double wall with an opening through its south-west face.
  const d=span/2
  for(let i=0;i<8;i++){
    const yaw=i*Math.PI/4,c=Math.cos(yaw),s=Math.sin(yaw)
    function wall(u,y,v,w,h,depth,style){
      block(x+u*c+v*s,y,z-u*s+v*c,w,h,depth,style,yaw)
    }
    if(i)wall(0,14.75,24.74,20.73,29.5,.5,stone)
    else{
      for(const side of both)wall(side*7.18,6.5,24.74,6.36,13,.5,stone)
      wall(0,21.25,24.74,20.73,16.5,.5,stone)
    }
    if(i)wall(0,10.85,d+.25,14.47,4.3,.5,walnut)
    else for(const side of both)wall(side*5.37,10.85,d+.25,3.74,4.3,.5,walnut)
    wall(0,21.25,d+.25,14.47,16.5,.5,stone)
    wall(0,29.32,(25+d)/2,20.72,.35,25-d,cream)
    const angle=yaw+Math.PI/8
    solid(x+9.5*Math.sin(angle),floor+.49,z+9.5*Math.cos(angle),2.7,.98,9.6,angle)
  }
  b.push(x,0,z,Math.PI/8)
  b.rod([0,0,0],[0,floor,0],18.81,lino,8)
  b.pop()
  solid(x,floor/2,z,37.62,floor,37.62,0,18.81)
  solid(x,floor+.56,z,5.8,1.12,5.8,0,2.9)
  interior(detail=>{
    detail.push(x,floor,z)
    galleries(detail,low)
    for(let i=0;i<8;i++){
      detail.push(0,0,0,(i+.5)*Math.PI/4)
      desk(detail,low)
      detail.pop()
    }
    for(const [y,h,r,style] of [[0,1.04,2.8,walnut],[1.04,.08,2.96,oak],[1.12,.63,1.45,brass]])
      detail.rod([0,y,0],[0,y+h,0],r,style,8)
    detail.rod([0,1.73,0],[0,1.87,0],1.54,oak,8)
    detail.pop()
  })
}
