// The names on Hong Kong's big map, in its frame (metres; x north up Nathan
// Road, z east down the harbour, Two International Finance Centre at the
// origin). Each row is [name, x, z, kind, rank], as places/manhattan.js: a
// landmark at its building's middle in the data, a district, a park or the
// water at its published longitude and latitude, taken into the frame by
// tools/island/project.mjs.
export const places = [
  ['Central',-339,-231,'area',1],
  ['Sheung Wan',337,-877,'area',1],
  ['Sai Ying Pun',433,-1730,'area',2],
  ['Admiralty',-774,452,'area',2],
  ['Wan Chai',-1124,1277,'area',1],
  ['Causeway Bay',-1110,2381,'area',1],
  ['Mid-Levels',-489,-857,'area',2],
  ['Happy Valley',-2116,2042,'area',2],
  ['North Point',-224,4230,'area',1],
  ['Tsim Sha Tsui',1131,1573,'area',1],
  ['Jordan',1904,1658,'area',2],
  ['Yau Ma Tei',2750,1652,'area',1],
  ['Mong Kok',3502,1733,'area',1],
  ['Prince Edward',4088,1730,'area',2],
  ['Sham Shui Po',4859,1238,'area',1],
  ['Hung Hom',1788,3146,'area',1],
  ['To Kwa Wan',2763,3648,'area',2],
  ['Ho Man Tin',2720,2695,'area',2],
  ['West Kowloon',2000,564,'area',2],
  ['Victoria Harbour',327,768,'water',1],
  ['Kowloon Bay',2076,4880,'water',2],
  ['Victoria Park',-925,2889,'park',2],
  ['Kowloon Park',1449,1382,'park',2],
  ['Hong Kong Park',-919,89,'park',3],
  ['Victoria Peak',-755,-1590,'sight',1],
  ['Two IFC',0,0,'sight',1],
  ['Bank of China Tower',-702,107,'sight',2],
  ['HSBC Building',-548,-80,'sight',3],
  ['Central Plaza',-846,1334,'sight',2],
  ['ICC',1948,473,'sight',1],
  ['Convention Centre',-478,1359,'sight',3],
  ['Jardine House',-247,-60,'sight',3],
  ['Clock Tower',703,1211,'sight',3]
]

export const ways = []
