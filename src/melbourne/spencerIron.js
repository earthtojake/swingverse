// Three continuous steel spans. Coordinates are local to the road bridge,
// with the river on the positive side of the east fascia.
import {STREET,lamp} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'
import {number} from './platformSigns.js'

const alabaster={kind:'stone',color:0xd4cebd},base={kind:'stone',color:0x7b7779}
const zinc={kind:'zinc',color:0xbabbc2},web={kind:'paint',color:0x9496a0}
const iron={kind:'iron',color:0x424956},blue={kind:'stone',color:0x555361}
const ivory={kind:'paint',color:0xefe4cf},ink={kind:'paint',color:0x292532}
const sides=[-1,1]

// The old slotted balustrade only extends between the bridgeheads.
export function parapet(ctx,b,s,l,r,start,end){
  const historic=l>=408&&r<=523,t=s*15.8
  const beam=(y,w,h,style)=>b.beam([t,start+y,l],[t,end+y,r],w,h,style)
  beam(-.46,.4,1.6,historic?zinc:base)
  beam(1.18,historic?.32:.18,.14,historic?alabaster:iron)
  if(historic){
    beam(.38,.3,.2,alabaster)
    beam(1.06,.23,.12,alabaster)
  }
  ctx.solid((l+r)/2,STREET+(start+end)/2+.6,862-t,.32,1.2,r-l,
    {yaw:Math.PI/2,slope:(end-start)/(r-l),tag:'rail'})
  const bays=Math.ceil((r-l)/(historic?3.72:2))
  for(let i=0;i<=bays;i++){
    const a=l+(r-l)*i/bays,y=start+(end-start)*i/bays
    if(!historic)b.box(t,y+.73,a,.1,.94,.1,iron)
    else{
      b.box(t,y+.73,a,.38,.89,.32,alabaster)
      b.box(t,y+1.22,a,.43,.14,.45,alabaster)
      if(i===bays)continue
      const n=ctx.low?6:10
      for(let j=1;j<n;j++){
        b.box(t,y+(end-start)*j/(n*bays)+.74,a+(r-l)*j/(n*bays),.15,.58,.123,alabaster)
      }
    }
  }
}

function steelwork(b,s,rise,profile,low){
  const t=s*16.025
  // Deep haunches at each support, shallower under the suspended span.
  const bottom=x=>rise(x)-1.47-.98*Math.max(0,1-Math.min(Math.abs(x-447),Math.abs(x-485))/19)**2
  for(const [l,r] of [[408,447],[447,485],[485,523]]){
    const n=low?8:16
    for(let i=0;i<n;i++){
      const a=l+(r-l)*i/n,c=l+(r-l)*(i+1)/n
      const quad=[[t,rise(a)-.21,a],[t,rise(c)-.21,c],[t,bottom(c),c],[t,bottom(a),a]]
      b.quad(...(s<0?quad.reverse():quad),web)
      b.beam([t,bottom(a),a],[t,bottom(c),c],.46,.12,zinc)
      // Keep the central name plate clear.
      if(Math.abs(a-466)<2.4)continue
      const h=rise(a)-bottom(a)-.24
      b.box(t+s*.066,bottom(a)+h/2,a,.15,h,.085,zinc)
      if(!low){
        b.box(t+s*.04,rise(a)-.24,a,.42,.15,.41,alabaster)
        if(i%2===0)for(let j=1;j<5;j++)
          b.box(t+s*.139,bottom(a)+h*j/5,a,.039,.056,.065,iron)
      }
    }
    // Keep the two fascia bands against the curved road, including
    // the crown between the two in-river bearings.
    for(let i=1;i<profile.length;i++){
      const [a,h]=profile[i-1],[c,k]=profile[i]
      if(a<l||c>r)continue
      b.beam([t,h-.14,a],[t,k-.14,c],.41,.21,zinc)
      b.beam([t,h+.045,a],[t,k+.045,c],.41,.16,alabaster)
    }
  }
  b.push(t,rise(466)-.87,466,s*Math.PI/2)
  b.box(0,0,.082,4.64,.89,.16,iron)
  b.box(0,0,.17,4.48,.77,.07,ivory)
  lettering(b,'SPENCER STREET BRIDGE',0,.147,.211,.216,ink)
  number(b,1930,0,-.153,.213,.229,ink)
  for(const u of [-2.15,2.15])for(const v of [-.3,.3])b.box(u,v,.212,.042,.042,.04,iron)
  b.pop()
}

export function spencerIron(ctx,b,rise,profile){
  for(const s of sides)steelwork(b,s,rise,profile,ctx.low)
  for(const d of [447,485]){
    // Bluestone facing on the caissons. Extend the rounded noses out
    // to the bearing line without narrowing the centre navigation span.
    const cap=rise(d)-2.4,baseY=-3.8
    b.box(0,(baseY+cap)/2,d,30,cap-baseY,2.9,blue)
    b.box(0,cap,d,32.47,.35,3.42,base)
    const height=cap+.18-baseY
    ctx.solid(d,STREET+baseY+height/2,862,30,height,2.9,{yaw:Math.PI/2,tag:'pier'})
    for(const s of sides){
      const t=15*s
      b.rod([t,baseY,d],[t,cap-.1,d],1.45,blue,12)
      ctx.solid(d,STREET+baseY+height/2,862-t,2.9,height,2.9,{r:1.45,tag:'pier'})
      b.rod([t,cap-.25,d],[t,cap+.18,d],1.5,base,12,1.72)
      b.rod([t,-2.46,d],[t,-2.15,d],1.54,base,12)
      if(!ctx.low)for(let j=0;j<8;j++){
        const h=-1.78+.59*j
        b.rod([t,h,d],[t,h+.039,d],1.458,iron,12,1.458,false)
      }
    }
    for(let t=-14;t<=14;t+=4){
      b.box(t,cap+.45,d,.88,.58,1.65,iron)
      b.box(t,cap+.7,d,1.17,.18,2.2,zinc)
    }
  }
  // The survey flares out to z 843 / 881 at both ends. The western
  // returns join the covered crossing. The two east piers carry lamps.
  for(const [a,c] of [[408.25,414.49],[516.5,522.76]]){
    const x=(a+c)/2,h=rise(x)
    for(const s of sides){
      const t=17.45*s
      b.beam([t,rise(a)-.59,a],[t,rise(c)-.59,c],3.02,1.26,blue)
      b.beam([t,rise(a),a],[t,rise(c),c],3.02,.16,alabaster)
      ctx.solid(x,STREET+h-.57,862-t,3.02,1.3,c-a,
        {yaw:Math.PI/2,slope:(rise(c)-rise(a))/(c-a),tag:'bridge'})
    }
    b.box(18.12,h+1.47,x,1.6,3.42,1.88,blue)
    b.box(18.12,h+3.16,x,1.82,.22,2.1,base)
    b.box(18.12,h+3.64,x,.85,.8,.84,lamp)
    b.box(18.12,h+4.1,x,1.08,.15,1.07,iron)
    ctx.solid(x,STREET+h+2,843.88,1.88,4.2,1.6,{tag:'pier'})
    for(const s of sides){
      const d=x+1.96*s
      b.box(18.75,h+.6,d,.37,1.11,2.2,blue)
      b.box(18.75,h+1.19,d,.48,.16,2.29,base)
    }
  }
}
