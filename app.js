(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const colors = {ruler:'#a985d9',samurai:'#6f9cdd',villa:'#db88a7',merchant:'#f0ab54','farmer-wealthy':'#dbce74',farmer:'#76bb83',fisher:'#57b9c6'};
  const labels = {confirmed:'史料で事例を確認・位置は概略',inferred:'地域・範囲は推定'};
  const bounds = [[35.185,139.085],[35.345,139.245]];
  const records = window.ODAWARA_DATA || [];
  let period = 'edo';
  let map, layer, tiles;
  const status = message => { $('status').textContent = message; };
  function renderDetail(item) {
    const panel = $('detail');
    panel.replaceChildren();
    const h = document.createElement('h2'); h.textContent = item.name;
    const meta = document.createElement('p'); meta.textContent = `${item.area} ｜ ${item.year} ｜ ${labels[item.status]}`;
    const body = document.createElement('p'); body.textContent = item.note;
    const source = document.createElement('a'); source.href = item.source; source.target='_blank'; source.rel='noopener noreferrer'; source.textContent='小田原市などの根拠史料を開く ↗';
    const precision = document.createElement('small'); precision.textContent='  · 点は地区・施設付近の概略座標、円は任意の表示範囲です。';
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
    const opacity=Number($('opacity').value)/100;
    for(const item of visible()) {
      const color=colors[item.category]; let shape;
      if(item.status==='inferred') {
        shape=L.circle([item.lat,item.lng],{radius:item.radius,color,weight:2,dashArray:'7 6',fillColor:color,fillOpacity:opacity}).addTo(layer);
      } else {
        shape=L.marker([item.lat,item.lng],{icon:L.divIcon({className:'',html:`<span class="place-marker" style="--marker:${color}"></span>`,iconSize:[20,20],iconAnchor:[10,10]})}).addTo(layer);
      }
      shape.bindTooltip(item.name);
      shape.on('click',()=>renderDetail(item));
    }
    renderList();
    status(`${visible().length}件を表示。点は史料確認、破線の円は推定範囲。無着色は未調査・未収録。`);
  }
  function setTiles() {
    if(tiles) map.removeLayer(tiles);
    const photo=$('basemap').value==='photo';
    const url=`https://cyberjapandata.gsi.go.jp/xyz/${photo?'seamlessphoto':'std'}/{z}/{x}/{y}.${photo?'jpg':'png'}`;
    tiles=L.tileLayer(url,{minZoom:5,maxZoom:19,maxNativeZoom:18,attribution:'出典：<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener noreferrer">国土地理院・地理院タイル</a>'}).addTo(map);
    tiles.bringToBack();
    tiles.on('tileerror',()=>status('地図の一部を取得できません。通信環境を確認し、背景地図を切り替えてください。'));
  }
  $('periods').addEventListener('click',event=>{
    const button=event.target.closest('button[data-period]');if(!button)return;
    period=button.dataset.period;
    for(const b of $('periods').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
    renderMap();
  });
  $('search').addEventListener('input',renderList);
  $('opacity').addEventListener('input',renderMap);
  $('basemap').addEventListener('change',()=>{if(map)setTiles();});
  $('reset').addEventListener('click',()=>{if(map)map.fitBounds(bounds,{padding:[12,12]});});
  if (!window.L) {status('地図ライブラリを読み込めませんでした。通信可能なSafariで再読み込みしてください。'); renderList();return;}
  map=L.map('map',{touchZoom:true,dragging:true,zoomControl:true,scrollWheelZoom:true,tap:false}).fitBounds(bounds,{padding:[12,12]});
  map.on('click',()=>{const panel=$('detail');panel.replaceChildren();const h=document.createElement('h2');h.textContent='この地点の階層は未調査・未収録';const p=document.createElement('p');p.textContent='背景地図上で色のない場所について、当時の居住者の身分・生業は判定していません。';panel.append(h,p);});
  setTiles();layer=L.layerGroup().addTo(map);renderMap();
})();
