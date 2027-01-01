// City CLUE 2025, cafes and restaurants with seating capacity.
// [survey bay, short fascia, outdoor seats]. Property centroids can be
// shared by several addresses. Order tenants along each side by number.
const fronts={
  'Degraves Street':[
    [[0,'CAFE ANDIAMO',68],[1,'MOCK TURTLE',12],[8,'HOWM',0],[9,'MESO BITES',0],[10,'METRO BURGERS',0]],
    [[0,'XPRESSOMONDO',18],[1,'THE QUARTER',28],[3,'DEGRAVES ESPRESSO',35],[10,'GRILLD',48],[11,'IL TEMPO',0],[13,'FIELD WORK COFFEE',0]]
  ],
  'Centre Place':[
    [[0,'AIX CAFE',8],[1,'JUNGLE JUICE',4],[2,'EUROLANE',10],[3,'YEN SUSHI',4],[4,'CAFE ISSUS',12],[5,'OJIKA',4],[6,'LUSTRE BAR',4]],
    [[2,'CAFE VICOLINO',24],[4,'ELIANA LULU',18],[5,'SHANDONG MAMA MINI',6]]
  ],
  'Hardware north':[
    [[4,'HECHO EN MEXICO',28],[6,'GRILL STEAK SEAFOOD',60],[8,'FUNGHI E TARTUFO',20],[10,'MAX ON HARDWARE',50]],
    [[0,'PHO THIN',20],[1,'HAWKER BOYS',16],[2,'CLAYPOTS BARBAROSSA',40],[5,'AMIGOS',40],[6,'THE MILL',40],[8,'MIZNON',30],[12,'THE HARDWARE CLUB',0]]
  ],
  'Hardware south':[
    [[4,'THE CUPCAKE QUEENS',8],[6,'LLAO LLAO',4]],
    [[1,'GRACIE',20],[2,'TRIIM',40],[3,'LULUS CHAR KOAY TEOW',20],[4,'PANDAN DESSERT BAR',24],[9,'RICE PAPER SCISSORS',32]]
  ]
}

export function diningBay(name,start,side,i){
  const key=name==='Hardware Lane'?(start< -350?'Hardware north':'Hardware south'):name
  return fronts[key]?.[side>0?1:0].find(row=>row[0]===i)
}
