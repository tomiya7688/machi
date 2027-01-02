// Island buildings (Terminal 2, hotels, car parks, Flight of Dreams, large sheds): OSM footprints in metres, x east, z south, from the station.
// Each row: [OSM id, name, height in decimetres, 1 if the height is sourced (0 = estimate), flat [x,z,...] outline].
// Heights are ESTIMATES (推定) except Flight of Dreams (24 m, source: aviationwire.jp/archives/157212).
const BLD_DATA=[
["way/729350763","第2ターミナル（本館・サテライト）",110,0,[-78.8,497.6,-58.0,492.9,-59.9,484.4,-18.0,475.8,-16.8,483.2,-16.3,485.9,16.0,479.0,46.4,634.8,36.6,637.3,41.2,659.7,-37.2,672.7,-6.3,833.6,-31.5,871.0,-7.3,989.7,12.1,986.7,11.0,981.4,19.9,979.9,22.6,994.3,13.9,996.1,13.1,991.9,-6.0,995.8,6.7,1062.7,28.3,1066.4,27.2,1062.2,35.4,1060.7,38.5,1076.1,29.7,1078.1,29.0,1073.7,8.4,1069.5,9.2,1073.9,-2.9,1075.6,-5.3,1059.0,-42.3,1066.4,-43.9,1057.8,-36.1,1056.5,-35.2,1060.5,-16.1,1056.7,-29.2,990.0,-48.9,993.6,-48.1,998.2,-55.4,999.3,-58.2,984.4,-50.5,983.2,-49.9,987.2,-30.4,983.2,-44.3,914.8,-64.1,918.4,-63.0,923.7,-69.5,924.9,-72.6,909.4,-66.0,908.3,-65.3,912.7,-44.7,908.5,-59.9,836.5,-86.8,841.8,-89.3,831.0,-82.8,829.9,-81.9,836.3,-60.3,832.3,-67.0,798.9,-31.5,793.1,-32.5,786.0,-24.4,784.0,-78.8,497.6]],
["way/729350764","Flight of Dreams",240,1,[36.6,458.9,109.4,445.1,110.5,450.9,111.7,457.1,125.7,529.4,120.8,530.3,52.6,543.2,39.1,472.4,37.7,464.9,36.6,458.9]],
["way/507027875","駐車場ビル（P1相当）",140,0,[17.3,-260.2,19.4,-249.5,14.2,-248.5,22.4,-206.5,50.5,-212.0,51.9,-204.8,90.0,-212.2,89.6,-213.9,88.2,-221.4,95.0,-222.7,87.2,-262.8,74.5,-260.4,73.6,-265.0,57.7,-261.9,57.1,-265.4,56.6,-267.8,17.3,-260.2]],
["way/507027876","駐車場ビル（P2相当）",140,0,[39.0,-189.2,39.8,-185.4,34.2,-184.3,41.5,-145.0,47.6,-146.1,48.0,-144.0,59.0,-146.1,60.6,-138.3,101.3,-146.6,102.7,-146.9,101.0,-156.0,114.8,-158.7,107.1,-198.5,93.7,-195.9,92.9,-200.2,84.9,-198.7,84.3,-202.0,83.9,-204.0,45.1,-196.6,46.2,-190.6,39.0,-189.2]],
["way/506744444","セントラルサイド（ホテル）",410,0,[1.0,143.4,8.5,142.0,14.3,140.7,19.2,139.7,34.1,215.0,29.7,215.9,20.6,217.6,14.9,188.9,10.1,189.9,1.0,143.4]],
["way/775970271","パシフィックサイド（ホテル）",410,0,[20.6,217.6,16.1,218.7,25.6,267.1,40.0,263.6,29.7,215.9,20.6,217.6]],
["way/775970262","コンフォートホテル（敷地）",260,0,[212.1,6.0,251.7,-2.5,260.0,-15.2,238.1,-114.0,188.3,-103.5,212.1,6.0]],
["way/507027866","東横INN 1（棟）",250,0,[169.9,-211.4,173.1,-195.8,202.4,-201.7,207.8,-175.9,178.1,-169.7,181.4,-153.3,231.5,-163.6,219.7,-221.8,169.9,-211.4]],
["way/775970266","東横INN 2（敷地）",250,0,[137.0,-339.0,191.7,-350.7,205.0,-284.7,150.2,-272.7,137.0,-339.0]],
["way/775970260","フォーポイント（敷地）",250,0,[239.7,-167.1,283.2,-176.6,274.7,-228.5,229.6,-219.7,239.7,-167.1]],
["way/108650566","大型上屋・棟",100,0,[-365.1,-714.7,-362.0,-699.6,-371.3,-697.8,-362.2,-652.6,-342.3,-656.6,-341.0,-650.6,-333.0,-652.3,-334.2,-658.2,-297.7,-665.5,-309.9,-725.8,-365.1,-714.7]],
["way/506744514","大型上屋・棟",100,0,[-508.6,-584.6,-495.5,-587.3,-496.4,-592.1,-465.2,-598.2,-464.2,-593.3,-416.6,-602.9,-417.1,-606.1,-398.9,-609.6,-396.9,-599.7,-402.4,-598.5,-391.9,-545.5,-484.1,-527.0,-488.0,-546.7,-502.1,-543.8,-505.8,-562.7,-504.3,-562.9,-508.6,-584.6]],
["way/507027586","大型上屋・棟",100,0,[138.9,-691.0,137.7,-695.1,135.7,-699.0,133.0,-702.3,129.7,-705.0,125.9,-707.0,121.7,-708.3,117.5,-708.7,113.2,-708.3,109.0,-707.0,105.3,-704.9,102.0,-702.2,99.3,-698.8,97.3,-695.0,96.1,-690.9,95.8,-686.6,96.3,-682.3,97.6,-678.3,99.7,-674.5,102.5,-671.3,105.9,-668.6,109.8,-666.7,113.9,-665.6,118.2,-665.3,87.1,-659.6,113.1,-527.4,151.1,-534.9,150.6,-537.5,163.8,-540.1,164.8,-536.1,166.4,-532.4,168.8,-529.0,171.7,-526.2,175.1,-524.0,178.9,-522.4,182.9,-521.6,187.0,-521.6,191.0,-522.4,194.8,-523.9,198.2,-526.1,201.1,-528.9,203.5,-532.2,205.2,-535.9,206.2,-539.8,206.4,-543.9,205.8,-547.9,204.4,-551.7,202.4,-555.2,199.7,-558.3,196.5,-560.8,192.9,-562.6,188.9,-563.8,184.8,-564.3,216.5,-570.4,189.4,-710.7,144.1,-702.1,146.0,-692.4,138.9,-691.0]],
["way/507027863","大型上屋・棟",100,0,[81.5,77.0,85.2,95.7,105.2,91.7,107.0,99.4,95.1,101.8,95.7,104.6,90.6,105.8,90.0,102.8,86.9,103.4,98.2,161.9,118.5,157.8,120.1,165.8,108.3,168.1,108.9,170.9,103.8,172.0,103.0,168.4,99.7,169.2,113.0,237.0,133.4,233.0,134.8,240.6,123.4,243.0,124.0,246.1,119.0,247.0,118.1,243.5,114.5,244.3,127.8,303.6,148.5,299.5,150.0,307.0,132.7,310.5,129.5,311.1,143.1,379.0,163.5,375.0,165.2,383.2,147.9,386.6,144.5,387.2,156.1,445.0,177.2,440.8,178.9,449.5,156.4,454.0,151.6,454.9,147.1,455.8,145.9,450.0,144.7,444.0,71.8,78.9,81.5,77.0]],
["way/507027868","大型上屋・棟",100,0,[15.1,-204.3,20.8,-205.4,48.1,-210.7,49.5,-203.1,28.7,-199.0,38.7,-139.9,42.0,-140.6,41.4,-143.8,46.5,-144.7,47.3,-141.7,58.7,-143.8,60.1,-136.3,40.1,-132.4,53.3,-64.8,57.0,-65.4,56.3,-68.4,61.2,-69.4,61.8,-66.4,73.7,-68.7,75.3,-61.2,54.9,-57.2,66.5,1.6,70.2,0.9,69.6,-2.2,74.2,-3.0,74.8,-0.0,86.9,-2.3,88.3,5.2,68.1,9.0,71.5,22.5,71.8,27.9,61.8,30.0,28.4,-138.5,15.1,-204.3]],
["way/507027869","大型上屋・棟",100,0,[184.0,442.1,185.3,448.5,178.9,449.5,156.4,454.0,165.1,497.4,170.5,496.3,172.5,506.4,211.1,498.8,209.8,492.7,225.7,489.5,224.7,484.8,237.6,482.3,229.6,442.5,224.8,443.5,223.0,434.4,184.0,442.1]],
["way/507027870","大型上屋・棟",100,0,[167.1,376.4,168.3,382.6,165.2,383.2,147.9,386.6,156.4,429.9,161.9,428.9,163.8,438.9,202.4,431.4,201.2,425.2,217.0,422.1,216.1,417.3,228.8,414.9,221.1,376.0,208.1,378.5,206.2,368.8,167.1,376.4]],
["way/507027871","大型上屋・棟",100,0,[152.0,300.3,153.2,306.5,150.0,307.0,132.7,310.5,141.3,353.8,146.7,352.8,148.7,362.8,187.3,355.3,186.1,349.1,201.9,346.0,200.9,341.3,213.6,338.8,206.0,299.9,192.9,302.4,191.0,292.7,152.0,300.3]],
["way/507027872","大型上屋・棟",100,0,[137.9,234.0,139.0,240.1,123.8,243.1,124.4,247.0,119.2,248.1,126.8,287.9,132.4,286.7,134.3,296.6,172.9,289.1,171.6,282.7,187.0,279.8,186.4,275.9,192.2,274.6,193.0,278.4,200.0,277.0,190.8,230.0,183.8,231.5,184.6,235.2,178.3,236.4,176.4,226.4,137.9,234.0]],
["way/507027873","大型上屋・棟",100,0,[123.1,159.1,124.3,165.2,108.9,168.2,109.7,171.8,104.4,172.9,112.1,212.7,117.4,211.5,119.4,221.5,158.2,213.9,156.9,207.8,172.2,204.9,171.5,201.1,177.4,199.9,178.1,203.5,185.4,202.1,176.1,154.9,168.8,156.4,169.5,160.3,163.5,161.5,161.6,151.4,123.1,159.1]],
["way/507027874","大型上屋・棟",100,0,[109.9,92.9,111.1,98.8,95.6,102.0,96.5,105.9,91.3,106.9,99.0,146.5,104.5,145.4,106.4,155.3,145.1,147.7,143.9,141.6,159.2,138.7,158.4,134.8,164.1,133.7,165.0,137.3,172.4,135.9,163.1,88.8,155.8,90.3,156.3,93.9,150.8,95.0,148.9,85.1,109.9,92.9]],
["way/507027877","大型上屋・棟",100,0,[65.0,-54.1,67.1,-44.1,61.6,-43.0,69.4,-3.3,74.8,-4.5,75.6,-0.5,91.0,-3.6,92.2,2.4,130.9,-5.3,130.6,-6.4,128.9,-15.2,134.5,-16.3,135.3,-12.5,142.6,-13.9,133.2,-61.4,126.1,-59.9,127.0,-56.0,120.9,-54.7,120.3,-58.7,104.8,-55.7,104.3,-58.3,103.6,-61.8,65.0,-54.1]],
["way/507027878","大型上屋・棟",100,0,[52.0,-120.3,54.0,-110.2,48.6,-109.3,56.3,-69.5,61.9,-70.7,62.6,-66.9,77.7,-69.9,78.9,-63.6,117.7,-71.8,117.5,-73.2,115.8,-81.4,121.3,-82.4,122.1,-79.0,129.4,-80.5,120.1,-127.5,112.8,-126.0,113.7,-122.1,107.9,-121.0,107.1,-124.9,91.6,-121.9,91.0,-125.2,90.5,-128.0,52.0,-120.3]],
["way/729350758","大型上屋・棟",100,0,[167.5,563.4,178.4,619.3,156.7,623.5,158.0,630.3,118.4,638.0,117.1,631.5,109.3,633.0,108.5,628.8,102.2,630.0,94.0,587.8,107.2,585.2,106.0,579.3,145.9,571.6,145.1,567.8,167.5,563.4]],
["way/729350759","大型上屋・棟",100,0,[187.3,619.2,207.6,615.4,208.6,620.5,248.3,613.1,247.2,607.2,253.9,605.9,253.0,601.1,258.9,600.0,250.8,556.7,243.6,558.0,237.0,559.3,236.0,554.1,195.0,561.7,194.4,558.4,173.8,562.2,175.4,570.9,183.8,569.4,184.6,573.8,178.9,574.8,187.3,619.2]],
["way/108650005","大型上屋・棟（第2国際貨物上屋）",100,0,[-648.0,-1507.3,-727.9,-1491.6,-695.2,-1325.7,-615.2,-1341.4,-648.0,-1507.3]],
["way/108650021","大型上屋・棟（第1国際貨物上屋）",100,0,[-686.8,-1301.8,-607.7,-1317.5,-505.8,-806.7,-584.9,-791.0,-686.8,-1301.8]],
["way/108650567","大型上屋・棟",100,0,[-305.3,-969.4,-292.1,-904.7,-235.2,-916.0,-248.0,-980.9,-305.3,-969.4]],
["way/108650568","大型上屋・棟（名港運輸　シーガルセントレアターミナル）",100,0,[-404.2,-1377.5,-330.1,-1392.7,-320.6,-1347.2,-334.8,-1344.3,-320.3,-1274.5,-380.4,-1262.2,-404.2,-1377.5]],
["way/171580605","大型上屋・棟（機用品センター）",100,0,[-431.9,-732.8,-380.9,-742.8,-390.0,-787.7,-394.0,-787.0,-396.6,-800.4,-443.3,-791.6,-431.9,-732.8]],
["way/171580607","大型上屋・棟（航空集配サービス）",100,0,[-279.3,-1275.1,-274.6,-1276.1,-272.2,-1264.8,-220.3,-1275.8,-233.5,-1337.7,-263.0,-1331.5,-260.5,-1319.9,-287.6,-1314.1,-279.3,-1275.1]],
["way/171580610","大型上屋・棟（日本通運）",100,0,[-334.8,-1126.9,-275.0,-1139.3,-286.9,-1196.0,-361.5,-1180.5,-351.8,-1134.3,-337.0,-1137.4,-334.8,-1126.9]],
["way/171580611","大型上屋・棟（近鉄エクスプレス）",100,0,[-259.5,-772.2,-221.2,-779.7,-224.2,-794.4,-215.4,-796.2,-226.8,-853.9,-235.6,-852.2,-238.5,-867.0,-276.7,-859.4,-273.8,-844.6,-283.3,-842.7,-271.8,-785.2,-262.4,-787.1,-259.5,-772.2]],
["way/171580613","大型上屋・棟（郵船ロジスティクス）",100,0,[-322.3,-1010.0,-254.6,-1023.3,-263.9,-1070.8,-277.8,-1068.2,-279.7,-1078.4,-305.1,-1073.6,-306.4,-1075.2,-307.6,-1076.0,-310.3,-1075.9,-326.0,-1073.0,-327.4,-1072.5,-328.5,-1071.3,-329.2,-1069.6,-329.2,-1067.4,-327.3,-1057.6,-331.3,-1056.7,-322.3,-1010.0]],
["way/171580616","大型上屋・棟",100,0,[-170.4,-1205.8,-177.7,-1243.5,-266.3,-1226.4,-259.0,-1188.7,-217.5,-1196.7,-216.0,-1189.1,-203.4,-1191.5,-204.9,-1199.1,-170.4,-1205.8]],
["way/171580618","大型上屋・棟（三井倉庫エクスプレス）",100,0,[-206.5,-1045.4,-142.7,-1058.0,-154.0,-1114.9,-217.8,-1102.3,-206.5,-1045.4]],
["way/171580627","大型上屋・棟（上組）",100,0,[-298.2,-1387.5,-289.6,-1389.2,-287.0,-1375.9,-238.9,-1385.3,-252.6,-1454.8,-300.2,-1445.4,-297.0,-1429.1,-306.0,-1427.3,-298.2,-1387.5]],
["way/506744494","大型上屋・棟（第3国際貨物上屋）",100,0,[-622.0,-1609.7,-542.6,-1624.6,-507.1,-1436.6,-586.5,-1421.7,-622.0,-1609.7]],
["way/506744496","大型上屋・棟",100,0,[-677.9,-1515.5,-690.4,-1581.6,-663.4,-1586.7,-668.9,-1615.7,-749.5,-1600.6,-731.6,-1505.5,-677.9,-1515.5]],
["way/506744510","大型上屋・棟",100,0,[-728.3,-1747.1,-706.8,-1641.1,-757.4,-1630.9,-778.9,-1736.9,-728.3,-1747.1]],
["way/507027884","大型上屋・棟（中部空港合同庁舎）",100,0,[-480.4,-936.4,-448.8,-942.9,-451.8,-958.6,-439.1,-960.8,-436.1,-945.5,-429.1,-946.9,-424.9,-925.9,-420.9,-926.8,-417.7,-910.9,-422.6,-909.7,-418.6,-889.0,-468.8,-878.8,-480.4,-936.4]],
["way/171580623","事務棟（OSM building:office、高さ推定）",120,0,[-159.2,-324.1,-180.0,-320.0,-179.3,-315.6,-180.8,-315.3,-182.3,-314.9,-183.3,-319.4,-190.7,-317.8,-210.0,-415.7,-178.7,-422.0,-170.0,-377.3,-160.6,-379.1,-158.9,-370.6,-168.3,-368.5,-159.2,-324.1]],
["way/171580619","建物（OSM building:yes、高さ推定）",100,0,[-173.9,-50.0,-160.3,-52.7,-157.3,-53.3,-141.2,-56.4,-155.6,-129.4,-169.0,-126.6,-171.1,-137.0,-176.6,-135.9,-174.3,-125.2,-188.3,-122.5,-173.9,-50.0]],
["way/506744490","建物（OSM building:yes、高さ推定）",100,0,[-14.1,1352.6,-53.2,1360.6,-67.2,1293.2,-28.1,1285.2,-14.1,1352.6]],
["way/506744446","建物（OSM building:yes、高さ推定）",100,0,[-119.8,-60.2,-88.3,-66.5,-103.0,-139.7,-134.5,-133.4,-119.8,-60.2]],
].map(([id,n,dm,src,flat])=>({id,n,h:dm/10,s:src?'src':'est',p:Array.from({length:flat.length/2},(_,i)=>[flat[2*i],flat[2*i+1]])}))
// Island buildings: ruined, overgrown low-poly shells on their real OSM footprints (x east, z south, metres from the station).
// Sources: footprints from OpenStreetMap (way ids in each row). Heights: only Flight of Dreams (24 m, 4 floors) and the Terminal 2
// first-floor height are sourced (see scratchpad/inv/flight_of_dreams.md and t2_tower.md); every other height is an ESTIMATE (推定).
// Foundations run from the sea bed (y -4.2) up to the ground (y 0). Everything is merged into one mesh with vertex colours: one draw call.
// Own hash for variation (no rand() call), so the shared rand() sequence of the other modules is not changed.
// Each building is checked against the geometry that already exists (solids, walls, the aircraft apron) by AABB; an overlap skips that building.
const BLD_FOUND_Y=-4.2
const BLD_EDGE_PIECE=1 // longest piece of a building edge that gets its own box (m)
const BLD_FLOOR_H=3.4 // storey height used when a height is an estimate (推定)
// Special cuts (ZA001 work, see world-za001.js). The outlines are unchanged; only how the building is cut differs.
// clip: the building is not skipped on a clash. Edge pieces and roof triangles that touch a zone below, a solid or a wall are left out.
//   BLD_CLIP_ZONES are copies of the basin and boat channel A (ISLAND_DREDGE in world-island.js, which loads later). world-za001.js checks they still match.
// door: a ground-floor opening on edge a -> b, between t0 and t1 along it (estimate). Above BLD_DOOR_H the wall stays as a lintel.
// nf: storey count. Flight of Dreams is 24 m and 4 storeys (aviationwire.jp, see scratchpad/inv/flight_of_dreams.md); 24 / 3.4 would give 7.
const BLD_DOOR_H=3.2 // door opening height (estimate)
const T2_LINTEL=-.2 // underside of the broken south wall of Terminal 2 that the boat passes under (estimate)
const BLD_CLIP_ZONES=[
 [[-10,-36],[-10,-90],[18.5,-90],[18.5,-36],[14.75,-36],[14.75,-77.8],[-7,-77.8],[-7,-36]], // basin
 [[16.5,-47],[15.5,-47.8],[15.3,-44.7],[63.9,3.8],[67.9,3.8],[70.9,6.8],[83.9,6.8],[86.9,9.8],[202.9,9.8],[206.9,13.8],[312,14],[312,8],[209.1,8.2],[205.1,4.2],[89.1,4.2],[86.1,1.2],[73.1,1.2],[70.1,-1.8],[66.1,-1.8],[20.7,-47.3],[19.5,-52.2],[16.5,-53]] // boat channel A
]
const BLD_SPECIAL={
 'way/507027868':{clip:true},
 // Office block (OSM building:office): its north tip sits against an existing solid (tower/base, x -191..-167, z -319..-295); clipped, not skipped.
 'way/171580623':{clip:true},
 // Terminal 2 (interior in world-t2.js). open: parts cut out of an edge, t0..t1 along a -> b, from y0 to y1. boat: the part above is kept out
 // of walls (game.js checks the lintel against the tide instead). keep(x,z): where this file still builds the roof and roof plants.
 'way/729350763':{open:[
  {a:[9.2,1073.9],b:[-2.9,1075.6],t0:.115,t1:.607,y0:-4.2,y1:-.2,boat:true},
  ...[52,62,72].map(v=>({a:[-16.1,1056.7],b:[-29.2,990],t0:(v-1.5-20.7)/68,t1:(v+1.5-20.7)/68,y0:5,y1:7.8}))
 ],keep:(x,z)=>(x+1.7)*-.189+(z-1075)*-.982>=78},
 'way/729350764':{nf:4,door:{a:[52.6,543.2],b:[39.1,472.4],t0:.408,t1:.492}}
}
const bldHash=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+17.3)*43758.5453;return s-Math.floor(s)}
const bldMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:.04,side:T.DoubleSide})
const bldP=[],bldC=[]
const BLD_COL={found:0x343b39,wall:0x5a605c,band:0x474e4b,window:0x1b2427,roof:0x3a4240,light:0x3f6a66,mass:0x3d4c3e,floor:0x3d4441}
function bldTri(a,b,c,col,jit=0){
 const k=1+(jit-.5)*.16, C=new T.Color(col).multiplyScalar(k)
 bldP.push(...a,...b,...c)
 for(let i=0;i<3;i++)bldC.push(C.r,C.g,C.b)
}
function bldQuad(a,b,c,d,col,jit){bldTri(a,b,c,col,jit);bldTri(a,c,d,col,jit)}
// Polygon helpers. The footprint is cleaned (repeated or closing points removed) and its sign gives the outward side of each edge.
function bldClean(p){
 const q=[]
 for(const v of p){const l=q[q.length-1]; if(!l||Math.abs(l[0]-v[0])>.05||Math.abs(l[1]-v[1])>.05)q.push(v)}
 while(q.length>1&&Math.abs(q[0][0]-q[q.length-1][0])<.05&&Math.abs(q[0][1]-q[q.length-1][1])<.05)q.pop()
 return q
}
function bldSign(p){let s=0;for(let i=0;i<p.length;i++){const j=(i+1)%p.length;s+=p[i][0]*p[j][1]-p[j][0]*p[i][1]}return s>0?1:-1}
function bldInTri(p,a,b,c){
 const s=(u,v,w)=>(u[0]-w[0])*(v[1]-w[1])-(v[0]-w[0])*(u[1]-w[1])
 const d1=s(p,a,b),d2=s(p,b,c),d3=s(p,c,a)
 const neg=d1<-1e-6||d2<-1e-6||d3<-1e-6, pos=d1>1e-6||d2>1e-6||d3>1e-6
 return !(neg&&pos)
}
// Ear clipping: returns index triples for the polygon (concave outlines are fine).
function bldEars(p){
 const sg=bldSign(p), idx=p.map((_,i)=>i), out=[]
 const cr=(a,b,c)=>(p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[c][0]-p[a][0])*(p[b][1]-p[a][1])
 let guard=0
 while(idx.length>3&&guard++<5000){
  let clipped=false
  for(let k=0;k<idx.length;k++){
   const a=idx[(k+idx.length-1)%idx.length],b=idx[k],c=idx[(k+1)%idx.length]
   if(cr(a,b,c)*sg<=1e-7)continue
   if(idx.some(q=>q!==a&&q!==b&&q!==c&&bldInTri(p[q],p[a],p[b],p[c])))continue
   out.push([a,b,c]);idx.splice(k,1);clipped=true;break
  }
  if(!clipped)break
 }
 if(idx.length===3)out.push([idx[0],idx[1],idx[2]])
 return out
}
// Octahedron-like mass of leaves on a roof: 8 faces, irregular by hash.
function bldMass(cx,y,cz,r,h,seed,col){
 const j=i=>bldHash(seed+i)*.5+.75
 const top=[cx+j(1)*.2,y+h*j(2),cz],bot=[cx,y,cz+j(3)*.2]
 const eq=[[cx+r*j(4),y+h*.4,cz],[cx,y+h*.45,cz+r*j(5)],[cx-r*j(6),y+h*.35,cz],[cx,y+h*.4,cz-r*j(7)]]
 for(let i=0;i<4;i++){const e0=eq[i],e1=eq[(i+1)%4];bldTri(top,e0,e1,col,bldHash(seed+10+i));bldTri(bot,e1,e0,col,bldHash(seed+20+i))}
}
// Overgrowth: plant masses over the roof, leaf clumps on the broken wall tops, and trees rising through the open roof holes.
// Every piece rests on a real surface (roof plane, wall top, light panel). They add no solids, so boat channels stay clear.
// Own xorshift RNG, seeded per building, so the shared rand() sequence is not changed.
const OVG_COL={leaf:0x323c2f,leafB:0x2b3528,leafC:0x3a4236,trunk:0x2f2b27}
function ovgRng(seed){let s=(seed>>>0)||2463534242;return()=>{s=(s^(s<<13))>>>0;s=(s^(s>>>17))>>>0;s=(s^(s<<5))>>>0;return s/4294967296}}
// True when (x,z) is inside the polygon p and at least `inset` metres from its edges.
function ovgInside(p,x,z,inset){
 let inside=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const xi=p[i][0],zi=p[i][1],xj=p[j][0],zj=p[j][1]
  if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside
 }
 if(!inside)return false
 for(let i=0;i<p.length;i++){
  const a=p[i],c=p[(i+1)%p.length]
  const dx=c[0]-a[0],dz=c[1]-a[1],L2=dx*dx+dz*dz||1
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2))
  const ex=a[0]+dx*t-x,ez=a[1]+dz*t-z
  if(ex*ex+ez*ez<inset*inset)return false
 }
 return true
}
// Four-sided trunk from y0 up to y1, tapering a little toward the top. Rooted at y0.
function ovgTrunk(x,y0,z,y1,r,col){
 const d=[[1,0],[0,1],[-1,0],[0,-1]]
 for(let i=0;i<4;i++){
  const a=d[i],c=d[(i+1)%4]
  bldQuad([x+a[0]*r,y0,z+a[1]*r],[x+c[0]*r,y0,z+c[1]*r],[x+c[0]*r*.7,y1,z+c[1]*r*.7],[x+a[0]*r*.7,y1,z+a[1]*r*.7],col,bldHash(x*3.1+i,z+y1))
 }
}
function ovgBuild(b,bi,p,tops,ears){
 const keep=BLD_SPECIAL[b.id]?.keep
 const rng=ovgRng(bi*7919+12345)
 const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 let area=0
 for(let i=0;i<p.length;i++){const j=(i+1)%p.length;area+=p[i][0]*p[j][1]-p[j][0]*p[i][1]}
 area=Math.abs(area)/2
 const opens=[]
 ears.forEach(([ia,ib,ic],ti)=>{if(bldHash(bi*17+ti,5)<.22)opens.push([p[ia],p[ib],p[ic]])})
 // Roof cover: masses on a loose grid (about 25 cells at most), each kept inside the outline and off the open holes.
 const step=Math.max(4,Math.sqrt(area/25))
 const cols=[OVG_COL.leaf,OVG_COL.leafB,OVG_COL.leafC]
 for(let x=x0+step/2;x<x1;x+=step)for(let z=z0+step/2;z<z1;z+=step){
  const px=x+(rng()-.5)*step*.6, pz=z+(rng()-.5)*step*.6
  const r=Math.min(6,step*(.6+.3*rng()))
  if(!ovgInside(p,px,pz,r*.5))continue
  if(opens.some(tri=>bldInTri([px,pz],tri[0],tri[1],tri[2])))continue
  if(bldBlockFn&&bldBlockFn(px,pz))continue
  if(keep&&!keep(px,pz))continue
  bldMass(px,b.h,pz,r,1+1.1*rng(),Math.floor(rng()*1e6),cols[Math.floor(rng()*3)])
 }
 // Ledges: on each broken wall top, a few leaf clumps sit on the cut line (base at the wall top, no air under them).
 const sg=bldSign(p)
 for(let i=0;i<p.length;i++){
  if(tops[i]>b.h-.1||rng()<.35)continue
  const a=p[i],c=p[(i+1)%p.length]
  const L=Math.hypot(c[0]-a[0],c[1]-a[1]); if(L<.5)continue
  const n=Math.max(1,Math.round(L/4))
  for(let k=0;k<n;k++){
   const t=(k+.5)/n+(rng()-.5)*.1
   if(bldBlockFn&&bldBlockFn(a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t))continue
   const r=.9+rng()*.9
   bldMass(a[0]+(c[0]-a[0])*t,tops[i],a[1]+(c[1]-a[1])*t,r,.9+rng()*.8,Math.floor(rng()*1e6),OVG_COL.leafB)
  }
 }
 // Trees: about 80% of the open holes have a trunk rising from the light panel (y b.h-.6) through the gap, with a crown above the roof.
 for(const tri of opens){
  if(rng()<.2)continue
  const cx=(tri[0][0]+tri[1][0]+tri[2][0])/3,cz=(tri[0][1]+tri[1][1]+tri[2][1])/3
  if(bldBlockFn&&bldBlockFn(cx,cz)||keep&&!keep(cx,cz))continue
  const tr=.12+rng()*.08
  if(!ovgInside(tri,cx,cz,tr+.05))continue
  const H=2.5+rng()*2
  ovgTrunk(cx,b.h-.6,cz,b.h+H,tr,OVG_COL.trunk)
  bldMass(cx,b.h+H-.4,cz,1.8+rng()*1.2,1.6+rng()*1,Math.floor(rng()*1e6),OVG_COL.leaf)
 }
}
// Existing geometry as it was before this module ran. Buildings added here are not tested against each other (their outlines are disjoint).
const BLD_BASE_SOLIDS=solids.slice(),BLD_BASE_WALLS=walls.slice()
// Bounding box [x0,x1,z0,z1] of each clip zone. A point outside it is outside the zone, so bldInPoly is only run inside it.
const BLD_ZONE_BOX=BLD_CLIP_ZONES.map(Q=>{let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;for(const [x,z] of Q){if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z}return [x0,x1,z0,z1]})
// The check against the existing geometry: returns a reason when the building's bounding box overlaps something already built.
function bldClashes(x0,x1,z0,z1,y0,y1){
 const hit=o=>o.x0<x1&&o.x1>x0&&o.z0<z1&&o.z1>z0&&o.y0<y1&&o.y1>y0
 if(BLD_BASE_SOLIDS.some(hit))return 'solid'
 if(BLD_BASE_WALLS.some(([a,b,c,d,lo,hi])=>a<x1&&b>x0&&c<z1&&d>z0&&lo<y1&&hi>y0))return 'wall'
 // Aircraft apron (world-aircraft.js): the apron slab covers x -170..-109.5, z -42..98 (cz +-31 around -11 and 67).
 if(-170<x1&&-109.5>x0&&-42<z1&&98>z0&&y0<-.9&&y1>BLD_FOUND_Y)return 'apron'
 if(typeof acParts!=='undefined'&&acParts.some(o=>o.x0<x1&&o.x1>x0&&o.z0<z1&&o.z1>z0&&o.y0<y1&&o.y1>y0))return 'aircraft'
 return null
}
// Leaf curtains on the walls: the same technique as the wing growth in world-aircraft.js (leaf cards from one leaf-cluster
// texture, alpha cut-out, both windings), in a darker, greyer green. Own PRNG (bdLeafRng), so rand() and the other seeded streams
// keep their sequences. Card size grows with distance from the station (cards in view far away must still read as leaves).
let bdLeafRng=(()=>{let s=8807;return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}})()
const bdLeafR=(a,b)=>a+(b-a)*bdLeafRng()
const bdLeafMap=texture(256,256,c=>{
 c.clearRect(0,0,256,256)
 const cols=['#1c2820','#223023','#29362a','#18221b','#2e3a2d','#33403a']
 c.strokeStyle='#262a20';c.lineWidth=3
 for(let i=0;i<9;i++){const a=i*.7+bdLeafRng();c.beginPath();c.moveTo(128,128);c.quadraticCurveTo(128+Math.cos(a+.5)*50,128+Math.sin(a+.5)*50,128+Math.cos(a)*100,128+Math.sin(a)*100);c.stroke()}
 for(let i=0;i<230;i++){
  const a=bdLeafRng()*6.283,d=Math.pow(bdLeafRng(),.65)*108,r=9+bdLeafRng()*9
  c.save();c.translate(128+Math.cos(a)*d,128+Math.sin(a)*d);c.rotate(bdLeafRng()*6.283);c.fillStyle=cols[Math.floor(bdLeafRng()*cols.length)]
  c.beginPath();c.moveTo(0,r*.6);c.bezierCurveTo(-r*1.1,r*.3,-r,-r*.9,0,-r*.4);c.bezierCurveTo(r,-r*.9,r*1.1,r*.3,0,r*.6);c.fill();c.restore()
 }
})
// Lambert, not Standard: the cards are very dark, so the warm sun's specular (not tinted by the leaf colour) turned them tan.
const bdLeafMat=new T.MeshLambertMaterial({map:bdLeafMap,alphaTest:.4,vertexColors:true})
const bdLeafCards={pos:[],nor:[],uv:[],col:[]}
let bdLeafCount=0
// One card: centre c, size w x h, facing yaw, lean tilt; k = brightness.
function bdCard(c,w,h,yaw,tilt,k){
 const q=new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,bdLeafR(-.5,.5),'YXZ'))
 const R=new V(w/2,0,0).applyQuaternion(q),U=new V(0,h/2,0).applyQuaternion(q)
 const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[c[0]+R.x*i+U.x*j,c[1]+R.y*i+U.y*j,c[2]+R.z*i+U.z*j])
 const UV=[[0,0],[1,0],[1,1],[0,1]]
 const N=new V(bdLeafR(-.3,.3),.8,bdLeafR(-.3,.3)).normalize()
 for(const i of [0,1,2,0,2,3,0,2,1,0,3,2]){bdLeafCards.pos.push(...P[i]);bdLeafCards.uv.push(...UV[i]);bdLeafCards.nor.push(N.x,N.y,N.z);bdLeafCards.col.push(k*.62,k*bdLeafR(.96,1.04),k*.9)}
 bdLeafCount++
}
// Card size for a building (metres): 2.1 m near the station, larger with distance (about 2.6 times at 500 m from the station, estimate).
function bdLeafSize(p){
 const cx=p.reduce((s,v)=>s+v[0],0)/p.length, cz=p.reduce((s,v)=>s+v[1],0)/p.length
 return 2.1*Math.min(2.6,1+Math.hypot(cx,cz)/300)
}
// A curtain along the edge a..c (length L, outward normal nx,nz) hanging from height top: columns of cards, spaced about 0.85 card
// widths apart, narrowing toward the hem. Each column starts on the ledge itself and each card overlaps the one above by about half,
// so no clump floats. Cards face roughly out of the wall (edge-on cards would leave gaps). Each column hangs a different depth
// (3.5 to 9.5 m, estimate; longer when the wall is higher, so the hem never floats). key seeds the depth; the cards use bdLeafRng. The hem stops at -0.4 m (the sea bed is -4.2 m).
function bdLeafCurtain(a,c,L,nx,nz,top,sz,key){
 const cols=Math.max(1,Math.round(L/(sz*.85)))
 const face=Math.atan2(nx,nz)
 for(let j=0;j<cols;j++){
  const t=(j+.5)/cols+bdLeafR(-.2,.2)/cols
  const off=.35+sz*.15*bldHash(key,j+40)
  // The hem always reaches the surface below (-0.4 m): a random length that ended in the air left a column floating over the water.
  const D=Math.max(3.5+6*bldHash(key,j),top+.4)
  for(let d=0;d<D;d+=sz*.5){
   const y=top-d
   if(y<-.4)break
   const f=d/D, s=sz*bdLeafR(.95,1.15)*(1-.2*f)
   const o=Math.min(off,.15+d*.5) // drapes from the wall top outward
   // a and c are [x,y,z] points from P() in bldBuild, so the ground position is index 0 (x) and index 2 (z); index 1 is the height.
   bdCard([a[0]+(c[0]-a[0])*t+nx*o+bdLeafR(-.12,.12),y,a[2]+(c[2]-a[2])*t+nz*o+bdLeafR(-.12,.12)],s,s*1.1,face+bdLeafR(-.8,.8),bdLeafR(-.3,.3),1.7-.5*f+bdLeafR(-.15,.15))
  }
 }
}
// Clipped and opened buildings (see BLD_SPECIAL). bldBlockFn is set only while such a building is built: (x,z) -> true where nothing may be built.
let bldBlockFn=null
function bldInPoly(P,x,z){
 let inside=false
 for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],zi=P[i][1],xj=P[j][0],zj=P[j][1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside}
 return inside
}
function bldBuild(b,bi){
 const p=bldClean(b.p), n=p.length, sg=bldSign(p), bdSz=bdLeafSize(p)
 const sp=BLD_SPECIAL[b.id]||{}
 const xs=p.map(v=>v[0]), zs=p.map(v=>v[1])
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 // Clipped buildings are not skipped: whatever touches a boat channel, the basin or a solid is left out (see pieceState).
 // Solids and walls that can reach this building's height are picked once here (b.h does not change while it is built).
 const solidsH=BLD_BASE_SOLIDS.filter(o=>o.y0<b.h&&o.y1>BLD_FOUND_Y)
 const wallsH=BLD_BASE_WALLS.filter(([a,c,d,e,lo,hi])=>lo<b.h&&hi>BLD_FOUND_Y)
 const blockedAt=(x,z)=>BLD_CLIP_ZONES.some((Q,k)=>{const zb=BLD_ZONE_BOX[k];return x>=zb[0]&&x<=zb[1]&&z>=zb[2]&&z<=zb[3]&&bldInPoly(Q,x,z)})
  ||solidsH.some(o=>x>o.x0-.3&&x<o.x1+.3&&z>o.z0-.3&&z<o.z1+.3)
  ||wallsH.some(([a,c,d,e])=>x>a&&x<c&&z>d&&z<e)
 // Box version (x0..x1, z0..z1 already thickened): a 4x4 grid of points, the zone corners, and the solids and walls it overlaps.
 const boxBlocked=(x0,x1,z0,z1)=>{
  for(let u=0;u<=3;u++)for(let v=0;v<=3;v++)if(blockedAt(x0+(x1-x0)*u/3,z0+(z1-z0)*v/3))return true
  return BLD_CLIP_ZONES.some(Q=>Q.some(([x,z])=>x>x0&&x<x1&&z>z0&&z<z1))
 }
 if(!sp.clip){const clash=bldClashes(x0,x1,z0,z1,BLD_FOUND_Y,b.h);if(clash){console.warn('buildings: skipped',b.id,b.n,'overlaps',clash);return false}}
 const nf=sp.nf||Math.max(1,Math.round(b.h/BLD_FLOOR_H)), fh=b.h/nf
 const near=(u,v)=>Math.abs(u[0]-v[0])<.05&&Math.abs(u[1]-v[1])<.05
 const doorEdge=sp.door?p.findIndex((v,i)=>near(v,sp.door.a)&&near(p[(i+1)%n],sp.door.b)):-1
 if(sp.door&&doorEdge<0){console.warn('buildings: door edge not found',b.id);return false}
 // State of the piece [ta,tb] of edge i (t runs 0..1 from the edge start): 'door' inside the opening, 'none' when clipped, else 'full'.
 const pieceState=(i,ta,tb)=>{
  const tm=(ta+tb)/2
  if(i===doorEdge&&tm>=sp.door.t0&&tm<=sp.door.t1)return 'door'
  if(holeAt(i,tm))return 'open'
  if(sp.clip){ // the piece's wall box (with its .29 m thickness) must not touch a zone, a solid or a wall
   const a=p[i],c=p[(i+1)%n],X=[a[0]+(c[0]-a[0])*ta,a[0]+(c[0]-a[0])*tb],Z=[a[1]+(c[1]-a[1])*ta,a[1]+(c[1]-a[1])*tb]
   if(boxBlocked(Math.min(...X)-.29,Math.max(...X)+.29,Math.min(...Z)-.29,Math.max(...Z)+.29))return 'none'
  }
  return 'full'
 }
 bldBlockFn=sp.clip?blockedAt:null
 const holeEdge=(sp.open||[]).map(h=>p.findIndex((v,i)=>near(v,h.a)&&near(p[(i+1)%n],h.b)))
 if(holeEdge.includes(-1)){console.warn('buildings: opening edge not found',b.id);return false}
 const holeAt=(i,tm)=>(sp.open||[]).find((h,k)=>holeEdge[k]===i&&tm>=h.t0&&tm<=h.t1)
 // Each edge: a wall from the sea bed to a top that is sometimes broken down (ruin).
 const tops=[]
 for(let i=0;i<n;i++){
  const hv=bldHash(bi*100+i,1)
  tops.push(hv<.4?b.h*(.62+.3*bldHash(bi*100+i,2)):b.h)
 }
 const special=!!(sp.clip||sp.door) // special buildings are cut in pieces of BLD_EDGE_PIECE; ordinary ones use one piece per edge
 for(let i=0;i<n;i++){
  const a=p[i],c=p[(i+1)%n]
  const dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz); if(L<.05)continue
  const nx=sg*dz/L,nz=-sg*dx/L // outward normal
  const top=tops[i]
  const P=(t,y,off=0)=>[a[0]+dx*t+nx*off,y,a[1]+dz*t+nz*off]
  const ns=special||holeEdge.includes(i)?Math.max(1,Math.ceil(L/BLD_EDGE_PIECE)):1
  for(let s=0;s<ns;s++){
   const ta=s/ns,tb=(s+1)/ns,st=pieceState(i,ta,tb)
   if(st==='none')continue
   if(st==='open'){ // wall below and above the opening only
    const h=holeAt(i,(ta+tb)/2)
    if(h.y0>BLD_FOUND_Y)bldQuad(P(ta,BLD_FOUND_Y),P(tb,BLD_FOUND_Y),P(tb,h.y0),P(ta,h.y0),BLD_COL.wall,bldHash(bi+.5,i))
    if(top>h.y1)bldQuad(P(ta,h.y1),P(tb,h.y1),P(tb,top),P(ta,top),BLD_COL.wall,bldHash(bi+.5,i))
    continue
   }
   // Foundation below y 0 in a darker colour; wall above it (above the door opening only a lintel stays).
   bldQuad(P(ta,BLD_FOUND_Y),P(tb,BLD_FOUND_Y),P(tb,0),P(ta,0),BLD_COL.found,bldHash(bi,i))
   if(st==='door')bldQuad(P(ta,BLD_DOOR_H),P(tb,BLD_DOOR_H),P(tb,top),P(ta,top),BLD_COL.wall,bldHash(bi+.5,i))
   else bldQuad(P(ta,0),P(tb,0),P(tb,top),P(ta,top),BLD_COL.wall,bldHash(bi+.5,i))
   // Storey bands (a thin ledge on each floor line), only where there is more than one storey.
   if(st==='full')for(let f=1;f<nf;f++){
    const y=f*fh
    if(y>=top-.1)break
    bldQuad(P(ta,y-.12,.25),P(tb,y-.12,.25),P(tb,y+.12,.25),P(ta,y+.12,.25),BLD_COL.band,bldHash(bi+f,i))
   }
  }
  // Windows: bays of about 4 m (estimate), per storey; about 30% are missing and left as wall. Bays in the door or in a clipped piece are left out.
  const bays=Math.max(1,Math.floor(L/4)), bw=L/bays
  for(let k=0;k<bays;k++){
   const cen=(k+.5)/bays
   if(pieceState(i,cen,cen)!=='full')continue
   for(let f=0;f<nf;f++){
    if(bldHash(bi*7+i*31+k*3+f*5,3)<.3)continue
    const t0=(k+.2)/bays,t1=(k+.8)/bays
    const yb=f*fh+.9, yt=Math.min(f*fh+fh-.9,top-.3)
    if(yt<=yb)continue
    bldQuad(P(t0,yb,.04),P(t1,yb,.04),P(t1,yt,.04),P(t0,yt,.04),BLD_COL.window,bldHash(bi+k,f+i))
   }
  }
  // Leaf curtain: leaf cards hanging from the top of this edge, just outside the wall (see bdLeafCurtain). No flat sheet.
  if(bldHash(bi*13+i,4)<.85)for(let s=0;s<ns;s++){
   const ta=s/ns,tb=(s+1)/ns
   if(pieceState(i,ta,tb)!=='full')continue
   bdLeafCurtain(P(ta,0),P(tb,0),L*(tb-ta),nx,nz,top,bdSz,ns>1?bi*13+i+s*101:bi*13+i)
  }
 }
 // Roof: triangles of the outline. About 22% of them are open (the hole shows the light panel below), and some carry leaf masses.
 const ears=bldEars(p)
 for(let ti=0;ti<ears.length;ti++){
  const [ia,ib,ic]=ears[ti]
  const A=p[ia],B=p[ib],C=p[ic], hv=bldHash(bi*17+ti,5)
  if(sp.clip&&[A,B,C,[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3]].some(q=>blockedAt(q[0],q[1])))continue
  if(sp.keep&&![A,B,C].every(q=>sp.keep(q[0],q[1])))continue
  const tri=[[A[0],b.h,A[1]],[B[0],b.h,B[1]],[C[0],b.h,C[1]]]
  if(hv<.22){
   // Open roof: a muted blue-green light panel just under the hole.
   bldTri([A[0],b.h-.6,A[1]],[B[0],b.h-.6,B[1]],[C[0],b.h-.6,C[1]],BLD_COL.light,bldHash(bi+ti,6))
   continue
  }
  bldTri(tri[0],tri[1],tri[2],BLD_COL.roof,bldHash(bi+ti,7))
  if(hv>.6&&hv<.72){
   const cx=(A[0]+B[0]+C[0])/3,cz=(A[1]+B[1]+C[1])/3
   const r=1.5+2.5*bldHash(bi+ti,8)
   bldMass(cx,b.h,cz,r,1+1.2*bldHash(bi+ti,9),bi*50+ti,BLD_COL.mass)
  }
 }
 // Opened building: the ground floor is a slab at y 0 (the walkable floor of world-za001.js), with a few plant clumps rooted in it.
 if(sp.door)for(let ti=0;ti<ears.length;ti++){
  const [ia,ib,ic]=ears[ti],A=p[ia],B=p[ib],C=p[ic]
  bldTri([A[0],0,A[1]],[B[0],0,B[1]],[C[0],0,C[1]],BLD_COL.floor,bldHash(bi+ti,11))
  if(bldHash(bi*31+ti,12)<.3)bldMass((A[0]+B[0]+C[0])/3,0,(A[1]+B[1]+C[1])/3,1.2+1.4*bldHash(bi*31+ti,13),1+.8*bldHash(bi*31+ti,14),bi*90+ti,OVG_COL.leafB)
 }
 ovgBuild(b,bi,p,tops,ears)
 bldBlockFn=null
 // Solids and boat walls: each edge is cut into pieces of at most BLD_EDGE_PIECE metres, and each piece gets its own axis-aligned box
 // (thickened by .29 m, as world-tower.js does), from the sea bed up to the full height. A diagonal edge then blocks only a thin strip
 // of water, not the whole bounding rectangle of the edge. A door piece gets solid parts only below the door and above the lintel.
 for(let i=0;i<n;i++){
  const a=p[i],c=p[(i+1)%n]
  const pieces=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/BLD_EDGE_PIECE))
  for(let s=0;s<pieces;s++){
   const t0=s/pieces,t1=(s+1)/pieces
   const x0=a[0]+(c[0]-a[0])*t0,x1=a[0]+(c[0]-a[0])*t1,z0=a[1]+(c[1]-a[1])*t0,z1=a[1]+(c[1]-a[1])*t1
   const ex0=Math.min(x0,x1),ex1=Math.max(x0,x1),ez0=Math.min(z0,z1),ez1=Math.max(z0,z1)
   const st=pieceState(i,t0,t1)
   if(st==='none')continue
   if(st==='door'){
    walls.push([ex0-.29,ex1+.29,ez0-.29,ez1+.29,BLD_FOUND_Y,0]);solids.push({x0:ex0,x1:ex1,y0:BLD_FOUND_Y,y1:0,z0:ez0,z1:ez1})
    walls.push([ex0-.29,ex1+.29,ez0-.29,ez1+.29,BLD_DOOR_H,b.h]);solids.push({x0:ex0,x1:ex1,y0:BLD_DOOR_H,y1:b.h,z0:ez0,z1:ez1})
    continue
   }
   if(st==='open'){
    const h=holeAt(i,(t0+t1)/2)
    for(const [lo,hi,skip] of [[BLD_FOUND_Y,h.y0,false],[h.y1,b.h,h.boat]]){
     if(hi<=lo)continue
     if(!skip)walls.push([ex0-.29,ex1+.29,ez0-.29,ez1+.29,lo,hi])
     solids.push({x0:ex0,x1:ex1,y0:lo,y1:hi,z0:ez0,z1:ez1})
    }
    continue
   }
   walls.push([ex0-.29,ex1+.29,ez0-.29,ez1+.29,BLD_FOUND_Y,b.h])
   solids.push({x0:ex0,x1:ex1,y0:BLD_FOUND_Y,y1:b.h,z0:ez0,z1:ez1})
  }
 }
 return true
}
{
 let built=0
 BLD_DATA.forEach((b,bi)=>{ if(bldBuild(b,bi))built++ })
 // Chunks: 160 m square cells (by triangle or card centroid), one mesh each, so cullBy hides the far ones.
 // Same triangles, colours and normals as the old single mesh (normals are per face: the geometry is not indexed).
 const BLD_CHUNK=160, bldChunks=new Map(), bdLeafChunks=new Map()
 const chunkFor=(cx,cz,map)=>{const key=Math.floor(cx/BLD_CHUNK)+','+Math.floor(cz/BLD_CHUNK);if(!map.has(key))map.set(key,{P:[],C:[],pos:[],nor:[],uv:[],col:[]});return map.get(key)}
 for(let t=0;t<bldP.length;t+=9){
  const ch=chunkFor((bldP[t]+bldP[t+3]+bldP[t+6])/3,(bldP[t+2]+bldP[t+5]+bldP[t+8])/3,bldChunks)
  for(let i=0;i<9;i++){ch.P.push(bldP[t+i]);ch.C.push(bldC[t+i])}
 }
 for(const ch of bldChunks.values()){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(ch.P,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(ch.C,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,bldMat)
  mesh.castShadow=true;mesh.receiveShadow=true
  scene.add(mesh);cullBy(mesh)
 }
 // Leaf cards: 12 vertices per card (pos, nor, col: 3 floats each; uv: 2 floats each). A card goes to the chunk of its vertex average.
 const LV=12
 for(let c=0;c<bdLeafCount;c++){
  let sx=0,sz=0;for(let v=0;v<LV;v++){sx+=bdLeafCards.pos[(c*LV+v)*3];sz+=bdLeafCards.pos[(c*LV+v)*3+2]}
  const ch=chunkFor(sx/LV,sz/LV,bdLeafChunks)
  for(let i=0;i<LV*3;i++){const j=c*LV*3+i;ch.pos.push(bdLeafCards.pos[j]);ch.nor.push(bdLeafCards.nor[j]);ch.col.push(bdLeafCards.col[j])}
  for(let i=0;i<LV*2;i++)ch.uv.push(bdLeafCards.uv[c*LV*2+i])
 }
 for(const ch of bdLeafChunks.values()){
  const lg=new T.BufferGeometry()
  for(const [k,a,n] of [['pos','position',3],['nor','normal',3],['uv','uv',2],['col','color',3]])lg.setAttribute(a,new T.Float32BufferAttribute(ch[k],n))
  const lm=new T.Mesh(lg,bdLeafMat);lm.castShadow=true;lm.receiveShadow=true;scene.add(lm);cullBy(lm)
 }
 console.info('buildings: built',built,'of',BLD_DATA.length,'triangles',bldP.length/9,'leaf cards',bdLeafCount,'leaf triangles',bdLeafCount*4)
 for(const a of [bldP,bldC,...Object.values(bdLeafCards)])a.length=0 // already in the meshes; free the memory
}
