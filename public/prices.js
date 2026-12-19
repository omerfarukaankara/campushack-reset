'use strict';
let priceKey='market-0',priceStore='';
const cleanLabel=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr');
const quantityUnit=u=>u==='g'?'kg':u==='ml'?'L':u;
const personalKey=r=>'own-'+quantityUnit(r.unit)+'-'+cleanLabel(r.name);
const displayPrice=v=>'₺'+v.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
const priceDay=date=>new Date(date+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
const marketProducts=marketArchive.map((p,i)=>({...p,key:'market-'+i,rows:p.rows.map(([date,store,price])=>({date,store,price}))}));
const shopNames=[...new Set(marketProducts.flatMap(p=>p.rows.map(r=>r.store)))].sort((a,b)=>a.localeCompare(b,'tr'));
function personalProducts(){
 const byProduct=new Map();
 for(const r of [...state.items.filter(i=>!i.demo),...state.prices]){
  const key=personalKey(r);
  if(!byProduct.has(key))byProduct.set(key,{key,name:r.name,qty:1,unit:quantityUnit(r.unit),rows:[]});
  // Normalize personal purchases and shelf observations without changing the actual expense.
  const factor=['g','ml'].includes(r.unit)?1000:1;
  const price=Math.round(100*r.price*factor/r.qty)/100;
  if(price>0){
   const store=shopNames.find(s=>cleanLabel(s)===cleanLabel(r.store))||r.store||'';
   byProduct.get(key).rows.push({price,store,date:r.bought,id:r.id,purchase:!!r.status});
  }
 }
 return [...byProduct.values()];
}
function productOptions(){return [...marketProducts,...personalProducts()]}
function currentProduct(){return productOptions().find(p=>p.key===priceKey)||marketProducts[0]}
function archiveMatch(r){
 const match=marketProducts.find(p=>cleanLabel(p.name)===cleanLabel(r.name));
 if(match)return match;
 const aliases={'yoğurt':1,'elma':2,'makarna':3,'pirinç':4,'yumurta':8,'süt':11,'un':9,'ayçiçek yağı':10};
 return marketProducts[aliases[cleanLabel(r.name)]];
}
function openFoodPrice(i){
 const archived=archiveMatch(i);
 priceKey=i.demo && archived?archived.key:personalKey(i);
 priceStore='';
 location.hash='bireysel?fiyat';
}
function selectPriceProduct(key){
 priceKey=key;
 priceStore='';
 $('#pricePanel').innerHTML=priceContent();
 $('#priceProduct').focus({preventScroll:true});
}
function getRanking(p){
 const byMarket=new Map();
 for(const row of p.rows){
  if(!row.store || (p.url && row.date!==marketDate))continue;
  const key=cleanLabel(row.store);
  if(!byMarket.has(key)||row.date>=byMarket.get(key).date)byMarket.set(key,row);
 }
 return [...byMarket.values()].sort((a,b)=>a.price-b.price||b.date.localeCompare(a.date)||a.store.localeCompare(b.store,'tr'));
}
function storeChoices(p){
 const stores=new Map();
 for(const r of p.rows){
  if(!r.store)continue;
  const key=cleanLabel(r.store);
  if(!stores.has(key))stores.set(key,{key,name:r.store,dates:new Set()});
  stores.get(key).dates.add(r.date);
 }
 return [...stores.values()].sort((a,b)=>b.dates.size-a.dates.size);
}
function seriesFor(p,shop){
 // Multiple records on one day are condensed only for plotting. All remain in the table.
 const daily=new Map();
 for(const r of p.rows){
  if(shop && cleanLabel(r.store)!==shop)continue;
  const prev=daily.get(r.date);
  if(!prev || (!shop ? r.price<prev.price : true))daily.set(r.date,r);
 }
 return [...daily.values()].sort((a,b)=>a.date.localeCompare(b.date));
}
function pricePage(){
 return `<section id="pricePanel" aria-label="Ürün fiyatları">${priceContent()}</section>`
}
function priceContent(){
 const p=currentProduct();
 priceKey=p.key;
 const own=personalProducts(),shops=storeChoices(p),rank=getRanking(p);
 const choices=p.url?shops:[{name:'Tüm kayıtlar',key:''},...shops];
 if(!choices.some(t=>t.key===priceStore))priceStore=choices[0].key;
 const option=r=>`<option value="${safe(r.key)}" ${p.key===r.key?'selected':''}>${safe(r.name)} · ${r.qty} ${safe(r.unit)}</option>`;
 const source=p.url?`<div class="archiveNote"><b>Market arşivi · ${fmt(marketDate)}</b><p>Fiyatlar şubeye göre değişebilir. Arşiv otomatik güncellenmez.</p><a href="${p.url}" target="_blank" rel="noopener noreferrer">Güncel Fiyatlar’da kontrol et ↗</a></div>`:
 `<div class="archiveNote"><b>Kendi kayıtlarım · 1 ${safe(p.unit)} başına</b><p>Alış ve raf fiyatların aynı birime çevrilir. ${localOK?'Yalnızca bu tarayıcıda saklanır.':'Tarayıcıda kalıcı kayıt kapalı.'}</p></div>`;
 const other=p.url?own.find(r=>r.key===personalKey(p)):archiveMatch(p);
 const switcher=other?act('toggleSource',p.url?'Kendi kayıtlarımı gör':'Arşivde incele · '+safe(other.name)+' '+other.qty+' '+safe(other.unit),'text','',safe(other.key)):'';
 return `<div class="productBar">
  <div><label for="priceProduct">Ürün ve miktar</label>
  <select id="priceProduct"><optgroup label="Market arşivi">${marketProducts.map(option).join('')}</optgroup>${own.length?'<optgroup label="Kendi kayıtlarım">'+own.map(option).join('')+'</optgroup>':''}</select>
  ${switcher}</div>${source}</div>
  <div class="priceGrid"><section class="panel chartCard"><div class="row"><h3>Fiyat geçmişi</h3>
  ${choices.length?`<select id="chartStore" aria-label="Grafikteki market">${choices.map(s=>`<option value="${safe(s.key)}" ${s.key===priceStore?'selected':''}>${safe(s.name)}</option>`).join('')}</select>`:''}</div>
  <div id="pricePlot" aria-live="polite">${chartBody(p)}</div></section>
  <section class="panel compareCard"><h3>Market karşılaştırması</h3>
  <p>${p.url?fmt(marketDate)+' · '+rank.length+' market':'Her market için son kaydettiğin fiyat'}</p>
  ${rankTable(p,rank)}</section></div>
  ${priceRecords(p)}
  <div class="priceHelp">${ic('info',18)}<p>“Fiyat ekle” ile gördüğün raf fiyatlarını bütçeni etkilemeden kaydet. Mutfağına eklediğin ürünlerin alış fiyatları da kendi kayıtlarında görünür.</p></div>`;
}
function rankTable(p,rank){
 if(!rank.length)return '<p class="singlePrice">Karşılaştırmak için market adı ve fiyat ekle. Alış kaydındaki marketi de düzenleyebilirsin.</p>';
 const low=rank[0].price,high=rank[rank.length-1].price;
 const list=rank.map((r,i)=>{
  const flag=rank.length>1&&r.price===low;
  const label=rank.length<2?'Tek kayıt':flag?'En ucuz':'+'+displayPrice(r.price-low);
  return `<li class="${flag?'lowest':''}"><div><b>${safe(r.store)}</b>${!p.url?'<small>'+fmt(r.date)+'</small>':''}</div><div><strong>${displayPrice(r.price)}</strong><small>${label}</small></div></li>`
 }).join('');
 const note=rank.length<2?'Bu ürün için tek market fiyatı var.':high===low?'Listelenen fiyatların hepsi aynı.':`En yüksek fiyatla fark <b>${displayPrice(high-low)}</b>`;
 return `<ol class="shopList">${list}</ol><div class="spread">${note}</div>`;
}
function priceRecords(p){
 const rows=[...p.rows].reverse().sort((a,b)=>b.date.localeCompare(a.date));
 if(!rows.length)return '';
 return `<details class="panel priceLog"><summary>Tüm fiyat kayıtları <span>(${rows.length})</span></summary>
 ${rows.map(r=>`<div class="dataRow"><div><b>${safe(r.store)||'Market belirtilmedi'}</b><p>${fmt(r.date)}${p.url?'':r.purchase?' · Alış':' · Raf'}</p></div><strong>${displayPrice(r.price)}</strong>
 ${p.url?'':small(r.purchase?'editItem':'editPrice','Kaydı düzenle','edit',r.id)}</div>`).join('')}</details>`
}
function chartBody(p){
 const data=seriesFor(p,priceStore);
 if(!data.length)return '<p class="singlePrice">Fiyat geçmişini başlatmak için sıfırdan büyük bir fiyat ekle.</p>';
 const first=data[0],last=data[data.length-1],delta=Math.round((last.price-first.price)*100)/100;
 const change=delta===0?'Değişmedi':(delta>0?'↑ ':'↓ ')+'%'+n(Math.abs(delta/first.price*100));
 const caption=data.length>1?`${fmt(first.date)} – ${fmt(last.date)} · ${delta===0?'Fiyat aynı kaldı':displayPrice(Math.abs(delta))+(delta>0?' arttı':' azaldı')}`:fmt(last.date);
 const details=`<div class="lastPrice"><strong>${displayPrice(last.price)}</strong>${data.length>1?`<span class="status ${delta>0?'amber':''}">${change}</span>`:''}</div><p class="period">${caption}</p>`;
 if(data.length===1)return details+'<p class="singlePrice">Tek tarih var. Değişimi görmek için farklı bir güne ait fiyat gerekiyor.</p>';
 const vals=data.map(d=>d.price),lo=Math.min(...vals),hi=Math.max(...vals);
 const pad=Math.max((hi-lo)*.17,hi*.025,.02),base=Math.max(0,lo-pad),range=hi+pad-base;
 const points=data.map(r=>({
  x:100*(Date.parse(r.date)-Date.parse(first.date))/(Date.parse(last.date)-Date.parse(first.date)),
  y:100*(1-(r.price-base)/range),
  label:fmt(r.date)+' · '+displayPrice(r.price)+(r.store?' · '+r.store:'')
 }));
 const path=points.map(({x,y})=>x+','+y).join(' ');
 const bars=[0,1,2,3].map(k=>`<div class="gridLine" style="top:${k/3*100}%"><span>${n(base+(3-k)/3*range)}</span></div>`).join('');
 const mid=iso(new Date((Date.parse(first.date+'T12:00:00')+Date.parse(last.date+'T12:00:00'))/2));
 const pointButtons=points.map(({x,y,label})=>`<button type="button" class="priceDot" style="left:${x}%;top:${y}%" aria-label="${safe(label)}"><span class="tip ${x<30?'tipStart':x>70?'tipEnd':''}">${safe(label)}</span></button>`).join('');
 return details+`<div class="chartFrame"><div class="priceGraph">
 ${bars}
 <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="priceShade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4ab579" stop-opacity=".32"/><stop offset="1" stop-color="#4ab579" stop-opacity=".02"/></linearGradient></defs>
 <polygon points="0,100 ${path} 100,100" fill="url(#priceShade)"/>
 <polyline points="${path}" stroke="#19724e" fill="none" vector-effect="non-scaling-stroke" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
 ${pointButtons}
 <div class="dateTicks"><span>${priceDay(first.date)}</span>${days(last.date)-days(first.date)>1?'<span>'+priceDay(mid)+'</span>':''}<span>${priceDay(last.date)}</span></div></div></div>
 <p class="axisNote">${priceStore?'Noktalar seçili marketin kayıtlarını gösterir.':'Her gün için en düşük kayıt gösterilir.'} Tutarlar TL cinsindedir.</p>`;
}
function storeField(v,required=true){
 return `<label>Market${required?'':' (isteğe bağlı)'}<input name="store" list="marketNames" ${required?'required '+field:'maxlength="72"'} placeholder="Market veya şube adı" value="${safe(v)}"></label><datalist id="marketNames">${opts(shopNames)}</datalist>`;
}
function priceForm(r){
 const p=r||currentProduct();
 const names=[...new Set(productOptions().map(x=>x.name))];
 const fields=`<input type="hidden" name="id" value="${r?.id||''}">`+
 input('Ürün adı','name',field+' list="priceNames" autocomplete="off"',p.name)+
 `<datalist id="priceNames">${opts(names)}</datalist>`+
 storeField(r?.store)+
 two(input('Miktar','qty','type="number" min="0.01" step="0.01" max="999999"',p.qty),select('Birim','unit',['adet','kg','g','L','ml','paket','demet'],p.unit))+
 two(input('Toplam fiyat (₺)','price',cash.replace('min="0"','min="0.01"'),r?.price),input('Fiyat tarihi','bought',`type="date" min="1900-01-01" max="${day()}"`,r?.bought||day()))+
 '<p class="hint">Aynı ürünü karşılaştırmak için adını ve markasını her seferinde aynı yaz. Bu kayıt sadece senin fiyat geçmişine eklenir ve bütçeni etkilemez.</p>';
 popup(r?'Fiyatı düzenle':'Fiyat ekle',form('priceForm',fields,'Kaydet',r?act('removePrice','Fiyatı sil','danger','delete',r.id):''));
}
function savePrice(v){
 const row={...v,price:+v.price,qty:+v.qty,id:v.id||id()};
 if(v.id)Object.assign(state.prices.find(x=>x.id===v.id),row);else state.prices.push(row);
 priceKey=personalKey(row);priceStore='';
 save('Fiyat kendi kayıtlarına eklendi.');
}
