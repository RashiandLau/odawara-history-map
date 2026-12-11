(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const colors = {ruler:'#a985d9',samurai:'#6f9cdd',villa:'#db88a7',merchant:'#f0ab54','farmer-wealthy':'#dbce74',farmer:'#76bb83',fisher:'#57b9c6'};
  const labels = {confirmed:'史料で事例を確認・位置は概略',inferred:'地域史で確認・地点は推定'};
  const bounds = [[35.185,139.085],[35.345,139.245]];
  const records = window.ODAWARA_DATA || [];
  let period = 'edo';
  let map, layer, tiles, townLayer, towns;
  const status = message => { $('status').textContent = message; };
  function renderDetail(item) {
    const panel = $('detail');
    panel.replaceChildren();
    const h = document.createElement('h2'); h.textContent = item.name;
    const meta = document.createElement('p'); meta.textContent = `${item.area} ｜ ${item.year} ｜ ${labels[item.status]}`;
    const body = document.createElement('p'); body.textContent = item.note;
    const source = document.createElement('a'); source.href = item.source; source.target='_blank'; source.rel='noopener noreferrer'; source.textContent='小田原市などの根拠史料を開く ↗';
    const precision = document.createElement('small'); precision.textContent='  · 四角は地区・施設付近の概略位置です。町丁の実線は2020年の境界であり、この事例の敷地や歴史上の階層境界を示しません。';
    panel.append(h,meta,body,source,precision);
  }
  function visible() {return records.filter(item => item.periods.includes(period));}
  function renderList() {
    const q = $('search').value.trim().toLocaleLowerCase('ja-JP');
    const items = visible().filter(item => `${item.name} ${item.area} ${item.note}`.toLocaleLowerCase('ja-JP').includes(q));
    $('count').textContent=`${visible().length}件`;
    $('list').replaceChildren();
    if (!items.length) {$('list').textContent='該当記録なし。この地域・時代は未調査または未収録です。'; return;}
    for (const item of items) {
      const article=document.createElement('article'); article.className='record'; article.style.setProperty('--record',colors[item.category]);
      const button=document.createElement('button'); button.type='button';
      const strong=document.createElement('strong'); strong.textContent=item.name;
      const paragraph=document.createElement('p'); paragraph.textContent=`${item.area} · ${item.year}`;
      const badge=document.createElement('span'); badge.className='badge'; badge.textContent=labels[item.status];
      button.append(strong,paragraph,badge); button.addEventListener('click',()=>{renderDetail(item);if(map){map.setView([item.lat,item.lng],Math.max(map.getZoom(),15));$('map').scrollIntoView({block:'center',behavior:'smooth'});}});
      article.append(button);$('list').append(article);
    }
  }
  function renderMap() {
    if (!map) return;
    layer.clearLayers();
    for(const item of visible()) {
      const color=colors[item.category];
      const cls=item.status==='inferred'?'place-marker estimated':'place-marker';
      const shape=L.marker([item.lat,item.lng],{icon:L.divIcon({className:'',html:`<span class="${cls}" style="--marker:${color}"></span>`,iconSize:[28,28],iconAnchor:[14,14]})}).addTo(layer);
      shape.bindTooltip(item.name);
      shape.on('click',()=>renderDetail(item));
    }
    renderList();
    status(`${visible().length}件を表示。四角は事例、実線は2020年の町丁境界。歴史的な階層境界は未復元。`);
  }
  // CODH's 2020 census TopoJSON uses unquantized arcs. Support quantized arcs too.
  function topologyFeatures(topology) {
    const arcCache=new Map();
    const decode=index=>{
      const reverse=index<0, id=reverse?~index:index;
      if(!arcCache.has(id)) {
        const raw=topology.arcs[id]; let x=0,y=0;
        arcCache.set(id,raw.map(p=>{
          if(topology.transform){x+=p[0];y+=p[1];return [x*topology.transform.scale[0]+topology.transform.translate[0],y*topology.transform.scale[1]+topology.transform.translate[1]];}
          return p;
        }));
      }
      const points=arcCache.get(id);return reverse?[...points].reverse():points;
    };
    const ring=ids=>ids.flatMap((id,i)=>i?decode(id).slice(1):decode(id));
    return Object.values(topology.objects).flatMap(object=>object.geometries||[object]).filter(g=>g.type==='Polygon'||g.type==='MultiPolygon').map(g=>({type:'Feature',properties:g.properties||{},geometry:{type:g.type,coordinates:g.type==='Polygon'?g.arcs.map(ring):g.arcs.map(poly=>poly.map(ring))}}));
  }
  function showTowns() {
    if(townLayer){townLayer.remove();townLayer=null;}
    if(!towns||!$('towns').checked)return;
    townLayer=L.geoJSON(towns,{style:()=>({className:'town-boundary',color:$('basemap').value==='photo'?'#fff8df':'#32636c',weight:$('basemap').value==='photo'?1.8:1.5,opacity:Number($('opacity').value)/100,fillColor:'transparent',fillOpacity:0.01}),onEachFeature:(feature,shape)=>{
      shape.options.bubblingMouseEvents=false;
      const name=feature.properties.S_NAME||'名称未収録';
      shape.bindTooltip(`${name}（2020年の町丁・字）`);
      shape.on('click',event=>{L.DomEvent.stopPropagation(event.originalEvent);const panel=$('detail');panel.replaceChildren();const h=document.createElement('h2');h.textContent=`${name}｜2020年の町丁・字`;const p=document.createElement('p');p.textContent='この実線は現代の国勢調査の境界です。この時代の身分・生業や屋敷の境界は表しません。色付きの四角をタップして史料事例を確認できます。';panel.append(h,p);});
    }}).addTo(map);
    townLayer.bringToBack();if(tiles)tiles.bringToBack();
  }
  async function loadTowns(){
    try {
      const response=await fetch('https://geoshape.ex.nii.ac.jp/ka/topojson/2020/14/r2ka14206.topojson');
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      const data=await response.json();
      const features=data.type==='Topology'?topologyFeatures(data):data.features;
      if(!Array.isArray(features)||features.length<100)throw Error('境界の件数が不足');
      towns={type:'FeatureCollection',features};showTowns();
      status(`2020年の町丁・字境界 ${new Set(features.map(f=>f.properties.KEY_CODE)).size}地域を実線で表示。史料事例は${visible().length}件。歴史上の境界ではありません。`);
    } catch(error) {status('町丁境界を取得できませんでした。境界データの再読込またはファイル読込をご利用ください。');}
  }
  function setTiles() {
    if(tiles) map.removeLayer(tiles);
    const photo=$('basemap').value==='photo';
    const url=`https://cyberjapandata.gsi.go.jp/xyz/${photo?'seamlessphoto':'std'}/{z}/{x}/{y}.${photo?'jpg':'png'}`;
    tiles=L.tileLayer(url,{minZoom:5,maxZoom:19,maxNativeZoom:18,attribution:'出典：<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener noreferrer">国土地理院・地理院タイル</a>'}).addTo(map);
    tiles.bringToBack();
    showTowns();
    tiles.on('tileerror',()=>status('地図の一部を取得できません。通信環境を確認し、背景地図を切り替えてください。'));
  }
  $('periods').addEventListener('click',event=>{
    const button=event.target.closest('button[data-period]');if(!button)return;
    period=button.dataset.period;
    for(const b of $('periods').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
    renderMap();
  });
  $('search').addEventListener('input',renderList);
  $('opacity').addEventListener('input',showTowns);
  $('towns').addEventListener('change',showTowns);
  $('retry-towns').addEventListener('click',loadTowns);
  $('town-file').addEventListener('change',async event=>{try{const obj=JSON.parse(await event.target.files[0].text());const features=obj.type==='Topology'?topologyFeatures(obj):obj.features;if(!Array.isArray(features)||features.length<100)throw Error();towns={type:'FeatureCollection',features};showTowns();status(`町丁・字境界 ${new Set(features.map(f=>f.properties.KEY_CODE)).size}地域を実線で表示。歴史上の境界ではありません。`);}catch{status('町丁境界ファイルを読み込めませんでした。小田原市のTopoJSONを選んでください。');}});
  $('basemap').addEventListener('change',()=>{if(map)setTiles();});
  $('reset').addEventListener('click',()=>{if(map)map.fitBounds(bounds,{padding:[12,12]});});
  if (!window.L) {status('地図ライブラリを読み込めませんでした。通信可能なSafariで再読み込みしてください。'); renderList();return;}
  map=L.map('map',{touchZoom:true,dragging:true,zoomControl:true,scrollWheelZoom:true,tap:false}).setView([35.2515,139.156],13);
  map.on('click',()=>{const panel=$('detail');panel.replaceChildren();const h=document.createElement('h2');h.textContent='この地点の階層は未調査・未収録';const p=document.createElement('p');p.textContent='背景地図上で色のない場所について、当時の居住者の身分・生業は判定していません。';panel.append(h,p);});
  setTiles();layer=L.layerGroup().addTo(map);renderMap();loadTowns();
})();
