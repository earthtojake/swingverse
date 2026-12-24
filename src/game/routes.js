import {valiasr} from '../world/layout.js'
import { MathUtils, Vector3 } from 'three'
import { wings } from './routes/wings.js'
import { clock } from './routes/clock.js'

const legs = ['Valiasr','Tajrish','Tabiat','Azadi']
const course = [
  [0,6,-21,12],[0,28,-156,24],[0,47,-355,28],[0,75,-572,32],
  [0,89,-800,38],[160,85,-720,33],[240,60,-480,33],[320,45,-320,32],
  [320,16,-160,30],[320,46,80,30],[320,43,320,34],[320,12,480,34],
  [160,65,400,34],[-80,55,160,34],[-400,30,160,40],[0,22,10,22]
]

const key = 'tehran-loop-v1'
const length = course.length
const perLeg = length / legs.length
const start = new Vector3(...valiasr)

function saved() {
  try {
    const records = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(records) && records.length === legs.length &&
        records.every((n,i)=>Number.isSafeInteger(n) && n > (records[i-1] || 0)))
      return records
  } catch { /* Private browsing can disable storage. */ }
}

export function createRoutes(ctx) {
  const path = course.map(([x,y,z,r])=>({point:new Vector3(x,y,z),y,r,low:Math.min(12,y)}))
  const run = {course:path,legs,perLeg}
  let active = false, trail, hud, best

  function hide() {
    trail?.hide()
    hud?.hide()
  }

  function reset() {
    hide()
    for (const stop of path) stop.point.y=stop.y
    Object.assign(run,{mark:0,t:0,elapsed:0,passed:-Infinity,splits:[],best,motor:null})
  }

  function toggle() {
    active = !active
    if (active) best ??= saved()
    reset()
    return active
  }

  function step(t,dt,motor,input={}) {
    if (!active || dt<=0) return
    run.t = t
    run.motor = motor
    if (run.mark === length) return
    // Look around as long as you like. Start on the first actual move.
    const p = motor.position
    if (!run.elapsed && !input.grip && !input.jump && p.distanceToSquared(start)<1e-10) return
    run.elapsed += dt
    // A clean turn can carry you hundreds of metres above the avenue.
    // The paint rides the updraft with you until you fly through it.
    const height = p.y+1, ease = 1-Math.exp(-7*dt)
    for (let i=run.mark;i<length;i++) {
      const {point,y,low} = path[i]
      const aim = height + MathUtils.clamp((y-height)*.29,-14,14)
      point.y += (Math.max(low,aim)-point.y)*ease
    }
    // The actual passage stays fixed, open above and round underneath.
    const {point,r,low} = path[run.mark]
    const dx = p.x-point.x, dz = p.z-point.z, dy = Math.max(0,low-height)
    if (dx*dx+dz*dz+dy*dy>r*r) return
    run.passed = t
    run.mark++
    if (run.mark%perLeg) return
    // Keep the splits of a single best run for honest pace comparisons.
    const time = Math.round(run.elapsed*100)
    run.splits.push(time)
    if (run.mark === length && (!best || time<best.at(-1))) {
      best = run.splits
      try { localStorage.setItem(key,JSON.stringify(best)) } catch { /* Session only. */ }
    }
  }

  function draw(camera,{paused,hide:hidden}={}) {
    if (!active) return
    if (paused || hidden) return hide()
    trail ??= wings(ctx)
    hud ??= clock()
    trail.draw(camera,run)
    hud.draw(camera,run)
  }

  reset()
  return {toggle,reset,step,draw,get active(){return active},get mark(){return run.mark},
    get finished(){return active&&run.mark===length}}
}
