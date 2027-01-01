// Street numbers from the 2025 CLUE register, wall limits from 2023
// structures 801905, 818214, 806524, 818949, 809261 and 810762.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,slash,ring,lettering} from '../world/bridge/landing/relief.js'
import {elevation} from './grade.js'

const brick={kind:'brick',color:0x893d30},tan={kind:'brick',color:0xe2a468}
const gold={kind:'iron',color:0xcb9144},dark={kind:'iron',color:0x302330}
const cream={kind:'stone',color:0xffdeaf},stone={kind:'stone',color:0xc09570}
const green={kind:'stone',color:0x76938b},red={kind:'paint',color:0xa22b28}
const zinc={kind:'zinc',color:0x504447},light={kind:'light',color:0xffbc76}
const glass={kind:'glass',color:0x39323c},pane={kind:'glass',color:0x191b2b}

const sites=[
  [-354.8,-447.77,6.18,7.5,brick,church],
  [-354.8,-441.43,6.18,10,stone,terrace],
  [-354.8,-435.4,5.9,10.5,cream,society],
  [-346.42,-681.51,5.74,13.5,brick,upperShop],
  [-346.32,-675.73,5.69,11.5,stone,upperShop],
  [-346.24,-670.08,5.54,11.5,green,club]
]
export function littleSite(x,z,h){
  if(x< -373||x> -329)return
  return sites.find(([a,c,w,top])=>Math.abs(z-c)<w/2+.06&&Math.abs(x-a)<18&&
    (top===h||h===5.5&&(top===7.5||top===10)))
}

// Skip the regular lantern-shop bays only where a measured façade takes over.
export function heritageBay(x,z){
  return sites.some(([a,c,w])=>Math.abs(x-a)<1.8&&Math.abs(z-c)<w/2+.6)
}

// Small enamel plaques. The association name reads right to left.
// Each pair is a point on a ten by ten signwriter's grid.
const strokes={
  福:'10 21,02 32 14 05,24 29,24 35,40 90,42 82 84 44 42,46 96 99 49 46,67 69,47 97',
  音:'40 51,12 82,23 34,73 64,05 95,26 76 79 29 26,27 77',
  堂:'10 21,40 42,80 71,04 02 92 94,33 63 65 35 33,16 86,46 49,09 99',
  南:'11 81,40 43,19 13 83 89 79,34 45,64 55,35 65,37 67,55 59',
  番:'80 12,41 45,22 33,72 63,04 94,34 06,64 96,26 76 79 29 26,27 77,46 49',
  順:'10 17 09,31 38,50 59,60 90,80 72,62 92 97 67 62,64 94,65 95,77 69,87 99',
  會:'03 40 93,23 73,14 84 86 16 14,44 46,54 56,27 77 79 29 27,28 78',
  館:'03 20 43,12 19 38,13 33 36 16,14 34,37 49,60 71,43 42 92 93,54 84 85 55 59 89 87 57'
}
function glyph(b,key,x,y,z,size){
  const k=size/10
  for(const line of strokes[key].split(',')){
    const points=line.split(' ').map(([u,v])=>[x+(u-4.5)*k,y+(4.5-v)*k])
    for(let j=1;j<points.length;j++)slash(b,...points[j-1],...points[j],z,k*.87,light)
  }
}

function arch(b,x,y,w,h){
  const r=w/2,k=y+h-r*1.34
  inset(b,x,(k+y)/2,.09,w,k-y,pane)
  for(const s of [-1,1]){
    inset(b,x+s*r,(k+y)/2,.11,.11,k-y,tan)
    for(let j=0;j<5;j++){
      const pt=t=>[x+s*r*(1-t*t),k+r*(1.92*t-.58*t*t),.09]
      const a=pt(j/5),c=pt((j+1)/5),p=[x,k,.09]
      if(s>0)b.tri(p,a,c,pane)
      else b.tri(p,c,a,pane)
      slash(b,a[0],a[1],c[0],c[1],.12,.22,j%2?tan:cream)
    }
  }
  inset(b,x,y,.12,w+.16,.16,stone)
  inset(b,x,k-.58,.13,w,.065,dark)
}

