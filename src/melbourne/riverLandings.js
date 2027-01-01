// City of Melbourne structures 805660 (Batman) and 805659 (Crown).
// Heights are relative to the street. The pontoons sit on game water.
import {Batch,STREET,WATER,crossing,lamp,planks} from '../island/water/kit.js'

const metal={kind:'zinc',color:0xb6c2ca},deck={kind:'zinc',color:0xa6abae}
const frame={kind:'iron',color:0x495160},rubber={kind:'iron',color:0x242736}
const yellow={kind:'paint',color:0xffc323},white={kind:'paint',color:0xfff7dd}
const sides=[-1,1],pad=WATER-STREET+1,berth=WATER-STREET+.5

function landing(ctx,f,name,draw){
  const b=new Batch()
  b.push(0,STREET,0)
  b.push(f.frame)
  function span(a,c,w,t,style,tag){
    const [x,y,z]=a,[u,h,v]=c
    b.beam(a,c,w,t,style)
    if(!tag)return
    const run=Math.hypot(u-x,v-z),yaw=f.yaw+Math.atan2(u-x,v-z)
    ctx.solid(...f.world((x+u)/2,STREET+(y+h)/2,(z+v)/2),w,t,run+.02,
      {yaw,slope:(h-y)/run,tag})
  }
  function rail(a,c){
    const [x,y,z]=a,[u,h,v]=c
    const n=Math.ceil(Math.hypot(u-x,v-z)/1.55)
    for(let j=0;j<=n;j++)b.box(x+(u-x)*j/n,y+(h-y)*j/n+.5,z+(v-z)*j/n,.07,1,.07,metal)
    for(const k of [.4,.69,1.02]){
      const top=k>1,r=top?.085:.038
      span([x,y+k,z],[u,h+k,v],r,r,top?metal:frame,top?'rail':null)
    }
  }
  function gangway(a,c,width){
    const [x,y,z]=a,[u,h,v]=c,len=Math.hypot(u-x,v-z)
    const p=(s,k,t)=>[x+(u-x)*t+(v-z)*s/len,y+(h-y)*t+k,z+(v-z)*t-(u-x)*s/len]
    span(p(0,-.096,0),p(0,-.096,1),width,.192,frame,'bridge')
    for(const side of sides){
      const s=side*(width/2-.04)
      span(p(s,-.095,0),p(s,-.095,1),.115,.32,metal)
      rail(p(s,0,0),p(s,0,1))
    }
    for(let d=.13;d<len;d+=ctx.low?.36:.18){
      const edge=d<.45||len-d<.45
      b.beam(p(.09-width/2,.009,d/len),p(width/2-.09,.009,d/len),edge?.085:.034,.017,edge?yellow:metal)
    }
  }
  function float(x,y,z,w,d,style){
    b.box(x,y-.16,z,w,.32,d,style)
    b.box(x,y-.55,z,w-.37,.54,d-.27,frame)
    ctx.solid(...f.world(x,STREET+y-.21,z),w,.42,d,{yaw:f.yaw,tag:'bridge'})
    for(const s of sides){
      const edge=x+s*w/2
      b.box(edge,y-.22,z,.16,.29,d,rubber)
      b.box(edge,y-.018,z,.094,.075,d,metal)
      b.box(x,y-.22,z+s*d/2,w,.29,.14,rubber)
      b.box(x,y-.018,z+s*d/2,w,.075,.094,metal)
      const n=Math.ceil(d/3.5)
      for(let i=0;i<n;i++){
        const u=z+d*((i+.5)/n-.5)
        b.rod([edge+s*.078,y-.6,u],[edge+s*.078,y+.04,u],.155,rubber,7)
        b.box(edge+s*.165,y-.26,u,.16,.11,.27,metal)
      }
    }
  }
  draw({b,span,rail,gangway,float})
  b.pop()
  b.pop()
  b.build(ctx,{name})
}

function markings(b,z,low){
  const n=low?28:56
  const p=(i,r)=>[r*Math.sin(i*2*Math.PI/n),pad+.033,z+r*Math.cos(i*2*Math.PI/n)]
  for(let i=0;i<n;i++)b.quad(p(i,2.96),p(i,3.46),p(i+1,3.46),p(i+1,2.96),yellow)
  for(const s of sides)b.box(0,pad+.025,z+s*.96,3.34,.02,.49,white)
  b.box(0,pad+.025,z,.5,.02,1.46,white)
}

