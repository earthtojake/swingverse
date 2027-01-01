// Southern Cross. Water Tower Clock, passenger information and retail
// in the ground-floor hall. Keep the separate upper Collins entry open.
import {inset,lettering,ring,slash} from '../world/bridge/landing/relief.js'
import {number} from './platformSigns.js'
import {deckHeight} from './collinsDeck.js'

const black={kind:'iron',color:0x152029},silver={kind:'zinc',color:0xb6c5c7}
const brass={kind:'zinc',color:0xc39355},gold={kind:'paint',color:0xffc055,glow:.42}
const cream={kind:'light',color:0xffefd6},amber={kind:'light',color:0xffac54}
const teal={kind:'paint',color:0x047a8f,glow:.51},green={kind:'paint',color:0x44a977}
const violet={kind:'paint',color:0x833985,glow:.32},blue={kind:'paint',color:0x176ca4,glow:.3}
const pane={kind:'glass',color:0x51828d},timber={kind:'wood',color:0xb57044}
const sand={kind:'wood',color:0xe1a96b},red={kind:'paint',color:0xa33832}
const sides=[-1,1]

// All four sides use towerClock's shared city time. Keep the trim behind
// its minute hand, including the Roman numerals inside the hour marks.
export const waterDial=[-24.5,6.12,884.8,.92,[1.14,1.14,1.14,1.14]]
function waterClock(b,block,low){
  const [x,y,z,r]=waterDial
  block(x,2.42,z,3.37,4.84,3.37,black)
  block(x,6.13,z,2.26,2.58,2.26,black)
  for(const [h,w,t,mat] of [[.23,3.48,.46,silver],[.51,3.48,.1,brass],
    [4.67,3.49,.09,silver],[4.81,3.6,.13,black],[4.96,2.63,.16,black],
    [5.08,2.46,.05,brass],[7.16,2.44,.06,brass],[7.25,2.59,.14,black],
    [7.36,2.68,.06,brass]])b.box(x,h,z,w,t,w,mat)
  for(let i=0;i<4;i++){
    b.push(x,0,z,i*Math.PI/2)
    ring(b,0,y,1.149,r*1.025,r*.94,brass,32)
    ring(b,0,y,1.155,r*.887,r*.85,gold,32)
    for(const s of sides){
      b.box(s*1.087,y,1.12,.076,2.05,.11,brass)
      for(const k of sides)ring(b,s*.91,y+k*.83,1.15,.058,0,brass,8)
    }
    if(!low)for(let j=0;j<12;j++){
      const a=j*Math.PI/6,c=Math.cos(a),s=Math.sin(a)
      const bar=(m,n)=>slash(b,m*c+.446*s,y+.446*c-m*s,n*c+.574*s,y+.574*c-n*s,1.188,.021,black)
      const label=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j]
      let u=-.034*(label.length-1)
      for(const letter of label){
        if(letter==='I')bar(u,u)
        else for(const k of sides)bar(letter==='X'?u-k*.035:u,u+k*.035)
        u+=.068
      }
    }
    // The real advertising lightbox is used for in-game tram guidance.
    inset(b,0,2.62,1.697,3.04,3.73,teal)
    lettering(b,'FREE',0,3.92,1.71,.59,cream)
    lettering(b,'TRAM ZONE',0,3.2,1.71,.355,gold)
    inset(b,0,2.72,1.71,2.65,.05,cream)
    // Show the routes players can find at the two stop 1 platforms.
    const bourke=i%2===0
    for(const s of bourke?sides:[0]){
      inset(b,s*.69,2.03,1.71,1.18,.94,black)
      number(b,bourke?(s<0?86:96):11,s*.69,2.03,1.73,.79,cream)
    }
    lettering(b,bourke?'BOURKE ST':'COLLINS ST',0,1.16,1.71,.279,cream)
    b.pop()
  }
}

