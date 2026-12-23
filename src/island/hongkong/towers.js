// The towers the skyline is known by, each in place of the plain block the
// footprint data gives it: the Bank of China's four glass prisms in their
// white lattice, the HSBC building hung from its trusses, Central Plaza's
// lit pyramid, and across the harbour the International Commerce Centre.
import {inside,above,Layer,STREET,WATER,paint,facade,walls,lid,rod,drum,loft,scale,cornice,column,footprint,lofted,finish,ccw,rect,block,box} from '../landmarks/kit.js'

const roof = paint(0x6c6476,'tar')

// ---- The Bank of China Tower. A square cut by its diagonals into four
// shafts; each stops at its own height under a glass slope that climbs to
// the middle. Its real plan's corners, from the footprints.
const A = [-714.8,71.9], B = [-664.9,95.6], C = [-687.6,142.6], D = [-736.4,117.4], M = [(A[0]+B[0]+C[0]+D[0])/4,(A[1]+B[1]+C[1]+D[1])/4]
const bocAt = inside(306.3,M[0],M[1]), MODULE = 306.3/6
function bankOfChina() {
  const W = new Layer(true), T = new Layer(), F = new Layer(), shapes = []
  const pane = paint(0x8fb0c4,'zinc'), line = paint(0xf3f6f8,'zinc',-1.15), slope = paint(0xa9c6d6,'glass',-.25)
  const corners = [A,B,C,D]
  // Modules up to the foot of each shaft's slope.
  const rise = [2,3,5,4.0]
  corners.forEach((p,k) => {
    const q = corners[(k+1)%4], ring = ccw([...p,...q,...M]), y1 = bocAt(rise[k]*MODULE), top = bocAt((rise[k]+1)*MODULE)
    walls(W,ring,STREET-.4,y1,pane,{face:facade('glass',{pitch:1.9,floor:4,xFill:.93,yFill:.84,seed:1989+k,coat:[.86,1.1,1.28,.16],family:[2,5]})})
    walls(F,ring,STREET,y1,pane)
    for (const L of [T,F]) {
      const a = [p[0],y1,p[1]], b = [q[0],y1,q[1]], m = [M[0],top,M[1]]
      const nx = (p[0]+q[0])/2-M[0], nz = (p[1]+q[1])/2-M[1], l = Math.hypot(nx,nz)
      L.tri(a,b,m,[nx/l*.9,.45,nz/l*.9],slope)
      // The two upright sides of the wedge, over the lower shafts.
      L.tri(a,m,[M[0],y1,M[1]],[-(q[0]-p[0]),0,-(q[1]-p[1])],slope)
      L.tri(b,m,[M[0],y1,M[1]],[q[0]-p[0],0,q[1]-p[1]],slope)
      for (const [u,v] of [[a,b],[a,m],[b,m]]) rod(L,u,v,L === T ? .55 : 1,line)
    }
    footprint(shapes,[ring],WATER,y1)
    lofted(shapes,ring,ccw([M[0]+(p[0]-M[0])*.02,M[1]+(p[1]-M[1])*.02,M[0]+(q[0]-M[0])*.02,M[1]+(q[1]-M[1])*.02,...M]),y1,top,3)
    // The lattice: a cross a module, on the outer face.
    const nx = (p[0]+q[0])/2-M[0], nz = (p[1]+q[1])/2-M[1], l = Math.hypot(nx,nz), ox = nx/l*.35, oz = nz/l*.35
    for (let m = 0; m < rise[k]; m++) {
      const y0 = bocAt(m*MODULE)+(m ? 0 : 6), y2 = bocAt(Math.min(rise[k],m+1)*MODULE)
      const P = y => [p[0]+ox,y,p[1]+oz], Q = y => [q[0]+ox,y,q[1]+oz]
      for (const L of [T,F]) for (const [u,v] of [[P(y0),Q(y2)],[Q(y0),P(y2)],[P(y2),Q(y2)],[P(y0),P(y2)],[Q(y0),Q(y2)]]) rod(L,u,v,L === T ? .55 : 1,line)
    }
  })
  // The two masts.
  const crest = bocAt(306.3), tall = bocAt(6*MODULE)
  for (const s of [-1,1]) {
    const x = M[0]+s*3.4, z = M[1]+s*1.6
    for (const L of [T,F]) drum(L,x,z,tall-14,crest+66,.9,.35,6,line)
    column(shapes,x,z,tall-14,crest+66,.7)
  }
  return finish({walls:W,trim:T,far:F,shapes})
}

