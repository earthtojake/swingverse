// The signs over Hong Kong's streets: neon blades, boards and pawnshop
// lanterns reaching out from the walls (tools/hongkong/streetlife.mjs says
// where). One sheet of pictures, painted once with everyday shop words, and
// one mesh a district square, drawn while the player is near enough to
// read a street by its light.
import {BufferAttribute,BufferGeometry,CanvasTexture,FrontSide,Mesh,Vector3} from 'three'
import {SIGNS} from './signs-data.js'

const STREET = -19.2, SHEET = 2048, HIGH = 1024
// Metres across a square of signs, and how far off they still show.
const CELL = 320, FAR = 1150

// What the blades say, top to bottom, with their ink and board: tea house,
// wonton noodles, pawn, chemist, goldsmith, roast meats and so on.
const BLADES = [['茶餐廳','#ff3d6e','#1b1030'],['雲吞麵','#ffd23f','#7d1420'],['海鮮酒家','#4dfff0','#10203a'],['藥房','#ffffff','#0f7a4a'],
  ['金行','#ffe07a','#a01424'],['麻雀娛樂','#5dff8f','#25103a'],['燒臘飯店','#ffb13d','#3a0d18'],['冰室','#8fe8ff','#17305c'],
  ['涼茶','#c8ff5a','#123a20'],['鐘錶','#fff3c4','#14204a'],['旅館','#ff6bd6','#200d3a'],['點心','#fff','#c4242c'],
  ['跌打','#ff5a3d','#f4e7c8'],['唱片','#7a8cff','#190f2e'],['裁縫','#ffe9a8','#5a1040'],['夜市','#ff4d4d','#0f1a33']]
const BOARDS = [['大排檔','#ffd23f','#a81420'],['珠寶金行','#fff0a8','#7a0f24'],['粥麵專家','#ffffff','#d2342c'],['酒樓','#ff4d7a','#170d30'],
  ['電影院','#6ff3ff','#141a40'],['茶餐廳','#fff','#0f8a5a'],['眼鏡','#ffffff','#1b5fc4'],['卡拉OK','#ff7be0','#1c0c36'],
  ['糖水甜品','#ff5a8a','#fff0d8'],['理髮','#ffffff','#c22a3a'],['冷氣開放','#9fe8ff','#0f2a5a'],['龍鳳大酒樓','#ffd84a','#9c1220'],
  ['麵包餅店','#5a2a10','#ffd98a'],['影相','#ffe14d','#26104a'],['士多','#ffffff','#e0562a'],['海味','#ffe9b0','#1f5a4a']]
const FACE = "'PingFang HK','PingFang TC','Noto Sans HK','Noto Sans TC','Microsoft JhengHei','Heiti TC',sans-serif"

