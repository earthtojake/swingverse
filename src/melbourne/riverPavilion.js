// Batman Park, east of the north abutment. Survey 810221 has a 9 m
// hipped roof. The stone lower walls support a recessed glazed lantern.
const x=403.41,z=832.87,w=8.14,d=9.18,yaw=.0024
const stone={kind:'stone',color:0x79655a},course={kind:'stone',color:0x98806d}
const sill={kind:'zinc',color:0xc2b8a5},steel={kind:'iron',color:0x36394a}
const blue={kind:'glass',color:0x375c70},sky={kind:'glass',color:0x658797}
const slate={kind:'iron',color:0x536076},light={kind:'light',color:0xffeba6}

function build(b,block,solid,low){
  block(x,2.84,z,w,5.68,d,stone,yaw)
  block(x,6.87,z,w-.47,2.38,d-.47,blue,yaw)
  b.push(x,0,z,yaw)
  b.box(0,.23,0,w+.16,.46,d+.16,course)
  b.box(0,5.64,0,w+.27,.18,d+.27,sill)
  b.box(0,8.05,0,w+.82,.25,d+.82,steel)
  for(const s of [-1,1])for(const cross of [false,true]){
    const width=cross?d:w,depth=cross?w:d,n=cross?9:8
    b.push(cross?s*depth/2:0,0,cross?0:s*depth/2,cross?s*Math.PI/2:s<0?Math.PI:0)
    if(!low)for(let i=1;i<=9;i++){
      b.box(0,.4+i*.54,.01,width,.025,.021,course)
      for(let j=-3;j<=3;j++)b.box((j+(i%2)/2)*1.08,.13+i*.54,.009,.019,.52,.021,course)
    }
    for(const u of [-1.41,1.41]){
      const entry=cross&&s<0&&u<0
      const h=entry?3.85:2.85,y=entry?h/2:3.12
      b.box(u,y,.062,1.26,h+.23,.15,sill)
      b.box(u,y,.17,1.09,h,.13,steel)
      b.box(u,y+.07,.25,.91,h-.32,.047,blue)
      b.box(u,y+.74,.29,.94,.04,.04,sill)
    }
    const span=(width-.43)/n
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*span
      b.box(u,6.88,-.2,span-.06,2.22,.1,i%3?blue:sky)
      b.box(u-span/2,6.88,-.133,.098,2.28,.19,sill)
      if(!low)b.box(u,7.9,.21,.094,.074,.1,light)
    }
    b.pop()
  }
  const r=w/2+.46,v=d/2+.46
  for(const s of [-1,1]){
    const a=[s*r,8.17,-s*v],c=[s*r,8.17,s*v],e=[0,9,s*(v-r)],g=[0,9,-s*(v-r)]
    b.quad(g,e,c,a,slate)
    b.tri(e,[-s*r,8.17,s*v],c,slate)
    b.beam(a,g,.085,.084,steel)
    b.beam(c,e,.085,.084,steel)
  }
  // Inset planar layers approximate all four pitches with under 4 cm
  // of vertical error at the centre of a layer.
  for(let i=0;i<12;i++){
    const inset=i*r/12
    solid(x,8.17+i*.83/12-.04,z,2*(r-inset),.15,2*(v-inset),yaw)
  }
  b.pop()
}

export const riverPavilion={name:'Batman Park river pavilion',at:[x,z],build,
  contains:(a,c,h)=>h===9&&Math.hypot(a-x,c-z)<.1,
  mirror:[[x,z,w,d,9,yaw]]}
