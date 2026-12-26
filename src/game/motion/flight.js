// src/game/motion/flight.js
import {MathUtils} from 'three'

const {clamp,smoothstep} = MathUtils

// Metres and seconds. A standing launch rises about 70 m under city gravity.
export const LIFT_OFF = 59

// Gravity has already acted. Rotate the velocity in pitch and yaw, then
// spend some of its length on drag. Pulling up trades speed for altitude.
export function sail(v,forward,input,dt) {
  const speed = v.length()
  if (speed < .001) return 0
  const flat = Math.hypot(v.x,v.z)
  const lift = smoothstep(speed,8,25)
  const pitch = Math.atan2(v.y,flat)
  const stick = input.y || 0
  const target = -.07-stick*(stick>0 ? .47 : .62)
  const bank = input.x || 0
  const change = clamp((target-pitch)*4,-2.5,2.15*lift)
  const angle = pitch+dt*change
  const yaw = (flat>.01 ? Math.atan2(v.x,v.z) : Math.atan2(forward.x,forward.z))
    - bank*dt*Math.min(2.1,(input.run ? 74 : 52)/Math.max(14,speed))
  const drag = .023+.000021*speed*speed+.04*Math.abs(bank)
  const next = speed*Math.exp(-drag*dt)
  const across = next*Math.cos(angle)
  v.set(across*Math.sin(yaw),next*Math.sin(angle),across*Math.cos(yaw))
  return bank
}
