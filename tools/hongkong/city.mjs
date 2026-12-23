// What tools/island/build.mjs needs to know of Hong Kong to cut its tiles.
const page = id => 'https://portal.csdi.gov.hk/geoportal/?datasetId='+id
export const originBin = '1103122766'
// The grid is measured along Nathan Road: Hong Kong has many.
export const square = [114.166,22.3,114.175,22.322]
export const note = 'x north up Nathan Road, z east down the harbour, metres; the origin is the centre of Two International Finance Centre'
export const terms = 'https://portal.csdi.gov.hk/csdi-webpage/doc/TNC'
export const sources = [
  {name:'buildings',title:'Building Footprint',agency:'Lands Department, HKSAR',page:page('landsd_rcd_1637211194312_35158')},
  {name:'streets',title:'Road Network (2nd Generation)',agency:'Transport Department, HKSAR',page:page('td_rcd_1638949160594_2844')},
  {name:'land',title:'iB1000 Topographic Map',agency:'Lands Department, HKSAR',page:page('landsd_rcd_1637221775627_85634')},
  {name:'contours',title:'Contours',agency:'Lands Department, HKSAR',page:page('landsd_rcd_1637221267230_27829')}
]
// Every district keeps its fronts across the street (dress/streets.js, the
// bands from the third on), so all of them start past the first two.
const ALL = -1e6
export const bands = [['Harbour',ALL],['Outlying',ALL],['Mid-Levels',ALL],['Sheung Wan',ALL],['Central to Causeway Bay',ALL],
  ['Tsim Sha Tsui',1500],['Mong Kok',3000],['Sham Shui Po',4600]].map(([name,from]) => ({name,from}))