// Summarise the platform numbering without inventing a live timetable.
function boards(b,solid,height){
  for(const x of [-193,-117,-43]){
    b.box(x,5.6,898,14,2.9,.32,black)
    solid(x,5.6,898,14,2.9,.32)
    for(const u of [-6.65,-2.23,2.23,6.65]){
      const h=height(x+u,898)
      b.box(x+u,(h+6.62)/2,898,.092,h-6.62,.12,silver)
    }
    b.push(x,5.6,898,Math.PI)
    for(const [u,label,first,last,color] of [
      [-4.54,'REGIONAL',1,8,violet],[0,'METRO',9,14,blue],[4.54,'REGIONAL',15,16,violet]
    ]){
      inset(b,u,.9,.17,4.35,.77,color)
      lettering(b,label,u,.9,.186,.4,cream)
      number(b,first,u-1.11,-.27,.18,1.02,cream)
      number(b,last,u+1.11,-.27,.18,1.02,cream)
      inset(b,u,-.27,.18,.55,.094,gold)
      inset(b,u,-1.09,.18,4.35,.081,color)
    }
    b.pop()
    b.push(x,5.6,898)
    lettering(b,'SPENCER STREET',0,.4,.177,.92,cream)
    lettering(b,'EXIT',0,-.77,.177,.56,gold)
    for(const u of [-2,2]){
      inset(b,u,-.76,.18,.07,.68,gold)
      for(const s of sides)slash(b,u,-.44,u+.27*s,-.74,.18,.07,gold)
    }
    b.pop()
  }
}

// Model shallow counters within the collision footprint. The end bays
// turn the corner so there is no blank wall facing an approaching player.
function counter(b,w,h,label,mat,low,tickets=false){
  const bays=Math.round(w/3),pitch=w/bays
  b.box(0,h-.47,.035,w,.71,.22,mat)
  lettering(b,label,0,h-.45,.155,.43,cream)
  b.box(0,h-.87,.12,w,.083,.28,amber)
  inset(b,0,(h-.98)/2,0,w-.09,h-.98,black)
  for(let i=0;i<bays;i++){
    const u=(i+.5)*pitch-w/2
    const open=tickets||i%3!==0
    inset(b,u,h/2-.41,.012,pitch-.18,h-1.12,open?timber:pane)
    if(open){
      inset(b,u,.62,.03,pitch-.2,1,tickets?blue:sand)
      b.box(u,1.1,.15,pitch-.1,.12,.34,silver)
      const strip=h-1.46
      inset(b,u,strip,.03,pitch-.39,.65,tickets?pane:black)
      if(tickets){
        number(b,i+1,u,strip,.056,.53,cream)
        inset(b,u,1.55,.056,pitch-.31,.77,pane)
        inset(b,u,1.32,.073,.54,.26,black)
        b.box(u-.69,1.33,.16,.39,.33,.17,black)
      }else{
        for(const s of sides)inset(b,u+s*pitch*.203,strip,.05,pitch*.32,.38,s<0?red:green)
        inset(b,u,1.51,.04,pitch-.32,.62,black)
        if(!low)for(let j=0;j<6;j++){
          const x=u+(j-2.5)*pitch*.13
          inset(b,x,1.44,.066,.217,.28,j%2?cream:gold)
          inset(b,x,1.61,.07,.23,.054,silver)
        }
      }
    }else if(label==='BOOKS'||label==='NEWS'||label==='MARKET'){
      for(let j=0;j<3;j++){
        const y=1.15+j*.66
        inset(b,u,y,.04,pitch*.76,.63,black)
        for(let v=-2;v<=2;v++)inset(b,u+v*pitch*.14,y,.055,pitch*.12,.47,[sand,red,cream,blue,gold][(v+2+j)%5])
      }
    }else{
      // A cup and saucer on the end lightboxes of the food stalls.
      inset(b,u,1.86,.04,pitch*.63,1.87,green)
      ring(b,u+.29,1.95,.056,.22,.129,cream,12)
      inset(b,u,1.99,.06,.65,.54,cream)
      inset(b,u,1.58,.06,.97,.08,cream)
      for(const s of sides)slash(b,u+s*.146,2.37,u+s*.146+.064,2.58,.06,.062,cream)
    }
    b.box(u-pitch*.5,(h-.9)/2,.032,.1,h-.9,.14,silver)
    if(!low){
      b.box(u,h-.95,.28,.13,.084,.17,cream)
      inset(b,u,.18,.07,pitch-.16,.17,black)
    }
  }
}

