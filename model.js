/* Present-day 2020 census polygons are units for showing historical evidence and
 * hypotheses. These rules never claim a historical cadastral or household border. */
window.ODAWARA_MODEL = (() => {
  const sources = {
    castle: 'https://odawara-digital-museum.jp/selection/definition/39/',
    town: 'https://www.city.odawara.kanagawa.jp/about/introduction/history/timei.html',
    samurai: 'https://www.city.odawara.kanagawa.jp/about/introduction/history/timei-copy.html',
    villa: 'https://www.city.odawara.kanagawa.jp/field/c-planning/rekimachi/p08220.html',
    farm: 'https://www.city.odawara.kanagawa.jp/field/c-planning/rekimachi/p08220.html',
    fish: 'https://www.city.odawara.kanagawa.jp/field/c-planning/rekimachi/p08220.html',
    sakawa: 'https://www.city.odawara.kanagawa.jp/public/detail/11276/',
    boundary: 'https://geoshape.ex.nii.ac.jp/ka/resource/14206.html'
  };
  const categories = {
    ruler: {label:'城地・藩政施設',color:'#9657ba'},
    samurai: {label:'武家地の記録',color:'#416fc4'},
    villa: {label:'近代別邸の事例',color:'#ca76a0'},
    merchant: {label:'町場・商業',color:'#eb9851'},
    'farmer-wealthy': {label:'上層農家の事例',color:'#cfad50'},
    farmer: {label:'農村・農業',color:'#76a973'},
    fisher: {label:'漁業・水産業',color:'#42a9bb'},
    mixed: {label:'複合・判定困難',color:'#8b9ca3'},
    unknown: {label:'未調査・未収録',color:'#69757b'}
  };
  const result = (category, rationale, source, confidence='低') => ({category,rationale,source,confidence});
  const has = (name, parts) => parts.some(part=>name===part || name.startsWith(part));
  const soga = name => name.startsWith('曽我') || name==='上曽我';
  const coastal = name => has(name,['早川','江之浦','米神','石橋','根府川']);
  const rural = name => has(name,[
    '鴨宮','栢山','飯田岡','蓮正寺','曽比','堀之内','穴部','府川','北ノ窪','新屋','小台','柳新田',
    '下堀','下大井','上新田','下新田','飯泉','成田','桑原','鬼柳','東大友','西大友','高田','延清',
    '永塚','千代','中里','矢作','中曽根','別堀','田島','上町','小船','小竹','沼代','中村原',
    '小八幡','酒匂','西酒匂','中町','中新田','井細田','多古','穴部新田','小八幡','山西'
  ]);
  // Evidence means that a published historical account names this vicinity;
  // it does not verify the class of every resident of the filled modern unit.
  function evidence(name, period) {
    if(period==='edo') {
      if(name==='城内')return result('ruler','幕末の城絵図で城地を確認。居住階層ではなく城郭の土地利用。',sources.castle,'中');
      if(name==='南町一丁目')return result('samurai','清閑亭敷地は旧藩士屋敷地と市が説明。町丁全域への拡張は不可。','https://www.city.odawara.kanagawa.jp/public-i/facilities/seikanntei/p38205.html','中');
      if(name==='本町三丁目'||name==='浜町四丁目')return result('fisher','旧千度小路・古新宿の漁業の記述。ほかの生業も混在。',sources.town,'中');
      if(has(name,['本町','浜町']))return result('merchant','旧東海道の通り町・脇町の町人地。現在の丁目境界と江戸の町割は一致しない。',sources.town,'低');
      return null;
    }
    if(has(name,['南町一丁目','板橋']) && (period==='meiji'||period==='taisho'))
      return result('villa','近代の別邸が所在した地区の事例。地区全体を富裕層とはみなさない。',sources.villa,'中');
    if(period!=='meiji' && name.startsWith('国府津'))return result('villa','国府津の近代別邸などの事例。町全体の構成は未確認。',sources.villa,'低');
    if(soga(name))return result('farmer','曽我の梅栽培など農業の地域史。明治は主に1907年以降の記述。',sources.farm,'中');
    if(name.startsWith('早川')||name==='浜町四丁目')return result('fisher','早川・旧古新宿周辺の漁業史。ほかの生業も混在。',sources.fish,'中');
    if(has(name,['本町','栄町']))return result('merchant','城下町以来の町場。時代ごとの全戸の職業分布は未確認。',sources.town,'低');
    return null;
  }
  // Scenario: broad village/transport/terrain analogies, never observed shares.
  function forecast(name, period, area) {
    const documented=evidence(name,period);
    if(documented)return {...documented,confidence:documented.confidence==='中'?'中':'低',rationale:`史料にある地域事例を手がかりにした予想。${documented.rationale}`};
    if(name==='城内')return result(period==='edo'?'ruler':'mixed',period==='edo'?'城郭の土地利用を予想。':'廃藩後の城地周辺は用途が変化。旧身分では分類しない。',sources.castle);
    if(coastal(name))return result('fisher','沿岸集落での漁業を含む生業の予想。山林や農業もあり、町丁全域の居住を意味しない。',sources.fish);
    if(has(name,['国府津','栄町','本町','浜町','板橋','緑']))return result('merchant','旧街道・駅・町場に着目した商業を含む予想。住宅地や農地も混在。',sources.town);
    if(period==='edo' && has(name,['南町','城山']))return result('samurai','城下周辺の武家地を含む可能性。丁目内の旧屋敷割は照合していない。',sources.samurai);
    if((period==='meiji'||period==='taisho'||period==='showa') && has(name,['南町','城山']))return result('mixed','旧武家地からの用途変化と近代住宅・町場の混在を予想。',sources.villa);
    if(soga(name))return result('farmer','曽我地区の農業史に基づく地域規模の予想。資産階層は未判定。',sources.farm);
    if(period==='showa' && name.startsWith('酒匂'))return result('mixed','1941年に酒匂工場が開設された記録がある。農業などとの混在が想定され、現代の町丁全体を農村と決められない。',sources.sakawa);
    if(rural(name))return result('farmer','旧村落・耕地を手がかりに農業を含む居住を予想。現代町丁内の山林・市街地は分離できていない。',sources.farm);
    if(area>1500000)return result('mixed','広い現代区域に山林・集落・耕地が混在し、時代別の中心生業を絞れない。',sources.boundary);
    return result('mixed','市全域を表示するための複合・判定困難区分。時代別の人口・生業比率は未照合。',sources.boundary);
  }
  return {categories,sources,evidence,forecast};
})();
