import {skin} from '../world/surface.js'

const gauss=(x,y,a,b,s,t)=>Math.exp(-(((x-a)/s)**2)-(((y-b)/t)**2))
const soft=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const tan=[.80,.565,.435],warm=[.80,.46,.38],stubble=[.255,.180,.150],lip=[.70,.43,.37],shaved=[.735,.535,.435]

// One sculpted surface, origin between the ears. x is right, y up, z forward.
function shape(a,v){
  const sx=Math.sin(v)*Math.sin(a),sy=Math.cos(v),sz=Math.sin(v)*Math.cos(a)
  const front=Math.max(0,sz),jaw=soft(.05,.95,-sy)
  let y=sy*(sy>0?.112:.118)
  // Cranium, temples and a square jaw.
  let x=sx*.0775*(1-.30*jaw**1.5)*(1+.13*soft(.25,.8,sy))*(1-.05*gauss(y,0,.045,0,.03,1)*front)
  let z=sz*(sz>0?.094:.104)*(1+.08*soft(.3,.8,sy))*(1-.12*jaw*(sz<0?1.9:.15))-.004
  z+=.010*jaw*front
  const ax=Math.abs(x),f=soft(.10,.55,sz)
  z+=f*(
    .0045*gauss(ax,y,.026,.031,.022,.010)       // brow
    -.0115*gauss(ax,y,.031,.008,.016,.013)      // eye sockets
    +.0120*gauss(x,y,0,.008,.0085,.022)         // bridge
    +.0245*gauss(x,y,0,-.027,.0105,.0135)       // tip
    +.0085*gauss(ax,y,.0125,-.031,.0065,.0075)  // wings
    -.0040*gauss(ax,y,.007,-.040,.005,.0035)
    +.0055*gauss(ax,y,.044,-.016,.017,.014)     // cheekbones
    -.0045*gauss(ax,y,.046,-.050,.014,.018)     // hollow
    +.0035*gauss(x,y,0,-.047,.017,.007)
    +.0072*gauss(x,y,0,-.0565,.020,.0046)       // upper lip
    +.0082*gauss(x,y,0,-.0685,.0175,.0052)      // lower lip
    -.0052*gauss(x,y,0,-.0622,.023,.0021)
    -.0050*gauss(x,y,0,-.0785,.018,.0048)
    +.0105*gauss(x,y,0,-.0985,.021,.0130))      // chin
  return [x,y,z]
}
function complexion(x,y,z){
  let c=tan
  const ax=Math.abs(x)
  c=mix(c,warm,.42*gauss(ax,y,.043,-.022,.020,.016)*soft(.02,.05,z)+.35*gauss(x,y,0,-.028,.013,.012)*soft(.06,.08,z))
  c=mix(c,shaved,.55*soft(.035,.075,y))
  // Trimmed beard and moustache, open under the lower lip and on the cheeks.
  const cheek=-.040-.030*soft(.055,.015,ax)+.036*soft(.052,.074,ax)
  let beard=soft(cheek+.007,cheek-.010,y)*soft(-.030,-.004,z)
  beard=Math.max(beard,soft(.0075,.0035,Math.abs(y+.0475))*soft(.031,.024,ax)*soft(.04,.06,z))
  const mouth=soft(1.12,.86,Math.hypot(x/.0225,(y+.0628)/.0098))*soft(.05,.07,z)
  beard*=1-mouth
  c=mix(c,stubble,.80*beard)
  c=mix(c,lip,.85*mouth)
  // The closed line between the lips.
  c=mix(c,[.30,.14,.12],.75*soft(.0024,.0008,Math.abs(y+.0622-x*x*3))*soft(.024,.018,ax)*soft(.05,.07,z))
  return c
}

