// Victoria Harbour: the painted water with the skyline in it, the Star
// Ferry crossing between Central, Wan Chai and Tsim Sha Tsui, the harbour's
// traffic, and junks under red sails. The water, the boats and the ferries
// are Manhattan's own (../water), here on the harbour's lanes.
import {Vector4} from 'three'
import {islandAir,crossingAir} from '../water/index.js'
import {mirror} from '../water/mirror.js'
import {river} from '../water/river.js'
import {boats,WAKES} from '../water/boats.js'
import {service} from '../../world/river/service.js'
import {lanes} from '../../world/river/lines.js'
import {MIRROR} from './mirror-data.js'

// The map's extent in the data (index.json bounds).
export const BOUNDS = [-4241,-4943,6750,6878]

// Lanes: [x, z] points on open water (test/hongkong.test.mjs), metres.
export const LANES = {
  fairway:[[2600,-3800],[2100,-2000],[1650,-900],[1000,0],[420,600],[120,1200],[120,2000],[200,2800],[560,3600],[800,4400],[700,5200],[-200,6100],[-2000,6800]],
  north:[[3000,-3600],[2500,-2000],[2100,-900],[1300,-60],[560,620],[340,1300],[520,2000],[700,2800],[900,3600],[1500,4400]],
  south:[[2000,-3500],[1400,-1800],[1000,-800],[560,60],[120,700],[-170,1250],[-190,1600],[-330,2150],[-260,2800],[240,3600],[520,4500]],
  junk:[[1300,-700],[700,150],[160,760],[-60,1400],[60,2100],[260,2700]],
  western:[[4200,-3300],[3000,-2700],[2200,-1700],[1500,-1300]]
}
// The Star Ferry's crossings, each from pier to pier.
const crossing = (name,phase,lane) => ({name,lane,hull:0,speed:5.5,phase,scale:1.3,count:2,halfLength:20.8})
export const FERRIES = [
  crossing('Star Ferry, Central',.1,[[262,300],[330,480],[470,860],[588,1010]]),
  crossing('Star Ferry, Wan Chai',.35,[[-400,1610],[-250,1540],[250,1290],[520,1130]]),
  {name:'Harbour express',lane:LANES.fairway,hull:1,speed:11,phase:.3,scale:1,count:2,halfLength:18},
  {name:'Outlying express',lane:LANES.western,hull:1,speed:10,phase:.7,scale:1,count:1,halfLength:18}
]
// [draw, lane, speed m/s, phase 0..1, scale, metres astern of a tow]
export const FLEET = [
  ['junk','junk',2.4,.2,1.5],['junk','junk',2.2,1.25,1.5],['junk','south',2.6,.55,1.4],['junk','north',2.3,.8,1.4],
  ['tug','north',4.2,.3,1],['barge','north',4.2,.3,1,60],['tug','south',4.4,.9,1],['barge','south',4.4,.9,1,60],
  ['small','fairway',4,.1,1],['tug','fairway',4.3,1.5,1],['party','junk',3,.7,1],['party','south',3.4,1.3,1],
  ['small','western',4,.5,1],['sloop','western',3,.8,1],['sloop','fairway',3,.65,1]
]

// A junk of about 22 m: a dark teak hull, high at the stern, and three
// battened sails of red cloth, their leeches a fan of points.
export function junk(b) {
  const teak = 0x5a3526, deck = 0xa87a4e, red = 0xc23a26, shade = 0x9a2a20, batten = 0x4a2018
  const lines = [[-11,2.6,3.6],[-8,3.1,2.6],[-2,3.2,1.7],[4,2.7,1.8],[9,1.4,2.5],[11.5,.5,3.1]]
  for (let i = 1; i < lines.length; i++) {
    const [x0,w0,h0] = lines[i-1], [x1,w1,h1] = lines[i]
    b.quad([x0*.95,-.6,w0*.6],[x1*.95,-.6,w1*.6],[x1,h1,w1],[x0,h0,w0],teak)
    b.quad([x1*.95,-.6,-w1*.6],[x0*.95,-.6,-w0*.6],[x0,h0,-w0],[x1,h1,-w1],teak)
    b.quad([x0,h0-.5,-w0],[x0,h0-.5,w0],[x1,h1-.5,w1],[x1,h1-.5,-w1],deck)
  }
  b.quad([-11,3.6,2.6],[-11,3.6,-2.6],[-10.45,-.6,-1.6],[-10.45,-.6,1.6],teak)
  b.box(-7.6,3.7,0,4.6,1.9,4,deck); b.box(-7.6,4.75,0,5.2,.25,4.6,shade)
  for (const s of [-1,1]) for (let k = 0; k < 3; k++) b.box(-9+k*1.4,3.8,s*2.02,.7,.6,.06,{color:0xffc46e,kind:'light',glow:1.6})
  const sail = (x,y,w,h) => {
    b.rod([x,1,0],[x,y+h+1.2,0],.18,0x3a231c,6)
    const n = 6, at = k => { const t = k/n; return {y:y+h*t,l:x+w*(.24-.06*t),r:x-w*(.8+.06*Math.sin(t*3.1)-.42*t*t),z:.75*Math.sin(Math.PI*Math.min(1,t+.12))} }
    for (let k = 0; k < n; k++) {
      const p = at(k), q = at(k+1), rise = w*.12
      b.quad([p.r,p.y+rise,p.z],[p.l,p.y,0],[q.l,q.y,0],[q.r,q.y+rise,q.z],k%2 ? red : shade)
      b.rod([p.l,p.y,0],[p.r-.35,p.y+rise,p.z],.09,batten,4)
    }
    const t = at(n)
    b.rod([t.l,t.y,0],[t.r,t.y+w*.12,t.z],.12,batten,4)
  }
  sail(1.2,3.4,9.5,13.5); sail(8.2,3.6,5.6,8.6); sail(-8.6,5.4,4.8,6.4)
  b.box(11.2,3.5,0,.25,.35,.25,{color:0xff5a3a,kind:'light',glow:1.6})
}

export const harbour = {
  id:'victoria-harbour',
  name:'Victoria Harbour',
  at:[120,200],
  suppress:false,
  build({ctx}) {
    const wakes = {value:Array.from({length:WAKES},() => new Vector4())}
    const glass = mirror(ctx,{boxes:MIRROR,sites:[],towers:[]})
    const sea = river(ctx,islandAir,BOUNDS,{add:false,wakes,glass})
    const ferries = lanes(FERRIES), sailing = []
    service(ctx,ferries)
    ;(ctx.islandMovers ??= []).push(ctx.vessels)
    boats(ctx,crossingAir,wakes,t => ferries.sailings(t,sailing),{routes:LANES,fleet:FLEET,own:{junk}})
    return {sea}
  }
}
