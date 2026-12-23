// The island's worker, for Hong Kong: here.js runs first.
import './here.js'
import '../worker.js'
import {slopes} from './slopes.js'
import {shoreBlocks} from './uphill.js'

slopes.blocks = shoreBlocks
