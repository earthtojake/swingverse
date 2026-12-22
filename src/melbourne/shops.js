import {heritageBay} from './littleBourke.js'
import {diningBay} from './dining.js'
// Centre lines measured from the Road Segment polygons in lanes.json.
// Keep separate runs at intersections and the return bends in Rutledge.
import {drape,elevation} from './grade.js'
import {Batch,rng} from '../world/batch.js'
import {STREET} from '../island/landmarks/kit.js'
import {geometry} from '../game/motion/geometry.js'
import {gold,brass,milk,pitch,glass,iron,heron,slash,ring,inset,lettering} from '../world/bridge/landing/relief.js'
import {chinatown,lantern} from './chinatown.js'

export const lanes=[
  ['Degraves Street',121.6,-165.3,217,-166,'cafe'],
  ['Centre Place',63,-172,111,-172,'coffee'],
  ['Hardware Lane',-448,71.4,-353,71.5,'dining'],
  ['Hardware Lane',-342,70.9,-246.5,70.9,'dining'],
  ['Hosier Lane',121,-474.5,216,-474.5,'paint'],
  ['Rutledge Lane',155,-455,185,-455,'paint'],
  ['Rutledge Lane',153,-471,153,-455,'paint'],
  ['Rutledge Lane',187,-471,187,-455,'paint'],
  ['Chinatown',-349,-312,-350,-513,'china'],
  ['Chinatown',-350.5,-544,-351.7,-745,'china'],
  ['Little Bourke Street',-351.9,-776,-353.4,-975,'hill'],
  ['Cohen Place',-424,-684.5,-356,-684.5,'china'],
  ['Manchester Lane',14,-224,111,-224,'coffee'],
  ['Scott Alley',121,-232,147,-232,'coffee'],
  ['Cocker Alley',121,-244,147,-244,'coffee'],
  ['Howey Place',-110,-211,-55.5,-211,'coffee'],
  ['Howey Place',-55.5,-211,-55.5,-254,'coffee'],
  ['Presgrave Place',-81,-211,-81,-251,'frames'],
  ['Union Lane',-217,-190.7,-121,-190.7,'paint'],
  ['The Causeway',-217,-150.55,-121,-150.55,'coffee'],
  // Centre lines and half widths of the side approaches to Little Bourke.
  ['Market Lane',-345,-664.4,-251,-664.05,'market',2.8],
  ['Tattersalls Lane',-450,-353.4,-355,-353.8,'back',1.6],
  ['Heffernan Lane',-450,-453.9,-355,-453.6,'back',2.58],
  ['Brien Lane',-345,-605.35,-250,-604.95,'back',1.2],
  ['Coverlid Place',-345,-583.96,-275,-583.66,'back',2.36],
  ['Globe Alley',-397,-340.7,-355,-340.8,'back',2.04],
  ['Star Alley',-343,-335.7,-301,-335.7,'back',1.26],
  ['Dean Alley',-344,-463,-298,-462.9,'back',1.61]
]
const sides=[-1,1]
const wood={kind:'wood',color:0x804738},cream={kind:'paint',color:0xffe0ac}
const reds=[0x97222b,0xd74828,0x264a46,0x184463,0x951942]
const cloth=[0x385652,0x803b3d,0x29394e,0xbf7239,0x444042]
const dining=['OSTERIA','BAR','VINO','PIZZA','BISTRO','GRILL','TAPAS']
const cafes=['COFFEE','BAKERY','ESPRESSO','BOOKS','BRUNCH','GELATO','PASTA','DELI']
const china=['DUMPLINGS','TEA HOUSE','NOODLES','GROCER','HOT POT','DIM SUM','BBQ','KARAOKE','HERBS']
const colours=[0xf34d56,0x35cbc1,0xf2ad38,0x946ace,0x2678c8,0xe33d93]
const paints=colours.map(color=>({kind:'paint',color}))