// ---- The HSBC building: three slabs side by side, hung in five tiers from
// pairs of steel trusses.
const HX = -548.5, HZ = -79.5, HYAW = -.46, hAt = inside(176.9,HX,HZ)
function hsbc() {
  const W = new Layer(true), T = new Layer(), F = new Layer(), shapes = []
  const skin = paint(0x8d95a0,'zinc'), steel = paint(0xc4ccd2,'zinc',-.5), red = paint(0xff4638,'light',-1.6)
  const c = Math.cos(HYAW), s = Math.sin(HYAW), P = (u,v) => [HX+u*c+v*s,HZ-u*s+v*c]
  ;[[-19,124],[0,176.9],[19,152]].forEach(([v,h],k) => {
    const [x,z] = P(0,v), ring = rect(x,z,26,9.2,HYAW)
    walls(W,ring,hAt(10),hAt(h),skin,{face:facade('office',{pitch:2.6,floor:3.9,xFill:.86,yFill:.7,seed:180+k,coat:[.95,1,1.1,.08]})})
    lid(T,[ring],hAt(h),roof); lid(T,[ring],hAt(10),paint(0xffe3b8,'light',.7),{down:true})
    walls(F,ring,STREET,hAt(h),skin); lid(F,[ring],hAt(h),roof)
    footprint(shapes,[ring],hAt(10),hAt(h))
    // Its masts, and a truss (a pair of hangers leaning out from each) a tier.
    for (const side of [-1,1]) for (const u of [-15,15]) {
      const [mx,mz] = P(u,v+side*(k === 1 ? 0 : 9.8))
      if (k === 1 && side > 0) continue
      drum(T,mx,mz,STREET,hAt(h+4),1.3,1.1,6,steel)
      if (side < 0) column(shapes,mx,mz,STREET,hAt(10),1.3)
    }
    if (k === 1) return
    const out = k ? 10 : -10
    for (const y of [32,60,88,114,140]) {
      if (y > h-6) continue
      for (const u of [-15,15]) for (const d of [-1,1]) rod(T,[...P(u,v+out)].flatMap((q,i) => i ? [hAt(y+7),q] : [q]),[...P(u+d*11,v+out)].flatMap((q,i) => i ? [hAt(y),q] : [q]),.6,steel)
      const [ax,az] = P(-26,v+out), [bx,bz] = P(26,v+out)
      rod(T,[ax,hAt(y),az],[bx,hAt(y),bz],.5,red)
    }
  })
  return finish({walls:W,trim:T,far:F,shapes})
}

// ---- Central Plaza: a triangle with its corners cut, and over the roof a
// glass pyramid and a mast, lit in bands that tell the hour.
const PLAZA = ccw([-809.7,1319.9,-811.1,1332.4,-821.1,1336.8,-829.3,1343.5,-827.8,1354.1,-872,1373.5,-878.1,1365.6,-884,1364.9,-878.8,1316.2,-868.5,1314.7,-861.9,1301.2,-793.4,1308.8,-799.1,1315.9])
const PX = -845.5, PZ = 1334, pAt = inside(376.7,PX,PZ)
function centralPlaza() {
  const W = new Layer(true), T = new Layer(), F = new Layer(), shapes = []
  const gold = paint(0xd8b98a,'zinc'), trim = paint(0xf0dcb4,'stone')
  for (const [a,b,k] of [[0,30,1.05],[30,262,1],[262,292,.93]]) {
    const ring = scale(PLAZA,k,k,PX,PZ)
    walls(W,ring,a ? pAt(a) : STREET-.4,pAt(b),gold,{face:facade('glass',{pitch:2.4,floor:3.9,xFill:.8,yFill:.72,seed:1992+a,coat:[1.3,1.08,.8,.12]})})
    walls(F,ring,a ? pAt(a) : STREET,pAt(b),gold)
    lid(T,[ring],pAt(b),roof); cornice(T,ring,pAt(b),trim,{out:.5,h:1.4,glow:-1})
    footprint(shapes,[ring],a ? pAt(a) : WATER,pAt(b))
  }
  const foot = scale(PLAZA,.8,.8,PX,PZ), head = scale(PLAZA,.1,.1,PX,PZ), bands = [0xff5c8a,0xffb04a,0x59e0c8,0x7f8cff]
  for (let k = 0; k < 8; k++) {
    const f = t => foot.map((v,i) => v+(head[i]-v)*t), y = t => pAt(292+30*t)
    for (const L of [T,F]) loft(L,f(k/8),f((k+1)/8),y(k/8),y((k+1)/8),k%2 ? paint(bands[k>>1],'light',-1.5) : paint(0xb9a07e,'glass',-.3),{cap:k === 7})
  }
  lofted(shapes,foot,head,pAt(292),pAt(322),3)
  for (const L of [T,F]) drum(L,PX,PZ,pAt(320),pAt(376.7),1.5,.4,6,paint(0xffd9a0,'zinc',-1))
  column(shapes,PX,PZ,pAt(320),pAt(376.7),.9)
  return finish({walls:W,trim:T,far:F,shapes})
}

