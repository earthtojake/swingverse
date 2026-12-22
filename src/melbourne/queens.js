import {Batch,STREET,WATER,ashlar,granite,asphalt,lamp} from '../island/water/kit.js'
import {stopLabel} from './platformSigns.js'
import {qPoint,qLevel,qYaw,qSpans,qStops} from './queensProfile.js'

const iron={kind:'iron',color:0x234d49},green={kind:'paint',color:0x50766b}
const gild={kind:'zinc',color:0xd0ac68},cream={kind:'paint',color:0xfff0d3}
const zinc={kind:'zinc',color:0xb7bcc3},black={kind:'iron',color:0x333442}
const yellow={kind:'paint',color:0xffc52a},sides=[-1,1]

export function queensBridge(ctx){
  const b=new Batch()
  b.push(319,STREET,302,qYaw)
  function solid(u,y,d,w,h,len,tag,slope=0){
    const [x,z]=qPoint(d,u)
    ctx.solid(x,STREET+y,z,w,h,len,{tag,yaw:qYaw,slope})
  }
  function box(u,y,d,w,h,len,m,tag){
    b.box(u,y,d,w,h,len,m)
    solid(u,y,d,w,h,len,tag)
  }
  // Taper the two approaches into Flinders Street and the surveyed
  // Queens Bridge Street road polygon beyond the Casino platforms.
  const local=(x,z)=>[(x-319)*Math.cos(qYaw)-(z-302)*Math.sin(qYaw),
    (x-319)*Math.sin(qYaw)+(z-302)*Math.cos(qYaw)]
  const patch=(a,c,d,e,y,m)=>b.quad(...[a,c,d,e].map(([u,v])=>[u,y,v]),m)
  patch([-15,-74],[15,-74],local(246,266),local(246,293),.072,asphalt)
  const end=[local(489.6,386.1),local(506.7,361.2)]
  patch([-15,164],end[0],end[1],[15,164],.072,asphalt)
  // Both tracks lead to a shared short-working pocket beyond Casino.
  const [sx,sz]=qPoint(164),turn=Math.atan2(498.15-sx,373.65-sz)-qYaw
  const pocket=(u,y,d)=>[u*Math.cos(turn)+d*Math.sin(turn),y,d*Math.cos(turn)-u*Math.sin(turn)+164]
  for(const u of [-.72,.72])
    b.beam(pocket(u,.137,31),pocket(u,.137,46),.145,.052,zinc)
  b.rod(pocket(0,6.94,31),pocket(0,6.94,46),.034,black,4)
  for(const s of sides){
    for(const u of [-.72,.72])
      b.beam([s*1.9+u,.137,164],pocket(u,.137,31),.145,.052,zinc)
    b.rod([s*1.9,6.94,164],pocket(0,6.94,31),.034,black,4)
    const point=(x,z,u,y)=>{
      const [a,d]=local(x,z)
      return [a+.96*s*u,y,d+.27*s*u]
    }
    for(const u of [1.18,2.62]){
      const a=point(498.15,373.65,u,.137)
      b.beam([s*u,.137,164],a,.145,.052,zinc)
      b.beam(a,point(618.8,456.7,u,.137),.145,.052,zinc)
    }
    for(const u of [10.7,14.9]){
      const a=point(498.15,373.65,u,.113)
      b.beam([s*u,.113,164],a,.115,.025,cream)
    }
    const wire=point(498.15,373.65,1.9,6.94)
    b.rod([s*1.9,6.94,164],wire,.034,black,4)
    b.rod(wire,point(618.8,456.7,1.9,6.94),.034,black,4)
  }
  // Each half-span shares endpoints with its collider and the tram profile.
  const sections=[[-74,0],[-58,0],...qSpans,[164,0]]
  for(let i=1;i<sections.length;i++){
    const [a,h]=sections[i-1],[c,k]=sections[i],len=c-a,slope=(k-h)/len
    const over=a>=0&&c<=96
    function strip(u,w,y,m){
      const l=u-w/2,r=u+w/2
      b.quad([l,h+y,a],[l,k+y,c],[r,k+y,c],[r,h+y,a],m)
    }
    strip(0,30,.074,asphalt)
    solid(0,(h+k)/2-.37,(a+c)/2,30,.82,len+.015,'bridge',slope)
    for(const s of sides){
      strip(12.86*s,4.26,.122,ashlar)
      strip(10.71*s,.16,.13,cream)
      strip(3.43*s,.12,.104,yellow)
      if(a>=-58)for(const u of [1.18,2.62])strip(u*s,.145,.138,zinc)
      for(let d=a+1;d<c-2;d+=5)b.beam([s*7,qLevel(d)+.101,d],[s*7,qLevel(d+2)+.101,d+2],.105,.015,cream)
      if(a>=-58)b.rod([s*1.9,h+6.93,a],[s*1.9,k+6.93,c],.034,black,4)
      if(!over)continue
      const edge=s*14.84
      b.beam([edge,h-.45,a],[edge,k-.45,c],.42,1.07,iron)
      b.beam([edge,h-.87,a],[edge,k-.87,c],.56,.14,green)
      for(const y of [.21,.89,1.16])b.beam([edge,h+y,a],[edge,k+y,c],.12,.092,iron)
      solid(edge,(h+k)/2+.6,(a+c)/2,.19,1.2,len,'rail',slope)
      for(let j=0;j<6;j++){
        const d=a+j*len/6,y=qLevel(d)
        b.box(edge,y+.67,d,.14,1.12,.14,green)
        b.box(edge,y+1.23,d,.17,.12,.17,gild)
        if(ctx.low)continue
        for(const dy of [.24,.86]){
          const mid=[edge,qLevel(d+.8)+.55,d+.8]
          b.rod([edge,y+dy,d],mid,.035,iron,4)
          b.rod(mid,[edge,qLevel(d+1.6)+dy,d+1.6],.035,iron,4)
        }
        b.box(edge+s*.15,y-.37,d,.43,.87,.19,green)
        b.rod([edge+s*.32,y-.06,d],[edge+s*.2,y-.76,d],.13,gild,5,.044)
      }
    }
    if(over){
      b.beam([0,h-.43,a],[0,k-.43,c],29.6,.91,granite)
      for(let u=-12;u<=12;u+=4)b.beam([u,h-.93,a],[u,k-.93,c],.26,.52,iron)
    }
  }
  // Five continuous girder spans on four sets of river piers.
  for(let i=1;i<5;i++){
    const d=19.2*i,y=qLevel(d),base=WATER-STREET-2
    b.box(0,y-1.26,d,30.2,.64,1.85,iron)
    for(let u=-13;u<=13;u+=6.5){
      b.rod([u,base,d],[u,y-1.47,d],.93,green,10,.72)
      b.rod([u,y-2,d],[u,y-1.46,d],.78,iron,10,1.05)
      solid(u,(y-1.46+base)/2,d,1.76,y-1.46-base,1.76,'pier')
    }
  }
  for(const d of [-64,-12,0,19.2,38.4,57.6,76.8,96,108,159]){
    const y=qLevel(d)
    for(const s of sides){
      const u=14.68*s
      b.rod([u,y,d],[u,y+7.86,d],.147,iron,8,.082)
      b.rod([u,y+.11,d],[u,y+1.41,d],.33,iron,8,.2)
      for(const v of [1.38,5.44,7.62])b.box(u,y+v,d,.39,.13,.39,gild)
      for(const e of sides){
        b.rod([u,y+5.45,d],[u,y+6.47,d+.76*e],.07,green,5)
        b.sphere(u,y+6.6,d+.76*e,.26,.39,.26,lamp,6,5)
      }
    }
    b.rod([-14.68,y+7.44,d],[14.68,y+7.44,d],.036,black,4)
    for(const s of sides)b.rod([s*1.9,y+7.44,d],[s*1.9,y+6.93,d],.038,black,4)
  }
  for(const d of [-62,-11,110,162]){
    for(let j=-10;j<=10;j++)b.box(j,.104,d,.53,.018,3.26,cream)
    for(const s of sides){
      const u=s*10.92
      b.box(u,1.21,d,.12,2.42,.12,iron)
      b.box(u,2.42,d,.47,1.16,.31,black)
      for(const dir of sides)for(const [i,col] of [0x982d25,0xc79632,0x41ba84].entries())
        b.sphere(u,2.77-i*.35,d+dir*.17,.132,.132,.049,col,6,4)
    }
  }
  for(const [d,label] of qStops)for(const s of sides){
    const u=s*4.94
    box(u,.18,d,2.91,.32,37,granite,'bridge')
    b.box(s*3.64,.356,d,.19,.025,36.9,yellow)
    for(const e of sides){
      const v=d+e*18.5
      b.beam([u,.28,v],[u,.02,v+e*2.8],2.91,.12,granite)
      solid(u,.15,v+e*1.4,2.91,.12,2.8,'bridge',-e*.26/2.8)
    }
    box(u,3.49,d,2.91,.16,13.8,green,'shelter')
    for(const offset of [-6,0,6])box(s*6.11,1.88,d+offset,.13,3.12,.13,iron,'shelter')
    for(const offset of [-3,3])box(s*5.95,.59,d+offset,.61,.5,3,iron,'seat')
    b.push(s*5.98,2.71,d,-s*Math.PI/2)
    b.box(0,0,0,8.5,.93,.11,iron)
    for(const yaw of [0,Math.PI]){
      b.push(0,0,0,yaw)
      stopLabel(b,label,.067,.46,cream)
      b.pop()
    }
    b.pop()
  }
  b.pop()
  b.build(ctx,{name:'Queens Bridge and Route 58'})
}
