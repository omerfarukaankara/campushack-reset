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
 ['Satış','Pamuklu kumaş','Ege Dokuma','Manisa',2000,8,'Boyasız, temiz kesim parçaları. Çuvallı teslim.'],
 ['Talep','Oluklu mukavva','Kıyı Ambalaj','İzmir',750,4.5,'Temiz, kuru ve bantsız levhalar aranıyor.'],
 ['Satış','İşlenmemiş masif ahşap','Gediz Mobilya','Manisa',480,6,'Verniksiz kayın parçaları, farklı ölçülerde.'],
 ['Talep','Pamuklu kumaş','Yeniden Çanta','Manisa',850,10,'En az 20 × 30 cm pamuklu kumaş aranıyor.'],
 ['Satış','Oluklu mukavva','Spil Lojistik','Manisa',650,3.5,'Kuru ve temiz, palet üzerinde teslime hazır.'],
 ['Talep','İşlenmemiş masif ahşap','Usta Atölye','İzmir',340,7,'Küçük mobilya aksesuarları için ahşap aranıyor.'],
 ['Talep','Pamuklu kumaş','Kıyı Tasarım','İzmir',1450,9,'Doğal renkli dokuma parçaları aranıyor.'],
 ['Satış','Alüminyum','Ufuk Metal','İzmir',820,48,'Alaşım bilgisi numune ile doğrulanmalıdır.'],
 ['Talep','Alüminyum','Kuzey Metal','İzmir',700,51,'Temiz profil kesim artıkları aranıyor.'],
 ['Satış','PET','Ege Polimer','Manisa',510,12,'Şeffaf, ayrıştırılmış üretim fazlası.'],
 ['Talep','Renksiz cam','Batı Cam','Manisa',420,3,'Ayrıştırılmış renksiz cam aranıyor.'],
 ['Talep','PET','İz Ambalaj','İzmir',600,13,'Renksiz PET için numune talep ediyoruz.']
 ];
 return {listings:arr.map(([kind,type,company,city,kg,price,note])=>({id:id(),kind,type,company,city,kg,price,note,phone:kind==='Satış'?'+90 555 000 00 00':'',email:kind==='Satış'?'ornek.satici@dongu.example':'',demo:true})),plans:[],budget:3500,
 items:[['Yoğurt',1,'kg',89,1,'STT'],['Domates',750,'g',49,2,'Tahmini'],['Ispanak',1,'demet',45,2,'Tahmini'],['Yumurta',6,'adet',65,6,'TETT'],['Pirinç',1,'kg',105,105,'TETT'],['Makarna',500,'g',39,155,'TETT'],['Elma',1,'kg',65,5,'Tahmini']].map(([name,qty,unit,price,left,label])=>({id:id(),name,qty,unit,price,date:day(left),label,bought:day(),status:'active',demo:true}))};
}
const groupOf=t=>materials.find(k=>types[k].includes(t));
function available(s,l){return Math.max(0,l.kg-sum(s.plans.filter(p=>p.a===l.id||p.b===l.id),p=>p.kg))}
const sameCity=(a,b)=>a.city.toLocaleLowerCase('tr')===b.city.toLocaleLowerCase('tr');
function candidates(s,l){
 return s.listings.filter(t=>t.kind!==l.kind&&t.type===l.type&&available(s,t)>0&&t.company.toLocaleLowerCase('tr')!==l.company.toLocaleLowerCase('tr')&&(l.kind==='Satış'?t.price>=l.price:t.price<=l.price))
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