// Original layered wall paintings, with the same brush primitives used
// for the Manhattan waterfront reliefs. No photographed artwork is bundled.
export function mural(b,w,h,id,low){
  const rand=rng(324+id),ink=paints[id%6],pop=paints[(id+2)%6],mid=paints[(id+4)%6]
  const mode=Math.floor(rand()*6)
  const y=h*(.41+rand()*.25),r=Math.min(w*(.23+rand()*.102),h*.31)
  inset(b,0,h/2,0,w,h,id%3?pitch:mid)
  for(let i=0;i<(low?6:15);i++){
    const x=w*(rand()-.5)*.72,v=h*(.2+.6*rand())
    slash(b,x,v,x+w*(rand()-.5)*.25,v+(rand()-.5)*h*.37,.015+i*.002,
      .15+rand()*.89,paints[Math.floor(rand()*6)],.02)
  }
  if(mode>=3){
    // Roller doors, torn poster layers and staggered hand-painted strokes.
    if(mode===3){
      for(let i=0;i<23;i++)inset(b,0,.1+i*.16,.045,w*.92,.135,i%2?iron:pitch)
      b.box(0,3.84,.13,w,.27,.28,iron)
    }
    for(let i=0;i<7;i++){
      const x=(rand()-.5)*w*.68,v=h*(.23+rand()*.54)
      const size=rand()*.68+.41
      const at=.06+i*.012
      inset(b,x,v,at,size,size*1.29,paints[(id+i)%6])
      inset(b,x,v+.43*size,at+.002,size*.84,size*.12,cream)
      ring(b,x,v,at+.004,size*.31,size*.17,pitch,9)
      inset(b,x,v-.41*size,at+.006,size*.72,size*.057,pitch)
    }
    const tag=['BEAT','MIST','FLOW','WILD','NOVA','DRIP','SLY','RUSH'][id%8]
    const size=w/(tag.length+.5)
    for(const [i,c] of [...tag].entries()){
      const x=(i-(tag.length-1)/2)*size*.9,v=1.89+.43*Math.sin(i*1.7+id)
      for(const [k,color] of [pitch,pop,cream].entries()){
        lettering(b,c,x-.08*k,v+.08*k,.16+k*.015,size*1.39,color)
      }
      slash(b,x-.4,v-.76,x+.44,v-1.39,.21,.18,ink,.03)
    }
    if(mode===4)for(let i=0;i<3;i++)heron(b,(i-1)*w*.27,h*.77+Math.cos(i)*.45,.17,w*.14,1,cream,mid)
    if(!low)b.rod([w*.44,0,.24],[w*.44,h,.24],.091,iron,6)
    return
  }
  ring(b,0,y,.05,r*1.12,0,pitch,24)
  ring(b,0,y,.06,r,0,ink,24)
  ring(b,0,y,.07,r*.82,r*.76,cream,20)
  b.push(0,0,.1)
  if(mode===0)heron(b,0,y,0,r*.97,id%2?1:-1,cream,pop)
  if(mode===1){
    for(const side of sides)for(let j=0;j<10;j++){
      const point=k=>[r*(k/5-1),y+side*.51*r*Math.sin(k*Math.PI/10),0]
      b.tri([0,y,0],point(j),point(j+1),cream)
    }
    ring(b,0,y,.013,r*.48,0,mid,18)
    ring(b,0,y,.027,r*.32,0,pitch,16)
    ring(b,-r*.14,y+r*.14,.038,r*.085,0,milk,10)
  }
  if(mode===2){
    for(let j=0;j<12;j++){
      const p=(k,a)=>[a*r*Math.cos(k*Math.PI/6),y+a*r*Math.sin(k*Math.PI/6),0]
      b.tri(p(j,.24),p(j+.2,1.11),p(j+1,.39),j%2?pop:cream)
    }
    ring(b,0,y,.02,r*.36,0,mid)
  }
  b.pop()
  for(let j=0;j<9;j++){
    const x=(j-4)*w/10
    slash(b,x,.2,x,.33+rand()*.75,.17,.11,paints[(id+j)%6],.02)
  }
  if(!low)for(let j=0;j<4;j++){
    const left=(rand()-.5)*w*.67
    slash(b,left,.22,left+.53,.89,.19,.13,pop,.015)
    slash(b,left+.53,.89,left-.19,.66,.2,.13,cream,.015)
  }
}

// Presgrave's small framed works are individual reliefs on the brickwork.
function pictures(b,w,id,low){
  const rand=rng(id+702)
  for(let i=0;i<(low?6:10);i++){
    const x=(i%5-2)*w*.18,y=1.28+Math.floor(i/5)*1.46+rand()*.53
    const a=.55+rand()*.37,h=.64+rand()*.41
    const ink=paints[(id+i)%6],paper=paints[(id+i+2)%6]
    b.box(x,y,.059,a,h,.118,[cream,brass,wood,iron][i%4])
    inset(b,x,y,.124,a-.11,h-.11,pitch)
    inset(b,x,y,.132,a-.2,h-.2,paper)
    if(i%3===0)heron(b,x,y,.146,.21,1,cream,ink)
    else if(i%3===1){
      ring(b,x,y,.14,.155,0,cream,10)
      ring(b,x+.04,y+.03,.145,.094,0,ink,8)
    }else for(const k of [-1,0,1])
      slash(b,x-.13,y+k*.11-.08,x+.13,y+k*.11+.08,.145,.064,k?ink:pitch)
  }
}

