import {skin} from './surface.js'

const rubber=0x17171b,trim=0x1c1d22,dark=0x101116
const glass={color:0x1a2229,kind:'glass'},chrome={color:0xb9bec4,kind:'iron'},alloy={color:0x8d939b,kind:'iron'}
const lerp=(a,b,t)=>a+(b-a)*t
const curve=(list,z)=>{
  // Piecewise smooth profile through [z,y] stations, nose first.
  if(z>=list[0][0])return list[0][1]
  for(let i=1;i<list.length;i++)if(z>=list[i][0]){
    const [a,p]=list[i-1],[b,q]=list[i],t=(a-z)/(a-b)
    return lerp(p,q,t*t*(3-2*t))
  }
  return list.at(-1)[1]
}

// Proportions of the cars seen most in Tehran. Fractions along the length
// run from the nose at +.5 to the tail at -.5.
export const shapes={
  Pride:{nose:.70,cowl:.90,deck:.98,tail:.90,screen:[.235,.045],rear:[-.30,-.475],axle:[.315,-.295],wheel:.275,cut:.10,lamp:[.30,.13]},
  Peykan:{nose:.80,cowl:.90,deck:.93,tail:.86,screen:[.175,.055],rear:[-.215,-.315],axle:[.31,-.27],wheel:.30,cut:.045,boot:true,round:true,lamp:[.17,.17]},
  'Peugeot 206':{nose:.68,cowl:.94,deck:1.0,tail:.92,screen:[.27,.035],rear:[-.33,-.485],axle:[.33,-.31],wheel:.30,cut:.17,lamp:[.42,.15]},
  Samand:{nose:.72,cowl:.94,deck:1.02,tail:.95,screen:[.21,.045],rear:[-.225,-.36],axle:[.305,-.29],wheel:.31,cut:.14,boot:true,lamp:[.36,.15]},
  Taxi:{nose:.72,cowl:.94,deck:1.02,tail:.95,screen:[.21,.045],rear:[-.225,-.36],axle:[.305,-.29],wheel:.31,cut:.14,boot:true,taxi:true,lamp:[.36,.15]}
}

function wheels(b,w,positions,r,spokes=5,far=false){
  for(const z of positions)for(const s of [-1,1]){
    const x=s*(w/2-.215),face=s*(w/2-.012)
    if(far){
      b.rod([x,r,z],[face,r,z],r,rubber,10)
      b.rod([face,r,z],[face+s*.012,r,z],r*.68,alloy,8)
      continue
    }
    b.rod([x,r,z],[face,r,z],r,rubber,26)
    b.rod([face-s*.01,r,z],[face+s*.006,r,z],r*.72,0x2b2d33,24)
    b.rod([face,r,z],[face+s*.012,r,z],r*.70,alloy,24,r*.64)
    b.rod([face+s*.011,r,z],[face+s*.015,r,z],r*.57,0x191a1e,20)
    for(let j=0;j<spokes;j++){
      const a=j*2*Math.PI/spokes
      b.beam([face+s*.018,r,z],[face+s*.014,r+r*.60*Math.cos(a),z+r*.60*Math.sin(a)],.075,.018,alloy,[1,0,0])
    }
    b.rod([face,r,z],[face+s*.028,r,z],.052,chrome,12)
  }
}

