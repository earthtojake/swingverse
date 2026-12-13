import {Group,Vector3} from 'three'
import {Batch} from '../world/batch.js'

// An eight-legged badge with a diamond abdomen and a contrasting center.
function badge(b,z,y,scale,color){
  const at=(x,h)=>[x*scale,y+h*scale,z]
  for(const s of [-1,1]){
    for(const [joint,knee,tip] of [
      [.029,.082,.126],[.013,.044,.052],[-.008,-.023,-.076],[-.025,-.068,-.132]
    ]){
      const a=at(s*.014,joint),c=at(s*(.116-Math.abs(knee)*.52),knee)
      b.rod(a,c,.011*scale,color,6,.007*scale)
      b.rod(c,at(s*(Math.abs(knee)>.06?.046:.135),tip),.008*scale,color,6,.001)
    }
    b.tri(at(0,.017),at(s*.042,-.031),at(0,-.099),color)
  }
  b.sphere(...at(0,.023),.03*scale,.034*scale,.009,color)
  b.sphere(...at(0,-.034),.013*scale,.019*scale,.01,0xef4830)
}

// A small articulated runner for checkouts without the separately licensed scan.
// Use the same pigments, light and shadow maps as the street.
export function standIn(ctx){
  const root=new Group(), feet=[], wrists=[], eyes=new Vector3()
  const ink=0x28213d, denim=0x41426d, red=0xf5413c, cream=0xffddb5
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
  const b=new Batch()
  b.rod([0,.83,0],[0,1.34,0],.17,red,12,.214)
  b.sphere(0,1.32,0,.24,.13,.19,red)
  b.rod([0,.83,0],[0,.91,0],.18,ink,12)
  b.sphere(0,1.56,0,.137,.17,.148,0xbc775c)
  b.sphere(0,1.62,-.042,.16,.174,.165,ink)
  b.sphere(0,1.38,-.095,.228,.105,.17,0xaa2738)
  b.sphere(0,1.19,-.175,.166,.212,.078,ink)
  b.sphere(0,1.54,-.185,.104,.116,.111,ink)
  b.sphere(0,1.43,-.228,.087,.11,.08,0x48324b)
  b.sphere(0,1.5,-.203,.107,.026,.103,red)
  badge(b,-.258,1.189,1,0xfff6df)
  badge(b,.218,1.23,.76,ink)
  const limbs=[1,-1].map(s=>{
    b.sphere(.06*s,1.58,.133,.029,.015,.013,ink)
    const arm=joint(root,.224*s,1.33,0),elbow=joint(arm,0,-.311,0)
    const leg=joint(root,.099*s,.887,0),knee=joint(leg,0,-.427,0)
    const sleeve=new Batch(),hand=new Batch(),thigh=new Batch(),shin=new Batch()
    sleeve.sphere(0,-.119,0,.094,.222,.1,red)
    sleeve.rod([0,-.227,0],[0,-.326,0],.088,ink,10,.072)
    sleeve.rod([0,-.23,0],[0,-.251,0],.09,cream)
    hand.rod([0,0,0],[0,-.257,0],.079,ink,10,.055)
    hand.rod([0,-.21,0],[0,-.244,0],.068,red)
    hand.sphere(0,-.297,0,.057,.086,.061,0xc78866)
    thigh.rod([0,-.428,0],[0,0,0],.085,denim,12,.115)
    thigh.box(.099*s,-.17,0,.044,.155,.14,ink)
    shin.sphere(0,0,0,.086,.102,.092,denim)
    shin.rod([0,-.374,0],[0,0,0],.059,denim,10,.086)
    shin.rod([0,-.387,0],[0,-.31,0],.078,red)
    shin.sphere(0,-.389,.046,.09,.062,.157,red)
    shin.box(0,-.44,.047,.171,.04,.282,cream)
    skin(sleeve,arm)
    skin(hand,elbow)
    skin(thigh,leg)
    skin(shin,knee)
    feet.push(new Vector3())
    wrists.push(new Vector3())
    return {arm,leg,s,knee,elbow}
  })
  skin(b,root)
  let phase=0
  return {root,feet,wrists,eyes,update(t,dt,speed,reset,action){
    this.action=action
    if(reset)phase=0
    const pace=Math.min(1,speed*.13),ground=['ground','land'].includes(action.mode)
    const previous=Math.floor(phase/Math.PI)
    phase+=dt*Math.min(17,2*speed)
    feet.contact=ground&&previous!==Math.floor(phase/Math.PI)?(previous%2?1:-1):0
    limbs.forEach(({arm,leg,s,knee,elbow},i)=>{
      const stride=s*Math.sin(phase)*pace
      const cast=action.mode==='swing'&&action.hand===s
      leg.rotation.x=ground?stride*.77:-.5+.55*s
      knee.rotation.x=ground?pace*Math.max(0,s*Math.cos(phase)):1-.45*s
      arm.rotation.x=cast?-2.83:action.mode==='wall'?-2+stride:ground?-stride:-.9
      elbow.rotation.x=cast?-.19:-.25-.77*pace
      arm.rotation.z=ground?s*.16:s*.48
      knee.localToWorld(feet[i].set(0,-.46,0))
      elbow.localToWorld(wrists[i].set(0,-.26,0))
    })
    root.localToWorld(eyes.set(0,1.56,.12))
  }}
}