export function portrait(b){
  const rows=[],m=84,n=88
  for(let i=0;i<=m;i++){
    // Put more rings between the brow and chin than over the crown.
    const t=i/m,v=.0001+(Math.PI-.0002)*(t+.055*Math.sin(2*Math.PI*t)*(1-t))
    rows.push(Array.from({length:n+1},(_,j)=>{
      const u=1-2*j/n
      return shape(Math.PI*Math.sign(u)*Math.abs(u)**1.42,v)
    }))
  }
  skin(b,rows,(i,j)=>{
    const p=rows[i][j],q=rows[i+1][j+1]
    return {color:complexion((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2),kind:'plain',ao:1}
  })
  const flesh={color:tan},ink={color:0x15110f},black={color:0x14151a,kind:'paint'}
  for(const s of [-1,1]){
    // Ears with a folded rim and a shaded bowl.
    const ear=[]
    for(let i=0;i<=20;i++){
      const a=i/20*5.2-.9
      ear.push([s*(.0765+.007*Math.sin(a*.5+.7)),-.004+.0275*Math.sin(a)+(a>3?.004:0),-.010-.0155*Math.cos(a)])
    }
    b.line(ear,.0046,flesh,8)
    b.sphere(s*.0765,-.004,-.009,.005,.023,.013,{color:[.66,.43,.34]},12,10)
    b.sphere(s*.078,-.027,-.003,.0055,.008,.007,flesh,10,8)
    // Eyes: white, iris, pupil and a wet glint, under proper lids.
    const x=s*.0312,y=.0075,z=.0735
    b.sphere(x,y,z,.0128,.0118,.0118,{color:0xf1ebe4,kind:'plain'},18,14)
    b.sphere(x,y,z+.0098,.0056,.0056,.0026,{color:0x4a2c1a},16,8)
    b.sphere(x,y,z+.0118,.0027,.0027,.0012,{color:0x080606},12,6)
    b.sphere(x+.0017,y+.0020,z+.0126,.0009,.0009,.0006,{color:0xffffff,kind:'light',glow:1},6,4)
    for(const [lift,open,color] of [[1,.40,tan],[-1,.62,tan]]){
      const lid=[]
      for(let i=0;i<=6;i++)lid.push(Array.from({length:15},(_,j)=>{
        const e=(open+i/6*(1.62-open))*lift,a=-(j/14-.5)*Math.PI*1.02
        return [x+.0142*Math.cos(e)*Math.sin(a)*1.06,y+.0136*Math.sin(e),z-.0012+.0142*Math.cos(e)*Math.cos(a)]
      }))
      skin(b,lift>0?lid.slice().reverse():lid,{color})
    }
    b.line(Array.from({length:9},(_,i)=>{
      const a=(i/8-.5)*2.5
      return [x+.0140*Math.sin(a),y+.0052*Math.cos(a)-.0002,z-.0006+.0136*Math.cos(a)]
    }),.0008,ink,5)
    // Brow hairs sweep outward.
    for(let i=0;i<24;i++){
      const t=i/23,bx=.0125+.037*t,by=.0265+.0075*Math.sin(t*2.3)-.005*t
      const bz=shape(Math.atan2(bx/.0775,.92-.35*t),1.33)[2]+.0015
      for(const k of [0,1])b.beam([s*bx,by+k*.0026,bz],[s*(bx+.0062),by+.0030+k*.0022-.0035*t,bz-.0012],.0013,.0013,ink)
    }
    // Rounded rectangular acetate glasses.
    const rim=(r,zz)=>Array.from({length:33},(_,j)=>{
      const a=j*Math.PI/16,c=Math.cos(a),q=Math.sin(a)
      const px=Math.sign(c)*Math.abs(c)**.62*.0262*r,py=Math.sign(q)*Math.abs(q)**.66*.0208*r-(q<0?.002:0)
      return [s*.0325+px,.0065+py,zz-.0052*Math.abs((s*.0325+px)/.058)**2]
    })
    b.line(rim(1,.1045),.0025,black,8)
    b.line([[s*.0585,.0155,.0990],[s*.0725,.0165,.0880],[s*.0800,.0140,.0200],[s*.0800,.0090,-.0160],[s*.0785,-.0100,-.0300]],.0023,black,8)
    b.sphere(s*.0640,.0162,.0965,.0022,.0022,.0014,{color:0xd9dde2,kind:'iron'},8,6)
  }
  b.line([[-.0080,.0110,.1050],[-.004,.0142,.1080],[.004,.0142,.1080],[.0080,.0110,.1050]],.0024,black,8)
}
export function lenses(b){
  for(const s of [-1,1]){
    const ring=r=>Array.from({length:33},(_,j)=>{
      const a=-j*Math.PI/16,c=Math.cos(a),q=Math.sin(a)
      const px=Math.sign(c)*Math.abs(c)**.62*.0258*r,py=Math.sign(q)*Math.abs(q)**.66*.0204*r
      return [s*.0325+px,.0065+py,.1045-.0052*Math.abs((s*.0325+px)/.058)**2+.0012*(1-r)]
    })
    skin(b,[ring(1),ring(.6),ring(.02)],{color:0x9fc4d8,kind:'glass'})
  }
}
