// City of Melbourne 2023 Building Footprints. See README.md for attribution.
import {detailed} from './bounds.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {area,clean,grain,rectangles,simplify} from '../../src/island/polygon.js'

const {features}=JSON.parse(readFileSync(process.argv[2]))
// Local metres. Collins Street runs toward -z, with the origin near Queen St.
function local([lon,lat]){
  const e=(lon-144.957)*88040, n=(lat+37.81835)*111000
  return [.341*e-.94*n+11,600-.94*e-.341*n]
}
const fedWest={},fedEast={},aspire={},bourkePlace={},aurora={},grand={},prima={},freshwater={},arch=[],library=[],centralTower=[]
const upperWest={'818417':{},'809143':{},'813286':{},'810128':{}}
const sapphire={},abode={},square=[],railHotel=[],metropol=[],collins333=[],queenCollins=[],collins530=[],collins555=[],olderfleet=[],collins80=[],collinsPlace=[],collins120=[],collins101=[]
const outlines={...upperWest,'805891':abode,'900672':sapphire,'816815':fedWest,'812338':fedEast,'900668':aspire,'810264':freshwater,'815445':prima,'819274':aurora,'900669':grand}
const collins568=[],westSide=[],premier=[],rialtoPodium=[],rialto=[],boxes=[],decks=[],southgate=[],aquarium=[],exhibition=[]
// Keep the actual office outlines for the landmark kit, including roof plant.
// Retain the hotel setbacks above the retail podium and its service lane.
// Crowne Plaza has a recessed lobby and overhanging rooms. See crowne.mjs.
// Crown spans both Kings Way decks. See crown.mjs for the passage cut.
const custom=new Set(['816936','800304','802351','804083','816305','816896','816897','811161'])
for(const {geometry:g,properties:p} of features){
  const height=p.footprint_max_elevation-p.structure_min_elevation
  if(custom.has(p.structure_id)||p.structure_id==='809212'&&height<=14.51)continue
  if(!g||!Number.isFinite(height)||height<3)continue
  for(const polygon of g.type==='Polygon'?[g.coordinates]:g.coordinates){
    if(!detailed(polygon[0].map(local),p))continue
    // Melbourne Central Tower has a sloping cap. A full-height
    // collision box would give flat landings above the glass.
    if(p.structure_id==='807044'){
      const ring=simplify(polygon[0].slice(0,-1).flatMap(local),.095)
      centralTower.push([+p.objectid,+height.toFixed(1),ring.map(n=>+n.toFixed(2))])
      continue
    }
    // State Library Victoria. The four low courts beside the dome and
    // the Russell Street pavilions are separate roofs in this survey.
    if(p.structure_id==='805833'){
      const ring=simplify(polygon[0].slice(0,-1).flatMap(local),.05)
      library.push([+p.objectid,p.roof_type,+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),
        +height.toFixed(1),ring.map(n=>+n.toFixed(2))])
      continue
    }
    // Collins Arch spans a public lane. Its narrow terrace lips and
    // soffits need both elevations, including the 0.3 m roof upstand.
    if(p.structure_id==='900617'){
      const ring=simplify(polygon[0].slice(0,-1).flatMap(local),.085)
      arch.push([+p.objectid,+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),
        +height.toFixed(1),ring.map(n=>+n.toFixed(2))])
      continue
    }
    const rings=polygon.map(r=>clean(r.slice(0,-1).flatMap(local)))
    if(['804609','812639','809212'].includes(p.structure_id)){
      southgate.push([p.structure_id,+height.toFixed(1),rings[0].map(x=>+x.toFixed(1))])
      continue
    }
    if(rings[0].length<6||Math.abs(area(rings[0]))<16)continue
    // Some tower tiers appear twice with centimetre-level differences.
    // Retain the different corner profiles, once per elevation.
    if((p.structure_id==='807222'&&height>50)||outlines[p.structure_id]){
      const tiers=outlines[p.structure_id]??bourkePlace
      const key=height.toFixed(1),rim=rings[0].map(n=>+n.toFixed(2)),prev=tiers[key]
      if(prev){
        if(prev.length!==rim.length||rim.some((v,i)=>Math.abs(v-prev[i])>.02))
          throw Error('Review tower outlines for '+p.structure_id)
        continue
      }
      tiers[key]=rim
    }
    if(p.structure_id==="818123")collins101.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==='805197'||p.structure_id==='815363'){
      exhibition.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
      continue
    }
    if(p.structure_id==="807033")olderfleet.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==="900142")collins555.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==="818705")collins530.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==="807865")queenCollins.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==="808454")collins333.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==="813488")metropol.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),...rings.map(r=>r.map(n=>+n.toFixed(2)))])
    if(p.structure_id==="818441")railHotel.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),...rings.map(r=>r.map(n=>+n.toFixed(2)))])
    if(p.structure_id==="819279"||p.structure_id==="816474")collins80.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==="813793"||p.structure_id==="815978")collinsPlace.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==="814763")collins120.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==='900623')square.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==='806158')collins568.push([+height.toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==='900438'||p.structure_id==='900368')
      westSide.push([+height.toFixed(1),+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==="900117")premier.push([+height.toFixed(1),rings[0].map(n=>+n.toFixed(2))])
    if(p.structure_id==="803943"&&height<=150)rialtoPodium.push([height,+(p.footprint_min_elevation-p.structure_min_elevation).toFixed(1),...rings.map(r=>r.map(n=>+n.toFixed(2)))])
    if(p.structure_id==="803943"&&height>150)
      rialto.push([height,rings[0].map(n=>+n.toFixed(2))])
    // Resolve the two separate deck centrelines before converting the
    // other components to rectangular building strips.
    if(p.structure_id==='812243'&&Math.abs(height-10)<.05){
      const line=polygon[0].map(local)
      for(let z=270;z<=940;z+=10){
        const hits=[]
        for(let i=1;i<line.length;i++){
          const [a,b]=line[i-1],[c,d]=line[i]
          if((b>z)!==(d>z))hits.push(a+(c-a)*(z-b)/(d-b))
        }
        hits.sort((a,b)=>a-b)
        if(hits.length<2)throw Error('Missing rail deck at '+z)
        const l=hits[0],r=hits.at(-1)
        const mid=hits.length===2?l+(r-l)*.61:hits[1]
        const other=hits.length===2?mid:hits.at(-2)
        decks.push([z,+((l+mid)/2).toFixed(2),+((r+other)/2).toFixed(2)])
      }
      continue
    }
    // Aquarium roofs share the viaduct ID. The rail deck was extracted
    // above. Retain these individual curved outlines for the landmark.
    if((p.structure_id==='812243'&&p.footprint_type==='Structure')||p.structure_id==='812244'){
      aquarium.push([height,rings[0].map(n=>+n.toFixed(2))])
      continue
    }
    const yaw=-grain(rings[0]),c=Math.cos(yaw),s=Math.sin(yaw)
    const rects=rectangles(rings.filter(r=>r.length>=6),yaw,3,14)
    for(let k=0;k<rects.length;k+=4){
      const [l,b,r,t]=rects.slice(k,k+4),u=(l+r)/2,v=(b+t)/2
      if((r-l)*(t-b)<3)continue
      boxes.push([c*u+s*v,c*v-s*u,r-l,t-b,height,yaw].map((v,i)=>+v.toFixed(i===5?4:2)))
    }
  }
}
if(!boxes.length)throw Error('No CBD footprints found')
centralTower.sort((a,b)=>a[0]-b[0])
if(centralTower.length!==3||centralTower.some(([id,h],i)=>id!==20135+i||h!==[15,151.5,211][i]))
  throw Error('Review Melbourne Central Tower profiles')
