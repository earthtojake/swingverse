import {CanvasTexture,FrontSide} from 'three'
import {Batch} from './batch.js'
import mooyrag from './ads/mooyrag.svg?inline'
import nonew from './ads/nonew.png?inline'
import hummers from './ads/hummers.png?inline'

// Bundle the marks so billboards work offline and never contact advertisers.
// Sources: mooyrag.com/logo/logo.svg, nonew.ir/nav-logo.png,
// hummersinsurance.com/logo/logo-64.png
const campaigns=[
  [mooyrag,'بیمه طلای مویرگ','mooyrag.com','#ffefbc','#133729','#ac7417'],
  [nonew,'نو نیوز','nonew.ir','#132741','#ffffff','#60ddff'],
  [hummers,'بیمه هامرز','hummersinsurance.com','#ecfff9','#004c75','#008454'],
  [mooyrag,'خرید بیمه از کارگزاری مویرگ','mooyrag.com','#ffffff','#073e35','#11834c'],
  [mooyrag,'خرید بیمه درمان تکمیلی','mooyrag.com','#d1f6ed','#003c44','#067453'],
  [mooyrag,'خرید بیمه عمر از مویرگ','mooyrag.com','#fff7db','#114139','#137442']
]

export async function advertising(ctx){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=256*campaigns.length
  const g=canvas.getContext('2d')
  await Promise.all(campaigns.map(async ([src,title,url,bg,ink,accent],i)=>{
    const logo=new Image()
    logo.src=src
    await logo.decode()
    g.save()
    g.translate(0,i*256)
    g.fillStyle=bg
    g.fillRect(0,0,1024,256)
    g.fillStyle=accent
    g.fillRect(0,242,1024,14)
    g.fillRect(766,40,4,162)
    const w=i===1?150:176
    g.drawImage(logo,894-w/2,34,w,176)
    g.textAlign='center'
    g.fillStyle=ink
    g.font='bold 92px sans-serif'
    g.fillText(title,380,119,700)
    g.fillStyle=accent
    g.font='bold 64px sans-serif'
    g.fillText(url,380,213,686)
    g.restore()
  }))
  const faces=new Batch(),frames=new Batch()
  function panel(i,x,y,z,yaw,w){
    const h=w/4,row=1/campaigns.length,v=1-(i+1)*row
    frames.push(x,y,z,yaw)
    frames.box(0,h/2,.27,w+.42,h+.42,.56,0x292a37)
    frames.box(0,h+.17,.58,w,.08,.08,{kind:'light',color:0xffe6bc})
    frames.pop()
    faces.push(x,y,z,yaw)
    faces.quad([-w/2,0,.59],[w/2,0,.59],[w/2,h,.59],[-w/2,h,.59],
      {color:0xffffff,glow:.72},[[0,v+.002],[1,v+.002],[1,v+row-.002],[0,v+row-.002]])
    faces.pop()
  }
  // Double-sided gantry attached to both towers over Valiasr.
  const span=45,z=-55,y=9
  for(const height of [y+.35,y+9.65]){
    frames.box(0,height,z,span,.56,1.3,0x29354a)
  }
  panel(3,0,y,z+.08,0,40)
  panel(0,0,y,z-.08,Math.PI,40)
  ctx.solid(0,y+5,z,span,10.4,1.34,{tag:'prop',grip:false})
  return {panel,finish(){
    frames.build(ctx,{shadow:false})
    faces.build(ctx,{map:new CanvasTexture(canvas),side:FrontSide,shadow:false})
  }}
}
