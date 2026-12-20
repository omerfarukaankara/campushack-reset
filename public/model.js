'use strict';
const materials=['Tekstil','Karton','Ahşap','Metal','Plastik','Cam'];
const types={
 Tekstil:['Pamuklu kumaş','Denim','Polyester kumaş'],
 Karton:['Oluklu mukavva','Kraft karton'],
 Ahşap:['İşlenmemiş masif ahşap','Kontrplak'],
 Metal:['Alüminyum','Paslanmaz çelik'],
 Plastik:['PET','HDPE','PP'],
 Cam:['Renksiz cam','Renkli cam']
};
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function day(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return iso(d)}
function days(s){return Math.round((Date.parse(s)-Date.parse(day()))/86400000)}
const id=()=>crypto.randomUUID();
const sum=(xs,fn)=>xs.reduce((acc,v)=>acc+fn(v),0);
const totalKg=xs=>sum(xs,x=>x.kg);
function seed(){
 const arr=[
 ['Satış','Pamuklu kumaş','Mandaş Tekstil','Manisa',2000,8,'Pamuklu tekstil ürünleri ve ev tekstili.'],
 ['Talep','Oluklu mukavva','Ayhan Ambalaj','Manisa',750,4.5,'Temiz, kuru ve bantsız levhalar aranıyor.'],
 ['Satış','İşlenmemiş masif ahşap','First Pack Ahşap Ambalaj','Manisa',480,6,'Ahşap ambalaj ve palet üretimi.'],
 ['Talep','Pamuklu kumaş','Mandaş Tekstil','Manisa',850,10,'Pamuklu kumaş tedarik talebi.'],
 ['Satış','Oluklu mukavva','Egem Ambalaj','Manisa',650,3.5,'Endüstriyel ambalaj çözümleri.'],
 ['Talep','İşlenmemiş masif ahşap','First Pack Ahşap Ambalaj','Manisa',340,7,'Ahşap ambalaj üretimi için hammadde talebi.'],
 ['Talep','Pamuklu kumaş','Mandaş Tekstil','Manisa',1450,9,'Pamuklu dokuma tedarik talebi.'],
 ['Satış','Alüminyum','Triga Metal','Manisa',820,48,'Metal makina ve otomotiv sanayi üretimi.'],
 ['Talep','Alüminyum','Triga Metal','Manisa',700,51,'Alüminyum hammadde tedarik talebi.'],
 ['Satış','PET','Vempi Plastik','Manisa',510,12,'PET levha ve termoform üretimi.'],
 ['Talep','Renksiz cam','Manisa Dostcam','Manisa',420,3,'Düz, çift ve endüstriyel cam tedarik talebi.'],
 ['Talep','PET','EFS Geri Dönüşüm','Manisa',600,13,'PET geri dönüşüm hammaddesi talebi.']
 ];
 const contacts={
  'Mandaş Tekstil':['0236 237 20 32','bilgi@mandastekstil.com'],
  'Ayhan Ambalaj':['0236 214 06 64','info@ayhanambalaj.com.tr'],
  'First Pack Ahşap Ambalaj':['0530 255 72 45','info@firstpack.com.tr'],
  'Egem Ambalaj':['+90 236 213 0424','info@egemambalaj.com.tr'],
  'Triga Metal':['+90 236 214 03 29','info@trigametal.com'],
  'Vempi Plastik':['+90 236 214 02 90','info@vempi.com'],
  'Manisa Dostcam':['0236 233 31 14','info@manisadostcam.com'],
  'EFS Geri Dönüşüm':['+90 236 214 04 90','info@efspet.com']
 };
 return {listings:arr.map(([kind,type,company,city,kg,price,note])=>({id:id(),kind,type,company,city,kg,price,note,phone:contacts[company]?.[0]||'',email:contacts[company]?.[1]||'',demo:true})),plans:[],budget:3500,
 items:[['Yoğurt',1,'kg',89,1,'STT'],['Domates',750,'g',49,2,'Tahmini'],['Ispanak',1,'demet',45,2,'Tahmini'],['Yumurta',6,'adet',65,6,'TETT'],['Pirinç',1,'kg',105,105,'TETT'],['Makarna',500,'g',39,155,'TETT'],['Elma',1,'kg',65,5,'Tahmini']].map(([name,qty,unit,price,left,label])=>({id:id(),name,qty,unit,price,date:day(left),label,bought:day(),status:'active',demo:true}))};
}
const groupOf=t=>materials.find(k=>types[k].includes(t));
function available(s,l){return Math.max(0,l.kg-sum(s.plans.filter(p=>p.a===l.id||p.b===l.id),p=>p.kg))}
const sameCity=(a,b)=>a.city.toLocaleLowerCase('tr')===b.city.toLocaleLowerCase('tr');
function ensureDemoMatchPair(s){
 const demo=s.listings.find(l=>l.demo&&l.type==='Renksiz cam');
 if(demo&&!s.listings.some(l=>l.demo&&l.type===demo.type&&l.kind!==demo.kind))s.listings.push({id:id(),kind:demo.kind==='Satış'?'Talep':'Satış',type:demo.type,company:'Cam Döngü',city:demo.city,kg:360,price:demo.price,note:'Cam üretim ve geri dönüşüm için demo karşı ilan.',phone:'',email:'',demo:true});
 return s;
}
function matchHoldout(s,l){
 if(!l.demo)return false;
 const demos=s.listings.filter(x=>x.demo),count=Math.floor(demos.length*.2),index=demos.indexOf(l);
 return index>=0&&index<count;
}
function candidates(s,l){
 if(matchHoldout(s,l))return [];
 const priceTolerance=0.10;
 const sameType=s.listings.filter(t=>t.kind!==l.kind&&t.type===l.type&&available(s,t)>0&&(l.demo||t.company.toLocaleLowerCase('tr')!==l.company.toLocaleLowerCase('tr')));
 const compatible=sameType.filter(t=>l.kind==='Satış'?t.price>=l.price*(1-priceTolerance):t.price<=l.price*(1+priceTolerance));
 return (compatible.length?compatible:sameType)
 .sort((a,b)=>Number(sameCity(l,b))-Number(sameCity(l,a))||(l.kind==='Satış'?b.price-a.price:a.price-b.price)||available(s,b)-available(s,a));
}
function propose(s,l){
 let rest=available(s,l);
 const rows=[];
 for(const t of candidates(s,l)){
  if(rest<=0)break;
  const kg=Math.min(available(s,t),rest);
  const [a,b]=l.kind==='Satış'?[l,t]:[t,l];
  rows.push({id:id(),a:a.id,b:b.id,kg,price:a.price,demo:!!(a.demo||b.demo)});
  rest-=kg;
 }
 return rows;
}
const thisMonth=x=>x.bought.slice(0,7)===day().slice(0,7);
function stats(s){
 const active=s.items.filter(i=>i.status==='active').sort((a,b)=>a.date.localeCompare(b.date));
 const spent=sum(s.items.filter(thisMonth),i=>i.price), near=active.filter(i=>days(i.date)>=0&&days(i.date)<=3);
 const used=s.items.filter(i=>i.status==='used'),discarded=s.items.filter(i=>i.status==='waste');
 return {active,near,spent,used,discarded,over:active.filter(i=>days(i.date)<0),allocated:totalKg(s.plans),worth:sum(s.plans,p=>p.price*p.kg)};
}
if(typeof module!=='undefined')module.exports={seed,available,propose,candidates,stats,types,day,days,groupOf};