// The narrower service alleys have roller doors and loading lights
// between premises. Keep their fixtures against the wall.
function loadingBay(b,w,id,low){
  const metal={kind:'zinc',color:[0x445163,0x788086,0x44534e,0x635259][id%4]}
  const shutter=w-2.24
  inset(b,-.82,1.66,.04,shutter,3.32,metal)
  for(const s of sides)b.box(-.82+s*shutter/2,1.7,.09,.11,3.4,.15,iron)
  for(let j=0;j<17;j+=low?3:1)inset(b,-.82,.1+j*.185,.063,shutter,.024,iron)
  b.box(-.82,3.28,.16,shutter+.29,.36,.32,metal)
  const x=w/2-.88
  inset(b,x,1.18,.04,1.1,2.36,pitch)
  inset(b,x,1.17,.06,.97,2.22,wood)
  b.box(x-.29,1.13,.11,.24,.05,.09,brass)
  b.box(x,2.65,.16,.8,.15,.26,iron)
  b.box(x,2.59,.21,.66,.05,.22,milk)
  if(!low){
    b.rod([x+.68,0,.09],[x+.68,3.72,.09],.057,iron,5)
    for(const y of [.38,2.28,3.52])b.box(x+.68,y,.08,.18,.08,.17,brass)
  }
}

function counter(b,w,kind,id,low,tenant){
  const east=kind==='china',dine=kind==='dining',small=kind==='coffee'
  const signs=east?china:dine?dining:cafes
  const label=tenant??signs[id%signs.length]
  const paint={kind:'paint',color:tenant==='FLOWER DRUM'?0x9c1e28:tenant&&east?0x30252a:(east?reds:cloth)[id%5]}
  const light=east&&id%3===1?{kind:'light',color:0xff8d66}:milk
  const h=small?3.18:3.55+.115*(id%4)
  inset(b,0,h/2,0,w,h,paint)
  inset(b,0,1.52,.025,w-.24,2.83,id%4===1?pitch:glass)
  // A lit display behind the counter, with open service windows on
  // alternating bays. Adjacent fronts have different sill heights.
  if(id%3!==1){
    const u=id%2?-.81:.81
    const width=w-2.07
    inset(b,u,1.67,.045,width,1.66,id%3?wood:iron)
    for(let j=0;j<2;j++){
      inset(b,u,1.04+j*.64,.059,width,.075,brass)
      for(let k=-3;k<=3;k++){
        const v=k*width/7
        const tall=.14+((id+j+k+4)%4)*.085
        inset(b,u+v,1.08+j*.64+tall/2,.076,width/13,tall,[gold,cream,paint][(id+4+k)%3])
      }
    }
  }
  for(const side of sides){
    b.box(side*(w/2-.09),1.5,.12,.18,3,.24,wood)
    for(const y of [.3,2.64])inset(b,side*w*.25,y,.068,w*.47,.17,brass)
  }
  const door=(id%2?1:-1)*(w*.5-.94)
  inset(b,door,1.36,.089,1.36,2.64,pitch)
  inset(b,door,1.45,.11,1.11,2.29,glass)
  b.box(door+.44,1.22,.18,.045,.51,.07,brass)
  const u=door>0?-.81:.81
  for(let j=-1;j<=1;j++){
    const x=u+j*(w-1.96)/3
    b.box(x,1.49,.099,.064,2.61,.093,wood)
    if(!low&&(id%2===0||j===0)){
      b.rod([x,2.6,.19],[x,2.09,.19],.014,iron,4)
      b.rod([x,1.95,.19],[x,2.17,.19],.17,light,7,.054)
    }
  }
  b.box(u,.89,.21,w-1.92,.095,.4,wood)
  if(id%3===1){
    inset(b,u,1.69,.162,1.45,1.37,cream)
    inset(b,u,1.69,.17,1.34,1.26,pitch)
    lettering(b,'MENU',u,2.09,.18,.2,cream)
    for(let j=0;j<4;j++)inset(b,u,1.34+j*.16,.185,.78+j*.071,.039,cream)
  }
  b.box(0,h-.34,.16,w,.81,.23,id%2?paint:pitch)
  lettering(b,label,0,h-.34,.3,Math.min(.47,(w-.3)/label.length),light)
  if((!east&&id%4!==0)||id%3===0){
    const d=small?.56:id%3?.98:1.45
    b.box(0,h+.14,d/2,w,.14,d,paint)
    b.box(0,h+.04,d,w,.24,.08,paint)
    if(id%2===0)for(let i=-3;i<=3;i++)b.box(i*w/7,h+.04,d+.05,w/14,.24,.028,cream)
    b.box(0,h+.045,d*.76,w*.86,.036,.055,light)
  }
  if(east){
    for(const y of [4.05,6.45])b.box(-w*.34,y,.34,.065,.081,.7,iron)
    b.push(-w*.34,0,.81,Math.PI/2)
    b.box(0,5.27,0,1.16,3.36,.22,paint)
    for(const s of sides){
      b.push(0,0,0,s===1?0:Math.PI)
      inset(b,0,5.27,.12,1.04,3.18,pitch)
      const word=tenant?(tenant==='FLOWER DRUM'?'DRUM':'HU'):['YUM','TEA','WOK','TEA','HOT','YUM','BBQ','BAR','SUN'][id%9]
      for(let i=0;i<word.length;i++)lettering(b,word[i],0,5.28+((word.length-1)/2-i)*.93,.137,.68,light)
      b.pop()
    }
    b.pop()
    for(const s of sides)lantern(b,s*w*.32,2.59,.61,.195,low)
  }else if(!low&&id%3!==0&&!small){
    b.box(w*.29,3.12,.56,.06,.06,1.12,iron)
    b.push(w*.29,0,.69,Math.PI/2)
    b.box(0,2.75,0,1,.68,.1,iron)
    for(const s of sides){
      b.push(0,0,0,s===1?0:Math.PI)
      ring(b,0,2.75,.064,.26,.228,gold)
      lettering(b,label[0],0,2.75,.083,.32,milk)
      b.pop()
    }
    b.pop()
  }
}

