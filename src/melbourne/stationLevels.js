// Keep walkers on the Bourke Street Bridge and its twin Spencer inclines.
export const bridgeStart=878.25,bridgeLanding=897.25,publicLevel=5.05
export const northLevel=6.25,upperLevel=8.28
export const bourkeLevel=z=>publicLevel*Math.max(0,Math.min(1,(z-bridgeStart)/(bridgeLanding-bridgeStart)))
