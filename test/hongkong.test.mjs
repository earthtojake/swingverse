// Hong Kong: its data, its race and what is laid over its streets agree.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'

globalThis.name='hongkong'
const data=new URL('../data/hongkong/',import.meta.url)
const index=JSON.parse(readFileSync(new URL('index.json',data),'utf8'))
const race=await import('../src/game/routes/hongkong.js')
const {LINE}=await import('../src/island/hongkong/trams-data.js')
const {SIGNS}=await import('../src/island/hongkong/signs-data.js')
const {tram,COUNT,LENGTH}=await import('../src/island/hongkong/trams.js')
// The list first: its modules load each other.
await import('../src/island/landmarks/index.js')
const {LANES,FERRIES}=await import('../src/island/hongkong/harbour.js')
const {ifc}=await import('../src/island/hongkong/ifc.js')
const {decodeBase,decodeTile}=await import('../src/island/format.js')
const STREET=-19.2,LIFT=1.35

// Every wall in a box: x, z, x, z and the height of its head.
function walls(x0,z0,x1,z1){
  const list=[]
  for(const [,,file] of index.tiles){
    const t=decodeTile(Uint8Array.from(gunzipSync(readFileSync(new URL(file,data)))).buffer)
    for(let b=0;b<t.count;b++)for(const r of t.rings[b])for(let k=0;k<r.length;k+=2){
      const m=(k+2)%r.length
      if(Math.max(r[k],r[m])>x0&&Math.min(r[k],r[m])<x1&&Math.max(r[k+1],r[m+1])>z0&&Math.min(r[k+1],r[m+1])<z1)
        list.push([r[k],r[k+1],r[m],r[m+1],STREET+t.height[b]/10*LIFT])
    }
  }
  return list
}
const off=(x,z,[a,b,c,d])=>{
  const dx=c-a,dz=d-b,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/l)):0
  return Math.hypot(x-a-t*dx,z-b-t*dz)
}
const central=walls(-1300,-1000,450,2650)

test('hong kong: the race starts on the plate at the head of the tower, facing its first sphere',()=>{
  const [x,y,z]=ifc.start.position,{start,rings}=race
  assert.ok(Math.hypot(x-start.x,z-start.z)<1&&Math.abs(y-start.y)<.5,'start '+[x,y,z])
  const yaw=ifc.start.yaw,to=[rings[0][0]-x,rings[0][2]-z]
  assert.ok((-Math.sin(yaw)*to[0]-Math.cos(yaw)*to[1])/Math.hypot(...to)>Math.cos(Math.PI/90))
})

test('hong kong: every sphere hangs clear of the walls, a flight from the last',()=>{
  race.rings.forEach(([x,y,z,r],i)=>{
    const room=Math.min(...central.filter(w=>w[4]>y).map(w=>off(x,z,w)))
    assert.ok(room>7,'sphere '+i+' '+room.toFixed(1)+' m from a wall')
    assert.ok(y-r>STREET+10,'sphere '+i+' over the traffic')
    if(i){const a=race.rings[i-1];assert.ok(Math.hypot(x-a[0],z-a[2])<330,'leg '+i)}
  })
  assert.equal(race.legs.at(-1).end,race.rings.length-1)
  assert.equal(race.fastest.length,race.rings.length)
})

test('hong kong: the trams keep their track, clear of the walls and of each other',()=>{
  assert.ok(LENGTH>3000)
  for(let k=0;k+1<LINE.length;k+=2){
    const x=LINE[k]/10,z=LINE[k+1]/10,room=Math.min(...central.filter(w=>w[4]>STREET+4).map(w=>off(x,z,w)))
    assert.ok(room>2.8,'track '+[x,z]+' '+room.toFixed(1)+' m from a wall')
  }
  // Those on one way never meet; the ones passing are a track apart.
  for(const t of [0,97,1234]){
    const all=Array.from({length:COUNT},(_,k)=>tram(k,t,{}))
    for(let i=0;i<COUNT;i++)for(let j=i+1;j<COUNT;j++)
      if(all[i].dx*all[j].dx+all[i].dz*all[j].dz>.5)assert.ok(Math.hypot(all[i].x-all[j].x,all[i].z-all[j].z)>10.4,t+' '+i+' '+j)
  }
})

test('hong kong: the signs hang over the traffic and off the rails\' wire',()=>{
  assert.equal(SIGNS.length%7,0)
  for(let i=0;i<SIGNS.length;i+=7){
    assert.ok((SIGNS[i+2]-SIGNS[i+5]/2)/10>5.9,'sign '+i/7)
    assert.ok(SIGNS[i+6]>=0&&SIGNS[i+6]<40)
  }
})

test('hong kong: the ferries and junks keep to open water',()=>{
  const inside=(x,z,r)=>{
    let odd=false
    for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)
      if((r[i+1]>z)!==(r[j+1]>z)&&x<(r[j]-r[i])*(z-r[i+1])/(r[j+1]-r[i+1])+r[i])odd=!odd
    return odd
  }
  const land=decodeBase(Uint8Array.from(gunzipSync(readFileSync(new URL(index.files.base,data)))).buffer)
    .filter(s=>s.kind===0).flatMap(s=>s.rings)
  // Ashore: inside an odd number of the land's rings.
  const ashore=(x,z)=>land.reduce((odd,r)=>odd!==inside(x,z,r),false)
  for(const [name,lane] of [...Object.entries(LANES),...FERRIES.map(f=>[f.name,f.lane])])for(let i=1;i<lane.length;i++)
    for(let k=0;k<=20;k++){
      const x=lane[i-1][0]+(lane[i][0]-lane[i-1][0])*k/20,z=lane[i-1][1]+(lane[i][1]-lane[i-1][1])*k/20
      assert.ok(!ashore(x,z),name+' ashore at '+[x,z].map(Math.round))
    }
})