function sheet(scale) {
  const canvas = document.createElement('canvas')
  canvas.width = SHEET*scale; canvas.height = HIGH*scale
  const c = canvas.getContext('2d')
  c.scale(scale,scale)
  c.textAlign = 'center'; c.textBaseline = 'middle'
  // A tube of neon: its glow, its colour, its white heart.
  const tube = (draw,ink,wide) => {
    c.shadowColor = ink; c.shadowBlur = 16*scale; c.strokeStyle = ink; c.lineWidth = wide; draw()
    c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = wide*.3; draw()
  }
  const board = (x,y,w,h,ink,ground,seed) => {
    c.fillStyle = ground; c.fillRect(x,y,w,h)
    const shine = c.createLinearGradient(x,y,x+w,y+h)
    shine.addColorStop(0,'rgba(255,255,255,.14)'); shine.addColorStop(.5,'rgba(0,0,0,0)'); shine.addColorStop(1,'rgba(0,0,0,.25)')
    c.fillStyle = shine; c.fillRect(x,y,w,h)
    tube(() => c.strokeRect(x+9,y+9,w-18,h-18),seed%3 ? ink : '#ffd23f',4)
    if (seed%2) tube(() => c.strokeRect(x+17,y+17,w-34,h-34),seed%4 === 1 ? '#ff4d6d' : '#59f0ff',2.4)
  }
  const word = (text,x,y,size,ink) => {
    c.font = '900 '+size+'px '+FACE
    c.shadowColor = ink; c.shadowBlur = 20*scale; c.fillStyle = ink; c.fillText(text,x,y)
    c.shadowBlur = 0
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.6; c.strokeText(text,x,y)
  }
  BLADES.forEach(([text,ink,ground],k) => {
    const x = k*128, n = text.length, step = 440/n, size = Math.min(92,step*.84)
    board(x,0,128,512,ink,ground,k)
    for (let i = 0; i < n; i++) word(text[i],x+64,40+step*(i+.5),size,ink)
  })
  BOARDS.forEach(([text,ink,ground],k) => {
    const x = k%8*256, y = 512+(k>>3)*128
    board(x,y,256,128,ink,ground,k+1)
    word(text,x+128,y+66,Math.min(84,212/text.length*1.06),ink)
  })
  // The pawnshop's bat with a coin in its mouth, in its few colours.
  for (let k = 0; k < 8; k++) {
    const x = k*256+128, y = 768, ink = ['#ff3b3b','#38e07a','#ffcf3a','#ff5a9a'][k%4], ground = ['#8a1020','#0d5a36','#7a1420','#2a1040'][k%4]
    c.fillStyle = ground
    const shape = () => { c.beginPath(); c.moveTo(x-104,y+38); c.quadraticCurveTo(x-70,y+8,x-34,y+38); c.quadraticCurveTo(x,y+8,x+34,y+38); c.quadraticCurveTo(x+70,y+8,x+104,y+38)
      c.quadraticCurveTo(x+96,y+104,x+58,y+108); c.arc(x,y+166,76,-.75,Math.PI+.75); c.quadraticCurveTo(x-96,y+104,x-104,y+38); c.closePath() }
    shape(); c.fill(); tube(() => { shape(); c.stroke() },ink,5)
    tube(() => { c.beginPath(); c.arc(x,y+166,58,0,7); c.stroke() },'#ffd23f',3)
    word('押',x,y+170,84,ink)
  }
  return canvas
}
// A picture's place on the sheet: left, foot, right, head.
const place = k => { const [x,y,w,h] = k < 16 ? [k*128,0,128,512] : k < 32 ? [(k-16)%8*256,512+((k-16)>>3)*128,256,128] : [(k-32)*256,768,256,256]
  return [(x+1)/SHEET,1-(y+h-1)/HIGH,(x+w-1)/SHEET,1-(y+1)/HIGH] }

const play = /* glsl */`
{
  // Lit from within: brighter as it darkens, and here and there a tube that
  // will not settle.
  float seed=vSurface.y;
  float bad=step(.93,seed)*step(.55,fract(sin(floor(time*9.)*12.9+seed*78.)*43758.5));
  float hum=.94+.06*sin(time*(2.+5.*seed)+seed*40.);
  if(k==0) lit=mark.rgb*(.96+.34*night)*hum*(1.-.8*bad);
}
`