writeFileSync(new URL('../../src/melbourne/centralTower.json',import.meta.url),
  '[\n'+centralTower.map(row=>JSON.stringify(row)).join(',\n')+'\n]\n')
library.sort((a,b)=>a[0]-b[0])
if(library.length!==17||library.some(([id],i)=>id!==12837+i)||library[15][3]!==43.5)
  throw Error('Review State Library roof survey')
writeFileSync(new URL('../../src/melbourne/library.json',import.meta.url),
  '[\n'+library.map(row=>JSON.stringify(row)).join(',\n')+'\n]\n')
if(decks.length!==68)throw Error('Expected both Flinders Street viaducts')
arch.sort((a,b)=>a[2]-b[2]||a[0]-b[0])
if(arch.length!==39||arch[0][0]!==41701||arch.at(-1)[2]!==148.3)throw Error('Review Collins Arch survey')
writeFileSync(new URL('../../src/melbourne/arch.json',import.meta.url),
  '[\n'+arch.map(row=>JSON.stringify(row)).join(',\n')+'\n]\n')
if(southgate.length!==19)throw Error('Missing Southgate tower outlines')
if(Object.keys(grand).sort().join()!=='186.8,196.3,33.8,36.3,9.1')throw Error('Missing Melbourne Grand tower')
writeFileSync(new URL('../../src/melbourne/grand.json',import.meta.url),JSON.stringify(grand)+'\n')
if(Object.keys(fedWest).length!==5||Object.keys(fedEast).length!==3)throw Error('Review Federation Square roofs')
writeFileSync(new URL('../../src/melbourne/fedRoofs.json',import.meta.url),JSON.stringify([fedWest,fedEast])+'\n')
for(const [id,count] of [['818417',7],['809143',4],['813286',3],['810128',3]])
  if(Object.keys(upperWest[id]).length!==count)throw Error('Missing Upper West Side tier '+id)
