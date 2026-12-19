'use strict';
// All calculations for the monthly statement use integer kuruş. Only purchases count as spending.
const spendingGroups={
 'Market':'#1b7954','Dışarıda yemek':'#ec9554','Ulaşım':'#528bc1','Ev ve faturalar':'#174338',
 'Eğitim':'#9377b7','Sağlık':'#b94e62','Giyim':'#caab38','Sosyal yaşam':'#52aa9a',
 'Abonelikler':'#bd6c98','Diğer':'#83928e'
};
const moneyGoals=['Birikim','Eğitim','Ulaşım','Ev ihtiyaçları','Mutfak','Sosyal yaşam','Onarım'];
const periodNow=()=>day().slice(0,7);
const periodTitle=m=>new Date(m+'-01T12:00:00').toLocaleDateString('tr-TR',{month:'long',year:'numeric'});
function moveMonth(m,offset){
 const d=new Date(m+'-01T12:00:00');d.setMonth(d.getMonth()+offset);return iso(d).slice(0,7)
}
const periodEnd=m=>m===periodNow()?day():iso(new Date(+m.slice(0,4),+m.slice(5),0));
const cents=v=>Math.round(Number(v)*100);
const tl=v=>v%100===0?money(v/100):displayPrice(v/100);
const signedTL=v=>v===null?'—':(v>0?'+':v<0?'−':'')+tl(Math.abs(v));
const netLabel=v=>v===null?'Gelir girilmedi':v>0?'Kâr':v<0?'Zarar':'Dengede';
const netClass=v=>v===null||!v?'neutral':v>0?'positive':'negative';
let finMonth='',finDemo=false,finFilter='';
function defaultDemo(){
 return state.items.some(x=>x.demo)&&!state.items.some(x=>!x.demo)&&!state.expenses.length&&!Object.keys(state.monthPlans).length;
}
// Dated examples keep the 2026 wage and its supporting prices in the same period.
const wage2026=28075.50, samplePeriods=['2026-12','2026-11'], sampleCutoff='2026-12-19';
const wageSource='https://www.csgb.gov.tr/poco-pages/asgari-ucret';
const sampleBus=33, sampleRent=22000, sampleLunch=205;
const sampleDue=[['16 otobüs yolculuğu',16*sampleBus],['Market ve pazar',2350],['5 öğle yemeği',5*sampleLunch],['İnternet payı',340]];
const sampleShare=sampleRent/2;
function initBudgetView(){finDemo=defaultDemo();finMonth=finDemo?samplePeriods[0]:periodNow();finFilter=''}
function demoMonth(m){
 const dec=m===samplePeriods[0];
 const rows=[];
 const add=(dt,category,name,amount,flex=false)=>rows.push({category,name,cost:cents(amount),flex,date:m+'-'+String(dt).padStart(2,'0')});
 add(1,'Ev ve faturalar','2+1 evde kira payı · 22.000 TL ÷ 2',sampleShare);
 add(2,'Ev ve faturalar','Elektrik ve su payı',380);
 add(4,'Ev ve faturalar','Doğal gaz payı',dec?650:490);
 add(6,'Ev ve faturalar','Apartman aidatı payı',275);
 add(7,'Ev ve faturalar','Cep telefonu paketi',520);
 const trips=dec?28:42;
 add(dec?18:30,'Ulaşım','Otobüs · '+trips+' biniş × '+sampleBus+' TL',trips*sampleBus);
 const lunches=dec?9:17, orders=dec?2:4;
 add(dec?18:27,'Dışarıda yemek','İş günlerinde öğle yemeği · '+lunches+' × '+sampleLunch+' TL',lunches*sampleLunch,true);
 add(dec?15:24,'Dışarıda yemek','Dürüm ve ayran · '+orders+' sipariş × 235 TL',orders*235,true);
 if(dec)add(17,'Sosyal yaşam','Gençlik Kafe · 3 kahve ve 4 çay',3*30+4*10,true);
 else add(23,'Sosyal yaşam','Arkadaşlarla kafede buluşma · 4 × 180 TL',4*180,true);
 add(12,'Sosyal yaşam','Sinema bileti ve atıştırmalık',dec?480:650,true);
 add(3,'Eğitim','Kitap ve kırtasiye',dec?310:440);
 add(5,'Market','Semt pazarı · meyve ve sebze',dec?670:1440);
 add(8,'Market','Kahvaltılık, bakliyat ve çay',dec?935:1360);
 add(11,'Market','Et, tavuk ve dondurulmuş gıda',dec?1280:1790);
 add(16,'Market','Temizlik ve kişisel bakım',dec?540:695);
 add(dec?18:29,'Market','Fırın · '+(dec?12:18)+' ekmek × 20 TL',(dec?12:18)*20);
 // Use individual observations from the same price archive as the price tracking tab.
 for(const name of ['Domates','Sütaş Yoğurt','Golden Elma','Filiz Burgu Makarna','Tat Baldo Pirinç']){
  const product=marketArchive.find(p=>p.name===name);
  const offer=product?.rows.filter(([d])=>d===(dec?sampleCutoff:'2026-11-03')).sort((a,b)=>a[2]-b[2])[0];
  if(offer)add(+offer[0].slice(-2),'Market',name+' · '+product.qty+' '+product.unit+' · '+offer[1],offer[2]);
 }
 if(!dec){
  add(21,'Ev ve faturalar','İnternet payı',340);
  add(19,'Giyim','Kışlık mont',2700);
  add(26,'Diğer','Telefon ekranı onarımı',1250);
 }
 return {rows,plan:{income:wage2026,pending:dec?sum(sampleDue,x=>x[1]):0,goal:dec?2000:1000,priority:'Eğitim'}};
}
function sampleNotes(b){
 const link=(url,label)=>`<a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
 const dec=b.m===samplePeriods[0];
 return `<details class="sampleNotes"><summary>Manisa · Net asgari ücret 28.075,50 TL <span>Hesap ve kaynaklar</span></summary>
 <p>İki ev arkadaşından birinin örnek bütçesi. ${dec?'19 Aralık 2026’ya kadar yapılan harcamalar ve ayın kalanı için planlanan ödemeler gösteriliyor.':'Kasım ayında mont ve telefon tamiri gibi tek seferlik giderler var.'} Kendi kayıtların bu örneğe eklenmez.</p>
 <ul><li>${link(wageSource,'Çalışma ve Sosyal Güvenlik Bakanlığı')} · 1 Ocak–31 Aralık 2026 dönemi için aylık net asgari ücret.</li>
 <li>${link('https://evdeger.net/piyasa/kiralik/manisa/yunusemre?rooms=2%2B1','Yunusemre kira ilanları')} · 19 Aralık’ta 2+1 evler için görülen 22.000 TL ortalama ilan bedelinin yarısı iki ayda da kira payı olarak alındı.</li>
 <li>${link('https://www.manisa.bel.tr/Haberler/45621_buyuksehirden-toplu-ulasimda-indirim.aspx','Manisa Büyükşehir Belediyesi')} · 5 Mart 2026 duyurusundaki kredi kartıyla biniş bedeli 33 TL.</li>
 <li>${link('https://www.manisakulishaber.com/manisada-ekmege-zam-geldi-230-gram-ekmek-20-tl-oldu','Manisa’da ekmek fiyatı')} · 230 gram ekmek 20 TL.${dec?' '+link('https://www.turkiyegazetesi.com.tr/ekonomi/belediyeden-genclik-kafe-cay-10-kahve-30-tl-1834822','Şehzadeler Gençlik Kafe')+' · Çay 10 TL, kahve 30 TL.':''}</li>
 <li>Market adı yazan ürünlerde ${link('https://guncelfiyatlar.tr/','Güncel Fiyatlar')} arşivindeki ${dec?'19 Aralık':'3 Kasım'} kayıtları kullanıldı. Diğer alışverişler, faturalar, öğünler ve adetler örnek tutarlardır.</li></ul>
 ${dec?'<p><b>Kalan ödemeler</b> · '+sampleDue.map(([name,amount])=>name+' '+money(amount)).join(' + ')+' = '+tl(b.pending)+'</p>':''}
 </details>`
}
function monthData(m,demo=false){
 const sample=demo?demoMonth(m):null;
 const plan=sample?.plan||state.monthPlans[m]||{};
 const food=demo?[]:state.items.filter(i=>!i.demo&&i.bought.startsWith(m+'-')).map(i=>({
  id:i.id,category:'Market',date:i.bought,name:i.name,cost:cents(i.price),food:true,wasted:i.status==='waste',details:n(i.qty)+' '+i.unit+(i.store?' · '+i.store:'')
 }));
 const other=sample?.rows||state.expenses.filter(r=>r.date.startsWith(m+'-')).map(r=>({...r,cost:cents(r.amount)}));
 const rows=[...food,...other].sort((a,b)=>b.date.localeCompare(a.date));
 const total=sum(rows,r=>r.cost),waste=sum(food.filter(r=>r.wasted),r=>r.cost);
 const groups=Object.keys(spendingGroups).map(label=>{
  const members=rows.filter(r=>r.category===label);
  return {label,color:spendingGroups[label],cost:sum(members,r=>r.cost),flex:sum(members.filter(r=>r.flex),r=>r.cost)}
 }).filter(g=>g.cost>0).sort((a,b)=>b.cost-a.cost);
 const income=plan.income==null?null:cents(plan.income),goal=cents(plan.goal||0),live=demo?m===samplePeriods[0]:m===periodNow();
 const pending=live?cents(plan.pending||0):0;
 const net=income===null?null:income-total;
 const end=net===null?null:net-pending;
 const room=end===null?null:end-goal;
 return {m,demo,live,rows,total,groups,income,net,pending,end,room,goal,waste,priority:plan.priority||'Birikim'};
}
function adviceFor(b){
 const flexible=b.groups.filter(g=>g.flex>0).sort((a,c)=>c.flex-a.flex);
 const top=flexible[0],gap=b.room===null?0:Math.max(0,-b.room);
 let cut,spend;
 if(top){
  const saving=Math.min(top.flex, gap||Math.max(1,Math.round(top.flex*.10)));
  cut='“'+top.label+'” için '+tl(top.flex)+' esnek harcama kaydettin. Gelecek ay '+(saving===top.flex?'bu esnek harcamayı kaldırırsan':'bunu '+tl(top.flex-saving)+' ile sınırlarsan')+' '+tl(saving)+' tasarruf edebilirsin.';
  if(gap>saving)cut+=' Hedefe ulaşmak için '+tl(gap-saving)+' daha gerekir.';
  else if(!gap&&top.flex>=100)cut+=' Bu, yaklaşık %10 kesinti demek.';
 }else if(b.waste){
  const most=b.rows.filter(r=>r.wasted).sort((a,c)=>c.cost-a.cost)[0];
  cut='İsraf olarak işaretlenen alışların toplamı '+tl(b.waste)+'. Bir sonraki alışverişte '+most.name+' için daha küçük bir miktar seçebilirsin.';
 }else if(b.groups.length){
  const main=b.groups[0];
  cut='En büyük giderin “'+main.label+'” kategorisinde '+tl(main.cost)+'. Esnek gider işaretlenmemiş. Azaltabileceğin bir harcamayı düzenleyip “Esnek” olarak seçebilirsin.';
 }else cut='Harcamalarını eklerken azaltabileceklerini “Esnek” olarak işaretle. Böylece ilk olarak hangi kalemi gözden geçirebileceğini görebilirsin.';
 if(b.room===null)spend='Gelir ve hedeflerini gir. Harcamaların, kalan ödemelerin ve birikim hedefinden sonra ne kadar ayırabileceğini hesaplayalım.';
 else if(!b.rows.length&&b.live)spend='Henüz harcama kaydı yok. Önce kira, faturalar ve diğer zorunlu giderlerini kaydet. Böylece ayırabileceğin tutarı daha doğru görebilirsin.';
 else if(b.end<0)spend=(b.live?'Planladığın ödemeler dahil ay sonunda ':'Bu ay ')+tl(-b.end)+' açık var. Yeni isteğe bağlı harcamaları erteleyebilirsin.';
 else if(b.room<0)spend='Giderler karşılanıyor. Birikim hedefine '+tl(-b.room)+' eksik kalıyor. Ek harcama yapmadan önce bu farkı kapatmayı düşünebilirsin.';
 else if(b.room===0)spend='Kayıtlı giderlerin ve birikim hedefin gelirin tamamını karşılıyor. Ek harcama için pay kalmıyor.';
 else{
  const ideas={'Eğitim':'kitap veya kurs','Ulaşım':'ulaşım kartı','Ev ihtiyaçları':'eksik ev malzemeleri','Mutfak':'alışveriş listendeki eksikler','Sosyal yaşam':'bir etkinlik','Onarım':'tamir veya bakım'};
  const part=Math.floor(b.room/2);
  spend=(b.live?'Kalan ödemeler ve birikim hedefinden sonra ':'Birikim hedefinden sonra ')+tl(b.room)+' kalıyor. ';
  spend+=b.priority==='Birikim'||!part?'Bu tutarı birikimine ekleyebilirsin.':'Örneğin '+ideas[b.priority]+' için '+tl(part)+' ayırabilir, kalan '+tl(b.room-part)+' tutarını yedekte tutabilirsin.';
 }
 return [cut,spend]
}
function budgetPreview(){
 const demo=defaultDemo(),b=monthData(demo?samplePeriods[0]:periodNow(),demo);
 return `<a class="panel miniCash" href="#bireysel?butce"><div><b>${ic('wallet',19)} Aylık harcamalar ${b.demo?'<small>· Örnek</small>':''}</b><p>${periodTitle(b.m)} · ${tl(b.total)}</p></div>
 <div class="miniChart"><div>${b.groups.map(g=>`<i style="background:${g.color};width:${100*g.cost/b.total}%" title="${g.label} · ${tl(g.cost)}"></i>`).join('')}</div>
 <p>${b.groups.slice(0,2).map(g=>g.label+' '+tl(g.cost)).join(' · ')||'Gelir ve harcamalarını ekleyerek başla.'}</p></div>
 <span class="text">Bütçemi incele →</span></a>`
}
function budgetMonths(){
 const months=new Set(Array.from({length:24},(_,k)=>moveMonth(periodNow(),-k)));
 for(const t of [...state.items.map(i=>i.bought.slice(0,7)),...state.expenses.map(r=>r.date.slice(0,7)),...Object.keys(state.monthPlans),finMonth])if(t&&t<=periodNow())months.add(t);
 return [...months].sort().reverse();
}
function budgetPage(menu){
 const b=monthData(finMonth,finDemo);
 if(!b.groups.some(g=>g.label===finFilter))finFilter='';
 const advice=adviceFor(b);
 const months=finDemo?samplePeriods:budgetMonths();
 const chooseMonth=`<select id="financeMonth" aria-label="Bütçe ayı">${months.map(m=>`<option value="${m}" ${finMonth===m?'selected':''}>${periodTitle(m)}</option>`).join('')}</select>`;
 const controls=`<div class="switch">${[['mine','Kendi bütçem'],['demo','Örnek bütçe']].map(([k,v])=>`<button data-act="moneyView" data-id="${k}" aria-pressed="${finDemo===(k==='demo')}" class="${finDemo===(k==='demo')?'on':''}">${v}</button>`).join('')}</div>`;
 return intro('Bireysel','Bütçem','Gelirini, giderlerini ve ay sonunda ne kadar paran kalacağını gör.',act('moneyPlan','Gelir ve hedefler','btn white','wallet')+act('moneyAdd','Harcama ekle','btn','add'))+menu+
 `<div class="finance"><div class="row periodBar">${chooseMonth}${controls}</div>
 ${b.demo?sampleNotes(b):`<p class="finNotice">${ic('info',16)}${localOK?'Kayıtların bu tarayıcıda saklanır. Örnek ürünler ve raf fiyatları hesaba katılmaz.':'Kalıcı kayıt kapalı. Değişikliklerin sayfayı yenilediğinde kaybolur.'}</p><p class="finNotice wageReference">${ic('wallet',16)}2026 net asgari ücret referansı: <b>${tl(wage2026)}</b> · <a href="${safe(wageSource)}" target="_blank" rel="noopener noreferrer">Resmî kaynak</a></p>`}
 <div class="cashGrid">${spendingGraph(b)}${summaryPanel(b)}</div>
 <div class="adviceGrid"><section><h3>${ic('layers',21)} Nereden kısabilirim?</h3><p>${safe(advice[0])}</p></section>
 <section><h3>${ic('leaf',21)} Neye bütçe ayırabilirim?</h3><p>${safe(advice[1])}</p></section></div>
 ${expenseLedger(b)}</div>`;
}
function spendingGraph(b){
 let offset=0;
 const arcs=b.groups.map(g=>{
  const portion=100*g.cost/b.total;
  const markup=`<circle cx="100" cy="100" r="82" pathLength="100" stroke="${g.color}" stroke-dasharray="${portion} ${100-portion}" stroke-dashoffset="${-offset}"><title>${g.label} · ${tl(g.cost)}</title></circle>`;
  offset+=portion;return markup
 }).join('');
 const chart=`<div class="donut"><svg viewBox="0 0 200 200" role="img" aria-label="Harcamaların kategorilere göre dağılımı"><g fill="none" stroke-width="29" transform="rotate(-90 100 100)"><circle cx="100" cy="100" r="82" stroke="#e9f0e8"/>${arcs}</g></svg>
 <div><span>Toplam gider</span><strong class="${tl(b.total).length>8?'longTotal':''}">${tl(b.total)}</strong><span>${b.rows.length} kayıt</span></div></div>`;
 const labels=b.groups.map(g=>`<button class="expenseKey" type="button" data-act="moneyFilter" data-id="${g.label}" aria-pressed="${finFilter===g.label}">
 <i style="background:${g.color}"></i><span>${g.label}</span><small>%${n(Math.round(1000*g.cost/b.total)/10)}</small><b>${tl(g.cost)}</b></button>`).join('');
 return `<section class="panel distribution"><h2>Harcama dağılımı</h2><p>${b.groups.length?'Ayrıntıları görmek için bir kategori seç.':'Harcama ekledikçe grafik oluşur.'}</p><div class="donutArea">${chart}<div class="expenseKeys">${labels||act('moneyAdd','İlk harcamamı ekle','btn light','add')}</div></div>
 ${b.waste?'<p class="wasteSum">Market giderinin '+tl(b.waste)+' tutarındaki kısmı israf olarak işaretlendi.</p>':''}</section>`;
}
function summaryPanel(b){
 const line=(name,value)=>`<div class="cashLine"><span>${name}</span><b>${value}</b></div>`;
 return `<section class="panel cashStatement">
 <div class="row"><h2>Ay sonu özeti</h2><span class="cashStatus ${netClass(b.end)}">${netLabel(b.end)}</span></div>
 <div class="netTotal">${signedTL(b.end)}</div>
 <p>${b.live?'Tahmini ay sonu bakiyesi':'Kayıtlara göre ay sonu bakiyesi'} · ${periodTitle(b.m)}</p>
 ${line(b.demo?'Net asgari ücret':'Aylık gelir',b.income===null?act('moneyPlan','Gelir gir','text','add'):tl(b.income))}
 ${line('Toplam gider',tl(b.total))}
 ${b.live?line('Şu anki bakiye',signedTL(b.net))+line('Kalan ödemeler',tl(b.pending)):''}
 ${line('Birikim hedefi',tl(b.goal))}
 ${line(b.room!==null&&b.room<0?'Hedef için eksik':'Hedef sonrası kalan',b.room===null?'—':tl(Math.abs(b.room)))}
 ${act('moneyReport','Ay sonu dökümü','btn','download')}</section>`;
}
function expenseLedger(b){
 const list=b.rows.filter(r=>!finFilter||r.category===finFilter);
 return `<section id="expenseLedger" class="panel ledger" tabindex="-1">
 <div class="row"><h2>${finFilter||'Tüm harcamalar'} <small>· ${tl(sum(list,r=>r.cost))}</small></h2>
 ${finFilter?act('moneyFilter','Tümünü göster','text','close'):act('moneyAdd','Harcama ekle','text','add')}</div>
 <p>${b.demo?'Örnek harcamalar · Yeni kayıtlar kendi bütçene eklenir.':'Mutfağına eklediğin ürünler alış tarihinde otomatik kaydedilir. Aynı alışverişi tekrar ekleme.'}</p>
 ${list.map(r=>`<div class="dataRow"><div><b>${safe(r.name)}</b><p>${fmt(r.date)} · ${r.category}${r.food?' · '+safe(r.details):r.flex?' · Esnek':' · Zorunlu'}${r.wasted?' · İsraf':''}</p></div><strong>${tl(r.cost)}</strong>
 ${b.demo?'':small(r.food?'editItem':'moneyEdit',safe(r.name)+' kaydını düzenle','edit',r.id)}</div>`).join('')||'<div class="noEntries">Bu ay henüz harcama yok.</div>'}</section>`
}
function changeBudgetMonth(m){
 finMonth=m;finFilter='';render();
 $('#financeMonth')?.focus({preventScroll:true});
}
function planForm(){
 const plan=state.monthPlans[finMonth]||{};
 const incomeDefault=plan.income??(finMonth.startsWith('2026-')?wage2026:undefined);
 const fields=`<p class="hint">${periodTitle(finMonth)} · Kendi bütçem</p>`+
 input('Bu ay eline geçen toplam gelir (₺)','income',cash,incomeDefault)+
 (finMonth.startsWith('2026-')?act('useWage','2026 net asgari ücretini kullan · 28.075,50 TL','text useWage','wallet'):'')+
 input('Birikim hedefi (₺)','goal',cash,plan.goal??0)+
 (finMonth===periodNow()?input('Bu ay ödenecek kalan tutar (₺)','pending',cash,plan.pending??0)+
 '<p class="hint">Gelecek faturalar gibi henüz kaydetmediğin giderlerin toplamını gir. Ödedikçe harcama ekle ve bu tutarı azalt.</p>':'')+
 select('Kalan para için önceliğim','priority',moneyGoals,plan.priority)+
 '<p class="hint">Bu plan yalnızca seçilen ay için geçerli. Birikim hedefi gider sayılmaz.</p>';
 popup('Gelir ve hedefler',form('planForm',fields,'Kaydet',plan.income!=null?act('moneyReset','Planı sil','danger','delete'):''));
}
function expenseForm(row){
 const date=row?.date||periodEnd(finMonth);
 const fields=`<input type="hidden" name="id" value="${row?.id||''}"><p class="hint">Kendi bütçem · Mutfağa eklediğin alışverişleri tekrar girme.</p>`+
 input('Harcama adı','name',field+' placeholder="Örn. Otobüs kartı"',row?.name)+
 two(input('Tutar (₺)','amount',cash.replace('min="0"','min="0.01"'),row?.amount),input('Harcama tarihi','date',`type="date" min="1900-01-01" max="${day()}"`,date))+
 select('Kategori','category',Object.keys(spendingGroups),row?.category)+
 select('Harcama türü','kind',['Zorunlu','Esnek'],row?.flex?'Esnek':'Zorunlu')+
 '<p class="hint">Azaltabileceğin harcamalar için “Esnek” seç. Öneriler bu seçime göre hesaplanır.</p>'+
 (!row&&state.monthPlans[periodNow()]?.pending>0?`<label class="deduct"><input type="checkbox" name="deduct">Tarih bu aya aitse kalan ödemelerden düş (en fazla ${money(state.monthPlans[periodNow()].pending)}).</label>`:'');
 popup(row?'Harcamayı düzenle':'Harcama ekle',form('expenseForm',fields,'Kaydet',row?act('moneyDelete','Harcamayı sil','danger','delete',row.id):''));
}
function saveFinance(which,v){
 finDemo=false;finFilter='';
 if(which==='planForm'){
  state.monthPlans[finMonth]={income:+v.income,pending:+(v.pending||0),goal:+v.goal,priority:v.priority};
  save('Aylık planın kaydedildi.');return
 }
 const row={id:v.id||id(),name:v.name,date:v.date,amount:+v.amount,category:v.category,flex:v.kind==='Esnek'};
 finMonth=row.date.slice(0,7);
 if(v.id)Object.assign(state.expenses.find(x=>x.id===v.id),row);
 else{
  if(v.deduct&&finMonth===periodNow()){
   const plan=state.monthPlans[finMonth];
   plan.pending=Math.max(0,cents(plan.pending)-cents(row.amount))/100;
  }
  state.expenses.unshift(row);
 }
 save(periodTitle(finMonth)+' için harcama kaydedildi.');
}
function budgetAction(a,k){
 switch(a){
 case 'moneyPlan':planForm();break;
 case 'moneyAdd':expenseForm();break;
 case 'moneyEdit':expenseForm(state.expenses.find(x=>x.id===k));break;
 case 'moneyDelete':confirmAction('Harcama silinsin mi?','Bu kayıt toplam giderinden çıkarılacak. Kalan ödemeler tutarını ayrıca güncelleyebilirsin.','moneyConfirm',k);break;
 case 'moneyConfirm':state.expenses=state.expenses.filter(x=>x.id!==k);save('Harcama silindi.');break;
 case 'moneyReset':confirmAction('Aylık plan silinsin mi?','Seçili ayın gelir, hedef ve kalan ödeme bilgileri silinir. Harcamaların korunur.','moneyClear');break;
 case 'moneyClear':delete state.monthPlans[finMonth];finDemo=false;save('Aylık plan silindi.');break;
 case 'moneyView':finDemo=k==='demo';finFilter='';if(finDemo&&!samplePeriods.includes(finMonth))finMonth=samplePeriods[0];if(!finDemo&&!samplePeriods.includes(periodNow())&&samplePeriods.includes(finMonth))finMonth=periodNow();render();break;
 case 'moneyFilter':finFilter=finFilter===k?'':k;render();$('#expenseLedger').focus({preventScroll:true});$('#expenseLedger').scrollIntoView({block:'start'});break;
 case 'moneyReport':popup('Ay sonu dökümü',reportContents(monthData(finMonth,finDemo))+`<div class="submit">${act('moneyDownload','Dökümü indir','btn','download')}</div>`);break;
 case 'moneyDownload':downloadStatement(monthData(finMonth,finDemo));break;
 }
}
function reportContents(b){
 const label=periodTitle(b.m)+(b.demo?' · Örnek bütçe':' · Kendi bütçem');
 const rows=[[b.demo?'Net asgari ücret':'Aylık gelir',b.income===null?'Girilmedi':tl(b.income)],['Toplam gider',tl(b.total)],['Gelir − gider',signedTL(b.net)]];
 if(b.live)rows.push(['Kalan ödemeler',tl(b.pending)]);
 rows.push([(b.live?'Tahmini ay sonu':'Ay sonu')+' · '+netLabel(b.end),signedTL(b.end)],['Birikim hedefi',tl(b.goal)],['Hedef sonrası fark',signedTL(b.room)]);
 return `<section class="statement"><h3>${label}</h3>
 <p>${b.live?fmt(b.demo?sampleCutoff:day())+' itibarıyla kaydedilen gelirden harcamalar ve kalan ödemeler çıkarılır.':'Kaydedilen gelirden o ayın harcamaları çıkarılır.'} Birikim hedefi kâr veya zarar hesabını değiştirmez.</p>
 ${metrics(rows)}${b.demo?sampleNotes(b):''}<h3>Gider kalemleri</h3>
 ${metrics(b.groups.map(g=>[g.label,tl(g.cost)]))||'<p>Bu aya ait harcama yok.</p>'}
 ${b.waste?'<p>Market giderine dahil israf tutarı '+tl(b.waste)+'</p>':''}
 <h3>Öneriler</h3>${adviceFor(b).map(s=>'<p>'+safe(s)+'</p>').join('')}</section>`
}
function statementHTML(b){
 return `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Döngü · ${periodTitle(b.m)}</title>
 <style>body{font:16px/1.5 system-ui,sans-serif;color:#123f31;max-width:740px;margin:32px auto;padding:0 20px}h1{letter-spacing:-.04em}h3{margin:22px 0 6px}p{color:#435f54;margin:8px 0 18px}.metric{display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid #cddfd3;padding:8px 0;break-inside:avoid;overflow-wrap:anywhere}strong{white-space:nowrap}h3{break-after:avoid}@media print{body{font-size:11pt}}</style>
 <h1>Döngü · Ay sonu dökümü</h1>${reportContents(b)}
 <h3>Harcama ayrıntıları</h3>${metrics(b.rows.map(r=>[fmt(r.date)+' · '+safe(r.name)+' · '+r.category+(r.food?' · Mutfak':r.flex?' · Esnek':' · Zorunlu'),tl(r.cost)]))||'<p>Harcama yok.</p>'}
 <p>Bu döküm ${fmt(day())} tarihinde ${b.demo?'örnek verilerle':'kişisel kayıtlardan'} hazırlandı.</p></html>`
}
function downloadStatement(b){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([statementHTML(b)],{type:'text/html;charset=utf-8'}));
 a.download='Dongu-'+b.m+(b.demo?'-ornek':'')+'-ay-sonu.html';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
