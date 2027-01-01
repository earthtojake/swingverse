import {passage,riverLanding,riverRamps,stationGrade} from './cutting.js'

const tile={kind:'ceramic',color:0xede3ca},green={kind:'ceramic',color:0x24615b}
const slate={kind:'stone',color:0x777581},metal={kind:'zinc',color:0x465467}
const yellow={kind:'paint',color:0xffbc29},strip={kind:'light',color:0xfff4d7}

// The long outer run starts on Evan Walker Bridge. The turn also opens
// directly onto the last island, above the shorter run to the subway.
export function riverEntrance(b,shell,block,solid,sign){
  const h=riverLanding
  shell.box(344,passage-.08,-66,4,.16,6,slate)
  shell.box(346,h-.08,-112,6,.16,4,slate)
  // Evan Walker Bridge overlaps the landing. Carry Flinders Walk over
  // the disused end of the siding to the western edge of the cutting.
  block(346,-.135,-36.5,6,.25,17,slate)
  block(343.1,.53,-33.1,.17,1.06,10.2,green)
  block(344,passage/2+.5,-63,4,1-passage,.18,tile)
  block(342.5,-3.73,-69,1,5.54,.16,tile)
  block(346,h+.44,-114,6,1.04,.19,green)
  // Sloping caps share the ramp profiles. One solid per run keeps the
  // collision surface continuous along both retaining walls.
  function wall(x,a,c,y,k){
    const l=x-.07,r=x+.07,depth=Math.max(y,k)-passage
    for(const u of [l,r]){
      shell.quad([u,y,-a],[u,k,-c],[u,passage,-c],[u,passage,-a],tile)
    }
    shell.quad([l,y,-a],[r,y,-a],[r,k,-c],[l,k,-c],green)
    solid(x,(y+k-depth)/2,-(a+c)/2,.14,depth,c-a,0,0,(y-k)/(c-a))
  }
  wall(343,69,110,stationGrade(69)+2.23,stationGrade(110)+2.23)
  for(const [x,d,y] of [[346,45,1],[346,110,h+1],[343,110,stationGrade(110)+2.23]])
    shell.box(x,(y+passage)/2,-d,.14,y-passage,.03,green)
  for(const [l,r,points] of riverRamps){
    for(let i=1;i<points.length;i++){
      const [a,y]=points[i-1],[c,k]=points[i]
      if(l===346)wall(l,a,c,y+1,k+1)
      shell.quad([l,y,-a],[r,y,-a],[r,k,-c],[l,k,-c],slate)
      for(const side of [-1,1]){
        const u=(side<0?l+.17:r-.17)
        for(const height of [.14,.97]){
          const p=[u,y+height,-a],q=[u,k+height,-c]
          b.rod(p,q,height===.97?.052:.071,height===.97?metal:green,6)
        }
        const count=Math.ceil((c-a)/2)
        for(let j=0;j<count;j++){
          const f=j/count
          b.box(u,y+(k-y)*f+.49,-a-(c-a)*f,.068,.98,.068,metal)
        }
        if(i%2)b.box(u,y+.7,-a,.14,.18,.17,strip)
      }
      if(y===k)for(const d of [a+.13,c-.13])b.box(l+1.5,y+.01,-d,2.64,.018,.12,yellow)
    }
  }
  // Pairs of lit markers and overhead signs identify the route at each fork.
  function gate(x,d,y,label,back){
    for(const s of [-1,1]){
      block(x+s*1.35,y+1.58,-d,.1,3.16,.1,metal)
      b.box(x+s*1.35,y+1.81,-d,.13,.51,.13,strip)
    }
    sign(x,y+2.92,-d,0,label,.31,3.05,back)
  }
  gate(347.5,45,0,'RAMP','SOUTHBANK')
  gate(344.5,70,passage,'PLAT 10','SUBWAY')
  gate(344.5,109,h,'PLAT 10','SUBWAY')
  sign(346,h+.57,-113.86,0,'FLINDERS STREET',.32,5.3)

  // Fixed buffers beyond the landing on the shortened, unoccupied track.
  const y=stationGrade(117)
  for(const s of [-1,1]){
    const x=345.9+s*.8
    shell.beam([x,y+.2,-118.5],[x,y+1.12,-116.7],.22,.25,metal)
    shell.box(x,y+1.12,-116.5,.52,.47,.34,metal)
  }
  block(345.9,y+1.11,-116.83,3,.39,.32,yellow)
}
