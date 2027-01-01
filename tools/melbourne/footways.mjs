// Run after gardens.mjs with the same council Footpaths snapshot.
import {readFileSync,writeFileSync} from 'node:fs'
import {simplify,area} from '../../src/island/polygon.js'
import {bank} from '../../src/melbourne/yarra.js'
import {junctions} from '../../src/melbourne/trams.js'
import gardens from '../../src/melbourne/gardens.json' with {type:'json'}
const park=new Set(gardens.paths.map(p=>p[0].join()))
function point([lon,lat]){
  const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n].map(x=>Math.round(x*10)/10)
}
function ring(points){
  const out=[]
  for(const [x,z] of points.slice(0,-1).map(point)){
    if(x!==out.at(-2)||z!==out.at(-1))out.push(x,z)
  }
  return out
}
// Stay on one bank, clear of bridge approaches and timber decking.
// Sample long edges too, since a chord across a bend can enter the river.
function dry(outline,side){
  const sign=side?1:-1
  let a=outline.at(-2),b=outline.at(-1)
  for(let i=0;i<outline.length;i+=2){
    const x=outline[i],z=outline[i+1]
    const n=Math.max(1,Math.ceil(Math.abs(z-b)/4))
    for(let j=1;j<=n;j++){
      if(sign*(a+(x-a)*j/n-bank(b+(z-b)*j/n,side))<(side?10:5))return false
    }
    a=x
    b=z
  }
  return true
}
const rows=[]
for(const {geometry:g,properties:p} of JSON.parse(readFileSync(process.argv[2])).features){
  if(!g||!/^Road Fo+tway$/.test(p.asset_type))continue
  for(const poly of g.type==='MultiPolygon'?g.coordinates:[g.coordinates]){
    const rings=poly.map(ring),outer=rings[0]
    if(outer.length<6||park.has(poly[0].slice(0,-1).flatMap(point).join()))continue
    if(!outer.some((x,i)=>i%2===0&&x>=-745&&x<=1100&&outer[i+1]>=-1190&&outer[i+1]<=1020))continue
    // The procedural street kit already covers these continuous strips.
    const inside=(i,a,b,c,d)=>outer.every((v,k)=>k%2===i?v>=a&&v<=b:v>=c&&v<=d)
    if([-696,-464,-232,0,232].some(x=>inside(0,x-14.6,x+14.6,-982,1020)))continue
    if(junctions.some(z=>inside(1,z-14.6,z+14.6,-780,310)))continue
    if(!dry(outer,0)&&!dry(outer,1))continue
    rows.push(rings.filter(r=>r.length>=6).map(r=>{
      const reduced=simplify(r,.14)
      return reduced.length>=6&&Math.abs(area(reduced)-area(r))<.03*Math.abs(area(r))?reduced:r
    }))
  }
}
if(!rows.length)throw Error('Missing street footways')
writeFileSync(new URL('../../src/melbourne/footways.json',import.meta.url),
  '[\n'+rows.sort().map(row=>JSON.stringify(row)).join(',\n')+'\n]\n')
console.log(rows.length,'street footways')
