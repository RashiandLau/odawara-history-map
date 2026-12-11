/* Research overlay, 2026-12-11. All polygons are interpretive neighborhood
 * envelopes on present coordinates. Their vertices are NOT surveyed historical
 * boundaries. The cited sources support the named locality and activity, not
 * its exact outline or the status of any resident or parcel. */
(() => {
  const sources = {
    layout: 'https://www.city.odawara.kanagawa.jp/global-image/units/60592/1-20200523095935.pdf',
    towns: 'https://www.city.odawara.kanagawa.jp/about/introduction/history/timei.html',
    bunKyu: 'https://odawara-digital-museum.jp/selection/definition/39/',
    classes: 'https://odawara-digital-museum.jp/kids/book/',
    fish: 'https://www.city.odawara.kanagawa.jp/field/lifelong/property/cultural/komonjyo/k-hosoya.html',
    heritage: 'https://www.city.odawara.kanagawa.jp/field/c-planning/rekimachi/p08220.html',
    plum: 'https://www.city.odawara.kanagawa.jp/global-image/units/461996/1-20201210181937.pdf',
    seikantei: 'https://www.city.odawara.kanagawa.jp/kanko/corridor/villa/p10011.html',
    kokian: 'https://www.city.odawara.kanagawa.jp/kanko/spot/kokian.html',
    ishida: 'https://www.city.odawara.kanagawa.jp/field/lifelong/property/tourokubunkazai/kenzoubutsu/ishida-omoya.html',
    uchino: 'https://www.city.odawara.kanagawa.jp/field/lifelong/property/tourokubunkazai/kenzoubutsu/p23850.html',
    castle: 'https://www.city.odawara.kanagawa.jp/field/lifelong/property/cultural/rekishishiryou/rekishibunkyu.html',
    agri: 'https://www.city.odawara.kanagawa.jp/darc/item/70/'
  };
  // [latitude, longitude]. Intentionally generalized; never a parcel boundary.
  const shapes = {
    castle: [[35.2514,139.1495],[35.2534,139.1505],[35.2539,139.1538],[35.2521,139.1575],[35.2497,139.1574],[35.2481,139.1545],[35.2486,139.1514]],
    upperWest: [[35.2573,139.1458],[35.2605,139.1482],[35.2609,139.1538],[35.2587,139.1560],[35.2542,139.1549],[35.2536,139.1510],[35.2544,139.1476]],
    upperSouth: [[35.2483,139.1470],[35.2497,139.1490],[35.2480,139.1510],[35.2474,139.1542],[35.2484,139.1560],[35.2468,139.1585],[35.2441,139.1556],[35.2447,139.1510],[35.2463,139.1473]],
    lowerNorth: [[35.2607,139.1539],[35.2622,139.1579],[35.2605,139.1625],[35.2584,139.1650],[35.2561,139.1620],[35.2570,139.1570]],
    lowerEast: [[35.2560,139.1641],[35.2580,139.1653],[35.2570,139.1692],[35.2537,139.1699],[35.2529,139.1674],[35.2542,139.1640]],
    tokaido: [[35.2489,139.1578],[35.2513,139.1580],[35.2528,139.1603],[35.2523,139.1642],[35.2535,139.1674],[35.2521,139.1712],[35.2498,139.1714],[35.2483,139.1665],[35.2474,139.1626]],
    koshu: [[35.2529,139.1582],[35.2557,139.1572],[35.2571,139.1587],[35.2572,139.1621],[35.2549,139.1629],[35.2536,139.1610]],
    sendo: [[35.2472,139.1580],[35.2484,139.1615],[35.2486,139.1668],[35.2470,139.1714],[35.2448,139.1724],[35.2436,139.1673],[35.2442,139.1610]],
    hayakawa: [[35.2411,139.1376],[35.2428,139.1412],[35.2422,139.1466],[35.2399,139.1509],[35.2366,139.1504],[35.2358,139.1465],[35.2371,139.1410]],
    kayama: [[35.3138,139.1452],[35.3190,139.1481],[35.3206,139.1555],[35.3175,139.1620],[35.3120,139.1610],[35.3099,139.1545]],
    soga: [[35.2973,139.1702],[35.3041,139.1749],[35.3032,139.1862],[35.2987,139.1921],[35.2915,139.1910],[35.2889,139.1820],[35.2914,139.1738]],
    villaSouth: [[35.2469,139.1513],[35.2476,139.1532],[35.2471,139.1566],[35.2458,139.1580],[35.2438,139.1568],[35.2441,139.1537],[35.2450,139.1513]],
    villaItabashi: [[35.2489,139.1385],[35.2495,139.1426],[35.2479,139.1464],[35.2456,139.1481],[35.2431,139.1466],[35.2431,139.1420],[35.2454,139.1385]],
    villaKokufu: [[35.2803,139.2129],[35.2820,139.2158],[35.2805,139.2201],[35.2777,139.2209],[35.2765,139.2177],[35.2772,139.2141]],
    kokufuStreet: [[35.2818,139.2160],[35.2841,139.2190],[35.2834,139.2240],[35.2803,139.2236],[35.2786,139.2209],[35.2805,139.2201]]
  };
  const zone = (id, name, category, periods, shape, source, note, date) => ({
    id, name, category, periods, coordinates: shapes[shape], source: sources[source], note,
    date, boundary: '概略復元（当時の区画線は未照合）'
  });
  window.ODAWARA_ZONES = [
    zone('edo-castle','小田原城の城地','ruler',['edo'],'castle','castle','文久図に城郭・城下が描かれる。城郭の面を示す概略で、藩主や住民の敷地境界ではない。','文久年間'),
    zone('edo-upper-west','城西・三の丸周辺の武家地','samurai',['edo'],'upperWest','classes','三の丸の重臣屋敷とその外側の上級家臣の配置に基づく広い参考範囲。石高や各屋敷は復元していない。','江戸末期'),
    zone('edo-upper-south','城南の武家地','samurai',['edo'],'upperSouth','layout','城下の町人地を囲む武家地を概略表示。上級・下級をこの面から判定できない。','江戸末期'),
    zone('edo-lower-north','城北の武家地','samurai',['edo'],'lowerNorth','layout','城下の武家地が広がる参考範囲。階級ごとの境界は未照合。','江戸末期'),
    zone('edo-lower-east','城東の武家地','samurai',['edo'],'lowerEast','layout','城下の武家地が広がる参考範囲。階級ごとの境界は未照合。','江戸末期'),
    zone('edo-tokaido','旧東海道の町人地','merchant',['edo'],'tokaido','towns','東海道沿いの通り町九町。着色は街道沿いの参考帯で、個々の町・屋敷の境界ではない。','江戸末期'),
    zone('edo-koshu','甲州道沿いの町人地','merchant',['edo'],'koshu','towns','東海道から北への脇町六町。商人町のあった街道沿いの参考帯。','江戸末期'),
    zone('edo-sendo','千度小路・古新宿の漁業','fisher',['edo'],'sendo','fish','千度小路と古新宿は漁業の中心地だった。海辺の参考範囲で、全戸が漁家という意味ではない。','江戸末期'),
    zone('edo-kayama','栢山村の農村域','farmer',['edo'],'kayama','agri','当時の栢山村を含む農村の参考範囲。村境・耕地境界ではない。','江戸末期'),
    zone('meiji-town','旧城下の町場','merchant',['meiji'],'tokaido','layout','近世の町割が受け継がれた地区の概略。明治期に商家だけが住んだという意味ではない。','明治'),
    zone('meiji-koshu','旧甲州道の町場','merchant',['meiji'],'koshu','layout','近世から続く町場の位置目安。明治期の職業別戸数は未確認。','明治'),
    zone('meiji-sea','千度小路周辺の漁業','fisher',['meiji'],'sendo','fish','細谷家文書には江戸から明治期の漁業・魚商が記録される。現在の海岸線に合わせた概略表示。','明治'),
    zone('meiji-villa-south','南町の別邸事例周辺','villa',['meiji'],'villaSouth','seikantei','黒田家別邸は1906年開設。着色は建物の敷地ではなく、別邸事例のある周辺を示す。','明治後期'),
    zone('meiji-villa-itabashi','板橋の別邸事例周辺','villa',['meiji'],'villaItabashi','kokian','山縣有朋の古稀庵などの別邸事例がある。地域の全戸を華族とみなさない。','明治後期'),
    zone('meiji-soga','曽我・下曽我の梅栽培','farmer',['meiji'],'soga','plum','梅の集団的栽培は特に1907年以降に増加。明治全期の一様な土地利用を示さない。','明治後期'),
    zone('taisho-town','旧城下の町場','merchant',['taisho'],'tokaido','layout','旧街道沿いの町場を参考表示。1923年の震災で町並みが変化したため、この面は年代内の変化を単純化している。','大正'),
    zone('taisho-sea','千度小路周辺の水産業','fisher',['taisho'],'sendo','heritage','旧千度小路の水産業に関する地域史に基づく概略。世帯別職業は未照合。','大正'),
    zone('taisho-villa-south','南町の別邸事例周辺','villa',['taisho'],'villaSouth','seikantei','清閑亭などの別邸建築の存続を示す。通年居住や敷地境界を示さない。','大正'),
    zone('taisho-villa-itabashi','板橋の別邸事例周辺','villa',['taisho'],'villaItabashi','heritage','近代別邸が板橋周辺に設けられた。全地区の住民階層を表さない。','大正'),
    zone('taisho-villa-kokufu','国府津の別邸事例周辺','villa',['taisho'],'villaKokufu','ishida','旧石田家国府津別邸主屋は1924年建築。面は敷地の復元ではない。','1924年以降'),
    zone('taisho-soga','曽我・下曽我の梅栽培','farmer',['taisho'],'soga','plum','明治後期からの集団的梅栽培が行われた地区の概略。','大正'),
    zone('showa-town','旧城下の町場','merchant',['showa'],'tokaido','layout','旧町割を引き継ぐ中心部の概略。昭和初期の全住宅の職業分類ではない。','昭和初期'),
    zone('showa-kokufu','国府津の商業事例周辺','merchant',['showa'],'kokufuStreet','heritage','国府津の店舗兼住宅の事例を参照するための周辺域。住民の多数派を示さない。','昭和初期'),
    zone('showa-sea','千度小路周辺の水産業','fisher',['showa'],'sendo','heritage','旧千度小路付近の水産業を示す参考範囲。魚市場は戦後まで同地域に所在した。','昭和初期'),
    zone('showa-villa-kokufu','国府津の別邸事例周辺','villa',['showa'],'villaKokufu','ishida','1924年建築の旧石田家別邸主屋と1941年の洋館の事例。別邸の敷地境界ではない。','昭和初期'),
    zone('showa-villa-itabashi','板橋の別邸文化','villa',['showa'],'villaItabashi','heritage','近代別邸の建物・文化活動がある周辺。建築年代と当期の所有者・居住者は別に検証を要する。','昭和初期'),
    zone('showa-soga','曽我・下曽我の梅栽培','farmer',['showa'],'soga','plum','集団的梅栽培のあった地区の概略。農家の資産規模は未判定。','昭和初期')
  ];
})();
