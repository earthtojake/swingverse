import {physics,margin,pace,topSpeed} from '../game/routes/course.js'
export {physics,margin,pace,topSpeed}
export const title='Collins Street'
export const version='melbourne-cbd-1'
export const north=[-.94,-.341]
export const start={x:90.48,y:229.85,z:557.82,r:10}
export const rings=[
  [0,158,492,14,'sphere'], [0,69,370,13,'sphere'], [0,26,234,12,'sphere'],
  [0,50,96,13,'sphere'], [0,23,-56,12,'sphere'], [0,14,-220,13,'sphere'],
  [0,22,-378,12,'sphere'], [0,58,-540,13,'sphere'], [0,33,-707,13,'sphere']
]
export const legs=[['Rialto',0],['Collins Street',4],['Eastern end',8]]
export const windows={novice:[45,75],expert:[26,40]}
export const facing=i=>i===0?[-1,0]:[0,-1]
const points=[[start.x,start.y,start.z,start.r],...rings]
const gaps=rings.map(([x,y,z],i)=>Math.hypot(points[i][0]-x,points[i][2]-z))
export const length=gaps.reduce((a,b)=>a+b,0)
export const fastest=gaps.map((d,i)=>Math.floor(100*Math.max(0,d-rings[i][3]-points[i][3]-2*margin)/topSpeed))
export const fastestRun=Math.floor(fastest.reduce((a,b)=>a+b,0)*topSpeed/pace)
