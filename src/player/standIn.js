import {CanvasTexture,Group,Quaternion,Vector3} from 'three'
import {portrait,lenses} from './portrait.js'
import {blank,choreography,follow} from './poses.js'
import {Batch} from '../world/batch.js'
import {tube,skin as shell} from '../world/surface.js'

// The Simurgh, the great bird of the Shahnameh, printed across the jacket.
function simurgh(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const g=canvas.getContext('2d')
  g.translate(512,520)
  g.lineCap='round'
  function feather(x,y,angle,length,width,bend,color){
    g.save();g.translate(x,y);g.rotate(angle)
    g.fillStyle=color
    g.beginPath();g.moveTo(0,0)
    g.bezierCurveTo(width,-length*.25,width*1.1+bend*.5,-length*.7,bend,-length)
    g.bezierCurveTo(-width*.35+bend*.4,-length*.62,-width*.8,-length*.25,0,0)
    g.fill()
    g.restore()
  }
  const ramp=['#0fb7c4','#3fe0dc','#d7fff6','#1787d8']
  for(const s of [-1,1]){
    g.save();g.scale(s,1)
    for(let i=0;i<11;i++)feather(38+i*7,-20-i*9,.22+i*.135,430-i*22,27,56,ramp[i%2?0:3])
    for(let i=0;i<9;i++)feather(34+i*6,-6-i*7,.40+i*.15,280-i*13,20,36,ramp[1])
    for(let i=0;i<7;i++)feather(30+i*5,4-i*5,.55+i*.17,160-i*7,14,18,ramp[2])
    // Three long tail plumes, each ending in an eye.
    for(let i=0;i<3;i++){
      const ex=60+i*74,ey=385-i*62
      g.strokeStyle=ramp[i%2?1:0];g.lineWidth=17-i*3
      g.beginPath();g.moveTo(6,90);g.bezierCurveTo(12+i*26,190,120+i*60,240,ex,ey);g.stroke()
      g.fillStyle=ramp[1];g.beginPath();g.ellipse(ex,ey,25,36,.5,0,7);g.fill()
      g.fillStyle='#ff5a36';g.beginPath();g.ellipse(ex,ey+4,12,18,.5,0,7);g.fill()
    }
    g.restore()
  }
  g.fillStyle='#d7fff6'
  g.beginPath();g.moveTo(-34,20);g.bezierCurveTo(-46,-90,-20,-150,-4,-196);g.bezierCurveTo(10,-240,56,-246,70,-214)
  g.lineTo(112,-198);g.lineTo(66,-184);g.bezierCurveTo(44,-150,52,-60,36,30);g.bezierCurveTo(20,130,-18,130,-34,20);g.fill()
  for(let i=0;i<3;i++)feather(20+i*9,-226,-.5+i*.42,92,10,14,'#ff5a36')
  g.fillStyle='#0b1020';g.beginPath();g.arc(48,-212,7,0,7);g.fill()
  return new CanvasTexture(canvas)
}

// Blend a few measured sections into a fine sleeve and let the cloth buckle:
// broad diagonal drags, tighter rolls near a joint and a small irregularity.
function garment(b,sections,style,{fold=.004,roll=0,turns=3,rows=26,segments=40,seed=1}={}){
  const out=[],n=sections.length-1
  const at=(i,k)=>sections[Math.max(0,Math.min(n,i))][k]??sections[Math.max(0,Math.min(n,i))][3]
  for(let r=0;r<=rows;r++){
    const f=r/rows*n,i=Math.min(n-1,Math.floor(f)),t=f-i
    const v=[0,1,2,3,4].map(k=>{
      const p=at(i-1,k),q=at(i,k),u=at(i+1,k),w=at(i+2,k)
      return q+.5*t*(u-p+t*(2*p-5*q+4*u-w+t*(3*(q-u)+w-p)))
    })
    const [x,y,z,rx,rz]=v,row=[],ends=Math.min(1,Math.min(r,rows-r)/2.5)
    for(let j=0;j<=segments;j++){
      const a=-j*2*Math.PI/segments,h=r/rows*6.28
      const drag=Math.sin(a*2+h*turns+seed)+.6*Math.sin(a*3-h*turns*1.7+seed*2.3)+.35*Math.sin(a*5+h*turns*2.9+seed)
      const crease=Math.abs(Math.sin(h*turns*1.35+Math.sin(a+seed)*1.4))**3
      const q=ends*(fold*drag+roll*(crease-.4))
      row.push([x+(rx+q)*Math.sin(a),y,z+(rz+q)*Math.cos(a)])
    }
    out.push(row)
  }
  shell(b,out,style)
}

