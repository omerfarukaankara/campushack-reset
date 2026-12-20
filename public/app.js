'use strict';
const icons={
 factory:'<path d="M3 21V9l6 4V9l6 4 1-10h4l1 18zM7 17h1m4 0h1m4 0h1"/>',
 basket:'<path d="m8 4-4 7m12-7 4 7M2 10h20l-2.5 10h-15ZM9 14v3m6-3v3"/>',
 chart:'<path d="M4 20h16M6 16V9m6 7V4m6 12v-6"/>',
 check:'<path d="m5 12 5 5L20 7"/>',close:'<path d="m6 6 12 12m0-12L6 18"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 add:'<path d="M5 12h14M12 5v14"/>',search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 edit:'<path d="m15 5 4 4M4 20l4-1L21 6l-4-4L4 15z"/>',delete:'<path d="M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7m4-7v7"/>',
 leaf:'<path d="M5 18C-2 3 17 6 21 2c1 14-4 21-16 16Zm-2 4 12-12"/>',heart:'<path d="M20.8 8.6c0 5.2-8.8 11.4-8.8 11.4S3.2 13.8 3.2 8.6A4.6 4.6 0 0 1 12 6.3a4.6 4.6 0 0 1 8.8 2.3Z"/>',box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5"/>',
 wallet:'<path d="M21 9V6H5a2 2 0 0 1 0-4h12v4M3 4v15a2 2 0 0 0 2 2h16v-5m0-6h-5a3 3 0 0 0 0 6h5z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 food:'<path d="M6 15a5 5 0 1 1 1-10 6 6 0 0 1 10 0 5 5 0 1 1 1 10v6H6zm0 2h12"/>',
 undo:'<path d="M4 4v6h6m-6 0a9 9 0 1 1 3 9"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>'
};
const ic=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${icons[name]}</svg>`;
const brand=`<a class="brand" href="#anasayfa" aria-label="Döngü · Sıfır atık ve iklim uygulaması, ana sayfa"><span class="donguMark"><img src="assets/dongu-logo.webp" width="1344" height="756" alt="Döngü — Sıfır Atık ve İklim Uygulaması" fetchpriority="high"></span></a>`;
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal');
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:2}), money=v=>'₺'+n(v),fmt=d=>new Date(d+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'});
const act=(action,label,style='btn',icon='',key='')=>`<button type="button" class="${style}" data-act="${action}" data-id="${key}">${icon?ic(icon,18):''}${label}</button>`;
const small=(action,label,icon,key='')=>`<button type="button" class="small" aria-label="${label}" title="${label}" data-act="${action}" data-id="${key}">${ic(icon,18)}</button>`;
const opts=(list,sel)=>list.map(v=>`<option ${v===sel?'selected':''}>${safe(v)}</option>`).join('');
let state,tab='market',kind='Tümü',cat='Tüm malzemeler',query='',pantryTab='active',localOK=true,toastId;
const key='dongu-cop31-v1';
try{state=JSON.parse(localStorage.getItem(key))}catch{localOK=false}
if(!state)state=seed();
// Keep existing listings and their allocation IDs when upgrading older kitchens.
for(const l of state.listings)if(l.kind==='Arz')l.kind='Satış';
const realDemoCompanies={
 'Ege Dokuma':['Mandaş Tekstil','0236 237 20 32','bilgi@mandastekstil.com'],
 'Kıyı Ambalaj':['Ayhan Ambalaj','0236 214 06 64','info@ayhanambalaj.com.tr'],
 'Gediz Mobilya':['First Pack Ahşap Ambalaj','0530 255 72 45','info@firstpack.com.tr'],
 'Yeniden Çanta':['Mandaş Tekstil','0236 237 20 32','bilgi@mandastekstil.com'],
 'Spil Lojistik':['Egem Ambalaj','+90 236 213 0424','info@egemambalaj.com.tr'],
 'Usta Atölye':['First Pack Ahşap Ambalaj','0530 255 72 45','info@firstpack.com.tr'],
 'Kıyı Tasarım':['Mandaş Tekstil','0236 237 20 32','bilgi@mandastekstil.com'],
 'Ufuk Metal':['Triga Metal','+90 236 214 03 29','info@trigametal.com'],
 'Kuzey Metal':['Triga Metal','+90 236 214 03 29','info@trigametal.com'],
 'Ege Polimer':['Vempi Plastik','+90 236 214 02 90','info@vempi.com'],
 'Batı Cam':['Manisa Dostcam','0236 233 31 14','info@manisadostcam.com'],
 'İz Ambalaj':['EFS Geri Dönüşüm','+90 236 214 04 90','info@efspet.com']
};
for(const l of state.listings)if(l.demo&&realDemoCompanies[l.company]){const [company,phone,email]=realDemoCompanies[l.company];Object.assign(l,{company,phone,email})}
state.prices??=[];
state.monthPlans??={};
state.expenses??=[];
state.dietProfile={age:30,sex:'Belirtmek istemiyorum',height:170,weight:70,activity:'Orta',pattern:'Karma',regularity:'Düzenli',plants:'Bazen',processed:'Bazen',goal:'Dengeli beslenme',allergies:'',...(state.dietProfile||{})};
function toast(msg){const el=$('#toast');el.textContent=msg;el.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>el.hidden=true,3600)}
function save(msg){
 try{localStorage.setItem(key,JSON.stringify(state));localOK=true}catch{localOK=false}
 if(modal.open)modal.close(); render();
 toast(localOK?msg:msg+' Kayıt yalnızca bu oturumda tutuluyor.');
}
const path=()=>location.hash.slice(1).split('?')[0];
function header(page){
 const t=ui(),links=[['anasayfa',t.home],['kurumsal',t.business],['bireysel',t.personal],['nasil',t.how],['engelsiz',t.accessible]];
 const languageLabel=landingLang==='en'?'Language':'Dil';
 return `<header><div class="wrap top">${brand}<nav id="nav">${links.map(([k,v])=>`<a href="#${k}" ${page===k?'aria-current="page"':''}>${v}</a>`).join('')}</nav><div class="right"><a class="impact" href="#etki">${ic('chart',19)}${t.impact}</a><div class="languageControl" role="group" aria-label="${languageLabel}"><button type="button" data-act="language" data-id="tr" class="${landingLang==='tr'?'active':''}" aria-pressed="${landingLang==='tr'}">TR</button><button type="button" data-act="language" data-id="en" class="${landingLang==='en'?'active':''}" aria-pressed="${landingLang==='en'}">EN</button></div><button type="button" class="hamb" data-act="menu" aria-label="Menu" aria-controls="nav" aria-expanded="false">${ic('menu',25)}</button></div></div></header>`;
}
function footer(){const t=ui();return `<footer><div class="wrap foot">${brand}<span>CampusHack 2026 · Manisa</span><div><a href="#nasil">${t.footerHow}</a>${act('about',t.about,'text')}${act('consent',t.consent,'text')}</div></div></footer>`}
let landingLang=(()=>{try{return localStorage.getItem('dongu-lang')==='en'?'en':'tr'}catch{return 'tr'}})();
let entryConsent=(()=>{try{return localStorage.getItem('dongu-entry-consent-v1')==='accepted'}catch{return false}})();
const landingText={
 tr:{eyebrow:'COP31 · SIFIR ATIK',title:'Döngüye hoş geldin.',lead:'Üretim fazlasını, kullanılabilir ham maddeyi ve mutfaktaki kaynakları daha akıllı kullanmak için tasarlanmış bir sıfır atık prototipi.',enter:'Ana sayfaya geç',hint:'Kurumsal malzeme pazarı, bireysel mutfak takibi ve Engelsiz yaşam alanlarını keşfet.',about:'Proje hakkında',aboutText:'Döngü; işletmelerin üretim fazlasını değerlendirmesine, bireylerin mutfak kaynaklarını takip etmesine ve sosyal faydayı görünür kılmasına yardımcı olan bir CampusHack prototipidir.',how:'Nasıl çalışır?',howText:'Uygulama, kurumsal ilanları ve bireysel kayıtları tek bir akışta düzenler. Veriler bu prototipte cihazındaki tarayıcıda saklanır; gerçek teslimat veya ödeme işlemi yapılmaz.',step1:'1 · Malzemeyi veya kaydı ekle',step2:'2 · Uygun seçenekleri karşılaştır',step3:'3 · Etkini takip et',language:'Dil',loading:'Ana sayfa hazırlanıyor…'},
 en:{eyebrow:'COP31 · ZERO WASTE',title:'Welcome to the loop.',lead:'A zero-waste prototype designed to help use surplus production, reusable raw materials and household resources more intelligently.',enter:'Enter the home page',hint:'Explore the business material market, personal kitchen tracking and Accessible life spaces.',about:'About the project',aboutText:'Döngü is a CampusHack prototype that helps businesses evaluate surplus production, individuals track kitchen resources and make social impact visible.',how:'How it works',howText:'The app brings business listings and personal records into one simple flow. In this prototype, data stays in your browser; no real delivery or payment is processed.',step1:'1 · Add a material or record',step2:'2 · Compare suitable options',step3:'3 · Track your impact',language:'Language',loading:'Preparing the home page…'}
};
const appText={
 tr:{home:'Ana sayfa',business:'Kurumsal',personal:'Bireysel',how:'Nasıl çalışır?',accessible:'Engelsiz yaşam',impact:'Etki paneli',footerHow:'Nasıl çalışır?',about:'Proje hakkında',consent:'Onay metni',eyebrow:'COP31 · SIFIR ATIK',title:'Atık azalır,<br><span>değer çoğalır.</span>',lead:'Üretim fazlasını ham maddeye dönüştürün, mutfağınızdaki israfı önleyin. Döngüye katılın.',businessDesc:'Üretim fazlanızı değerlendirin, işletmeniz için uygun ham maddeyi bulun.',businessCta:'Malzeme pazarına git',personalDesc:'Market fiyatlarını karşılaştırın, gıdalarınızı takip edin ve israfı azaltın.',personalCta:'Mutfağıma git',howTitle:'Nasıl çalışır?',businessMode:'Kurumsal',personalMode:'Bireysel',businessSteps:[['box','İlan oluştur','Üretim fazlanızı veya ham madde ihtiyacınızı malzeme, miktar ve fiyat bilgileriyle girin.'],['layers','Uygun ilanları bulun','Aynı malzeme türündeki fiyatı uygun teklifleri görün. Sistem aynı şehirdeki işletmelere öncelik verir.'],['chart','Dağılımı inceleyin','Birden fazla işletmenin kapasitesini birleştirin. Planladığınız miktarı ve tahmini işlem tutarını takip edin.']],personalSteps:[['basket','Mutfağını kaydet','Ürünlerin miktarını, alış fiyatını ve etiketindeki tarihi ekle.'],['clock','Önceliğini gör','Tarihi yaklaşan gıdaları öne al. Elindeki malzemelerle yemek fikirlerine göz at.'],['wallet','Bütçeni izle','Bütçem’de gelirini ve harcamalarını kaydet. Ay sonu bakiyeni gör, market fiyatlarını karşılaştır.']]},
 en:{home:'Home',business:'Business',personal:'Personal',how:'How it works',accessible:'Accessible life',impact:'Impact dashboard',footerHow:'How it works',about:'About the project',consent:'Consent notice',eyebrow:'COP31 · ZERO WASTE',title:'Waste goes down,<br><span>value goes up.</span>',lead:'Turn surplus production into useful raw materials, prevent household waste and join the circular loop.',businessDesc:'Put your production surplus to work and find suitable raw materials for your business.',businessCta:'Go to the material market',personalDesc:'Compare market prices, track your food and reduce waste.',personalCta:'Go to my kitchen',howTitle:'How it works',businessMode:'Business',personalMode:'Personal',businessSteps:[['box','Create a listing','Add your surplus or raw-material need with material, quantity and price details.'],['layers','Find suitable listings','Compare offers for the same material. The system prioritizes businesses in the same city.'],['chart','Review the distribution','Combine the capacity of multiple businesses and follow the planned quantity and estimated value.']],personalSteps:[['basket','Track your kitchen','Add quantities, purchase prices and the dates on your products.'],['clock','See what to use first','Prioritize food nearing its date and explore meal ideas using what you have.'],['wallet','Monitor your budget','Record income and spending, then compare your balance and market prices.']]}
};
const ui=()=>appText[landingLang]||appText.tr;
const researchData={
 tr:{food:{tab:'Gıda israfı',tag:'UNEP · Food Waste Index 2024',title:'Tüketiciye ulaşan gıdanın %19’u israf edildi.',desc:'UNEP’in 2022 verilerine dayanan raporuna göre dünyada 1,05 milyar ton gıda israf edildi.',metrics:[['1,05 milyar ton','2022’deki toplam gıda israfı'],['%60','Evlerde gerçekleşen pay'],['132 kg','Kişi başına yıllık ortalama']],source:'UNEP Food Waste Index Report 2024',url:'https://www.unep.org/resources/publication/food-waste-index-report-2024'},resources:{tab:'Kaynak kullanımı',tag:'UNEP · Global Resources Outlook 2024',title:'Kaynak çıkarımı 50 yılda üç kattan fazla arttı.',desc:'UNEP’in Uluslararası Kaynak Paneli raporu, küresel malzeme kullanımının 1970’te 30 milyar tondan 2020’de 106 milyar tona çıktığını bildiriyor.',metrics:[['3,5×','1970–2020 arası artış'],['30 → 106 milyar ton','Küresel malzeme kullanımı'],['+%60','2060’a kadar öngörülen artış']],source:'UNEP Global Resources Outlook 2024',url:'https://www.unep.org/resources/global-resources-outlook-2024'}},
 en:{food:{tab:'Food waste',tag:'UNEP · Food Waste Index 2024',title:'19% of food available to consumers was wasted.',desc:'According to UNEP’s report based on 2022 data, 1.05 billion tonnes of food were wasted worldwide.',metrics:[['1.05 bn tonnes','Total food waste in 2022'],['60%','Share generated by households'],['132 kg','Annual average per person']],source:'UNEP Food Waste Index Report 2024',url:'https://www.unep.org/resources/publication/food-waste-index-report-2024'},resources:{tab:'Resource use',tag:'UNEP · Global Resources Outlook 2024',title:'Resource extraction grew more than threefold in five decades.',desc:'UNEP’s International Resource Panel reports that global material use rose from 30 billion tonnes in 1970 to 106 billion tonnes in 2020.',metrics:[['3.5×','Increase from 1970 to 2020'],['30 → 106 bn tonnes','Global material use'],['+60%','Projected increase by 2060']],source:'UNEP Global Resources Outlook 2024',url:'https://www.unep.org/resources/global-resources-outlook-2024'}}
};
function researchPanel(topic='food'){
 const r=researchData[landingLang][topic]||researchData[landingLang].food;
 return `<div class="researchTabs"><button type="button" data-act="research" data-id="food" class="${topic==='food'?'active':''}">${researchData[landingLang].food.tab}</button><button type="button" data-act="research" data-id="resources" class="${topic==='resources'?'active':''}">${researchData[landingLang].resources.tab}</button></div><div class="researchMeta">${r.tag}</div><h3>${r.title}</h3><p>${r.desc}</p><div class="researchMetrics">${r.metrics.map(([value,label])=>`<div><strong>${value}</strong><span>${label}</span></div>`).join('')}</div><a class="researchSource" href="${r.url}" target="_blank" rel="noopener noreferrer">${r.source} ↗</a>`
}
const consentText={tr:{title:'Siteye giriş onayı',lead:'Döngü, sıfır atık temalı bir CampusHack prototipidir. Devam etmeden önce aşağıdaki bilgilendirmeleri onayla.',prototype:'Uygulamanın prototip olduğunu; şu anda ödeme, gerçek teslimat, bağış makbuzu veya kurum onayı işlemediğini okudum.',data:'Telefon ve e-posta gibi bilgilerin ilan iletişimi amacıyla kullanılabileceğini, bu prototipte kayıtların tarayıcıda yerel tutulduğunu anladım.',note:'Bu ekran bir hukuki danışmanlık yerine geçmez. Yayına almadan önce veri sorumlusu bilgileri ve ayrıntılı KVKK aydınlatma metni eklenmelidir.',submit:'Onayla ve siteye gir',saved:'Onay kaydedildi.'},en:{title:'Entry consent',lead:'Döngü is a CampusHack zero-waste prototype. Please review and accept the notices below before continuing.',prototype:'I understand that this is a prototype and currently does not process payments, real deliveries, donation receipts or institution approvals.',data:'I understand that phone and email details may be used for listing communication and that this prototype stores records locally in the browser.',note:'This screen is not legal advice. Before public launch, add the data controller details and a complete KVKK privacy notice.',submit:'Accept and enter',saved:'Consent saved.'}};
function consentOverlay(){
 const t=consentText[landingLang]||consentText.tr;
 return `<div class="consentBackdrop"><section class="consentCard" role="dialog" aria-modal="true" aria-labelledby="consentTitle"><div class="landingIcon">✓</div><h2 id="consentTitle">${t.title}</h2><p class="consentLead">${t.lead}</p><form id="entryConsentForm"><label class="consentCheck"><input type="checkbox" name="prototype" required><span>${t.prototype}</span></label><label class="consentCheck"><input type="checkbox" name="dataNotice" required><span>${t.data}</span></label><p class="consentNote">${t.note}</p><button type="submit" class="btn consentSubmit">${t.submit}</button></form></section></div>`
}
function landing(){
 const t=landingText[landingLang];
 return `<div class="landingShell"><header class="landingHeader"><div class="wrap landingNav"><a class="brand" href="#giris" aria-label="Döngü giriş sayfası"><span class="donguMark"><img src="assets/dongu-logo.webp" width="1344" height="756" alt="Döngü" fetchpriority="high"></span></a><div class="landingLanguage" role="group" aria-label="${t.language}"><span>${t.language}</span><button type="button" data-act="language" data-id="tr" class="${landingLang==='tr'?'active':''}" aria-pressed="${landingLang==='tr'}">TR</button><button type="button" data-act="language" data-id="en" class="${landingLang==='en'?'active':''}" aria-pressed="${landingLang==='en'}">EN</button></div></div></header>
 <main class="landingMain"><div class="wrap landingGrid"><section class="landingHero"><div class="landingEyebrow"><i></i>${t.eyebrow}</div><h1>${t.title}</h1><p>${t.lead}</p><button type="button" class="btn landingStart" data-act="enterApp">${t.enter} <span aria-hidden="true">→</span></button><small>${t.hint}</small></section><aside class="landingPreview" aria-label="Döngü özellikleri"><div class="landingOrb"><span>↻</span></div><div class="landingPreviewCard"><strong>3</strong><span>${landingLang==='tr'?'birbirine bağlı alan':'connected spaces'}</span></div><div class="landingPreviewCard"><strong>0</strong><span>${landingLang==='tr'?'atık hedefi':'waste goal'}</span></div></aside></div>
 <section class="wrap landingInfo"><article class="landingAbout"><div class="landingIcon">01</div><h2>${t.about}</h2><p>${t.aboutText}</p><div id="researchPanel">${researchPanel()}</div></article><article><div class="landingIcon">02</div><h2>${t.how}</h2><p>${t.howText}</p><ol><li>${t.step1}</li><li>${t.step2}</li><li>${t.step3}</li></ol></article></section></main>
 <div class="routeLoader" role="status" aria-live="polite"><div><span class="loaderRing"></span><p>${t.loading}</p></div></div></div>`
}
function home(){const t=ui();return `<section class="hero">${header(path()==='nasil'?'nasil':'anasayfa')}
 <div class="wrap heroText"><div class="eyebrow"><i></i>${t.eyebrow}</div>
 <h1>${t.title}</h1>
 <p>${t.lead}</p></div></section>
 <main id="icerik" class="wrap" tabindex="-1"><section class="portals" aria-label="Kullanım alanları">
 <a class="portal b2b" href="#kurumsal"><img src="assets/sanayi.webp" alt=""><div class="portalCopy"><div class="badge">${ic('factory',26)}</div><h2>${t.business}</h2><p>${t.businessDesc}</p><span class="btn">${t.businessCta}</span></div></a>
 <a class="portal b2c" href="#bireysel"><img src="assets/pazar.webp" alt=""><div class="portalCopy"><div class="badge">${ic('basket',26)}</div><h2>${t.personal}</h2><p>${t.personalDesc}</p><span class="btn">${t.personalCta}</span></div></a>
 </section>
 <section id="nasil" class="how"><div class="row"><h2>${t.howTitle}</h2><div class="switch"><button class="on" data-act="how" data-id="kurumsal">${t.businessMode}</button><button data-act="how" data-id="bireysel">${t.personalMode}</button></div></div>
 <div class="steps" id="steps">${steps(false)}</div></section></main>`}
function steps(personal){
 const t=ui(),arr=personal?t.personalSteps:t.businessSteps;
 return arr.map(([ico,t,p])=>`<article>${ic(ico,28)}<h3>${t}</h3><p>${p}</p></article>`).join('')
}
function intro(label,title,desc,buttons){return `<div class="intro row"><div><div class="eyebrow">${label}</div><h1>${title}</h1><p>${desc}</p></div><div class="actions">${buttons}</div></div>`}
function note(){const demo=[...state.listings,...state.items].some(x=>x.demo);return `<div class="notice">${ic('info',17)}<span>${demo?'Örnek veriler dahil. ':''}${localOK?'Kayıtlar bu tarayıcıda saklanır.':'Kalıcı kayıt kapalı. Sayfa yenilendiğinde değişiklikler kaybolur.'}</span>${act('demo',demo?'Örnekleri kaldır':'Örnekleri yükle','text')}</div>`}
const stat=(label,value,ico,sub='')=>`<div class="stat"><span>${ic(ico,19)}${label}</span><strong>${value}</strong>${sub?`<small>${sub}</small>`:''}</div>`;
const empty=(title,desc,cta='')=>`<div class="empty">${ic('leaf',32)}<h3>${title}</h3><p>${desc}</p>${cta}</div>`;
const listing=i=>state.listings.find(x=>x.id===i);
const tabs=(items,v,action)=>`<div class="tabs">${items.map(([key,name])=>act(action,name,key===v?'on':'','',key)).join('')}</div>`;
function business(){
 const s=stats(state);return intro("Kurumsal","Malzeme pazarı","Üretim fazlasını yeni bir ham madde kaynağına dönüştürün.",act('newListing','İlan oluştur','btn','add'))+
 note()+`<div class="trustLegend" aria-label="Güven puanı renkleri"><b>Güven puanı</b><span class="high">90–98 yüksek</span><span class="medium">75–89 orta</span><span class="low">35–74 başlangıç</span></div><div class="stats">${stat('Satışa açık',n(sum(state.listings.filter(l=>l.kind==='Satış'),l=>available(state,l)))+' kg','box')}${stat('Açık talep',n(sum(state.listings.filter(l=>l.kind==='Talep'),l=>available(state,l)))+' kg','factory')}${stat('Planlanan eşleşme',n(s.allocated)+' kg','layers')}</div>
 ${tabs([['market','Tüm ilanlar'],['mine','İlanlarım'],['plan','Dağıtım planı ('+state.plans.length+')']],tab,'businessTab')}
 ${tab==='plan'?plans():`<div class="filters"><label class="search">${ic('search',20)}<input type="search" id="query" placeholder="Malzeme, şehir veya işletme ara" aria-label="İlan ara" value="${safe(query)}"></label><select id="typefilter" aria-label="Malzeme grubu">${opts(['Tüm malzemeler',...materials],cat)}</select><select id="kind" aria-label="İlan türü">${opts(['Tümü','Satış','Talep'],kind)}</select></div><div class="marketGrid" id="marketGrid">${cards()}</div>`}`
}
function cards(){
 const results=state.listings.filter(l=>(tab!=='mine'||!l.demo)&&(kind==='Tümü'||l.kind===kind)&&(cat==='Tüm malzemeler'||groupOf(l.type)===cat)&&[l.company,l.city,l.type,l.note,groupOf(l.type)].join(' ').toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr')));
 return results.map(l=>{const trust=trustProfile(l);return `<article class="listing"><div class="row"><span class="status ${l.kind==='Talep'?'blue':''}">${l.kind}</span><span class="trustBadge ${trust.tone}">Güven ${trust.score}/100</span><span class="meta">${l.demo?'Örnek · ':''}${safe(l.city)}</span></div><div class="listingProduct"><div><h3>${safe(l.type)}</h3><p>${safe(l.company)}</p>${contactLine(l)}</div><img class="listingPhoto" src="assets/${materialImage(l)}" alt="${safe(l.type)} ürün görseli" loading="lazy"></div><div class="quant"><strong>${n(available(state,l))} kg</strong><span>${money(l.price)}/kg ${l.kind==='Talep'?'üst sınır':''}</span></div><div class="row cardbottom">${act('detail','İlan detayı','text','',l.id)}${available(state,l)?act('match','Eşleşmeleri gör','btn light','',l.id):'<span class="meta">Planlandı</span>'}</div></article>`}).join('')||empty('İlan bulunamadı','Filtreleri değiştirin veya yeni bir malzeme ilanı oluşturun.',act('newListing','İlan oluştur','btn','add'))
}
const materialImage=l=>({Tekstil:'material-cotton.png',Karton:'material-cardboard.png',Ahşap:'material-wood.png',Metal:'material-metal.png',Plastik:'material-plastic.png',Cam:'material-glass.png'}[groupOf(l.type)]||'material-cardboard.png');
function trustProfile(l){
 const history=state.listings.filter(x=>x.company===l.company).length;
 const checks=[
  ['İşletme ve şehir bilgisi',Boolean(l.company&&l.city)],
  ['Miktar ve fiyat bilgisi',Boolean(l.type&&Number(l.kg)>0&&Number(l.price)>=0)],
  ['Malzeme açıklaması',String(l.note||'').trim().length>=42],
  ['İletişim bilgileri',Boolean(l.phone&&l.email)],
  ['İlan geçmişi',history>1]
 ];
 const score=Math.min(98,35+checks.filter(([,ok])=>ok).length*13);
 return {score,checks,band:score>=90?'Yüksek':score>=75?'Orta':'Başlangıç',tone:score>=90?'high':score>=75?'medium':'low'}
}
function trustPanel(l){
 const t=trustProfile(l);
 return `<section class="trustPanel ${t.tone}"><div class="row"><div><div class="eyebrow">Müşteri güveni</div><h3>Güven puanı</h3></div><strong class="trustScore">${t.score}<small>/100</small></strong></div><div class="trustBar"><i style="width:${t.score}%"></i></div><p class="trustBand">${t.band} · İlan bilgisi sinyalleri</p><div class="trustChecks">${t.checks.map(([label,ok])=>`<span class="${ok?'ok':''}">${ok?'✓':'○'} ${label}</span>`).join('')}</div><p class="hint">Bu puan prototipte bilgi tamamlığı ve ilan geçmişine göre hesaplanır. Kimlik, ödeme, teslimat veya işletme doğrulaması yerine geçmez.</p></section>`
}
function plans(){
 if(!state.plans.length)return empty('Dağıtım planı boş','Bir ilanda “Eşleşmeleri gör” seçeneğini kullanarak dağıtım planı hazırlayın.',act('businessTab','İlanları incele','btn','','market'));
 return `<div class="panel"><div class="row"><h3>Planlanan dağılım</h3><strong>${money(stats(state).worth)}</strong></div><p>Malzeme bedeli satış fiyatına göre hesaplanır. Nakliye hariçtir. Planlar hiçbir işletmeye gönderilmez.</p>${state.plans.map(p=>`<div class="dataRow"><div><b>${safe(listing(p.a).type)} · ${n(p.kg)} kg</b><p>${safe(listing(p.a).company)} → ${safe(listing(p.b).company)}${p.demo?' · Örnek':''}</p></div><strong>${money(p.kg*p.price)}</strong>${small('cancelPlan','Plandan çıkar','delete',p.id)}</div>`).join('')}</div>`
}
const item=i=>state.items.find(x=>x.id===i);
const nutritionCatalog=[
 ['yoğurt',61,3.5,4.7,3.3,0,121,.05,155,46,.5,.4,100],['domates',18,.9,3.9,.2,1.2,10,.27,237,5,13.7,0,150],['ıspanak',23,2.9,3.6,.4,2.2,99,2.7,558,79,28,.1,100],
 ['yumurta',143,12.6,.7,9.5,0,56,1.8,138,142,0,1.8,50],['pirinç',360,7.1,80,.7,1.3,28,1.2,115,1,0,0,100],['makarna',350,12,70,1.5,3,21,1.3,223,6,0,0,100],
 ['elma',52,.3,14,.2,2.4,6,.1,107,1,4.6,0,150],['muz',89,1.1,23,.3,2.6,5,.3,358,1,8.7,0,120],['yulaf',389,16.9,66.3,6.9,10.6,54,4.7,429,2,0,0,100],
 ['mercimek',352,24.6,63.4,1.1,10.7,56,6.5,677,6,4.5,0,100],['nohut',364,19.3,60.7,6,17.4,105,6.2,875,24,4,0,100],['tavuk',165,31,0,3.6,0,15,1.3,256,74,0,0.1,100],
 ['peynir',350,22,3,28,0,700,.2,100,120,0,1.5,30],['ekmek',265,9,49,3.2,2.7,100,3.6,230,491,0,0,40],['süt',61,3.2,4.8,3.3,0,113,.03,132,43,0,.45,200],['biber',20,.9,4.6,.2,1.7,10,.3,175,3,80,0,75],['havuç',41,.9,9.6,.2,2.8,33,.3,320,69,5.9,0,70],['bezelye',81,5.4,14.5,.4,5.7,25,1.5,244,5,40,0,80]
].map(([key,kcal,protein,carb,fat,fiber,calcium,iron,potassium,sodium,vitC,b12,serving])=>({key,kcal,protein,carb,fat,fiber,calcium,iron,potassium,sodium,vitC,b12,serving}));
function foodRef(name){const q=String(name||'').toLocaleLowerCase('tr');return nutritionCatalog.find(x=>q.includes(x.key))}
function foodGrams(i,ref){const qty=Number(i.qty)||0;const unit=String(i.unit||'').toLocaleLowerCase('tr');if(unit==='kg')return qty*1000;if(unit==='g')return qty;if(unit==='ml'||unit==='l')return qty*(unit==='l'?1000:1);if(unit==='adet')return qty*(ref?.serving||100);if(unit==='demet')return qty*100;if(unit==='paket')return qty*100;return qty*100}
function nutritionTotals(){const t={kcal:0,protein:0,carb:0,fat:0,fiber:0,calcium:0,iron:0,potassium:0,sodium:0,vitC:0,b12:0,grams:0,matched:0,unknown:[]};for(const i of state.items.filter(x=>x.status!=='waste')){const ref=foodRef(i.name);if(!ref){t.unknown.push(i.name);continue}const ratio=foodGrams(i,ref)/100;t.matched++;t.grams+=ratio*100;for(const k of ['kcal','protein','carb','fat','fiber','calcium','iron','potassium','sodium','vitC','b12'])t[k]+=ref[k]*ratio}return t}
function estimatedEnergy(p){const age=Number(p.age),height=Number(p.height),weight=Number(p.weight);if(age<18||!age||!height||!weight)return null;const base=p.sex==='Kadın'?10*weight+6.25*height-5*age-161:p.sex==='Erkek'?10*weight+6.25*height-5*age+5:(10*weight+6.25*height-5*age-78);const factor={Sedanter:1.2,'Hafif aktif':1.375,Orta:1.55,'Çok aktif':1.725}[p.activity]||1.2;return Math.round(base*factor)}
function macroTargets(p){const energy=estimatedEnergy(p);if(!energy)return null;return {energy,carb:[Math.round(energy*.45/4),Math.round(energy*.65/4)],protein:[Math.round(Math.max(Number(p.weight)*.8,energy*.10/4)),Math.round(energy*.35/4)],fat:[Math.round(energy*.20/9),Math.round(energy*.35/9)]}}
function balanceSignal(p,t){if(!t.matched)return {label:'Veri yetersiz',tone:'low',score:'—',text:'Önce ürünlerini gram/adet bilgisiyle kaydet; bu panel yalnızca kayıtlı ve eşleşen gıdaları analiz eder.'};const kcal=t.kcal||1;const carb=100*t.carb*4/kcal,protein=100*t.protein*4/kcal,fat=100*t.fat*9/kcal;let score=50;if(carb>=45&&carb<=65)score+=12;if(protein>=10&&protein<=35)score+=12;if(fat>=20&&fat<=35)score+=10;if(t.fiber/(kcal/1000)>=10)score+=8;if(p.plants==='Her gün')score+=6;if(p.processed==='Nadiren')score+=6;if(p.regularity==='Düzenli')score+=4;score=Math.max(30,Math.min(96,score));return {score,label:score>=75?'Daha dengeli':score>=55?'İyileştirilebilir':'Dengesiz sinyal',tone:score>=75?'good':score>=55?'mid':'low',text:`Kayıtlı gıdaların makro dağılımı yaklaşık karbonhidrat %${Math.round(carb)}, protein %${Math.round(protein)}, yağ %${Math.round(fat)}. Bu skor tıbbi değerlendirme değildir.`}}
function dietAdvice(p){const advice=[['Tabak dengesi','Ana öğünlerinde sebze veya meyve, tam tahıl ya da bulgur/pirinç ve protein kaynağını birlikte düşün.'],['Mutfağındaki ürünü önce değerlendir','Tarihi yaklaşan ürünü haftalık planına al; artan yemeği güvenli şekilde soğutup sakla.']];if(p.plants==='Nadiren')advice.push(['Sebze ve meyveyi artır','Her ana öğüne mevsiminde bir sebze, ara öğüne bir meyve eklemeyi dene.']);if(p.processed==='Sık')advice.push(['Paketli ürünleri azalt','Etiketlerde şeker, tuz ve doymuş yağ miktarlarını karşılaştır; her gün bir paketli ürünü daha az işlenmiş bir seçenekle değiştir.']);if(p.regularity==='Düzensiz')advice.push(['Öğün düzeni kur','Yoğun günler için yoğurt, meyve, kurubaklagil salatası veya tam tahıllı bir seçenek hazır tut.']);if(p.pattern!=='Karma')advice.push(['Çeşitliliği koru','Kurubaklagil, tam tahıl, sebze, meyve ve yağlı tohumları çeşitlendir. Vegan veya kısıtlı beslenmede B12, demir ve diğer gereksinimleri diyetisyenle planla.']);return advice.slice(0,5)}
function dietList(p){const near=stats(state).near.map(x=>x.name).slice(0,3);const protein=p.pattern==='Vegan'?'mercimek/nohut veya zenginleştirilmiş bitkisel içecek':p.pattern==='Vejetaryen'?'yumurta/yoğurt veya mercimek/nohut':'yumurta, yoğurt veya mercimek/nohut';const breakfast=p.pattern==='Vegan'?'Yulaf + zenginleştirilmiş bitkisel içecek + meyve':p.pattern==='Vejetaryen'?'Yulaf + yoğurt + meyve':'Yulaf + yoğurt veya yumurta + meyve';const lunch=`Bulgur veya tam tahıl + ${protein} + mevsim sebzesi`;const dinner=`${protein} + bol sebze + küçük bir tahıl porsiyonu`;return `<div class="dietMenu"><article><b>Kahvaltı</b><p>${breakfast}</p></article><article><b>Öğle</b><p>${lunch}</p></article><article><b>Ara öğün</b><p>Meyve + bir avuç kuruyemiş veya yoğurt</p></article><article><b>Akşam</b><p>${dinner}</p></article>${near.length?`<article class="dietUseFirst"><b>Önce değerlendir</b><p>Tarihi yaklaşan kayıtların: ${near.map(safe).join(' · ')}</p></article>`:''}</div>`}
function dietPage(menu){const p=state.dietProfile||{age:30,sex:'Belirtmek istemiyorum',height:170,weight:70,activity:'Orta',pattern:'Karma',regularity:'Düzenli',plants:'Bazen',processed:'Bazen',goal:'Dengeli beslenme',allergies:''};const t=nutritionTotals(),signal=balanceSignal(p,t),targets=macroTargets(p),advice=dietAdvice(p);const energyText=targets?`${targets.energy} kcal/gün · yalnızca yetişkinler için yaklaşık enerji tahmini`:'18 yaş altı veya eksik profil: enerji hedefi gösterilmiyor';const micro=[['Lif',`${n(t.fiber)} g`],['Kalsiyum',`${n(t.calcium)} mg`],['Demir',`${n(t.iron)} mg`],['Potasyum',`${n(t.potassium)} mg`],['C vitamini',`${n(t.vitC)} mg`],['B12',`${n(t.b12)} µg`]];return intro('Bireysel','Beslenme analizi','Kayıtlı gıdalarının yaklaşık makro ve seçili mikro besinlerini incele; sonucu genel denge göstergesi ve örnek menüyle birlikte gör.', '')+menu+`<section class="dietGrid"><div class="panel"><div class="badge">${ic('heart',24)}</div><h2>Profil ve alışkanlıklar</h2><p>Yaş, boy ve kilo yalnızca yaklaşık yetişkin enerji hesabı içindir; kayıtlı gıdaların günlük tüketim anlamına gelmez.</p>${form('dietForm',two(input('Yaş','age','type="number" min="13" max="100"',p.age),select('Cinsiyet','sex',['Kadın','Erkek','Belirtmek istemiyorum'],p.sex))+two(input('Boy (cm)','height','type="number" min="100" max="230"',p.height),input('Kilo (kg)','weight','type="number" min="25" max="250" step="0.1"',p.weight))+select('Hareket düzeyi','activity',['Sedanter','Hafif aktif','Orta','Çok aktif'],p.activity)+select('Beslenme düzenin','pattern',['Karma','Vejetaryen','Vegan'],p.pattern)+select('Öğün düzenin','regularity',['Düzenli','Düzensiz'],p.regularity)+select('Sebze ve meyve tüketimin','plants',['Her gün','Bazen','Nadiren'],p.plants)+select('Paketli/şekerli ürün tüketimin','processed',['Nadiren','Bazen','Sık'],p.processed)+select('Önceliğin','goal',['Dengeli beslenme','Bütçeyi koruma','İsrafı azaltma'],p.goal)+'<label> Alerji veya kısıt notu<textarea name="allergies" rows="2" maxlength="220" placeholder="Varsa yaz; otomatik menü bunu güvenlik açısından doğrulamaz.">'+safe(p.allergies||'')+'</textarea></label><p class="hint">Alerji, gebelik, diyabet, böbrek hastalığı veya başka bir sağlık durumun varsa bu paneli diyetisyen/hekime danışmadan kişisel plan yerine kullanma.</p>','Analizi güncelle')}</div><div class="panel dietResult"><div class="eyebrow">Denge göstergesi</div><div class="dietScore ${signal.tone}"><strong>${signal.label}</strong><span>${signal.score}${signal.score==='—'?'':'/100'}</span></div><p>${signal.text}</p><h3>Kayıtlı ürünlerden makrolar</h3><div class="dietMetrics">${[['Enerji',`${Math.round(t.kcal)} kcal`],['Protein',`${n(t.protein)} g`],['Karbonhidrat',`${n(t.carb)} g`],['Yağ',`${n(t.fat)} g`]].map(([a,b])=>`<div><span>${a}</span><strong>${b}</strong></div>`).join('')}</div><p class="hint">${energyText}. Makro referansı yetişkinlerde karbonhidrat %45–65, protein %10–35, yağ %20–35 aralığıdır; bu bir reçete değildir.</p><h3>Seçili mikro besinler</h3><div class="nutrientGrid">${micro.map(([a,b])=>`<div><span>${a}</span><strong>${b}</strong></div>`).join('')}</div><p class="hint">Değerler yaklaşık gıda kompozisyonu tahminidir; marka, pişirme, porsiyon ve etiket bilgisine göre değişir. Eşleşmeyen ürün sayısı: ${t.unknown.length}.</p></div></section><section class="panel dietPlan"><div class="eyebrow">Genel örnek menü</div><h2>Bugün için uygun başlangıç listesi</h2>${dietList(p)}${p.allergies?`<p class="hint"><b>Alerji/kısıt notun:</b> ${safe(p.allergies)} — bu menü otomatik olarak güvenli kabul edilmemelidir; uzmanla kontrol et.</p>`:''}<p class="hint">Bu liste kilo verme, kilo alma veya hastalık tedavisi için hazırlanmış diyet değildir. Kaynaklar: <a class="researchSource" href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noopener noreferrer">WHO sağlıklı beslenme</a> · <a class="researchSource" href="https://hsgm.saglik.gov.tr/depo/birimler/saglikli-beslenme-ve-hareketli-hayat-db/Dokumanlar/Rehberler/Turkiye_Beslenme_Rehber_TUBER_2022_min.pdf" target="_blank" rel="noopener noreferrer">TÜBER 2022</a> · <a class="researchSource" href="https://www.nationalacademies.org/read/27957/chapter/5" target="_blank" rel="noopener noreferrer">AMDR referansı</a>.</p></section>`}
function pantry(){
 const s=stats(state),diff=state.budget-s.spent;
 const menu=`<div class="tabs pantryMenu">${[['active','Mutfağım',''],['finance',ic('wallet',17)+' Bütçem','?butce'],['prices',ic('chart',17)+' Fiyat takibi','?fiyat'],['diet',ic('heart',17)+' Beslenme rehberi','?beslenme'],['near','Yaklaşanlar ('+s.near.length+')','?yaklasan'],['history','Geçmiş','?gecmis']].map(([key,name,ref])=>`<a href="#bireysel${ref}" ${key===pantryTab?'aria-current="page"':''}>${name}</a>`).join('')}</div>`;
 if(pantryTab==='finance')return budgetPage(menu);
 if(pantryTab==='prices')return intro('Bireysel','Fiyat takibi','Bir ürün seç, fiyatının nasıl değiştiğini ve hangi markette daha ucuz olduğunu gör.',act('newPrice','Fiyat ekle','btn','add'))+menu+pricePage();
 if(pantryTab==='diet')return dietPage(menu);
 return intro('Bireysel','Mutfağım','Alışverişini takip et, tarihi yaklaşan ürünleri önce kullan.',act('recipe','Yemek fikirleri','btn white','food')+act('newItem','Ürün ekle','btn','add'))+
 menu+note()+`<div class="stats kitchen"><div class="stat"><div class="row"><span>${ic('wallet',19)}Aylık mutfak bütçesi</span>${small('budget','Bütçeyi düzenle','edit')}</div><strong>${money(s.spent)} <em>/ ${money(state.budget)}</em></strong><div class="bar"><i style="width:${Math.min(100,s.spent/state.budget*100)}%;background:${diff<0?'#af4515':''}"></i></div><small>${diff<0?'Bütçe aşımı':'Kalan bütçe'} · ${money(Math.abs(diff))}</small></div>
 ${stat('Mutfağımdaki ürünler',s.active.length+' ürün','basket',s.over.length?s.over.length+' ürünün tarihi geçti.':'Tarihi geçmiş ürün yok.')}
 ${stat('Önce değerlendir',s.near.length+' ürün','clock','Tarihine en fazla 3 gün kalanlar')}</div>
 ${pantryTab==='active'?kitchenStorage(s)+budgetPreview():`<div class="panel inventory">${inventory(s)}</div>`}<p class="hint">STT son tüketim tarihini, TETT tavsiye edilen tüketim tarihini gösterir. Tahmini tarihler kişisel hatırlatmalardır. Harcama, eklediğiniz ürünlerin alış ayına göre hesaplanır.</p>`
}
function inventory(s){
 const rows=pantryTab==='near'?s.near:pantryTab==='history'?state.items.filter(i=>i.status!=='active').sort((a,b)=>b.closed.localeCompare(a.closed)):s.active;
 if(!rows.length)return empty('Bu listede ürün yok',pantryTab==='history'?'Tükettiğin ve israf olarak işaretlediğin ürünleri burada göreceksin.':pantryTab==='near'?'Önümüzdeki üç gün için hatırlatma yok.':'İlk ürününü ekleyerek takibe başla.',act('newItem','Ürün ekle','btn','add'));
 return rows.map(i=>{
  const {tag,tone}=foodTiming(i.date);
  return `<div class="dataRow foodrow"><div class="foodname"><b>${safe(i.name)}</b><p>${n(i.qty)} ${safe(i.unit)} · ${money(i.price)}${i.demo?' · Örnek':(i.store?' · '+safe(i.store):'')}</p>${act('foodPrice','Fiyatları gör','text priceLink','chart',i.id)}</div><div class="time"><span class="status ${tone}">${tag}</span><p>${i.label} · ${fmt(i.date)}</p></div>
  <div class="actions">${i.status==='active'?act('used','Tükettim','btn light','check',i.id)+act('waste','İsraf','plain','',i.id):`<span>${i.status==='used'?'Tüketildi':'İsraf'} · ${fmt(i.closed)}</span>`+small('undo','Geri al','undo',i.id)}${small('editItem','Ürünü düzenle','edit',i.id)}</div></div>`
 }).join('')
}
function impact(){
 const s=stats(state);
 return intro('Döngü','Etki paneli','Dağıtım planlarını ve mutfağındaki değişimi birlikte izle.',act('download','Raporu indir','btn','download'))+note()+
 `<section class="report"><div class="panel"><div class="badge">${ic('factory',24)}</div><h2>Kurumsal</h2><p>Planlanan işlemler · Tüm dönem</p>
 ${metrics([['Eşleşme',state.plans.length],['Planlanan malzeme',n(s.allocated)+' kg'],['Tahmini işlem tutarı',money(s.worth)]])}
 <p>Bu değerler dağıtım planına dayanır. Gerçek teslimat ve emisyon azaltımı ölçülmedi.</p><a href="#kurumsal" class="btn light">Malzeme pazarı</a></div>
 <div class="panel"><div class="badge">${ic('basket',24)}</div><h2>Bireysel</h2><p>Gıda kayıtları · Tüm dönem</p>
 ${metrics([['Tüketilen ürün',s.used.length],['İsraf edilen ürün',s.discarded.length],['İsraf maliyeti',money(sum(s.discarded,i=>i.price))]])}
 <p>İsraf maliyeti, israf olarak işaretlediğin ürünlerin toplam alış tutarıdır.</p><a href="#bireysel" class="btn light">Mutfağım</a></div></section>`
}
function engelsiz(){
 const institutions=[
  ['Türkiye Omurilik Felçlileri Derneği','Ortopedik engelli bireylerin tıbbi, mesleki, ekonomik ve sosyal yaşama katılımını destekleyen çalışmalar yürütür.','+90 212 661 16 61','iletisim@tofd.org.tr','https://tofd.org.tr/',['Alüminyum profil','Metal bağlantı parçaları','Plastik parçalar']],
  ['Türkiye Spastik Çocuklar Vakfı','Cerebral Palsy’li çocuklar ve aileleri için özel eğitim, rehabilitasyon ve sosyal destek çalışmaları yürütür.','0850 220 07 07','info@tscv.org.tr','https://www.tscv.org.tr/PageContent/tr/iletisim/1320',['Tekstil','Karton / mukavva','Plastik malzeme']],
  ['Altınokta Körler Derneği','Görme engelli bireylerin eğitim, istihdam, kültür ve bağımsız yaşam olanaklarına erişimini destekler.','0 312 363 77 46','altinokta1950@gmail.com','https://www.altinokta.org.tr/',['Karton / mukavva','Tekstil','Metal parçalar']]
 ];
 return intro('Dayanışma','Engelsiz yaşam','Ham maddeyi sosyal faydaya dönüştürün. İşletmelerin kullanılabilir malzemeleri, engelli bireylere yönelik destek çalışmalarına kaynak olabilir.',act('businessTab','Kurumsal pazara git','btn','box','market'))+
 `<section class="supportIntro panel"><div class="badge">${ic('leaf',24)}</div><h2>Ham madde karşılığı destek</h2><p>İşletmeler üretim fazlasını veya yeniden değerlendirilebilir ham maddelerini ilan eder. Hayır kurumları uygun ilanı seçerek işletmeyle doğrudan iletişime geçer. Satış, bağış veya takas koşulları taraflarca belirlenir ve kurumun engelli bireylere yönelik eğitim, erişilebilirlik, ekipman veya istihdam çalışmalarına katkı sağlar.</p><div class="supportFlow"><div><strong>1</strong><span>İşletme malzemeyi ilan eder</span></div><div><strong>2</strong><span>Kurum uygun malzemeyi seçer</span></div><div><strong>3</strong><span>Destek doğrudan kuruma ulaşır</span></div></div><p class="hint">Döngü bu prototipte ödeme, bağış makbuzu, teslimat veya kurum onayı işlemez. İletişime geçmeden önce kurumun güncel bilgilerini ve iş birliği koşullarını kendi kanallarından doğrulayın.</p></section>
 <section class="supportSection"><div class="row"><div><div class="eyebrow">İletişim ve ihtiyaçlar</div><h2>Doğrudan kurumlarla görüşün</h2></div><p>İş birliği ve malzeme kabul koşullarını kurumlarla teyit edin.</p></div><div class="supportGrid">${institutions.map(([name,desc,phone,email,url,needs])=>`<article class="supportCard"><div class="badge">${ic('heart',24)}</div><h3>${name}</h3><p>${desc}</p><div class="needs"><b>Örnek ham madde profili</b><div>${needs.map(need=>`<span>${need}</span>`).join('')}</div></div><dl><div><dt>Telefon</dt><dd><a href="tel:${phone.replace(/[^+\d]/g,'')}">${phone}</a></dd></div><div><dt>E-posta</dt><dd><a href="mailto:${email}">${email}</a></dd></div></dl><a class="text" href="${url}" target="_blank" rel="noopener noreferrer">Resmî iletişim sayfası ↗</a></article>`).join('')}</div><p class="hint needsNote">İhtiyaç profilleri yönlendirme amaçlıdır; kurumların güncel ve resmî talebi sayılmaz. Malzeme göndermeden veya ilan açmadan önce ilgili kurumdan teyit alın.</p></section>`
}
const metrics=arr=>arr.map(([label,v])=>`<div class="metric"><span>${label}</span><strong>${v}</strong></div>`).join('');
function render(){
 const p=path(),page={kurumsal:business,bireysel:pantry,etki:impact,engelsiz}[p],isLanding=!p||p==='giris';
 app.className=isLanding?'landing':page?'inner':'front';
 app.dataset.page=isLanding?'giris':p||'anasayfa';
 app.innerHTML=(isLanding?landing():(page?header(p)+'<main class="wrap workspace" id="icerik" tabindex="-1">'+page()+'</main>':home())+footer())+(entryConsent?'':consentOverlay());
 document.documentElement.lang=landingLang;
 const pageTitle=landingLang==='en'?({kurumsal:'Material market',bireysel:pantryTab==='finance'?'My budget':pantryTab==='prices'?'Price tracking':pantryTab==='diet'?'Nutrition guide':'My kitchen',etki:'Impact dashboard',engelsiz:'Accessible life'}[p]||'Home')+' · Döngü':({kurumsal:'Malzeme pazarı',bireysel:pantryTab==='finance'?'Bütçem':pantryTab==='prices'?'Fiyat takibi':pantryTab==='diet'?'Beslenme rehberi':'Mutfağım',etki:'Etki paneli',engelsiz:'Engelsiz yaşam'}[p]||'Kurumda ve evde sıfır atık')+' · Döngü';
 document.title=isLanding?'Döngü · Sıfır atık':pageTitle
}
function route(){
 if(modal.open)modal.close();
 if(path()==='icerik')return;
 kind='Tümü';cat='Tüm malzemeler';query='';tab='market';pantryTab=({'?butce':'finance','?fiyat':'prices','?beslenme':'diet','?yaklasan':'near','?gecmis':'history'})[location.hash.slice('#bireysel'.length)]||'active';
 if(pantryTab==='finance')initBudgetView();
 document.body.classList.remove('appLoading');
 render();if(path()==='nasil')$('#nasil').scrollIntoView();else window.scrollTo(0,0)
}
function popup(title,body){
 modal.innerHTML=`<div class="row modTitle"><h2 id="modalTitle">${title}</h2>${small('close','Kapat','close')}</div>${body}`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
const input=(title,name,attr='',v='')=>`<label>${title}<input required name="${name}" ${attr} value="${safe(v)}"></label>`;
const select=(title,name,values,v)=>`<label>${title}<select required name="${name}">${opts(values,v)}</select></label>`;
const form=(action,fields,submit='Kaydet',extra='')=>`<form id="${action}">${fields}<div class="submit">${extra}<button type="submit" class="btn">${submit}</button></div></form>`;
const cash='type="number" min="0" max="99999999" step="0.01" inputmode="decimal"';
const field='maxlength="72" pattern=".*\\S.*"';
const two=(a,b)=>`<div class="two">${a+b}</div>`;
function newListing(){
 const contactEnabled=kind==='Talep',contactDisabled=contactEnabled?'':' disabled',contactHidden=contactEnabled?'':' hidden';
 popup('İlan oluştur',form('listingForm',
 select('İlan türü','kind',['Satış','Talep'],kind==='Talep'?kind:'Satış')+
 '<p class="hint">Satmak istediğiniz malzeme için “Satış”, aradığınız malzeme için “Talep” seçin.</p>'+
 two(input('İşletme adı','company',field),input('Şehir','city',field,'Manisa'))+
 two(select('Malzeme grubu','group',materials,cat),select('Malzeme türü','type',types[cat]||types.Tekstil))+
  two(input('Miktar (kg)','kg','type="number" min="1" max="99999999" step="1"'),input('Birim fiyat (₺/kg)','price',cash))+
  `<div id="listingContactFields"${contactHidden}>`+
  two(input('Telefon numarası','phone',`type="tel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="+90 555 000 00 00"${contactDisabled}`),input('E-posta adresi','email',`type="email" autocomplete="email" maxlength="160" placeholder="ornek@firma.com"${contactDisabled}`))+
  '</div>'+
  '<p class="hint">Telefon ve e-posta yalnızca talep ilanı için sorulur.</p><p class="hint">Talep için ödeyeceğiniz en yüksek birim fiyatı yazın.</p><label>Malzeme özellikleri<textarea rows="3" name="note" maxlength="360" placeholder="Ölçü, kalite, teslim şartları…"></textarea></label><p class="hint">Bu prototipte ilanlar yalnızca kendi tarayıcınızda görünür.</p>','İlanı kaydet'));
}
const contactLine=l=>l?.demo&&l.phone&&l.email?`<p class="contactLine">İletişim: ${safe(l.phone)} · ${safe(l.email)}</p>`:'';
function details(l){
 popup(safe(l.type),`<p>${safe(l.company)} · ${safe(l.city)}${l.demo?' · Örnek işletme':''}</p>
 ${metrics([['İlan türü',l.kind],['Toplam miktar',n(l.kg)+' kg'],['Kalan miktar',n(available(state,l))+' kg'],[l.kind==='Satış'?'Birim fiyat':'Birim fiyat üst sınırı',money(l.price)+'/kg']])}${contactLine(l)}<p>${safe(l.note)||'Ek açıklama girilmedi.'}</p>${trustPanel(l)}<div class="submit">${!l.demo?act('removeListing','İlanı sil','danger','delete',l.id):''}${available(state,l)?act('match','Eşleşmeleri gör','btn','',l.id):'<b>Tümü planlandı</b>'}</div>`)
}
function match(l){
 const rows=propose(state,l);
 const pairs=rows.map(p=>{
  const other=listing(l.kind==='Satış'?p.b:p.a);
   return `<div class="pair"><div class="row"><b>${safe(other.company)}</b><strong>${n(p.kg)} kg</strong></div><span>${safe(other.city)} · ${sameCity(l,other)?'Aynı şehir':'Şehir dışı'} · ${money(p.price)}/kg${other.demo?' · Örnek':''}</span>${contactLine(other)}<p>${safe(other.note)}</p></div>`
 }).join('');
 popup('Önerilen dağıtım',`<p>${safe(l.company)} · ${l.kind} · ${safe(l.type)} · ${n(available(state,l))} kg</p>`+(rows.length?`<p>Tür ve fiyatı uyan ilanlar arasından önce aynı şehir, sonra avantajlı fiyat ve yüksek kapasite tercih edilir.</p>${pairs}
 ${metrics([['Eşleşen miktar',n(totalKg(rows))+' kg'],['Kalan',n(available(state,l)-totalKg(rows))+' kg'],['Satış fiyatıyla toplam',money(sum(rows,p=>p.price*p.kg))]])}
 <p class="hint">Ön eşleşmedir. Kalite, malzeme uygunluğu ve belgeler ayrıca kontrol edilmelidir. Nakliye hariçtir. İşletmelere bildirim gönderilmez.</p><div class="submit">${act('commit','Planı kaydet','btn','check',l.id)}</div>`:empty('Uygun karşı ilan yok','Aynı türde, fiyatı uyumlu, açık kapasitesi olan farklı bir işletme bulunamadı.',act('opposite','Karşı ilan ekle','btn','',''+l.id))))
}
function foodForm(i){
 popup(i?'Ürünü düzenle':'Ürün ekle',form('itemForm',
 `<input type="hidden" name="id" value="${i?.id||''}">`+foodNameFields(i)+
 two(input('Miktar','qty','type="number" min="0.01" step="0.01" max="999999"',i?.qty??1),select('Birim','unit',['adet','kg','g','L','ml','paket','demet'],i?.unit))+
 two(input('Toplam alış fiyatı (₺)','price',cash,i?.price),input('Alış tarihi','bought',`type="date" max="${day()}"`,i?.bought||day()))+
 storeField(i?.store,false)+
 two(select('Tarih türü','label',['STT','TETT','Tahmini'],i?.label),input('Takip edilecek tarih','date','type="date"',i?.date))+
 '<p class="hint">STT son tüketim tarihi, TETT tavsiye edilen tüketim tarihidir. Etiketsiz ürünlerde tahmini bir kontrol tarihi seçin.</p>','Kaydet',i?act('removeItem','Ürünü sil','danger','delete',i.id):''))
}
const recipePortions={ıspanak:100,yumurta:100,domates:150,makarna:80,yoğurt:150,elma:150,pirinç:75,havuç:80,bezelye:80,ekmek:60,peynir:40,yulaf:50,muz:100,süt:200,biber:80};
function recipeMacros(names){const t={kcal:0,protein:0,carb:0,fat:0};for(const name of names){const ref=foodRef(name),grams=recipePortions[name]||ref?.serving||100;if(!ref)continue;const ratio=grams/100;t.kcal+=ref.kcal*ratio;t.protein+=ref.protein*ratio;t.carb+=ref.carb*ratio;t.fat+=ref.fat*ratio}return {kcal:Math.round(t.kcal),protein:n(t.protein),carb:n(t.carb),fat:n(t.fat)}}
function recipes(){
 const active=stats(state).active.filter(i=>days(i.date)>=0);
 const ideas=[['Ispanaklı yumurta',['ıspanak','yumurta'],'Ispanağı sotele, yumurtaları ekleyip iyice pişir.'],['Domatesli makarna',['domates','makarna'],'Rendelenmiş domatesi zeytinyağıyla pişir ve haşlanmış makarnayla karıştır.'],['Yoğurtlu ıspanak',['yoğurt','ıspanak'],'Sotelenmiş ıspanağı soğutup yoğurtla karıştır. Üzerine nane serpebilirsin.'],['Elmalı yoğurt',['elma','yoğurt'],'Elmayı doğra, yoğurdun içine ekle ve tarçınla tamamla.'],['Sebzeli pilav',['pirinç','havuç','bezelye'],'Sebzeleri doğrayıp sotele. Pirinci ve suyu ekleyerek pişir.'],['Peynirli tost',['ekmek','peynir'],'Peyniri ekmek dilimlerinin arasına yerleştir ve kızart.'],['Muzlu yulaf',['yulaf','muz','süt'],'Süt ile yulafı pişir. Dilimlenmiş muz ekle.'],['Menemen',['domates','yumurta','biber'],'Biber ve domatesi sotele. Yumurtaları ekleyip iyice pişir.']];
 const mapped=ideas.map(([title,names,tip])=>{
 const found=names.map(t=>active.find(i=>i.name.toLocaleLowerCase('tr').includes(t)));
 return {title,names,tip,missing:names.filter((t,k)=>!found[k]),near:found.filter(i=>i&&days(i.date)<=3).length,macros:recipeMacros(names)}
 }).filter(x=>x.names.length>x.missing.length).sort((a,b)=>a.missing.length-b.missing.length||b.near-a.near);
 popup('Yemek fikirleri','<p>Mutfağındaki ürünlere göre öneriler. Tarihi geçmiş ürünler eşleşmeye dahil edilmez. Makrolar varsayılan tek porsiyon ve yaklaşık gıda değerlerine göredir.</p>'+(mapped.slice(0,5).map(x=>`<div class="pair"><b>${x.title}</b><p>${x.names.join(' · ')}</p><span>${x.missing.length?'Listende eksik olanlar · '+x.missing.join(', '):'Ana malzemeler mevcut'}</span><p class="recipeMacros">Yaklaşık ${x.macros.kcal} kcal · Protein ${x.macros.protein} g · Karbonhidrat ${x.macros.carb} g · Yağ ${x.macros.fat} g</p><p>${x.tip}</p></div>`).join('')||empty('Uygun tarif bulunamadı','Tarif listesindeki malzemelerle eşleşen bir ürün yok. Yeni ürünler ekleyebilirsin.')))
}
function confirmAction(title,desc,action,key=''){popup(title,`<p>${desc}</p><div class="submit">${act('close','Vazgeç','plain')}${act(action,'Onayla','btn','',key)}</div>`)}
function download(){
 const s=stats(state);
 const lines=['Döngü · '+fmt(day()),'Örnek kayıtlar dahil mi? '+([...state.listings,...state.items].some(i=>i.demo)?'Evet':'Hayır'),'','Kurumsal  /  Dağıtım planı','Planlanan malzeme '+n(s.allocated)+' kg','Tahmini işlem tutarı '+money(s.worth)+' (nakliye hariç)',...state.plans.map(p=>[listing(p.a).company+' → '+listing(p.b).company,listing(p.a).type,n(p.kg)+' kg',money(p.price*p.kg)].join(' · ')),'','Bireysel  /  Mutfak','Bu ayın bütçesi '+money(state.budget),'Bu ayın harcaması '+money(s.spent),'Tüm dönem tüketilen ürün '+s.used.length,'Tüm dönem israf edilen ürün '+s.discarded.length,'Toplam israf maliyeti '+money(sum(s.discarded,i=>i.price)),'','Rapor, yerel kayıtlardan oluşur. İşlemler ve çevresel etkiler doğrulanmamıştır.'];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));a.download='Dongu-'+day()+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function enterApp(){
 document.body.classList.add('appLoading');
 setTimeout(()=>{location.hash='anasayfa'},650)
}
function clearFilters(){kind='Tümü';query='';cat='Tüm malzemeler'}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-act]');if(!action)return;
 const {act:a,id:k}=action.dataset;
 switch(a){
 case 'menu':{const opened=$('#nav').classList.toggle('open');action.setAttribute('aria-expanded',String(opened));action.innerHTML=ic(opened?'close':'menu',25);break}
 case 'language':landingLang=k==='en'?'en':'tr';try{localStorage.setItem('dongu-lang',landingLang)}catch{}render();break;
 case 'consent':entryConsent=false;try{localStorage.removeItem('dongu-entry-consent-v1')}catch{}render();break;
 case 'research':{const panel=$('#researchPanel');if(panel)panel.innerHTML=researchPanel(k);break;}
 case 'enterApp':enterApp();break;
 case 'close':modal.close();break;
 case 'about':popup('Döngü hakkında','<p>Döngü, CampusHack 2026 için COP31’in sıfır atık temasından esinlenen bağımsız bir prototiptir. COP31’in resmî hizmeti değildir.</p><p>Kurumsal alanda üretim fazlası için bir dağıtım planı hazırlayabilir, bireysel alanda mutfak bütçeni ve ürün tarihlerini takip edebilirsin.</p><p>Örnek işletmeler ve örnek mutfak kayıtları kurgusaldır. Fiyat arşivi, kaynak bağlantıları verilen tarihli market fiyatlarından oluşur. Kendi verilerin bu tarayıcıda tutulur. İlanlar ve planlar üçüncü taraflara gönderilmez.</p><p><b>Geliştirici ekip:</b> Ömer Faruk Salmaşur, Ela Gürlek, Sıla Şeten, Rumet Güleker</p>');break;
 case 'how':action.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===action));$('#steps').innerHTML=steps(k==='bireysel');break;
 case 'businessTab':tab=k;clearFilters();render();break;
 case 'foodPrice':openFoodPrice(item(k));break;
 case 'newPrice':priceForm();break;
 case 'useWage':{const target=$('#planForm').elements.income;target.value=wage2026.toFixed(2);target.focus();break}
 case 'moneyPlan':case 'moneyAdd':case 'moneyEdit':case 'moneyDelete':case 'moneyConfirm':case 'moneyView':case 'moneyFilter':case 'moneyReport':case 'moneyDownload':case 'moneyReset':case 'moneyClear':budgetAction(a,k);break;
 case 'editPrice':priceForm(state.prices.find(x=>x.id===k));break;
 case 'removePrice':confirmAction('Fiyat kaydı silinsin mi?','Sadece bu fiyat kaydı silinecek.','delPrice',k);break;
 case 'delPrice':state.prices=state.prices.filter(r=>r.id!==k);save('Fiyat kaydı silindi.');break;
 case 'toggleSource':selectPriceProduct(k);break;
 case 'newListing':newListing();break;
 case 'detail':details(listing(k));break;
 case 'match':match(listing(k));break;
 case 'opposite':{const l=listing(k);newListing();let f=$('#listingForm').elements;f.kind.value=l.kind==='Satış'?'Talep':'Satış';f.group.value=groupOf(l.type);f.type.innerHTML=opts(types[f.group.value],l.type);f.price.value=l.price;f.city.value=l.city;f.kg.value=available(state,l);break}
 case 'commit':state.plans.push(...propose(state,listing(k)));tab='plan';save('Dağıtım planı kaydedildi.');break;
 case 'cancelPlan':state.plans=state.plans.filter(p=>p.id!==k);save('Miktar tekrar ilanlara eklendi.');break;
 case 'removeListing':confirmAction('İlan silinsin mi?','Bu ilana bağlı planlar da kaldırılacak.','delListing',k);break;
 case 'delListing':state.listings=state.listings.filter(l=>l.id!==k);state.plans=state.plans.filter(p=>p.a!==k&&p.b!==k);save('İlan silindi.');break;
 case 'recipe':recipes();break;
 case 'newItem':foodForm();break;
 case 'fridgeItem':showFridgeItem(item(k));break;
 case 'editItem':foodForm(item(k));break;
 case 'waste':case 'used':case 'undo':Object.assign(item(k),{status:a==='undo'?'active':a,closed:a==='undo'?null:day()});save(a==='undo'?'Ürün mutfağa geri alındı.':'Geçmişe eklendi. Geçmiş bölümünden geri alabilirsin.');break;
 case 'budget':popup('Aylık mutfak bütçesi',form('budgetForm',input('Aylık hedef (₺)','budget',cash.replace('min="0"','min="1"'),state.budget)+'<p class="hint">Her ay aynı bütçe hedefi kullanılır. Harcaman ay başında yeniden hesaplanır.</p>'));break;
 case 'removeItem':confirmAction('Ürün silinsin mi?','Alış tutarı da harcamalarından çıkarılacak.','delItem',k);break;
 case 'delItem':state.items=state.items.filter(i=>i.id!==k);save('Ürün silindi.');break;
 case 'demo':if([...state.listings,...state.items].some(x=>x.demo))confirmAction('Örnekler kaldırılsın mı?','Örnek ilanlar, bunlara bağlı planlar ve örnek gıdalar kaldırılır. Kendi kayıtların saklanır.','clearDemo');else{const d=seed();state.items.push(...d.items);state.listings.push(...d.listings);save('Örnekler eklendi.')}break;
 case 'clearDemo':state.items=state.items.filter(i=>!i.demo);state.listings=state.listings.filter(l=>!l.demo);state.plans=state.plans.filter(p=>!p.demo);save('Örnek veriler kaldırıldı.');break;
 case 'download':download();break;
 }
});
document.addEventListener('input',e=>{if(e.target.id==='query'){query=e.target.value;$('#marketGrid').innerHTML=cards()}});
document.addEventListener('change',e=>{
 if(e.target.id==='financeMonth'){changeBudgetMonth(e.target.value);return}
 if(e.target.id==='priceProduct')selectPriceProduct(e.target.value);
 if(e.target.id==='chartStore'){priceStore=e.target.value;$('#pricePlot').innerHTML=chartBody(currentProduct())}
 if(e.target.name==='kind'){
  const fields=$('#listingContactFields'),enabled=e.target.value==='Talep';
  if(fields){fields.hidden=!enabled;fields.querySelectorAll('input').forEach(input=>{input.disabled=!enabled;input.required=enabled})}
 }
 if(e.target.name==='group')$('#listingForm').elements.type.innerHTML=opts(types[e.target.value]);
 if(['typefilter','kind'].includes(e.target.id)){kind=$('#kind').value;cat=$('#typefilter').value;$('#marketGrid').innerHTML=cards()}
});
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));for(let k in v)v[k]=v[k].trim();
 if(f.getAttribute('id')==='entryConsentForm'){entryConsent=true;try{localStorage.setItem('dongu-entry-consent-v1','accepted')}catch{}render();toast((consentText[landingLang]||consentText.tr).saved);return}
 if(['expenseForm','planForm'].includes(f.getAttribute('id'))){saveFinance(f.getAttribute('id'),v);return}
 if(f.getAttribute('id')==='listingForm'){state.listings.unshift({...v,kg:+v.kg,price:+v.price,id:id()});clearFilters();tab='mine';save('İlan bu tarayıcıya kaydedildi.')}
 if(f.getAttribute('id')==='budgetForm'){state.budget=+v.budget;save('Bütçe güncellendi.')}
 if(f.getAttribute('id')==='dietForm'){state.dietProfile={pattern:v.pattern,regularity:v.regularity,plants:v.plants,processed:v.processed,goal:v.goal};save('Beslenme önerileri güncellendi.');return}
 if(f.getAttribute('id')==='priceForm'){savePrice(v);return}
 if(f.getAttribute('id')==='itemForm'){
 const row={...v,qty:+v.qty,price:+v.price};
 if(v.id){
 const target=item(v.id);
 if(target.demo && (row.store || row.name!==target.name || row.price!==target.price || row.qty!==target.qty || row.unit!==target.unit || row.bought!==target.bought))target.demo=false;
 Object.assign(target,row);
 if(pantryTab==='prices'){priceKey=personalKey(target);priceStore=''}
 }else{state.items.push({...row,id:id(),status:'active'});pantryTab='active';window.history.replaceState(null,'','#bireysel')}
 save(v.id?'Ürün güncellendi.':'Ürün mutfağına eklendi.')
 }
});
window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{if(e.target.closest('nav a,header a')&&$('#nav').classList.contains('open'))$('.hamb').click()});
route();