export const signs = {
  id:'signs',
  name:'Signs over the streets',
  build({ctx}) {
    const map = new CanvasTexture(sheet(ctx.low ? .5 : 1))
    const material = ctx.material({name:'Hong Kong signs',side:FrontSide,map,finish:play,alphaTest:.4,opacity:1,transparent:false,depthWrite:true})
    const squares = new Map()
    for (let i = 0; i < SIGNS.length; i += 7) {
      const key = Math.floor(SIGNS[i]/10/CELL)+','+Math.floor(SIGNS[i+1]/10/CELL)
      squares.has(key) ? squares.get(key).push(i) : squares.set(key,[i])
    }
    const shown = []
    for (const list of squares.values()) {
      const position = [], normal = [], color = [], surface = [], uv = [], index = []
      const quad = (p,n,tint,kind,seed,cell) => {
        const a = position.length/3
        for (const q of p) { position.push(...q); normal.push(...n); color.push(...tint); surface.push(kind,seed,1) }
        uv.push(cell[0],cell[1],cell[2],cell[1],cell[2],cell[3],cell[0],cell[3])
        index.push(a,a+1,a+2,a,a+2,a+3)
      }
      // The steel: a texel of a blade's own board, tinted dark.
      const plain = [.004,.52,.0045,.521], steel = [.16,.15,.2]
      for (const i of list) {
        const [x,z,h] = [SIGNS[i]/10,SIGNS[i+1]/10,SIGNS[i+2]/10], yaw = SIGNS[i+3]/100, w = SIGNS[i+4]/20, tall = SIGNS[i+5]/20, k = SIGNS[i+6]
        const y = STREET+h, c = Math.cos(yaw), s = Math.sin(yaw), seed = (i*.0883)%1, t = .17
        const P = (u,v,d) => [x+u*c-d*s,y+v,z-u*s-d*c]
        // Its two faces, along the street and back.
        for (const o of [1,-1]) quad([P(-w*o,-tall,t*o),P(w*o,-tall,t*o),P(w*o,tall,t*o),P(-w*o,tall,t*o)],[-s*o,0,-c*o],[1,1,1],0,seed,place(k))
        if (k < 32) {
          quad([P(w,-tall,t),P(w,-tall,-t),P(w,tall,-t),P(w,tall,t)],[c,0,-s],steel,8,0,plain)
          quad([P(-w,-tall,-t),P(-w,-tall,t),P(-w,tall,t),P(-w,tall,-t)],[-c,0,s],steel,8,0,plain)
          quad([P(-w,-tall,-t),P(w,-tall,-t),P(w,-tall,t),P(-w,-tall,t)],[0,-1,0],steel,8,0,plain)
          quad([P(-w,tall,t),P(w,tall,t),P(w,tall,-t),P(-w,tall,-t)],[0,1,0],steel,8,0,plain)
        }
        // Two arms back to the wall and a stay over them.
        for (const v of [.72,-.72]) for (const o of [1,-1]) quad([P((-w-.75)*o,tall*v-.06,.05*o),P(-w*o,tall*v-.06,.05*o),P(-w*o,tall*v+.06,.05*o),P((-w-.75)*o,tall*v+.06,.05*o)].map((p,q,l) => o > 0 ? p : P([-w,-w-.75,-w-.75,-w][q],tall*v+[-.06,-.06,.06,.06][q],-.05)),[-s*o,0,-c*o],steel,8,0,plain)
      }
      const g = new BufferGeometry()
      g.setAttribute('position',new BufferAttribute(new Float32Array(position),3))
      g.setAttribute('normal',new BufferAttribute(new Float32Array(normal),3))
      g.setAttribute('color',new BufferAttribute(new Float32Array(color),3))
      g.setAttribute('surface',new BufferAttribute(new Float32Array(surface),3))
      g.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2))
      g.setIndex(new BufferAttribute(position.length/3 > 65535 ? new Uint32Array(index) : new Uint16Array(index),1))
      g.computeBoundingSphere()
      const mesh = new Mesh(g,material)
      mesh.name = 'Hong Kong signs'
      mesh.matrixAutoUpdate = false
      mesh.userData.dynamic = false
      ctx.scene.add(mesh)
      shown.push(mesh)
    }
    const far = ctx.low ? FAR*.55 : FAR, at = new Vector3()
    ctx.tick((t,dt,camera) => {
      if (!camera) return
      for (const mesh of shown) {
        const s = mesh.geometry.boundingSphere
        mesh.visible = at.copy(s.center).sub(camera.position).length() < far+s.radius
      }
    })
    return {}
  }
}