// A small articulated runner for checkouts without the separately licensed scan.
// Use the same pigments, light and shadow maps as the street.
export function standIn(ctx){
  const root=new Group(), feet=[], wrists=[], eyes=new Vector3()
  const ink={color:0x191a22,kind:'cloth'}, denim={color:0x3a435c,kind:'cloth'}, red={color:0xe0262c,kind:'cloth'}, jacket={color:0x20222e,kind:'cloth'}, gloss={color:0x343748,kind:'paint'}, cream={color:0xe6e2d8,kind:'cloth'}, face=[.76,.53,.41]
  function joint(parent,x,y,z){
    const g=new Group()
    g.position.set(x,y,z)
    parent.add(g)
    return g
  }
  function skin(b,parent){
    const mesh=b.build(ctx,{parent,dynamic:true})
    mesh.castShadow=true
  }
  // Pelvis pivot, then hips, spine and neck. Garments are cut in standing
  // coordinates and hung from the joint that moves them.
  const rig=joint(root,0,.90,0),hips=joint(rig,0,0,0),spine=joint(hips,0,.06,0),neck=joint(spine,0,.447,.004)
  const pelvis=new Batch(),head=new Batch(),b=new Batch()
  pelvis.push(0,-.90,0);b.push(0,-.96,0)
  // Red hoodie hem showing under a cropped black bomber.
  garment(pelvis,[[0,.835,.002,.146,.103],[0,.86,0,.162,.116],[0,.93,0,.166,.122]],red,{rows:8,fold:.003,seed:4})
  garment(b,[[0,.895,0,.166,.122],[0,.925,0,.182,.136],[0,1.0,0,.194,.146],[0,1.10,-.005,.200,.149],[0,1.20,-.010,.214,.152],[0,1.285,-.013,.226,.145],
    [0,1.345,-.014,.206,.124],[0,1.392,-.012,.142,.100],[0,1.425,-.006,.090,.084]],jacket,{rows:44,segments:64,fold:.0032,roll:.0035,turns:2.2,seed:2})
  garment(b,[[0,.885,0,.170,.126],[0,.905,0,.176,.131],[0,.932,0,.176,.131]],ink,{rows:8,segments:64,fold:.0008,turns:0})
  for(let i=0;i<40;i++){
    const a=i*Math.PI/20
    b.box(.1765*Math.sin(a),.91,.1315*Math.cos(a),.006,.036,.004,0x3b3d4c,a)
  }
  // Open zip with the red hoodie behind it.
  const chest=[]
  for(let i=0;i<=16;i++){
    const t=i/16,y=.94+.45*t,w=.018+.040*t*t,z=.150-.052*Math.max(0,t-.62)/.38-.010*Math.max(0,.2-t)*5
    chest.push(Array.from({length:7},(_,j)=>[(1-j/3)*-w,y,z+.004*Math.cos((j/3-1)*1.4)]))
  }
  shell(b,chest.map(r=>r.slice().reverse()),red)
  for(const s of [-1,1]){
    b.line(chest.filter((_,i)=>i%2===0).map(r=>[s*Math.abs(r[0][0]),r[0][1],r[0][2]+.003]),.0032,{color:0xc3c8d2,kind:'iron'},6)
    b.line([[s*.030,1.375,.095],[s*.034,1.28,.142],[s*.030,1.19,.156]],.0038,cream,8)
    b.beam([s*.088,.965,.137],[s*.132,1.065,.128],.006,.006,{color:0x9aa0ac,kind:'iron'})
  }
  // The hood falls open behind the neck, lined and double stitched.
  for(const [size,style] of [[1,red],[.80,{color:0x97131c,kind:'cloth'}]]){
    const hood=[]
    for(let i=0;i<=12;i++){
      const t=i/12*Math.PI
      hood.push(Array.from({length:31},(_,j)=>{
        const a=-(j/30*1.5-.75)*Math.PI+Math.PI,R=.098+size*.044*Math.sin(t)+.004*Math.sin(a*5+t*2)
        return [R*1.06*Math.sin(a),1.395+(size<1?.018:0)+size*.050*Math.cos(t)-.030*(.5-.5*Math.cos(a)),-.022+R*Math.cos(a)]
      }))
    }
    shell(b,hood,style)
  }
  // Neck with its two long muscles, set inside the hood.
  tube(b,[[0,1.375,-.006,.064,.066],[0,1.42,-.004,.056,.058],[0,1.475,.002,.054,.058]],{color:face},28)
  for(const q of [-1,1])b.rod([q*.046,1.50,-.012],[q*.016,1.395,.046],.010,{color:face},10,.012)
  tube(head,[[0,-.015,0,.054,.058],[0,.05,.004,.052,.060]],{color:face},24)
  head.push(0,.137,.012)
  portrait(head)
  head.pop()
  const print=new Batch(),back=[]
  print.push(0,-.96,0)
  for(let i=0;i<=18;i++)back.push(Array.from({length:19},(_,j)=>{
    const y=.955+i/18*.335,a=Math.PI+(j/18-.5)*1.72
    const t=(y-.925)/.42,rx=.196+.030*t,rz=.158+.004*Math.sin(t*3)
    return [rx*Math.sin(a),y,-.006-.008*t+rz*Math.cos(a)]
  }))
  shell(print,back.map(r=>r.slice().reverse()),{color:0xffffff,glow:.30},{uv:(i,j)=>[j/18,i/18]})
  const art=print.build(ctx,{parent:spine,dynamic:true,map:simurgh(),alphaTest:.35})
  art.castShadow=false
  const limbs=[1,-1].map(s=>{
    const arm=joint(spine,.193*s,.370,-.008),elbow=joint(arm,0,-.311,0)
    const leg=joint(hips,.096*s,-.013,0),knee=joint(leg,0,-.427,0),ankle=joint(knee,0,-.400,0)
    const sleeve=new Batch(),hand=new Batch(),thigh=new Batch(),shin=new Batch(),shoe=new Batch()
    shoe.push(0,.400,0)
    garment(sleeve,[[-s*.030,.050,0,.024,.034],[-s*.010,.036,0,.058,.064],[0,-.03,0,.070,.074],[0,-.12,0,.066,.071],[0,-.21,0,.060,.065],[0,-.318,0,.056,.060]],jacket,{fold:.0035,roll:.0045,turns:2.6,seed:s+3})
    garment(sleeve,[[0,-.135,0,.0700,.0750],[0,-.150,0,.0695,.0745],[0,-.166,0,.0685,.0735]],red,{rows:6,fold:.002,seed:s+3})
    sleeve.sphere(0,-.311,0,.055,.052,.059,jacket,20,14)
    garment(hand,[[0,.010,0,.055,.059],[0,-.06,0,.057,.060],[0,-.14,0,.053,.055],[0,-.205,0,.046,.048],[0,-.222,0,.040,.042]],jacket,{fold:.004,roll:.006,turns:3,seed:s+6})
    tube(hand,[[0,-.212,0,.038,.040],[0,-.222,0,.043,.045],[0,-.248,0,.041,.043],[0,-.254,0,.030,.032]],red,24)
    tube(hand,[[0,-.245,0,.026,.030],[0,-.285,.004,.020,.040],[0,-.325,.006,.019,.043],[0,-.345,.006,.015,.038]],face,14)
    for(let f=0;f<4;f++)hand.line([[0,-.338,.034-f*.019],[-s*.006,-.375,.036-f*.020],[-s*.018,-.402+Math.abs(f-1.3)*.006,.034-f*.019]],.0088,face,8)
    hand.line([[0,-.275,.036],[-s*.008,-.312,.060],[-s*.014,-.340,.062]],.0100,face,8)
    garment(thigh,[[-s*.012,.060,0,.076,.092],[0,-.02,-.004,.094,.107],[0,-.12,0,.091,.101],[0,-.25,0,.079,.087],[0,-.36,.004,.070,.076],[0,-.430,.004,.066,.072]],denim,{fold:.0032,roll:.003,turns:2,seed:s+9})
    thigh.beam([s*.090,.02,.012],[s*.066,-.42,.008],.004,.007,0x9a6a35)
    shin.sphere(0,0,.003,.066,.064,.072,denim,22,14)
    garment(shin,[[0,.012,.003,.065,.071],[0,-.09,-.008,.066,.074],[0,-.18,-.010,.061,.069],[0,-.27,-.004,.056,.062],[0,-.340,0,.058,.064],[0,-.362,.002,.052,.060]],denim,{fold:.0035,roll:.0075,turns:3,seed:s+12})
    // High-top trainers with a moulded sole.
    tube(shoe,[[0,-.335,-.002,.043,.050],[0,-.375,.002,.047,.058],[0,-.405,.020,.050,.088]],red,20)
    tube(shoe,[[0,-.375,.040,.030,.050],[0,-.392,.050,.044,.092],[0,-.415,.050,.052,.126],[0,-.436,.048,.055,.137]],red,24)
    tube(shoe,[[0,-.430,.047,.060,.143],[0,-.440,.047,.0625,.147],[0,-.455,.047,.0615,.146],[0,-.460,.047,.050,.130],[0,-.4601,.047,.001,.001]],cream,28)
    for(let f=0;f<4;f++)shoe.box(0,-.374-f*.010,.066+f*.021,.052,.006,.010,cream)
    skin(sleeve,arm)
    skin(hand,elbow)
    skin(thigh,leg)
    skin(shin,knee)
    skin(shoe,ankle)
    feet.push(new Vector3())
    wrists.push(new Vector3())
    return {arm,leg,s,knee,elbow,ankle}
  })
  skin(b,spine)
  skin(pelvis,hips)
  skin(head,neck)
  const panes=new Batch()
  panes.push(0,.137,.012)
  lenses(panes)
  panes.build(ctx,{parent:neck,dynamic:true,transparent:true,opacity:.20,name:'Lenses'}).castShadow=false

  neck.scale.setScalar(1.07)
  const perform=choreography(),goal=blank(),now=blank()
  const rope=new Vector3(0,1,0),aim=new Vector3(),at=new Vector3(),down=new Vector3(0,-1,0)
  const reach=new Quaternion(),turn=new Quaternion()
  let grasp=0,hand=0
  return {root,feet,wrists,eyes,update(t,dt,speed,reset,action){
    this.action=action
    const swinging=action.mode==='swing'&&action.anchor
    root.updateMatrixWorld()
    if(swinging){
      rope.copy(action.anchor).sub(root.getWorldPosition(at)).normalize()
      rope.applyQuaternion(root.getWorldQuaternion(turn).invert())
    }
    const {contact,flipX,flipY,rate}=perform(goal,t,dt,speed,reset,action,rope)
    feet.contact=contact
    const p=follow(now,goal,rate,dt,reset||!dt)
    rig.position.y=.90+p.y
    rig.rotation.set(p.pitch+flipX,flipY,p.roll,'YXZ')
    hips.rotation.set(0,p.hipYaw,p.hipRoll)
    spine.rotation.set(p.spineX,p.spineY,p.spineZ)
    neck.rotation.set(p.neckX,p.neckY,p.neckZ,'YXZ')
    limbs.forEach(({arm,leg,knee,elbow,ankle},i)=>{
      const a=p.arm[i],l=p.leg[i]
      arm.rotation.set(a[0],a[1],a[2])
      elbow.rotation.x=a[3]
      leg.rotation.set(l[0],0,l[1])
      knee.rotation.x=max0(l[2])
      ankle.rotation.set(l[3],0,-l[1])
    })
    // The casting arm points straight down its own line, whatever the body does.
    grasp+=((swinging?1:0)-grasp)*(reset?1:1-Math.exp(-(swinging?22:7)*dt))
    if(swinging){hand=action.hand>0?0:1;aim.copy(action.anchor)}
    if(grasp>.01){
      const {arm,elbow}=limbs[hand]
      root.updateMatrixWorld()
      arm.getWorldPosition(at)
      at.subVectors(aim,at).normalize().applyQuaternion(spine.getWorldQuaternion(turn).invert())
      arm.quaternion.slerp(reach.setFromUnitVectors(down,at),grasp)
      elbow.rotation.x*=1-.75*grasp
    }
    root.updateMatrixWorld()
    limbs.forEach(({ankle,elbow},i)=>{
      ankle.localToWorld(feet[i].set(0,-.06,0))
      elbow.localToWorld(wrists[i].set(0,-.27,0))
    })
    neck.localToWorld(eyes.set(0,.145,.09))
  }}
}
const max0=x=>Math.max(0,x)