function church(b,ctx,base){
  b.tri([-3.09,7.5,0],[3.09,7.5,0],[0,9.38,0],brick)
  b.tri([3.09,7.5,-10.98],[-3.09,7.5,-10.98],[0,9.38,-10.98],brick)
  const roof=(u,v)=>[u,9.38-Math.abs(u)*1.88/3.09,v]
  for(const s of [-1,1]){
    const a=s*3.09
    b.quad(roof(Math.min(0,a),0),roof(Math.max(0,a),0),roof(Math.max(0,a),-10.98),roof(Math.min(0,a),-10.98),zinc)
    slash(b,a,7.48,0,9.38,.085,.22,tan)
    b.box(2.89*s,3.78,.07,.36,7.56,.21,tan)
    arch(b,1.84*s,1.71,1.04,2.13)
    for(const k of [1.54,5.68]){
      const u=(k<2?1.88:.92)*s,v=k<2?1.02:6.36
      for(const side of [-1,1])for(const up of [-1,1]){
        slash(b,u,v+up*.67,u+side*.4,v,.068,.095,tan)
      }
    }
    for(let i=0;i<7;i++)b.box(s*(.61+i*.33),4.17,.13,.172,.22,.28,tan)
  }
  for(let i=-1;i<=1;i++)arch(b,i*1.84,4.58,1.18,2.68)
  arch(b,0,.08,1.39,2.69)
  for(const s of [-1,1])inset(b,s*.345,.88,.14,.65,1.68,red)
  ring(b,0,7.99,.071,.47,0,pane)
  ring(b,0,7.99,.11,.56,.39,tan)
  for(let i=-2;i<=2;i++)inset(b,0,7.99+i*.126,.135,.61,.038,zinc)
  b.box(0,3.7,.12,.75,1.6,.18,dark)
  for(const s of [-1,1])inset(b,.34*s,3.7,.22,.052,1.6,gold)
  Array.from('福音堂').forEach((key,i)=>glyph(b,key,0,4.16-i*.46,.23,.388))
  // Narrow strips give the ridge six steps on either side.
  for(let j=-6;j<=6;j++){
    const h=1.88*(1-Math.abs(j)/6.5)
    ctx.solid(-360.29,base+7.5+h/2,-447.77-j*6.18/13,10.98,h,6.18/13)
  }
}

function terrace(b){
  for(const h of [.35,4.4,8.75,9.81])b.box(0,h,.12,6.18,.24,.33,brick)
  for(const x of [-1.98,0,1.98]){
    inset(b,x,2.1,.08,1.78,3.92,pane)
    arch(b,x,5,1.46,3.1)
    inset(b,x,3.26,.11,1.77,.17,light)
    b.box(x,9.28,.13,.38,.77,.37,cream)
  }
  lettering(b,'TEA HOUSE',0,3.89,.51,.42,light)
  for(const x of [-1.98,0,1.98]){
    inset(b,x,2.17,.14,1.76,.1,gold)
    inset(b,x,1.33,.14,1.76,.1,gold)
    for(const s of [-1,1])b.box(x+s*.43,1.62,.21,.54,.45,.24,s===1?tan:red)
  }
  b.box(0,3.89,.25,5.97,.88,.45,red)
  for(const s of [-1,1])inset(b,0,3.89+s*.36,.49,5.91,.056,gold)
}

