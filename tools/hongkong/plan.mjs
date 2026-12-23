#!/usr/bin/env node
// Hong Kong's street and block plan, made as Manhattan's is
// (tools/island/plan.mjs) from data/hongkong. Run it again whenever the
// tiles or the centreline change. Streets the tramway fills (streetlife.mjs)
// carry no other traffic: run that first where the line has moved.
//
//   node tools/hongkong/plan.mjs
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

globalThis.name = 'hongkong'
const {plan} = await import('../island/plan.mjs')
const {LINE} = await import('../../src/island/hongkong/trams-data.js').catch(() => ({LINE:[]}))
const root = fileURLToPath(new URL('../../data/hongkong/',import.meta.url))
const made = plan(root), f = Object.fromEntries(made.streets.fields.map((n,i) => [n,i]))
// How far a point is from the tramway's middle.
const off = (x,z) => {
  let best = Infinity
  for (let k = 0; k+3 < LINE.length; k += 2) {
    const ax = LINE[k]/10, az = LINE[k+1]/10, dx = LINE[k+2]/10-ax, dz = LINE[k+3]/10-az, l = dx*dx+dz*dz
    const t = l ? Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l)) : 0
    best = Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz))
  }
  return best
}
let trams = 0
for (const s of made.streets.rows) {
  const p = s[f.points], n = p.length
  if (![[0,1],[n-2,n-1],[(n>>2)<<1,((n>>2)<<1)+1]].every(([i,j]) => off(p[i],p[j]) < 7)) continue
  s[f.lanesAB] = s[f.lanesBA] = 0
  s[f.oneway] = 2
  trams++
}
const text = JSON.stringify(made)
writeFileSync(root+'plan.json',text)
console.log('wrote',root+'plan.json',text.length,'bytes,',trams,'tram streets')