// The far version keeps the silhouette, glass and lamps for cars beyond a block.
export function saloon(b,name,w,d,h,color,far=false){
  const c=shapes[name],half=w/2,enamel={color,kind:'paint'}
  const at=f=>f*d
  const R=c.wheel,arch=R+.065,axles=c.axle.map(at)
  const deck=[[at(.5),c.nose],[at(.43),lerp(c.nose,c.cowl,.55)],[at(c.screen[0]),c.cowl],
    [at(c.screen[1]),c.deck-.03],[at(c.rear[0]),c.deck],[at(c.rear[1]),c.deck],[at(-.5),c.tail]]
  const stations=new Set()
  const count=far?10:26
  for(let i=0;i<=count;i++)stations.add(+(at(.5)-i*d/count).toFixed(3))
  for(const e of far?[.05]:[.012,.035,.07,.12])for(const s of [-1,1])stations.add(+(s*(at(.5)-e)).toFixed(3))
  for(const a of axles)for(let i=-7;i<=7;i+=far?7:1)stations.add(+(a+arch*Math.sin(i*Math.PI/14.01)).toFixed(3))
  const zs=[...stations].sort((a,b)=>b-a)
  const plan=z=>{
    // Rounded corners in plan. The Peykan keeps a square jaw.
    const e=Math.max(0,1-(d/2-Math.abs(z))/(c.cut*3.2))
    return half*(1-c.cut*.95*e*e)
  }
  const lip=z=>axles.reduce((y,a)=>{
    const k=arch*arch-(z-a)**2
    return k>0?Math.max(y,R+Math.sqrt(k)):y
  },0)
  const rows=zs.map(z=>{
    const x=plan(z),top=curve(deck,z),end=Math.max(0,1-(d/2-Math.abs(z))/.12)
    const y=v=>Math.max(v,Math.min(lip(z),top-.12))
    const drop=.05*end*end
    const half=[
      [x*.90,y(.20+drop)],[x*.975,y(.27+drop*.5)],[x*(1-.012*end),y(.44)],[x,y(.56)],[x*.992,y(lerp(.60,top,.55))],
      [x*.965,Math.max(top-.10,y(0))-drop*.6],[x*.915,top-.032-drop],[x*.80,top-drop],[x*.42,top+.022-drop],[0,top+.028-drop]
    ]
    return [...half.map(([X,Y])=>[X,Y,z]),...half.slice(0,-1).reverse().map(([X,Y])=>[-X,Y,z])]
  })
  skin(b,rows,(i,j)=>{
    const k=Math.min(j,rows[0].length-2-j)
    return k===0?trim:enamel
  })
  // Close the nose and tail.
  for(const [row,s] of [[rows[0],1],[rows.at(-1),-1]]){
    const n=row.length
    for(let j=0;j<(n-1)/2;j++){
      const a=row[j],e=row[j+1],f=row[n-2-j],g=row[n-1-j]
      const style=a[1]<.36?trim:enamel
      if(s>0)b.quad(g,a,e,f,style);else b.quad(a,g,f,e,style)
    }
  }
  b.box(0,.33,0,w*.86,.24,d*.9,dark)
  // Greenhouse: raked screens, tumblehome sides and a crowned roof.
  const [z1,z2]=c.screen.map(at),[z3,z4]=c.rear.map(at)
  const zg=[]
  for(let i=0;i<=5;i++)zg.push(lerp(z1,z2,i/5))
  for(let i=1;i<=10;i++)zg.push(lerp(z2,z3,i/10))
  for(let i=1;i<=5;i++)zg.push(lerp(z3,z4,i/5))
  const roof=z=>{
    const lo=curve(deck,z)
    if(z>z2)return lerp(lo,h-.045,Math.sin((z1-z)/(z1-z2)*Math.PI/2*.94)/Math.sin(Math.PI/2*.94))
    if(z<z3)return lerp(lo,h-.05,Math.sin((z-z4)/(z3-z4)*Math.PI/2*.92)/Math.sin(Math.PI/2*.92))
    const t=(z2-z)/(z2-z3)
    return h-.045+.045*Math.sin(Math.PI*t)-.005*t
  }
  const cabin=zg.map(z=>{
    const lo=curve(deck,z)-.045,hi=roof(z),t=Math.max(0,(hi-lo)/(h-lo))
    const belt=half*.925,crown=half*lerp(.90,.735,t)
    const side=[[belt,lo],[lerp(belt,crown,.12),lerp(lo,hi,.13)],[lerp(belt,crown,.86),lerp(lo,hi,.84)],
      [crown,hi-.035*t],[crown*.93,hi],[crown*.5,hi+.012],[0,hi+.016]]
    return [...side.map(([x,y])=>[x,y,z]),...side.slice(0,-1).reverse().map(([x,y])=>[-x,y,z])]
  })
  const last=cabin[0].length-2
  const pillar=5+(c.boot?5:5)
  skin(b,cabin,(i,j)=>{
    const k=Math.min(j,last-j)
    const screen=i<5||i>=15
    if(k>=4)return screen?glass:enamel
    if(k===1&&i>=2&&i<=(c.boot?15:13))return i===pillar?trim:glass
    if(k===3&&!screen)return trim
    return k===0?trim:enamel
  })
  if(far){
    wheels(b,w,axles,R,0,true)
    for(const s of [-1,1]){
      b.box(s*w*.36,c.nose-.055,d/2-.02,c.lamp[0]*.8,c.lamp[1]*.8,.08,{kind:'light',color:0xfff4d8,glow:.95})
      b.box(s*w*.38,c.tail-.13,-d/2+.02,.17,.17,.10,{kind:'light',color:0xd3171c,glow:.9})
    }
    b.box(0,.40,d/2-.02,w*.6,.14,.06,dark)
    if(c.taxi)b.box(0,h+.10,-.08,.62,.15,.20,{color:0xfff3cf,kind:'light',glow:.9})
    return
  }
  // Shut lines, handles, sills, mirrors.
  for(const s of [-1,1]){
    const X=s*half*1.002
    for(const z of [lerp(z1,z2,.35),lerp(z2,z3,.5),lerp(z2,z3,1)]){
      const lo=Math.max(.36,lip(z)+.02),hi=curve(deck,z)-.10
      if(hi>lo)b.box(X-s*.004,(lo+hi)/2,z,.010,hi-lo,.006,0x3a3b40)
    }
    for(const f of [.42,.92])b.box(X,c.deck-.18,lerp(z2,z3,f),.03,.028,.16,c.round?chrome:enamel)
    if(c.round)b.box(X,.60,0,.014,.03,d*.36,chrome)
    const mz=lerp(z1,z2,.42)
    b.sphere(s*(half+.075),c.cowl+.085,mz,.095,.07,.055,enamel,12,8)
    b.box(s*(half+.075),c.cowl+.085,mz-.05,.14,.095,.012,glass)
    b.beam([s*half*.93,c.cowl+.03,mz],[s*(half+.05),c.cowl+.06,mz],.03,.04,trim)
  }
  wheels(b,w,axles,R,c.round?8:5)
  // Face: grille, lamps, bumpers, fog lights.
  const front=d/2,white={kind:'light',color:0xfff4d8,glow:.95},red={kind:'light',color:0xd3171c,glow:.9}
  const ly=c.nose-.055,[lw,lh]=c.lamp
  b.box(0,ly-.01,front-.004,w*.42,.12,.03,dark)
  for(let i=0;i<4;i++)b.box(0,ly-.055+i*.03,front+.012,w*.41,.008,.012,chrome)
  b.box(0,.38,front-.03,w*.60,.11,.09,dark)
  b.box(0,c.round?.47:.50,front-.02,w*(c.round?.94:.80),c.round?.09:.05,c.round?.16:.09,c.round?chrome:enamel)
  for(const s of [-1,1]){
    const lx=s*(w*.40-(c.round?.02:lw*.18))
    if(c.round){
      b.rod([lx,ly,front-.06],[lx,ly,front+.02],.098,chrome,20)
      b.rod([lx,ly,front],[lx,ly,front+.03],.082,white,20,.07)
    }else{
      b.sphere(lx,ly,front-.055,lw*.55,lh*.62,.075,{color:0xa9b8c4,kind:'glass'},16,10)
      b.sphere(lx-s*lw*.12,ly,front-.035,lw*.23,lh*.46,.075,white,14,8)
      b.sphere(lx+s*lw*.28,ly-.005,front-.05,lw*.17,lh*.38,.07,{kind:'light',color:0xf0953a,glow:.55},10,6)
    }
    b.rod([s*w*.36,.38,front-.02],[s*w*.36,.38,front+.024],.045,chrome,12)
    const ty=c.tail-.10,tw=c.round?.10:.17
    b.box(s*(half*.93-tw/2),ty-.03,-front+.03,tw,.17,.10,red)
    b.box(s*(half*.93-tw/2),ty-.075,-front+.024,tw*.98,.045,.10,{color:0xe9e5dc,kind:'glass'})
  }
  b.box(0,.48,-front+.02,w*.86,.11,.10,c.round?chrome:enamel)
  b.box(0,.36,-front+.03,w*.72,.07,.09,dark)
  b.rod([-w*.28,.27,-front+.12],[-w*.28,.27,-front-.03],.028,chrome,10)
  if(c.taxi){
    b.box(0,h+.10,-.08,.62,.15,.20,{color:0xfff3cf,kind:'light',glow:.9})
    b.box(0,h+.02,-.08,.68,.03,.24,trim)
  }
}

