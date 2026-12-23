// Hong Kong's landmarks, in the registry's form (../landmarks/index.js).
import {entry} from '../landmarks/mid.js'
import {ifc} from './ifc.js'
import {towers} from './towers.js'

export const entries = [entry(ifc),...towers.map(entry)]
