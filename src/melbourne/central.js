import {elevation,pave} from './grade.js'
// Ground-level cross passages and Shot Tower Square. As in the arcades,
// only the ornament disappears at distance. The full structure stays solid.
import {Batch} from '../world/batch.js'
import {STREET,rect,edges,bands} from '../island/landmarks/kit.js'
import {inset,ring,slash,lettering,iron,brass,milk,glass,both,pitch,gold} from '../world/bridge/landing/relief.js'

const brick={kind:'brick',color:0xa54731},trim={kind:'brick',color:0x763428}
const cream={kind:'stone',color:0xffe2bc},slate={kind:'stone',color:0x625864}
const zinc={kind:'zinc',color:0x767582},teal={kind:'glass',color:0x186065}
const x=-633,z=-208,turn=Math.PI/2
const watch=[-641,12.6,-219]

function tower(b,block,low){
  for(const [y,h,r] of [[0,15,5],[15,17,4.73],[32,17.15,4.46]]){
    block(x,y+h/2,z,2*r,h,2*r,brick)
    const rim=rect(x,z,r,r)
    bands(b,rim,[y+.4,y+h-1,y+h-.44],trim,{h:.29,d:.24})
    edges(b,rim,(b,len)=>{
      for(const s of both)b.box(s*(r-.41),y+h/2,.12,.67,h,.32,trim)
      for(let k=0;k<3;k++){
        const v=y+h*(k+.49)/3
        b.box(0,v-1.34,.09,len,.21,.24,trim)
        for(const a of [-1.79,1.79]){
          inset(b,a,v,.04,1.24,2.12,pitch)
          ring(b,a,v+1.05,.06,.62,0,pitch,12)
          b.box(a,v-1.09,.15,1.64,.16,.35,cream)
          inset(b,a,v+.21,.13,.078,2.54,brass)
          inset(b,a,v+.44,.13,1.24,.08,brass)
          if(!low)for(let i=0;i<9;i++){
            const angle=(i+.5)*Math.PI/9
            b.box(a+.77*Math.cos(angle),v+1.05+.77*Math.sin(angle),.13,.25,.28,.27,trim)
          }
        }
      }
      for(let k=-2;k<=2;k++)b.box(k*1.93,49.56,-.33,.93,.88,.78,brick)
    })
  }
  // Flanking factory wing. Keep the passage around the western end.
  block(x,5.5,z+10,17,11,10,brick)
  b.push(x,0,z+10)
  edges(b,rect(0,0,8.5,5),(b,len)=>{
    const n=Math.floor(len/3)
    for(let k=0;k<n;k++){
      const u=((k+.5)/n-.5)*len
      for(const y of [2.12,7.4]){
        inset(b,u,y,.05,1.86,3.5,glass)
        ring(b,u,y+1.73,.08,.93,0,glass,12)
        b.box(u,y,.14,.1,3.59,.19,iron)
        b.box(u,y+.9,.14,1.91,.11,.19,iron)
      }
    }
    for(const y of [5.06,10.64])b.box(0,y,.19,len,.44,.44,trim)
  })
  b.pop()
  b.push(x,0,z-5,Math.PI)
  b.box(0,5.88,.21,9.6,1.46,.41,pitch)
  lettering(b,'COOPS SHOT TOWER',0,5.88,.45,.52,milk)
  b.pop()
}

function storefront(b,width,i,low){
  const frame=[iron,teal,trim,slate][i%4]
  inset(b,0,2.52,.03,width,5.04,frame)
  inset(b,0,1.86,.07,width-.44,3.44,glass)
  for(const s of both){
    b.box(s*.96,1.92,.15,.12,3.71,.17,brass)
    b.box(s*.15,1.61,.21,.074,.71,.07,cream)
    if(!low){
      b.box(s*width*.31,.74,.19,width*.26,.16,.28,frame)
      for(const k of [-1,0,1])inset(b,s*width*.31+k*.36,1.15,.17,.27,.72,k?cream:brass)
    }
  }
  const labels=['CAFE','RECORDS','SHOES','BOOKS','JEWELS','SUSHI','DENIM','COFFEE']
  lettering(b,labels[i%8],0,4.31,.16,.48,milk)
  b.box(0,5.15,.26,width,.12,.62,milk)
}

