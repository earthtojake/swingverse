// Melbourne Square stage one, City structure 900623 on Bale Circuit.
import {Batch,STREET} from '../island/water/kit.js'
import {inset} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import survey from './bale.json' with {type:'json'}

export const squareDatum=elevation(992,333)
const heights=new Set(survey.map(([h])=>h))
export const squareStrip=(x,z,h)=>x>944&&x<1043&&z>297&&z<379&&heights.has(h)
export const squareDeck=h=>h===231?223.4:h===180.4?172.9:h
const roof={kind:'tar',color:0x555764},iron={kind:'iron',color:0x24303b}
const trim={kind:'zinc',color:0xacafa9},bronze={kind:'zinc',color:0xba8659}
const glass=[0x23374a,0x38516a,0x546f86,0x7690a4,0x9aafbc,0xb9c6d0].map(color=>({kind:'glass',color}))

// Fold neighbouring panes about a projecting vertical seam. The seam walks
// sideways between the floor groups then comes back to its original bay.
function pleats(b,w,angle,deck,low){
  const n=Math.max(1,Math.round(w/3.2)),unit=w/n
  const levels=deck===223.4?60:44,step=(deck-31.7)/levels
  const shade=Math.round(2+1.7*Math.cos(angle-.57))
  const groups=low?2:8
  for(let i=0;i<n;i++){
    const x=i*unit
    const seam=k=>[x+unit*(.5+.28*Math.sin(k/groups*4*Math.PI)),31.7+k/groups*(deck-31.7),Math.min(.31,unit*.16)]
    for(let k=0;k<groups;k++){
      const a=seam(k),c=seam(k+1)
      b.quad([x,a[1],0],a,c,[x,c[1],0],glass[shade])
      b.quad(a,[x+unit,a[1],0],[x+unit,c[1],0],c,glass[shade+1])
    }
    inset(b,x,(31.7+deck)/2,.04,.105,deck-31.7,i%3===1?iron:trim)
  }
  for(let j=1;j<=levels;j+=low?4:1){
    const belt=j===levels-14
    inset(b,w/2,31.7+j*step-.1,.325,w,belt?1.35:.15,belt?iron:trim)
  }
}

export function melbourneSquare(ctx){
  const b=new Batch(),datum=STREET+squareDatum
  b.push(0,datum,0)
  for(const [h,base,r] of survey){
    // The two inner roof outlines locate the decks behind the screens.
    // Extend each to the outer rim so there is no gap behind the facade.
    if(h===223.4||h===172.9)continue
    const deck=squareDeck(h),bottom=base||-2
    surveyTier(b,r,deck,.24,roof,(w,angle,p)=>{
      if(deck!==h){
        pleats(b,w,angle,deck,ctx.low)
        const mid=(deck+h)/2
        b.box(w/2,mid,-.4,w+.05,h-deck,.8,glass[3])
        inset(b,w/2,h-.15,.025,w,.3,trim)
        const c=Math.cos(angle),s=Math.sin(angle)
        ctx.solid(p.x+c*w/2-s*.4,datum+mid,p.y-s*w/2-c*.4,w+.05,h-deck,.8,{yaw:angle})
        return
      }
      const plant=h>32,mid=(h+bottom)/2
      inset(b,w/2,mid,0,w,h-bottom,plant?iron:glass[1])
      if(plant){
        for(let y=base+.2;y<h;y+=.37)inset(b,w/2,y,.04,w,.094,trim)
        return
      }
      const count=Math.max(1,Math.round(w/(ctx.low?3.1:1.42)))
      for(let j=0;j<count;j++)inset(b,j*w/count,mid,.028,.13,h-bottom,bronze)
      inset(b,w/2,h-.38,.05,w,.76,iron)
      inset(b,w/2,h-.07,.07,w,.11,bronze)
      if(!base&&w>8){
        for(const y of [4.9,9.8])inset(b,w/2,y,.05,w,.46,iron)
        b.box(w/2,4.72,.75,w,.24,1.6,bronze)
      }
    })
  }
  b.pop()
  b.build(ctx,{name:'Melbourne Square'})
}
