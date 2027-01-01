// Intersect Vicmap contours with streets and intermediate rows in local metres.
// See README.md for the exact WFS query, vintage and attribution.
import {readFileSync,writeFileSync} from 'node:fs'
const rows=[-745,-696,-636,-580,-520,-464,-408,-350,-296,-232,-174,-116,-58,0,58,115,175,232]
const columns=[-1100,-1000,-955,-900,-830,-793,-760,-735,-690,-620,-570,-559,-520,-483,-461,-431,-405,-396,-368,-350,-296,-274,-253,-240,-211,-197,-182,-180,-150,-145,-120,-114,-64,-47,-12,0,29,84,106,126,149,168,192,230,259,289,300,350,383,400,409,435,460,485,515,570,587,632,674,696,738,760,813,864,985]
const southRows=[500,522,565,610,650,690,735,780,820,860,900,950,1000,1050,1100,1150]
const southColumns=[-900,-830,-760,-700,-650,-600,-550,-500,-450,-405,-360,-330,-314,-298,-282,-265,-250,-230,-185,-145,-110,-70,0,84,168,230,300,400,515,632,760,864,985]
const libraryRows=[-680,-657]
const townRows=[-116,-58,-17,0,15,58]
const centralRows=[-609,-586,-580,-520]
const all=rows.concat(southRows,libraryRows,-17,15,-609,-586)
const cuts=all.map(()=>[])
const transverse=[['Spring',-992],['Exhibition',-760],['Russell',-528],['Swanston',-296],
  ['Elizabeth',-64],['Queen',168],['William',400],['King',632],['Spencer',864]]
const crossCuts=transverse.map(()=>[])
const {features,numberMatched}=JSON.parse(readFileSync(process.argv[2]))
if(numberMatched!==undefined&&numberMatched!==features.length)throw Error('Truncated WFS response')
for(const {geometry:g,properties:{altitude:h}} of features){
  if(g.type!=='LineString'||!Number.isFinite(h))throw Error('Expected Vicmap contour lines')
  let last
  for(const [lon,lat] of g.coordinates){
    const e=(lon-144.957)*88040,n=(lat+37.81835)*111000
    const x=.341*e-.94*n+11,z=600-.94*e-.341*n
    if(last){
      const [a,b]=last
      for(const [i,v] of all.entries())if((a<=v)!==(x<=v))
        cuts[i].push([b+(z-b)*(v-a)/(x-a),h])
      for(const [i,[,v]] of transverse.entries())if((b<=v)!==(z<=v)){
        const u=a+(x-a)*(v-b)/(z-b)
        if(u>=-730&&u<=225)crossCuts[i].push([u,h])
      }
    }
    last=[x,z]
  }
}
// Compare the checked-in playable surface (including landings and slope
// limits) with the original crossings, without rewriting the survey.
if(process.argv.includes('--audit')){
  const {elevation}=await import('../../src/melbourne/grade.js')
  for(const [name,x] of [['La Trobe',-696],['Little Lonsdale',-580],['Lonsdale',-464],['Bourke',-232],['Little Collins',-116],['Collins',0],['Flinders',232]]){
    const crossings=cuts[rows.indexOf(x)].filter(([z])=>z>=-955&&z<=858)
    if(!crossings.length)throw Error('Missing street contours at '+x)
    const errors=crossings.map(([z,h])=>Math.abs(elevation(x,z)+10-h))
    const mean=errors.reduce((a,b)=>a+b)/errors.length
    console.log(name,errors.length,'crossings, mean absolute error',mean.toFixed(3),'m, max',Math.max(...errors).toFixed(3),'m')
  }
  for(const [i,[name,z]] of transverse.entries()){
    const errors=crossCuts[i].map(([x,h])=>Math.abs(elevation(x,z)+10-h))
    if(!errors.length)throw Error('Missing street contours at '+z)
    const mean=errors.reduce((a,b)=>a+b)/errors.length
    console.log(name,errors.length,'crossings, mean absolute error',mean.toFixed(3),'m, max',Math.max(...errors).toFixed(3),'m')
  }
  process.exit(0)
}
function sample(x,axis){
  const i=all.indexOf(x)
  const line=cuts[i].sort(([a],[b])=>a-b)
  if(line.length<(i<rows.length?30:20))throw Error('Insufficient contour coverage at '+x)
  return axis.map(z=>{
    const k=line.findIndex(([v])=>v>=z)
    if(k<=0)throw Error('Missing contour bracket at '+[x,z])
    const [a,h]=line[k-1],[b,t]=line[k]
    return Math.round(10*(h+(t-h)*(z-a)/(b-a)))/10
  })
}
const levels=rows.map(x=>[x,sample(x,columns)])
// Reconcile longitudinal and transverse contours on the western descent.
// Leave major intersections on the east-west profile and fade corrections
// across the kerbs so neighbouring blocks keep their original elevations.
for(const [name,centre,east,west] of [['Queen',168,126,230],['William',400,350,435]]){
  const line=crossCuts[transverse.findIndex(([street])=>street===name)].sort(([a],[b])=>a-b)
  for(const [x,row] of levels){
    if(x<line[0][0]||x>58||x%232===0)continue
    const k=line.findIndex(([v])=>v>=x)
    if(k<=0)throw Error('Missing '+name+' contours at '+x)
    const [a,h]=line[k-1],[b,t]=line[k]
    const delta=h+(t-h)*(x-a)/(b-a)-row[columns.indexOf(centre)]
    for(const [j,z] of columns.entries()){
      const weight=Math.max(0,Math.min(1,(z-east)/(centre-15-east),(west-z)/(west-centre-15)))
      if(weight)row[j]=Math.round(10*(row[j]+weight*delta))/10
    }
  }
}
const south={columns:southColumns,levels:southRows.map(x=>[x,sample(x,southColumns)])}
// Cross the 24 m and 23 m contours on La Trobe Street. Also sample the
// footway and the north lawn separately from the library's level entrance.
const axis=[-368,-350,-338.1,-314.9,-296,-274]
const lines=[-696,...libraryRows].map(x=>sample(x,axis))
const library=axis.map((z,j)=>[z,...lines.map(line=>line[j])])
// Between Russell and Swanston sample both streets and the two theatre
// doorways. Keep the flanks of the hill separate from the station floor.
const townColumns=[-520,-483,-461,-431,-405,-396,-380,-368,-350,-344,-338.1,-328,-317,-309]
const town={columns:townColumns,levels:townRows.map(x=>[x,sample(x,townColumns)])}
// Follow the south wall of Melbourne Central down Little Lonsdale.
// Keep the adjacent street and the western drop off the concourse separate.
const centralColumns=[-350,-343,-326,-317,-299,-296,-293,-281,-274,-262,-253,-240,-226,-211,-197,-184,-182,
  -180,-165,-153,-150,-145,-135,-120,-114,-98,-77]
const central={columns:centralColumns,levels:centralRows.map(x=>[x,sample(x,centralColumns)])}
const count=levels.length*columns.length+southRows.length*southColumns.length+library.length*3+
  townRows.length*townColumns.length+centralRows.length*centralColumns.length
console.log(count,'samples from',cuts.flat().length,'crossings')
writeFileSync(new URL('../../src/melbourne/levels.json',import.meta.url),
  JSON.stringify({columns,levels,south,library,town,central})+'\n')
