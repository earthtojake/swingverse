// Which of the streamed cities is built: Manhattan, or Hong Kong, whose
// tiles (data/hongkong) the same modules draw. On the page the map chosen
// (map.js) says; a worker, which cannot see it, is told by its own entry
// (hongkong/worker.js) before anything else runs, as the tools are.
import {mapName} from '../map.js'

const page = typeof document !== 'undefined'
export const city = !page && globalThis.name === 'hongkong' ? 'hongkong' : mapName
export const hongkong = city === 'hongkong'