// ---- The International Commerce Centre, tallest of all: notched corners,
// a flared foot like a dragon's tail, and a crown open to the sky.
const ICC = ccw([1950.6,512.3,1944.9,513,1942.7,508.4,1939.4,512.1,1932,509.3,1908.4,477.5,1907.7,469.8,1912.2,467.6,1908.5,464.3,1911,458.6,1944.3,432.9,1950.9,432.6,1953.1,437.1,1956.4,433.4,1963.6,435.8,1987.6,467.8,1988.1,475.8,1983.6,477.9,1987.3,481.3,1985.1,486.6])
const IX = 1947.9, IZ = 472.7, iAt = inside(486,IX,IZ)
function icc() {
  const W = new Layer(true), T = new Layer(), F = new Layer(), shapes = []
  const skin = paint(0x7f9cbc,'zinc'), deep = paint(0x4f7396,'stone'), lit = paint(0xbfe4ff,'light',-1.3), trim = paint(0xdfe8ef,'zinc',-.4)
  for (const L of [T,F]) loft(L,scale(ICC,1.3,1.3,IX,IZ),ICC,STREET,iAt(26),paint(0xb7c4d2,'glass',-.2),{cap:false})
  lofted(shapes,scale(ICC,1.3,1.3,IX,IZ),ICC,STREET,iAt(26),3)
  ;[[0,200,1],[200,330,.985],[330,430,.965],[430,470,.94]].forEach(([a,b,k],n) => {
    const ring = scale(ICC,k,k,IX,IZ)
    walls(W,ring,a ? iAt(a) : STREET-.4,iAt(b),skin,{face:facade('glass',{pitch:2.2,floor:4.2,xFill:.9,yFill:.82,seed:2010+n,coat:[.9,1.04,1.3,.15]})})
    walls(F,ring,a ? iAt(a) : STREET,iAt(b),deep)
    for (const L of [T,F]) cornice(L,ring,iAt(b),n === 3 ? lit : trim,{out:.4,h:n === 3 ? 2 : 1,glow:n === 3 ? -1.4 : -.5})
    lid(T,[ring],iAt(b),roof)
    footprint(shapes,[ring],a ? iAt(a) : WATER,iAt(b))
  })
  // The crown: the glass runs on past the roof as four leaves.
  const ring = scale(ICC,.94,.94,IX,IZ)
  for (const L of [T,F]) {
    walls(L,ring,iAt(470),iAt(486),paint(0xc6dcee,'glass',-.5),{glow:[-1.3,-.2]})
    for (let y = 60; y < 468; y += 34) walls(L,scale(ICC,y < 200 ? 1.004 : y < 330 ? .989 : y < 430 ? .969 : .944,undefined,IX,IZ),iAt(y),iAt(y)+.7,lit)
  }
  return finish({walls:W,trim:T,far:F,shapes})
}

const named = (key,name,bin,center,top,build) => ({key,name,bins:[bin],center,radius:40,top:above(top,...center),build})
export const towers = [
  named('bankofchina','Bank of China Tower','1103127344',M,306.3,bankOfChina),
  named('hsbc','HSBC Main Building','1103126706',[HX,HZ],176.9,hsbc),
  named('centralplaza','Central Plaza','1103126797',[PX,PZ],376.7,centralPlaza),
  named('icc','International Commerce Centre','1108242547',[IX,IZ],486,icc)
]