function shopping(b,low){
  // A single tile field through the junction with contrasting inlaid paths.
  for(let i=0;i<16;i++)for(let j=0;j<16;j++)
    b.box(x-22.5+3*i,.082,z-22.5+3*j,2.99,.11,2.99,(i+j)%2?0x998882:0x80737b)
  for(const [u,v,yaw,len,n] of [[-642,-256.5,0,49,7],[-668.5,-216,turn,23,4]]){
    if(yaw){
      // The north passage rises from La Trobe to the level shopping floor.
      const strip=(z,w,h,style)=>{
        const y=h-elevation(x,z)
        pave(b,[[-680,y,z-w],[-680,y,z+w],[-657,y,z+w],[-657,y,z-w]],style)
      }
      strip(v,6,.138,slate)
      for(const s of both)strip(v+s*4.75,.095,.154,brass)
    }
    b.push(u,0,v,yaw)
    if(!yaw)b.box(0,.083,0,12,.11,len,slate)
    for(const s of both){
      if(!yaw)b.box(s*4.75,.144,0,.19,.02,len,brass)
      for(let i=0;i<n;i++){
        const t=len*((i+.5)/n-.5)
        b.push(s*6,yaw?elevation(u+t,v-s*6)-elevation(x,z):0,t,-s*turn)
        storefront(b,len/n,i+(s+1)*2,low)
        b.pop()
        b.box(s*3,5.47,t,.29,.12,len/n-.58,milk)
      }
    }
    b.pop()
  }
  for(let side=0;side<4;side++){
    b.push(x,0,z,side*turn)
    // Facing into the court from the wall at local +Z.
    for(let i=0;i<8;i++){
      const u=-21+6*i
      if((side===2&&u>0&&u<18)||(side===3&&u<0&&u> -18))continue
      b.push(u,0,24,Math.PI)
      storefront(b,6,i+side,low)
      b.pop()
    }
    for(const y of [6,12,18,24]){
      for(let i=-5;i<=5;i++){
        b.box(i*4,y+2.84,23.89,3.8,4.83,.16,(i+side)%5?glass:teal)
        b.box(i*4,y+2.81,23.75,.12,5.4,.13,zinc)
        if(side!==0||y!==6||i!==-4)b.box(i*4,y+.66,20,.075,1.32,.075,iron)
      }
      if(side===0&&y===6){
        b.box(2.5,y+1.28,20,35,.11,.11,iron)
        b.box(-19.5,y+1.28,20,1,.11,.11,iron)
      }else b.box(0,y+1.28,20,40,.11,.11,iron)
      b.box(0,y-.27,19.97,40,.27,.13,milk)
    }
    for(let j=-2;j<=2;j++){
      b.box(j*8,30.84,22,1.28,1.61,4.2,cream)
      b.beam([j*8,29,24],[j*8,31.6,18],.47,.47,zinc)
    }
    b.pop()
  }
}

function casework(b,solid){
  const [u,y,v]=watch
  b.push(u,y,v,Math.PI)
  b.rod([0,0,-.41],[0,0,.41],2.14,brass,36)
  ring(b,0,0,.44,2.18,1.81,gold,48)
  ring(b,0,0,.46,1.83,0,milk,48)
  ring(b,0,2.67,0,.68,.51,brass,24)
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30,s=Math.sin(a),c=Math.cos(a),r=i%5?1.61:1.39
    slash(b,r*s,r*c,1.73*s,1.73*c,.49,i%5?.027:.11,pitch)
  }
  b.pop()
  solid(u,y,v,4.26,4.26,.84)
  b.beam([-657,19,v],[-633,19,v],.45,.55,iron)
  b.beam([-633,19,v],[-633,19,-212.5],.45,.55,iron)
  for(const s of both)b.rod([u+s*.35,y+3.19,v],[u+s*.97,19,v],.064,brass,7)
}

// Read the local Melbourne time once. Run the hands off elapsed game time.
export function melbourneTime(){
  const parts=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',
    hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date()).split(':')
  return parts.reduce((a,p)=>60*a+Number(p),0)
}

export function centralWatch(ctx,start){
  const [u,y,v]=watch
  for(const [name,period,length,w,d,style] of [['hour',43200,.98,.15,.54,iron],
    ['minute',3600,1.34,.11,.59,pitch],['second',60,1.53,.045,.63,trim]]){
    const b=new Batch()
    b.box(0,length*.4,0,w,length*1.2,.033,style)
    ring(b,0,0,.025,.105,0,style,10)
    const hand=b.build(ctx,{name:'Central watch '+name,dynamic:true,shadow:false})
    hand.position.set(u,STREET+ctx.elevation(u,v)+y,v-d)
    ctx.tick(time=>{
      hand.visible=!ctx.camera||ctx.camera.position.distanceTo(hand.position)<75
      hand.rotation.z=(start+time)*Math.PI*2/period
    })
  }
}

export function centre(b,block,solid,low,interior){
  // Split the existing mass at street level. The Swanston entrance is
  // offset to clear the 55 m survey strips on its southern side.
  for(const s of both){
    block(x+s*35.5,18.75,z,23,26.5,146,0x896960)
    block(x,18.75,z+s*48.5,48,26.5,49,0xb09275)
  }
  // Each outside wall reaches below the lowest kerb on its side.
  // Keep the Swanston passage and the La Trobe entrance open.
  for(const [a,c,l,r,base] of [[-680,-657,-281,-222,-4.5],[-680,-657,-210,-135,-5.5],
    [-609,-586,-281,-135,-8.2],[-657,-609,-184,-135,-6.3],
    [-657,-648,-281,-232,0],[-636,-609,-281,-232,0]]){
    block((a+c)/2,(5.5+base)/2,(l+r)/2,c-a,5.5-base,r-l,slate)
  }
  for(const h of [6,12,18,24]){
    for(const s of both){
      block(x+22*s,h-.25,z,4,.5,48,cream)
      block(x,h-.25,z+s*22,40,.5,4,cream)
    }
  }
  // Fixed stair to the first shopping gallery and an open landing at +Z.
  for(let j=0;j<34;j++){
    const h=(j+1)*6/34
    block(-650,h/2,-204.75+j*.5,3.6,h,.503,slate)
    b.box(-650,h-.04,-205+j*.5,3.62,.085,.058,brass)
  }
  for(const s of both){
    for(let j=0;j<=34;j+=2){
      const v=-205+j*.5,h=j*6/34
      b.rod([-650+s*1.76,h,v],[-650+s*1.76,h+1,v],.04,iron,5)
    }
    b.rod([-650+s*1.76,1,-205],[-650+s*1.76,7,-188],.063,brass,6)
  }
  tower(b,block,low)
  casework(b,solid)
  interior(detail=>shopping(detail,low))
}