function society(b){
  inset(b,0,6.98,.063,5.09,3.43,stone)
  for(const x of [-1.74,0,1.74]){
    inset(b,x,2.31,.091,1.37,4.4,pane)
    inset(b,x,6.96,.092,1.19,2.66,glass)
    for(const h of [2.44,3.33,4.14])inset(b,x,h,.11,1.36,.087,gold)
  }
  for(const x of [-2.58,-.86,.86,2.58]){
    b.box(x,2.38,.22,.36,4.76,.46,cream)
    b.rod([x,5,.22],[x,8.82,.22],.131,cream,8,.114)
    for(const h of [.24,4.41,5.2,8.59])b.box(x,h,.24,.49,.22,.52,stone)
  }
  for(const h of [4.8,5.03,8.91,9.4])b.box(0,h,.26,5.9,.21,.59,cream)
  b.box(0,5.92,.28,5.24,.13,.29,cream)
  for(let i=-14;i<=14;i++)b.rod([i*.18,5.16,.32],[i*.18,5.91,.32],.055,cream,5)
  b.box(0,8.08,.27,1.42,.47,.14,red)
  Array.from('南番順會館').forEach((key,i)=>glyph(b,key,.52-i*.26,8.08,.35,.224))
  for(const s of [-1,1])slash(b,0,10.45,s*1.17,9.93,.21,.16,cream)
  inset(b,0,9.76,.19,2.39,.17,stone)
}

// 105 and 107 are both three-storey shops. Window styles are indicative.
function upperShop(b,ctx,base,h){
  const tall=h===13.5
  for(const x of [-1.78,0,1.78]){
    inset(b,x,1.65,.11,1.61,3.28,pane)
    inset(b,x,2.68,.17,1.58,.08,light)
    for(const k of [0,1]){
      const bottom=4.27+(h-4.38)*k/2
      if(tall)arch(b,x,bottom,1.13,3.27)
      else inset(b,x,bottom+1.32,.08,1.28,2.61,glass)
      inset(b,x,bottom+1.21,.161,.064,2.43,cream)
      b.box(x,bottom,.17,1.57,.14,.34,cream)
    }
  }
  for(const y of [3.98,h-.86,h-.21])b.box(0,y,.18,5.69,.27,.46,cream)
  b.box(0,3.48,.23,5.69,.76,.46,tall?dark:red)
  lettering(b,tall?'DUMPLINGS':'HOT POT',0,3.48,.48,.378,light)
}

function club(b){
  for(const x of [-1.75,0,1.75]){
    inset(b,x,1.91,.11,1.3,3.68,pane)
    inset(b,x,6.87,.11,1.08,5.32,glass)
    ring(b,x,9.51,.114,.54,0,glass,12)
    for(let i=0;i<13;i++){
      const h=4.4+i*.42
      for(const s of [-1,1])slash(b,x,h+.25,x+s*.5,h-.15,.14,.07,cream)
    }
    for(const s of [-1,1])b.box(x+s*.647,7.08,.13,.2,6.34,.27,cream)
    for(const h of [3.21,5.13,7.64])inset(b,x,h,.17,1.17,.14,gold)
  }
  for(const h of [3.68,4.07,10.41,11.27])b.box(0,h,.22,5.58,.23,.47,cream)
  for(const i of [-1,0,1])for(const s of [-1,1]){
    slash(b,i*1.68,11.29,i*1.68+s*.47,10.53,.29,.16,stone)
  }
}

export function littleBourke(ctx){
  const b=new Batch()
  for(const [x,z,w,h,m,draw] of sites){
    const y=STREET+elevation(x,z)
    b.push(x,y,z,x< -350?Math.PI/2:-Math.PI/2)
    b.box(0,h/2-.25,-.43,w,h+.5,.86,m)
    draw(b,ctx,y,h)
    b.pop()
  }
  // Fill the half-bay between the association and the next shop at 204.
  b.push(-354.79,STREET+elevation(-354.8,-431),-431.1,Math.PI/2)
  b.box(0,4,-.2,2.68,8.36,.48,brick)
  inset(b,0,1.85,.09,2.31,3.62,pane)
  arch(b,0,4.31,1.76,2.97)
  b.box(0,3.92,.19,2.67,.37,.48,stone)
  b.pop()
  b.build(ctx,{name:'Little Bourke heritage row'})
}