export function coach(b,w,d,h,color,metro=false){
  // Rounded shell with a continuous glazing band.
  const enamel={color,kind:'paint'},cream={color:0xe9ebea,kind:'paint'},half=w/2,base=metro?.55:.34
  const zs=[]
  for(const e of [0,.04,.12,.26,.5])zs.push(d/2-e)
  const n=metro?10:9
  for(let i=1;i<n;i++)zs.push(d/2-.5-i*(d-1)/n)
  for(const e of [.5,.26,.12,.04,0])zs.push(-d/2+e)
  const rows=zs.map(z=>{
    const e=Math.max(0,1-(d/2-Math.abs(z))/.5),x=half*(1-.10*e*e),t=h-.16*e*e
    const side=[[x*.97,base],[x,base+.12],[x,1.02],[x,1.22],[x*.985,h*.74],[x*.97,h*.80],[x*.94,t-.14],[x*.82,t-.03],[x*.4,t],[0,t]]
    return [...side.map(([X,Y])=>[X,Y,z]),...side.slice(0,-1).reverse().map(([X,Y])=>[-X,Y,z])]
  })
  const last=rows[0].length-2
  skin(b,rows,(i,j)=>{
    const k=Math.min(j,last-j)
    return k===3?glass:k===4?trim:k<2?enamel:k===2?enamel:cream
  })
  for(const [row,s] of [[rows[0],1],[rows.at(-1),-1]]){
    const m=row.length
    for(let j=0;j<(m-1)/2;j++){
      const a=row[j],e=row[j+1],f=row[m-2-j],g=row[m-1-j]
      const style=j===3?glass:j===2?(s>0?glass:enamel):j<2?enamel:cream
      if(s>0)b.quad(g,a,e,f,style);else b.quad(a,g,f,e,style)
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<=n;i++)b.box(s*half*.995,(1.22+h*.74)/2,d/2-.5-i*(d-1)/n,.03,h*.74-1.22,.09,trim)
    for(const f of metro?[-.36,-.12,.12,.36]:[-.25,.08,.36]){
      b.box(s*(half+.002),(base+h*.76)/2+.02,f*d,.02,h*.76-base-.12,1.15,trim)
      for(const q of [-.29,.29])b.box(s*(half+.012),(base+h*.76)/2+.05,f*d+q,.012,h*.76-base-.34,.50,glass)
    }
    for(const f of [-1,1])b.box(s*half*.70,.78,f*(d/2+.005),.34,.15,.05,{kind:'light',color:f>0?0xfff4d8:0xd3171c,glow:.95})
  }
  b.box(0,h+.10,-d*.12,w*.62,.22,d*.34,0xb9bcbf)
  b.box(0,base+.02,0,w*.86,.40,d*.95,dark)
  if(metro)for(const z of [-d*.33,d*.33])b.box(0,.32,z,w*.78,.56,2.4,dark)
  else wheels(b,w,[d*.30,-d*.29],.48,8)
}
