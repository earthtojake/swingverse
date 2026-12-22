// The Federation Square deck carries the plaza independently of the
// train floor. All heights are relative to the Hoddle Grid datum.
import {STREET} from '../island/water/kit.js'
import {stationGrade,ramps,platformCentres,islandHalf,stationLevel as base} from './cutting.js'
import {elevation} from './grade.js'

const concrete={kind:'stone',color:0x807977},steel={kind:'iron',color:0x444951}
const ballast={kind:'stone',color:0x645861},lamp={kind:'light',color:0xffe6b1}
const brick={kind:'brick',color:0x925e4b},warning={kind:'paint',color:0xedb233}

export function underSquare(ctx,b){
  b.push(0,STREET,0)
  function box(x,y,z,w,h,d,style,tag='retaining'){
    b.box(x,y,z,w,h,d,style)
    ctx.solid(x,STREET+y,z,w,h,d,{tag})
  }
  // Open station throat and west fan. The land mesh is cut away here.
  for(const [lo,hi,y0,y1] of [[28,150,0,base],[150,266,base,base],[266,545,base,base]]){
    const [left,right]=lo===266?[270,353]:[280,349]
    if(lo===28){
      // Leave open shafts for the platform ramps and river stairs.
      function strip(a,d,l,r){
        const y=stationGrade(a),h=stationGrade(d)
        b.quad([l,y,-a],[r,y,-a],[r,h,-d],[l,h,-d],ballast)
      }
      strip(28,43,left,343)
      strip(43,63,left,337.3)
      strip(43,45,341.3,343)
      strip(45,63,341.3,346)
      strip(63,69,left,342)
      let start=left
      for(const x of ramps){
        strip(69,100,start,x-1.6)
        start=x+1.6
      }
      strip(69,100,start,343)
      strip(100,114,left,343)
      strip(114,150,left,right)
      const a=stationGrade(63),c=stationGrade(69)
      ctx.solid(311,STREET+(a+c)/2-.2,-66,62,.4,6,{tag:'bridge',slope:(a-c)/6})
    }else if(lo===150){
      const strip=(l,r,a,d)=>b.quad([l,base,-a],[r,base,-a],[r,base,-d],[l,base,-d],ballast)
      strip(left,right,lo,156)
      let start=left
      for(const x of platformCentres){
        strip(start,x-islandHalf,156,169)
        start=x+islandHalf
      }
      strip(start,right,156,169)
      strip(left,right,169,hi)
      ctx.solid(311,STREET+base-.2,-153.5,62,.4,5,{tag:'bridge'})
    }else b.quad([left,y0,-lo],[right,y0,-lo],[right,y1,-hi],[left,y1,-hi],ballast)
    for(const x of [left,right]){
      const edge=x===left?x-.15:x+.15
      // Stop at the ramp. The bridge landing and the western walk join
      // at street level above the old track, clear of the retaining wall.
      const start=x===right&&lo===28?45:lo
      if(lo===28&&x===left){
        for(const [a,d] of [[28,63],[69,150]])box(edge,base/2,-(a+d)/2,.3,-base,d-a,brick)
        box(edge,-1.43,-66,.3,2.86,6,brick)
      }else box(edge,base/2,-(start+hi)/2,.3,-base,hi-start,lo===266?concrete:brick)
      if(lo===266)continue
      for(let d=start+2;d<hi;d+=4)b.box(edge,.53,-d,.1,1.06,.1,steel)
      b.box(edge,1.03,-(hi+start)/2,.09,.09,hi-start,steel)
    }
  }
  for(const [x,w] of [[275,10],[351,4]])box(x,base/2,-266.2,w,-base,.4,concrete)
  // Solid load deck. Above the portal the surface climbs towards Flinders.
  box(311.5,-.36,-405.5,83,.72,279,concrete,'bridge')
  for(let d=520;d<545;d+=2.5)for(let x=270;x<353;x+=4){
    const width=Math.min(4,353-x),u=x+width/2,rise=elevation(u,-d-1.25)
    ctx.solid(u,STREET+rise/2-.05,-d-1.25,width,rise+.1,2.5,{tag:'bridge'})
  }
  for(let x=270;x<353;x++){
    const y=elevation(x+.5,-545)
    b.box(x+.5,y/2,-545,1,y+.04,.18,concrete)
  }
  // Deep longitudinal girders and paired columns between running lines.
  for(let d=274;d<=544;d+=15){
    const z=-d
    b.box(311.5,-.95,z,83,.43,.62,steel)
    for(const x of [283.6,299.1,313.8,326.5,340.9]){
      box(x,(base-.72)/2,z,.8,-base-.72,1.15,concrete,'pier')
      b.box(x,-1.31,z,2.25,.32,1.38,steel)
      b.box(x,base+.73,z,.87,.22,1.21,warning)
      b.box(x,base+1.25,z,.87,.22,1.21,warning)
    }
    for(const x of [278,293,306,320,333,346])b.box(x,-1.23,z,.5,.09,2.9,lamp)
  }
  for(const x of [270.3,283.6,299.1,313.8,326.5,340.9,352.7]){
    b.box(x,-1.04,-405.5,.4,.58,279,steel)
    b.box(x,-1.37,-405.5,1.1,.1,279,steel)
  }
  for(const x of [270.2,352.8]){
    for(let i=0;i<3;i++)b.box(x,base+1.2+i*.23,-405.5,.12,.105,279,steel)
  }
  b.pop()
}
