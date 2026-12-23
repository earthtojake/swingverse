// Download the open data Hong Kong is built from, both sides of the
// harbour, into a folder outside the repository. Pages through the query
// API of the Common Spatial Data Infrastructure (portal.csdi.gov.hk),
// which asks for no key, one request at a time with a pause between.
//
//   node tools/hongkong/fetch.mjs <folder outside the repo> [--force]
//
// Writes one GeoJSON file per layer (pages merged) and sources.json, which
// records each address, the date fetched and the row count. Existing files
// are kept unless --force is given.
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'

const to = process.argv.slice(2).find(a => !a.startsWith('--')), force = process.argv.includes('--force')
if (!to) { console.log('Usage: node tools/hongkong/fetch.mjs <folder outside the repo> [--force]'); process.exit(1) }
mkdirSync(to,{recursive:true})
const BASE = 'https://portal.csdi.gov.hk/server/rest/services/common/'
// What is built, and what is seen from it: west, south, east, north.
const NEAR = '114.105,22.258,114.215,22.335', WIDE = '114.095,22.225,114.265,22.345'
const LANDS = 'Lands Department', TRANSPORT = 'Transport Department'
const layers = [
  {name:'buildings',agency:LANDS,service:'landsd_rcd_1637211194312_35158',layer:0,box:NEAR,page:1000},
  {name:'streets',agency:TRANSPORT,service:'td_rcd_1638949160594_2844',layer:10,box:NEAR,page:2000},
  {name:'parks',agency:LANDS,service:'landsd_rcd_1637221775627_85634',layer:3,box:WIDE,page:500},
  {name:'land',agency:LANDS,service:'landsd_rcd_1637221775627_85634',layer:18,box:WIDE,page:50},
  {name:'contours',agency:LANDS,service:'landsd_rcd_1637221267230_27829',layer:12,box:WIDE,page:1000},
  {name:'tramstops',agency:TRANSPORT,service:'td_rcd_1638875413253_59498',layer:0,box:NEAR,page:1000}
]
const wait = ms => new Promise(resolve => setTimeout(resolve,ms))

async function get(url) {
  for (let attempt = 0;; attempt++) {
    const response = await fetch(url,{headers:{'User-Agent':'data-client/1.0',Accept:'application/json'}})
    const body = response.ok ? await response.json() : null
    // The server may refuse a page in the body of a 200.
    if (body && !body.error) return body
    if (attempt < 5) { await wait(1500*2**attempt); continue }
    throw new Error((body?.error?.message ?? response.status)+' '+url)
  }
}

const record = join(to,'sources.json'), log = existsSync(record) ? JSON.parse(readFileSync(record,'utf8')) : {}
for (const {name,agency,service,layer,box,page} of layers) {
  const file = join(to,name+'.geojson')
  if (existsSync(file) && !force) { console.log('kept',name); continue }
  const features = [], base = `${BASE}${service}/FeatureServer/${layer}/query`
  for (;;) {
    const got = await get(base+'?'+new URLSearchParams({where:'1=1',geometry:box,geometryType:'esriGeometryEnvelope',inSR:4326,outSR:4326,
      outFields:'*',orderByFields:'OBJECTID',f:'geojson',returnGeometry:true,resultRecordCount:page,resultOffset:features.length,geometryPrecision:8}))
    features.push(...got.features)
    process.stdout.write(`\r${name}: ${features.length}`)
    if (!got.features.length || got.features.length < page && !(got.exceededTransferLimit || got.properties?.exceededTransferLimit)) break
    await wait(400)
  }
  process.stdout.write('\n')
  writeFileSync(file,JSON.stringify({type:'FeatureCollection',features}))
  log[name] = {agency,query:base,box,fetched:new Date().toISOString(),rows:features.length}
  writeFileSync(record,JSON.stringify(log,null,2)+'\n')
}
