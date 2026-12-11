(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const model = window.ODAWARA_MODEL;
  const records = window.ODAWARA_DATA || [];
  const periods = {edo:'江戸末期',meiji:'明治',taisho:'大正',showa:'昭和初期'};
  const labels = {confirmed:'史料で事例を確認・位置は概略',inferred:'地域史で確認・地点は推定'};
  let period = 'edo', mode = 'evidence';
  let map, tiles, cityLayer, townLayer, markerLayer, features = [], townError = false;
  const status = message => { $('status').textContent = message; };
  const visible = () => records.filter(item => item.periods.includes(period));
  function detail(title, lines, source) {
    const panel=$('detail');panel.replaceChildren();
    const h=document.createElement('h2');h.textContent=title;panel.append(h);
    for(const line of lines){const p=document.createElement('p');p.textContent=line;panel.append(p);}
    if(source){const a=document.createElement('a');a.href=source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='根拠・参考資料を開く ↗';panel.append(a);}
  }
  function recordDetail(item){
    detail(item.name,[`${item.area} ｜ ${item.year} ｜ ${labels[item.status]}`,item.note,'四角は概略地点です。周辺全戸の職業や階層を示しません。'],item.source);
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
  function style(feature){
    const item=classify(feature), category=item?item.category:'unknown';
    return {color:'#f3f6eb',weight:1.65,opacity:.93,fillColor:model.categories[category].color,
      fillOpacity:Number($('opacity').value)/100,className:item&&mode==='forecast'?'hypothesis-region':'evidence-region'};
  }
  function renderMap(){
    if(!map)return;
    if(townLayer)townLayer.eachLayer(shape=>{shape.setStyle(style(shape.feature));shape.setTooltipContent(`${shape.feature.properties.S_NAME||'名称未収録'}｜${mode==='evidence'?'史料':'予想'}`);});
    markerLayer.clearLayers();
    for(const item of visible()){
      const color=model.categories[item.category].color, cls=item.status==='inferred'?'place-marker estimated':'place-marker';
      const shape=L.marker([item.lat,item.lng],{icon:L.divIcon({className:'',html:`<span class="${cls}" style="--marker:${color}"></span>`,iconSize:[25,25],iconAnchor:[12,12]})}).addTo(markerLayer);
      shape.bindTooltip(item.name);shape.on('click',()=>recordDetail(item));
    }
    $('map-key-title').textContent=mode==='evidence'?'史料で言及された地区':'居住・生業の予想';
    $('map-key-note').textContent=mode==='evidence'?'灰色＝未調査・未収録':'全域を表示・複合区分も予想';
    $('map-caution').textContent=`${mode==='evidence'?'史料':'予想'}｜輪郭は2020年の現代境界・歴史的境界ではありません`;
    renderList();
    if(townError)status('市域の境界データを読み込めません。再読み込みしてください。');
    else if(!features.length)status('市域の境界データを読み込んでいます…');
    else status(`${periods[period]}・${mode==='evidence'?'史料':'予想分布'}：小田原市全域を${features.length}面で表示。白い線は2020年の町丁境界です。`);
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
      features=towns;townError=false;
      if(townLayer)townLayer.remove();if(cityLayer)cityLayer.remove();
      cityLayer=L.geoJSON({type:'FeatureCollection',features:city},{style:{color:'#f4f7ef',weight:3.3,opacity:1,fillColor:model.categories.unknown.color,fillOpacity:.62},interactive:false}).addTo(map);
      townLayer=L.geoJSON({type:'FeatureCollection',features:towns},{style,onEachFeature:(feature,shape)=>{
        shape.options.bubblingMouseEvents=false;
        shape.bindTooltip(`${feature.properties.S_NAME||'名称未収録'}｜${mode==='evidence'?'史料':'予想'}`);
        shape.on('click',event=>{L.DomEvent.stopPropagation(event.originalEvent);zoneDetail(feature);});
      }}).addTo(map);
      renderMap();
    }catch(error){townError=true;status(`市域境界を読めません：${error.message}。再読み込みしてください。`);}
  }
  function setTiles(){
    if(tiles)map.removeLayer(tiles);
    const photo=$('basemap').value==='photo';
    const url=`https://cyberjapandata.gsi.go.jp/xyz/${photo?'seamlessphoto':'std'}/{z}/{x}/{y}.${photo?'jpg':'png'}`;
    tiles=L.tileLayer(url,{minZoom:5,maxZoom:19,maxNativeZoom:18,attribution:'出典：<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener noreferrer">国土地理院・地理院タイル</a>'}).addTo(map);
    tiles.bringToBack();
    tiles.on('tileerror',()=>status('背景地図の一部を取得できません。通信環境を確認して切り替えてください。'));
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
  $('opacity').addEventListener('input',renderMap);
  $('basemap').addEventListener('change',()=>{if(map)setTiles();});
  $('reset').addEventListener('click',()=>{if(cityLayer)map.fitBounds(cityLayer.getBounds(),{padding:[12,12]});});
  $('retry-boundaries').addEventListener('click',loadBoundaries);
  if(!window.L){status('地図ライブラリを読み込めませんでした。通信可能なSafariで再読み込みしてください。');return;}
  map=L.map('map',{touchZoom:true,dragging:true,zoomControl:true,scrollWheelZoom:true,tap:false}).setView([35.252,139.159],13);
  map.on('click',()=>detail('市域外または未判定の地点',['小田原市内は現代の町丁・字境界に沿って着色しています。灰色は未調査・複合・判定困難です。']));
  setTiles();markerLayer=L.layerGroup().addTo(map);renderMap();loadBoundaries();
})();
