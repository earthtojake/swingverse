// Two International Finance Centre: the pale tower at the harbour's edge,
// drawing in by small steps to a crown of white claws. The race starts on
// the plate at the head of the mast in the middle of them.
import {inside,above,Layer,STREET,WATER,paint,facade,walls,lid,rod,drum,scale,cornice,column,footprint,finish,ccw,ngon} from '../landmarks/kit.js'
import * as course from '../../game/routes/hongkong.js'

const ROOF = 404.2, PLATE = 409
// Its plan, from the building footprints.
const LOT = ccw([28.6,8.1,29.6,9.1,21.3,19.8,11.6,28.7,10.4,28.2,1.4,34.4,-8,28.6,-9,29.7,-19.9,21.2,-28.8,11.4,-28.2,10.4,-34.4,1.4,
  -28.5,-8,-29.6,-9.1,-21.3,-19.8,-11.4,-28.9,-10.4,-28.2,-1.3,-34.4,8.1,-28.6,9,-29.7,19.9,-21.2,27.5,-13.2,28.9,-11.3,28.1,-10.4,34.4,-1.4])
const at = inside(ROOF,0,0)
export const TOP = at(PLATE)
// The shaft: from one height to the next at a share of the plan.
const STEPS = [[0,34,1.06],[34,206,1],[206,272,.955],[272,322,.9],[322,356,.835],[356,378,.76]]

const glass = paint(0xc9d3dc,'zinc'), fin = paint(0xe9edf0,'zinc',-.35), ledge = paint(0xdfe4e8,'stone'), roof = paint(0x6c6476,'tar')
const looks = seed => facade('glass',{pitch:2.1,floor:4.1,xFill:.86,yFill:.8,seed,coat:[1.08,1.12,1.2,.13],family:[4,5]})

function build() {
  const W = new Layer(true), T = new Layer(), F = new Layer(), shapes = []
  STEPS.forEach(([a,b,s],k) => {
    const ring = scale(LOT,s,s,0,0), y0 = a ? at(a) : STREET-.4
    walls(W,ring,y0,at(b),glass,{face:looks(2003+k)})
    lid(T,[ring],at(b),roof)
    cornice(T,ring,at(b),ledge,{out:.35,h:1.1,glow:-.7})
    walls(F,ring,a ? at(a) : STREET,at(b),glass)
    footprint(shapes,[ring],a ? y0 : WATER,at(b))
  })
  // The claws: each corner of the plan runs up past the roof and leans in.
  const n = LOT.length/2
  for (let k = 0; k < n; k++) {
    const x = LOT[2*k], z = LOT[2*k+1], next = [(x+LOT[(2*k+2)%(2*n)])/2,(z+LOT[(2*k+3)%(2*n)])/2]
    for (const [px,pz] of [[x,z],next]) {
      let last = null
      for (const [h,s,r] of [[318,.905,.5],[348,.88,.7],[372,.825,.8],[390,.74,.75],[ROOF,.6,.4]]) {
        const p = [px*s,at(h),pz*s]
        if (last) { rod(T,last,p,r,fin,{glow:-.9}); rod(F,last,p,r*1.6,fin,{glow:-.9}) }
        last = p
      }
    }
  }
  // The mast and the plate at its head.
  drum(T,0,0,at(378),at(PLATE)-1.4,3.4,2.2,8,ledge,{glow:[-1.2,-.2]})
  drum(T,0,0,at(PLATE)-1.4,at(PLATE),3.6,5.6,16,paint(0x4a4456,'iron'))
  lid(T,[ngon(0,0,5.6,16,Math.PI/16)],at(PLATE)+.01,paint(0x7c6a62,'stone'))
  lid(T,[ngon(0,0,3.7,16,Math.PI/16)],at(PLATE)+.03,paint(0xffa75a,'light',.35))
  lid(T,[ngon(0,0,3.2,16,Math.PI/16)],at(PLATE)+.05,paint(0x54495a,'stone'))
  column(shapes,0,0,at(378),at(PLATE)-1.4,2.6)
  column(shapes,0,0,at(PLATE)-1.4,at(PLATE),5.6)
  drum(F,0,0,at(378),at(PLATE),3.4,3,6,ledge,{glow:[-1,-.2]})
  return finish({walls:W,trim:T,far:F,shapes})
}

const [fx,,fz] = course.rings[0]
export const ifc = {key:'ifc',name:'Two International Finance Centre',bins:['1103122766'],center:[0,0],radius:36,top:above(PLATE,0,0),
  start:{position:[0,TOP+.05,0],yaw:Math.atan2(-fx,-fz)},build}
