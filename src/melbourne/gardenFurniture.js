import {rail} from './bicycleRails.js'
import {Batch} from '../world/batch.js'
import {STREET} from '../island/landmarks/kit.js'
import {elevation} from './grade.js'

const timber={kind:'wood',color:0xa66a43},iron={kind:'iron',color:0x284539}
const steel={kind:'zinc',color:0x999e99},yellow={kind:'paint',color:0xe2b734}
const dark={kind:'iron',color:0x222b2b}

// Small scenery stays permeable like the surrounding garden trees.
export function gardenFurniture(ctx,survey,name,level=elevation){
  const b=new Batch()
  for(const [x,z,type,yaw] of survey.items){
    b.push(x,STREET+level(x,z)+.04,z,yaw)
    if(type==='seat'){
      for(const side of [-.72,.72]){
        b.box(side,.19,0,.08,.54,.41,iron)
        b.box(side,.66,-.22,.075,.5,.07,iron)
        if(!ctx.low){
          b.box(side,.54,.17,.05,.22,.05,iron)
          b.box(side,.65,0,.065,.055,.44,iron)
        }
      }
      const n=ctx.low?2:5
      for(let i=0;i<n;i++){
        b.box(0,.44,(i+.5)*.5/n-.25,1.94,.062,.5/n-.012,timber)
        b.box(0,.52+(i+.5)*.4/n,-.18,1.94,.4/n-.012,.06,timber)
      }
    }else if(type==='platform'){
      for(const side of [-.66,.66])b.box(side,.2,0,.22,.5,1.08,iron)
      const n=ctx.low?4:11
      for(let i=0;i<n;i++)b.box(0,.45,1.22*((i+.5)/n-.5),1.85,.09,1.22/n-.012,timber)
    }else if(type==='woodPost'){
      b.box(0,.41,0,.17,1,.17,timber)
      b.box(0,.76,0,.18,.051,.18,steel)
    }else if(type==='security'){
      b.rod([0,-.04,0],[0,1.02,0],.14,steel,8)
      b.rod([0,.84,0],[0,.91,0],.145,yellow,8)
    }else if(type==='hoop'){
      rail(b,true,steel,ctx.low)
    }else if(type==='timber'){
      b.box(0,.44,0,.31,1.02,.31,timber)
      b.box(0,.91,0,.33,.1,.33,iron)
      b.rod([-.28,.67,0],[.28,.67,0],.06,steel,7)
    }else if(type==='mooring'){
      b.rod([0,0,0],[0,.13,0],.31,iron,8)
      b.rod([0,.13,0],[0,.52,0],.155,iron,8,.18)
      b.rod([0,.52,0],[0,.63,0],.28,steel,8)
    }else if(type==='post'){
      b.rod([0,-.09,0],[0,.86,0],.08,iron,8)
      b.rod([0,.72,0],[0,.79,0],.084,steel,8)
    }else if(type==='water'){
      b.rod([0,-.08,0],[0,.92,0],.105,steel,8)
      b.rod([0,.82,.09],[0,.94,.09],.11,iron,10,.25)
      b.rod([0,.92,-.08],[0,1.08,-.08],.032,steel,6)
      b.box(0,1.07,0,.055,.05,.19,steel)
    }else if(type==='table'||type==='chess'){
      const chess=type==='chess',w=chess?3:2
      b.box(0,.76,0,w,.09,.82,chess?steel:timber)
      for(const s of [-1,1]){
        b.box(0,.43,s*.68,w,.09,.31,timber)
        b.box(s*w*.33,.28,0,.12,.94,.44,iron)
        b.box(s*w*.33,.34,0,.1,.1,1.54,iron)
      }
      if(chess&&!ctx.low)for(const c of [-1,0,1])
        for(let i=0;i<8;i++)for(let j=i%2;j<8;j+=2)
          b.box(c+(i-3.5)*.08,.808,(j-3.5)*.08,.08,.009,.08,dark)
    }else if(type==='grill'){
      b.box(0,.35,0,1.42,.91,.72,iron)
      b.box(0,.85,0,2,.11,.83,steel)
      for(const u of [-.52,.52])b.box(u,.91,0,.64,.025,.55,dark)
    }else{
      b.box(0,.46,0,.55,1.12,.55,iron)
      b.box(0,.91,.28,.39,.15,.02,dark)
      b.box(0,1.05,0,.61,.07,.61,type==='recycle'?yellow:steel)
    }
    b.pop()
  }
  b.build(ctx,{name})
}
