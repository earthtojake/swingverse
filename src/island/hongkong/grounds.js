// Hong Kong's grounds, in the registry's form (../ground/index.js): the
// hills, what hangs and runs over the streets, and the harbour. Fetched by
// the page when it opens this city.
import {harbour} from './harbour.js'
import {hills} from './hills.js'
import {lights} from './lights.js'
import {signs} from './signs.js'
import {trams} from './trams.js'

export const grounds = [hills,signs,trams,lights,harbour]
