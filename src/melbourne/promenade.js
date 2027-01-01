import {crownPromenade} from './crown.js'
import {onCrownQuay,crownQuay} from './crownQuay.js'
import {Batch,STREET,steel,lamp,planks,ashlar} from '../island/water/kit.js'

const cream={kind:'cloth',color:0xffedcd}
const canvas=[0xc44231,0x07786b,0xe49228,0x345795].map(color=>({kind:'cloth',color}))
const enamel={kind:'paint',color:0xff5226}

function terrace(b,cloth){
  // River-facing kiosk with striped awning, lit counter and coffee shelves.
  b.box(14,1.65,0,3.6,3.3,8,planks)
  b.box(14,3.36,0,4.1,.2,8.5,steel)
  b.box(12.15,1.75,0,.15,1.85,7,0x241c2c)
  b.box(11.88,1,0,.84,.15,7.2,planks)
  for(const y of [1.45,2.02]){
    b.box(12,y,0,.32,.07,6.7,planks)
    for(let j=-7;j<8;j++)b.box(11.95,y+.15,j*.4,.14,.25,.18,j%3?cream:cloth)
  }
  for(let i=-8;i<=8;i++){
    const z=i*.48,style=i%2?cream:cloth
    b.quad([10,2.6,z],[10,2.6,z+.48],[12.4,3.18,z+.48],[12.4,3.18,z],style)
    b.box(10,2.47,z+.24,.06,.27,.48,style)
  }
  b.box(11.8,2.57,0,.18,.1,6.8,lamp)
  for(const z of [-6,0,6]){
    const x=8.9
    b.rod([x,0,z],[x,2.85,z],.055,steel,6)
    b.rod([x,.73,z],[x,.83,z],.72,planks,12)
    for(const s of [-1,1]){
      b.box(x,.45,z+s*1.1,.56,.12,.55,cloth)
      b.box(x,.75,z+s*1.34,.56,.62,.08,planks)
      for(const u of [-.21,.21])b.box(x+u,.22,z+s*1.1,.06,.44,.41,steel)
    }
    for(let j=0;j<12;j++){
      const rim=i=>[x+1.64*Math.cos(i*Math.PI/6),2.29,z+1.64*Math.sin(i*Math.PI/6)]
      b.tri([x,2.88,z],rim(j+1),rim(j),j%2?cream:cloth)
    }
  }
  for(const k of [-1,1]){
    b.box(9,.34,k*9,1.4,.68,2.6,ashlar)
    for(let i=-1;i<=1;i++)b.sphere(9,.94,k*9+i*.79,.66,.55,.63,0x427541,6,4)
  }
}

export function promenade(ctx,bank,bridges){
  const b=new Batch()
  for(let z=-370;z<1010;z+=5){
    // Leave openings at the decks and at regular swimming exits.
    if(bridges.some(r=>Math.abs(z+2.5-r[4])<r[5]/2+5)||z%40===0)continue
    const p=(d,h)=>[bank(z+d,1)+.38,STREET+h,z+d]
    if(!onCrownQuay(z)){
      for(const d of [0,2.5,5])b.rod(p(d,0),p(d,1.12),.055,steel,5)
      for(const h of [.42,.72,1.1])b.rod(p(0,h),p(5,h),h===1.1?.065:.024,steel,5)
    }
    if(z%50===0){
      const [x,y,u]=p(2.5,.78)
      b.box(x+.05,y+.31,u,.24,.07,.28,steel)
      const ring=i=>[x+.14,y+.35*Math.sin(i*Math.PI/8),u+.35*Math.cos(i*Math.PI/8)]
      for(let i=0;i<16;i++)b.rod(ring(i),ring(i+1),.092,i%4?enamel:cream,6)
    }
  }
  for(const [i,z] of [43,118,168,393].entries()){
    const x=bank(z,1),yaw=Math.atan2(bank(z+10,1)-bank(z-10,1),20)
    b.push(x,STREET,z,yaw)
    terrace(b,canvas[i%canvas.length])
    ctx.solid(x+14*Math.cos(yaw),STREET+1.73,z-14*Math.sin(yaw),4,3.46,8.5,{yaw,tag:'kiosk'})
    // Festoon lights above the public lane, clear of the walking routes.
    for(const d of [-8,8]){
      const bulb=j=>[1+j,4-.85*Math.sin(j*Math.PI/11),d]
      b.rod([1,0,d],bulb(0),.07,steel,6)
      b.rod([12,0,d],bulb(11),.07,steel,6)
      for(let j=0;j<11;j++){
        b.rod(bulb(j),bulb(j+1),.024,steel,4)
        if(j)b.sphere(...bulb(j),.095,.13,.095,lamp,6,4)
      }
    }
    b.pop()
  }
  b.build(ctx,{name:'Southbank Promenade'})
  crownPromenade(ctx,bank)
  crownQuay(ctx,bank)
}
