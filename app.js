(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const colors = {ruler:'#9754ae',samurai:'#3b72c7',villa:'#c36a91',merchant:'#e8934d','farmer-wealthy':'#cfad50',farmer:'#6ca16f',fisher:'#3aabc0'};
  const labels = {confirmed:'史料で事例を確認・位置は概略',inferred:'地域史で確認・地点は推定'};
  const periods = {edo:'江戸末期',meiji:'明治',taisho:'大正',showa:'昭和初期'};
  const bounds = [[35.185,139.085],[35.345,139.245]];
  const records = window.ODAWARA_DATA || [];
  const zones = window.ODAWARA_ZONES || [];
  let period = 'edo';
  let map, markers, zoneLayer, tiles, townLayer, towns, townError = false;
  const status = message => { $('status').textContent = message; };
  const zoneRecords = () => zones.filter(item => item.periods.includes(period));
  const visible = () => records.filter(item => item.periods.includes(period));

  function detail(title, lines, source) {
    const panel = $('detail'); panel.replaceChildren();
    const h = document.createElement('h2'); h.textContent = title; panel.append(h);
    for (const line of lines) { const p=document.createElement('p');p.textContent=line;panel.append(p); }
    if (source) { const a=document.createElement('a');a.href=source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='根拠史料を開く ↗';panel.append(a); }
  }
  function renderRecordDetail(item) {
    detail(item.name,[`${item.area} ｜ ${item.year} ｜ ${labels[item.status]}`,item.note,'四角は個別事例の概略地点です。色付きの面の輪郭は正確な歴史的境界ではありません。'],item.source);
  }
  function renderZoneDetail(item) {
    detail(item.name,[`${periods[period]} ｜ ${item.date} ｜ ${item.boundary}`,item.note,'着色範囲は現在の地図上で作図した調査用の概略です。個々の土地・世帯の身分、所有、職業を判定しません。'],item.source);
  }
  function renderList() {
    const q = $('search').value.trim().toLocaleLowerCase('ja-JP');
    const items = visible().filter(item => `${item.name} ${item.area} ${item.note}`.toLocaleLowerCase('ja-JP').includes(q));
    $('count').textContent=`${visible().length}件`;
    $('list').replaceChildren();
    if (!items.length) { $('list').textContent='該当記録なし。この地域・時代は未調査または未収録です。';return; }
    for (const item of items) {
      const article=document.createElement('article');article.className='record';article.style.setProperty('--record',colors[item.category]);
      const button=document.createElement('button');button.type='button';
      const strong=document.createElement('strong');strong.textContent=item.name;
      const p=document.createElement('p');p.textContent=`${item.area} · ${item.year}`;
      const badge=document.createElement('span');badge.className='badge';badge.textContent=labels[item.status];
      button.append(strong,p,badge);button.addEventListener('click',()=>{renderRecordDetail(item);if(map){map.setView([item.lat,item.lng],Math.max(map.getZoom(),15));$('map').scrollIntoView({block:'center',behavior:'smooth'});}});
      article.append(button);$('list').append(article);
    }
  }
  function renderStatus() {
    const n=zoneRecords().length;
    status(`${periods[period]}：${$('zones').checked?n+'つの色付き概略エリアを表示':'色付きエリアは非表示'}。個別事例${visible().length}件。線は測量済みの歴史的境界ではありません。${townError?' 町丁境界の取得に失敗しました。':''}`);
  }
  function renderMap() {
    if(!map)return;
    zoneLayer.clearLayers(); markers.clearLayers();
    if($('zones').checked)for(const item of zoneRecords()) {
      const color=colors[item.category];
      L.polygon(item.coordinates,{color:'#f8faf4',weight:5,opacity:.94,fill:false,interactive:false,className:'zone-halo'}).addTo(zoneLayer);
      const shape=L.polygon(item.coordinates,{color,weight:2.6,opacity:1,fillColor:color,fillOpacity:Number($('opacity').value)/100,className:'era-zone',bubblingMouseEvents:false}).addTo(zoneLayer);
      shape.bindTooltip(`${item.name}｜概略復元`);
      shape.on('click',event=>{L.DomEvent.stopPropagation(event.originalEvent);renderZoneDetail(item);});
    }
    for(const item of visible()) {
      const color=colors[item.category];
      const cls=item.status==='inferred'?'place-marker estimated':'place-marker';
      const shape=L.marker([item.lat,item.lng],{icon:L.divIcon({className:'',html:`<span class="${cls}" style="--marker:${color}"></span>`,iconSize:[25,25],iconAnchor:[12,12]})}).addTo(markers);
      shape.bindTooltip(item.name);shape.on('click',()=>renderRecordDetail(item));
    }
    zoneLayer.eachLayer(shape=>shape.bringToFront());renderList();renderStatus();
  }
  // CODH 2020 town polygons are only an optional present-day reference layer.
  function topologyFeatures(topology) {
    const arcCache=new Map();
    const decode=index=>{
      const reverse=index<0,id=reverse?~index:index;
      if(!arcCache.has(id)){
        const raw=topology.arcs[id];let x=0,y=0;
        arcCache.set(id,raw.map(p=>{if(topology.transform){x+=p[0];y+=p[1];return [x*topology.transform.scale[0]+topology.transform.translate[0],y*topology.transform.scale[1]+topology.transform.translate[1]];}return p;}));
      }
      const points=arcCache.get(id);return reverse?[...points].reverse():points;
    };
    const ring=ids=>ids.flatMap((id,i)=>i?decode(id).slice(1):decode(id));
    return Object.values(topology.objects).flatMap(object=>object.geometries||[object]).filter(g=>g.type==='Polygon'||g.type==='MultiPolygon').map(g=>({type:'Feature',properties:g.properties||{},geometry:{type:g.type,coordinates:g.type==='Polygon'?g.arcs.map(ring):g.arcs.map(poly=>poly.map(ring))}}));
  }
  function showTowns() {
    if(townLayer){townLayer.remove();townLayer=null;}
    if(!towns||!$('towns').checked)return;
    townLayer=L.geoJSON(towns,{style:()=>({className:'town-boundary',color:$('basemap').value==='photo'?'#f4faf7':'#36545f',weight:1.5,opacity:.83,fillOpacity:0}),onEachFeature:(feature,shape)=>{
      shape.options.bubblingMouseEvents=false;
      const name=feature.properties.S_NAME||'名称未収録';
      shape.bindTooltip(`${name}（2020年の町丁・字）`);
      shape.on('click',event=>{L.DomEvent.stopPropagation(event.originalEvent);detail(`${name}｜2020年の町丁・字`,['この細い線は現代の国勢調査境界です。太い色付きの輪郭は歴史資料に基づく概略エリアで、両者は同じ年代の境界ではありません。']);});
    }}).addTo(map);
    townLayer.bringToBack();if(tiles)tiles.bringToBack();if(zoneLayer)zoneLayer.eachLayer(shape=>shape.bringToFront());
  }
  async function loadTowns(){
    try{
      const response=await fetch('https://geoshape.ex.nii.ac.jp/ka/topojson/2020/14/r2ka14206.topojson');
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      const data=await response.json();const features=data.type==='Topology'?topologyFeatures(data):data.features;
      if(!Array.isArray(features)||features.length<100)throw Error('境界件数不足');
      towns={type:'FeatureCollection',features};townError=false;showTowns();renderStatus();
    }catch{townError=true;renderStatus();}
  }
  function setTiles(){
    if(tiles)map.removeLayer(tiles);
    const photo=$('basemap').value==='photo';
    const url=`https://cyberjapandata.gsi.go.jp/xyz/${photo?'seamlessphoto':'std'}/{z}/{x}/{y}.${photo?'jpg':'png'}`;
    tiles=L.tileLayer(url,{minZoom:5,maxZoom:19,maxNativeZoom:18,attribution:'出典：<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener noreferrer">国土地理院・地理院タイル</a>'}).addTo(map);
    tiles.bringToBack();showTowns();
    tiles.on('tileerror',()=>status('背景地図の一部を取得できません。通信環境を確認して切り替えてください。'));
  }
  $('periods').addEventListener('click',event=>{
    const button=event.target.closest('button[data-period]');if(!button)return;
    period=button.dataset.period;
    for(const b of $('periods').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
    renderMap();
  });
  $('search').addEventListener('input',renderList);
  $('opacity').addEventListener('input',renderMap);
  $('zones').addEventListener('change',renderMap);
  $('towns').addEventListener('change',()=>{if($('towns').checked&&!towns)loadTowns();else showTowns();});
  $('retry-towns').addEventListener('click',loadTowns);
  $('town-file').addEventListener('change',async event=>{try{const obj=JSON.parse(await event.target.files[0].text());const features=obj.type==='Topology'?topologyFeatures(obj):obj.features;if(!Array.isArray(features)||features.length<100)throw Error();towns={type:'FeatureCollection',features};townError=false;$('towns').checked=true;showTowns();renderStatus();}catch{status('境界ファイルを読み込めませんでした。小田原市のTopoJSONを選んでください。');}});
  $('basemap').addEventListener('change',()=>{if(map)setTiles();});
  $('reset').addEventListener('click',()=>{if(map)map.fitBounds(bounds,{padding:[12,12]});});
  if(!window.L){status('地図ライブラリを読み込めませんでした。通信可能なSafariで再読み込みしてください。');renderList();return;}
  map=L.map('map',{touchZoom:true,dragging:true,zoomControl:true,scrollWheelZoom:true,tap:false}).setView([35.252,139.159],13);
  map.on('click',()=>detail('この地点は未調査・未収録',['色のない場所や面の外について、この時代の居住者の身分・生業を判定していません。']));
  setTiles();zoneLayer=L.layerGroup().addTo(map);markers=L.layerGroup().addTo(map);renderMap();
})();
