(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const model = window.ODAWARA_MODEL;
  const records = window.ODAWARA_DATA || [];
  let researchRecords = [];
  let catalogRecords = [], catalogLoading = false, catalogLimit = 25;
  let tenureRecords = [], otherFamilyRecords = [];
  const tenureLabels = {
    explicit_relation:'家と小作の関係を明記',
    village_relation:'村・組合の関係（家別未確定）',
    household_architecture:'農家建築の事例（土地関係未確定）',
    source_lead:'家別資料の手がかり・原文未抽出',
    regional_statistics:'郡統計・個別家は未判定',
    regional_context:'地域の生活史・世帯別未判定',
    urban_tenancy:'借地借家・新聞見出しのみ',
    urban_land_transition:'城下の土地制度・筆別未照合',
    fishery_rights:'漁業権・新聞見出しのみ',
    unverified:'家の同定から未確認'
  };
  const catalogLabels = {
    official_designated_heritage_2023:'指定文化財・史跡（2023年公開一覧）',
    historical_town_name_markers:'旧町名碑',
    registered_historic_buildings:'登録建造物',
    street_museums:'街かど博物館',
    archaeology_guides:'遺跡・発掘ガイド',
    prefectural_archives_odawara_provenance:'県立公文書館の所蔵資料'
  };
  const reviewLabels = {
    official_index_only:'公式一覧を確認・個別資料は未読',
    official_map_label_transcribed:'市の公開地図から名称を転記・位置は未照合',
    official_description_reviewed:'市の紹介文を確認',
    pdf_obtained_partial_read:'PDFを取得・一部を確認'
  };
  const periods = {edo:'江戸末期',meiji:'明治',taisho:'大正',showa:'昭和初期'};
  const labels = {confirmed:'史料で事例を確認・位置は概略',inferred:'地域史で確認・地点は推定'};
  let period = 'edo', mode = 'evidence';
  let map, tiles, baseTiles, fallbackTiles, cityLayer, cityGeometry, townLayer, features = [], townError = false, photoFallback = false;
  let refreshTimer, mapResizeObserver;
  const status = message => { $('status').textContent = message; };
  // Mobile Safari can change the map's CSS viewport after Leaflet measures it.
  // Recalculate its viewport and redraw the tile and vector renderers after layout settles.
  function scheduleMapRefresh(){
    clearTimeout(refreshTimer);
    refreshTimer=setTimeout(()=>requestAnimationFrame(()=>{
      if(!map || !map.getContainer().isConnected)return;
      map.invalidateSize({pan:false,animate:false});
      map.fire('moveend');
      if(townLayer)townLayer.eachLayer(shape=>shape.redraw());
      if(cityLayer)cityLayer.eachLayer(shape=>shape.redraw());
    }),100);
  }
  const visible = () => records.filter(item => item.periods.includes(period));
  function detail(title, lines, source) {
    const panel=$('detail');panel.replaceChildren();
    const h=document.createElement('h2');h.textContent=title;panel.append(h);
    for(const line of lines){const p=document.createElement('p');p.textContent=line;panel.append(p);}
    if(source){const a=document.createElement('a');a.href=source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='根拠・参考資料を開く ↗';panel.append(a);}
  }
  function recordDetail(item){
    detail(item.name,[`${item.area} ｜ ${item.year} ｜ ${labels[item.status]}`,item.note,'地名から中心付近へ移動しますが、正確な敷地位置ではありません。周辺全戸の職業や階層を示しません。'],item.source);
  }
  function classify(feature){
    const p=feature.properties||{};
    return mode==='evidence'?model.evidence(p.S_NAME||'',period):model.forecast(p.S_NAME||'',period,Number(p.AREA)||0);
  }
  function zoneDetail(feature){
    const p=feature.properties||{}, item=classify(feature), name=p.S_NAME||'名称未収録';
    detail(`${name}｜${periods[period]}・${mode==='evidence'?'史料':'予想'}`,
      [item?`${model.categories[item.category].label} ｜ 確からしさ：${item.confidence}`:'未調査・未収録',
       item?item.rationale:'この時代の町丁単位の居住・生業を判定できる資料を収録していません。',
       '面と輪郭は2020年国勢調査の町丁・字境界です。歴史的な区画、住居分布、全戸の階層や職業を測量した線ではありません。',
       `現代境界の面積：約${Math.round((Number(p.AREA)||0)/10000)}ha。画面の航空写真も現代のものです。`],
      item?item.source:model.sources.boundary);
    const related=researchRecords.filter(record=>record.period_candidates.includes(period) &&
      (record.area===name || (record.area==='本町' && name.startsWith('本町'))));
    if(related.length){
      const heading=document.createElement('h3');heading.textContent='この地域に関係する個別史料';$('detail').append(heading);
      for(const record of related){
        const p=document.createElement('p');p.textContent=`${record.source_title}：${record.claim} ${record.limitation}（町丁内の所在・全戸の階層は未照合）`;
        const a=document.createElement('a');a.href=record.source_url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='市の解説を開く ↗';
        $('detail').append(p,a);
      }
    }
    const buildings=catalogRecords.filter(record=>record.group==='registered_historic_buildings' &&
      (name===record.district || name.startsWith(record.district)));
    if(buildings.length){
      const heading=document.createElement('h3');heading.textContent=`同じ現代地区の登録建造物（${buildings.length}件）`;
      const paragraph=document.createElement('p');paragraph.textContent='市の公開一覧にある建物です。建築年代・現代の地区名は、選択中の時代における居住階層や旧境界を証明しません。';
      const list=document.createElement('ul');
      for(const building of buildings){
        const row=document.createElement('li');row.textContent=`${building.name}（市の掲載年代：${building.city_list_construction_period}）`;list.append(row);
      }
      const source=document.createElement('a');source.href=buildings[0].source_url;source.target='_blank';source.rel='noopener noreferrer';source.textContent='市の登録建造物一覧 ↗';
      $('detail').append(heading,paragraph,list,source);
    }
  }
  function renderList(){
    const q=$('search').value.trim().toLocaleLowerCase('ja-JP');
    const items=visible().filter(item=>`${item.name} ${item.area} ${item.note}`.toLocaleLowerCase('ja-JP').includes(q));
    $('count').textContent=`${visible().length}件`;$('list').replaceChildren();
    if(!items.length){$('list').textContent='該当記録なし。この地域・時代は未調査または未収録です。';return;}
    for(const item of items){
      const article=document.createElement('article');article.className='record';article.style.setProperty('--record',model.categories[item.category].color);
      const button=document.createElement('button');button.type='button';
      const strong=document.createElement('strong');strong.textContent=item.name;
      const p=document.createElement('p');p.textContent=`${item.area} · ${item.year}`;
      const badge=document.createElement('span');badge.className='badge';badge.textContent=labels[item.status];
      button.append(strong,p,badge);button.addEventListener('click',()=>{recordDetail(item);map.setView([item.lat,item.lng],Math.max(map.getZoom(),15));$('map').scrollIntoView({block:'center',behavior:'smooth'});});
      article.append(button);$('list').append(article);
    }
  }
  function researchCard(item){
    const article=document.createElement('article');article.className='source-record';
    const heading=document.createElement('strong');heading.textContent=`${item.area}｜${item.classification}`;
    const periodLine=document.createElement('p');periodLine.textContent=`${item.observed_period}｜${item.scope==='household_case'?'個別家の事例':item.scope==='local_industry'?'地域産業':'歴史的背景'}`;
    const claim=document.createElement('p');claim.textContent=item.claim;
    const limit=document.createElement('p');limit.className='source-limit';limit.textContent=`留保：${item.limitation}`;
    const link=document.createElement('a');link.href=item.source_url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=`${item.source_title} ↗`;
    article.append(heading,periodLine,claim,limit,link);return article;
  }
  function renderResearch(){
    const direct=researchRecords.filter(item=>item.period_candidates.includes(period));
    const background=researchRecords.filter(item=>!item.period_candidates.length);
    $('research-count').textContent=`この時代の候補${direct.length}件`;
    $('research-list').replaceChildren(...direct.map(researchCard));
    if(!direct.length)$('research-list').textContent='直接対応する候補は未収録です。';
    $('research-background').replaceChildren(...background.map(researchCard));
    $('background-count').textContent=String(background.length);
  }
  async function loadResearch(){
    try{
      const response=await fetch('research/evidence-2026-12-11.json');
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      const json=await response.json();
      researchRecords=Array.isArray(json.records)?json.records:[];
      renderResearch();
    }catch{$('research-list').textContent='追加資料を読み込めません。';}
  }
  function tenureCard(item){
    const article=document.createElement('article');article.className='tenure-record';
    const heading=document.createElement('strong');heading.textContent=`${item.area}｜${item.subject}`;
    const badge=document.createElement('span');badge.className='catalog-tag';badge.textContent=tenureLabels[item.status]||item.status;
    const time=document.createElement('p');time.textContent=`${item.years}｜${item.relation}`;
    const claim=document.createElement('p');claim.textContent=item.claim;
    const limit=document.createElement('p');limit.className='source-limit';limit.textContent=`未確認：${item.limitation}`;
    const source=document.createElement('a');source.href=item.source_url;source.target='_blank';source.rel='noopener noreferrer';source.textContent=`${item.source_title} ↗`;
    article.append(heading,badge,time,claim,limit,source);return article;
  }
  function renderTenure(){
    const selected=$('tenure-period').value, query=$('tenure-search').value.trim().toLocaleLowerCase('ja-JP');
    const filtered=tenureRecords.filter(item=>(selected==='all'||(selected==='older'?!item.periods.length:item.periods.includes(selected))) &&
      [item.area,item.subject,item.years,item.relation,item.claim,item.limitation].join(' ').toLocaleLowerCase('ja-JP').includes(query));
    $('tenure-count').textContent=`${filtered.length}件を表示。家別、郡統計、組合、新聞見出し、未確認資料を区別しています。`;
    $('tenure-list').replaceChildren(...filtered.map(tenureCard));
    if(!filtered.length)$('tenure-list').textContent='該当する記録はありません。';
    const others=otherFamilyRecords.filter(item=>[item.area,item.name,item.relation].join(' ').toLocaleLowerCase('ja-JP').includes(query));
    $('other-families-count').textContent=`${others.length}件`;
    $('other-families').replaceChildren();
    for(const item of others){
      const article=document.createElement('article');article.className='tenure-record';
      const strong=document.createElement('strong');strong.textContent=`${item.area}｜${item.name}`;
      const p=document.createElement('p');p.textContent=item.relation;
      const a=document.createElement('a');a.href=item.source_url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='市の解説 ↗';
      article.append(strong,p,a);$('other-families').append(article);
    }
  }
  async function loadTenure(){
    try{
      const response=await fetch('research/family-land-tenure-2026-12-12.json?v=4');
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      const json=await response.json();
      tenureRecords=Array.isArray(json.records)?json.records:[];
      otherFamilyRecords=Array.isArray(json.other_family_archives)?json.other_family_archives:[];
      $('tenure-total').textContent=`${tenureRecords.length}件の関係・候補、その他${otherFamilyRecords.length}家の資料`;
      renderTenure();
    }catch{$('tenure-total').textContent='読み込みに失敗';$('tenure-list').textContent='資料を読めませんでした。';}
  }
  function catalogCard(item){
    const article=document.createElement('article');article.className='catalog-record';
    const title=document.createElement('strong');title.textContent=item.name;
    const group=document.createElement('span');group.className='catalog-tag';group.textContent=catalogLabels[item.group]||item.group;
    const facts=document.createElement('p');
    facts.textContent=[item.category,item.kind,item.district&&`現代の地区：${item.district}`,
      item.area&&`掲載地域：${item.area}`,item.city_list_construction_period&&`市の掲載年代：${item.city_list_construction_period}`,
      item.published_exhibit_or_trade,item.pdf_page&&`市の地図 p.${item.pdf_page}`].filter(Boolean).join(' · ');
    const review=document.createElement('p');review.className='catalog-review';
    review.textContent=`確認状況：${reviewLabels[item.review_state]||'未照合'}。歴史的な居住境界・個々の居住階層は未確認。`;
    const source=document.createElement('a');source.href=item.source_url;source.target='_blank';source.rel='noopener noreferrer';source.textContent='公式資料 ↗';
    article.append(title,group,facts,review,source);return article;
  }
  function renderCatalog(){
    if(!$('catalog').open || !catalogRecords.length)return;
    const type=$('catalog-type').value;
    const query=$('catalog-search').value.trim().toLocaleLowerCase('ja-JP');
    const filtered=catalogRecords.filter(item=>(type==='all'||item.group===type) &&
      [item.name,item.category,item.kind,item.district,item.area,item.city_list_construction_period,
        item.published_exhibit_or_trade].filter(Boolean).join(' ').toLocaleLowerCase('ja-JP').includes(query));
    $('catalog-count').textContent=`${filtered.length}件中${Math.min(catalogLimit,filtered.length)}件を表示`;
    const fragment=document.createDocumentFragment();
    for(const item of filtered.slice(0,catalogLimit))fragment.append(catalogCard(item));
    $('catalog-list').replaceChildren(fragment);
    if(!filtered.length)$('catalog-list').textContent='該当なし。検索語や種類を変更してください。';
    $('catalog-more').hidden=catalogLimit>=filtered.length;
  }
  async function loadCatalog(){
    if(catalogLoading||catalogRecords.length)return;
    catalogLoading=true;
    try{
      const response=await fetch('research/facility-survey-index-2026-12-11.json');
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      const json=await response.json();
      catalogRecords=Object.entries(json.collections||{}).flatMap(([group,items])=>
        Array.isArray(items)?items.map(item=>({...item,group})):[]);
      if(!catalogRecords.length)throw Error('empty index');
      $('catalog-total').textContent=`${catalogRecords.length}項目・6分類`;
      renderCatalog();
    }catch{
      $('catalog-total').textContent='読み込みに失敗';
      $('catalog-count').textContent='調査台帳を読めませんでした。閉じて開き直すと再試行します。';
    }finally{catalogLoading=false;}
  }
  function style(feature){
    const item=classify(feature), category=item?item.category:'unknown';
    return {color:'#f3f6eb',weight:1.35,opacity:.85,fillColor:model.categories[category].color,
      fillOpacity:category==='unknown'?.08:Number($('opacity').value)/100,
      className:item&&mode==='forecast'?'hypothesis-region':'evidence-region'};
  }
  function renderMap(){
    if(!map)return;
    if(townLayer)townLayer.eachLayer(shape=>{shape.setStyle(style(shape.feature));shape.setTooltipContent(`${shape.feature.properties.S_NAME||'名称未収録'}｜${mode==='evidence'?'史料':'予想'}`);});
    $('map-key-title').textContent=mode==='evidence'?'史料で言及された地区':'居住・生業の予想';
    $('map-key-note').textContent=mode==='evidence'?'灰色＝未調査・未収録':'全域を表示・複合区分も予想';
    updateMapCaution();
    renderList();renderResearch();
    if(townError)status('市域の境界データを読み込めません。再読み込みしてください。');
    else if(!features.length)status('市域の境界データを読み込んでいます…');
    else status(`${periods[period]}・${mode==='evidence'?'史料':'予想分布'}：現代の町丁${features.length}面を表示。歴史的な区画線は未復元です。`);
  }
  function updateMapCaution(){
    $('map-caution').textContent=`${mode==='evidence'?'史料':'予想'}｜輪郭は2020年の現代境界・歴史的境界ではありません${photoFallback?'｜写真の欠けた部分は広域写真で補完':''}`;
  }
  // TopoJSON arcs share edge coordinates, avoiding visible seams at high zoom.
  function topologyFeatures(topology, objectName){
    const arcCache=new Map(), object=topology.objects[objectName];
    if(!object)throw Error('missing TopoJSON object: '+objectName);
    const decode=index=>{
      const reverse=index<0,id=reverse?~index:index;
      if(!arcCache.has(id)){
        const raw=topology.arcs[id];let x=0,y=0;
        arcCache.set(id,raw.map(p=>{if(topology.transform){x+=p[0];y+=p[1];return [x*topology.transform.scale[0]+topology.transform.translate[0],y*topology.transform.scale[1]+topology.transform.translate[1]];}return p;}));
      }
      const points=arcCache.get(id);return reverse?[...points].reverse():points;
    };
    const ring=ids=>ids.flatMap((id,i)=>i?decode(id).slice(1):decode(id));
    return (object.geometries||[object]).filter(g=>g.type==='Polygon'||g.type==='MultiPolygon').map(g=>({type:'Feature',properties:g.properties||{},geometry:{type:g.type,coordinates:g.type==='Polygon'?g.arcs.map(ring):g.arcs.map(poly=>poly.map(ring))}}));
  }
  async function loadBoundaries(){
    try{
      const response=await fetch('boundaries/odawara-2020.topojson');
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      const topology=await response.json();
      const towns=topologyFeatures(topology,'town'), city=topologyFeatures(topology,'city');
      if(towns.length<100||city.length!==1)throw Error('city or town geometry missing');
      features=towns;cityGeometry=city[0].geometry;townError=false;
      if(townLayer)townLayer.remove();if(cityLayer)cityLayer.remove();
      cityLayer=L.geoJSON({type:'FeatureCollection',features:city},{style:{color:'#f4f7ef',weight:2.3,opacity:.85,fillColor:model.categories.unknown.color,fillOpacity:.04},interactive:false}).addTo(map);
      townLayer=L.geoJSON({type:'FeatureCollection',features:towns},{style,onEachFeature:(feature,shape)=>{
        shape.options.bubblingMouseEvents=false;
        shape.bindTooltip(`${feature.properties.S_NAME||'名称未収録'}｜${mode==='evidence'?'史料':'予想'}`);
        shape.on('click',event=>{L.DomEvent.stopPropagation(event.originalEvent);zoneDetail(feature);});
      }}).addTo(map);
      tiles?.getContainer()?.querySelectorAll('img[data-photo-tile-x]').forEach(tile=>{
        const coords={z:+tile.dataset.photoTileZ,x:+tile.dataset.photoTileX,y:+tile.dataset.photoTileY};
        if(tile.complete && tile.naturalWidth)clipPhotoToCoast(tile,coords);
        else tile.addEventListener('load',()=>clipPhotoToCoast(tile,coords),{once:true});
      });
      renderMap();
      scheduleMapRefresh();
    }catch(error){townError=true;status(`市域境界を読めません：${error.message}。再読み込みしてください。`);}
  }
  // Some successfully fetched GSI JPEGs have opaque black no-data sea pixels.
  // Make only those pixels transparent, so the wider-area photograph beneath
  // shows through without hiding an entire tile of valid land imagery.
  function clearPhotoNoData(tile){
    if(tile.dataset.photoProcessed)return false;
    tile.dataset.photoProcessed='true';
    try{
      const canvas=document.createElement('canvas');
      canvas.width=tile.naturalWidth;canvas.height=tile.naturalHeight;
      const context=canvas.getContext('2d',{willReadFrequently:true});
      context.drawImage(tile,0,0);
      const image=context.getImageData(0,0,canvas.width,canvas.height);
      const pixels=image.data;
      let dark=0;
      for(let i=0;i<pixels.length;i+=32){
        if(Math.max(pixels[i],pixels[i+1],pixels[i+2])<20)dark++;
      }
      if(dark<Math.ceil(pixels.length/32*.025))return false;
      for(let i=0;i<pixels.length;i+=4){
        const brightest=Math.max(pixels[i],pixels[i+1],pixels[i+2]);
        if(brightest<20)pixels[i+3]=0;
        else if(brightest<32)pixels[i+3]=Math.round((brightest-20)*255/12);
      }
      context.putImageData(image,0,0);
      tile.src=canvas.toDataURL('image/png');
      photoFallback=true;updateMapCaution();
      return true;
    }catch(error){
      // An image host without CORS cannot be inspected; the photo still loads.
      console.warn('写真の欠損ピクセルを処理できませんでした',error);
      return false;
    }
  }
  // The detailed photographs end in sea areas with square-edged no-data tiles.
  // Blend them into the continuous wide-area photograph at the modern coastline.
  function clipPhotoToCoast(tile,coords){
    if(!cityGeometry || coords.z<14 || tile.dataset.coastProcessed)return;
    const ring=(cityGeometry.type==='MultiPolygon'?cityGeometry.coordinates[0]:cityGeometry.coordinates)[0];
    const west=map.unproject(L.point(coords.x*256,coords.y*256),coords.z).lng;
    const east=map.unproject(L.point((coords.x+1)*256,coords.y*256),coords.z).lng;
    const segments=[];
    for(let i=1;i<ring.length;i++){
      const a=ring[i-1],b=ring[i];
      if(Math.min(a[0],b[0])<=east && Math.max(a[0],b[0])>=west)segments.push([a,b]);
    }
    if(!segments.length){tile.dataset.coastProcessed='true';return;}
    const edge=new Float32Array(256);
    let coastal=false, entirelySea=true;
    for(let x=0;x<256;x++){
      const lng=map.unproject(L.point((coords.x*256)+x+.5,coords.y*256),coords.z).lng;
      let south=Infinity;
      for(const [a,b] of segments){
        if((a[0]<=lng && b[0]>lng)||(b[0]<=lng && a[0]>lng)){
          south=Math.min(south,a[1]+(lng-a[0])*(b[1]-a[1])/(b[0]-a[0]));
        }
      }
      edge[x]=Number.isFinite(south)?map.project([south,lng],coords.z).y-coords.y*256:Infinity;
      if(edge[x]<256)coastal=true;
      if(edge[x]>0)entirelySea=false;
    }
    if(!coastal){tile.dataset.coastProcessed='true';return;}
    if(entirelySea){tile.classList.add('photo-tile-missing');tile.dataset.coastProcessed='true';photoFallback=true;updateMapCaution();return;}
    try{
      const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
      const context=canvas.getContext('2d',{willReadFrequently:true});
      context.drawImage(tile,0,0,256,256);
      const image=context.getImageData(0,0,256,256),pixels=image.data;
      for(let x=0;x<256;x++){
        for(let y=Math.max(0,Math.floor(edge[x]-2));y<256;y++){
          const index=(y*256+x)*4;
          pixels[index+3]=Math.round(pixels[index+3]*Math.max(0,Math.min(1,(edge[x]-y)/2)));
        }
      }
      context.putImageData(image,0,0);
      tile.src=canvas.toDataURL('image/png');
      tile.dataset.coastProcessed='true';
      photoFallback=true;updateMapCaution();
    }catch(error){console.warn('海岸部の写真を処理できませんでした',error);}
  }
  function setTiles(){
    if(tiles)map.removeLayer(tiles);
    if(fallbackTiles)map.removeLayer(fallbackTiles);
    if(baseTiles)map.removeLayer(baseTiles);
    const photo=$('basemap').value==='photo';
    photoFallback=false;updateMapCaution();
    const standard='https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png';
    const aerial='https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg';
    const options={minZoom:5,maxZoom:19,maxNativeZoom:18,updateWhenIdle:false,keepBuffer:3,attribution:'出典：<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener noreferrer">国土地理院・地理院タイル</a>'};
    // The zoom-13 imagery covers sea and coast more consistently. Keep it under
    // detailed photos so missing tiles and transparent no-data pixels stay photographic.
    baseTiles=photo?L.tileLayer(standard,options).addTo(map):null;
    fallbackTiles=photo?L.tileLayer(aerial,{...options,maxNativeZoom:13}).addTo(map):null;
    tiles=L.tileLayer(photo?aerial:standard,photo?{...options,crossOrigin:true}:options).addTo(map);
    if(baseTiles)baseTiles.bringToBack();
    if(photo)tiles.on('tileload',event=>{
      const tile=event.tile;
      tile.dataset.photoTileZ=event.coords.z;
      tile.dataset.photoTileX=event.coords.x;
      tile.dataset.photoTileY=event.coords.y;
      if(clearPhotoNoData(tile))tile.addEventListener('load',()=>clipPhotoToCoast(tile,event.coords),{once:true});
      else clipPhotoToCoast(tile,event.coords);
    });
    tiles.on('tileerror',event=>{
      if(photo){
        event.tile.classList.add('photo-tile-missing');
        photoFallback=true;updateMapCaution();
      }else status('標準地図の一部を取得できません。通信環境を確認してください。');
    });
    if(baseTiles)baseTiles.on('tileerror',()=>status('背景地図の一部を取得できません。通信環境を確認してください。'));
  }
  $('periods').addEventListener('click',event=>{
    const button=event.target.closest('button[data-period]');if(!button)return;
    period=button.dataset.period;
    for(const b of $('periods').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
    renderMap();
  });
  $('modes').addEventListener('click',event=>{
    const button=event.target.closest('button[data-mode]');if(!button)return;
    mode=button.dataset.mode;
    for(const b of $('modes').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
    renderMap();
  });
  $('search').addEventListener('input',renderList);
  $('tenure-period').addEventListener('change',renderTenure);
  $('tenure-search').addEventListener('input',renderTenure);
  $('catalog').addEventListener('toggle',()=>{if($('catalog').open){if(catalogRecords.length)renderCatalog();else loadCatalog();}});
  $('catalog-type').addEventListener('change',()=>{catalogLimit=25;renderCatalog();});
  $('catalog-search').addEventListener('input',()=>{catalogLimit=25;renderCatalog();});
  $('catalog-more').addEventListener('click',()=>{catalogLimit+=25;renderCatalog();});
  $('opacity').addEventListener('input',renderMap);
  $('basemap').addEventListener('change',()=>{if(map){setTiles();scheduleMapRefresh();}});
  $('reset').addEventListener('click',()=>{if(cityLayer)map.fitBounds(cityLayer.getBounds(),{padding:[12,12]});});
  $('retry-boundaries').addEventListener('click',loadBoundaries);
  if(!window.L){status('地図ライブラリを読み込めませんでした。通信可能なSafariで再読み込みしてください。');return;}
  map=L.map('map',{touchZoom:true,dragging:true,zoomControl:true,scrollWheelZoom:true,tap:false,preferCanvas:true}).setView([35.252,139.159],13);
  map.on('click',()=>detail('市域外または未判定の地点',['小田原市内は現代の町丁・字境界に沿って着色しています。灰色は未調査・複合・判定困難です。']));
  if(window.ResizeObserver){mapResizeObserver=new ResizeObserver(scheduleMapRefresh);mapResizeObserver.observe($('map'));}
  window.visualViewport?.addEventListener('resize',scheduleMapRefresh);
  window.addEventListener('resize',scheduleMapRefresh);
  window.addEventListener('orientationchange',()=>setTimeout(scheduleMapRefresh,250));
  window.addEventListener('pageshow',scheduleMapRefresh);
  window.addEventListener('load',scheduleMapRefresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleMapRefresh();});
  setTiles();renderMap();loadBoundaries();loadResearch();loadTenure();loadCatalog();
})();