export function riverLandings(ctx){
  const north=crossing([413.105,765.55],[.2,1])
  landing(ctx,north,'Batman Park floating helipad',({b,span,gangway,float})=>{
    // The access walkway (9701) starts on the public footpath and
    // meets the bank just before descending to the long pontoon (9702).
    float(0,pad,0,8.07,29.03,deck)
    span([-12.45,-.04,.14],[-11.64,-.04,.14],1.45,.18,metal,'bridge')
    gangway([-11.64,.05,.14],[-4.02,pad,.14],1.38)
    for(let i=-7;i<=7;i++)b.box(0,pad+.006,i*1.93,7.99,.011,.026,frame)
    for(const s of sides){
      markings(b,10.4*s,ctx.low)
      b.box(s*1.94,pad+.006,0,.024,.011,28.9,frame)
      for(const t of sides){
        const x=s*3.79,z=t*14.22
        b.box(x,pad+.045,z,.36,.075,.36,frame)
        b.rod([x,pad+.08,z],[x,pad+.17,z],.115,lamp,7)
        const u=s<0?1:0
        b.box(s*3.79,pad+.018,t*(7.52+u/2),.14,.023,13.26-u,yellow)
      }
      b.box(0,pad+.018,s*14.01,7.7,.023,.14,yellow)
    }
    // Short mooring piles sit either side of the ramp, clear of the pads.
    for(const z of [-8.55,8.55]){
      b.rod([-4.37,-3.8,z],[-4.37,-.36,z],.16,frame,8)
      b.rod([-4.37,-.36,z],[-4.37,-.21,z],.17,white,8)
      b.box(-4.14,pad+.055,z,.87,.16,.46,metal)
    }
  })
  const south=crossing([504.98,770.96],[.228,1])
  landing(ctx,south,'Crown promenade jetties',({b,span,rail,gangway,float})=>{
    // The upper landing (12055) branches out to 12056 and 12057.
    // Short steps make up the difference to the simulated bank.
    span([-.72,-.66,-1.9],[-.72,-.66,1.9],3.41,.32,metal,'bridge')
    rail([-2.38,-.5,-1.86],[-2.38,-.5,1.86])
    for(let i=0;i<4;i++){
      const x=.97+i*.54,y=-.5+.14*(i+1)
      span([x,y-.155,0],[x+.54,y-.155,0],3.76,.31,metal,'bridge')
      b.box(x+.045,y+.009,0,.08,.018,3.62,yellow)
    }
    for(const s of sides){
      rail([.99,-.5,s*1.84],[3.13,.07,s*1.84])
      rail([-.09,-.5,s*1.84],[.99,-.5,s*1.84])
      gangway([-1.14,-.5,s*1.89],[-1.14,berth,s*10.65],2.1)
      const z=s*16.69
      float(-1.46,berth,z,4.2,12.1,planks)
      if(!ctx.low)for(let i=-22;i<=22;i++)
        b.box(-1.46,berth+.007,z+i*.262,4.09,.014,.017,frame)
      for(const x of [-2.14,-.14])rail([x,berth,s*10.65],[x,berth,s*12.89])
      b.box(-1.14,berth+.022,s*11.75,1.91,.04,2.21,frame)
      b.box(-1.14,berth+.05,s*12.81,1.93,.025,.1,yellow)
      for(const u of [11.52,16.67,21.91]){
        // Cleats on the river edge, capped piles against the quay.
        b.box(-3.22,berth+.038,s*u,.4,.076,.55,metal)
        b.rod([-3.22,berth,s*u],[-3.22,berth+.31,s*u],.117,rubber,7)
        b.box(-3.22,berth+.31,s*u,.22,.096,.52,frame)
        b.rod([.85,-3.62,s*u],[.85,-.21,s*u],.194,frame,9)
        b.rod([.85,-.21,s*u],[.85,.09,s*u],.2,white,9,.065)
        b.box(.73,berth+.05,s*u,.78,.13,.52,metal)
        b.box(.85,berth+.9,s*u,.403,.13,.4,yellow)
      }
    }
  })
}
