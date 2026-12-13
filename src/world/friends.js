import {Batch} from './batch.js'
import {Group,PlaneGeometry,Mesh,ShaderMaterial,DoubleSide} from 'three'

const black=0x181729,satin=0x333347,white=0xfff6df,skin=0xe1a17e,hair=0x342426
const sides=[-1,1]

// A translucent ribbon follows each ember. The free end drifts in the breeze.
function smoke(ctx,parent,side){
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,side:DoubleSide,
    uniforms:{time:ctx.u.time,phase:{value:side*1.6}},
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=vec2(position.x*.35,uv.y*.64);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float time,phase;
      varying vec2 st;
      void main(){
        float y=st.y,t=y*10.-time*2.7+phase;
        float x=st.x-.5-y*(.19+.13*sin(t)+.09*sin(1.7*t));
        float w=.021+y*.19;
        float density=exp(-x*x/(w*w))*(1.-y)*(.44+.13*sin(t));
        gl_FragColor=vec4(.9,.89,.98,density);
      }`
  })
  const plume=new Mesh(new PlaneGeometry(1,1),material)
  parent.add(plume)
  return plume
}

// Sweep short hair around the scalp, leaving the temples and high forehead open.
function hairline(b,glasses){
  function strand(a,t){
    const front=Math.max(0,Math.cos(a))
    const edge=1.98+Math.min(0,Math.cos(a))*(-.36)
      -Math.min(1,front*2.15)*1.58+front**6*(glasses?.31:.18)
    const v=t*edge
    const radius=.132+.004*Math.cos(3*a)
    return [radius*Math.sin(v)*Math.sin(a),(.17+.004*Math.sin(a))*Math.cos(v),
      .133*Math.sin(v)*Math.cos(a)]
  }
  for(let i=0;i<40;i++){
    const a=i*Math.PI/20,next=(i+1)*Math.PI/20
    const color=i%5===1?0x49312b:hair
    for(let k=0;k<8;k++){
      const lo=k/8,hi=(k+1)/8
      b.quad(strand(a,lo),strand(a,hi),strand(next,hi),strand(next,lo),color)
    }
    const p=strand(a,1),q=strand(next,1)
    b.quad(p,q,q.map(v=>v*.9),p.map(v=>v*.9),color)
  }
}

function friend(ctx,b,root,s){
  const glasses=s<0, x=s*.252, lift=glasses?0:.095
  const shoulder=1.42+lift
  b.push(x,0,0)
  for(const f of sides){
    const foot=[f*.127,.083,f*s*.053],knee=[f*.105,.51,.034]
    b.rod(foot,knee,.077,black,10,.093)
    b.rod(knee,[f*.105,.95,0],.094,black,10,.116)
    b.sphere(foot[0],.065,foot[2]+.057,.091,.065,.167,0x151321)
    b.sphere(foot[0],.026,foot[2]+.057,.093,.025,.17,satin)
  }
  b.rod([0,.825,0],[0,1.08,0],.212,black,14,.18)
  b.rod([0,1.08,0],[0,shoulder,0],.18,black,14,.231)
  b.sphere(0,shoulder-.034,0,.255,.111,.207,black)
  b.push(0,lift,0)
  b.rod([0,1.43,0],[0,1.57,0],.076,skin)
  b.tri([-.109,1.46,.21],[0,1.135,.199],[.109,1.46,.21],white)
  for(const f of sides){
    b.tri([.17*f,1.428,.21],[.09*f,1.47,.215],[0,1.109,.203],satin)
    b.tri([0,1.414,.233],[f*.079,1.454,.227],[f*.079,1.379,.227],black)
  }
  b.sphere(0,1.414,.23,.025,.022,.018,black)
  for(let i=0;i<3;i++)b.sphere(0,1.349-i*.06,.214,.008,.008,.008,black,6,4)
  b.rod([.11,1.25,.213],[.145,1.36,.213],.006,0x619657)
  for(let i=0;i<7;i++)b.sphere(.14+.029*Math.cos(i),1.35+.026*Math.sin(i),.224,.017,.017,.018,white,6,4)
  b.sphere(.14,1.35,.233,.018,.018,.018,0xf5c766)
  // Faces incline toward one another. Keep the cigarette aligned with the lips.
  b.push(-s*.018,1.644,0,-s*.10)
  b.sphere(0,0,0,.122,.157,.125,skin,18,12)
  b.sphere(0,-.077,.026,.117,.103,.113,glasses?0x593a30:hair,16,10)
  b.sphere(0,-.018,.079,.102,.083,.061,skin,16,10)
  b.sphere(0,-.033,.143,.021,.036,.023,skin)
  b.sphere(0,-.079,.138,.049,.011,.009,0x6a3835)
  b.sphere(0,-.063,.138,.066,.015,.012,hair)
  hairline(b,glasses)
  for(const f of sides){
    b.sphere(f*.118,-.019,0,.023,.04,.021,skin)
    b.sphere(f*.051,.006,.121,.023,.011,.008,white)
    b.sphere(f*.046,.006,.13,.009,.011,.006,black)
    b.rod([f*.022,.035,.126],[f*.081,.042,.101],.009,hair)
    if(glasses){
      const ring=Array.from({length:21},(_,j)=>[f*.055+.05*Math.cos(j*Math.PI/10),.004+.044*Math.sin(j*Math.PI/10),.149])
      b.line(ring,.004,black)
      b.rod([f*.103,.015,.149],[f*.124,.01,0],.004,black)
    }
  }
  if(glasses)b.rod([-.012,.016,.149],[.012,.016,.149],.004,black)
  b.pop()
  b.pop()

  // Stagger the sleeves behind the necks, ending on the far shoulder.
  const elbow=[-s*.475,1.49+lift,-.164]
  const cuff=[-s*.656,1.565-lift,.027]
  b.rod([-s*.178,shoulder,0],elbow,.093,black,10,.069)
  b.sphere(...elbow,.07,.07,.07,black)
  b.rod(elbow,cuff,.073,black,10,.058)
  b.rod(cuff,[-s*.66,1.55-lift,.071],.055,white)
  b.sphere(-s*.66,1.536-lift,.098,.053,.04,.071,skin)
  for(let i=0;i<4;i++)b.sphere(-s*(.621+i*.022),1.511-lift,.147,.012,.033,.027,skin,6,4)

  const pivot=[s*.319,shoulder-.243,.171]
  b.rod([s*.206,shoulder,0],pivot,.094,black,12,.078)
  b.sphere(...pivot,.078,.078,.078,black)
  b.pop()
  const arm=new Group()
  arm.position.set(x+pivot[0],pivot[1],pivot[2])
  root.add(arm)
  const hand=new Batch()
  hand.push(-pivot[0],0,-pivot[2])
  hand.rod([pivot[0],0,pivot[2]],[s*.136,.338,.222],.079,black,10,.054)
  hand.rod([s*.136,.338,.222],[s*.12,.364,.222],.053,white)
  hand.sphere(s*.097,.384,.223,.053,.057,.039,skin)
  for(let i=0;i<4;i++)hand.rod([s*.093,.414-i*.018,.229],[s*(.027+i*.009),.402-i*.021,.207],.011,skin)
  const tip=[s*.122,.359,.304]
  hand.rod([-s*.03,.389,.143],tip,.009,white)
  hand.rod(tip,[s*.131,.358,.314],.011,{kind:'light',color:0xff5418,glow:1.55})
  hand.pop()
  hand.build(ctx,{dynamic:true,parent:arm})
  const plume=smoke(ctx,arm,s)
  plume.position.set(tip[0]-pivot[0],tip[1],tip[2]-pivot[2])
  return t=>{
    const rest=Math.max(0,Math.sin(t*.85+s*.93))
    arm.rotation.z=-s*rest*rest*1.17
  }
}

export function bridgeFriends(ctx){
  const root=new Group(),b=new Batch()
  root.position.set(320,11.35,-160.45)
  ctx.scene.add(root)
  const moves=sides.map(s=>friend(ctx,b,root,s))
  b.build(ctx,{parent:root,name:'Tabiat • friends'})
  ctx.box(320,12.24,-160.45,1.08,1.78,.44)
  ctx.tick((t,dt,camera,p)=>{
    root.visible=root.position.distanceToSquared(p)<10000
    if(root.visible)for(const move of moves)move(t)
  })
}