function retail(b,block,low){
  // Leave the last pair of Spencer Street bollards outside the glazing.
  for(const [x,z,shops] of [[-167,882,['NEWS','MARKET','BAKERY']],[-67,883.95,['BOOKS','FOOD','COFFEE']]]){
    block(x,2.3,z,37,4.6,5.9,pane)
    b.box(x,4.44,z,37.35,.21,6.32,silver)
    for(const side of sides){
      b.push(x+side*18.54,0,z,side*Math.PI/2)
      b.box(0,3.9,0,5.91,.81,.2,black)
      lettering(b,side<0?shops[0]:shops[2],0,3.88,.12,.47,cream)
      for(let i=-1;i<=1;i++){
        b.box(1.89*i,1.87,0,1.83,3.18,.1,black)
        inset(b,1.89*i,1.87,.06,1.64,2.96,i?pane:teal)
      }
      lettering(b,'SCS',0,1.87,.073,.41,cream)
      b.pop()
      b.push(x,0,z,side<0?Math.PI:0)
      for(let j=-1;j<=1;j++){
        const u=j*12.26
        b.push(u,0,2.98)
        if(side===1)counter(b,12.25,4.3,shops[j+1],[blue,red,green][j+1],low)
        else{
          b.box(0,.31,0,12.23,.48,.13,black)
          b.box(0,3.9,0,12.23,.81,.2,black)
          lettering(b,shops[1-j],0,3.89,.12,.52,cream)
          for(const s of sides){
            inset(b,s*2.03,1.92,.024,3.87,2.75,black)
            inset(b,s*2.03,1.92,.045,3.61,2.51,pane)
            b.box(s*.49,1.4,.12,.09,.63,.11,silver)
          }
          for(let k=-3;k<=3;k++)b.box(k*2.04,2.15,.081,.073,4.3,.14,silver)
        }
        b.pop()
      }
      b.pop()
    }
  }
  for(const x of [-151,-83]){
    const ticket=x===-151,mat=ticket?blue:timber
    block(x,2,903,22,4,7,black)
    b.box(x,3.98,903,23,.19,8,silver)
    for(let i=0;i<4;i++){
      b.push(x,0,903,i*Math.PI/2)
      if(i%2){
        b.push(0,0,11.03)
        counter(b,7,3.93,ticket?'TICKETS':'CAFE',mat,low,ticket)
        b.pop()
      }else for(const s of sides){
        b.push(s*5.5,0,3.53)
        const name=ticket?(s<0?'TICKETS':'INFORMATION'):(s<0?'BAKERY':'COFFEE')
        counter(b,11,3.93,name,mat,low,ticket)
        b.pop()
      }
      b.pop()
    }
  }
}

function coffeeBars(b,solid){
  for(const x of [-96,-70]){
    b.box(x,1,903,.86,.12,4.32,timber)
    solid(x,.53,903,.86,1.06,4.32)
    for(const s of sides){
      b.box(x,.47,903+1.72*s,.68,.94,.14,black)
      b.box(x,.29,903+.39*s,.056,.06,4.22,silver)
      const u=x+s*.83
      for(let i=-1;i<=1;i++){
        const v=903+i*1.32
        b.rod([u,0,v],[u,.65,v],.089,silver,7)
        b.rod([u,.65,v],[u,.741,v],.29,sand,10)
        solid(u,.37,v,.56,.74,.56,0,.28)
      }
    }
  }
}

// Collins Street climbs past the platform ends. The glazed screen runs
// down to the outer rail of the footway and stops before the station doors.
function curtain(b,solid,height){
  const x=-14.69
  for(let z=889;z<969;z+=4){
    const v=z+4,a=deckHeight(z),c=deckHeight(v)
    const h=height(x,z)-.66,k=height(x,v)-.66
    b.quad([x,a,z],[x,h,z],[x,k,v],[x,c,v],pane)
    b.beam([x,a,z],[x,h,z],.15,.22,black)
    b.beam([x,h,z],[x,k,v],.19,.24,silver)
    for(const rise of [1.13,3.12])b.beam([x,a+rise,z],[x,c+rise,v],.18,.11,black)
    const base=(a+c)/2,top=(h+k)/2
    solid(x,(base+top)/2,z+2,.16,top-base,4)
  }
  b.beam([x,deckHeight(969),969],[x,height(x,969)-.66,969],.15,.22,black)
}

export function concourse(b,block,solid,low,height){
  waterClock(b,block,low)
  boards(b,solid,height)
  retail(b,block,low)
  coffeeBars(b,solid)
  curtain(b,solid,height)
}