function terrace(b,x,z,yaw,id,low){
  b.push(x,0,z,yaw)
  const top={kind:'cloth',color:id%3?0x95382c:0x314547}
  if(id%3!==1){
    b.rod([0,0,0],[0,2.81,0],.047,iron,6)
    b.rod([0,2.24,0],[0,2.81,0],1.23,top,8,.075)
    b.rod([0,2.13,0],[0,2.24,0],1.23,top,8)
  }
  b.rod([0,.02,0],[0,.75,0],.073,iron,6)
  b.rod([0,.74,0],[0,.81,0],.5,wood,10)
  for(const s of sides){
    b.box(s*.82,.44,0,.43,.09,.44,iron)
    b.box(s*1.01,.69,0,.075,.54,.44,iron)
    for(const t of sides)b.box(s*.82,.215,t*.18,.32,.43,.046,iron)
    if(!low)b.rod([s*.31,.81,0],[s*.31,.96,0],.06,cream,7,.078)
  }
  b.pop()
}

function run(ctx,geo,[name,x,z,u,v,kind,laneHalf],index){
  const b=new Batch(),length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
  const yaw=Math.atan2(-dz,dx),art=kind==='paint',east=kind==='china'
  const half=laneHalf??(name==='Union Lane'?1.58:east?4.96:kind==='coffee'||kind==='frames'?1.62:art?2.54:3.23)
  const point=(d,h,r)=>{
    const a=x+d*dx-r*dz,c=z+d*dz+r*dx
    return {x:a,y:STREET+elevation(a,c)+h,z:c}
  }
  const wall=(d,s,h)=>geo.cast(point(d,h,0),point(d,h,s*9),.015)
  b.push(x,STREET,z,yaw)
  // Centre Place and the side lanes keep their narrower survey paving.
  if(length>80&&!laneHalf){
    for(let d=1;d<length-1;d+=1.18){
      const finish=kind==='dining'?0x975e51:east?0x4d4b55:0x665d69
      b.quad([d,.035,-half],[d,.035,half],[d+1.16,.035,half],[d+1.16,.035,-half],finish)
      for(const s of sides)b.box(d+.58,.067,s*(half-.24),1.15,.083,.11,iron)
    }
  }
  if(length>40&&!east&&kind!=='hill'){
    // Enamel blades face along the lane and back towards the crossing.
    const text=name.toUpperCase().replace('STREET','ST')
    const w=text.length*.157+.2
    for(const end of sides){
      const k=end===1?length-1.8:1.8
      const edge=half-.18
      b.push(k,0,end*edge,end*Math.PI/2)
      b.rod([0,0,0],[0,3.62,0],.046,iron,5)
      b.box(w/2,3.32,0,w,.43,.085,{kind:'paint',color:0x08664d})
      for(const turn of [0,Math.PI]){
        b.push(w/2,3.32,0,turn)
        lettering(b,text,0,0,.053,.186,cream)
        b.pop()
      }
      b.pop()
    }
  }
  const n=Math.max(2,Math.round(length/(art||kind==='frames'?5.2:6.9))),step=length/n
  for(const s of sides)for(let i=0;i<n;i++){
    const d=step*(i+.5),id=i+17*index+(s===1?4:0)
    if(name==='Chinatown'&&heritageBay(x+d*dx-s*half*dz,z+d*dz+s*half*dx))continue
    // Keep the open container yard at 27–29 Tattersalls Lane.
    if(name==='Tattersalls Lane'&&s===1&&Math.abs(x+d+424)<9)continue
    // The museum has its own recessed entrance and display boards.
    if(name==='Cohen Place'&&s===-1&&x+d-step/2< -408)continue
    // Sample both ends and the middle of each bay. An open cross lane
    // must stay open even if a long façade is present on either side.
    const samples=[-.46,-.23,0,.23,.46].map(k=>wall(d+k*step,s,2))
    const near=Math.min(...samples),far=Math.max(...samples)
    if(near<1.4||far>=8.8||far-near>1.35)continue
    const width=step-.1
    const high=wall(d,s,7.8)<near+.8
    const h=art&&high?7.7:high?7.4:3.95
    const venue=diningBay(name,x,s,i)
    const r=near-.18
    b.push(d,0,s*r,s===1?Math.PI:0)
    b.box(0,h/2,-(far-r)/2,width,h,far-r,art?pitch:{kind:'brick',color:id%2?0x805353:0xa67867})
    if(kind==='frames')pictures(b,width,id,ctx.low)
    else if(art)mural(b,width,h,id,ctx.low)
    else if(kind==='back'&&id%4!==0)loadingBay(b,width,id,ctx.low)
    else{
      if(high)for(const j of [-1,0,1]){
        const a=j*width*.29
        inset(b,a,5.76,.022,1.29,2.06,glass)
        b.box(a,4.7,.08,1.58,.16,.22,cream)
        b.box(a,6.86,.07,1.55,.21,.2,cream)
        inset(b,a,5.76,.046,.074,2,wood)
      }
      const tenant=kind==='market'&&Math.abs(x+d+294)<3?(s===1?'FLOWER DRUM':'HUTONG'):undefined
      if(kind==='back'&&laneHalf<1.7)loadingBay(b,width,id,ctx.low)
      else counter(b,width,kind==='market'?'china':kind==='back'?'coffee':kind,id,ctx.low,venue?.[1]??tenant)
    }
    b.pop()
    const p=point(d,h/2,s*(far+r)/2)
    ctx.solid(p.x,p.y,p.z,width,h,far-r,{yaw})
    // Represent larger pavement licences by pairs of settings. Keep
    // the centre route, side-street openings and narrow coffee lane free.
    const seats=venue?.[2]??0
    if((kind==='cafe'||kind==='dining')&&r>3&&seats){
      const side=s*(r-.87)
      for(const offset of seats>=30?[-1.36,1.36]:[0]){
        terrace(b,d+offset,side,0,id+(offset>0?1:0),ctx.low)
        const table=point(d+offset,.41,side)
        ctx.solid(table.x,table.y,table.z,2.07,.82,.96,{yaw,grip:false,tag:'prop'})
      }
    }
  }
  // Strings spanning the actual wall separation, clear of side streets.
  if(kind==='dining'||east)for(let d=11;d<length-9;d+=east?18:14){
    const a=wall(d,-1,6.5),c=wall(d,1,6.5)
    if(Math.max(a,c)>8.6)continue
    let prev=[d,6.5,-a]
    for(let j=1;j<=10;j++){
      const t=j/10,p=[d,6.5-4.8*t*(1-t),-a+t*(a+c)]
      b.rod(prev,p,.026,iron,4)
      if(east&&j%2)lantern(b,d,p[1]-.36,p[2],.26,ctx.low)
      if(!east)b.sphere(d,p[1]-.08,p[2],.084,.122,.084,milk,5,3)
      prev=p
    }
  }
  b.pop()
  const mesh=b.build(ctx,{name:name+' shopfronts'})
  drape(mesh)
  const reach=ctx.low?130:235
  ctx.tick(()=>{
    if(!ctx.camera)return
    const p=ctx.camera.position
    const t=Math.max(0,Math.min(length,(p.x-x)*dx+(p.z-z)*dz))
    mesh.visible=(x+t*dx-p.x)**2+(z+t*dz-p.z)**2+(p.y-STREET-elevation(x+t*dx,z+t*dz)-4)**2<reach*reach
  })
}

export function shops(ctx){
  const geo=geometry({shapes:ctx.shapes},null)
  lanes.forEach((lane,i)=>run(ctx,geo,lane,i))
  chinatown(ctx)
}
