import {inset,lettering} from '../world/bridge/landing/relief.js'

export function number(b,n,u,v,z,scale,color){
  const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
  const segments=[[0,.4,.44,.07],[.2,.2,.07,.37],[.2,-.2,.07,.37],
    [0,-.4,.44,.07],[-.2,-.2,.07,.37],[-.2,.2,.07,.37],[0,0,.44,.07]]
  const label=String(n)
  for(let i=0;i<label.length;i++)for(const key of digits[label[i]]){
    const [x,y,w,h]=segments[key.charCodeAt(0)-97]
    inset(b,u+scale*(x+(i-(label.length-1)/2)*.65),v+scale*y,z,w*scale,h*scale,color)
  }
}

// Overlay numbers wherever they occur, including "7A" and "101 COLLINS".
export function stopLabel(b,name,z,height,color){
  lettering(b,name,0,0,z,height,color)
  for(const {index,0:digits} of name.matchAll(/[0-9]+/g)){
    const middle=index+(digits.length-name.length)/2
    number(b,digits,middle*height*.84,0,z,height/.8,color)
  }
}
