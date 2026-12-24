import {CanvasTexture,DoubleSide,Vector3} from 'three'
import {Batch,rng} from './batch.js'

const N=new Vector3(),P=new Vector3(),U=new Vector3(),V=new Vector3()

// Four different sprays of leaves share one cutout sheet.
function sheet(){
  const size=1024,cell=size/2,canvas=document.createElement('canvas'),rand=rng(4421)
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d')
  for(let k=0;k<4;k++){
    g.save()
    g.beginPath();g.rect(k%2*cell,(k>>1)*cell,cell,cell);g.clip()
    g.translate((k%2+.5)*cell,((k>>1)+.5)*cell)
    g.strokeStyle='#5b4a35';g.lineWidth=5
    for(let i=0;i<7;i++){
      const a=i*.9+rand()
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(80*Math.cos(a+.3),80*Math.sin(a+.3),190*Math.cos(a),190*Math.sin(a));g.stroke()
    }
    for(let i=0;i<300;i++){
      const r=Math.sqrt(rand())*212,a=rand()*6.283,l=17+rand()*17,shade=.52+.48*i/300
      g.save()
      g.translate(r*Math.cos(a),r*Math.sin(a));g.rotate(a+rand()*2-1)
      const tone=145+rand()*100
      g.fillStyle=`rgb(${tone*shade*(.92+rand()*.22)},${tone*shade},${tone*shade*.62})`
      // Palmate outline of the oriental plane.
      g.beginPath()
      for(let q=0;q<10;q++){
        const t=q*Math.PI/5,w=(q%2?.46:1)*l*(.82+.18*Math.cos(t))
        g[q?'lineTo':'moveTo'](w*Math.cos(t),w*Math.sin(t))
      }
      g.fill()
      g.restore()
    }
    g.restore()
  }
  return new CanvasTexture(canvas)
}

const sway=/* glsl */`
  float lift=clamp((wp.y+17.)*.05,0.,1.4);
  float gust=sin(time*1.1+wp.x*.11+wp.z*.07)+.5*sin(time*2.7+wp.z*.6+wp.y*.4);
  wp.xz+=lift*lift*wind*.07*gust;
`

export function plane(trunks,crowns,x,y,z,rand,scale=1){
  const bark={color:0xa39a86,kind:'wood'},h=5.2*scale,lean=(rand()-.5)*.7
  trunks(z).rod([x,y-.2,z],[x+lean*.4,y+h,z],.33*scale,bark,12,.22*scale,false)
  const tips=[],turn=rand()*6.28
  for(let i=0;i<5;i++){
    const a=turn+i*1.257+rand()*.5,r=(1.7+rand()*1.3)*scale
    const tip=[x+lean+r*Math.cos(a),y+h+(2.6+rand()*2.6)*scale,z+r*Math.sin(a)]
    trunks(z).rod([x+lean*.4,y+h-.15,z],tip,.17*scale,bark,8,.05*scale,false)
    tips.push(tip)
  }
  tips.push([x+lean,y+h+5.6*scale,z])
  const hue=rand(),color=hue<.62?[.42,.54,.25]:hue<.86?[.56,.57,.24]:[.74,.55,.22]
  const cy=y+h+3.6*scale
  for(const [tx,ty,tz] of tips)for(let i=0;i<13;i++){
    const a=rand()*6.283,v=rand()*2-1,r=(.7+rand()*1.35)*scale,s=Math.sqrt(1-v*v)
    P.set(tx+r*s*Math.cos(a),ty+r*v*.85,tz+r*s*Math.sin(a))
    // Shade the whole crown as a volume. Individual cards face any way.
    N.set(P.x-x,(P.y-cy)*1.1+1.2,P.z-z).normalize()
    U.set(rand()-.5,(rand()-.5)*.7,rand()-.5).normalize()
    V.set(rand()-.5,rand()-.5,rand()-.5).cross(U).normalize()
    const half=(.85+rand()*.6)*scale,depth=Math.min(1,.50+.50*Math.hypot(P.x-x,P.y-cy,P.z-z)/(3.4*scale))
    const b=crowns(z),k=Math.floor(rand()*4),u=k%2*.5,w=(k>>1)*.5
    b._reserve(4,6,{color,kind:'leaf',ao:depth})
    b._normal(N)
    const base=b._count
    for(const [q,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      b._vertex(new Vector3().copy(P).addScaledVector(U,q*half).addScaledVector(V,t*half),u+(q+1)*.25,w+(t+1)*.25)
    }
    b._face(base,base+1,base+2)
    b._face(base,base+2,base+3)
  }
}

// Batches of trees along the avenue, small enough to cull separately.
export function grove(ctx){
  const map=sheet(),wood=new Map(),green=new Map()
  const get=store=>z=>{
    const k=Math.floor(z/160)
    if(!store.has(k))store.set(k,new Batch())
    return store.get(k)
  }
  return {trunks:get(wood),crowns:get(green),plant(){
    for(const b of wood.values())b.build(ctx,{name:'Plane trunks'})
    const material=ctx.material({map,side:DoubleSide,alphaTest:.4,bend:sway,name:'Plane leaves'})
    for(const b of green.values())b.build(ctx,{name:'Plane crowns',material})
  }}
}
