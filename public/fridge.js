'use strict';

// Each entry corresponds to one tile of the food illustration, left to right.
const foodArt=[
 ['Yoğurt',/\b(yogurt|yogurd)/],
 ['Domates',/\bdomates/],
 ['Ispanak',/\b(ispanak|pazi)/],
 ['Yumurta',/\byumurta/],
 ['Elma',/\belma/],
 ['Pirinç',/\b(pirinc|baldo|basmati)/],
 ['Makarna',/\b(makarna|spagetti|spaghetti|eriste|fusilli|penne)/],
 ['Süt',/\b(sut|kefir|ayran)\b/],
 ['Peynir',/\b(peynir|kasar|lor\b|tulum|hellim|mozzarella)/],
 ['Ekmek',/\b(ekmek|ekmegi|somun)/],
 ['Muz',/\bmuz(u|lar)?\b/],
 ['Havuç',/\bhavuc/],
 ['Salatalık',/\b(salatalik|hiyar)/],
 ['Portakal',/\b(portakal|mandalina)/],
 ['Brokoli',/\bbrokoli/],
 ['Et',/\b(et\b|biftek|antrikot|kiyma|dana|kuzu|bonfile)/],
 ['Tavuk',/\b(tavuk|pilic|but\b|baget|hindi\b)/],
 ['Balık',/\b(balik|hamsi|levrek|somon|cipura|uskumru|alabalik|palamut)/],
 ['Zeytin',/\bzeytin(ler|i)?\b/],
 ['Tereyağı',/\b(tereyag|tere yagi|margarin)/],
 ['Patates',/\bpatates/],
 ['Soğan',/\bsogan/],
 ['Biber',/\b(biber|carliston|kapya)/],
 ['Limon',/\blimon\b/],
 ['Saklama kabı',/\b(yemek|corba|pilav|salata\b|turlu|guvec)/]
];
function foodTile(i){
 const chosen=foodArt.findIndex(([title])=>title===i.visual);
 if(chosen!==-1)return chosen;
 const name=String(i.name||'').toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i');
 const box=foodArt.length-1;
 if(foodArt[box][1].test(name))return box;
 const index=foodArt.findIndex(([,match])=>match.test(name));
 return index<0?box:index;
}
function foodImage(i){
 const index=foodTile(i);
 const x=[.8,25.5,50,74.65,99.45][index%5],y=[1.65,26.6,50.7,74.9,98.4][Math.floor(index/5)];
 return `<span class="foodPhoto" aria-hidden="true" style="background-position:${x}% ${y}%"></span>`;
}
function foodTiming(date){
 const age=days(date);
 return {tone:age<0?'red':age<=3?'amber':'green',
  tag:age<0?'Tarihi geçti':age===0?'Bugün':age===1?'Yarın':age+' gün kaldı'};
}
function foodNameFields(i){
 const names=foodArt.map(([name])=>name).sort((a,b)=>a.localeCompare(b,'tr'));
 const visual=select('Dolap görseli','visual',['Otomatik',...names],i?.visual);
 return two(input('Ürün adı','name',field+' placeholder="Örn. yoğurt"',i?.name),
  `<div class="foodChoice">${visual}<span id="foodSample">${foodImage(i||{})}</span></div>`);
}
function previewFood(e){
 const f=e.target.form;
 if(f?.getAttribute('id')!=='itemForm'||!['name','visual'].includes(e.target.name))return;
 $('#foodSample').innerHTML=foodImage({name:f.elements.namedItem('name').value,visual:f.elements.namedItem('visual').value});
}
document.addEventListener('input',previewFood);
document.addEventListener('change',previewFood);

function fridgeButton(i){
 const {tone,tag}=foodTiming(i.date);
 const detail=safe(`${i.name} · ${n(i.qty)} ${i.unit} · ${i.label} ${fmt(i.date)} · ${tag}`);
 return `<button class="shelfItem ${tone}" type="button" data-act="fridgeItem" data-id="${safe(i.id)}" aria-label="${detail}" title="${detail}">
  ${foodImage(i)}<b>${safe(i.name)}</b><span class="dateChip">${tag}</span>
 </button>`;
}
function showFridgeItem(i){
 if(!i)return;
 const {tone,tag}=foodTiming(i.date);
 popup(safe(i.name),
  `<div class="foodDetail ${tone}">${foodImage(i)}<div><span class="status ${tone}">${tag}</span><p>${safe(i.label)} · ${fmt(i.date)}</p></div></div>`+
  metrics([['Miktar',n(i.qty)+' '+safe(i.unit)],['Alış fiyatı',money(i.price)],['Alış tarihi',fmt(i.bought)]])+
  `<div class="submit fridgeActions">${act('editItem','Düzenle','text','edit',i.id)}${act('waste','İsraf','plain','',i.id)}${act('used','Tükettim','btn','check',i.id)}</div>`);
}
function kitchenStorage(s){
 const shelves=[];
 for(let i=0;i<s.active.length;i+=3){
  shelves.push(`<div class="glassShelf">${s.active.slice(i,i+3).map(fridgeButton).join('')}</div>`);
 }
 while(shelves.length<3)shelves.push('<div class="glassShelf vacant" aria-hidden="true"></div>');
 return `<div class="storageGrid">
  <section class="panel inventory" aria-labelledby="stockTitle">
   <div class="storageTitle"><h3 id="stockTitle">Ürünlerim</h3><span>${ic('clock',16)} Tarihe göre sıralı</span></div>
   ${inventory(s)}
  </section>
  <section class="panel fridgePanel" aria-labelledby="fridgeTitle">
   <div class="storageTitle"><h3 id="fridgeTitle">Buzdolabım</h3><span>${s.active.length} ürün</span></div>
   <div class="cooler">
    <div class="coolerTrim" aria-hidden="true"><i></i><span></span><i></i></div>
    <div class="coolerInside">${shelves.join('')}<div class="crisper" aria-hidden="true"></div></div>
   </div>
   <div class="dateKey"><span class="red">Tarihi geçti</span><span class="amber">0–3 gün</span><span class="green">4+ gün</span></div>
   <p class="fridgeHelp">${s.active.length?'Detayları görmek için bir ürün seç.':'Eklediğin ürünler raflarda görünecek.'}</p>
  </section>
 </div>`;
}

// Refresh dates when a kitchen stays open through midnight.
let fridgeDay=day();
function rollFridgeDate(){
 if(document.hidden||modal.open||path()!=='bireysel'||!['active','near','history'].includes(pantryTab))return;
 if(fridgeDay!==day()){fridgeDay=day();render()}
}
document.addEventListener('visibilitychange',rollFridgeDate);
setInterval(rollFridgeDate,60000);