writeFileSync(new URL('../../src/melbourne/upperWest.json',import.meta.url),JSON.stringify(upperWest)+'\n')
if(collins101.length!==10)throw Error("Missing 101 Collins tiers")
if(collins120.length!==14)throw Error("Missing 120 Collins tiers")
writeFileSync(new URL("../../src/melbourne/collins101.json",import.meta.url),JSON.stringify(collins101.sort((a,b)=>a[0]-b[0]))+"\n")
writeFileSync(new URL("../../src/melbourne/collins120.json",import.meta.url),JSON.stringify(collins120.sort((a,b)=>a[0]-b[0]))+"\n")
if(collinsPlace.length!==6)throw Error("Missing Collins Place tiers")
writeFileSync(new URL("../../src/melbourne/collinsPlace.json",import.meta.url),JSON.stringify(collinsPlace.sort((a,b)=>a[0]-b[0]))+"\n")
if(collins80.length!==10)throw Error("Missing 80 Collins tiers")
writeFileSync(new URL("../../src/melbourne/collins80.json",import.meta.url),JSON.stringify(collins80.sort((a,b)=>a[0]-b[0]))+"\n")
if(railHotel.length!==9)throw Error("Missing Grand Hotel tiers")
writeFileSync(new URL("../../src/melbourne/railHotel.json",import.meta.url),JSON.stringify(railHotel.sort((a,b)=>a[0]-b[0]))+"\n")
if(metropol.length!==14)throw Error("Missing Crown Metropol tiers")
writeFileSync(new URL("../../src/melbourne/metropol.json",import.meta.url),JSON.stringify(metropol.sort((a,b)=>a[0]-b[0]))+"\n")
if(collins333.length!==10)throw Error("Missing 333 Collins tiers")
writeFileSync(new URL("../../src/melbourne/collins333.json",import.meta.url),JSON.stringify(collins333.sort((a,b)=>a[0]-b[0]))+"\n")
if(queenCollins.length!==9)throw Error("Missing Queen and Collins tiers")
writeFileSync(new URL("../../src/melbourne/queenCollins.json",import.meta.url),JSON.stringify(queenCollins.sort((a,b)=>a[0]-b[0]))+"\n")
if(collins530.length!==7)throw Error("Missing 530 Collins tiers")
writeFileSync(new URL("../../src/melbourne/collins530.json",import.meta.url),JSON.stringify(collins530.sort((a,b)=>a[0]-b[0]))+"\n")
if(collins555.length!==6)throw Error("Missing 555 Collins tiers")
writeFileSync(new URL("../../src/melbourne/collins555.json",import.meta.url),JSON.stringify(collins555.sort((a,b)=>a[0]-b[0]))+"\n")
if(olderfleet.length!==13)throw Error("Missing Olderfleet tiers")
writeFileSync(new URL("../../src/melbourne/olderfleet.json",import.meta.url),JSON.stringify(olderfleet.sort((a,b)=>a[0]-b[0]))+"\n")
if(exhibition.length!==10)throw Error("Missing exhibition centre tiers")
writeFileSync(new URL("../../src/melbourne/exhibition.json",import.meta.url),JSON.stringify(exhibition.sort((a,b)=>a[0]-b[0]))+"\n")
if(square.length!==13)throw Error('Missing Melbourne Square outlines')
writeFileSync(new URL('../../src/melbourne/bale.json',import.meta.url),JSON.stringify(square.sort((a,b)=>a[0]-b[0]))+'\n')
if(Object.keys(abode).sort().join()!=='179.5,185.5,188.5,36.5')throw Error('Missing Abode318 tiers')
writeFileSync(new URL('../../src/melbourne/abode.json',import.meta.url),JSON.stringify(abode)+'\n')
if(Object.keys(sapphire).length!==9)throw Error('Missing Sapphire tiers')
writeFileSync(new URL('../../src/melbourne/sapphire.json',import.meta.url),JSON.stringify(sapphire)+'\n')
if(Object.keys(aspire).sort().join()!=='206.9,210.2,213.7,30.1,34.2,41.2')throw Error('Missing Aspire tier')
writeFileSync(new URL('../../src/melbourne/aspire.json',import.meta.url),JSON.stringify(aspire)+'\n')
if(Object.keys(freshwater).sort().join()!=='154.5,16.5,197.0,204.5,36.0,39.5')throw Error('Missing Freshwater tier')
writeFileSync(new URL('../../src/melbourne/freshwater.json',import.meta.url),JSON.stringify(freshwater)+'\n')
if(Object.keys(prima).sort().join()!=='244.5,253.5,36.5,43.0')throw Error('Missing Prima Pearl tier')
writeFileSync(new URL('../../src/melbourne/prima.json',import.meta.url),JSON.stringify(prima)+'\n')
if(Object.keys(aurora).sort().join()!=='25.1,270.2,29.7')throw Error('Missing Aurora tower')
writeFileSync(new URL('../../src/melbourne/aurora.json',import.meta.url),JSON.stringify(aurora)+'\n')
if(Object.keys(bourkePlace).sort().join()!=='202.6,54.1')throw Error('Missing Bourke Place tower')
writeFileSync(new URL('../../src/melbourne/bourkePlace.json',import.meta.url),JSON.stringify(bourkePlace)+'\n')
collins568.sort((a,b)=>a[0]-b[0])
if(collins568.map(row=>row[0]).join()!=='40.5,217.5,222.5')throw Error('Unexpected 568 Collins sections')
writeFileSync(new URL('../../src/melbourne/collins568.json',import.meta.url),JSON.stringify(collins568)+'\n')
westSide.sort((a,b)=>a[0]-b[0])
if(westSide.length!==22||westSide.at(-1)[0]!==266.5)throw Error("Unexpected West Side Place sections")
writeFileSync(new URL('../../src/melbourne/westSide.json',import.meta.url),'[\n'+westSide.map(row=>JSON.stringify(row)).join(',\n')+']\n')
premier.sort((a,b)=>a[0]-b[0])
if(premier.map(row=>row[0]).join()!=="30.6,243.1,246.2")throw Error("Unexpected Premier Tower sections")
writeFileSync(new URL("../../src/melbourne/premier.json",import.meta.url),JSON.stringify(premier)+"\n")
if(rialtoPodium.length!==13)throw Error("Unexpected Rialto podium profiles")
writeFileSync(new URL("../../src/melbourne/rialtoPodium.json",import.meta.url),JSON.stringify(rialtoPodium.sort((a,b)=>a[0]-b[0]))+"\n")
rialto.sort((a,b)=>a[0]-b[0])
if(rialto.length!==9||rialto.at(-1)[0]!==249)throw Error("Unexpected Rialto roof levels")
writeFileSync(new URL("../../src/melbourne/rialto.json",import.meta.url),JSON.stringify(rialto)+"\n")
aquarium.sort((a,b)=>a[0]-b[0])
if(aquarium.map(r=>r[0]).join()!=='4.5,6,7.5,9.5,11,15')throw Error('Unexpected Aquarium outlines')
writeFileSync(new URL('../../src/melbourne/aquarium.json',import.meta.url),
  '[\n'+aquarium.map(row=>JSON.stringify(row)).join(',\n')+'\n]\n')
southgate.sort((a,b)=>a[1]-b[1])
writeFileSync(new URL('../../src/melbourne/southgate.json',import.meta.url),
  '[\n'+southgate.map(row=>JSON.stringify(row)).join(',\n')+'\n]\n')
boxes.sort((a,b)=>b[4]-a[4]||a[0]-b[0]||a[1]-b[1])
// The survey repeats some features. Remove only identical rounded
// footprints, heights and rotations, preserving first-occurrence order.
const unique=new Set(boxes.map(b=>JSON.stringify(b)))
writeFileSync(new URL('../../src/melbourne/blocks.json',import.meta.url),'[\n'+[...unique].join(',\n')+'\n]\n')
console.log(unique.size,'building solids,',boxes.length-unique.size,'duplicate strips omitted')
writeFileSync(new URL('../../src/melbourne/decks.json',import.meta.url),JSON.stringify(decks)+'\n')
