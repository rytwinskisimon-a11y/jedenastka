// Jedenastka: zasady gry.
// Ten sam plik działa w dwóch miejscach. W przeglądarce służy do pokazywania stanu gry (liczy energię, ceny, potencjał).
// Na serwerze wykonuje akcje gracza: sekcja „Serwer” na końcu pliku zawiera listę dozwolonych akcji i sprawdzanie ich danych.
// Przeglądarka niczego nie zapisuje sama. Każda akcja idzie na serwer, a ten odsyła nowy stan gry.
const CORE_V=112;
const EN_MS=90000;
let S=null,lastDraw=[],cardSel='k1',casBet='',casStake=1000,casRes=null,penRes=null,trPick=[],kLast=[],kSel=1;
// Czas gry. Serwer ustawia clockAt na chwilę żądania. Przeglądarka poprawia swój zegar o różnicę względem serwera (clockFix)
let clockFix=0,clockAt=null;
function now(){return clockAt!=null?clockAt:Date.now()+clockFix}
// Komunikaty i przejścia między ekranami. W przeglądarce pokazują się od razu, na serwerze zbierają się do odpowiedzi
const OUT={toasts:[],nav:null,gave:[]};
function toast(m){if(typeof showToast==='function')showToast(m);else OUT.toasts.push(String(m))}
function nav(id){if(typeof goClub==='function')goClub(id);else OUT.nav=id}
// Doba gry liczy się według czasu polskiego, niezależnie od tego, gdzie stoi serwer i gdzie siedzi gracz
const TZ='Europe/Warsaw';let tzF=null;
function wday(t){
  if(!tzF)tzF=new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'numeric',day:'numeric',weekday:'short'});
  const p={};for(const x of tzF.formatToParts(new Date(t)))p[x.type]=x.value;
  return {y:+p.year,m:+p.month,d:+p.day,wd:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday)};
}
function dayKey(p,shift){const d=new Date(Date.UTC(p.y,p.m-1,p.d+(shift||0)));return d.getUTCFullYear()+'-'+(d.getUTCMonth()+1)+'-'+d.getUTCDate()}
function today(){return dayKey(wday(now()))}
function evNow(){return evDay!=null?evDay:wday(now()).wd}
function wkId(){const p=wday(now());return dayKey(p,evNow()===0?-1:0)}
function loginState(){const L=S.login||(S.login={last:'',streak:0,days:[]});if(L.last!==today()&&L.last!==dayKey(wday(now()),-1))L.streak=0;return L}
const SK={atak:'Atak',obrona:'Obrona',podania:'Podania',bronienie:'Bronienie',celnosc:'Celność',strzaly:'Strzały',dosrodkowania:'Dośrodkowania',skutecznosc:'Skuteczność',kondycja:'Kondycja',szybkosc:'Szybkość',produkcja:'Produkcja'};
const POS={
  NAP:{n:'Napastnik',w:{atak:.3,skutecznosc:.25,strzaly:.2,celnosc:.15,szybkosc:.1}},
  POM:{n:'Pomocnik',w:{podania:.3,dosrodkowania:.2,atak:.15,obrona:.15,celnosc:.1,szybkosc:.1}},
  OBR:{n:'Obrońca',w:{obrona:.45,szybkosc:.2,podania:.2,dosrodkowania:.15}},
  BR:{n:'Bramkarz',w:{bronienie:.6,podania:.15,szybkosc:.15,obrona:.1}}};
const T_EN=10,T_EUR=20,T_MS=60000,Q_MAX=10,DAY_CAP=400,X_N=5,TR_EN=5,TR_MAX=10;
const COACH=[{id:'c1',n:'Marek Zadra',cl:'Klasa okręgowa',x:8,en:40,f:1,pot:3},{id:'c2',n:'Ilona Brzeska',cl:'Klasa krajowa',x:12,en:60,f:1.6,pot:5},{id:'c3',n:'Wiktor Halny',cl:'Klasa światowa',x:18,en:90,f:2.5,pot:8}];
const TRICKS=[['nozyce','Nożyce','atak'],['kiwka','Kiwka','atak'],['przewrotka','Przewrotka','strzaly'],['wolej','Wolej','strzaly'],['podcinka','Podcinka','celnosc'],['szczupak','Główka szczupakiem','skutecznosc'],['pietka','Piętka','podania'],['przerzut','Przerzut na skrzydło','podania'],['rabona','Rabona','dosrodkowania'],['wslizg','Wślizg','obrona'],['bark','Odbiór barkiem','obrona'],['robinsonada','Robinsonada','bronienie'],['piastkowanie','Piąstkowanie','bronienie'],['start','Start z miejsca','szybkosc']];
const JOBS=[['Roznoszenie ulotek klubu',0,60],['Koszenie murawy',300,80],['Pomoc w sklepie kibica',600,105],['Trening z juniorami',1000,135],['Sędziowanie meczów młodzieży',1500,170],['Występ w lokalnym radiu',2500,220],['Sesja reklamowa sponsora',4000,290],['Szkółka piłkarska dla dzieci',6000,380],['Komentowanie meczów w telewizji',9000,500],['Własny sklep sportowy',14000,680],['Kampania znanej marki',20000,900],['Akademia piłkarska',30000,1250],['Linia odzieży sportowej',45000,1750],['Udziały w sieci klubów fitness',70000,2500],['Własna stacja sportowa',100000,3600],['Sieć szkółek piłkarskich',150000,5200],['Własna marka sportowa',250000,7500],['Agencja menedżerska',400000,10500],['Fundusz sportowy',600000,14500],['Imperium medialne',800000,19000],['Legenda światowego futbolu',1000000,25000],['Globalna akademia',1500000,33000],['Własna liga zawodowa',2500000,45000],['Sieć stadionów',4000000,62000],['Ikona futbolu',6000000,85000]].map((j,i)=>({i,n:j[0],req:j[1],ppm:j[2]}));
const HOUSES=[{n:'Schronisko młodzieżowe',req:0,eur:0,cut:0,rest:15},{n:'Pokój w akademiku',req:500,eur:25000,cut:.1,rest:25},{n:'Kawalerka',req:2000,eur:75000,cut:.2,rest:35},{n:'Mieszkanie',req:6000,eur:230000,cut:.3,rest:45},{n:'Dom z ogrodem',req:15000,eur:700000,cut:.4,rest:60},{n:'Willa',req:40000,eur:1800000,cut:.5,rest:80},{n:'Rezydencja',req:100000,eur:9000000,cut:.6,rest:100},{n:'Posiadłość nad jeziorem',req:250000,eur:45000000,cut:.65,rest:120},{n:'Prywatna wyspa',req:600000,eur:200000000,cut:.7,rest:150},{n:'Zamek na wzgórzu',req:1500000,eur:1000000000,cut:.74,rest:180},{n:'Pałac legend',req:4000000,eur:5000000000,cut:.78,rest:220}],REST_MAX=3,REST_EUR=300;
// Majątek poza domem. Pojazd obniża ceny trenerów w ośrodku, samolot skraca szycie łatek i powiększa zapas energii.
// Ceny są ustawione pod zarobki gracza na danym etapie: suma cen wszystkiego, co jest odblokowane przy danym um, to mniej więcej tyle, ile sumienny gracz zarobi do tego czasu samą pracą po opłaceniu treningu.
// Dzięki temu o zakupie decyduje cena, a nie samo wymagane um, i euro nie odkłada się bez celu.
const CARS=[{n:'Pieszo',req:0,eur:0,cut:0},{n:'Hulajnoga',req:200,eur:15000,cut:.03},{n:'Rower',req:1000,eur:60000,cut:.06},{n:'Skuter',req:3000,eur:150000,cut:.1},{n:'Motocykl',req:8000,eur:300000,cut:.14},{n:'Auto miejskie',req:20000,eur:1250000,cut:.18},{n:'Terenówka',req:50000,eur:5500000,cut:.23},{n:'Auto sportowe',req:120000,eur:22000000,cut:.28},{n:'Limuzyna z kierowcą',req:300000,eur:90000000,cut:.34},{n:'Supersamochód',req:700000,eur:300000000,cut:.4}];
const PLANES=[{n:'Brak',req:0,eur:0,cut:0,en:0},{n:'Balon',req:30000,eur:2500000,cut:.1,en:20},{n:'Motolotnia',req:80000,eur:14000000,cut:.2,en:40},{n:'Awionetka',req:200000,eur:65000000,cut:.3,en:70},{n:'Helikopter',req:500000,eur:250000000,cut:.4,en:100},{n:'Odrzutowiec',req:1200000,eur:900000000,cut:.5,en:150},{n:'Prywatny liniowiec',req:3000000,eur:3000000000,cut:.6,en:200}];
const SLOT=['Koszulka','Spodenki','Getry','Korki','Opaska','Piłka'],C4='#b06be0';
const TIERS=[0,500,1000,2000,4000,8000,15000,30000,50000,80000,120000,180000,260000,360000,500000,700000,1000000,1400000,2000000,3000000,4500000,6500000],TNAME=['podwórkowej','szkolnej','amatorskiej','osiedlowej','okręgowej','regionalnej','ligowej','półzawodowej','zawodowej','drugoligowej','pierwszoligowej','ekstraklasowej','mistrzowskiej','pucharowej','reprezentacyjnej','kontynentalnej','elitarnej','światowej','galaktycznej','kosmicznej','mitycznej','nieśmiertelnej'],TCOL=['#8d96a0','#aab2bb','#cfd4da','#9ccf8f','#7fc97f','#4fb3a0','#3b8bd9','#5a7de0','#2bb3a3','#b7c94a','#d9b23c','#e0a030','#e08a2e','#e06a3a','#d9523f','#d04a7a','#c64fb0','#a45fd6','#8a6be0','#6f8df0','#e8e8f8','#ffffff'];
const SLOTDEF=[['ko','Koszulka','Koszulka','key'],['sp','Spodenki','Spodenki','szybkosc'],['ge','Getry','Getry','kondycja'],['kr','Korki','Korki','top'],['op','Opaska','Opaska','podania'],['pi','Piłka','Piłka','celnosc']];
const ITEMS=[];
TIERS.forEach((req,t)=>{const b=Math.max(10,Math.round(req*.04));SLOTDEF.forEach(d=>ITEMS.push({id:d[0]+'_'+t,slot:d[1],n:d[2]+' klasy '+TNAME[t],sk:d[3],b,req,t,eur:Math.max(1000,b*400),c:TCOL[t]}))});
ITEMS.push({id:'lg_ge',slot:'Getry',n:'Getry legendy',sk:'kondycja',pu:8,b:0,req:0,t:99,eur:0,c:C4,x:1},{id:'lg_sp',slot:'Spodenki',n:'Spodenki legendy',sk:'szybkosc',pu:8,b:0,req:0,t:99,eur:0,c:C4,x:1},{id:'lg_ko',slot:'Koszulka',n:'Koszulka legendy',sk:'key',pu:8,b:0,req:0,t:99,eur:0,c:C4,x:1},{id:'lg_kr',slot:'Korki',n:'Korki legendy',sk:'top',pu:8,b:0,req:0,t:99,eur:0,c:C4,x:1},{id:'lg_op',slot:'Opaska',n:'Opaska legendy',sk:'key',pu:10,b:0,req:0,t:99,eur:0,c:C4,x:1});
const ITEM={};
ITEMS.forEach(i=>ITEM[i.id]=i);
const OLDITEM={ko1:'ko_0',ko2:'ko_2',ko3:'ko_4',sp1:'sp_0',sp2:'sp_2',sp3:'sp_4',ge1:'ge_0',ge2:'ge_2',ge3:'ge_4',korki1:'kr_0',korki2:'kr_2',korki3:'kr_4',opaska:'op_2',rekawice:'rk_2',op3:'op_4',re3:'rk_4',pi1:'pi_0',pi2:'pi_2',pi3:'pi_4',ochr1:'ge_0',ochr2:'ge_2',pas:'ge_0'},OLDTIER=[0,2,4,5,7,8,10,12,13,15,16];
const BOTS=[['Start Jesionka',18],['Huragan Dębowa',20],['Grom Wierzbowa',21.5],['Iskra Młynów',23],['Tempo Lipiny',24.5],['Granit Zalesie',26],['Unia Kalinowo',27.5],['Sokół Brzeziny',29],['Czarni Borki',30.5],['Zryw Łąkowa',32],['Polonez Sadowa',34],['Orkan Kamionka',36],['Wiarus Topolin',38],['Błękitni Stawiska',40],['Meteor Klonowa',42]];
const NAT={
  PL:['Polska','h',['#fff','#dc143c']],DE:['Niemcy','h',['#000','#dd0000','#ffce00']],FR:['Francja','v',['#0055a4','#fff','#ef4135']],
  IT:['Włochy','v',['#009246','#fff','#ce2b37']],ES:['Hiszpania','h',['#aa151b','#f1bf00','#aa151b'],[1,2,1]],PT:['Portugalia','v',['#006600','#ff0000'],[2,3]],
  NL:['Holandia','h',['#ae1c28','#fff','#21468b']],BE:['Belgia','v',['#000','#fdda24','#ef3340']],EN:['Anglia','x',['#fff','#ce1124']],
  SC:['Szkocja','sal',['#005eb8','#fff']],HR:['Chorwacja','h',['#ff0000','#fff','#171796']],CZ:['Czechy','cz',[]],
  SK:['Słowacja','h',['#fff','#0b4ea2','#ee1c25']],UA:['Ukraina','h',['#0057b7','#ffd700']],AT:['Austria','h',['#ed2939','#fff','#ed2939']],
  CH:['Szwajcaria','sw',['#da291c','#fff']],SE:['Szwecja','n',['#006aa7','#fecc00']],DK:['Dania','n',['#c8102e','#fff']],
  NO:['Norwegia','n',['#ba0c2f','#fff','#00205b']],FI:['Finlandia','n',['#fff','#003580']],IS:['Islandia','n',['#02529c','#fff','#dc1e35']],
  HU:['Węgry','h',['#ce2939','#fff','#477050']],RO:['Rumunia','v',['#002b7f','#fcd116','#ce1126']],RS:['Serbia','h',['#c6363c','#0c4076','#fff']],
  BG:['Bułgaria','h',['#fff','#00966e','#d62612']],SI:['Słowenia','h',['#fff','#005da4','#ed1c24']],LT:['Litwa','h',['#fdb913','#006a44','#c1272d']],
  IE:['Irlandia','v',['#169b62','#fff','#ff883e']],GR:['Grecja','h',['#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf']],TR:['Turcja','tr',[]],
  BR:['Brazylia','br',[]],AR:['Argentyna','h',['#74acdf','#fff','#74acdf']],UY:['Urugwaj','h',['#fff','#0038a8','#fff','#0038a8','#fff','#0038a8','#fff','#0038a8','#fff']],
  CO:['Kolumbia','h',['#fcd116','#003893','#ce1126'],[2,1,1]],MX:['Meksyk','v',['#006847','#fff','#ce1126']],PE:['Peru','v',['#d91023','#fff','#d91023']],
  PY:['Paragwaj','h',['#d52b1e','#fff','#0038a8']],CL:['Chile','h',['#fff','#d52b1e'],null,['#0039a6',10,10]],SV:['Salwador','h',['#0f47af','#fff','#0f47af']],
  US:['USA','h',['#b22234','#fff','#b22234','#fff','#b22234','#fff','#b22234','#fff','#b22234','#fff','#b22234','#fff','#b22234'],null,['#3c3b6e',12,10.8]],
  CA:['Kanada','v',['#d52b1e','#fff','#d52b1e'],[1,2,1]],JP:['Japonia','d',['#fff','#bc002d']],NG:['Nigeria','v',['#008751','#fff','#008751']],
  SN:['Senegal','v',['#00853f','#fdef42','#e31b23']],CM:['Kamerun','v',['#007a5e','#ce1126','#fcd116']],GH:['Ghana','h',['#ce1126','#fcd116','#006b3f']],
  CI:['Wybrzeże Kości Słoniowej','v',['#f77f00','#fff','#009e60']],EG:['Egipt','h',['#ce1126','#fff','#000']]};
const SCORE={NAP:[.4,.15],POM:[.18,.3],OBR:[.05,.1],BR:[0,.01]};
const BANK_RATE=.01,BANK_DAYS=7,DUELS=5,DUEL_EN=5;
// Rywale do sparingu ulicznego. Każdy ma stały, jawny zestaw trzech trików (trik, poziom), więc można pod niego ułożyć własny zestaw.
const RIVALS=[['Kuba z podwórka',[['kiwka',1],['pietka',1],['wslizg',1]]],['Oskar Technik',[['pietka',2],['przerzut',2],['kiwka',2]]],['Szybki Leon',[['start',3],['nozyce',3],['bark',3]]],['Bruno Freestyle',[['rabona',4],['przewrotka',4],['pietka',5]]],['Mistrz osiedla',[['wslizg',6],['bark',6],['wolej',5]]],['Żongler z rynku',[['podcinka',7],['rabona',7],['robinsonada',6]]],['Legenda ulicy',[['nozyce',9],['przewrotka',8],['piastkowanie',8]]],['Król freestyle\'u',[['przewrotka',10],['rabona',10],['wslizg',10]]]].map(r=>{const set=r[1].map(x=>({id:x[0],l:x[1]})),pow=set.reduce((s,x)=>s+x.l,0);return {n:r[0],set,pow,lv:Math.round(pow/3)}});
const COLS={sn:{n:'Snajperzy',c:'#d9523f',p:'Napastnik'},rz:{n:'Rozgrywający',c:'#4a9be0',p:'Pomocnik'},df:{n:'Żelazna defensywa',c:'#a3a9b3',p:'Obrońca'},br:{n:'Ludzie z bramki',c:'#e0a11b',p:'Bramkarz'}};
// Karty legend: prawdziwe legendy piłki z celowo zmienionymi imionami i nazwiskami. Liczby to występy i gole w reprezentacji.
// Rzadkość: w każdej piątce kart trzy są zwykłe, czwarta rzadka, piąta epicka, a cztery największe nazwiska są legendarne.
// RAR_W to waga w losowaniu (zwykła 1, każda kolejna klasa kilka razy rzadsza), RAR_V to wartość karty w nagrodach i wymianach.
// RAR_U to wartość karty w nagrodach w um: tu rzadkie karty liczą się mocniej, bo um nie da się zamienić z powrotem na euro.
const CARD_LEG=[10,25,45,50],RAR_N=['zwykła','rzadka','epicka','legendarna'],RAR_G=['zwykłych','rzadkich','epickich','legendarnych'],RAR_W=[1,.45,.15,.05],RAR_V=[1,2,4,10],RAR_U=[1,3,10,40],PITY=10,UP_N=4;
// Nazwiska legend są całkiem wymyślone (26.12.2026). Nie wzorować ich na prawdziwych piłkarzach.
const CARDS=[['sn','Bolesław Wichura','atak',0,51,30],['sn','Gustaw Cieślewicz','strzaly',0,91,58],['sn','Konstanty Grzmot','skutecznosc',0,117,62],['sn','Leopold Jastrząb','szybkosc',0,51,32],['sn','Zygfryd Burzan','celnosc',1,115,68],
  ['rz','Hilary Kasztelan','podania',0,121,15],['rz','Roch Gawryło','dosrodkowania',0,77,7],['rz','Jędrzej Bursztyn','celnosc',0,90,16],['rz','Walenty Modrzew','kondycja',0,82,13],['rz','Kajetan Dębina','podania',1,107,11],
  ['df','Jeremiasz Skalny','obrona',0,98,5],['df','Szczepan Ostoja','obrona',0,119,7],['df','Anzelm Szymbark','szybkosc',0,66,5],['df','Alojzy Murawiec','kondycja',0,120,8],['df','Wacław Twardosz','obrona',1,77,4],
  ['br','Zachariasz Rygiel','bronienie',0,61,0],['br','Eustachy Zapora','bronienie',0,104,0],['br','Florian Warownik','bronienie',0,66,0],['br','Jacenty Rękawek','podania',0,95,0],['br','Jaromir Puklerz','bronienie',1,76,0],
  ['sn','Jurandir Tucano','atak',0,89,46],['rz','Anselmo do Prado','podania',0,85,11],['df','Brisinha','obrona',0,65,4],['br','Claudionor Serra','bronienie',0,56,0],['sn','Trovinho','skutecznosc',1,74,43],
  ['df','Fausto Balestra','obrona',0,64,5],['rz','Oreste Pirandola','podania',0,89,23],['sn','Gaspare Rivolta','strzaly',0,56,21],['br','Ermete Zoccolari','bronienie',0,74,0],['df','Leandro Malaspina','szybkosc',1,85,5],
  ['rz','Jacinto Hermida','podania',0,110,25],['rz','Ramiro Jimena','dosrodkowania',0,105,11],['sn','Emeterio Buitrago','celnosc',0,105,62],['df','Ferrán Herreros','obrona',0,61,5],['rz','Isidro Montalbán','podania',1,119,31],
  ['br','Korbinian Steg','bronienie',0,74,0],['df','Friedhelm Bergau','obrona',0,55,1],['rz','Lorenz Eichwald','kondycja',0,44,11],['sn','Gebhard Mühlstein','strzaly',0,78,43],['br','Oswin Kranich','bronienie',1,95,0],
  ['sn','Gervasio Batalla','atak',0,114,62],['rz','Osmar Arboleda','dosrodkowania',0,124,30],['df','Dardo Pasquini','obrona',0,83,7],['br','Ulpiano Filartiga','bronienie',0,99,0],['sn','Dionisio Aranda','skutecznosc',1,114,56],
  ['rz','Maxence Plantier','podania',0,100,13],['sn','Thibaud Auriac','szybkosc',0,48,26],['df','Marcellin Dessaux','obrona',0,101,7],['br','Firmin Barrault','bronienie',0,62,0],['rz','Zéphyrin Cazal','celnosc',1,47,4]].map((c,i)=>({id:'k'+(i+1),no:i+1,col:c[0],n:c[1],sk:c[2],r:CARD_LEG.includes(i+1)?3:i%5===4?2:i%5===3?1:0,m:c[4],g:c[5],nat:i<20?'PL':['BR','IT','ES','DE','AR','FR'][Math.floor((i-20)/5)],club:i%5}));
const NATG={PL:'Polski',BR:'Brazylii',IT:'Włoch',ES:'Hiszpanii',DE:'Niemiec',AR:'Argentyny',FR:'Francji'};
const LCLUB=['Gwiazda Północy','Błękitna Fala','Czerwone Lwy','Złote Orły','Stalowe Miasto'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=x=>Math.round(x).toLocaleString('de-DE');
const f1=x=>x>=100?fmt(x):x.toFixed(1).replace('.',',');
const f2=x=>x.toFixed(2).replace('.',',');
const short=x=>x>=1e9?f2(x/1e9)+' mld':x>=1e6?f2(x/1e6)+' mln':fmt(x);
// Koszulka daje bonus do umiejętności, którą wybrał gracz. Bez wyboru rozkłada go na kluczowe um według wag pozycji
// Umiejętność przedmiotu ze sklepu gracz wybiera przy zakupie i jest ona na stałe
function itemSk(it){return !it.x&&S.isk&&S.isk[it.id]?S.isk[it.id]:it.sk}
function bonus(k){let b=0;const w=POS[S.pos].w,tk=topKey();for(const id of Object.values(S.items)){const it=ITEM[id];if(!it)continue;const sk=itemSk(it),hit=sk===k?1:sk==='key'&&w[k]?w[k]:sk==='top'&&k===tk?1:0;if(hit)b+=(it.pu?um()*it.pu/100:itemB(it))*hit}return Math.round(b)}
function topKey(){const w=POS[S.pos].w;return Object.keys(w).sort((a,b)=>w[b]-w[a])[0]}
function itemText(it){const v=it.pu?'+'+fmt(Math.round(um()*it.pu/100))+' um, czyli '+it.pu+'% Twoich um łącznie':'+'+fmt(itemB(it))+' um'+(ptOf(it.id)?' (w tym łatka +'+fmt(ptB(ptOf(it.id).t))+')':'');const sk=itemSk(it);return sk==='key'?'kluczowe um '+v+(it.pu?', rozdzielone według wag':' łącznie, według wag'):sk==='top'?SK[topKey()]+' '+v+' (Twoja najważniejsza um)':SK[sk]+' '+v}
function ensureKit(){
  if(!S.inv){S.inv=Object.values(S.items||{});S.kitV=0}
  // Porządki po zmianach w sprzęcie: rękawice zniknęły z gry, a miejsce „Ręce” nazywa się teraz „Opaska”
  if(S.items['Ręce']!==undefined){const id=S.items['Ręce'];delete S.items['Ręce'];if(ITEM[id]&&!S.items.Opaska)S.items.Opaska=id}
  if(S.inv.some(id=>!ITEM[id]))S.inv=S.inv.filter(id=>ITEM[id]);
  for(const k in S.items)if(!ITEM[S.items[k]]||ITEM[S.items[k]].slot!==k)delete S.items[k];
  // dawne przeszywanie sprzętu zastąpiły łatki; łatka z przedmiotu, którego już nie ma, wraca do zapasu
  if(S.mq)delete S.mq;
  if(S.pt)for(const p of S.pt.list)if(p.on&&!S.inv.includes(p.on))p.on=null;
  if(S.kitV===3)return;
  const v2=S.kitV===2,mp=id=>{if(v2){const m=/^([a-z]{2})_(\d+)$/.exec(id);return m&&OLDTIER[+m[2]]!=null?m[1]+'_'+OLDTIER[+m[2]]:id}return OLDITEM[id]||id};
  S.inv=[...new Set(S.inv.map(mp).filter(id=>ITEM[id]))];
  const old=Object.values(S.items||{}).map(mp).filter(id=>ITEM[id]);S.items={};
  for(const id of old){const it=ITEM[id],cu=ITEM[S.items[it.slot]];if(!cu||itemRank(cu)<itemRank(it))S.items[it.slot]=id}
  S.kitV=3;
}
function wear(id){const it=ITEMS.find(i=>i.id===id);if(!it||!S.inv.includes(id))return;S.items[it.slot]=id;toast('Założono: '+it.n)}
function unwear(slot){if(S.items[slot]){delete S.items[slot];toast('Zdjęto: '+slot.toLowerCase())}}
function eff(k){return S.sk[k]+bonus(k)}
function itemSum(){let s=0;for(const k in SK)if(k!=='produkcja')s+=bonus(k);return s}
function itemB(it){const p=ptOf(it.id);return it.b+(p?ptB(p.t):0)}
function itemRank(it){return it.x?1e12:it.b}
const NICI_PACK=50,NICI_BUY=4;
function niciRate(){return 4+2*((S.fab&&S.fab.lv)||1)}
function niciCap(){return niciRate()*24}
function nici(){if(S.nici==null){S.nici=30;S.niciAt=now()}const add=Math.floor((now()-S.niciAt)/3600000*niciRate());if(add>0){S.nici=Math.max(S.nici,Math.min(niciCap(),S.nici+add));S.niciAt+=add/niciRate()*3600000}return S.nici}
// Łatki. Szyje się je w fabryce z kart, nici i euro, przez określony czas i po jednej naraz.
// Gotową łatkę przyszywa się do przedmiotu ze sklepu: dodaje mu stałą liczbę um. Każdy przedmiot mieści jedną łatkę.
const PT_MAX=40,PT_MIN=5;
function pts(){if(!S.pt)S.pt={cur:null,list:[],n:0};return S.pt}
function ptOf(itemId){return S.pt?S.pt.list.find(p=>p.on===itemId):undefined}
function ptB(t){return Math.max(5,Math.round(ITEM['ko_'+t].b/2))}
function ptFabNeed(t){return Math.max(1,Math.ceil((t-1)/2))}
function ptCost(t){return {n:1+Math.floor(t/3),col:COLK[t%4],nici:25*(t+1),eur:Math.round(ITEM['ko_'+t].eur*.25/100)*100,ms:Math.round((t+1)*PT_MIN*60000*(1-plane().cut))}}
function ptOffCost(t){return 10*(t+1)}
function ptSew(t,pk){
  ensureTrain();const P=pts();t=+t;
  if(P.cur)return toast('Szyjesz już jedną łatkę. Poczekaj, aż będzie gotowa.');
  if(P.list.length>=PT_MAX)return toast('Masz już '+PT_MAX+' łatek. Więcej się w fabryce nie zmieści.');
  if(um()<TIERS[t])return toast('Ta łatka wymaga '+fmt(TIERS[t])+' um z treningu.');
  if(S.fab.lv<ptFabNeed(t))return toast('Ta łatka wymaga fabryki na poziomie '+ptFabNeed(t)+'.');
  const c=ptCost(t),have=colCount(c.col);
  if(have<c.n)return toast('Za mało kart. Ta łatka kosztuje '+pl(c.n,KARTN)+' z kolekcji '+COLS[c.col].n+', masz '+have+'.');
  if(nici()<c.nici)return toast('Za mało nici. Potrzeba '+fmt(c.nici)+', masz '+fmt(S.nici)+'.');
  if(S.eur<c.eur)return toast('Za mało euro. Uszycie tej łatki kosztuje '+fmt(c.eur)+' €.');
  if(pk&&!payOk(c.col,c.n,pk))return toast('Te karty już się zmieniły. Wybierz je jeszcze raz.');
  payCards(c.col,c.n,pk);S.nici-=c.nici;S.eur-=c.eur;P.cur={t,end:now()+c.ms};toast('Szycie rozpoczęte: łatka klasy '+TNAME[t]+'.');
}
function processPatch(){const P=S.pt;if(!P||!P.cur||now()<P.cur.end)return 0;P.list.push({id:++P.n,t:P.cur.t,on:null});toast('Łatka klasy '+TNAME[P.cur.t]+' jest gotowa. Czeka w fabryce w „Moje łatki”.');P.cur=null;return 1}
function ptOn(pid,itemId){
  ensureTrain();const P=pts(),p=P.list.find(x=>x.id===pid),it=ITEM[itemId];if(!p||!it)return toast('Nie ma takiej łatki.');
  if(p.on)return toast('Ta łatka jest już przyszyta. Najpierw ją odpruj.');
  if(it.x)return toast('Do sprzętu legendy nie przyszyjesz łatki.');
  if(!S.inv.includes(itemId))return toast('Nie masz tego przedmiotu.');
  if(ptOf(itemId))return toast('Ten przedmiot ma już łatkę. Każdy mieści jedną.');
  p.on=itemId;toast('Łatka przyszyta. '+it.n+' daje teraz +'+fmt(itemB(it))+' um.');
}
function ptOff(pid){
  ensureTrain();const P=pts(),p=P.list.find(x=>x.id===pid);if(!p||!p.on)return toast('Ta łatka nie jest przyszyta.');
  const c=ptOffCost(p.t);if(nici()<c)return toast('Odprucie kosztuje '+fmt(c)+' nici, masz '+fmt(S.nici)+'.');
  S.nici-=c;p.on=null;toast('Łatka odpruta. Wraca do „Moje łatki”.');
}
// Sprucie wolnej łatki zwalnia miejsce i oddaje część nici. Połączenie dwóch wolnych łatek tej samej klasy daje jedną klasy wyższej:
// wychodzi drożej niż uszycie jej od zera, ale pozwala wykorzystać stare łatki, z których gracz wyrósł.
function ptScrapNici(t){return 10*(t+1)}
function ptScrap(pid){
  ensureTrain();const P=pts(),i=P.list.findIndex(x=>x.id===pid);if(i<0)return toast('Nie ma takiej łatki.');const p=P.list[i];
  if(p.on)return toast('Ta łatka jest przyszyta. Najpierw ją odpruj.');
  nici();const g=ptScrapNici(p.t);P.list.splice(i,1);S.nici+=g;toast('Łatka klasy '+TNAME[p.t]+' spruta. Odzyskano '+fmt(g)+' nici.');
}
function ptMergeCost(t){return 15*(t+2)}
function ptMerge(t){
  ensureTrain();const P=pts();t=+t;if(!(t>=0&&t<TIERS.length-1))return;
  const free=P.list.filter(p=>p.t===t&&!p.on);if(free.length<2)return toast('Do połączenia potrzebujesz dwóch wolnych łatek klasy '+TNAME[t]+'.');
  if(um()<TIERS[t+1])return toast('Łatka klasy '+TNAME[t+1]+' wymaga '+fmt(TIERS[t+1])+' um z treningu.');
  if(S.fab.lv<ptFabNeed(t+1))return toast('Łatka klasy '+TNAME[t+1]+' wymaga fabryki na poziomie '+ptFabNeed(t+1)+'.');
  const c=ptMergeCost(t);if(nici()<c)return toast('Połączenie kosztuje '+fmt(c)+' nici, masz '+fmt(S.nici)+'.');
  S.nici-=c;P.list=P.list.filter(p=>p!==free[0]&&p!==free[1]);P.list.push({id:++P.n,t:t+1,on:null});
  toast('Dwie łatki klasy '+TNAME[t]+' połączone w jedną klasy '+TNAME[t+1]+' (+'+fmt(ptB(t+1))+' um).');
}
function niciPrice(){return Math.round(NICI_PACK*4*wage()/100)*100}
function buyNici(){ensureTrain();if((S.day.nici||0)>=NICI_BUY)return toast('Na dziś koniec zakupów nici. Wróć jutro.');const c=niciPrice();if(S.eur<c)return toast('Za mało euro. Paczka nici kosztuje '+fmt(c)+' €.');nici();S.eur-=c;S.nici+=NICI_PACK;S.day.nici=(S.day.nici||0)+1;toast('Kupiono '+NICI_PACK+' nici')}
function um(){let s=0;for(const k in SK)s+=S.sk[k];return s}
function rating(){const w=POS[S.pos].w;let o=0;for(const k in w)o+=w[k]*Math.log(eff(k));return Math.exp(o)}
function wProd(){const w=POS[S.pos].w;let p=1;for(const k in w)p*=Math.pow(w[k],w[k]);return p}
function devPct(){const w=POS[S.pos].w;let g=0,u=0;for(const k in w)g+=w[k]*Math.log(Math.max(1,S.sk[k]));for(const k in SK)if(k!=='produkcja'&&k!=='kondycja')u+=S.sk[k];return Math.min(1,Math.exp(g)/(u*wProd()))}
// Podgląd klubu oczami asystenta (tylko strona): stawka w pracy i potencjał właściciela, bo od nich zależą ceny w klubie i siła zawodników komputera
let BOSS=null;
function potential(){if(BOSS)return BOSS.p;return Math.round(2*(um()-S.sk.produkcja+itemSum())*devPct())}
// Mnożnik talentu. Współczynnik ustawiony tak, żeby gracz wykorzystujący wszystko (pełny trening, najlepszy trener w ośrodku, karty, triki) dochodził do miliona um po około 180 dniach
function potMult(){return 1+.43*Math.pow(S.pot/400,.9)}
// Kondycja w meczu: ile trzeba jej mieć (część potencjału), żeby prawie nie tracić sił w drugiej połowie. Te same liczby są w bazie (fat_coef).
const KND={BR:.0125,OBR:.045,POM:.06,NAP:.045},KNL={BR:.10,OBR:.40,POM:.50,NAP:.40};
function kondNeed(){return Math.max(1,Math.round(potential()*KND[S.pos]/(1+TS_K.ko*tsL(1))))}
// Gwiazdki talentu (od sezonu 2): każdy próg talentu daje gwiazdkę, a gracz wkłada ją w jedną z trzech ścieżek po pięć poziomów. Talent się przy tym nie wydaje.
// S.ts = [Trening, Boisko, Kariera], S.tsS = sezon ostatniej zmiany wyboru
const TST=[150,300,500,800,1200,2000,3000,4500,6000,8000],TS_MAX=5,TS_K={tm:.03,fo:.05,ko:.08,eur:.02,en:5},TSN=['Trening','Boisko','Kariera'];
function tsOn(){return cardSeason()>=2}
function tsSum(){return Array.isArray(S.ts)?S.ts.reduce((a,b)=>a+(+b||0),0):0}
function tsFree(){return Math.max(0,TST.filter(x=>S.pot>=x).length-tsSum())}
function tsL(i){return tsOn()&&Array.isArray(S.ts)?Math.max(0,Math.min(TS_MAX,Math.floor(+S.ts[i]||0))):0}
function tsAdd(i){
  if(!tsOn())return toast('Gwiazdki talentu ruszają 10 stycznia, razem z sezonem 2.');if(![0,1,2].includes(i))return;
  if(!Array.isArray(S.ts))S.ts=[0,0,0];
  if(S.ts[i]>=TS_MAX)return toast('Ta ścieżka ma już wszystkie gwiazdki.');
  if(!tsFree()){const n=TST[tsSum()];return toast(n?'Następna gwiazdka czeka przy '+fmt(n)+' punktach talentu.':'Masz już wszystkie gwiazdki.')}
  energy();S.ts[i]++;toast('Gwiazdka dodana: '+TSN[i]+', poziom '+S.ts[i]+' z '+TS_MAX+'.');
}
function tsReset(){
  if(!tsOn()||!tsSum())return;if(S.tsS===cardSeason()){const n=cardSeasonNext();return toast('Wybór można zmienić raz w sezonie. Następna zmiana od '+n.d+'.'+(n.m<10?'0':'')+n.m+'.')}
  energy();S.ts=[0,0,0];S.tsS=cardSeason();toast('Gwiazdki są znowu wolne. Rozdaj je od nowa.');
}
function formMs(){return Math.round(FORM_MS*(1-.05*bld('c'))*(1-TS_K.fo*tsL(1)))}
function enMax(){return Math.min(600,100+Math.floor(eff('kondycja')/15))+plane().en+TS_K.en*tsL(2)}
function energy(){const mx=enMax();if(S.en>=mx){S.enAt=now();return S.en}const g=Math.floor((now()-S.enAt)/EN_MS);if(g>0){S.en=Math.min(mx,S.en+g);S.enAt+=g*EN_MS}return S.en}
function value(){return Math.round((um()*150+S.pot*400)/100)*100}
function trainGain(){return Math.round(T_EN*potMult())}
// Cena zwykłego treningu: T_EUR i pół euro za każdy punkt trenowanej umiejętności. Lepszy dom obniża ją o połowę tego, o ile skraca trening
function tCut(){return house().cut/2}
function tEur(k){return Math.max(T_EUR,Math.round((T_EUR+.5*Math.max(0,S.sk[k]||0))*(1-tCut())*(1-TS_K.tm*tsL(0))/5)*5)}
function qCost(){if(!Array.isArray(S.qc)||S.qc.length!==S.q.length)S.qc=S.q.map(()=>T_EUR);return S.qc}
let evDay=null;
const WEEK={1:{id:'rest',n:'Dzień odnowy',d:'Odpoczynek w domu oddaje o połowę więcej energii.',w:'Miasto, Dom'},2:{id:'duel',n:'Dzień pojedynków',d:'Wygrany sparing na triki płaci o połowę więcej.',w:'Miasto, Pojedynki'},3:{id:'coach',n:'Szkółka treningowa',d:'Trening w Ośrodku szkoleniowym daje o 25% więcej um.',w:'Trening, Ośrodek szkoleniowy'},4:{id:'pen',n:'Dzień karnych',d:'Każdy gol z rzutów karnych daje dwa razy więcej euro.',w:'Miasto, Rzuty karne'},5:{id:'pay',n:'Dzień wypłaty',d:'Każda praca płaci o 25% więcej.',w:'Miasto, Praca'},6:{id:'cards',n:'Dzień kolekcjonera',d:'Możesz kupić 8 losowań kart zamiast 5. Trwa też trening weekendowy, a zwykły trening ma limit 500 energii.',w:'Miasto, Karty'},0:{id:'match',n:'Dzień meczowy',d:'Premia za mecz ligowy jest o 25% wyższa. Trwa też trening weekendowy, a zwykły trening ma limit 500 energii.',w:'Klub i liga'}};
function evToday(id){const e=WEEK[evNow()];return !!e&&e.id===id}
function dkey(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
const FORM_MS=90*60000;
function form(){if(S.form==null){S.form=95;S.formAt=now()}const fm=formMs(),n=Math.floor((now()-S.formAt)/fm);if(n>0){S.form=Math.min(100,S.form+n);S.formAt+=n*fm}if(S.form>=100)S.formAt=now();return S.form}
function formK(){return .5+.5*form()/100}
function tire(x){form();S.form=Math.max(0,Math.min(100,S.form-x))}
// Nici zapisują się od razu, razem z resztą stanu. Wcześniej powstawały dopiero przy pierwszym użyciu, więc samo zaglądanie do fabryki
// pokazywało zawsze 30. Konta sprzed poprawki (mają fabrykę, a nie mają nici) dostają pełny magazyn, czyli tyle, ile fabryka zdążyła uprząść.
function ensureTrain(){if(!S.quests)S.quests={};if(S.fs==null){S.fs=um()>=300?FS_OLD:0;S.fsv=2}if(!S.fsv){if(S.fs>=1)S.fs++;S.fsv=1}if(S.fsv<2){if(S.fs>=5)S.fs++;S.fsv=2}if(S.fsv<3){if(S.fs>=FS_OLD)S.fs=um()>=1000?FS.length:FS_OLD;S.fsv=3}if(!S.fsD)S.fsD=today();fixJob();ensureKit();if(!S.cards)S.cards={};const fab0=!!S.fab;if(!S.fab)S.fab={lv:1,at:now()};if(S.nici==null){S.nici=fab0?niciCap():30;S.niciAt=now()}if(!S.bank)S.bank={amt:0,at:now()};if(!S.q){S.q=[];S.qAt=0}if(!S.tr)S.tr={lv:{},cur:null};if(!S.day||S.day.d!==today())S.day={d:today(),used:0,done:0,bonus:null}}
function bestKey(){const w=POS[S.pos].w;return Object.keys(w).sort((a,b)=>w[b]/S.sk[b]-w[a]/S.sk[a])[0]}
function weakest(){return Object.keys(POS[S.pos].w).sort((a,b)=>S.sk[a]-S.sk[b])[0]}
function rewEur(){return Math.round(80*wage()/100)*100}
// Produkcja podnosi stawki coraz wolniej i najwyżej dwukrotnie. Bez tej granicy zarobki rosły z każdym dniem pracy
// i po miesiącu euro przestawało mieć znaczenie przy cenach trenerów, łatek czy domów.
function prodMult(){const p=S.sk.produkcja||0;return 1+p/(p+20000)}
function jobRate(j){return Math.round(j.ppm*prodMult())}
function bestJob(){const u=um();let b=0;for(const j of JOBS)if(u>=j.req)b=j.i;return b}
function fixJob(){const J=S.job;if(J){S.eur+=J.pay!=null?J.pay:({ulotki:400,juniorzy:2000,reklama:6000}[J.id]||400);S.job=null}}
function house(){return HOUSES[S.house||0]}
// Nowy gracz trenuje cztery razy szybciej, dopóki nie dojdzie do 100 um, czyli do progu własnego klubu
const FAST_UM=100,FAST_K=.25;
function fastStart(){return um()<FAST_UM}
function tMs(){return T_MS*(1-house().cut)*(1-TS_K.tm*tsL(0))*(fastStart()?FAST_K:1)}
function car(){return CARS[S.car||0]||CARS[0]}
function plane(){return PLANES[S.plane||0]||PLANES[0]}
function prestige(){return (S.house||0)*10+(S.car||0)*10+(S.plane||0)*15}
function buyProp(list,key,i,what){
  const X=list[i];if(!X||i<=(S[key]||0))return;if(um()<X.req)return toast(X.n+': potrzeba '+fmt(X.req)+' um z treningu.');if(S.eur<X.eur)return toast('Za mało euro. '+X.n+' kosztuje '+fmt(X.eur)+' €.');
  S.eur-=X.eur;S[key]=i;toast('Kupiono: '+X.n+'. '+what(X));
}
function buyCar(i){buyProp(CARS,'car',i,X=>'Trenerzy w ośrodku szkoleniowym tańsi o '+Math.round(X.cut*100)+'%.')}
function buyPlane(i){buyProp(PLANES,'plane',i,X=>'Szycie łatek krótsze o '+Math.round(X.cut*100)+'%, zapas energii +'+X.en+'.')}
function buyHouse(i){
  const H=HOUSES[i];if(!H||i<=(S.house||0))return;if(um()<H.req)return toast('Ten dom wymaga '+fmt(H.req)+' um łącznie.');if(S.eur<H.eur)return toast('Za mało euro. '+H.n+' kosztuje '+fmt(H.eur)+' €.');
  S.eur-=H.eur;S.house=i;toast('Kupiono: '+H.n+'. Zwykły trening krótszy o '+Math.round(H.cut*100)+'% i tańszy o '+Math.round(H.cut*50)+'%.');
}
function rest(){
  ensureTrain();if((S.day.rest||0)>=REST_MAX)return toast('Na dziś koniec odpoczynku. Wróć jutro.');const rc=restCost();if(S.eur<rc)return toast('Odpoczynek kosztuje '+fmt(rc)+' €.');
  const e=energy(),mx=enMax();if(e>=mx&&form()>=100)return toast('Masz pełną energię i formę.');
  S.eur-=rc;S.en=Math.max(e,Math.min(mx,e+Math.round(house().rest*(evToday('rest')?1.5:1))));S.day.rest=(S.day.rest||0)+1;const f0=form();tire(-5);toast('Odpocząłeś. Energia +'+(S.en-e)+', forma +'+(S.form-f0)+'%.');
}
function working(){return S.job&&now()<S.job.end}
// Odpoczynek kosztuje ćwierć tego, co ta sama energia dałaby w pracy (najmniej REST_EUR), więc drożeje razem z zarobkami
function restCost(){return Math.max(REST_EUR,Math.round(house().rest*wage()*.25/50)*50)}
function prizeMult(){return Math.pow(2,8-S.lg.level)}
const TAC={n:{l:'Gra normalna',d:'bez zmian',f:1,a:1},o:{l:'Gra ofensywna',d:'więcej goli po obu stronach',f:1.2,a:1.15},d:{l:'Gra defensywna',d:'mniej goli po obu stronach',f:.85,a:.8}};
const FN=['Adam','Bartek','Cezary','Damian','Eryk','Filip','Grzegorz','Hubert','Igor','Jakub','Kamil','Marcin','Norbert','Oskar','Rafał','Szymon','Tomasz','Wojtek'],LN=['Zając','Wrona','Kruk','Bąk','Gil','Kos','Słowik','Dzięcioł','Borsuk','Jeleń','Sarna','Ryś','Żbik','Kuna','Bóbr','Sowa','Czapla','Jastrząb'];
function ensureClub(){
  const K=S.club;if(!K)return;
  if(K.budget==null){K.budget=0;K.fans=400;K.st=1;K.zg=40;K.zgb=1;K.tac='n';K.log=[];K.sponsor=null;K.lastInc=0}
  // zgranie na start to 40 (było 20): kluby przejęte wcześniej dostają brakujące 20 jeden raz
  if(!K.zgb){K.zg=Math.min(100,(+K.zg||0)+20);K.zgb=1}
  if(!K.mats){K.mats=K.mat!=null?matMix(K.mat):{c:12,m:8,s:4,d:6};delete K.mat;if(K.build===undefined)K.build=null;if(K.stage==null)K.stage=clubStage()}
  if(S.lg&&!S.lg.res)S.lg.res=[];
}
function clubLog(k,m){const L=S.club.log;L.unshift({t:now(),k,m});if(L.length>40)L.length=40}
function zoneK(){return S.lg.t.length>=16?3:2}
// Zawodnicy komputera w drużynie gracza mają część potencjału właściciela. Składa się na nią: stała podstawa 30%,
// Ośrodek treningowy i Akademia młodzieży (po 1,2% za poziom), poziom kadry (do 6%, rośnie z obozów i kart klubowych)
// trening kadry (1,5% za poziom, 10 poziomów, płatny z budżetu klubu, najwyżej raz na 20 godzin)
// oraz ogranie w meczach (do 10%, rośnie samo po wygranych i remisach).
const SQT_MAX=10,SQT_STEP=.015,SQT_CD=20*36e5;
// Ogranie kadry: zawodnicy komputera rozwijają się też sami, przez mecze o stawkę. Wygrana daje 3 punkty ogrania, remis 1.
// Każdy punkt to +0,04% potencjału właściciela, najwyżej 10% (250 punktów, czyli około 6 tygodni samych wygranych).
const SQX_WIN=3,SQX_DRAW=1,SQX_MAX=250,SQX_STEP=.0004;
function sqx(){return Math.max(0,Math.min(SQX_MAX,Math.floor((S.club&&+S.club.xp)||0)))}
function sqt(){return Math.max(0,Math.min(SQT_MAX,Math.floor((S.club&&+S.club.sqt)||0)))}
function sqtCost(){const l=sqt();return Math.round(30*(l+1)*(l+1)*wage()/100)*100}
function sqtWait(){return Math.max(0,((S.club&&+S.club.sqtAt)||0)+SQT_CD-now())}
function sqtUp(){
  ensureClub();const K=S.club;if(sqt()>=SQT_MAX)return toast('Kadra jest już wyszkolona na najwyższym poziomie.');
  if(sqtWait()>0)return toast('Zawodnicy odpoczywają po ostatnim treningu kadry. Następny za '+wkDur(sqtWait())+'.');
  const c=sqtCost();if(K.budget<c)return toast('Trening kadry kosztuje '+fmt(c)+' € z budżetu klubu.');
  K.budget-=c;K.sqt=sqt()+1;K.sqtAt=now();clubLog('info','Trening kadry: poziom '+K.sqt+'. Siła zawodników komputera: '+fmt(Math.round(aiQ()))+'.');
  toast('Trening kadry: poziom '+K.sqt+' z '+SQT_MAX+'. Każdy z zawodników komputera ma teraz siłę '+fmt(Math.round(aiQ()))+'.');
}
function aiParts(){const K=S.club;return {base:.30,a:.012*bld('a'),d:.012*bld('d'),q:Math.max(0,Math.min(.06,((K.q||220)/220-1)*.1)),t:SQT_STEP*sqt(),x:SQX_STEP*sqx()}}
function aiShare(){const p=aiParts();return p.base+p.a+p.d+p.q+p.t+p.x}
// Podstawa to 30% potencjału właściciela, ale nie mniej niż 220. Rozwój (trening kadry, ośrodek, akademia, obóz, ogranie) mnoży podstawę,
// więc działa od pierwszego poziomu także u gracza z małym potencjałem. Przy potencjale powyżej 733 wynik jest dokładnie taki jak: potencjał × aiShare.
function aiQ(){const K=S.club;return Math.max((K.q||220)*(1+.03*bld('d')),Math.max(220,potential()*.30)*aiShare()/.30)}
function strength(){return (4*potential()+10*aiQ())/14}
const PU=10;
function ensurePot(){if(!S||S.pv)return;if(S.club)S.club.q=Math.round(S.club.q*PU*10)/10;if(S.lg)for(const t of S.lg.t)t.s*=PU;if(S.match&&S.match.os)S.match.os*=PU;S.pv=1}
function strength0(){let s=0,w=0;for(const p of matchTeam()){const k=p.me?4:1;s+=k*p.r;w+=k}return s/w}
function stCap(lv){return Math.round(800*Math.pow(lv||S.club.st,1.5)/100)*100}
function stCost(){return Math.round(60*S.club.st*S.club.st*wage()/100)*100}
// Wpływ z biletów za jeden mecz u siebie: 0,015 stawki od widza. Dział marketingu nie zmienia ceny biletu, tylko przyspiesza przyrost kibiców
function homeInc(lv){const K=S.club;return Math.round(Math.min(stCap(lv||K.st),K.fans)*.015*wage()/10)*10}
function ticketPrice(){return Math.round(10*prizeMult())}
function zgCost(){return Math.round(2000*prizeMult()/10)*10}
function sponsorOffers(){
  const m=(1+Math.min(2,S.club.fans/20000))*(1+.1*bld('f'))*(1+.1*clubStage()),r=x=>Math.round(x*m*wage()/100)*100;
  return [{n:'Piekarnia Złoty Kłos',pay:r(25),win:0,mat:0,left:14},{n:'Auto-Serwis Tłok',pay:r(15),win:r(25),mat:0,left:20},{n:'Hurtownia Śruba',pay:r(8),win:0,mat:Math.round(12*m),left:30}];
}
// Loże działają od razu, także w trwającej umowie: f to poziom lóż z dnia podpisania, spNow dolicza różnicę
function spNow(sp){const r=sp&&sp.f!=null?Math.max(1,(1+.1*bld('f'))/(1+.1*sp.f)):1,x=v=>Math.round((+v||0)*r/100)*100;return {pay:x(sp&&sp.pay),win:x(sp&&sp.win)}}
function signSponsor(i){ensureClub();const K=S.club,o=sponsorOffers()[i];if(!o||K.sponsor)return;K.sponsor={...o,f:bld('f')};clubLog('info','Nowy sponsor: '+o.n+'. Umowa na '+o.left+' meczów.');toast('Podpisano umowę: '+o.n)}
// Rozbudowa klubu: oprócz euro potrzebne są materiały budowlane, budowa trwa i idzie tylko jedna naraz,
// a żaden budynek nie może mieć wyższego poziomu niż stadion. Poziomy składają się na etap klubu.
// Materiały: cegły, cement, stal i drewno. Każda budowa ma swój przepis, a zdobycze z meczów, składu i od sponsora dzielą się według jednej mieszanki.
const MATS={c:{n:'Cegły',p:.8},m:{n:'Cement',p:1},s:{n:'Stal',p:1.6},d:{n:'Drewno',p:1}},
  RECIPE={st:{c:.3,m:.3,s:.4},a:{c:.4,m:.3,d:.3},b:{c:.5,d:.5},c:{c:.4,m:.4,s:.2},d:{c:.3,m:.2,d:.5},e:{c:.4,d:.6},f:{m:.3,s:.7},g:{c:.3,m:.3,s:.2,d:.2}};
const MAT_BUY=40,STAGES=[0,5,15,30,50],STAGE_N=['klub osiedlowy','klub lokalny','klub regionalny','klub krajowy','potęga'];
function matMix(n){n=Math.max(0,Math.round(n));const c=Math.round(n*.35),m=Math.min(n-c,Math.round(n*.3)),d=Math.min(n-c-m,Math.round(n*.2));return {c,m,s:n-c-m-d,d}}
function matAdd(o){const M=S.club.mats;for(const t in MATS)M[t]=(M[t]||0)+(o[t]||0)}
function matTxt(o){return Object.keys(MATS).filter(t=>o[t]).map(t=>MATS[t].n.toLowerCase()+' '+fmt(o[t])).join(', ')}
function matNeed(k){const K=S.club,tot=k==='st'?10*K.st*K.st:6*(bld(k)+1)*(bld(k)+1),R=RECIPE[k]||{},o={};for(const t in R)o[t]=Math.ceil(tot*R[t]);return o}
function buildSecs(k){return k==='st'?7200*(S.club.st+1):3600*(bld(k)+1)}
function matPrice(t){return Math.max(10,Math.round(MATS[t].p*wage()/10)*10)}
function matLimit(){return MAT_BUY+10*bld('g')}
function matLeft(){const K=S.club;return Math.max(0,matLimit()-(K.mb&&K.mb.d===today()?K.mb.n:0))}
function clubPts(){let p=S.club.st-1;for(const k in BLD)p+=bld(k);return p}
function clubStage(){const p=clubPts();let s=0;for(let i=0;i<STAGES.length;i++)if(p>=STAGES[i])s=i;return s}
function shopInc(){return Math.round(bld('e')*(2+.0005*Math.min(stCap(),S.club.fans))*wage()/10)*10}
function buildStart(k){
  ensureClub();const K=S.club,isSt=k==='st';
  if(K.build)return toast('Trwa już inna budowa. Następną zaczniesz, gdy ta się skończy.');
  if(isSt){if(K.st>=15)return}else{if(!BLD[k]||bld(k)>=BLD_MAX)return;if(bld(k)>=K.st)return toast('Budynek nie może mieć wyższego poziomu niż stadion. Najpierw rozbuduj stadion.')}
  const c=isSt?stCost():bldCost(k),need=matNeed(k),miss=Object.keys(need).filter(t=>(K.mats[t]||0)<need[t]),secs=buildSecs(k),nm=isSt?'Stadion':BLD[k].n,lv=(isSt?K.st:bld(k))+1;
  if(K.budget<c)return toast('Za mało w budżecie klubu. Potrzeba '+fmt(c)+' €.');
  if(miss.length)return toast('Brakuje materiałów: '+miss.map(t=>MATS[t].n.toLowerCase()+' '+fmt(need[t]-(K.mats[t]||0))).join(', ')+'.');
  K.budget-=c;for(const t in need)K.mats[t]-=need[t];K.build={k,end:now()+secs*1000};clubLog('info','Ruszyła budowa: '+nm+', poziom '+lv+'. Potrwa '+Math.round(secs/3600)+' godz.');toast('Budowa ruszyła: '+nm+', poziom '+lv);
}
function stUp(){buildStart('st')}
function matBuy(t,x){
  ensureClub();const K=S.club,left=matLeft();x=Math.floor(x);if(!MATS[t]||!(x>0))return toast('Podaj rodzaj i liczbę materiałów.');
  if(left<=0)return toast('Dzisiejszy limit zakupu materiałów jest wykorzystany. Wróć jutro.');if(x>left)x=left;
  const c=x*matPrice(t),nm=MATS[t].n.toLowerCase();if(K.budget<c)return toast('Za mało w budżecie klubu. '+nm+' '+fmt(x)+' kosztuje '+fmt(c)+' €.');
  K.budget-=c;K.mats[t]=(K.mats[t]||0)+x;K.mb={d:today(),n:(K.mb&&K.mb.d===today()?K.mb.n:0)+x};clubLog('info','Kupiono materiały: '+nm+' '+fmt(x)+' za '+fmt(c)+' €.');toast('Kupiono: '+nm+' '+fmt(x));
}
// Upływ czasu w klubie: skład budowlany dokłada materiały, a skończona budowa podnosi poziom i może dać nowy etap
function clubTick(){
  const K=S.club;if(!K||!K.mats)return 0;let n=0;const g=bld('g');
  if(g){if(!K.matAt)K.matAt=now();const h=Math.floor((now()-K.matAt)/3600000);if(h>0){K.matF=(K.matF||0)+Math.min(h,72)*g;const w=Math.floor(K.matF/24);if(w){matAdd(matMix(6*w));K.matF-=w*24}K.matAt+=h*3600000;n++}}
  if(K.sponsor&&K.sponsor.f==null){K.sponsor.f=bld('f');n++}
  // Nowe trybuny przyciągają kibiców: 50 osób razy nowy poziom stadionu. stF to poziom, za który kibice już przyszli; stadion z klubu czołówki ma swoich
  if(K.stF==null){K.stF=K.fans>=1500?K.st:1;n++}
  if(K.build&&now()>=K.build.end){const k=K.build.k;K.build=null;n++;
    if(k==='st'){K.st=Math.min(15,K.st+1);clubLog('info','Stadion rozbudowany do poziomu '+K.st+': '+fmt(stCap())+' miejsc.')}
    else if(BLD[k]){(K.bld=K.bld||{})[k]=Math.min(BLD_MAX,bld(k)+1);if(k==='g')K.matAt=now();clubLog('info','Budowa skończona. '+BLD[k].n+': poziom '+bld(k)+'.')}
    const st=clubStage();if(st>(K.stage||0)){K.stage=st;matAdd(matMix(50*st));clubLog('info','Klub wszedł na etap '+(st+1)+' z 5: '+STAGE_N[st]+'. Nagroda: '+matTxt(matMix(50*st))+', lepsze oferty sponsorów i premia dla kadry.')}}
  if(K.st>K.stF){let f=0;for(let l=K.stF+1;l<=K.st;l++)f+=50*l;K.stF=K.st;K.fans+=f;clubLog('info','Nowe trybuny przyciągnęły '+fmt(f)+' kibiców.');n++}
  return n;
}
function zgTrain(){
  ensureClub();const K=S.club,c=zgCost();if(K.zg>=100)return toast('Zgranie jest już maksymalne.');if(K.budget<c)return toast('Trening zgrania kosztuje '+fmt(c)+' € z budżetu klubu.');
  K.budget-=c;K.zg=Math.min(100,K.zg+5);clubLog('info','Trening zgrania: drużyna zgrana w '+K.zg+'%.');toast('Zgranie '+K.zg+'%');
}
function donate(x){
  ensureClub();x=Math.floor(x);if(!(x>0))return toast('Podaj kwotę wpłaty.');if(x>S.eur)return toast('Nie masz tyle euro.');
  S.eur-=x;S.club.budget+=x;S.donT=donSum()+x;clubLog('info',S.name+' wpłacił do budżetu '+fmt(x)+' €.');toast('Wpłacono do budżetu '+fmt(x)+' €');
}
// Nazwisko nie powtarza się w jednej drużynie (pierwszy skład i ławka), żeby zawodników dało się odróżnić
function genName(r,used){let n,sn,g=0;do{sn=LN[Math.floor(r()*LN.length)];n=FN[Math.floor(r()*FN.length)]+' '+sn}while((used.has(n)||(used.has('~'+sn)&&g<80))&&++g<500);used.add(n);used.add('~'+sn);return n}
function teammates(){
  let s=5;for(const ch of S.club.name)s=(s*31+ch.charCodeAt(0))>>>0;
  const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},slots=['BR','OBR','OBR','OBR','OBR','POM','POM','POM','NAP','NAP','NAP'],mine=slots.indexOf(S.pos),used=new Set([S.name]);
  return slots.map((pos,i)=>i===mine?{n:S.name,pos,r:potential(),me:1}:{n:genName(r,used),pos,r:S.club.q*(1+.03*bld('d'))*(.92+r()*.16)});
}
function squadCost(){return Math.round(S.club.q*15/PU)*10}
// Każdy kolejny obóz jest o 20% droższy od poprzedniego, żeby talentu nie dało się kupować bez końca
function campCost(){return Math.round(8000*Math.pow(1.2,S.camps||0)/100)*100}
function poisson(l){const L=Math.exp(-l);let k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1}
function sorted(){return S.lg.t.map((t,i)=>({...t,i})).sort((a,b)=>b.p-a.p||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf)}
function newLeague(name,level,season,titles){
  const m=Math.pow(3.2,8-level)*Math.pow(1.15,titles||0),row=(n,s)=>({n,s,p:0,w:0,d:0,l:0,gf:0,ga:0});
  return {level,season:season||1,round:0,last:[],res:[],sc:{},t:[row(name,0),...BOTS.map(b=>row(b[0],b[1]*PU*m))]};
}
function newEntry(club){return {club,from:now(),to:null,m:0,w:0,d:0,l:0,gf:0,ga:0,g:0,a:0,cs:0,sm:0,sg:0,sa:0,seasons:[],best:8,promo:0,rel:0,titles:0}}
function cur(){return S.career[S.career.length-1]}
function ensureCareer(){
  if(S.career)return;S.career=[];
  if(S.club&&S.lg){const e=newEntry(S.club.name),r=S.lg.t[0];e.from=null;e.w=r.w;e.d=r.d;e.l=r.l;e.m=e.sm=r.w+r.d+r.l;e.gf=r.gf;e.ga=r.ga;e.best=S.lg.level;S.career.push(e)}
}
function leave(){
  settleMatch();S.cup=null;S.eu=null;S.typ=null;const C=cur();if(C.sm)C.seasons.push({no:S.lg.season,level:S.lg.level,place:null,m:C.sm,g:C.sg,a:C.sa});
  C.sm=C.sg=C.sa=0;C.to=now();S.club=null;S.lg=null;toast('Odszedłeś z klubu '+C.club+'. Historia została w Karierze.');
}
// Klub przejęty przez innego gracza, bo właściciela nie było 4 dni (wywołuje tylko serwer). Klub przechodzi w całości: zwracamy jego dorobek dla nowego właściciela.
const CL_KEEP=['q','kc','kd','kp','kx','st','stF','fm','to','tp','tt','tw','tac','xp','zg','zgb','bld','build','hue','sqt','sqtAt','fans','mats','matF','matAt','stage','budget','sponsor','lastInc'];
function clubLost(){if(!S.club)return 'Ten gracz nie ma klubu.';const K=S.club,O={};for(const k of CL_KEEP)if(K[k]!==undefined)O[k]=K[k];leave();return {club:O}}
// Pierwsze kroki: krótka lista celów dla nowego gracza, po kolei. Każdy daje nagrodę, głównie energię, żeby pierwsza wizyta nie skończyła się po kilku minutach.
// S.fs to numer bieżącego kroku. S.fsv: które wstawione kroki numer już uwzględnia (1: karne na drugim miejscu, 2: także sponsor po klubie, 3: kroki od 250 do 1000 um); starsze konta są przesuwane.
// S.fsD: dzień, w którym zaczął się bieżący krok („Wróć jutro”). S.fsL: gracz zmienił już skład albo taktykę. FS_OLD: tyle kroków miała lista przed wydłużeniem do 1000 um.
// Konta, które miały już co najmniej 300 um przed wprowadzeniem listy, mają ją od razu zakończoną.
const FS_OLD=8,FS=[
  {id:'t1',n:'Zrób pierwszy trening',d:'Każdy trening dodaje um, czyli punkty umiejętności.',v:()=>um(),t:20,r:['en',20]},
  {id:'karne',n:'Wykonaj pięć rzutów karnych',d:'Czekają w Mieście, nie kosztują energii, a za każdego gola dostajesz euro.',v:()=>(S.pen&&S.pen.n)||0,t:5,r:['en',30],s:50},
  {id:'u50',n:'Dojdź do 50 um',d:'Do 100 um trenujesz cztery razy szybciej. Jednym przyciskiem ustawisz w kolejce nawet dziesięć treningów.',v:()=>um(),t:50,r:['en',30]},
  {id:'u100',n:'Dojdź do 100 um',d:'Ze 100 um możesz za darmo przejąć własny klub.',v:()=>um(),t:100,r:['en',40]},
  {id:'klub',n:'Weź klub',d:'Przejmij wolny klub albo dołącz do klubu innego gracza. Mecze ligi gra się codziennie.',v:()=>S.club||S.team?1:0,t:1,r:['bud',400]},
  {id:'sponsor',n:'Podpisz sponsora',d:'Płaci klubowi po każdym meczu i daje codzienne zadania. Umowa nic nie kosztuje.',v:()=>S.club?(S.club.sponsor?1:0):S.team?1:0,t:1,r:['en',30]},
  {id:'kadra',n:'Wytrenuj kadrę',d:'Trening kadry wzmacnia wszystkich zawodników w Twoim klubie.',v:()=>S.club?Math.min(1,sqt()):S.team?1:0,t:1,r:['en',40]},
  {id:'u250',n:'Dojdź do 250 um',d:'Im mocniejszy jesteś, tym mocniejsza cała drużyna.',v:()=>um(),t:250,r:['los',3]},
  {id:'kol',n:'Zostaw pełną kolejkę treningów',d:'Treningi wykonują się same, także gdy zamkniesz grę. Zapełnij kolejkę przed każdym wyjściem.',v:()=>S.q.length&&!fillPlan().L.length?Q_MAX:S.q.length,t:Q_MAX,r:['en',50]},
  {id:'u500',n:'Dojdź do 500 um',d:'Silniejszy piłkarz to lepsza praca, lepszy sprzęt i mocniejsza drużyna.',v:()=>um(),t:500,r:['en',50]},
  {id:'sklad',n:'Ustaw skład przed meczem',d:'Zmień ustawienie, taktykę albo zawodnika. Dobry plan potrafi zatrzymać mocniejszego rywala.',v:()=>S.club?(S.fsL||S.club.lx?1:0):S.team?1:0,t:1,r:['en',50],s:1000},
  {id:'jutro',n:'Wróć jutro po nagrodę',d:'Nagroda czeka od północy. Do tego czasu wróci Ci energia, a klub rozegra kolejne mecze.',v:()=>S.fsD&&S.fsD!==today()?1:0,t:1,r:['los',3]},
  {id:'u1000',n:'Dojdź do 1000 um',d:'To pierwszy duży próg. Potem cele znajdziesz w Zadaniach i na Drodze do legendy.',v:()=>um(),t:1000,r:['los',5]}];
// Zawodnik w cudzym klubie nie ma budżetu klubu, więc dostaje czwartą część kwoty na własne konto
function fsAmt(r){return r[0]==='bud'?Math.round(r[1]*(S.team&&!S.club?.25:1)*wage()/100)*100:r[1]}
function fsText(r){return r[0]==='en'?'+'+r[1]+' energii':r[0]==='los'?pl(r[1],LOS)+' kart':'+'+fmt(fsAmt(r))+' €'+(S.team&&!S.club?'':' do budżetu klubu')}
function fsCur(){return Number.isInteger(S.fs)&&S.fs>=0&&S.fs<FS.length?S.fs:-1}
// Krok z polem s nie zatrzymuje listy: od tylu um przechodzi dalej bez nagrody (gracze, którzy pomijali karne, nie dostawali kolejnych nagród ani wskazówek)
function fsSkip(){const F=FS[fsCur()];if(F&&F.s&&F.v()<F.t&&um()>=F.s){S.fs++;S.fsD=today()}}
function fsDone(){const i=fsCur();return i>=0&&FS[i].v()>=FS[i].t}
function fsClaim(){
  ensureTrain();if(!fsDone())return toast(fsCur()<0?'Pierwsze kroki są już za Tobą.':'Ten krok nie jest jeszcze gotowy.');const got=[];let en=0;
  while(fsDone()){const r=FS[S.fs].r,a=fsAmt(r);if(r[0]==='en')en+=a;else got.push(fsText(r));if(r[0]==='en'){energy();S.en+=a}else if(r[0]==='los')addDraw(a);else if(S.club){ensureClub();S.club.budget+=a}else S.eur+=a;S.fs++;S.fsD=today()}
  if(en)got.unshift('+'+en+' energii');toast('Pierwsze kroki: '+got.join(', ')+'.'+(S.fs>=FS.length?' To koniec pierwszych kroków, dalej prowadzą Cię Zadania.':''));
}
function newPlayer(name,pos,nat){
  // Nowy piłkarz zaczyna od 10 um: po 1 w każdej umiejętności piłkarskiej, Produkcja od zera
  const sk={};for(const k in SK)sk[k]=1;sk.produkcja=0;
  const pot=Math.round(80+(Math.random()+Math.random())*40);
  S={v:2,pv:1,name,pos,...(NAT[nat]?{nat}:{}),pot,sk,en:100,enAt:now(),eur:3000,job:null,items:{},club:null,lg:null,age:17,camps:0,ti:'n',career:[],draws:3,fs:0};
  ensureTrain();
}
function ensureKitSafe(){if(S&&!S.inv)ensureKit()}
// Limit zwykłego treningu: w tygodniu 400, w sobotę i niedzielę 500. Nagroda za pełny trening zawsze przy DAY_CAP.
function dayLim(){return isWeekend()?600:DAY_CAP}
function train(k){
  ensureTrain();
  if(S.q.length>=Q_MAX)return toast('Kolejka jest pełna. Mieści '+Q_MAX+' treningów.');
  if(S.day.used+T_EN>dayLim())return toast('Dzienny limit treningu wykorzystany. Wraca o północy.');
  if(energy()<T_EN)return toast('Za mało energii. Trening kosztuje '+T_EN+'.');
  const c=tEur(k);if(S.eur<c)return toast('Za mało euro. Ten trening kosztuje '+fmt(c)+' €. Zarobisz w Mieście.');
  qCost();S.en-=T_EN;S.eur-=c;S.day.used+=T_EN;if(!S.q.length)S.qAt=now();S.q.push(k);S.qc.push(c);
}
// Wypełnienie kolejki jednym kliknięciem: tyle treningów, na ile starczy miejsca, energii, limitu dnia i euro. Umiejętności dobiera tak jak „polecane”,
// licząc już to, co stoi w kolejce. Plan pokazuje strona, a wykonuje serwer.
function fillPlan(){
  ensureTrain();const w=POS[S.pos].w,g=trainGain(),v={},L=[];for(const k in w)v[k]=+S.sk[k]||0;for(const k of S.q)if(k in v)v[k]+=g;
  let n=Math.min(Q_MAX-S.q.length,Math.floor(energy()/T_EN),Math.floor((dayLim()-S.day.used)/T_EN)),eur=S.eur,cost=0;
  while(n-->0){const k=Object.keys(w).sort((a,b)=>w[b]/v[b]-w[a]/v[a])[0],c=tEur(k);if(eur<c)break;eur-=c;cost+=c;v[k]+=g;L.push(k)}
  return {L,cost}}
function trainFill(){
  const P=fillPlan();if(!P.L.length)return train(bestKey());for(const k of P.L)train(k);
  const N={};P.L.forEach(k=>N[k]=(N[k]||0)+1);toast('W kolejce: '+Object.keys(N).map(k=>SK[k]+(N[k]>1?' ×'+N[k]:'')).join(', ')+'.');
}
function cancelTrain(i){
  ensureTrain();if(!(i>=0&&i<S.q.length))return;
  energy();const back=qCost()[i]||T_EUR;S.q.splice(i,1);S.qc.splice(i,1);if(i===0)S.qAt=now();S.en+=T_EN;S.eur+=back;S.day.used=Math.max(0,S.day.used-T_EN);toast('Trening anulowany. Energia i euro wróciły.');
}
function processQueue(){
  ensureTrain();let n=0,last='',card=null;
  qCost();while(S.q.length&&now()>=S.qAt+tMs()){const tm=tMs(),k=S.q.shift(),g=trainGain();S.qc.shift();S.sk[k]+=g;S.pot+=1;S.day.done+=T_EN;pioAdd(0,1);S.qAt+=tm;n++;last=SK[k]+' +'+g+' um';if(Math.random()<.02){addDraw(1);card=1}}
  if(n)toast((n===1?'Trening ukończony: '+last:'Ukończone treningi: '+n)+(card?'. Zdobyto losowanie karty':''));
  return n;
}
const REW={en:['Zastrzyk energii',()=>'+60 energii od razu'],eur:['Premia od sponsora',()=>'+'+fmt(rewEur())+' €'],pot:['Praca nad talentem',()=>'+15 talentu'],ses:['Sesja z trenerem',()=>SK[weakest()]+' +'+3*trainGain()+' um'],kar:['Losowania kart',()=>'2 losowania']};
function claim(id){
  ensureTrain();if(S.day.bonus||S.day.done<DAY_CAP||!REW[id])return;
  if(id==='en'){energy();S.en+=60}else if(id==='eur')S.eur+=rewEur();else if(id==='pot')S.pot+=15;else if(id==='kar')addDraw(2);else S.sk[weakest()]+=3*trainGain();
  S.day.bonus=id;toast('Nagroda odebrana: '+REW[id][0]);
}
function xCost(k){return Math.round((500+S.sk[k]*8)*(1-car().cut)/10)*10}
function express(k){
  ensureTrain();const en=T_EN*X_N,c=xCost(k);
  if(S.day.used+en>dayLim())return toast('Za mało dziennego limitu. Ekspres zużywa '+en+'.');
  if(energy()<en)return toast('Za mało energii. Ekspres kosztuje '+en+'.');
  if(S.eur<c)return toast('Za mało euro. Ten ekspres kosztuje '+fmt(c)+' €.');
  const g=X_N*trainGain();S.en-=en;S.eur-=c;S.day.used+=en;S.sk[k]+=g;S.pot+=2;const card=Math.random()<.04;if(card)addDraw(1);toast(SK[k]+' +'+g+' um od ręki'+(card?'. Zdobyto losowanie karty':''));
}
function topKeys(){return Object.entries(POS[S.pos].w).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0])}
function cCost(c,k){return Math.round((1000+S.sk[k]*10)*c.f*(1-car().cut)/10)*10}
function coach(cid,k){
  ensureTrain();const c=COACH.find(x=>x.id===cid);if(!c||!SK[k]||k==='produkcja')return toast('Wybierz umiejętność.');
  if(S.day.center)return toast('Ośrodek jest dostępny raz dziennie. Wróć jutro.');
  if(energy()<c.en)return toast('Za mało energii. Ten trening kosztuje '+c.en+'.');
  const cost=cCost(c,k);if(S.eur<cost)return toast('Za mało euro. Ten trening kosztuje '+fmt(cost)+' €.');
  const g=Math.round(c.x*trainGain()*(evToday('coach')?1.25:1));S.en-=c.en;S.eur-=cost;S.sk[k]+=g;S.pot+=c.pot;S.day.center=cid;toast(c.n+': '+SK[k]+' +'+g+' um, talent +'+c.pot);
}
function trLvl(id){return S.tr.lv[id]||0}
const TR_MIN=[1,2,3,5,7,10,14,18,24,30];
function trTime(l){return TR_MIN[Math.max(0,Math.min(l,TR_MIN.length-1))]*60000*(1-house().cut)}
function trDur(l){const s=Math.round(trTime(l)/1000);return s<90?s+' s':String(Math.round(s/6)/10).replace('.',',')+' min'}
function trSeed(){if(!S.trSeed)S.trSeed=1+Math.floor(Math.random()*2147483646);return S.trSeed}
function trCode(id,l){let x=trSeed()>>>0;for(const ch of id+':'+l)x=Math.imul(x^ch.charCodeAt(0),2654435761)>>>0;x^=x>>>15;x=Math.imul(x,2246822519)>>>0;x^=x>>>13;x=Math.imul(x,3266489917)>>>0;x^=x>>>16;return 1+(x>>>0)%10}
// Trzy triki na start, po jednym z każdego rodzaju. Gracz dostaje brakujące na 1. poziomie, a S.trK pamięta ich pierwszą liczbę, bo jej nie zgadywał.
// Tylko na serwerze (liczby zna wyłącznie serwer). Rywal, który jeszcze nie wszedł do gry, walczy tymi samymi trikami (trBase).
const TR_BASE={o:'kiwka',r:'pietka',d:'wslizg'};
function trBase(lv){const L={...(lv&&typeof lv==='object'?lv:{})};for(const g in TR_BASE)if(!TRICKS.some(t=>trGrp(t[0])===g&&L[t[0]]>0))L[TR_BASE[g]]=1;return L}
function trStart(){
  if(S.trS)return;ensureTrain();trSeed();S.trS=1;const L=trBase(S.tr.lv);S.trK={};
  for(const id in L)if(!(S.tr.lv[id]>0)&&L[id]>0){if(S.tr.cur&&S.tr.cur.id===id){energy();S.en+=TR_EN;S.tr.cur=null}S.tr.lv[id]=1;S.trK[id]=trCode(id,1)}}
// Podpowiedź do szyfru za wygrany pojedynek: skreśla złe liczby albo podaje dobrą przy następnym poziomie jednego z trików z zestawu
function trHint(full,cnt){
  const L=mySet().map(x=>x.id).filter(id=>trLvl(id)<TR_MAX&&!(S.trH&&S.trH[id]&&S.trH[id].l===trLvl(id)+1&&S.trH[id].yes));if(!L.length)return null;
  const id=L[Math.floor(Math.random()*L.length)],n=trLvl(id)+1,c=trCode(id,n),T=S.trH=S.trH||{},H=T[id]&&T[id].l===n?T[id]:T[id]={l:n,no:[]};
  if(!full){const w=[1,2,3,4,5,6,7,8,9,10].filter(x=>x!==c&&!H.no.includes(x));for(let i=0;i<cnt&&w.length;i++)H.no.push(w.splice(Math.floor(Math.random()*w.length),1)[0]);H.no.sort((a,b)=>a-b)}
  if(full||H.no.length>=9)H.yes=c;return {id,n,yes:H.yes||0}}
// Pamięć trików: gracz zgaduje tylko nową liczbę. Trafione liczby zna serwer (trCode), strona dostaje je w pub() jako trN, a sprawdzone złe są skreślane w S.trH.
function trKnown(id){return Array.from({length:trLvl(id)},(_,i)=>trCode(id,i+1))}
function trMiss(id,n,x){const T=S.trH=S.trH||{},H=T[id]&&T[id].l===n?T[id]:T[id]={l:n,no:[]};if(!H.no.includes(x))H.no.push(x);H.no.sort((a,b)=>a-b);if(H.no.length>=9)H.yes=[1,2,3,4,5,6,7,8,9,10].find(v=>!H.no.includes(v));return 10-H.no.length}
function trReward(l){return Math.round(10*l*potMult())}
function learn(id,seq){
  ensureTrain();const t=TRICKS.find(x=>x[0]===id);if(!t||trLvl(id)>=TR_MAX)return;const n=trLvl(id)+1;
  if(S.tr.cur)return toast('Uczysz się już innego triku.');
  const x=Array.isArray(seq)?seq[seq.length-1]:null;if(!(Number.isInteger(x)&&x>=1&&x<=10))return toast('Wybierz liczbę od 1 do 10.');
  const H=S.trH&&S.trH[id];if(H&&H.l===n&&H.no.includes(x))return toast('Liczba '+x+' jest już skreślona. Wybierz inną.');
  if(energy()<TR_EN)return toast('Za mało energii. Próba kosztuje '+TR_EN+'.');
  S.en-=TR_EN;S.tr.cur={id,end:now()+trTime(trLvl(id)),seq:trKnown(id).concat(x)};trPick=[];
}
function cancelLearn(){ensureTrain();if(!S.tr.cur)return;energy();S.en+=TR_EN;S.tr.cur=null;toast('Nauka przerwana. Energia wróciła.')}
function processTrick(){
  ensureTrain();const c=S.tr.cur;if(!c||now()<c.end)return 0;
  const t=TRICKS.find(x=>x[0]===c.id),l=trLvl(c.id);S.tr.cur=null;if(!t)return 1;
  if(!c.seq){energy();S.en+=TR_EN;toast(t[1]+': nauka triku wymaga teraz podania liczb. Energia wróciła.');return 1}
  const bad=c.seq.findIndex((x,i)=>x!==trCode(c.id,i+1));
  if(bad<0&&c.seq.length===l+1){const g=trReward(l+1);S.tr.lv[c.id]=l+1;S.sk[t[2]]+=g;S.pot+=1;toast(t[1]+': trafione! Poziom '+(l+1)+'. '+SK[t[2]]+' +'+fmt(g)+' um.')}
  // próba zaczęta przed zmianą mogła mieć pomyłkę we wcześniejszej liczbie: wtedy niczego nie skreślamy
  else if(bad<l)toast(t[1]+': pomyłka przy wcześniejszej liczbie. Teraz gra już je pamięta, spróbuj jeszcze raz.');
  else{const z=trMiss(c.id,l+1,c.seq[l]);toast(t[1]+': '+c.seq[l]+' to nie ta liczba. Skreślona, '+(z===1?'została już tylko jedna.':'do sprawdzenia: '+z+'.'))}
  return 1;
}
// Losowanie: karta losuje się według wag rzadkości. Co dziesiąte losowanie bez lepszej karty daje kartę co najmniej rzadką.
function rarOdds(){const t=CARDS.reduce((s,c)=>s+RAR_W[c.r],0);return RAR_W.map((w,r)=>CARDS.filter(c=>c.r===r).length*w/t)}
function pityLeft(){return Math.max(1,PITY-(S.pity||0))}
function giveCard(){
  ensureTrain();const pool=(S.pity||0)>=PITY-1?CARDS.filter(c=>c.r>=1):CARDS;let x=Math.random()*pool.reduce((s,c)=>s+RAR_W[c.r],0),pick=pool[0];
  for(const c of pool){x-=RAR_W[c.r];if(x<=0){pick=c;break}}
  S.pity=pick.r>=1?0:(S.pity||0)+1;S.cards[pick.id]=(S.cards[pick.id]||0)+1;return pick;
}
// Awans kart: cztery powtórki jednej klasy rzadkości dają jedną losową kartę klasy wyższej. Idą tylko powtórki, ostatnia sztuka karty zostaje w kolekcji.
function spareCount(r){let n=0;for(const c of CARDS)if(c.r===r)n+=Math.max(0,(S.cards[c.id]||0)-1);return n}
function cardUp(r){
  ensureTrain();r=+r;if(!(r>=0&&r<=2))return;
  if(spareCount(r)<UP_N)return toast('Potrzebujesz '+UP_N+' powtórek kart '+RAR_G[r]+'. Masz '+spareCount(r)+'.');
  for(let i=0;i<UP_N;i++){const own=CARDS.filter(c=>c.r===r&&S.cards[c.id]>1).sort((a,b)=>S.cards[b.id]-S.cards[a.id]||a.no-b.no);useCard(own[0].id)}
  const pool=CARDS.filter(c=>c.r===r+1),n=pool[Math.floor(Math.random()*pool.length)],isNew=!S.cards[n.id];S.cards[n.id]=(S.cards[n.id]||0)+1;S.upN=(S.upN||0)+1;
  lastDraw=[{c:n,isNew,rr:1,up:1}];cardSel=n.id;toast('Awans kart: karta '+RAR_N[r+1]+' nr '+n.no+' ('+n.n+')'+(isNew?', nowa w kolekcji.':', powtórka.'));
}
const pl=(n,f)=>n+' '+(n===1?f[0]:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?f[1]:f[2]),LOS=['losowanie','losowania','losowań'];
// Paczka z energią: za pierwszą wygraną klubu w danym dniu (liga albo puchar), dla każdego gracza z klubu, także z ławki.
// Dzień meczu przysyła baza (d.wd). Kto wejdzie do gry najpóźniej dzień po meczu, dostaje paczkę. S.ep: n ile czeka, d dzień ostatniej, l ostatnio otwarta
const EPK=[[20,50],[40,30],[80,15],[150,5]],EPK_MAX=5;
function epDay(x){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x||''));return m?Math.round(Date.UTC(+m[1],+m[2]-1,+m[3])/864e5):0}
function epGive(wd){
  const d=epDay(wd),p=wday(now()),t=Math.round(Date.UTC(p.y,p.m-1,p.d)/864e5),E=S.ep&&typeof S.ep==='object'?S.ep:(S.ep={n:0,d:0});
  if(!d||d>t||d<t-1||d<=(E.d||0))return 0;E.d=d;if((E.n||0)>=EPK_MAX)return 0;E.n=(E.n||0)+1;return 1}
function epOpen(){
  ensureTrain();const E=S.ep;if(!E||!(E.n>0))return toast('Nie masz teraz paczki z energią.');
  let r=Math.random()*EPK.reduce((a,x)=>a+x[1],0),x=EPK[0][0];for(const [v,w] of EPK){if(r<w){x=v;break}r-=w}
  energy();S.en+=x;E.n--;E.l={x,t:now()};toast('Z paczki: +'+x+' energii.')}
function addDraw(n){ensureTrain();S.draws=(S.draws||0)+n}
function drawCards(n){
  ensureTrain();n=Math.min(n,S.draws||0);if(n<1)return toast('Nie masz losowań. Zdobędziesz je w treningu i pojedynkach.');
  lastDraw=[];for(let i=0;i<n;i++){const before=cardCount(),c=giveCard();lastDraw.push({c,isNew:S.cards[c.id]===1&&cardCount()>before})}
  S.draws-=n;cardSel=lastDraw[lastDraw.length-1].c.id;toast('Wylosowano: '+pl(n,['kartę','karty','kart']));
}
function rerollCost(){return Math.round(drawPrice(1)/2/100)*100}
function reroll(){
  const last=lastDraw[lastDraw.length-1];if(!last||!S.cards[last.c.id])return toast('Nie ma karty do ponownego losowania.');if(last.rr)return toast('Tę kartę już raz wymieniłeś. Ponowne losowanie działa raz na każdą wylosowaną kartę.');const c=rerollCost();if(S.eur<c)return toast('Ponowne losowanie kosztuje '+fmt(c)+' €.');
  S.eur-=c;useCard(last.c.id);const n=giveCard();lastDraw[lastDraw.length-1]={c:n,isNew:S.cards[n.id]===1,rr:1};cardSel=n.id;toast('Nowa karta: nr '+n.no+' ('+n.n+', '+RAR_N[n.r]+')');
}
// Nagrody za karty są ustawione tak, żeby kupowanie losowań tylko po to, by wymieniać karty na euro albo energię, wychodziło najwyżej na zero:
// losowanie kosztuje 72–80 stawek z pracy, a średnia karta oddana w zestawach jest warta około 72 stawek albo 33 energii.
const BUY_MAX=5,CARD={um:.5,pot:1,en:20,eur:40,los:.5,one:{um:.25,en:10,eur:20},star:3,starPot:2,draw:80};
function wage(){if(BOSS)return BOSS.w;return jobRate(JOBS[bestJob()])}
// Sponsor zawodnika: kontrakt na 7 dni. Euro od razu przy podpisie, a do tego codziennie energia: mniej więcej trzecia część pełnego zapasu gracza na danym etapie. Im więcej um z treningu, tym więcej firm chce podpisać umowę.
// Kwota to równowartość określonej liczby energii przepracowanej w najlepszej dostępnej pracy, więc rośnie razem z graczem.
const PSP=[['Warzywniak Burak',250,200,'#8a2346'],['Myjnia Bąbel',2000,240,'#2a7fb8'],['Meble Sęk',10000,280,'#8a5a2b'],['Radio Trybuna',50000,330,'#c7462e'],['Napoje Źródło',200000,380,'#1f8a70'],['Bank Skarbonka',1000000,430,'#b8860b'],['Linie Bocian',3000000,480,'#3d4fb8'],['Piekarnia Kłos',800,215,'#b07a2a'],['Wulkanizacja Bieżnik',5000,260,'#4a4f57'],['Drukarnia Czcionka',25000,305,'#6b3fa0'],['Mleczarnia Łaciata',100000,355,'#2f6fb0'],['Hurtownia Paleta',500000,405,'#a0522d'],['Telefonia Zasięg',2000000,455,'#0f7d8c']].map((x,i)=>({i,n:x[0],req:x[1],k:x[2],c:x[3],en:[30,40,60,100,140,170,200,35,50,80,120,155,185][i]})),PSP_DAYS=7;
function pspVal(i){return Math.round(PSP[i].k*wage()*(1+TS_K.eur*tsL(2))/100)*100}
function pspOn(){return S.psp&&now()<S.psp.until?S.psp:null}
// Codzienna energia wpada sama przy pierwszym wejściu danego dnia, także ponad pełny zapas. Pierwsza porcja jest już przy podpisie
function pspPay(){const p=pspOn(),d=today();if(!p||p.d===d||!PSP[p.i])return 0;p.d=d;const v=PSP[p.i].en;energy();S.en+=v;toast('Sponsor '+p.n+' daje na dziś +'+v+' energii.');return 1}
function pspSign(i){
  ensureTrain();const o=PSP[i];if(!o)return;
  if(pspOn())return toast('Masz już sponsora. Nowy kontrakt podpiszesz, gdy obecny wygaśnie.');
  if(um()<o.req)return toast(o.n+' podpisuje kontrakty od '+fmt(o.req)+' um z treningu.');
  const v=pspVal(i);S.eur+=v;energy();S.en+=o.en;S.psp={i,n:o.n,val:v,at:now(),until:now()+PSP_DAYS*864e5,d:today()};S.pspN=(S.pspN||0)+1;toast('Kontrakt podpisany: '+o.n+'. Masz '+fmt(v)+' € i +'+o.en+' energii, a kolejna energia jutro.');
}
function drawPrice(n){return Math.round(CARD.draw*wage()*(n>=5?4.5:1)/100)*100}
function buyMax(){return BUY_MAX+(evToday('cards')?3:0)}
function buyLeft(){ensureTrain();return Math.max(0,buyMax()-(S.day.buy||0))}
function buyDraws(n){n=+n;if(!(n===1||n===5))return;if(n>buyLeft())return toast(buyLeft()?'Dziś możesz kupić jeszcze tylko '+pl(buyLeft(),LOS)+'.':'Dzienny limit kupionych losowań jest wykorzystany. Wróć jutro.');const c=drawPrice(n);if(S.eur<c)return toast('Za mało euro. Potrzebujesz '+fmt(c)+' €.');S.eur-=c;S.day.buy=(S.day.buy||0)+n;addDraw(n);toast('Kupiono: '+pl(n,LOS))}
const cardW=c=>RAR_V[c.r]||1;
function cardCount(){return Object.values(S.cards).reduce((a,b)=>a+b,0)}
const SETS=[
  {id:'all',g:'Sety',n:'Wszystkie karty',f:c=>true,r:['um'],it:'lg_op'},
  {id:'even',g:'Sety',n:'Karty o numerach parzystych',f:c=>c.no%2===0,r:['um']},
  {id:'odd',g:'Sety',n:'Karty o numerach nieparzystych',f:c=>c.no%2===1,r:['um']},
  {id:'p_br',g:'Pozycje',n:'Wszyscy bramkarze',f:c=>c.col==='br',r:['um'],it:'lg_ge'},
  {id:'p_df',g:'Pozycje',n:'Wszyscy obrońcy',f:c=>c.col==='df',r:['um'],it:'lg_sp'},
  {id:'p_rz',g:'Pozycje',n:'Wszyscy pomocnicy',f:c=>c.col==='rz',r:['um'],it:'lg_ko'},
  {id:'p_sn',g:'Pozycje',n:'Wszyscy napastnicy',f:c=>c.col==='sn',r:['um'],it:'lg_kr'},
  ...[0,1,2,3,4].map(i=>({id:'r'+i,g:'Numery',n:'Karty od '+(i*10+1)+' do '+(i*10+10),f:c=>c.no>i*10&&c.no<=i*10+10,r:['en']})),
  {id:'rare',g:'Numery',n:'Unikatowa kolekcja',d:'wszystkie karty epickie i legendarne',f:c=>c.r>=2,r:['en']},
  ...[0,1,2,3,4].map(i=>({id:'c'+i,g:'Serie kart',n:'Seria „'+LCLUB[i]+'”',d:'karty z numerami '+(i+1)+', '+(i+6)+', '+(i+11)+' i dalej co pięć',f:c=>c.club===i,r:['eur']})),
  {id:'n_PL',g:'Legendy krajów',n:'Legendy Polski',f:c=>c.nat==='PL',r:['pot']},
  ...[['BR','Brazylii'],['IT','Włoch'],['ES','Hiszpanii'],['DE','Niemiec'],['AR','Argentyny'],['FR','Francji']].map(x=>({id:'n_'+x[0],g:'Legendy krajów',n:'Legendy '+x[1],f:c=>c.nat===x[0],r:['pot']})),
  // Komplety jednej klasy rzadkości. Nagroda nie jest wyższa niż za te same karty w komplecie wszystkich kart:
  // legenda liczy się tu tak jak tam (mnożnik 2), dzięki czemu komplet legend opłaca się bardziej niż cztery Treningi z legendą.
  {id:'q1',g:'Klasy kart',n:'Komplet kart rzadkich',d:'wszystkie karty rzadkie',f:c=>c.r===1,r:['en']},
  {id:'q2',g:'Klasy kart',n:'Komplet kart epickich',d:'wszystkie karty epickie',f:c=>c.r===2,r:['los'],m:1.25},
  {id:'q3',g:'Klasy kart',n:'Komplet legend',d:'wszystkie karty legendarne',f:c=>c.r===3,r:['um'],m:2},
  {id:'sn',g:'Polska według pozycji',n:'Polscy snajperzy',d:'karty 1–5',f:c=>c.col==='sn'&&c.nat==='PL',r:['los']},
  {id:'rz',g:'Polska według pozycji',n:'Polscy rozgrywający',d:'karty 6–10',f:c=>c.col==='rz'&&c.nat==='PL',r:['los']},
  {id:'df',g:'Polska według pozycji',n:'Polska żelazna defensywa',d:'karty 11–15',f:c=>c.col==='df'&&c.nat==='PL',r:['los']},
  {id:'br',g:'Polska według pozycji',n:'Polscy ludzie z bramki',d:'karty 16–20',f:c=>c.col==='br'&&c.nat==='PL',r:['los']}];
function setCards(s){return CARDS.filter(s.f)}
function setMissing(s){return setCards(s).filter(c=>!(S.cards[c.id]>0))}
function setW(s,um){const a=setCards(s),n=a.length;return a.reduce((x,c)=>x+(um?RAR_U[c.r]:cardW(c)),0)*(s.m||(n>=50?2:n>=20?1.5:n>=10?1.25:1))}
function setAmt(s){const w=setW(s),t=s.r[0];return t==='eur'?Math.round(w*CARD.eur*wage()/100)*100:t==='en'?Math.round(w*CARD.en/10)*10:t==='pot'?Math.round(w*CARD.pot):t==='los'?Math.round(w*CARD.los):Math.round(setW(s,1)*CARD.um)*trainGain()}
function setItem(s){return s.it&&!S.inv.includes(s.it)?ITEM[s.it]:null}
function rewText(s){const r=s.r,a=setAmt(s),it=setItem(s);if(it)return SK[topKey()]+' +'+fmt(a)+' um, a za pierwszym razem także '+it.n;return r[0]==='eur'?'+'+fmt(a)+' €':r[0]==='en'?'+'+a+' energii':r[0]==='pot'?'+'+a+' talentu':r[0]==='los'?'+'+pl(a,LOS)+' kart':SK[topKey()]+' +'+fmt(a)+' um'}
function useCard(id){S.cards[id]--;if(S.cards[id]<=0)delete S.cards[id]}
// Każdy zestaw można wymienić raz w sezonie. Sezon kart idzie równo z ligą: 15 dni, pierwszy zaczął się 26 grudnia 2026.
// Dni przed startem ligi to sezon 0. Jeśli liga zmieni długość sezonu, trzeba zmienić KSEZ_DAYS.
const KSEZ0=Date.UTC(2026,11,26),KSEZ_DAYS=15;
function cardSeason(){const p=wday(now()),d=Math.floor((Date.UTC(p.y,p.m-1,p.d)-KSEZ0)/864e5);return d<0?0:Math.floor(d/KSEZ_DAYS)+1}
function cardSeasonNext(){const d=new Date(KSEZ0+cardSeason()*KSEZ_DAYS*864e5);return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()}}
function setUsed(s){return !!(S.sx&&S.sx.s===cardSeason()&&Array.isArray(S.sx.d)&&S.sx.d.includes(s.id))}
function exchange(id){
  ensureTrain();const s=SETS.find(x=>x.id===id);if(!s||setMissing(s).length)return;
  if(setUsed(s)){const n=cardSeasonNext();return toast('Ten zestaw jest już wymieniony w tym sezonie. Kolejna wymiana od '+n.d+'.'+(n.m<10?'0':'')+n.m+'.')}
  const k=cardSeason();if(!S.sx||S.sx.s!==k||!Array.isArray(S.sx.d))S.sx={s:k,d:[]};S.sx.d.push(s.id);
  const r=s.r,txt=rewText(s),a=setAmt(s);setCards(s).forEach(c=>useCard(c.id));
  if(r[0]==='eur')S.eur+=a;else if(r[0]==='en'){energy();S.en+=a}else if(r[0]==='pot')S.pot+=a;else if(r[0]==='los')addDraw(a);else S.sk[topKey()]+=a;
  const it=setItem(s);if(it){S.inv.push(it.id);S.items[it.slot]=it.id}
  S.setsDone=(S.setsDone||0)+1;toast('Wymieniono: '+s.n+'. Nagroda: '+txt);
}
const NPC=['Antoni z giełdy','Kolekcjoner Wiesław','Pani Halina','Młody Franek','Stary Zbieracz'];
function cardLabel(c){return 'nr '+c.no+' · '+COLS[c.col].n+(c.r?' · '+RAR_N[c.r]:'')}
function offers(){
  let s=7;for(const ch of today())s=(s*31+ch.charCodeAt(0))>>>0;
  const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},T=[0,1,2,3].map(k=>CARDS.filter(c=>c.r===k)),pick=a=>a[Math.floor(r()*a.length)],two=a=>{const g=pick(a);let w;do{w=pick(a)}while(w===g);return [g,w]},out=[];
  for(let i=0;i<10;i++){let g,w,fee=0;
    // 5 ofert zwykła za zwykłą, rzadka za zwykłą z dopłatą, rzadka za rzadką, epicka za rzadką z dużą dopłatą, epicka za epicką, legendarna za legendarną
    if(i<5)[g,w]=two(T[0]);else if(i===5){g=pick(T[1]);w=pick(T[0]);fee=1}else if(i===6)[g,w]=two(T[1]);else if(i===7){g=pick(T[2]);w=pick(T[1]);fee=4}else if(i===8)[g,w]=two(T[2]);else [g,w]=two(T[3]);
    out.push({i,g,w,fee,who:NPC[i%NPC.length]})}
  return out;
}
function tradeFee(){return drawPrice(1)*2}
function trade(i){
  ensureTrain();const o=offers()[i];if(!o)return;const done=S.day.trades||[];
  if(done.includes(i))return toast('Ta oferta jest już wykorzystana.');
  if(!(S.cards[o.w.id]>0))return toast('Nie masz karty nr '+o.w.no+', której chce kolekcjoner.');
  if(o.fee&&S.eur<tradeFee()*o.fee)return toast('Dopłata wynosi '+fmt(tradeFee()*o.fee)+' €.');
  if(o.fee)S.eur-=tradeFee()*o.fee;useCard(o.w.id);S.cards[o.g.id]=(S.cards[o.g.id]||0)+1;S.day.trades=[...done,i];cardSel=o.g.id;toast('Wymiana udana: masz kartę nr '+o.g.no+' ('+o.g.n+')');
}
const CX_MAX=10;
function cxAmt(c,rw){const w=c?cardW(c):1;return rw==='eur'?Math.round(CARD.one.eur*wage()/10)*10*w:rw==='en'?CARD.one.en*w:Math.max(1,Math.round(CARD.one.um*trainGain()))*(c?RAR_U[c.r]:1)}
function cxText(c,rw){const a=cxAmt(c,rw);return rw==='eur'?'+'+fmt(a)+' €':rw==='en'?'+'+a+' energii':SK[rw]?SK[rw]+' +'+fmt(a)+' um':''}
function exchangeOne(id,rw){
  ensureTrain();const c=CARDS.find(x=>x.id===id);if(!c||!S.cards[id])return toast('Wybierz kartę, którą masz.');
  if(rw!=='eur'&&rw!=='en'&&(!SK[rw]||rw==='produkcja'))return toast('Wybierz nagrodę.');
  if((S.day.cx||0)>=CX_MAX)return toast('Na dziś koniec wymian pojedynczych kart.');
  const a=cxAmt(c,rw),txt=cxText(c,rw);useCard(id);
  if(rw==='eur')S.eur+=a;else if(rw==='en'){energy();S.en+=a}else S.sk[rw]+=a;
  S.day.cx=(S.day.cx||0)+1;toast('Wymieniono kartę nr '+c.no+'. Nagroda: '+txt);
}
function starGain(c){return CARD.star*cardW(c)*trainGain()}
function starRange(c){const g=starGain(c);return [Math.round(g*.85),Math.round(g*1.15)]}
function star(id,k){
  ensureTrain();const c=CARDS.find(x=>x.id===id);if(!c||!S.cards[id])return;
  if(S.day.star)return toast('Trening z legendą jest dostępny raz dziennie. Wróć jutro.');
  const key=SK[k]&&k!=='produkcja'?k:c.sk,[lo,hi]=starRange(c),g=lo+Math.floor(Math.random()*(hi-lo+1));useCard(id);S.sk[key]+=g;S.pot+=CARD.starPot;S.day.star=true;S.starN=(S.starN||0)+1;toast(c.n+': '+SK[key]+' +'+fmt(g)+' um, talent +'+CARD.starPot);
}
const CAS_MAX=30,RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],BETN={red:'czerwone',black:'czarne',even:'parzyste',odd:'nieparzyste',low:'1 do 18',high:'19 do 36',d1:'1 do 12',d2:'13 do 24',d3:'25 do 36'};
function betName(b){return b[0]==='n'?'numer '+b.slice(1):BETN[b]}
// Stawki w kasynie zależą od zarobków gracza: najmniejsza to mniej więcej jedna jednostka energii pracy, największa dwieście.
// Każda gra ma niewielką przewagę kasyna (ok. 2–3%), więc kasyno nie jest sposobem na zarabianie.
const CAS_PAY=1.95;
function casMin(){return Math.max(100,Math.round(wage()/100)*100)}
function casMax(){return Math.max(casMin()*10,Math.round(200*wage()/1000)*1000)}
function casStakeOk(){
  ensureTrain();const x=Math.floor(casStake);
  if((S.day.cas||0)>=CAS_MAX){toast('Dzienny limit gier w kasynie wyczerpany. Wróć jutro.');return 0}
  if(!(x>=casMin())){toast('Minimalna stawka to '+fmt(casMin())+' €.');return 0}
  if(x>casMax()){toast('Maksymalna stawka to '+fmt(casMax())+' €.');return 0}
  if(x>S.eur){toast('Nie masz tyle euro.');return 0}
  return x;
}
function rWin(bet,n){
  if(bet[0]==='n')return +bet.slice(1)===n?36:0;
  if(n===0)return 0;const red=RED.includes(n);
  return ({red,black:!red,even:n%2===0,odd:n%2===1,low:n<=18,high:n>=19,d1:n<=12,d2:n>12&&n<=24,d3:n>24})[bet]?(bet[0]==='d'?3:2):0;
}
function casEnd(g,x,m,o){const d=Math.round(x*m)-x,C=S.cas||(S.cas={n:0,net:0,best:0});S.eur+=d;S.day.cas=(S.day.cas||0)+1;S.day.casNet=(S.day.casNet||0)+d;C.n++;C.net+=d;if(d>C.best)C.best=d;
  casRes={g,x,m,d,...o};(S.casLog=S.casLog||[]).unshift({g,x,d,t:now()});if(S.casLog.length>12)S.casLog.length=12;
  toast(d>0?'Wygrana! +'+fmt(d)+' €':d===0?'Remis. Stawka wraca do Ciebie.':'Przegrana. −'+fmt(-d)+' €')}
function spin(){if(!casBet||(casBet[0]!=='n'&&!BETN[casBet]))return toast('Najpierw wybierz pole na stole.');const x=casStakeOk();if(!x)return;const n=Math.floor(Math.random()*37);casEnd('r',x,rWin(casBet,n),{n,bet:casBet})}
function dice(){const x=casStakeOk();if(!x)return;const r=()=>1+Math.floor(Math.random()*6),a=[r(),r()],b=[r(),r()],sa=a[0]+a[1],sb=b[0]+b[1];casEnd('d',x,sa>sb?CAS_PAY:sa===sb?1:0,{a,b})}
function coin(side){const x=casStakeOk();if(!x)return;const res=Math.random()<.5?'o':'r';casEnd('c',x,res===side?CAS_PAY:0,{res,side})}
const PEN_MAX=5;
function penPrize(){return Math.round(4*wage()*(evToday('pen')?2:1)/10)*10}
// Pola bramki: 0-2 góra (lewy, środek, prawy), 3-5 dół. Bramkarz rzuca się w jedną z trzech stron; górny strzał trudniej obronić, ale może polecieć nad poprzeczką.
// Bramkarz pamięta dzisiejsze strzały gracza: każda strona ma wagę 2 plus liczbę strzałów, które już w nią poszły, więc powtarzanie tego samego rogu jest coraz bardziej ryzykowne
function penShot(z){
  ensureTrain();if((S.day.pen||0)>=PEN_MAX)return toast('Na dziś koniec strzałów. Wróć jutro.');
  const col=z%3,top=z<3,C=S.day.penC=Array.isArray(S.day.penC)&&S.day.penC.length===3?S.day.penC:[0,0,0];let kr=Math.random()*(6+C[0]+C[1]+C[2]),kc=0;for(;kc<2;kc++){kr-=2+(+C[kc]||0);if(kr<0)break}C[col]=(+C[col]||0)+1;
  const miss=top&&Math.random()<.15,saved=!miss&&kc===col&&(!top||Math.random()<.5),goal=!miss&&!saved,P=S.pen||(S.pen={n:0,g:0,s5:0});
  S.day.pen=(S.day.pen||0)+1;P.n++;pioAdd(2,1);let e=0,card=0;
  if(goal){P.g++;S.day.penG=(S.day.penG||0)+1;e=penPrize();S.eur+=e;S.day.penE=(S.day.penE||0)+e}
  if(S.day.pen===PEN_MAX&&(S.day.penG||0)===PEN_MAX){addDraw(1);card=1;P.s5++}
  penRes={z,kc,goal:goal?1:0,miss:miss?1:0,e,card};(S.penLog=S.penLog||[]).unshift({z,g:goal?1:0,m:miss?1:0,t:now()});if(S.penLog.length>10)S.penLog.length=10;
  toast(goal?'Gol! +'+fmt(e)+' €'+(card?'. Komplet pięciu goli: losowanie karty':''):miss?'Nad poprzeczką.':'Bramkarz obronił.');
}
function posCost(){return Math.round((2000+um()*2)/100)*100}
function changePos(pos){
  ensureTrain();if(!POS[pos]||pos===S.pos)return toast('Wybierz inną pozycję.');if(S.match&&!S.match.done)return toast('Nie możesz zmienić pozycji w trakcie meczu.');
  if(S.day.pos)return toast('Pozycję możesz zmienić raz dziennie.');const c=posCost();if(S.eur<c)return toast('Zmiana pozycji kosztuje '+fmt(c)+' €.');
  S.eur-=c;S.pos=pos;S.day.pos=1;toast('Nowa pozycja: '+POS[pos].n+'. W meczu liczą się teraz inne umiejętności.');
}
// Nagrody w rozgrywkach: [stawki dla gracza, stawki do budżetu klubu, talent, losowania]. Wypłaca je baza z tych samych liczb (funkcja public.prize), więc zmieniać w obu miejscach naraz.
// l liga (p1..p13 to próg miejsca), k puchar kraju, e Puchar Europejski, m Puchar Mistrzów; in udział, w/d/x mecz, r1..r4 wygrana runda, f przegrany finał.
const PRZ={l:{w:[30,0,2,0],d:[12,0,1,0],x:[5,0,0,0],p1:[1500,4000,500,20,3],p2:[900,2400,350,12,2],p3:[600,1600,250,8,1],p4:[400,1200,180,5],p5:[240,700,100,4],p9:[120,400,50,2],p13:[50,200,20,0]},
  k:{r1:[60,60,10,0],r2:[80,100,20,0],r3:[110,150,40,0],r4:[900,2000,230,14,2],f:[350,700,120,6],x:[10,0,0,0]},
  e:{in:[50,150,20,1],w:[50,40,3,0],d:[20,15,1,0],x:[8,0,0,0],r1:[90,100,25,0],r2:[130,170,40,0],r3:[180,280,60,0],r4:[1400,2500,300,16,3],f:[600,1100,150,8]},
  m:{in:[100,400,40,2],w:[80,100,4,0],d:[32,40,2,0],x:[12,0,0,0],r1:[150,250,40,0],r2:[220,450,60,0],r3:[300,700,90,0],r4:[3000,6000,500,25,3],f:[1300,2800,250,12]},
  // s: trzy pierwsze miejsca w golach, asystach, odbiorach i czystych kontach na koniec sezonu ligi
  s:{p1:[150,0,60,2],p2:[100,0,40,1],p3:[60,0,25,1]}},PRZ_FULL=15;
// Gablota: trofea klubu (t) i medale zawodnika (m) z liczbą zdobytych. Klucz to rozgrywki (l liga, k puchar kraju, m Puchar Mistrzów, e Puchar Europejski),
// przy medalu miejsce, a na końcu kraj; puchary europejskie są bez kraju. Medal ligowy od MED_MIN meczów w sezonie, pucharowy od jednego (sprawdza serwer).
// Medale indywidualne ligi: g gole, a asysty, i odbiory, c czyste konta. To nagroda zawodnika, więc nie dokłada trofeum klubu.
const MED_MIN=5,HONC={l:3,k:2,m:2,e:2,g:3,a:3,i:3,c:3},HONI='gaic';
// Pewna karta danej klasy: najpierw taka, której gracz jeszcze nie ma
function cardSure(v){const L=CARDS.filter(c=>c.r===v),N=L.filter(c=>!(S.cards[c.id]>0)),P=N.length?N:L,c=P[Math.floor(Math.random()*P.length)];S.cards[c.id]=(S.cards[c.id]||0)+1;return c}
// Tytuł i pewna karta za medal: piąta liczba w PRZ to klasa karty. S.tit pamięta tytuły [rozgrywki, kraj, sezon]; przy nazwie gracza widać je do końca następnego sezonu
function titCard(c,pl,lg,s){
  const z=c==='l'?PRZ.l['p'+pl]:pl===1&&PRZ[c]?PRZ[c].r4:null;if(pl===1&&'lkem'.includes(c)){S.tit=(S.tit||[]).filter(x=>x[2]>=s-6);S.tit.push([c,lg,s])}
  if(!z||!z[4])return '';const k=cardSure(z[4]);return ' Pewna karta '+RAR_N[z[4]]+': '+k.n+'.'}
function honAdd(c,pl,lg,med){
  if(!HONC[c]||!Number.isInteger(pl)||pl<1||pl>HONC[c])return 0;const ind=HONI.includes(c),cc=c==='l'||c==='k'||ind?(/^[A-Z]{2}$/.test(lg)?lg:''):'';
  const H=S.hon&&typeof S.hon==='object'?S.hon:(S.hon={});H.t=H.t||{};H.m=H.m||{};if(pl===1&&!ind)H.t[c+cc]=(H.t[c+cc]||0)+1;if(!med)return 0;H.m[c+pl+cc]=(H.m[c+pl+cc]||0)+1;return 1
}
function careerSum(k){return (S.career||[]).reduce((s,e)=>s+(e[k]||0),0)}
function questDone(){return Object.values(S.quests).reduce((a,b)=>a+b,0)}
// Zadania: jedna lista dla całej gry. Każde zadanie ma poziomy o rosnącym progu, nagrodę odbiera gracz.
// Progi są dobrane do tempa sumiennego gracza: ok. 1.000 um po pierwszej dobie, 5.000 po tygodniu, 30–50 tys. po miesiącu,
// 100 tys. po dwóch miesiącach, 500 tys. po pięciu i milion najwcześniej po pół roku.
// Nagrody: eur to stała kwota, w to wielokrotność stawki w najlepszej pracy, pot to talent, los to losowania kart,
// um to wielokrotność jednego treningu dodana do najważniejszej umiejętności, nici to nici do łatek.
const QCAT=[['roz','Rozwój'],['sk','Mistrzostwo umiejętności'],['mecz','Mecze i liga'],['maj','Praca i majątek'],['kol','Kolekcje i sprzęt']];
const GEN={atak:'Ataku',obrona:'Obrony',podania:'Podań',bronienie:'Bronienia',celnosc:'Celności',strzaly:'Strzałów',dosrodkowania:'Dośrodkowań',skutecznosc:'Skuteczności',kondycja:'Kondycji',szybkosc:'Szybkości',produkcja:'Produkcji'};
const QN=(t,one,few,many)=>t===1?one:t+' '+(t%10>=2&&t%10<=4&&(t%100<12||t%100>14)?few:many);
const QUESTS=[
  {id:'um',g:'roz',n:'Ogólny rozwój',d:t=>'Zdobądź '+fmt(t)+' um z treningu',v:()=>um(),t:[100,500,1000,2500,5000,10000,25000,50000,100000,250000,500000,1000000],r:['eur',[800,4000,8000,20000,40000,80000,200000,400000,800000,2000000,4000000,8000000]]},
  {id:'top',g:'roz',n:'Gwiazda swojej pozycji',d:t=>'Rozwiń umiejętność '+SK[topKey()]+' do '+fmt(t),v:()=>S.sk[topKey()],t:[50,300,1500,8000,30000,100000,300000],r:['um',[3,6,12,24,40,60,80]]},
  {id:'potn',g:'roz',n:'Wielki potencjał',d:t=>'Osiągnij potencjał '+fmt(t),v:()=>potential(),t:[1000,5000,20000,100000,400000,1000000,2000000],r:['eur',[4000,20000,80000,400000,1600000,4000000,8000000]]},
  {id:'talent',g:'roz',n:'Urodzony talent',d:t=>'Zdobądź '+fmt(t)+' punktów talentu',v:()=>S.pot,t:[200,500,1500,4000,8000,12000],r:['los',[1,2,3,5,8,12]]},
  {id:'dev',g:'roz',n:'Wzorowy rozwój',d:t=>'Miej idealny rozwój '+t+'% przy co najmniej 2.000 um',v:()=>um()>=2000?Math.floor(devPct()*100):0,t:[80,90,97],r:['pot',[30,80,200]]},
  {id:'lab',g:'roz',n:'Analityk',d:t=>'Wykonaj '+pl(t,['plan','plany','planów'])+' w Laboratorium formy',v:()=>(S.lab&&S.lab.n)||0,t:[3,15,50,120],r:['pot',[15,40,100,200]]},
  ...Object.keys(SK).filter(k=>k!=='produkcja').map(k=>({id:'m_'+k,g:'sk',n:'Mistrz '+GEN[k],d:t=>'Zdobądź '+fmt(t)+' '+GEN[k],v:()=>S.sk[k],t:[500,2500,10000,25000,50000,100000,200000,300000],r:['eur',[2500,12500,50000,125000,250000,500000,1000000,1500000]]})),
  {id:'mecz',g:'mecz',n:'Weteran boisk',d:t=>'Rozegraj '+pl(t,['mecz','mecze','meczów'])+' ligi lub pucharu',v:()=>careerSum('m'),t:[5,25,100,300,750],r:['pot',[10,25,60,120,250]]},
  {id:'wygr',g:'mecz',n:'Seryjny zwycięzca',d:t=>'Wygraj '+pl(t,['mecz','mecze','meczów'])+' ligi lub pucharu',v:()=>careerSum('w'),t:[5,25,100,250,600],r:['w',[50,120,300,600,1200]]},
  {id:'gole',g:'mecz',n:'Łowca bramek',d:t=>'Strzel '+pl(t,['gola','gole','goli'])+' w lidze lub pucharze',v:()=>careerSum('g'),t:[5,25,100,300,750],r:['los',[1,2,4,6,10]]},
  {id:'asy',g:'mecz',n:'Mózg drużyny',d:t=>'Zalicz '+pl(t,['asystę','asysty','asyst'])+' w lidze lub pucharze',v:()=>careerSum('a'),t:[5,25,100,300,750],r:['los',[1,2,4,6,10]]},
  // obrońcy i bramkarze mają swoje odpowiedniki; progi z symulacji: obrońca około 2,5 odbioru na mecz, bramkarz około 4,5 obrony
  {id:'odb',g:'mecz',n:'Mur obronny',d:t=>'Zalicz '+pl(t,['odbiór','odbiory','odbiorów'])+' w lidze lub pucharze',v:()=>careerSum('iv'),t:[12,60,250,750,1900],r:['los',[1,2,4,6,10]]},
  {id:'obr',g:'mecz',n:'Pewne ręce',d:t=>'Obroń '+pl(t,['strzał','strzały','strzałów'])+' w lidze lub pucharze',v:()=>careerSum('sv'),t:[20,110,450,1350,3400],r:['los',[1,2,4,6,10]]},
  {id:'pen',g:'mecz',n:'Pewny wykonawca',d:t=>'Strzel '+pl(t,['gola','gole','goli'])+' z rzutów karnych',v:()=>(S.pen&&S.pen.g)||0,t:[10,50,200,500],r:['w',[40,120,350,900]]},
  {id:'akg',g:'mecz',n:'Rozgrywający',d:t=>'Strzel '+pl(t,['gola','gole','goli'])+' w Rozegraj akcję',v:()=>(S.ak&&S.ak.g)||0,t:[5,25,75,200],r:['pot',[15,40,100,200]]},
  {id:'awans',g:'mecz',n:'Czołówka ligi',d:t=>'Zakończ '+QN(t,'sezon','sezony','sezonów')+' w pierwszej ósemce ligi',v:()=>careerSum('promo'),t:[1,3,5,7],r:['w',[150,400,800,1500]]},
  {id:'tyt',g:'mecz',n:'Mistrz ligi',d:t=>t===1?'Wygraj ligę':'Wygraj ligę '+t+' razy',v:()=>S.titles||0,t:[1,3,10],r:['w',[300,800,2000]]},
  {id:'puchar',g:'mecz',n:'Zdobywca pucharów',d:t=>t===1?'Zdobądź Puchar Krajowy':'Zdobądź Puchar Krajowy '+t+' razy',v:()=>S.trophies||0,t:[1,3,10],r:['pot',[50,150,400]]},
  {id:'wierny',g:'mecz',n:'Wierny klubowi',d:t=>'Zakończ '+QN(t,'sezon','sezony','sezonów')+' w jednym klubie',v:()=>Math.max(0,...(S.career||[]).map(e=>e.seasons.filter(x=>x.place!==null).length)),t:[1,3,5],r:['pot',[15,40,100]]},
  {id:'kibice',g:'mecz',n:'Ulubieniec trybun',d:t=>'Zbierz '+fmt(t)+' kibiców swojego klubu',v:()=>S.club?S.club.fans||0:0,t:[1000,10000,40000],r:['pot',[20,80,250]]},
  {id:'don',g:'mecz',n:'Mecenas klubu',d:t=>'Wpłać łącznie '+fmt(t)+' € do budżetu klubu',v:()=>donSum(),t:[10000,100000,500000,2500000,10000000,50000000],r:['pot',[15,40,100,200,400,700]]},
  {id:'val',g:'maj',n:'Hit transferowy',d:t=>'Osiągnij wartość '+fmt(t)+' €',v:()=>value(),t:[100000,1000000,10000000,50000000,150000000],r:['eur',[5000,40000,300000,1200000,3000000]]},
  {id:'prod',g:'maj',n:'Pracuś',d:t=>'Rozwiń Produkcję do '+fmt(t),v:()=>S.sk.produkcja,t:[500,5000,20000,50000,100000],r:['w',[50,100,200,400,800]]},
  {id:'dom',g:'maj',n:'Na swoim',d:t=>'Zamieszkaj w domu poziomu '+t+' lub wyższego',v:()=>S.house||0,t:[1,3,5,7,9],r:['eur',[1000,10000,100000,2000000,45000000]]},
  {id:'fab',g:'maj',n:'Przemysłowiec',d:t=>'Rozbuduj fabrykę do poziomu '+t,v:()=>S.fab.lv,t:[3,6,10],r:['nici',[50,150,400]]},
  {id:'spons',g:'maj',n:'Twarz reklamy',d:t=>'Podpisz '+QN(t,'kontrakt','kontrakty','kontraktów')+' ze sponsorem',v:()=>S.pspN||0,t:[1,4,12,26],r:['los',[1,2,4,8]]},
  {id:'sprzet',g:'kol',n:'Dobrze ubrany',d:t=>'Załóż 6 przedmiotów co najmniej klasy '+t,v:()=>Math.min(...SLOT.map(s=>{const it=ITEM[S.items[s]];return it?(it.x?99:it.t+1):0})),t:[1,5,10,15,20],r:['pot',[10,40,100,250,600]]},
  {id:'latki',g:'kol',n:'Krawiec',d:t=>'Noś '+QN(t,'przedmiot','przedmioty','przedmiotów')+' z przyszytą łatką',v:()=>SLOT.filter(s=>S.items[s]&&ptOf(S.items[s])).length,t:[1,3,6],r:['nici',[30,80,200]]},
  {id:'karty',g:'kol',n:'Kolekcjoner',d:t=>t>=CARDS.length?'Miej naraz wszystkie '+t+' kart, także legendarne':'Miej naraz '+t+' różnych kart',v:()=>Object.keys(S.cards).filter(k=>S.cards[k]>0).length,t:[5,15,30,50],r:['los',[1,2,5,25]]},
  {id:'legk',g:'kol',n:'Skarbiec legend',d:t=>t===1?'Miej kartę legendarną':'Miej naraz '+t+' różne karty legendarne',v:()=>CARDS.filter(c=>c.r===3&&S.cards[c.id]>0).length,t:[1,2,4],r:['pot',[30,80,250]]},
  {id:'kawans',g:'kol',n:'Alchemik kart',d:t=>'Zrób '+QN(t,'awans','awanse','awansów')+' kart z powtórek',v:()=>S.upN||0,t:[1,10,40],r:['los',[1,3,8]]},
  {id:'sety',g:'kol',n:'Handlarz kolekcji',d:t=>'Wymień '+QN(t,'zestaw','zestawy','zestawów')+' kart',v:()=>S.setsDone||0,t:[1,5,20],r:['los',[2,5,12]]},
  {id:'leg',g:'kol',n:'Uczeń legend',d:t=>'Odbądź '+QN(t,'trening','treningi','treningów')+' z legendą',v:()=>S.starN||0,t:[1,10,30,90],r:['um',[3,8,20,40]]},
  {id:'trik',g:'kol',n:'Trikmistrz',d:t=>'Zdobądź '+t+' poziomów trików',v:()=>Object.values(S.tr.lv).reduce((a,b)=>a+b,0),t:[5,25,70,140],r:['w',[60,200,600,1500]]},
  {id:'duel',g:'kol',n:'Król podwórka',d:t=>'Wygraj '+t+' pojedynków na triki (sparingi i gracze)',v:()=>S.duelWins||0,t:[5,25,100,300],r:['los',[2,4,8,15]]},
  {id:'pvpw',g:'kol',n:'Postrach graczy',d:t=>'Wygraj '+t+' pojedynków na triki z graczami',v:()=>(S.pvp&&S.pvp.w)||0,t:[5,25,100,300],r:['pot',[10,30,80,200]]},
  {id:'kdw',g:'kol',n:'Mistrz talii',d:t=>'Wygraj '+pl(t,['pojedynek','pojedynki','pojedynków'])+' na karty',v:()=>(S.kds&&S.kds.w)||0,t:[5,25,100,300],r:['los',[2,4,8,15]]},
  {id:'spar',g:'mecz',n:'Król sparingów',d:t=>'Wygraj '+pl(t,['sparing','sparingi','sparingów'])+' swojego klubu',v:()=>S.spW||0,t:[1,5,20,60],r:['pot',[10,30,80,200]]},
  {id:'gw',g:'kol',n:'Pogromca gwiazd',d:t=>t>=STARS_N?'Pokonaj wszystkie '+t+' gwiazd':'Pokonaj '+t+' gwiazd w pojedynkach',v:()=>Object.keys(S.stars||{}).length,t:[10,25,50,75,100],r:['pot',[20,50,120,250,600]]},
  {id:'kolek',g:'kol',n:'Łowca zadań',d:t=>'Wykonaj '+t+' poziomów zadań',v:()=>questDone(),t:[10,25,50,100,150],r:['pot',[20,50,120,300,600]]}];
const ACH_PTS=10,QTOT=QUESTS.reduce((s,q)=>s+q.t.length,0);
function qRew(q,l){const x=q.r[1][l],k=q.r[0];return k==='eur'?fmt(x)+' €':k==='w'?fmt(Math.round(x*wage()/100)*100)+' €':k==='pot'?'+'+x+' talentu':k==='los'?pl(x,LOS)+(x===1?' karty':' kart'):k==='nici'?x+' nici':SK[topKey()]+' +'+fmt(x*trainGain())+' um'}
function questPay(q,l){
  const x=q.r[1][l],k=q.r[0],txt=qRew(q,l),o={eur:0,pot:0,los:0,nici:0,um:0};
  if(k==='eur')o.eur=x;else if(k==='w')o.eur=Math.round(x*wage()/100)*100;else if(k==='pot')o.pot=x;else if(k==='los')o.los=x;else if(k==='nici')o.nici=x;else o.um=x*trainGain();
  S.eur+=o.eur;S.pot+=o.pot;if(o.los)addDraw(o.los);if(o.nici){nici();S.nici+=o.nici}S.sk[topKey()]+=o.um;
  S.quests[q.id]=l+1;(S.qlog=S.qlog||[]).unshift({id:q.id,l,t:now(),r:txt});if(S.qlog.length>250)S.qlog.length=250;return {txt,o};
}
function claimQuest(id){
  ensureTrain();const q=QUESTS.find(x=>x.id===id),l=q?S.quests[id]||0:0;if(!q||l>=q.t.length||q.v()<q.t[l])return;
  toast('Zadanie wykonane: ['+(l+1)+'] '+q.n+'. Nagroda: '+questPay(q,l).txt+', +'+ACH_PTS+' pkt');
}
// Wszystkie gotowe nagrody naraz. Nagroda może domknąć następne zadanie (talent, um, liczba poziomów), więc sprawdzamy listę do skutku
function claimAll(){
  ensureTrain();const T={eur:0,pot:0,los:0,nici:0,um:0};let n=0,go=true;
  while(go&&n<200){go=false;for(const q of QUESTS){const s=questState(q);if(!s.ok)continue;const o=questPay(q,s.l).o;for(const k in T)T[k]+=o[k];n++;go=true}}
  if(!n)return toast('Nie ma teraz nagród do odebrania.');
  const p=[T.eur?fmt(T.eur)+' €':'',T.pot?'talent +'+T.pot:'',T.los?pl(T.los,LOS)+(T.los===1?' karty':' kart'):'',T.nici?T.nici+' nici':'',T.um?'+'+fmt(T.um)+' um':''].filter(Boolean).join(', ');
  toast('Odebrano '+pl(n,['nagrodę','nagrody','nagród'])+' za zadania: '+p+'.');
}
function bankMax(){return Math.max(20000,Math.round(2000*wage()/1000)*1000)}
function bankBal(){const b=S.bank;if(!b.amt)return 0;return Math.floor(b.amt+Math.min(b.amt,bankMax())*BANK_RATE*Math.min(BANK_DAYS,(now()-b.at)/864e5))}
function bankIn(x){
  x=Math.floor(x);if(!(x>0))return toast('Podaj kwotę wpłaty.');if(x>S.eur)return toast('Nie masz tyle euro.');
  const b0=bankBal(),room=bankMax()-b0;if(room<1)return toast('Lokata jest pełna. Mieści najwyżej '+fmt(bankMax())+' €, limit rośnie razem z Twoją stawką w pracy.');x=Math.min(x,room);
  S.bank={amt:b0+x,at:now()};S.eur-=x;toast('Wpłacono '+fmt(x)+' €'+(x>=room?'. Lokata jest pełna':''));
}
function bankOut(x){
  const b=bankBal();if(!b)return toast('Lokata jest pusta.');
  if(x==null)x=b;x=Math.floor(x);if(!(x>0))return toast('Podaj kwotę wypłaty.');if(x>b)return toast('Na lokacie jest tylko '+fmt(b)+' €.');
  S.eur+=x;S.bank={amt:b-x,at:now()};toast('Wypłacono '+fmt(x)+' €');
}
function bankDaily(){return (now()-S.bank.at)/864e5<BANK_DAYS?Math.floor(S.bank.amt*BANK_RATE):0}
function fabRate(){return Math.round(Math.max(100,wage()*.7)*(1+.25*(S.fab.lv-1)))}
function fabStock(){return Math.floor(fabRate()*Math.min(8,(now()-S.fab.at)/36e5))}
function fabCollect(){const x=fabStock();if(x<1)return toast('Magazyn jest pusty.');S.eur+=x;S.fab.at=now();toast('Odebrano '+fmt(x)+' €')}
// Rozbudowa fabryki: poziom do kwadratu × 10 stawek z pracy (nie mniej niż dawna stała cena), więc rośnie razem z graczem.
// Cała droga do poziomu 10 to około 9,5 dnia zarobku z pracy zamiast drobnych, jak przy stałej cenie.
function fabCost(){const l=S.fab.lv;return Math.max(4000*l*l,Math.round(10*l*l*wage()/100)*100)}
function fabUp(){
  if(S.fab.lv>=10)return;const c=fabCost();if(S.eur+fabStock()<c)return toast('Rozbudowa kosztuje '+fmt(c)+' €.');
  S.eur+=fabStock()-c;S.fab.at=now();S.fab.lv++;toast('Fabryka na poziomie '+S.fab.lv);
}
// Dawne osiągnięcia zaliczały się same. Teraz wszystko jest na jednej liście zadań, a stary zapis nie jest już potrzebny.
// Przy pierwszym wejściu po zmianie zadania zaczynają się od zera, bo progi i nagrody są inne niż wcześniej.
function checkAch(){if(!S)return 0;let n=0;if(S.ach){delete S.ach;n=1}if(S.qv!==2){S.quests={};S.qlog=[];S.qv=2;n=1}return n}
function achPts(){return questDone()*ACH_PTS}
function questState(q){const l=S.quests[q.id]||0,end=l>=q.t.length,v=q.v();return {l,end,v,ok:!end&&v>=q.t[l]}}
const LOGIN=[['en',30],['eur',30],['en',50],['eur',60],['pot',10],['en',80],['los',2]];
function loginText(i){const r=LOGIN[i];return r[0]==='en'?'+'+r[1]+' energii':r[0]==='eur'?'+'+fmt(Math.round(r[1]*wage()/10)*10)+' €':r[0]==='pot'?'+'+r[1]+' talentu':pl(r[1],LOS)+' kart i +10 talentu'}
function loginClaim(){
  ensureTrain();const L=loginState(),t=today();if(L.last===t)return toast('Dzisiejsza nagroda jest już odebrana. Wróć jutro.');const i=L.streak%7,r=LOGIN[i],txt=loginText(i);
  if(r[0]==='en'){energy();S.en+=r[1]}else if(r[0]==='eur')S.eur+=Math.round(r[1]*wage()/10)*10;else if(r[0]==='pot')S.pot+=r[1];else{addDraw(r[1]);S.pot+=10}
  L.streak++;L.last=t;L.days.push(t);if(L.days.length>400)L.days.shift();toast('Nagroda za obecność, dzień '+(i+1)+' z 7: '+txt);
}
const WKND=[{n:'Mały',x:3,en:30,c:'#8fd019'},{n:'Średni',x:6,en:60,c:'#3b9bd9'},{n:'Duży',x:10,en:100,c:'#d9523f'}];
function isWeekend(){const d=evNow();return d===6||d===0}
function weekendTrain(i,k){
  ensureTrain();const p=WKND[i];if(!p)return;if(!isWeekend())return toast('Trening weekendowy jest dostępny w sobotę i niedzielę.');
  if(S.wk===wkId())return toast('W ten weekend pakiet jest już wybrany. Kolejny za tydzień.');if(!SK[k]||k==='produkcja')return toast('Wybierz umiejętność.');
  if(energy()<p.en)return toast('Za mało energii. Ten pakiet kosztuje '+p.en+'.');const g=p.x*trainGain();S.en-=p.en;S.sk[k]+=g;S.pot+=p.x;S.wk=wkId();toast('Trening weekendowy: '+SK[k]+' +'+fmt(g)+' um, talent +'+p.x);
}
function itemAmt(it){return it.pu?Math.round(um()*it.pu/100):itemB(it)}
const KLIG=[['Liga Północna',['Fiord Nordvik','Sztorm Halden','Polarni Tromvik','Zorza Lumia','Lodowiec Skare','Renifer Kalvik','Wiking Borgsund','Mewa Ostervik','Sosna Furudal','Szkwał Hamnes']],['Liga Wyspiarska',['Mgła Ashford Vale','Latarnia Port Eryn','Klif Dunmore','Wrzos Kilbray','Kotwica Seahaven','Dąb Oakmere','Rycerze Wexcombe','Żagiel Braymouth','Torfowisko Glenfar','Młot Irondale']],['Liga Słoneczna',['Sol Marbena','Oliwa Castera','Torres del Viento','Azul Bahia Clara','Fuego Monteroja','Toro Valdemar','Estrella Almenar','Naranja Costaluz','Leones Villasol','Puerto Dorado']],['Liga Alpejska',['Szczyt Hochwald','Lawina Gratzen','Kryształ Sankt Luis','Jodła Tannberg','Orzeł Felsbruck','Kozica Steinhorn','Lodospad Eisental','Dzwon Glockenau','Świstak Almdorf','Potok Wildbach']],['Liga Stepowa',['Step Karabash','Sokół Zarechny','Kurhan Vysoky','Burza Tarnograd','Żubr Belovar','Kozak Dikopol','Wilk Stepnogor','Bursztyn Yantarsk','Młyn Zernovka','Kometa Zvezdny']],['Liga Tropikalna',['Palma Rio Verde','Tukan Santa Lua','Koral Porto Sol','Jaguar Selvara','Fala Maracai','Papuga Ilha Azul','Trzcina Canavial','Słońce Bela Praia','Kajman Pantanar','Mango Costa Doce']]];
const KCARDS=[];
// Rzadkość kart klubowych: w każdej lidze pięć zwykłych, trzy rzadkie, jedna epicka i jedna legendarna. Kolejność cyfr to kolejność klubów w KLIG.
const KRAR=['0012013001','0100113002','2010110030','0120311000','0100113002','0103010210'];
KLIG.forEach((l,li)=>l[1].forEach((n,i)=>KCARDS.push({no:KCARDS.length+1,n,lg:li,r:+KRAR[li][i]})));
// Szanse na rzadkość, gwarancja rzadkiej karty co KPITY losowań i ile materiałów budowlanych daje oddana powtórka
const KRW=[.70,.22,.065,.015],KPITY=15,KRM=[4,12,45,150];
// Kolekcje: każdą można wymienić raz w sezonie (sezon kart, ten sam co przy kartach legend). bud = stawki do budżetu, mat = materiały, fans = % kibiców,
// zg = zgranie (przy pełnym zgraniu zamiast niego idzie budżet), q = poziom kadry w %, los = losowania kart legend, pot = talent właściciela
const KSETS=[...KLIG.map((l,i)=>({id:'z'+i,k:'z',lg:i,n:l[0]+': zwykłe',f:c=>c.lg===i&&c.r===0,r:[[['bud',60]],[['fans',5],['mat',30]],[['zg',12]],[['bud',60]],[['mat',60]],[['zg',12]]][i]})),
  ...KLIG.map((l,i)=>({id:'r'+i,k:'r',lg:i,n:l[0]+': rzadkie',f:c=>c.lg===i&&c.r===1,r:[['bud',100],['mat',40]]})),
  ...KLIG.map((l,i)=>({id:'l'+i,k:'l',lg:i,n:l[0]+': cała liga',f:c=>c.lg===i,r:[['bud',400],['q',10]]})),
  {id:'ep',k:'s',n:'Epickie kluby świata',f:c=>c.r===2,r:[['bud',350],['los',3]]},{id:'lg',k:'s',n:'Legendarne kluby świata',f:c=>c.r===3,r:[['bud',1000],['los',5],['pot',25]]}];
const KBUY_MAX=5,KDRAW_MAX=25,GW=[{n:'Gwiazdy Regionu',f:1.1,d:2},{n:'Gwiazdy Kraju',f:1.8,d:4},{n:'Gwiazdy Świata',f:3,d:8}];
function kc(){ensureClub();const K=S.club;if(!K.kc)K.kc={};if(K.kd==null)K.kd=3;return K}
function kcAdd(n){if(S.club)kc().kd+=n}
function kcPrice(){return Math.max(100,Math.round(15*wage()/100)*100)}
function kcCount(){return Object.values(kc().kc).reduce((a,b)=>a+b,0)}
function kcDraw(n){
  const K=kc();n=Math.min(n,K.kd,KDRAW_MAX);if(!(n>=1))return toast('Klub nie ma losowań. Dostaje dwa za wygraną i jedno za remis w lidze i pucharze.');kLast=[];
  for(let i=0;i<n;i++){
    let x=Math.random(),r=0;while(r<3&&x>=KRW[r]){x-=KRW[r];r++}
    K.kp=(K.kp||0)+1;if(!r&&K.kp>=KPITY)r=1;if(r)K.kp=0;
    const L=KCARDS.filter(c=>c.r===r),c=L[Math.floor(Math.random()*L.length)];kLast.push({c,isNew:!K.kc[c.no]});K.kc[c.no]=(K.kc[c.no]||0)+1}
  K.kd-=n;const top=kLast.reduce((a,b)=>b.c.r>a.c.r?b:a);kSel=top.c.no;toast('Wylosowano: '+pl(n,['kartę','karty','kart'])+(top.c.r?', najlepsza to '+top.c.n+' ('+RAR_N[top.c.r]+')':'')+'.');
}
// Powtórki: klub oddaje nadmiarowe sztuki za materiały budowlane. Ostatnia sztuka zawsze zostaje w kolekcji.
function kcDup(){const K=kc();let n=0,m=0;for(const c of KCARDS){const x=(K.kc[c.no]||0)-1;if(x>0){n+=x;m+=x*KRM[c.r]}}return {n,m}}
function kcRecycle(a){
  const K=kc();let n=0,m=0;for(const c of KCARDS){const x=(K.kc[c.no]||0)-1;if(x<1||(a!=='all'&&+a!==c.no))continue;const k=a==='all'?x:1;K.kc[c.no]-=k;n+=k;m+=k*KRM[c.r]}
  if(!n)return toast('Klub nie ma powtórek do oddania.');kcMats(m);clubLog('info','Oddane powtórki kart: '+n+'. Materiały: +'+m+'.');toast('Oddano powtórki: '+n+'. Klub dostaje '+m+' materiałów budowlanych.');
}
function kcMats(m){const K=S.club,x=matMix(m);for(const t in MATS)K.mats[t]=(K.mats[t]||0)+(x[t]||0)}
function kcBuy(n){
  ensureTrain();const K=kc(),left=KBUY_MAX-(S.day.kbuy||0);if(!(n>=1))return;if(n>left)return toast(left>0?'Dziś klub może kupić jeszcze tylko '+pl(left,LOS)+'.':'Dzienny limit kupionych losowań klubu jest wykorzystany.');
  const c=kcPrice()*n;if(K.budget<c)return toast('Za mało w budżecie klubu. Potrzeba '+fmt(c)+' €.');K.budget-=c;K.kd+=n;S.day.kbuy=(S.day.kbuy||0)+n;toast('Klub kupił: '+pl(n,LOS));
}
function ksCards(s){return KCARDS.filter(s.f)}
function ksMiss(s){const K=kc();return ksCards(s).filter(c=>!(K.kc[c.no]>0))}
function ksUsed(s){const x=S.club&&S.club.kx;return !!(x&&x.s===cardSeason()&&Array.isArray(x.d)&&x.d.includes(s.id))}
function ksRew(s){return s.r.map(r=>r[0]==='zg'&&S.club.zg>=100?['bud',60]:r)}
function ksText(s){return ksRew(s).map(r=>r[0]==='bud'?'budżet +'+fmt(Math.round(r[1]*wage()/100)*100)+' €':r[0]==='mat'?'materiały +'+r[1]:r[0]==='fans'?'kibice +'+r[1]+'%':r[0]==='zg'?'zgranie +'+r[1]:r[0]==='q'?'poziom kadry +'+r[1]+'%':r[0]==='los'?pl(r[1],LOS)+' kart legend':'talent +'+r[1]).join(', ')}
function ksExchange(id){
  const K=kc(),s=KSETS.find(x=>x.id===id);if(!s||ksMiss(s).length)return;
  if(ksUsed(s)){const n=cardSeasonNext();return toast('Ta kolekcja jest już wymieniona w tym sezonie. Kolejna wymiana od '+n.d+'.'+(n.m<10?'0':'')+n.m+'.')}
  const txt=ksText(s),R=ksRew(s),k=cardSeason();ksCards(s).forEach(c=>{if(--K.kc[c.no]<=0)delete K.kc[c.no]});if(!K.kx||K.kx.s!==k||!Array.isArray(K.kx.d))K.kx={s:k,d:[]};K.kx.d.push(s.id);
  for(const r of R){if(r[0]==='bud')K.budget+=Math.round(r[1]*wage()/100)*100;else if(r[0]==='mat')kcMats(r[1]);else if(r[0]==='fans')K.fans=Math.round(K.fans*(1+r[1]/100));else if(r[0]==='zg')K.zg=Math.min(100,K.zg+r[1]);else if(r[0]==='q')K.q=Math.round(K.q*(100+r[1]))/100;else if(r[0]==='los')addDraw(r[1]);else S.pot+=r[1]}
  K.kdone=(K.kdone||0)+1;clubLog('info','Kolekcja kart klubowych wymieniona: '+s.n+'. Nagroda: '+txt+'.');toast('Wymieniono: '+s.n+'. Nagroda: '+txt+'.');
}
function playStars(i){
  ensureTrain();const g=GW[i];if(!g||!S.club)return;if(S.day.gw)return toast('Mecz z drużyną gwiazd jest raz dziennie. Wróć jutro.');
  if(startMatch('gw',g.n,lgAvg()*g.f,{gi:i}))S.day.gw=1;
}
const TCARDS=[{id:'sedzia',n:'Sędzia',d:'Twoja drużyna nie dostanie żadnej kartki',p:60,i:'<circle cx="9" cy="15" r="5.5"/><path d="M9 9.5h12v4.5h-7z"/><path d="M4 4l2.5 3.5M9 2.5V6M14 4l-2.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8"/>'},
  {id:'prowokator',n:'Prowokator',d:'+25% szans na kartkę u rywala',p:60,i:'<rect x="7" y="3" width="10" height="15" rx="1.5" transform="rotate(12 12 10)"/><path d="M4 21.5h16" stroke="currentColor" stroke-width="2"/>'},
  {id:'stalowe',n:'Stalowe nogi',d:'Gracze Twojej drużyny grają jak przy formie 100%',p:90,i:'<path d="M8 2h6v11l6 4v4H8z"/><path d="M8 6h6" stroke="#0b0d0a" stroke-width="1.5"/>'},
  {id:'taran',n:'Taran',d:'Obrona rywala słabsza o 15%',p:120,i:'<path d="M2 9.5h10l5-4.5v14l-5-4.5H2z"/><path d="M20.5 7v10" stroke="currentColor" stroke-width="2.2"/>'},
  {id:'sauna',n:'Sauna',d:'Po meczu drużyna traci 6% formy zamiast 8%',p:60,i:'<path d="M3 17h18v3.5H3z"/><path d="M8 14c-2.2-3 2.2-4 0-8M12 14c-2.2-3 2.2-4 0-8M16 14c-2.2-3 2.2-4 0-8" fill="none" stroke="currentColor" stroke-width="2"/>'},
  {id:'rakieta',n:'Rakieta',d:'Po 60. minucie atak i obrona rywala słabsze o 10%',p:100,i:'<path d="M12 1.5c4.2 3.2 5.2 8.5 3 13.5H9C6.800 10 7.800 4.700 12 1.500zM9 16l-3.500 5.500 5.500-2.500zM15 16l3.500 5.500-5.500-2.500z"/><circle cx="12" cy="8" r="1.8" fill="#0b0d0a"/>'},
  {id:'strzelec',n:'Strzelec',d:'+5% szans na gola',p:120,i:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7l4.500 3.300-1.700 5.200H9.200L7.500 10.300z"/>'},
  {id:'snajper',n:'Snajper',d:'+10% szans na gola',p:250,i:'<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.500"/><path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5" stroke="currentColor" stroke-width="2"/>'}];
const TC_BUY=3;
let simTc=null,simFm=null,simTx=null,simFrom=null;
function bench(){const T0=myTeam(),T=T0.filter(q=>!q.me),avg=T.reduce((s,q)=>s+q.r,0)/Math.max(1,T.length),want={BR:1,OBR:2,POM:2,NAP:2},o=[],used=new Set();for(const q of T0){used.add(q.n);used.add('~'+q.n.split(' ').pop())}let z=7;for(const ch of S.club.name)z=(z*33+ch.charCodeAt(0))>>>0;const r=()=>{z=(z*1664525+1013904223)>>>0;return z/4294967296};for(const q of botTeam(S.club.name+' II',1))if(want[q.pos]>0){want[q.pos]--;o.push({n:genName(r,used),pos:q.pos,r:avg*.93,b:1})}return o}
function benchOn(M){const on=new Set(Object.values(S.club.xi||{}));if(M)for(const s of M.subs||[])on.add(s.bi);return on}
function matchTeam(M){const T=myTeam().slice(),B=bench(),put=(si,bi,m)=>{const a=T[si],b=B[bi];if(a&&!a.me&&b&&b.pos===a.pos)T[si]=m?{...b,in:m}:{...b}};for(const si in S.club.xi||{})put(+si,S.club.xi[si]);if(M)for(const s of M.subs||[])put(s.si,s.bi,s.m);return T}
function setXi(si,bi){
  const K=S.club,M=S.match;if(M&&!M.done)return toast('Skład ustawiasz przed meczem. W trakcie meczu rób zmiany.');K.xi=K.xi||{};if(!(bi>=0)){delete K.xi[si];return}
  const T=myTeam(),B=bench();if(!T[si]||T[si].me||!B[bi]||B[bi].pos!==T[si].pos)return toast('Zamiana jest możliwa tylko na tej samej pozycji.');for(const k in K.xi)if(K.xi[k]===bi)delete K.xi[k];K.xi[si]=bi;S.fsL=1;toast(B[bi].n+' wychodzi w pierwszym składzie');
}
function subIn(si,bi){
  const M=S.match;if(!M||M.done)return;if(M.type==='cup'||M.type==='eu')return toast('W pucharze zmiany nie są jeszcze dostępne.');M.subs=M.subs||[];if(M.subs.length>=3)return toast('Wykorzystałeś już 3 zmiany zawodników.');
  const c=Math.max(1,matchMin());if(c>=88)return toast('Za późno na zmiany.');const T=matchTeam(M),B=bench();if(!T[si]||T[si].me||!B[bi]||B[bi].pos!==T[si].pos||benchOn(M).has(bi))return toast('Ta zmiana nie jest możliwa.');
  const out=T[si].n,chg=M.chg||0;M.subs.push({si,bi,m:c});liveChange('Zmiana w '+c+'. minucie: schodzi '+out+', wchodzi '+B[bi].n+'.');M.chg=chg;toast('Zmiana: wchodzi '+B[bi].n);
}
function txOf(K){const p=K.tp||'s',t=K.tt||'n',w=K.tw||'m';return {pm:p==='w'?1.12:p==='n'?.92:1,od:p==='w'?.9:p==='n'?1.08:1,af:t==='s'?.04:t==='w'?-.04:0,wing:w==='s'?.75:w==='c'?.25:.5,off:K.to?1:0}}
function liveChange(txt){
  const M=S.match;if(!M||M.done)return 0;const c=Math.max(1,matchMin()),cut=Math.min(89,c+1),K=S.club,keep=M.ev.filter(e=>e.m<=cut&&!/^Koniec meczu/.test(e.t)),sc=[0,0],cd=[0,0],sh=[0,0],on=[0,0];
  // Minuta, którą właśnie widać na boisku (cut), zostaje nietknięta. Nowe ustawienia działają od następnej
  for(const e of keep){if(e.k==='goal')sc[e.s]++;if(e.k==='card')cd[e.s]++;if(e.a&&e.a[1]>=4&&e.a[1]<=8){sh[e.a[0]]++;if(e.a[1]!==6)on[e.a[0]]++}}
  const of=M.fm?M.fm[1]:'4-4-2';simTc=M.tc||null;simFm=[fmOf(K.fm),fmOf(of)];simTx=txOf(K);simFrom={m:cut,s:sc,cd};
  let r;try{r=simMatch(matchTeam(M),botTeam(M.away,M.os||lgAvg()),TAC[K.tac]||TAC.n)}finally{simTc=simFm=simTx=simFrom=null}
  const note={m:c,k:'info',t:txt||('Zmiana taktyki w '+c+'. minucie. Ustawienie '+(K.fm||'4-4-2')+', nastawienie: '+(TAC[K.tac]||TAC.n).l.toLowerCase()+'.')},pad=(s,f)=>(s||'').slice(0,cut).padEnd(cut,f),pp=pad(M.st&&M.st.pp,'01')+r.st.pp;
  M.ev=keep.filter(e=>e.m<=c).concat([note],keep.filter(e=>e.m>c),r.ev);M.ga=r.ga;M.gb=r.gb;
  M.st={pos:posPct(pp),sh:[sh[0]+r.st.sh[0],sh[1]+r.st.sh[1]],on:[on[0]+r.st.on[0],on[1]+r.st.on[1]],zn:pad(M.st&&M.st.zn,'2')+r.st.zn,pp};
  M.fm=[K.fm||'4-4-2',of];M.my=r.my;M.my.g=M.ev.filter(e=>e.k==='goal'&&e.s===0&&e.n===S.name).length;M.chg=(M.chg||0)+1;return 1;
}
function setTx(id){
  const q=String(id).split(':'),k=q[0],v=q[1]||'',K=S.club,M=S.match,live=M&&!M.done;if(!K||v.length<1)return;
  if(live){if(M.type==='cup'||M.type==='eu')return toast('W pucharze taktykę ustawiasz przed meczem.');if((M.chg||0)>=3)return toast('Wykorzystałeś już 3 zmiany taktyki w tym meczu.');if(matchMin()>=88)return toast('Za późno na zmiany.')}
  if(k==='f'&&FORMS.includes(v))K.fm=v;else if(k==='p'&&['n','s','w'].includes(v))K.tp=v;else if(k==='t'&&['w','n','s'].includes(v))K.tt=v;else if(k==='w'&&['s','m','c'].includes(v))K.tw=v;else if(k==='o')K.to=v==='1'?1:0;else if(k==='a'&&TAC[v])K.tac=v;else return;
  if(live&&liveChange())toast('Taktyka zmieniona. Reszta meczu potoczy się już po nowemu.');
}
const FORMS=['4-4-2','4-3-3','4-5-1','3-5-2','5-3-2','3-4-3','5-4-1','4-2-4','3-6-1','5-2-3','4-6-0','3-3-4'];
function fmOf(f){return FORMS.includes(f)?f.split('-').map(Number):[4,4,2]}
function botForm(n){let x=5;for(const ch of String(n))x=(x*31+ch.charCodeAt(0))>>>0;return FORMS[x%7]}
function minMs(){return MIN_MS}
function tcN(id){return (S.tc&&S.tc[id])||0}
function tcAdd(id,n){(S.tc=S.tc||{})[id]=tcN(id)+n}
function tcPrice(c){return Math.round(c.p*wage()/100)*100}
function tcBuy(id){ensureTrain();const c=TCARDS.find(x=>x.id===id);if(!c)return;if((S.day.tcb||0)>=TC_BUY)return toast('Na dziś koniec zakupów kart taktycznych. Wróć jutro.');const e=tcPrice(c);if(S.eur<e)return toast('Za mało euro. Ta karta kosztuje '+fmt(e)+' €.');S.eur-=e;tcAdd(id,1);S.day.tcb=(S.day.tcb||0)+1;toast('Kupiono kartę: '+c.n)}
function tcToggle(id){const c=TCARDS.find(x=>x.id===id);if(!c)return;if(S.tcOn===id){S.tcOn=null;return toast(c.n+': karta odłożona')}if(tcN(id)<1)return toast('Nie masz tej karty.');S.tcOn=id;toast(c.n+': zagra w najbliższym meczu')}
function useTc(){const id=S.tcOn;S.tcOn=null;if(id&&tcN(id)>0){S.tc[id]--;return id}return null}
// Budynki klubowe. Każdy ma 10 poziomów, a koszt liczy się w stawkach z najlepszej pracy, więc rośnie razem z graczem.
const BLD={a:{n:'Ośrodek treningowy',d:'zawodnicy AI w Twojej drużynie mocniejsi: +1,2% potencjału właściciela za każdy poziom',k:1},b:{n:'Dział marketingu',d:'+10% do przyrostu kibiców po wygranej i remisie za każdy poziom',k:1.5},c:{n:'Centrum odnowy',d:'forma wraca szybciej: 1% co 90 minut, na 10. poziomie co 45 minut',k:1.25},d:{n:'Akademia młodzieży',d:'zawodnicy AI w Twojej drużynie mocniejsi: +1,2% potencjału właściciela za każdy poziom',k:1.5},e:{n:'Sklep kibica',d:'zarabia po każdym meczu ligi i pucharu; im wyższy poziom i im więcej widzów na stadionie, tym więcej',k:1.5},f:{n:'Loże biznesowe',d:'+10% do kwot od sponsora za każdy poziom, od razu także w trwającej umowie',k:1.25},g:{n:'Skład budowlany',d:'6 materiałów budowlanych dziennie i +10 do dziennego limitu zakupu za każdy poziom',k:1}},BLD_MAX=10,HUES=[0,28,52,120,165,210,262,312];
function bld(k){return (S&&S.club&&S.club.bld&&S.club.bld[k])||0}
function bldCost(k){return Math.round(40*(bld(k)+1)*(bld(k)+1)*BLD[k].k*wage()/100)*100}
function bldUp(k){buildStart(k)}
function mgrCost(x){return Math.max(100,Math.round(x/60*wage()/100)*100)}
function clubRename(n){
  ensureClub();const K=S.club;n=String(n||'').trim().replace(/\s+/g,' ').slice(0,24);if(n.length<3)return toast('Nazwa musi mieć co najmniej 3 znaki.');if(n===K.name)return toast('Klub już tak się nazywa.');
  if(S.match&&!S.match.done)return toast('Poczekaj do końca meczu.');if(S.lg.t.some((t,i)=>i&&t.n===n))return toast('Taki klub już gra w Twojej lidze.');
  const c=mgrCost(5000);if(K.budget<c)return toast('Zmiana nazwy kosztuje '+fmt(c)+' € z budżetu klubu.');K.budget-=c;const old=K.name;K.name=n;S.lg.t[0].n=n;const C=cur();if(C&&C.club===old)C.club=n;clubLog('info','Klub zmienił nazwę: '+old+' to teraz '+n+'.');toast('Nowa nazwa klubu: '+n);
}
function formBoost(){ensureTrain();ensureClub();const K=S.club;if((S.day.fb||0)>=2)return toast('Sztab medyczny zajmował się Tobą dziś już dwa razy.');if(form()>=100)return toast('Masz pełną formę.');const c=mgrCost(3000);if(K.budget<c)return toast('Odnowa kosztuje '+fmt(c)+' € z budżetu klubu.');K.budget-=c;tire(-10);S.day.fb=(S.day.fb||0)+1;toast('Odnowa biologiczna: forma '+S.form+'%')}
function clubCamp(){ensureClub();const K=S.club,L=S.lg;if(K.campS===L.season)return toast('Obóz szkoleniowy jest raz na sezon.');const c=mgrCost(25000);if(K.budget<c)return toast('Obóz kosztuje '+fmt(c)+' € z budżetu klubu.');K.budget-=c;K.campS=L.season;K.q=Math.round(K.q*103)/100;K.zg=Math.min(100,K.zg+10);tire(-100);clubLog('info','Obóz szkoleniowy: kadra +3%, zgranie +10.');toast('Obóz zakończony: kadra +3%, zgranie +10, forma 100%')}
const SPT=[{id:'w',n:'Wygraj dziś mecz',t:1,v:()=>S.day.lw||0,x:3000},{id:'m',n:'Rozegraj dziś 2 mecze',t:2,v:()=>S.day.lm||0,x:5000}];
function sptClaim(id){ensureTrain();ensureClub();const K=S.club,q=SPT.find(x=>x.id===id);if(!q||!K.sponsor)return;const d=S.day.spc||[];if(d.includes(id)||q.v()<q.t)return;const e=mgrCost(q.x);K.budget+=e;S.day.spc=[...d,id];clubLog('info','Zadanie od sponsora wykonane: '+q.n+'. Budżet +'+fmt(e)+' €.');toast('Sponsor wpłaca '+fmt(e)+' € do budżetu klubu')}
const GIFTS=[{t:150,n:'+25 energii'},{t:300,n:'1 losowanie karty i +5 talentu'},{t:400,n:'nagroda do wyboru poniżej'}];
function giftClaim(t){ensureTrain();const g=GIFTS.find(x=>x.t===t),d=S.day.gift||[];if(!g||t>=400||d.includes(t)||S.day.done<t)return;if(t===150){energy();S.en+=25}else{addDraw(1);S.pot+=5}S.day.gift=[...d,t];toast('Prezent za '+t+' energii treningu: '+g.n)}
const STARS_N=100,STARS_DAY=5,STARS_EN=10;
// Siła gwiazd: 150 + 60 × numer^2,6, zaokrąglona do trzech cyfr znaczących. Pilny gracz kończy drabinkę po około 8 miesiącach.
function starPot(i){const v=150+60*Math.pow(i+1,2.6),m=Math.pow(10,Math.max(0,Math.floor(Math.log10(v))-2));return Math.round(v/m)*m}
function starInfo(i){return {i,n:FN[i%FN.length]+' '+LN[(i*7+Math.floor(i/FN.length)*5)%LN.length],club:KCARDS[(i*13)%KCARDS.length].n,pot:starPot(i),rew:5+Math.floor(i/4)}}
function starsWon(){return Object.keys(S.stars||{}).length}
// Drabinka: w zasięgu są trzy kolejne niepokonane gwiazdy, żeby nie dało się od razu polować na najmocniejsze przy minimalnej szansie.
const STARS_REACH=3;
function starNext(){const W=S.stars||{};for(let i=0;i<STARS_N;i++)if(!W[i])return i;return STARS_N}
// Euro za gwiazdę: 12 × pierwiastek z numeru gwiazdy, w stawkach pracy (gwiazda 1: 12 stawek, 25: 60, 100: 120).
// Przy typowej liczbie prób daje to około 0,6 tego, co ta sama energia w pracy, więc pojedynki nie zastępują pracy; główną nagrodą jest talent.
function starRew(i){return {pot:1+Math.floor(i/10),eur:Math.round(12*Math.sqrt(i+1)*wage()/100)*100,los:(i+1)%10?0:3}}
// Szansa: potencjał do kwadratu (równi 50%, gwiazda 2× silniejsza 20%, 3× silniejsza 10%).
// Rozpracowanie rywala: każda porażka z daną gwiazdą podnosi szansę z nią o jedną czwartą wyjściowej, najwyżej trzykrotnie (8 porażek). Po wygranej licznik znika.
const STARS_STUDY=.25,STARS_STUDY_MAX=8;
function starMult(i){return 1+STARS_STUDY*starStudy(i)}
function starStudy(i){return Math.max(0,Math.min(STARS_STUDY_MAX,Math.floor((S.starF&&+S.starF[i])||0)))}
function starCh(p,i){const q=Math.max(p,1)/Math.max(potential(),1);return Math.max(.01,Math.min(.97,(i==null?1:starMult(i))/(1+q*q)))}
function starDuel(i){
  ensureTrain();if(!(i>=0&&i<STARS_N))return;const st=starInfo(i);if(S.stars&&S.stars[i])return toast('Tę gwiazdę już pokonałeś.');
  const first=starNext();if(i<first||i>=first+STARS_REACH)return toast('Ta gwiazda jest poza zasięgiem. Najpierw pokonaj wcześniejsze, w zasięgu są trzy kolejne.');
  if((S.day.sd||0)>=STARS_DAY)return toast('Na dziś koniec pojedynków z gwiazdami. Wróć jutro.');if(energy()<STARS_EN)return toast('Za mało energii. Pojedynek kosztuje '+STARS_EN+'.');
  S.en-=STARS_EN;S.day.sd=(S.day.sd||0)+1;const ch=starCh(st.pot,i),win=Math.random()<ch,r=starRew(i),txt='talent +'+r.pot+', '+fmt(r.eur)+' €'+(r.los?', '+pl(r.los,LOS)+' kart':'');
  if(win){(S.stars=S.stars||{})[i]=now();if(S.starF)delete S.starF[i];S.pot+=r.pot;S.eur+=r.eur;if(r.los)addDraw(r.los);toast('Wygrana! '+st.n+' pokonany. Nagroda: '+txt+'.')}else{const n=starStudy(i);(S.starF=S.starF||{})[i]=Math.min(STARS_STUDY_MAX,n+1);const nx=Math.round(starCh(st.pot,i)*100);toast(st.n+' był dziś lepszy. Szansa wynosiła '+Math.round(ch*100)+'%.'+(nx>Math.round(ch*100)?' Rozpracowujesz rywala, następnym razem masz '+nx+'%.':nx<=2?' Ta gwiazda jest na razie za mocna, podnieś potencjał treningiem.':' Znasz już tego rywala na wylot, większą szansę da tylko wyższy potencjał.'))}
  S.starLast={i,win,ch,r:win?txt:'',t:now()};
}
// Sparing uliczny: trzy rundy Twoim zestawem przeciw jawnemu zestawowi rywala, na tych samych zasadach co pojedynek z graczem.
// Nagrody są mniejsze niż z graczami. Euro rośnie z poziomem rywala, talent jest tylko za rywala, który nie odstaje od Ciebie (co najmniej 60% Twojej siły zestawu).
function duelPrize(r){return Math.round((1+.4*r.lv)*wage()*(evToday('duel')?1.5:1)/10)*10}
function duelPot(r){const p=setPow(mySet());return r.pow>=.6*p?1:0}
function duel(i){
  ensureTrain();const r=RIVALS[i];if(!r)return;
  if(S.tf)return toast('Najpierw dokończ trwający pojedynek.');
  if((S.day.duels||0)>=DUELS)return toast('Na dziś koniec sparingów. Wróć jutro.');
  if(energy()<DUEL_EN)return toast('Za mało energii. Sparing kosztuje '+DUEL_EN+'.');
  S.en-=DUEL_EN;S.day.duels=(S.day.duels||0)+1;S.duel=null;S.tf={sp:i,id:'',n:r.n,me:mySet(),op:r.set.map(x=>({id:x.id,l:x.l})),r:[]};tfNext();
}
// Pojedynki na triki między graczami. Każdy gracz ma zestaw trzech trików; pojedynek to trzy rundy, trik na trik.
// O wyniku rundy decyduje poziom triku, przewaga rodzaju triku i trochę szczęścia. Rywal nie musi być zalogowany.
// Punkty liczą się do rankingu tygodnia (od poniedziałku do niedzieli), nagrody za tydzień odbiera się w kolejnym.
const PVP_DAY=10,PVP_SAME=1;
const TGRP={atak:'o',strzaly:'o',celnosc:'o',skutecznosc:'o',podania:'r',dosrodkowania:'r',szybkosc:'r',kondycja:'r',obrona:'d',bronienie:'d'},TGN={o:'ofensywny',r:'rozegranie',d:'defensywny'},TBEAT={o:'r',r:'d',d:'o'};
function trGrp(id){const t=TRICKS.find(x=>x[0]===id);return t?TGRP[t[2]]||'r':'r'}
// Zestaw pojedynkowy z poziomów trików: wybrane przez gracza, a gdy ich brak albo są nieaktualne, trzy najwyżej rozwinięte
function duelSet(lv,dset){
  lv=trBase(lv);const ok=id=>TRICKS.some(t=>t[0]===id)&&lv[id]>0,out=[];
  for(const id of Array.isArray(dset)?dset:[])if(typeof id==='string'&&ok(id)&&!out.includes(id)&&out.length<3)out.push(id);
  // bez wyboru: najlepszy trik z każdego rodzaju, żeby zestaw miał odpowiedź na wszystko
  const by=TRICKS.filter(t=>ok(t[0])).sort((a,b)=>lv[b[0]]-lv[a[0]]).map(t=>t[0]);
  for(const id of [...by.filter(id=>!out.some(o=>trGrp(o)===trGrp(id))&&by.find(x=>trGrp(x)===trGrp(id))===id),...by])if(out.length<3&&!out.includes(id))out.push(id);
  return out.map(id=>({id,l:Math.min(TR_MAX,Math.floor(lv[id]))}));
}
// Siła zestawu to suma poziomów trzech trików.
function setPow(set){return set.length?[0,1,2].reduce((s,k)=>s+set[k%set.length].l,0):0}
const TR_LUCK=24,TR_ADV=18;
function trAdv(a,b){const x=trGrp(a),y=trGrp(b);return TBEAT[x]===y?1:TBEAT[y]===x?-1:0}
// Trik broniącego: w 4 rundach na 10 ten, który średnio najlepiej wypada przeciw trikom, które Ci zostały, w pozostałych losowy
function tfAi(rest,mine){
  if(Math.random()>.4)return rest[Math.floor(Math.random()*rest.length)];let b=rest[0],bv=-1e9;
  for(const x of rest){const v=mine.reduce((s,m)=>s+x.l*10+TR_ADV*trAdv(x.id,m.id)-m.l*10,0)/mine.length+Math.random();if(v>bv){bv=v;b=x}}return b}
// Rywal wybiera trik z góry (nx, przeglądarka go nie dostaje, patrz pub), a gracz widzi, do czego się szykuje (tl). W TR_TELL przypadków to prawda, w pozostałych zmyłka.
const TR_TELL=.7;
function tfNext(){
  const F=S.tf,rest=F.op.map((x,z)=>({...x,z})).filter(x=>!F.r.some(q=>q.j===x.z)),b=tfAi(rest,F.me.filter((x,z)=>!F.r.some(q=>q.i===z))),o=rest.filter(x=>x.z!==b.z);
  F.nx=b.z;F.tl=o.length&&Math.random()>TR_TELL?o[Math.floor(Math.random()*o.length)].z:b.z}
// Runda: poziom × 10, do TR_LUCK punktów szczęścia i TR_ADV za przewagę rodzaju. Wygrywa, kto pierwszy ma dwie rundy.
function tfRound(i){
  const F=S.tf;if(!F)return 'Nie masz trwającego pojedynku.';if(!isInt(i,0,2)||F.r.some(x=>x.i===i))return 'Wybierz trik, którego jeszcze nie grałeś.';
  const a=F.me[i],b=F.op[F.nx],adv=trAdv(a.id,b.id),
    sa=a.l*10+Math.floor(Math.random()*(TR_LUCK+1))+(adv>0?TR_ADV:0),sb=b.l*10+Math.floor(Math.random()*(TR_LUCK+1))+(adv<0?TR_ADV:0);
  F.r.push({i,j:F.nx,tl:F.tl,a:a.id,al:a.l,b:b.id,bl:b.l,adv,ok:sa>=sb,sa,sb});return F}
function mySet(){return duelSet(S.tr.lv,S.dset)}
function setDset(ids){
  ensureTrain();if(!Array.isArray(ids)||ids.length<1||ids.length>3||new Set(ids).size!==ids.length)return toast('Wybierz od jednego do trzech różnych trików.');
  for(const id of ids)if(!TRICKS.some(t=>t[0]===id)||trLvl(id)<1)return toast('W zestawie mogą być tylko triki, które umiesz.');
  S.dset=ids.slice();toast('Zestaw pojedynkowy zapisany: '+ids.map(id=>TRICKS.find(t=>t[0]===id)[1]).join(', ')+'.');
}
function pvpWeek(shift){const p=wday(now());return dayKey(p,-((p.wd+6)%7)+7*(shift||0))}
// Losowa nagroda za wygraną z graczem: [szansa w %, rodzaj, ile]. e: stawki w euro (mniej za słabszego rywala), en: energia, t: talent, c: losowania kart,
// h: skreślone złe liczby w szyfrze triku, H: dobra liczba do triku
const PT_LOT=[[26,'e',12],[16,'e',28],[16,'t',3],[14,'h',3],[12,'en',20],[10,'c',1],[3,'t',12],[3,'H',1]];
// Bonus dnia: [ile wygranych z graczami, rodzaj, ile]
const PT_DAY=[[3,'c',1],[6,'t',10]];
function ptTxt(w){const k=w.k,v=w.v,n=w.id?TRICKS.find(t=>t[0]===w.id)[1]:'';return k==='h'?(n?n+': '+(w.yes?'znasz już liczbę, to '+w.yes:'skreślone złe liczby'):'podpowiedź do triku'):k==='H'?(n?n+': dobra liczba to '+w.yes:'dobra liczba do triku'):kdLotTxt(k,v)}
function ptGive(k,v,sh){
  if(k==='h'||k==='H'){const h=trHint(k==='H',v);if(h)return {k,v,...h};k='en';v=20}
  if(k==='e'){v=Math.max(10,Math.round(v*wage()*sh/10)*10);S.eur+=v}else if(k==='en'){energy();S.en+=v}else if(k==='t')S.pot+=v;else addDraw(v);return {k,v}}
function ptLot(sh){let x=Math.random()*100,q=PT_LOT[0];for(const l of PT_LOT){x-=l[0];if(x<0){q=l;break}}return {...ptGive(q[1],q[2],sh),big:q[0]<=4?1:0}}
// Nagroda maleje za słabszego rywala, a punkty rosną za mocniejszego.
function pvpShare(his,mine){const f=Math.max(1,his)/Math.max(1,mine);return Math.max(.25,Math.min(1,(f-.5)/.5))}
function pvpWin(his,mine){const f=Math.max(1,his)/Math.max(1,mine);return {sh:pvpShare(his,mine),pts:Math.max(1,Math.min(6,Math.round(3*f)))}}
// Wysokie miejsce to za mało: trzeba też uzbierać minimum punktów, żeby przy małej liczbie graczy nagrody nie były za darmo
const PVP_MIN=[30,20,10];
// Nagrody tygodnia: od 26.12 mocne, na życzenie właściciela („żeby było warto grać”).
function pvpRank(rank,pts){return rank===1&&pts>=PVP_MIN[0]?{los:6,pot:40}:rank===2&&pts>=PVP_MIN[1]?{los:4,pot:25}:rank===3&&pts>=PVP_MIN[1]?{los:3,pot:15}:rank<=10&&pts>=PVP_MIN[2]?{los:1,pot:8}:{los:0,pot:3}}
function pvpRankText(r){return (r.los?pl(r.los,LOS)+(r.los===1?' karty':' kart')+' i ':'')+'+'+r.pot+' talentu'}
// Rywala losuje serwer: spośród sześciu graczy o najbliższej sile zestawu, z którymi dziś jeszcze nie było pojedynku
function pvpDraw(list){
  ensureTrain();const T=S.day.pvpT||{},me=setPow(mySet()),L=(Array.isArray(list)?list:[]).filter(p=>p&&(T[String(p.id).slice(0,12)]||0)<PVP_SAME).map(p=>[p.id,Math.abs((+p.pow||0)-me)+Math.random()*.5]).sort((a,b)=>a[1]-b[1]).slice(0,6);
  return L.length?L[Math.floor(Math.random()*L.length)][0]:null}
function pvpFight(opp){
  ensureTrain();const D=S.day,key=String(opp&&opp.id||'').slice(0,15);
  if(S.tf)return 'Najpierw dokończ trwający pojedynek.';
  if((D.pvp||0)>=PVP_DAY)return 'Na dziś koniec pojedynków z graczami. Wróć jutro.';
  if(((D.pvpT||{})[key.slice(0,12)]||0)>=PVP_SAME)return 'Z tym graczem grałeś już dzisiaj.';
  D.pvp=(D.pvp||0)+1;(D.pvpT=D.pvpT||{})[key.slice(0,12)]=1;S.pvpLast=null;
  S.tf={id:key,n:String(opp.name||'').slice(0,24),me:mySet(),op:duelSet(opp.lv,opp.dset),r:[]};tfNext();return {}}
function tfPlay(i){
  ensureTrain();const F=tfRound(i);if(typeof F==='string')return F;
  const w=F.r.filter(x=>x.ok).length,l=F.r.length-w;if(w<2&&l<2){tfNext();return {}}
  const win=w>=2,rounds=F.r.map(x=>({a:x.a,al:x.al,b:x.b,bl:x.bl,adv:x.adv,ok:x.ok,sa:x.sa,sb:x.sb}));S.tf=null;
  if(F.sp!=null){
    const r=RIVALS[F.sp],p=duelPot(r),e=win?duelPrize(r):0;let card=0;
    if(win){S.duelWins=(S.duelWins||0)+1;S.eur+=e;S.pot+=p;if(Math.random()<.05){addDraw(1);card=1}}
    S.duel={n:r.n,lv:r.lv,rounds,win,w,l,e,p:win?p:0,card,t:now()};toast(win?'Wygrany sparing: '+r.n+'. Nagroda '+fmt(e)+' €'+(p?', talent +'+p:'')+(card?' i losowanie karty':'')+'.':'Przegrany sparing: '+r.n+'.');return {}}
  const D=S.day,R=pvpWin(setPow(F.op),setPow(F.me)),P=S.pvp||(S.pvp={w:0,l:0}),pa=win?R.pts:0;let rw=null,bn=null;
  if(win){P.w++;P.s=(P.s||0)+1;P.best=Math.max(P.best||0,P.s);S.duelWins=(S.duelWins||0)+1;rw=ptLot(R.sh);D.pvW=(D.pvW||0)+1;const b=PT_DAY.find(x=>x[0]===D.pvW);if(b)bn={n:b[0],...ptGive(b[1],b[2],1)}}else{P.l++;P.s=0}
  S.pvpLast={n:F.n,win,w,l,rounds,pa,rw,bn,t:now()};
  toast(win?'Wygrana z: '+F.n+'. Nagroda: '+ptTxt(rw)+', punkty +'+pa+'.'+(bn?' Bonus dnia za '+pl(bn.n,['wygraną','wygrane','wygranych'])+': '+ptTxt(bn)+'.':''):'Przegrana z: '+F.n+'. Rywal dostaje punkt za obronę.');
  return {rec:{wk:pvpWeek(0),id:F.id,win,pa,pd:win?0:1,rounds}}}
function pvpClaim(d){
  ensureTrain();if(!d||typeof d.wk!=='string')return 'Brak danych o rankingu.';
  if(S.pvpClaimed===d.wk)return 'Nagroda za zeszły tydzień jest już odebrana.';
  if(!(d.rank>=1)||!(d.pts>=1))return 'W zeszłym tygodniu nie zdobyłeś punktów w pojedynkach.';
  const r=pvpRank(d.rank,d.pts);if(r.los)addDraw(r.los);S.pot+=r.pot;S.pvpClaimed=d.wk;
  toast('Ranking pojedynków, miejsce '+d.rank+': '+pvpRankText(r)+'.');return {};
}
// Pojedynki na karty: talia pięciu kart, pięć rund, w każdej liczy się jedna z czterech statystyk (kolejność znana od początku).
// Gracz wybiera kartę na rundę, rywal (jego zapisana talia) odpowiada sam: zwykle najlepszą kartą na tę rundę, czasem inną. Każda karta gra raz.
// Statystyki wynikają z numeru karty, więc nie zapisujemy ich w bazie. Powtórki ulepszają kartę (S.cl), brakujące miejsca w talii zajmują darmowi juniorzy.
// Suma statystyk zależy tylko od rzadkości i poziomu. Widełki rzadkości się nie stykają: w pełni ulepszona zwykła jest słabsza od świeżej rzadkiej, rzadka od epickiej, epicka od legendarnej (decyzja właściciela).
// Strojone symulacją (build/pk/sym.js). Nagrody za tydzień wypłaca baza (card_duel_week_pay).
const KD_DAY=5,KD_SAME=1,KD_LUCK=30,KD_STEP=[1,1,2,2],KD_LVS=[5,4,3,2],KD_COST=[[1,1,1,2,2],[1,1,2,2],[1,1,1],[1,1]],KD_ST=['a','o','t','s'],KD_SN={a:'Atak',o:'Obrona',t:'Technika',s:'Szybkość'},KD_BASE=[56,62,68,75],
  KD_ROLE={sn:[12,-14,1,3],rz:[-1,-3,9,-3],df:[-11,13,-2,2],br:[-14,18,3,-5]},KD_SK={atak:0,strzaly:0,celnosc:0,skutecznosc:0,obrona:1,bronienie:1,podania:2,dosrodkowania:2,szybkosc:3,kondycja:3},
  KD_JUN=[['j1','Junior, napastnik',[62,44,53,56]],['j2','Junior, obrońca',[44,62,53,56]],['j3','Junior, rozgrywający',[53,49,62,51]],['j4','Junior, skrzydłowy',[53,47,53,62]],['j5','Junior, bramkarz',[45,64,53,53]]];
function kdStats(id,l){
  const j=KD_JUN.find(x=>x[0]===id);if(j)return j[2].slice();const c=CARDS.find(x=>x.id===id);if(!c)return [30,30,30,30];
  return KD_ROLE[c.col].map((v,i)=>Math.min(99,KD_BASE[c.r]+v+(KD_SK[c.sk]===i?5:0)+(i%2?-1:1)*((c.no*(i<2?7:11))%9-4)+Math.min(KD_LVS[c.r],Math.max(0,l||0))*KD_STEP[c.r]))}
function kdMaxLv(id){const c=CARDS.find(x=>x.id===id);return c?KD_LVS[c.r]:0}
function kdSum(k){return kdStats(k[0],k[1]).reduce((a,b)=>a+b,0)}
// Talia: karty wybrane przez gracza (jeśli nadal je ma), potem jego najmocniejsze, na końcu juniorzy
function kdDeck(cards,cl,deck){
  cards=cards&&typeof cards==='object'?cards:{};cl=cl&&typeof cl==='object'?cl:{};const has=id=>typeof id==='string'&&cards[id]>0&&CARDS.some(c=>c.id===id),lv=id=>Math.min(kdMaxLv(id),Math.max(0,Math.floor(+cl[id]||0))),out=[];
  for(const id of Array.isArray(deck)?deck:[])if(has(id)&&!out.includes(id)&&out.length<5)out.push(id);
  if(out.length<5)for(const c of CARDS.filter(c=>has(c.id)&&!out.includes(c.id)).sort((a,b)=>kdSum([b.id,lv(b.id)])-kdSum([a.id,lv(a.id)])||a.no-b.no))if(out.length<5)out.push(c.id);
  const d=out.map(id=>[id,lv(id)]);for(const j of KD_JUN)if(d.length<5)d.push([j[0],0]);return d}
function kdPow(d){return Math.round(d.reduce((a,k)=>a+kdSum(k),0)/20)}
function kdMine(){return kdDeck(S.cards,S.cl,S.deck)}
function kdSet(ids){
  ensureTrain();if(!Array.isArray(ids)||ids.length>5||new Set(ids).size!==ids.length||ids.some(id=>!(S.cards[id]>0)))return toast('W talii mogą być tylko karty, które masz.');
  if(S.kd)return toast('Najpierw dokończ trwający pojedynek.');S.deck=ids.slice();toast('Talia zapisana.')}
function kdUpCost(id){if(!kdMaxLv(id))return 0;const l=Math.floor(+(S.cl||{})[id]||0);return l>=kdMaxLv(id)?0:KD_COST[CARDS.find(x=>x.id===id).r][l]}
function kdUp(id){
  ensureTrain();const c=CARDS.find(x=>x.id===id);if(!c||!(S.cards[id]>0))return toast('Nie masz tej karty.');const n=kdUpCost(id);
  if(!n)return toast('Ta karta ma już najwyższy poziom.');if(S.cards[id]-1<n)return toast('Do ulepszenia potrzebujesz '+pl(n,['powtórki','powtórek','powtórek'])+' tej karty.');
  S.cards[id]-=n;(S.cl=S.cl||{})[id]=(S.cl[id]||0)+1;toast(c.n+': poziom '+S.cl[id]+' z '+kdMaxLv(id)+', wszystkie statystyki +'+KD_STEP[c.r])}
// Karta rywala na rundę k: przy 70% prób ta, która najwięcej daje teraz względem pozostałych rund, w pozostałych losowa
function kdAi(rest,q,k){
  if(Math.random()>.7)return rest[Math.floor(Math.random()*rest.length)];const later=q.slice(k+1);let b=rest[0],bv=-1e9;
  for(const x of rest){const st=kdStats(x[0],x[1]),v=st[q[k]]-(later.length?later.reduce((a,i)=>a+st[i],0)/later.length:0);if(v>bv){bv=v;b=x}}return b}
// Losowa nagroda za wygrany pojedynek: [szansa w %, rodzaj, ile]. e: stawki w euro (mniej za słabszego rywala), en: energia, t: talent, c: losowania kart
const KD_LOT=[[30,'e',8],[20,'e',18],[17,'en',30],[15,'t',4],[12,'c',1],[4,'t',12],[2,'c',3]];
function kdLotTxt(k,v){return k==='e'?fmt(v)+' €':k==='en'?'+'+v+' energii':k==='t'?'talent +'+v:pl(v,LOS)+(v===1?' karty':' kart')}
function kdLot(sh){let x=Math.random()*100,q=KD_LOT[0];for(const l of KD_LOT){x-=l[0];if(x<0){q=l;break}}
  const v=q[1]==='e'?Math.max(10,Math.round(q[2]*wage()*sh/10)*10):q[2];
  if(q[1]==='e')S.eur+=v;else if(q[1]==='en'){energy();S.en+=v}else if(q[1]==='t')S.pot+=v;else addDraw(v);return {k:q[1],v,big:q[0]<=4?1:0}}
// Dywizje: punkty za pojedynki na karty zbierane przez sezon (ten sam, co sezon kart i ligi, 15 dni). Wygrana daje od 6 do 16 punktów
// zależnie od siły rywala, przegrana zabiera 5, ale z dywizji się nie spada. Nowy sezon: nagroda za dywizję i start o jedną niżej.
const KDV=[['Podwórkowa',0],['Okręgowa',60],['Krajowa',150],['Mistrzowska',260],['Legendarna',400]],KDV_LOSS=5,KDV_MIN=5,KDV_RW=[{los:1,pot:5},{los:3,pot:15},{los:5,pot:30,card:1},{los:7,pot:50,card:2},{los:10,pot:80,card:3}];
function kdvIdx(p){let i=0;KDV.forEach((d,k)=>{if(p>=d[1])i=k});return i}
function kdvPts(v){const s=cardSeason();return v&&v.s===s?Math.max(0,+v.p||0):v&&v.s<s?KDV[Math.max(0,kdvIdx(+v.p||0)-1)][1]:0}
function kdvTick(){
  const V=S.kdv,s=cardSeason();if(!V||V.s>=s)return 0;const i=kdvIdx(V.p),w=KDV_RW[i];
  // wynik zakończonego sezonu zostaje w S.kdvL, bo ranking sezonu (dodatek dla najlepszych) baza liczy po jego końcu
  S.kdvL={s:V.s,p:V.p,g:V.g||0,w:V.w||0};
  if((V.g||0)>=KDV_MIN){S.pot+=w.pot;addDraw(w.los);let t='';if(w.card){const L=CARDS.filter(c=>c.r===w.card),k=L[Math.floor(Math.random()*L.length)];S.cards[k.id]=(S.cards[k.id]||0)+1;S.kdvL.c=k.id;t=', karta '+RAR_N[w.card]+': '+k.n}
    S.kdvL.ok=1;toast('Koniec sezonu, dywizja '+KDV[i][0]+': talent +'+w.pot+', '+pl(w.los,LOS)+(w.los===1?' karty':' kart')+t+'.')}
  S.kdv={s,p:KDV[Math.max(0,i-1)][1]};return 1}
function kdvAdd(win,pts){kdvTick();const V=S.kdv||{},p=kdvPts(S.kdv),i=kdvIdx(p),n=win?p+10+(pts-3)*2:Math.max(KDV[i][1],p-KDV_LOSS);S.kdv={s:cardSeason(),p:n,g:(V.g||0)+1,w:(V.w||0)+(win?1:0)};return [n-p,kdvIdx(n)>i?1:0]}
function kdWin(his,mine){const f=Math.max(1,his)/Math.max(1,mine);const pts=Math.max(1,Math.min(6,Math.round(3+(f-1)*10)));return {sh:Math.max(.25,Math.min(1,(f-.7)/.25)),pts,dv:10+(pts-3)*2}}
// Rywala losuje serwer: spośród sześciu graczy najbliższych dywizją i siłą talii, z którymi dziś jeszcze nie było pojedynku
const KD_NEAR=6;
function kdDraw(list){
  ensureTrain();const T=S.day.kdT||{},me=kdPow(kdMine()),dv=kdvIdx(kdvPts(S.kdv)),L=(Array.isArray(list)?list:[]).filter(p=>p&&(T[String(p.id).slice(0,15)]||0)<KD_SAME).map(p=>[p.id,Math.abs((+p.pow||0)-me)+5*Math.abs((+p.dv||0)-dv)]).sort((a,b)=>a[1]-b[1]).slice(0,KD_NEAR);
  return L.length?L[Math.floor(Math.random()*L.length)][0]:null}
function kdStart(opp){
  ensureTrain();const D=S.day,key=String(opp&&opp.id||'').slice(0,15);
  if(S.kd)return 'Najpierw dokończ trwający pojedynek.';
  if((D.kd||0)>=KD_DAY)return 'Na dziś koniec pojedynków na karty. Wróć jutro.';
  if(((D.kdT||{})[key]||0)>=KD_SAME)return 'Z tym graczem grałeś już dzisiaj. Wybierz innego.';
  const q=[0,1,2,3,Math.floor(Math.random()*4)];for(let i=4;i>0;i--){const j=Math.floor(Math.random()*(i+1)),x=q[i];q[i]=q[j];q[j]=x}
  D.kd=(D.kd||0)+1;(D.kdT=D.kdT||{})[key]=(D.kdT[key]||0)+1;
  S.kd={id:key,n:String(opp.name||'').slice(0,24),dv:kdvIdx(kdvPts(opp.kdv)),q,me:kdMine(),op:kdDeck(opp.cards,opp.cl,opp.deck),r:[]};S.kdL=null;return {}}
function kdPlay(i){
  ensureTrain();const K=S.kd;if(!K)return 'Nie masz trwającego pojedynku.';if(!isInt(i,0,4)||K.r.some(x=>x[0]===i))return 'Wybierz kartę, której jeszcze nie grałeś.';
  const k=K.r.length,used=K.r.map(x=>x[1]),op=kdAi(K.op.map((c,z)=>[c[0],c[1],z]).filter(c=>!used.includes(c[2])),K.q,k),st=K.q[k],a=kdStats(K.me[i][0],K.me[i][1])[st],b=kdStats(op[0],op[1])[st],la=Math.floor(Math.random()*(KD_LUCK+1)),lb=Math.floor(Math.random()*(KD_LUCK+1));
  K.r.push([i,op[2],a,b,la,lb,a+la>=b+lb?1:0]);const w=K.r.filter(x=>x[6]).length,l=K.r.length-w;if(w<3&&l<3)return {};
  // wygrywa, kto pierwszy ma trzy rundy
  const win=w>=3,pm=kdPow(K.me),po=kdPow(K.op),R=kdWin(po,pm),V=kdvAdd(win,R.pts),P=S.kds||(S.kds={n:0,w:0,s:0,b:0});let rw=null;P.n++;
  if(win){P.w++;P.s++;P.b=Math.max(P.b,P.s);rw=kdLot(R.sh);S.day.kdw=(S.day.kdw||0)+1}else P.s=0;
  S.kdL={...K,win,w,l,rw,dv:V[0],up:V[1],t:now()};S.kd=null;
  toast(win?'Wygrana z: '+K.n+'. Nagroda: '+kdLotTxt(rw.k,rw.v)+', punkty +'+V[0]+'.'+(V[1]?' Awans do dywizji: '+KDV[kdvIdx(S.kdv.p)][0]+'!':''):'Przegrana z: '+K.n+'.');
  return {rec:{wk:pvpWeek(0),id:K.id,win,pa:win?R.pts:0,pd:0,w,l}}}
// Wejście dla serwera: działania, do których potrzebne są dane innych graczy. Te dane podaje wyłącznie serwer, nigdy przeglądarka.
// Wizytówka gracza do rankingów. Trafia do osobnej kolumny w bazie i tylko ją widzą inni gracze.
function pubCard(){
  const C=S.career||[],sum=k=>C.reduce((a,e)=>a+(+e[k]||0),0),sp=pspOn(),K=S.club&&S.club.budget!=null?S.club:null;
  return {pos:S.pos,nat:S.nat,um:um(),ui:itemSum(),tc:S.tcOn&&tcN(S.tcOn)>0?S.tcOn:null,pot:potential(),tal:Math.round(S.pot),val:value(),dv:S.kdv?kdvIdx(kdvPts(S.kdv)):null,tt:S.tit&&S.tit.length?S.tit.slice(-6):null,sl:S.sr?srInfo().l:null,ts:tsOn()&&tsSum()?S.ts.slice(0,3):null,sb:S.srB&&S.srB.length?S.srB.slice(-6):null,fg:S.fig||0,sn:S.skin||null,ss:S.skn&&S.skn.length?S.skn.map(k=>[k,(S.skA||{})[k]||0]):null,g:sum('g'),m:sum('m'),a:sum('a'),iv:sum('iv'),sv:sum('sv'),hon:S.hon||null,club:S.club?S.club.name:null,cs:S.club&&S.lg?Math.round(strength()*10)/10:null,lg:S.lg?S.lg.level:null,sp:sp?sp.n:null,
    // finanse klubu do profilu, który widzą inni: kibice, dochód z ostatniego meczu i sponsor
    kf:K?Math.round(+K.fans||0):null,ki:K?Math.round(+K.lastInc||0):null,ks:K&&K.sponsor&&K.sponsor.n?String(K.sponsor.n).slice(0,40):null,
    // dane do meczów ligi: ustawienie, taktyka (nastawienie, pressing, tempo, kierunek, ofsajd), zgranie, forma z czasem pomiaru i tempem powrotu, ostatni odebrany wpis
    fm:K?(FORMS.includes(K.fm)?K.fm:'4-4-2'):null,tx:K?(TAC[K.tac]?K.tac:'n')+(['n','s','w'].includes(K.tp)?K.tp:'s')+(['w','n','s'].includes(K.tt)?K.tt:'n')+(['s','m','c'].includes(K.tw)?K.tw:'m')+(K.to?1:0):null,zg:K?Math.round(+K.zg||0):null,
    f:[S.form==null?95:S.form,S.formAt||now(),formMs()],rw:S.rwId||0,
    // umiejętności do pojedynków w meczu (atak, obrona, podania, bronienie, celność, strzały, dośrodkowania, skuteczność, szybkość, kondycja) i ręcznie wybrana jedenastka
    sk:['atak','obrona','podania','bronienie','celnosc','strzaly','dosrodkowania','skutecznosc','szybkosc','kondycja'].map(k=>Math.round(((+S.sk[k]||0)+bonus(k))*(k==='kondycja'?1+TS_K.ko*tsL(1):1))),lx:K&&Array.isArray(K.lx)?K.lx.filter(x=>Number.isInteger(x)&&x>0).slice(0,11):null};
}
function pvpServe(op,state,data,t){
  clockAt=t;OUT.toasts=[];OUT.gave=[];OUT.nav=null;
  if(op==='weeks')return {wk:pvpWeek(0),prev:pvpWeek(-1)};
  if(op==='pub'){const set=duelSet(data&&data.lv,data&&data.dset);return {pow:setPow(set),cnt:set.length}}
  if(op==='kpub'){const d=kdDeck(data&&data.cards,data&&data.cl,data&&data.deck);return {pow:kdPow(d),deck:d,dv:kdvIdx(kdvPts(data&&data.kdv))}}
  if(!state)return {ok:false,err:'Najpierw stwórz piłkarza.'};
  if(op==='kpick'){S=state;return {id:kdDraw(data)}}
  if(op==='ppick'){S=state;return {id:pvpDraw(data)}}
  if(op==='card'){S=state;ensurePot();ensureCareer();ensureTrain();ensureClub();return {ok:true,card:pubCard()}}
  S=state;ensurePot();ensureCareer();ensureTrain();ensureClub();trSeed();trStart();advance();
  const r=op==='fight'?pvpFight(data):op==='claim'?pvpClaim(data):op==='take'?takeClub(data):op==='lost'?clubLost():op==='inbox'?(inboxApply(data)?{}:'Brak nowych nagród.'):op==='asst'?asstAct(data):op==='donOut'?donOut(data):op==='donIn'?donIn(data):op==='pay'?payApply(data):op==='kstart'?kdStart(data):op==='kplay'?kdPlay(data):op==='tplay'?tfPlay(data):'Nieznana akcja.';
  if(typeof r==='string')return {ok:false,err:r};
  advance();if(!sane())return {ok:false,err:'Akcja dała nieprawidłowy stan gry i została cofnięta.'};
  return {ok:true,state:S,view:pub(),card:pubCard(),toasts:outToasts(),nav:null,fx:{},changed:true,rec:r};
}
function camp(){const c=campCost();if(S.eur<c)return toast('Obóz talentów kosztuje '+fmt(c)+' €.');S.eur-=c;S.camps++;S.pot+=25;toast('Talent +25')}
// Praca ma dzienny limit energii, tak jak trening. Bez limitu zarobek z pracy zalewał resztę ekonomii: gracz kupował wszystko i zostawały mu miliony
// Praca trwa: WORK_MS za każdy punkt energii. Energia schodzi od razu, a wypłata i Produkcja przychodzą po zakończeniu zmiany
const WORK_CAP=300,WORK_MS=6000;
function wkDur(ms){const m=Math.max(1,Math.ceil(ms/60000));return m>=60?Math.floor(m/60)+' godz.'+(m%60?' '+m%60+' min':''):m+' min'}
function workLeft(){ensureTrain();return Math.max(0,WORK_CAP-(S.day.wkE||0))}
function work(i,n){const j=JOBS[i];n=Math.floor(n);if(!j)return;if(S.shift)return toast('Jesteś teraz w pracy. Zmiana kończy się za '+wkDur(S.shift.end-now())+'.');{const left=workLeft();if(left<=0)return toast('Dzienny limit pracy ('+WORK_CAP+' energii) jest wykorzystany. Wróć jutro.');if(n>left)n=left}if(um()<j.req)return toast('Ta praca wymaga '+fmt(j.req)+' um łącznie.');if(!(n>=1))return toast('Podaj, ile energii chcesz przeznaczyć na pracę.');if(n>energy())return toast('Masz tylko '+S.en+' energii.');const p=Math.round(jobRate(j)*n*(evToday('pay')?1.25:1)*(1+TS_K.eur*tsL(2)));const pr=Math.floor((n+(S.wkR||0))/2);S.wkR=(n+(S.wkR||0))%2;S.en-=n;S.day.wkE=(S.day.wkE||0)+n;pioAdd(1,n);S.shift={i,n,pay:p,pr,at:now(),end:now()+n*WORK_MS};toast(j.n+': zmiana potrwa '+wkDur(n*WORK_MS)+'. Wypłata '+fmt(p)+' € po jej zakończeniu.')}
function processWork(){const w=S.shift;if(!w||now()<w.end)return 0;ensureTrain();const p=Math.max(0,Math.floor(+w.pay||0)),pr=Math.max(0,Math.floor(+w.pr||0));S.eur+=p;S.sk.produkcja+=pr;S.day.wk=(S.day.wk||0)+p;S.earned=(S.earned||0)+p;S.shift=null;toast((JOBS[w.i]?JOBS[w.i].n:'Praca')+': koniec zmiany, wypłata '+fmt(p)+' €'+(pr?', Produkcja +'+pr:''));return 1}
function collect(){fixJob()}
// Sprzęt kupuje się za karty legend, nie za euro. Im wyższa klasa przedmiotu, tym więcej kart, a kolekcja zależy od rodzaju i klasy,
// więc na komplet stroju jednej klasy potrzeba kart z różnych kolekcji
const COLK=['sn','rz','df','br'],KARTN=['karta','karty','kart'];
// Pierwsza klasa (t 0) jest za darmo dla każdego, więc nic też nie oddaje przy rozbieraniu
function itemCost(it){const si=Math.max(0,SLOTDEF.findIndex(d=>it.id.startsWith(d[0]+'_')));return {n:it.t?1+Math.floor(it.t/2):0,col:COLK[(si+it.t)%4]}}
function colCount(col){let n=0;for(const c of CARDS)if(c.col===col)n+=S.cards[c.id]||0;return n}
// Czym zapłacić: gra proponuje najpierw powtórki zwykłych i rzadkich, potem ostatnie sztuki zwykłych, a najcenniejsze na końcu.
// Karty z talii i ulepszone ruszamy później niż inne tej samej wartości. Gracz może wybrać inne karty z tej samej kolekcji (picks).
function payPlan(col,n){
  const h={...S.cards},out=[],D=Array.isArray(S.deck)?S.deck:[],w=c=>c.r+(h[c.id]>1?0:1.5+(D.includes(c.id)?.2:0)+((S.cl||{})[c.id]>0?.2:0));
  for(let i=0;i<n;i++){const own=CARDS.filter(c=>c.col===col&&h[c.id]>0).sort((a,b)=>w(a)-w(b)||h[b.id]-h[a.id]||a.no-b.no);if(!own.length)break;out.push(own[0].id);h[own[0].id]--}
  return out;
}
function payOk(col,n,P){const h={};return Array.isArray(P)&&P.length===n&&P.every(id=>{const c=typeof id==='string'&&CARDS.find(x=>x.id===id);if(!c||c.col!==col)return false;h[id]=(h[id]||0)+1;return h[id]<=(S.cards[id]||0)})}
function payCards(col,n,P){for(const id of P||payPlan(col,n))useCard(id)}
// Darmowy strój na start: brakujące przedmioty pierwszej klasy, od razu założone tam, gdzie miejsce jest puste.
// Kto wcześniej zapłacił za nie kartami, dostaje raz tyle losowań, ile ich ma (S.k0 pamięta, że rozliczone).
function kit0List(){return SLOTDEF.map(d=>ITEM[d[0]+'_0']).filter(it=>it&&!S.inv.includes(it.id)&&!S.inv.some(id=>ITEM[id]&&ITEM[id].slot===it.slot))}
function kit0(){
  ensureTrain();ensureKit();const L=kit0List();if(!L.length)return toast('Masz już sprzęt w każdym miejscu.');
  for(const it of L){S.inv.push(it.id);if(!S.items[it.slot])S.items[it.slot]=it.id}
  toast('Masz strój na start: '+pl(L.length,['przedmiot','przedmioty','przedmiotów'])+'. Od razu założone.');
}
function kit0Back(){if(S.k0)return 0;S.k0=1;const n=(S.inv||[]).filter(id=>ITEM[id]&&!ITEM[id].x&&ITEM[id].t===0).length;if(!n)return 0;S.draws=(S.draws||0)+n;toast('Pierwsza klasa sprzętu jest teraz za darmo. Oddajemy Ci '+pl(n,LOS)+(n===1?' karty':' kart')+'.');return 1}
function buy(id,sk,P){
  ensureTrain();ensureKit();const it=ITEM[id];if(!it||it.x||S.inv.includes(id))return;if(um()<it.req)return toast('Ten przedmiot wymaga '+fmt(it.req)+' um łącznie.');
  const c=itemCost(it),have=colCount(c.col);if(have<c.n)return toast('Za mało kart. Ten przedmiot kosztuje '+pl(c.n,KARTN)+' z kolekcji '+COLS[c.col].n+', masz '+have+'.');
  if(P&&c.n&&!payOk(c.col,c.n,P))return toast('Te karty już się zmieniły. Wybierz je jeszcze raz.');
  if(c.n)payCards(c.col,c.n,P);S.inv.push(id);if(sk)(S.isk=S.isk||{})[id]=sk;const cu=ITEM[S.items[it.slot]];
  if(!cu||itemRank(cu)<itemRank(it)){S.items[it.slot]=id;toast((c.n?'Kupiono':'Odebrano')+' i założono: '+it.n)}else toast((c.n?'Kupiono: ':'Odebrano: ')+it.n+'. Leży w Szatni jako zapasowy.');
}
// Rozbieranie starego sprzętu: oddaje nici, a za przedmioty kupione za dwie karty i więcej także losowania (połowa ceny w kartach, w dół).
// Bez podanego przedmiotu rozbiera wszystko, co jest słabsze od założonego. Założonych i sprzętu legend nie rusza, łatka wraca do fabryki.
function gearBack(it){return it.t?{los:Math.floor(itemCost(it).n/2),nici:20*(it.t+1)}:{los:0,nici:0}}
function gearOld(){return S.inv.map(id=>ITEM[id]).filter(it=>{const w=it&&ITEM[S.items[it.slot]];return it&&!it.x&&w&&w.id!==it.id&&itemRank(w)>=itemRank(it)})}
function gearOut(id){
  ensureTrain();ensureKit();const it=id==null?null:ITEM[id],L=id==null?gearOld():it&&!it.x&&S.inv.includes(id)?[it]:[];
  if(!L.length)return toast(id==null?'Nie masz słabszego sprzętu do rozebrania.':'Tego przedmiotu nie da się rozebrać.');
  if(it&&S.items[it.slot]===id)return toast('Ten przedmiot masz na sobie. Najpierw go zdejmij.');
  nici();let n=0,l=0;for(const x of L){const g=gearBack(x),p=ptOf(x.id);n+=g.nici;l+=g.los;if(p)p.on=null;S.inv=S.inv.filter(y=>y!==x.id);if(S.isk)delete S.isk[x.id]}
  S.nici+=n;if(l)addDraw(l);toast((L.length===1?'Rozebrano: '+L[0].n:'Rozebrano przedmioty: '+L.length)+'.'+(n?' Masz +'+fmt(n)+' nici'+(l?' i '+pl(l,LOS)+(l===1?' karty':' kart'):'')+'.':''));
}
const CLUB_UM=100;
// Nagrody z bazy (mecze ligi i pucharu, koniec sezonu). Każda ma numer; gracz pamięta ostatni odebrany, więc żadna nie wpadnie dwa razy.
// Kwota to mnożnik stawki z najlepszej dostępnej pracy, więc rośnie razem z graczem. Mecz dopisuje się też do statystyk kariery.
function inboxApply(rows){
  ensureTrain();let n=0,eur=0,pot=0,los=0,last='',mails=0,kbS=0,epS=0;const num=(x,mx)=>Math.max(0,Math.min(mx,Math.floor(+x||0)));
  for(const r of Array.isArray(rows)?rows.slice(0,60):[]){
    let club='';const id=r&&+r.id,d=r&&r.d&&typeof r.d==='object'?r.d:{};if(!Number.isInteger(id)||id<=(S.rwId||0))continue;S.rwId=id;
    const msg=d.k==='msg',e=Math.round(num(d.w,5000)*wage()/100)*100+(msg?0:num(d.eur,1e12)),p=num(d.pot,1000),l=num(d.los,25);S.eur+=e;
    // pensje: stała kwota w euro dla zawodnika (pole eur wyżej) i odpis z budżetu klubu właściciela
    if(d.bud&&S.club&&!msg){ensureClub();S.club.budget=Math.max(0,S.club.budget+Math.max(-1e12,Math.min(1e12,Math.round(+d.bud||0))))}
    // zwrot do budżetu klubu liczony w stawkach (rynek transferowy); gracz bez klubu dostaje go na własne konto
    if(d.bw&&!msg){const be=Math.round(num(d.bw,1e5)*wage()/100)*100;if(S.club){ensureClub();S.club.budget+=be;club+=' Do budżetu klubu wraca '+fmt(be)+' €.'}else{S.eur+=be;eur+=be}}
    // premia klubu za rozgrywki, liczona w stawkach właściciela
    if(d.kb&&S.club&&!msg){ensureClub();const kb=Math.round(num(d.kb,1e4)*wage()/100)*100;S.club.budget+=kb;kbS+=kb;club+=' Premia dla klubu: '+fmt(kb)+' €.'}
    if(msg){mails++;last='Nowa wiadomość od: '+String(d.from||'gracz').slice(0,24)+'.';n++;continue}S.pot+=p;if(l)addDraw(l);
    // zaproszenia: energia dla nowego gracza i pewna karta wybranej rzadkości (najpierw taka, której gracz nie ma)
    if(d.en){const en=num(d.en,200);energy();S.en+=en}if(d.kar){const kr=num(d.kar,2);if(kr)club+=' Karta: '+cardSure(kr).n+'.'}if(d.fat)tire(num(d.fat,30));if(d.zg&&S.club){ensureClub();S.club.zg=Math.min(100,(S.club.zg||0)+num(d.zg,2))}eur+=e;pot+=p;los+=l;
    // przyjęcie do klubu innego gracza albo odejście z niego: zawodnik bez własnego klubu dostaje wpis w karierze
    if('team' in d){
      if(d.team&&typeof d.team==='object'&&!S.club){const nm=cleanName(String(d.team.n||''),3);if(nm){ensureCareer();if(S.team){const O=cur();if(O&&!O.to)O.to=now()}S.team={n:nm,lg:String(d.team.lg||'').slice(0,2)};S.career.push(newEntry(nm))}}
      else if(!d.team&&S.team){const O=cur();if(O&&!O.to)O.to=now();S.team=null}
    }
    // poprzedni właściciel odszedł i klub przechodzi na tego gracza: z zawodnika kadry staje się właścicielem
    if(d.own&&typeof d.own==='object'&&!S.club){const nm=cleanName(String(d.own.n||''),3);if(nm){ensureCareer();const O=cur();if(!(O&&!O.to&&O.club===nm)){if(O&&!O.to&&S.team)O.to=now();S.career.push(newEntry(nm))}
      S.team=null;S.cup=null;S.club={name:nm,q:22*PU};S.lg=newLeague(nm,8);ensureClub();clubLog('info','Nowy właściciel klubu: '+S.name+'.')}}
    // koniec sezonu wspólnej ligi: wpis w karierze (sezon, liga, miejsce), licznik czołowej ósemki i mistrzostw, a statystyki „tego sezonu” liczą się od nowa
    if(d.sez&&typeof d.sez==='object'&&S.career&&S.career.length&&!cur().to){const C=cur(),no=num(d.sez.s,9999),plc=num(d.sez.pl,99);
      if(no&&plc&&!C.seasons.some(x=>x.no===no&&x.lg)){if(plc<=3&&honAdd('l',plc,String(d.sez.lg||'').slice(0,2),(C.sm||0)>=MED_MIN))club+=' Medal jest w Twojej gablocie.'+titCard('l',plc,String(d.sez.lg||'').slice(0,2),no);C.seasons.push({no,level:0,lg:String(d.sez.lg||'').slice(0,2),place:plc,m:C.sm,g:C.sg,a:C.sa});C.sm=C.sg=C.sa=C.sok=C.sconc=C.ssv=C.siv=0;if(plc<=8)C.promo=(C.promo||0)+1;if(plc===1){S.titles=(S.titles||0)+1;C.titles=(C.titles||0)+1}if(S.lg)S.lg.season=no+1}}
    // finał Pucharu kraju wygrany we wspólnych rozgrywkach
    if(d.tro&&S.career&&S.career.length){S.trophies=(S.trophies||0)+1;cur().cups=(cur().cups||0)+1}
    // finał pucharu: trofeum dla zwycięzcy i medal dla obu drużyn, jeśli zawodnik zagrał w tej edycji choć raz
    if(d.fin&&typeof d.fin==='object'&&honAdd(String(d.fin.c||''),+d.fin.pl,String(d.fin.lg||''),d.fin.ok===true))club+=' Medal jest w Twojej gablocie.'+titCard(String(d.fin.c),+d.fin.pl,String(d.fin.lg||'').slice(0,2),num(d.fin.s,9999)||Math.max(1,cardSeason()));
    // nagroda indywidualna na koniec sezonu ligi
    if(d.ind&&typeof d.ind==='object'&&HONI.includes(String(d.ind.c||'-'))&&honAdd(String(d.ind.c),+d.ind.pl,String(d.ind.lg||''),true))club+=' Medal jest w Twojej gablocie.';
    if(d.st&&d.st.r==='w'&&d.wd)epS+=epGive(d.wd);
    if(d.st&&typeof d.st==='object'&&(S.club||S.team)&&S.career&&S.career.length){const C=cur(),gf=num(d.st.gf,20),ga=num(d.st.ga,20),sc=SCORE[S.pos]||[0,0];let g=0,a=0;
      if(d.st.g!=null){g=Math.min(gf,num(d.st.g,20));a=Math.min(gf-g,num(d.st.a,20))}else for(let i=0;i<gf;i++){const x=Math.random();if(x<sc[0])g++;else if(x<sc[0]+sc[1])a++}
      C.m++;C.sm++;C[d.st.r==='w'?'w':d.st.r==='d'?'d':'l']++;C.gf+=gf;C.ga+=ga;if(!ga)C.cs++;C.g+=g;C.sg+=g;C.a+=a;C.sa+=a;C.iv=(C.iv||0)+num(d.st.iv,60);C.sv=(C.sv||0)+num(d.st.sv,60);C.siv=(C.siv||0)+num(d.st.iv,60);C.ssv=(C.ssv||0)+num(d.st.sv,60);C.sconc=(C.sconc||0)+ga;
      // dzień meczowy klubu właściciela: bilety (tylko u siebie), sklep kibica, sponsor i kibice
      if(!S.club){S.day.lm=(S.day.lm||0)+1;if(d.st.r==='w')S.day.lw=(S.day.lw||0)+1}
      if(S.club){ensureClub();const K=S.club,win=d.st.r==='w',draw=d.st.r==='d',home=typeof d.t==='string'&&d.t.indexOf(': '+K.name+' '+gf+':'+ga+' ')>=0;let sp=0;
        const att=home?Math.round(Math.min(stCap(),K.fans)):0,tick=home?homeInc():0,shop=shopInc();let mat=win?12:draw?5:2;
        if(K.sponsor){{const q=spNow(K.sponsor);sp=q.pay+(win?q.win:0)}mat+=Math.max(0,Math.min(500,Math.round(+K.sponsor.mat||0)));if(--K.sponsor.left<=0){clubLog('info','Umowa ze sponsorem '+K.sponsor.n+' dobiegła końca.');K.sponsor=null}}
        const up=1+.1*bld('b'),fd=win?Math.round((.03*K.fans+40)*up):draw?Math.round((.01*K.fans+10)*up):-Math.round(.01*K.fans);matAdd(matMix(mat));K.fans=Math.max(200,Math.min(Math.round(stCap()*1.3),K.fans+fd));
        const xg=win?SQX_WIN:draw?SQX_DRAW:0;K.xp=Math.min(SQX_MAX,sqx()+xg);K.budget+=tick+shop+sp;K.lastInc=tick+shop+sp;K.zg=Math.min(100,K.zg+1);S.day.lm=(S.day.lm||0)+1;if(win){S.day.lw=(S.day.lw||0)+1;kcAdd(2)}else if(draw)kcAdd(1);club=' Budżet klubu +'+fmt(tick+shop+sp)+' €'+(att?' ('+fmt(att)+' widzów)':'')+', materiały +'+mat+', kibice '+(fd>=0?'+':'')+fmt(fd)+(xg?', ogranie kadry +'+xg:'')+'.'}}
    // sparing: bilety są tańsze niż na meczu o stawkę. Gospodarz dostaje ćwierć zwykłych wpływów z biletów, gość dziesiątą część swoich
    if(d.sp&&S.club&&!d.st){ensureClub();if(+d.sp===1&&d.k==='win')S.spW=(S.spW||0)+1;const tk=Math.round(homeInc()*(+d.sp===1?.25:.1)/10)*10;if(tk>0){S.club.budget+=tk;club+=' Bilety ze sparingu: budżet klubu +'+fmt(tk)+' €.'}}
    if(typeof d.tc==='string'){const c=TCARDS.find(x=>x.id===d.tc);if(c){if(tcN(c.id)>0)S.tc[c.id]--;if(S.tcOn===c.id)S.tcOn=null;club+=' Zagrana karta taktyczna: '+c.n+'.'}}
    if(typeof d.t==='string'){last=d.t.slice(0,140);if(S.club){ensureClub();clubLog(['win','loss','draw','info'].includes(d.k)?d.k:'info',last+(e?' Premia '+fmt(e)+' €.':'')+club)}}
    n++;
  }
  if(n){const ex=(pot?', talent +'+pot:'')+(los?', losowania kart +'+los:'')+(kbS?', budżet klubu +'+fmt(kbS)+' €':'')+(epS?', '+pl(epS,['paczka','paczki','paczek'])+' z energią':'');toast(n===1?last+(eur||ex?' Na konto '+fmt(eur)+' €'+ex+'.':''):'Nowe w poczcie: '+n+(mails?' (wiadomości od graczy: '+mails+')':'')+'.'+(eur||ex?' Na konto razem '+fmt(eur)+' €'+ex+'.':''))}
  return n;
}
// Opłata naliczona przez bazę (na przykład powiększenie kadry klubu): w stawkach z najlepszej pracy albo w euro.
// Pole bw to stawki płacone z budżetu klubu (transfery): bez klubu albo bez pieniędzy w budżecie opłata nie przechodzi.
// Asystent: drugi gracz w klubie, któremu właściciel dał tę rolę. Ustawia skład i taktykę oraz rozbudowuje klub w stanie właściciela, niczego więcej.
// Rozbudowa i trening kadry (ASST_PAY) idą wyłącznie z budżetu i materiałów klubu, prywatnych pieniędzy właściciela asystent nie rusza.
// Kto jest asystentem, sprawdza serwer w bazie. Zmianę widać w wydarzeniach klubu, najwyżej jeden wpis na pół godziny.
const ASST_PAY=['stUp','bld','sqtUp','ccamp','matBuy'],ASST_K=['st','budget','fans','mats','build','bld','sqt','sqtAt','xp','q','zg','campS','mb','stage'];
function asstView(){const K=S.club,o={fm:K.fm||'4-4-2',tac:K.tac||'n',tp:K.tp||'s',tt:K.tt||'n',tw:K.tw||'m',to:K.to?1:0,man:K.lx?1:0,w:wage(),p:potential(),se:S.lg?S.lg.season:null,k:{}};for(const x of ASST_K)if(K[x]!==undefined)o.k[x]=K[x];if(K.sponsor)o.k.sponsor={mat:+K.sponsor.mat||0};return o}
function asstAct(d){
  if(!S.club)return 'Ten klub nie ma już właściciela.';ensureClub();const a=d&&d.a,g=d&&d.p;
  if(a==='get')return {as:asstView()};
  if(ASST_PAY.includes(a)){
    if(!Array.isArray(g)||g.length>2||!(ACT[a].v?ACT[a].v(g):!g.length))return 'Nieprawidłowe żądanie.';
    const K=S.club,b=K.budget,i=OUT.toasts.length;ACT[a].f(g);if(!(K.budget<b))return OUT.toasts[i]||'Tego nie da się teraz zrobić.';
    if(K.log[0])K.log[0].m+=' Asystent: '+(cleanName(d.n,2)||'gracz')+'.';
    return {as:asstView(),msg:OUT.toasts[i]};
  }
  if((a!=='tx'&&a!=='lineup')||!Array.isArray(g)||g.length>1||!ACT[a].v(g))return 'Tego asystent nie może zrobić.';
  ACT[a].f(g);const n=cleanName(d.n,2)||'Asystent',t=(a==='tx'?'Asystent '+n+' zmienił taktykę':'Asystent '+n+' zmienił skład'),L=S.club.log[0];
  if(L&&L.m===t&&now()-L.t<18e5)L.t=now();else clubLog('info',t);
  return {as:asstView()};
}
// Suma wszystkich wpłat gracza do klubów (zadanie „Mecenas klubu”). Zanim powstał licznik, właścicielowi zaliczamy wpłaty, które widać jeszcze w wydarzeniach klubu.
function donSum(){
  if(S.donT!=null)return S.donT;let s=0;const L=S.club&&S.club.log||[],p=S.name+' wpłacił do budżetu ';
  for(const e of L)if(e&&!e.dn&&typeof e.m==='string'&&e.m.startsWith(p))s+=+e.m.slice(p.length).replace(/[^0-9]/g,'')||0;
  return s;
}
// Wpłata gracza do klubu, w którym gra, ale którego nie prowadzi. Dwa kroki: donOut pobiera euro graczowi, donIn dodaje je do budżetu w stanie właściciela.
// Serwer zapisuje oba stany naraz (club_give w bazie). Limit dzienny i kilka dni w klubie są po to, żeby drugie konto nie karmiło klubu.
const DON_DAYS=2,DON_MIN=500;
// Limit to tyle, ile daje pełny dzień pracy (WORK_CAP energii). Słabe konta i tak nie zarobią więcej, więc limit niczego im nie ułatwia, a silny gracz może realnie pomóc klubowi.
function donCap(){return Math.max(20000,Math.round(WORK_CAP*wage()/1000)*1000)}
function donLeft(){ensureTrain();return Math.max(0,donCap()-(S.day.don||0))}
function donOut(d){
  const x=d&&d.x;if(S.club)return 'Masz własny klub. Wpłacasz do niego w zakładce Finanse i sponsor.';
  if(!Number.isSafeInteger(x)||x<DON_MIN)return 'Najmniejsza wpłata to '+fmt(DON_MIN)+' €.';
  if(!(d.at>0)||now()-d.at<DON_DAYS*864e5)return 'Do budżetu wpłacisz, gdy będziesz w klubie co najmniej '+DON_DAYS+' dni.';
  const left=donLeft();if(x>left)return left<DON_MIN?'Dzisiejszy limit wpłat jest wykorzystany. Wróć jutro.':'Dziś możesz wpłacić jeszcze '+fmt(left)+' €.';
  if(x>S.eur)return 'Nie masz tyle euro.';
  S.eur-=x;S.day.don=(S.day.don||0)+x;S.donT=donSum()+x;toast('Wpłacono do budżetu klubu '+fmt(x)+' €');return {};
}
function donIn(d){
  const x=d&&d.x;if(!S.club||!Number.isSafeInteger(x)||x<DON_MIN)return 'Nie udało się wpłacić. Spróbuj ponownie.';
  const n=cleanName(d.n,2)||'gracz',L=S.club.log[0];S.club.budget+=x;
  // kolejne wpłaty tego samego gracza sumują się w jednym wpisie, żeby nie zapychały wydarzeń
  if(L&&L.dn===n&&now()-L.t<432e5){L.ds+=x;L.t=now();L.m=n+' wpłacił do budżetu '+fmt(L.ds)+' €.'}
  else{clubLog('info',n+' wpłacił do budżetu '+fmt(x)+' €.');S.club.log[0].dn=n;S.club.log[0].ds=x}
  return {};
}
function payApply(d){
  const num=(x,mx)=>Math.max(0,Math.min(mx,+x||0)),c=Math.round(num(d&&d.w,1e5)*wage()/100)*100+Math.round(num(d&&d.eur,1e12)),en=Math.round(num(d&&d.en,200)),cb=Math.round(num(d&&d.bw,1e5)*wage()/100)*100;
  if(cb>0){if(!S.club)return 'Tę opłatę pokrywa budżet klubu, a Ty nie masz klubu.';ensureClub();if(S.club.budget<cb)return 'Za mało w budżecie klubu. Potrzeba '+fmt(cb)+' €, w budżecie jest '+fmt(S.club.budget)+' €. Budżet zasilisz w zakładce Finanse i sponsor.'}
  if(en>0&&energy()<en)return 'Za mało energii. Potrzebujesz '+en+', masz '+energy()+'.';
  if(c>0&&S.eur<c)return 'Za mało euro. Potrzebujesz '+fmt(c)+' €, masz '+fmt(S.eur)+' €.';
  if(en>0)S.en-=en;
  if(c>0){S.eur-=c;toast('Zapłacono '+fmt(c)+' €.')}
  if(cb>0){S.club.budget-=cb;toast('Z budżetu klubu: '+fmt(cb)+' €.')}
  if(d&&typeof d.log==='string'&&d.log&&S.club){ensureClub();clubLog('info',d.log.slice(0,160))}
  return {};
}
// Przejęcie klubu bez właściciela we wspólnej lidze. Wywołuje je tylko serwer, po sprawdzeniu, że klub jest wolny.
// d.st i d.fans: stadion i kibice klubu czołówki, podaje je baza (club_gift). Inne kluby zaczynają od pierwszego poziomu.
function takeClub(d){
  const name=cleanName(d&&d.name,3);if(name===null)return 'Nie ma takiego klubu.';
  if(S.club||(S.team&&!d.mem))return 'Masz już klub. Żeby przejąć inny, najpierw z niego odejdź.';
  if(um()<CLUB_UM)return 'Żeby przejąć klub, potrzebujesz co najmniej '+CLUB_UM+' um łącznie. Masz '+fmt(um())+'.';
  // zawodnik tego klubu przejmuje go po nieobecnym właścicielu
  if(S.team){ensureCareer();const O=cur();if(O&&!O.to)O.to=now();S.team=null}
  S.cup=null;S.club={name,q:22*PU};S.lg=newLeague(name,8);S.career.push(newEntry(name));ensureClub();
  // d.club: dorobek klubu po nieobecnym właścicielu (podaje go serwer)
  const old=d.club&&typeof d.club==='object'?d.club:null;if(old){for(const k of CL_KEEP)if(old[k]!==undefined)S.club[k]=old[k];ensureClub()}
  clubLog('info','Klub przejęty przez: '+S.name+'.');if(old)clubLog('info','Z klubem przeszły: stadion '+S.club.st+'. poziomu, budynki, kadra i budżet '+fmt(S.club.budget)+' €.');
  const g=isInt(d.st,2,5)&&d.st>(S.club.st||1)?d.st:0;if(g){S.club.st=S.club.stF=g;S.club.fans=Math.max(+S.club.fans||0,400,Math.min(4000,Math.round(+d.fans||0)));clubLog('info','Z klubem przechodzi stadion '+g+'. poziomu ('+fmt(stCap())+' miejsc) i '+fmt(S.club.fans)+' kibiców.')}
  toast('Jesteś właścicielem klubu '+name+'.'+(old?' Przejmujesz go ze stadionem, budynkami, kadrą i budżetem.':g?' Przejmujesz też stadion '+g+'. poziomu i '+fmt(S.club.fans)+' kibiców.':''));return {};
}
function found(name){
  if(S.team)return toast('Grasz w klubie '+S.team.n+'. Żeby założyć własny, najpierw z niego odejdź.');
  if(um()<CLUB_UM)return toast('Żeby założyć klub, potrzebujesz co najmniej '+CLUB_UM+' um łącznie. Masz '+fmt(um())+'.');
  if(S.eur<5000)return toast('Założenie klubu kosztuje 5.000 €.');
  S.eur-=5000;S.cup=null;S.club={name,q:22*PU};S.lg=newLeague(name,8);S.career.push(newEntry(name));ensureClub();clubLog('info','Klub założony przez: '+S.name+'.');toast('Klub założony. Wejdzie do ligi na miejsce klubu bez właściciela.');
}
function upSquad(){ensureClub();const K=S.club,c=squadCost();if(K.budget<c)return toast('Wzmocnienie kadry kosztuje '+fmt(c)+' € z budżetu klubu.');K.budget-=c;K.q=Math.round(K.q*11)/10;clubLog('info','Kadra wzmocniona. Poziom kadry: '+f1(K.q)+'.');toast('Kadra wzmocniona o 10%')}
// Każdy mecz, także sparing, trwa 15 minut: minuta meczu to 10 sekund
const MIN_MS=10000;
const STOP=[(p,s,d)=>d.n+' czyta zamiar rywala i przecina podanie.',(p,s,d)=>s.n+' próbuje się przedrzeć, ale '+d.n+' jest szybszy.',(p,s,d)=>'Świetny odbiór! '+d.n+' zabiera piłkę, '+s.n+' tylko rozkłada ręce.',(p,s,d)=>p.n+' szuka podaniem partnera, '+d.n+' wybija na aut.',(p,s,d)=>'Akcja rozbita przed polem karnym. '+d.n+' był na miejscu.'];
const MISS=[(p,s)=>s.n+' uderza z dystansu. Piłka mija słupek.',(p,s)=>p.n+' dogrywa idealnie, '+s.n+' główkuje nad poprzeczką.',(p,s)=>'Znów pudło. '+s.n+' łapie się za głowę.',(p,s)=>s.n+' strzela, piłka po rykoszecie wychodzi na rzut rożny.',(p,s)=>'Dobra akcja, fatalne wykończenie. '+s.n+' posyła piłkę w trybuny.',(p,s)=>'Słupek! '+s.n+' był o centymetry od gola.',(p,s)=>'Poprzeczka! Piłka po strzale, który oddał '+s.n+', wraca w pole.'];
const SAVE=[(s,g)=>s.n+' strzela, '+g.n+' na posterunku!',(s,g)=>'Kapitalna parada! '+g.n+' wyciąga piłkę spod poprzeczki.',(s,g)=>s.n+' uderza mocno, ale prosto w bramkarza. '+g.n+' łapie pewnie.',(s,g)=>g.n+' odbija strzał na rzut rożny. '+s.n+' był o krok od gola.'];
const GOAL=[(p,s)=>'GOOOL! '+s.n+' wykańcza akcję, podawał '+p.n+'.',(p,s)=>'GOOOL! '+p.n+' dogrywa, '+s.n+' trafia do siatki!',(p,s)=>'GOOOL! '+s.n+' nie daje szans bramkarzowi.',(p,s)=>'GOOOL! Piękne uderzenie, '+s.n+' wpisuje się na listę strzelców.'];
const FILL=['Gra toczy się w środku pola.','Kibice dopingują coraz głośniej.','Chwila spokoju, obie drużyny ustawiają się od nowa.','Trener gospodarzy pokrzykuje przy linii.','Piłka krąży od nogi do nogi.','Zaczyna kropić, murawa robi się śliska.','Sędzia uspokaja zawodników po ostrym starciu.','Rzut z autu, nic groźnego.','Goście długo utrzymują się przy piłce.','Wymiana podań na własnej połowie, nikt nie chce ryzykować.'];
function share(a,b){const x=Math.pow(Math.max(a,.01),.6),y=Math.pow(Math.max(b,.01),.6);return x/(x+y)}
function fatigue(min){if(min<=45)return 1;const k=Math.min(1,eff('kondycja')/Math.max(1,.6*rating()));return 1-.5*(1-k)*((min-45)/45)}
function myTeam(){const z=1+(S.club.zg||0)/400;return teammates().map(t=>({n:t.n,pos:t.pos,r:t.r*z,me:t.me||0}))}
function botTeam(name,s){
  let x=9;for(const ch of name)x=(x*31+ch.charCodeAt(0))>>>0;
  const r=()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296},used=new Set();
  return ['BR','OBR','OBR','OBR','OBR','POM','POM','POM','NAP','NAP','NAP'].map(pos=>({n:genName(r,used),pos,r:s*(.92+r()*.16),me:0}));
}
function pickP(team,pos){const c=team.filter(p=>p.pos===pos);let x=Math.random()*c.reduce((s,p)=>s+(p.me?4:1),0);for(const p of c){x-=p.me?4:1;if(x<=0)return p}return c[0]}
const CUT=[(p,d)=>d.n+' przecina podanie w środku pola. '+p.n+' zagrał za lekko.',(p,d)=>p.n+' szuka wolnego partnera, ale '+d.n+' był ustawiony idealnie.',(p,d)=>'Strata w rozegraniu. '+d.n+' przejmuje piłkę i uspokaja grę.',(p,d)=>d.n+' wygrywa walkę o piłkę i akcja kończy się, zanim się zaczęła.',(p,d)=>'Niedokładne podanie, które posłał '+p.n+'. '+d.n+' zbiera piłkę.'];
const LORD={BR:0,OBR:1,POM:2,NAP:3},KA=1.6,KB=1.375;
function lineIdx(T,c){
  const me=i=>T[i].me?1:0,o=T.map((p,i)=>i).sort((a,b)=>LORD[T[a].pos]-LORD[T[b].pos]||(T[a].pos==='OBR'?me(b)-me(a):me(a)-me(b))||a-b);
  return [o[0],o.slice(1,1+c[0]),o.slice(1+c[0],1+c[0]+c[1]),o.slice(1+c[0]+c[1])];
}
function pskl(p,role,min,Z){
  if(!p.me){const t=min-(p.in||0);return p.r*(t>60?1-(t-60)*.005:1)}
  const f=Z.b*fatigue(min),g=k=>f*(Z.rel[k]||1),pp=p.pos;
  if(role==='pass')return g('podania');
  if(role==='cross')return g('dosrodkowania');
  if(role==='create')return pp==='NAP'||pp==='POM'?Math.sqrt(g('atak')*g('szybkosc')):f;
  if(role==='acc')return pp==='NAP'||pp==='POM'?g('celnosc'):f;
  if(role==='fin')return pp==='NAP'?Math.sqrt(g('strzaly')*g('skutecznosc')):pp==='POM'?g('atak'):f;
  if(role==='def')return pp==='OBR'?Math.sqrt(g('obrona')*g('szybkosc')):pp==='POM'?g('obrona'):f;
  if(role==='gk')return g('bronienie');
  if(role==='gkspd')return g('szybkosc');
  if(role==='gkdef')return g('obrona');
  return f;
}
function lineStr(T,c,min,z){
  const L=lineIdx(T,c),W=p=>p.me?4:1,cf=[Math.sqrt(c[0]/4),Math.sqrt(c[1]/4),Math.sqrt(c[2]/2)];
  const av=(ix,role)=>{let s=0,w=0;for(const i of ix){s+=W(T[i])*pskl(T[i],role,min,z);w+=W(T[i])}return w?s/w:0};
  let cs=0,cw=0;for(const [ix,k] of [[L[2],1],[L[1],.15],[[L[0]],.1]])for(const i of ix){cs+=k*W(T[i])*pskl(T[i],'pass',min,z);cw+=k*W(T[i])}
  return {L,cf,def:av(L[1],'def')*cf[0],ctl:cs/cw*cf[1],scr:av(L[2],'def')*cf[1],pas:av(L[2],'pass'),crs:.7*av(L[2],'cross')+.3*av(L[1],'cross'),att:av(L[3],'create')*cf[2]};
}
function myZ(tc){
  const w=POS[S.pos].w,rel={};let s=0;for(const k in w)s+=Math.max(1,eff(k));
  for(const k in w)rel[k]=Math.max(.6,Math.min(1.4,Math.sqrt(Math.max(1,eff(k))/(w[k]*s))));
  return {b:Math.max(1,potential())*(1+((S.club&&S.club.zg)||0)/400)*(tc==='stalowe'?1:formK()),rel};
}
function simMatch(H,A,T){
  const teams=[H,A],ev=[],zn=[],pp=[],late=[0,0],score=[0,0],sh=[0,0],on=[0,0],my={g:0,a:0,ok:0,bad:0},R=Math.random,one=a=>a[Math.floor(R()*a.length)],cp=(x,hi)=>Math.max(.03,Math.min(hi,x));
  const tc=simTc,TX=simTx||{pm:1,od:1,af:0,wing:.5,off:0},FM=simFm||[[4,4,2],[4,4,2]],cd=[0,0],GB=tc==='snajper'?1.1:tc==='strzelec'?1.05:1,z=myZ(tc),m0=simFrom?simFrom.m+1:1;
  if(simFrom){score[0]=simFrom.s[0];score[1]=simFrom.s[1];if(simFrom.cd){cd[0]=simFrom.cd[0];cd[1]=simFrom.cd[1]}}
  if(tc&&!simFrom)ev.push({m:1,k:'info',t:'Karta taktyczna w grze: '+TCARDS.find(c=>c.id===tc).n+'.'});
  const sk=(p,role,m)=>pskl(p,role,m,z),pick=(t,ix)=>{let x=R()*ix.reduce((s,i)=>s+(t[i].me?4:1),0);for(const i of ix){x-=t[i].me?4:1;if(x<=0)return i}return ix[0]};
  const goal=(m,x,ps,st,gk,df,t)=>{score[x]++;if(st.me)my.g++;if(ps&&ps.me&&ps!==st)my.a++;if(gk.me||(df&&df.me))my.bad++;ev.push({m,k:'goal',s:x,n:st.n,t})};
  for(let m=m0;m<=90;m++){
    if(m===46&&m0<46)ev.push({m:45,k:'info',t:'Przerwa. Do szatni przy wyniku '+score[0]+':'+score[1]+'.'});
    if(m===75){const me=H.find(p=>p.me);if(me&&fatigue(75)<.95)ev.push({m,k:'info',t:me.n+' wyraźnie opada z sił. Przydałoby się więcej Kondycji.'})}
    const LS=[lineStr(H,FM[0],m,z),lineStr(A,FM[1],m,z)];
    // Pojedynek 1: pomoc z pomocą o posiadanie piłki
    const x=R()<share(LS[0].ctl*TX.pm,LS[1].ctl)?0:1,y=1-x;pp[m-1]=x;{const q=R();zn[m-1]=q<.5?2:q<.8?(x?3:1):(x?1:3)}
    const push=m>75&&score[x]<score[y];if(push&&!late[x]){late[x]=1;ev.push({m,k:'info',t:(x?'Goście rzucają':'Gospodarze rzucają')+' wszystko do ataku, zostało niewiele czasu.'})}
    if(R()>=(push?.38:.28)+TX.af){if(R()<.22)ev.push({m,k:'txt',t:one(FILL)});continue}
    zn[m-1]=x?1:3;const X=teams[x],Y=teams[y],LX=LS[x],LY=LS[y],wing=R()<(x===0?TX.wing:.5),pi=wing&&R()<.3?pick(X,LX.L[1]):pick(X,LX.L[2]),rr=R();
    let si=pick(X,rr<.65?LX.L[3]:rr<.95?LX.L[2]:LX.L[1]);if(si===pi)si=pick(X,LX.L[3]);
    const di=R()<.75?pick(Y,LY.L[1]):pick(Y,LY.L[2]),ps=X[pi],st=X[si],df=Y[di],gk=Y[LY.L[0]],act=(r,d)=>[x,r,pi,si,d==null?di:d,wing?1:0];
    if(x===1&&TX.off&&R()<.14){ev.push({m,k:'txt',t:'Spalony! Pułapka ofsajdowa zadziałała i akcja rywala jest przerwana.',a:act(9)});continue}
    // Pojedynek 2: rozegranie. Środkiem trzeba minąć pomoc rywala, skrzydłem jego obronę
    const od=x===1?TX.od:1,dmod=od*(1-.05*Math.min(3,cd[y]))*(x===0?(tc==='taran'?.85:1)*(tc==='rakieta'&&m>60?.8:1):1);
    if(R()>=cp(KA*share(Math.sqrt(Math.sqrt((wing?LX.crs:LX.pas)*sk(ps,wing?'cross':'pass',m))),Math.sqrt(wing?LY.def/LY.cf[0]*dmod:LY.scr/LY.cf[1]*od))/LY.cf[wing?0:1],.95)){
      const ii=pick(Y,wing?LY.L[1]:LY.L[2]);if(Y[ii].me)my.ok++;if(ps.me)my.bad++;
      ev.push({m,k:'txt',t:one(CUT)(ps,Y[ii]),a:act(1,ii)});continue;
    }
    // Pojedynek 3: przebicie. Linia ataku i zawodnik z piłką przeciw linii obrony i obrońcy
    const dB=LY.cf[0]*Math.sqrt(LY.def/LY.cf[0]*sk(df,'def',m))*dmod;
    if(R()>=cp(KB*share(LX.cf[2]*Math.sqrt(LX.att/LX.cf[2]*sk(st,'create',m)),dB)*(x===0?T.f:T.a),.9)){
      if(df.me)my.ok++;if(st.me)my.bad++;
      if(R()<.14){
        const pen=R()<.12,card=R()<(y===0?(tc==='sedzia'?0:.4):(tc==='prowokator'?.65:.4)),pg=pen&&R()<cp(1.56*share(sk(st,'fin',m),sk(gk,'gk',m)),.92);
        ev.push({m,k:'txt',t:pen?'Faul w polu karnym! '+df.n+' spóźnia się z interwencją i sędzia wskazuje na jedenasty metr.':df.n+' fauluje. '+st.n+' podnosi się z murawy.',a:act(pen?(pg?4:5):3)});
        if(card){cd[y]++;ev.push({m,k:'card',s:y,n:df.n,t:'Żółta kartka: '+df.n+'. Do końca meczu będzie bronił ostrożniej.'})}
        if(pen){zn[m-1]=x?0:4;sh[x]++;on[x]++;
          if(pg)goal(m,x,null,st,gk,null,'GOOOL! '+st.n+' pewnie wykorzystuje rzut karny.');
          else{if(gk.me)my.ok+=2;ev.push({m,k:'txt',t:gk.n+' broni rzut karny! Co za interwencja!'})}}
      }else ev.push({m,k:'txt',t:one(STOP)(ps,st,df),a:act(2)});
      continue;
    }
    // Pojedynek 4: strzał. Celność pod presją obrony, potem strzelec przeciw bramkarzowi
    if(ps.me)my.ok++;sh[x]++;zn[m-1]=x?0:4;
    if(R()>=cp(share(sk(st,'acc',m)*Math.sqrt(LX.cf[2]),dB),.85)){if(st.me)my.bad++;ev.push({m,k:'txt',t:one(MISS)(ps,st),a:act(6)});continue}
    on[x]++;const gm=R(),gs=sk(gk,gm<.7?'gk':gm<.85?'gkspd':'gkdef',m);
    if(R()<cp(.8*share(sk(st,'fin',m),gs)*(x===0?GB:TX.off?1.12:1),x===0&&GB>1?.82:.75)){goal(m,x,ps,st,gk,df,one(GOAL)(ps,st));ev[ev.length-1].a=act(8)}
    else{if(gk.me)my.ok++;ev.push({m,k:'txt',t:gm<.7?one(SAVE)(st,gk):gm<.85?'Sam na sam! '+gk.n+' wychodzi z bramki i wygrywa pojedynek.':gk.n+' wyłapuje piłkę, zanim dopadł do niej '+st.n+'.',a:act(7)})}
  }
  ev.push({m:90,k:'info',t:'Koniec meczu. Wynik '+score[0]+':'+score[1]+'.'});
  my.note=Math.round(Math.max(3,Math.min(10,6+my.g+.6*my.a+.1*(my.ok-my.bad)))*10)/10;
  const pps=pp.join('');
  return {ev,ga:score[0],gb:score[1],st:{pos:posPct(pps),sh,on,zn:zn.join(''),pp:pps},my};
}
function posPct(pp){let h=0;for(const ch of pp)if(ch==='0')h++;return pp.length?Math.round(h/pp.length*100):50}
function squad(ci){const c=S.lg.t[ci];return ci?botTeam(c.n,c.s):teammates()}
function profData(ci,i){
  const c=S.lg.t[ci],p=squad(ci)[i];let x=17+i;for(const ch of c.n)x=(x*31+ch.charCodeAt(0))>>>0;
  const r=()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296},w=POS[p.pos].w,sk={},keys=Object.keys(NAT);
  // Potencjał zawodnika komputerowego to jego siła w meczu (p.r). Um są do niego dobrane: kluczowe wysokie, reszta niska
  let tot=0;for(const k in SK){if(k!=='produkcja'){sk[k]=w[k]?.8+r()*.4:k==='kondycja'?.5+r()*.4:.05+r()*.2;tot+=sk[k]}}
  const pot=Math.max(1,Math.round(p.r)),u0=pot/(2*(.72+r()*.26));for(const k in sk)sk[k]=Math.max(1,Math.round(sk[k]/tot*u0));
  const um=Object.values(sk).reduce((a,b)=>a+b,0);
  return {p,club:c.n,ci,sk,um,pot,age:18+Math.floor(r()*16),nat:r()<.7?'PL':keys[Math.floor(r()*keys.length)],val:Math.round((um*150+pot*400)/100)*100,goals:(S.lg.sc||{})[ci+':'+p.n]||0,sp:(o=>o&&r()<.75?o.i:-1)(PSP.filter(o=>um>=o.req).sort((a,b)=>a.req-b.req).pop())};
}
const CUP=[{n:'1/8 finału',club:'Wicher Zarzecze',f:.7},{n:'Ćwierćfinał',club:'Metalik Brzeźno',f:1},{n:'Półfinał',club:'Korona Dąbrówka',f:1.5},{n:'Finał',club:'Olimp Stołeczny',f:2.2}],SPAR_MAX=1;
function lgAvg(){const t=S.lg.t;let s=0;for(let i=1;i<t.length;i++)s+=t[i].s;return s/(t.length-1)}
function ensureCup(){if(!S.cup)S.cup={r:0,out:false,won:false};return S.cup}
function sparList(){const a=lgAvg();return [...S.lg.t.slice(1).map(t=>({n:t.n,s:t.s})),{n:'Rezerwy niższej ligi',s:a*.45},{n:'Gwiazdy wyższej ligi',s:a*2.2}]}
function startMatch(type,name,s,extra){
  ensureClub();if(S.match&&!S.match.done){toast('Mecz jeszcze trwa.');return 0}
  const en=type==='spar'?10:20;if(energy()<en){toast('Za mało energii. Ten mecz kosztuje '+en+'.');return 0}
  S.en-=en;const K=S.club;S.lg.t[0].s=strength();simTc=useTc();simFm=[fmOf(K.fm),fmOf(botForm(name))];simTx=txOf(K);const sim=simMatch(matchTeam(),botTeam(name,s),TAC[K.tac]||TAC.n);
  S.match={type,at:now(),done:false,home:K.name,away:name,ev:sim.ev,ga:sim.ga,gb:sim.gb,st:sim.st,my:sim.my,...extra};S.match.tc=simTc;simTc=null;simFm=null;simTx=null;S.match.os=s;S.match.fm=[K.fm||'4-4-2',botForm(name)];nav('m');return 1;
}
function playSpar(i){
  ensureTrain();const o=sparList()[i];if(!o||!S.club)return;if((S.day.spar||0)>=SPAR_MAX)return toast('Na dziś koniec sparingów. Wróć jutro.');
  if(startMatch('spar',o.n,o.s,{}))S.day.spar=(S.day.spar||0)+1;
}
function playCup(){
  if(!S.club)return;const C=ensureCup();if(C.out)return toast('Odpadłeś z pucharu. Kolejna edycja w następnym sezonie.');if(C.won)return toast('Puchar już zdobyty. Kolejna edycja w następnym sezonie.');
  const rd=CUP[C.r],s=lgAvg()*rd.f;if(!startMatch('cup',rd.club,s,{cr:C.r}))return;
  const M=S.match;if(M.ga===M.gb){M.pen=Math.random()<share(strength(),s);M.ev.push({m:90,k:'info',t:'Remis po 90 minutach. O awansie decydują rzuty karne.'},{m:90,k:M.pen?'goal':'info',s:0,n:'rzuty karne',t:'Rzuty karne wygrywa '+(M.pen?M.home:M.away)+'.'});if(!M.pen)M.ev[M.ev.length-1]={m:90,k:'info',t:'Rzuty karne wygrywa '+M.away+'.'};else M.ev[M.ev.length-1]={m:90,k:'info',t:'Rzuty karne wygrywa '+M.home+'!'}}
}
function roundOthers(){const L=S.lg,N=L.t.length,r=L.round,o=Array.from({length:N-1},(_,i)=>1+((i+r)%(N-1)));return Array.from({length:(N-2)/2},(_,i)=>[o[i+1],o[N-2-i]])}
function pois(l,k){let p=Math.exp(-l);for(let i=1;i<=k;i++)p*=l/i;return p}
function odds(a,b){
  const L=S.lg,q=Math.pow(L.t[a].s/L.t[b].s,.9),cl=x=>Math.max(.15,Math.min(6,x)),la=cl(1.35*q),lb=cl(1.35/q);let w=0,d=0;
  for(let i=0;i<=14;i++)for(let j=0;j<=14;j++){const p=pois(la,i)*pois(lb,j);if(i>j)w+=p;else if(i===j)d+=p}
  const f=p=>Math.max(1.1,Math.min(12,Math.round(100/Math.max(p,.001))/100));return {'1':f(w),X:f(d),'2':f(1-w-d)};
}
function ensureTyp(){if(!S.typ)S.typ={pts:0,hit:0,n:0,picks:{},last:[]};return S.typ}
function typPick(a,b,k){
  const T=ensureTyp();if(S.match&&!S.match.done&&!S.match.type)return toast('Kolejka już trwa. Typy są zamknięte.');
  if(!['1','X','2'].includes(k)||!roundOthers().some(x=>x[0]===a&&x[1]===b))return;const key=a+'-'+b;if(T.picks[key]===k)delete T.picks[key];else T.picks[key]=k;
}
function typPrize(p){return p>=100?6:p>=70?3:p>=40?1:0}
function matchMin(){const M=S.match;return !M||M.done?91:Math.min(91,Math.floor((now()-M.at)/minMs()))}
function playRound(){
  ensureClub();
  if(S.match&&!S.match.done)return toast('Mecz jeszcze trwa.');
  if(energy()<20)return toast('Za mało energii. Mecz kosztuje 20.');
  S.en-=20;const L=S.lg,K=S.club,r=L.round,N=L.t.length,o=Array.from({length:N-1},(_,i)=>1+((i+r)%(N-1))),cl=x=>Math.max(.15,Math.min(6,x));
  L.t[0].s=strength();simTc=useTc();const opp=L.t[o[0]];simFm=[fmOf(K.fm),fmOf(botForm(opp.n))];simTx=txOf(K);const sim=simMatch(matchTeam(),botTeam(opp.n,opp.s),TAC[K.tac]||TAC.n);
  const others=Array.from({length:(N-2)/2},(_,i)=>[o[i+1],o[N-2-i]]).map(([a,b])=>{const q=Math.pow(L.t[a].s/L.t[b].s,.9);return {a,b,ga:poisson(cl(1.35*q)),gb:poisson(cl(1.35/q))}});
  S.match={at:now(),done:false,home:K.name,away:opp.n,oi:o[0],r,ev:sim.ev,ga:sim.ga,gb:sim.gb,st:sim.st,my:sim.my,others};S.match.tc=simTc;simTc=null;simFm=null;simTx=null;S.match.os=opp.s;S.match.fm=[K.fm||'4-4-2',botForm(opp.n)];
  nav('m');
}
function settleMatch(){
  const M=S.match;if(!M||M.done)return;M.done=true;if(!S.club||!S.lg)return;tire(Math.max(0,(M.type==='spar'||M.type==='gw'?2:3)-(M.tc==='sauna'?2:0)));
  ensureClub();const L=S.lg,K=S.club,ga=M.ga,gb=M.gb;
  if(M.type==='gw'){const g=GW[M.gi]||GW[0],w=ga>gb;if(w){kcAdd(g.d);tcAdd(TCARDS[Math.floor(Math.random()*TCARDS.length)].id,1)}K.zg=Math.min(100,K.zg+1);clubLog(w?'win':ga===gb?'draw':'loss','Mecz z drużyną gwiazd: '+M.away+' ('+ga+':'+gb+').'+(w?' Klub dostaje '+pl(g.d,LOS)+' kart klubowych.':''));return toast(w?'Wygrana '+ga+':'+gb+'! Klub dostaje '+pl(g.d,LOS)+' kart klubowych.':'Wynik '+ga+':'+gb+'. Losowania kart klubowych są tylko za wygraną.')}
  if(M.type==='spar'){
    const w=ga>gb,d=ga===gb,e=Math.round((w?450:d?180:60)*prizeMult()/10)*10,p=w?3:d?1:0;S.eur+=e;S.pot+=p;K.zg=Math.min(100,K.zg+1);
    clubLog(w?'win':d?'draw':'loss','Sparing: '+(w?'wygrana':d?'remis':'porażka')+' z: '+M.away+' ('+ga+':'+gb+').');
    return toast('Sparing '+ga+':'+gb+'. Premia '+fmt(e)+' €'+(p?', talent +'+p:'')+'. Nota za występ: '+f1(M.my.note)+'.');
  }
  if(M.type==='eu')return settleEu(M);
  if(M.type==='cup'){
    const C=ensureCup(),rd=CUP[M.cr]||CUP[0],adv=ga>gb||(ga===gb&&M.pen),res=ga+':'+gb+(ga===gb?' po rzutach karnych':'');
    if(adv){const e=Math.round(3000*prizeMult()*(M.cr+1)/100)*100,p=5*(M.cr+1);S.eur+=e;K.budget+=e;S.pot+=p;C.r=M.cr+1;
      if(C.r>=CUP.length){C.won=true;addDraw(3);S.trophies=(S.trophies||0)+1;cur().cups=(cur().cups||0)+1;K.fans=Math.round(K.fans*1.15);clubLog('win','Puchar Krajowy zdobyty! Finał: '+M.away+' ('+res+'). Premia: '+fmt(e)+' €.');return toast('Puchar Krajowy jest Wasz! Premia '+fmt(e)+' €, talent +'+p+'.')}
      clubLog('win','Puchar, '+rd.n+': awans po meczu z: '+M.away+' ('+res+'). Premia: '+fmt(e)+' €.');return toast('Awans w pucharze! '+res+'. Premia '+fmt(e)+' €, talent +'+p+'.')}
    C.out=true;clubLog('loss','Puchar, '+rd.n+': odpadnięcie po meczu z: '+M.away+' ('+res+').');return toast('Koniec przygody w pucharze. '+res+'.');
  }
  L.last=[];
  for(const x of [{a:0,b:M.oi,ga,gb},...M.others]){const A=L.t[x.a],B=L.t[x.b];
    A.gf+=x.ga;A.ga+=x.gb;B.gf+=x.gb;B.ga+=x.ga;
    if(x.ga>x.gb){A.w++;A.p+=3;B.l++}else if(x.ga<x.gb){B.w++;B.p+=3;A.l++}else{A.d++;B.d++;A.p++;B.p++}
    L.last.push({a:A.n,b:B.n,ga:x.ga,gb:x.gb})}
  const T=ensureTyp();T.last=[];for(const x of M.others){const pk=T.picks[x.a+'-'+x.b];if(!pk)continue;const res=x.ga>x.gb?'1':x.ga===x.gb?'X':'2',od=odds(x.a,x.b)[pk],ok=pk===res;T.n++;if(ok){T.hit++;T.pts=Math.round((T.pts+od)*100)/100}T.last.push({a:L.t[x.a].n,b:L.t[x.b].n,pk,res:x.ga+':'+x.gb,ok,od})}T.picks={};
  const SC=L.sc||(L.sc={}),addG=(ci,n)=>{SC[ci+':'+n]=(SC[ci+':'+n]||0)+1};
  for(const e of M.ev)if(e.k==='goal')addG(e.s?M.oi:0,e.n);
  for(const x of M.others)for(const [ci,n] of [[x.a,x.ga],[x.b,x.gb]]){const tm=botTeam(L.t[ci].n,L.t[ci].s);for(let i=0;i<n;i++){const rr=Math.random();addG(ci,pickP(tm,rr<.65?'NAP':rr<.95?'POM':'OBR').n)}}
  const win=ga>gb,draw=ga===gb,e=Math.round((win?1500:draw?600:200)*prizeMult()*(evToday('match')?1.25:1)/10)*10,p=win?10:draw?4:1,g=M.my.g,as=M.my.a,C=cur();S.eur+=e;S.pot+=p;
  C.m++;C.sm++;C[win?'w':draw?'d':'l']++;C.gf+=ga;C.ga+=gb;C.g+=g;C.sg+=g;C.a+=as;C.sa+=as;if(!gb)C.cs++;C.ok=(C.ok||0)+M.my.ok;C.sok=(C.sok||0)+M.my.ok;C.sconc=(C.sconc||0)+gb;S.lastNote=M.my.note;
  const att=Math.min(stCap(),K.fans),tick=Math.round(att*ticketPrice()*(1+.05*bld('b'))),sp=K.sponsor?K.sponsor.pay+(win?K.sponsor.win:0):0;
  const fd=win?Math.round(K.fans*.04)+15:draw?Math.round(K.fans*.01):-Math.round(K.fans*.02);K.fans=Math.max(100,K.fans+fd);
  ensureTrain();S.day.lm=(S.day.lm||0)+1;if(win){kcAdd(1);S.day.lw=(S.day.lw||0)+1}K.budget+=tick+sp;K.lastInc=tick+sp;K.zg=Math.min(100,K.zg+2);L.res.push({r:M.r,opp:M.away,ga,gb});
  clubLog(win?'win':draw?'draw':'loss',(win?'Wygrana':draw?'Remis':'Porażka')+' z: '+M.away+' ('+ga+':'+gb+'). Bilety: '+fmt(tick)+' € przy '+fmt(att)+' widzach'+(sp?', sponsor: '+fmt(sp)+' €':'')+'. Kibice: '+(fd>=0?'+':'')+fmt(fd)+'.');
  if(K.sponsor&&--K.sponsor.left<=0){clubLog('info','Umowa ze sponsorem '+K.sponsor.n+' dobiegła końca.');K.sponsor=null}
  let msg=(win?'Wygrana ':draw?'Remis ':'Porażka ')+ga+':'+gb+'. Premia '+fmt(e)+' €, talent +'+p+'. Nota za występ: '+f1(M.my.note)+'.';
  L.round++;
  L.done=L.done||[];L.done.unshift({r:M.r,m:L.last.slice()});
  if(L.round>=L.t.length-1){
    const place=sorted().findIndex(t=>t.i===0)+1,prize=Math.round(([15000,8000,4000][place-1]||1000)*prizeMult()/100)*100;S.eur+=prize;K.budget+=prize;S.age++;
    let lv=L.level,move='';
    if(place<=zoneK()&&lv>1){lv--;move=' Awans do '+lv+'. ligi!';K.fans=Math.round(K.fans*1.2)}else if(place>L.t.length-zoneK()&&lv<8){lv++;move=' Spadek do '+lv+'. ligi.'}
    const dl=1+(place<=3?4-place:0);addDraw(dl);
    msg='Koniec sezonu. Miejsce '+place+', nagroda '+fmt(prize)+' € i '+pl(dl,LOS)+' kart.'+move;
    clubLog('info','Koniec sezonu '+L.season+': miejsce '+place+' w '+L.level+'. lidze. Premia dla klubu: '+fmt(prize)+' €.'+move);
    (S.lgHist=S.lgHist||[]).unshift({club:K.name,no:L.season,level:L.level,champ:sorted()[0].n,place,n:L.t.length});if(S.lgHist.length>40)S.lgHist.length=40;
    C.seasons.push({no:L.season,level:L.level,place,m:C.sm,g:C.sg,a:C.sa});C.sm=C.sg=C.sa=C.sok=C.sconc=0;
    if(lv<L.level)C.promo++;if(lv>L.level)C.rel++;C.best=Math.min(C.best,lv);
    if(L.level===1&&place===1){S.titles=(S.titles||0)+1;C.titles++}
    const td=typPrize(T.pts);if(td){addDraw(td);clubLog('info','Typer ligowy: '+f2(T.pts)+' pkt w sezonie. Nagroda: '+pl(td,LOS)+' kart.')}S.typ=null;
    S.eu=L.level===1&&place===1?{id:'m',r:0}:(L.level===1&&place<=3)||(S.cup&&S.cup.won)?{id:'e',r:0}:null;S.lg=newLeague(K.name,lv,L.season+1,S.titles);S.cup=null;
  }
  toast(msg);
}
function zonePct(M,cur){const z=M.st&&M.st.zn;if(!z)return null;const s=z.slice(0,Math.max(1,Math.min(90,cur))),c=[0,0,0,0,0];for(const ch of s)c[+ch]++;const p=c.map(x=>Math.round(x/s.length*100)),big=p.indexOf(Math.max(...p));p[big]+=100-p.reduce((a,b)=>a+b,0);return p}
const ECUP={m:{n:'Puchar Mistrzów',f:[1.2,1.6,2.1,2.8],e:8000,d:5,c:'#d9a521',q:'mistrzostwo 1. ligi w poprzednim sezonie'},e:{n:'Puchar Europejski',f:[.9,1.2,1.6,2.1],e:5000,d:3,c:'#8d99a6',q:'2. albo 3. miejsce w 1. lidze lub zdobyty Puchar Krajowy'}};
function euRival(id,r){return KCARDS[(S.lg.season*7+r*13+(id==='m'?0:29))%KCARDS.length].n}
function euPrize(D,r){return Math.round(D.e*prizeMult()*(r+1)/100)*100}
function playEu(){
  const E=S.eu;if(!S.club||!E||E.out||E.won)return toast('W tym sezonie nie grasz w europejskich pucharach.');
  const s=lgAvg()*ECUP[E.id].f[E.r];if(!startMatch('eu',euRival(E.id,E.r),s,{cr:E.r,eid:E.id}))return;
  const M=S.match;if(M.ga===M.gb){M.pen=Math.random()<share(strength(),s);M.ev.push({m:90,k:'info',t:'Remis po 90 minutach. Rzuty karne wygrywa '+(M.pen?M.home+'!':M.away+'.')})}
}
function settleEu(M){
  const K=S.club,E=S.eu||(S.eu={id:M.eid,r:M.cr}),D=ECUP[M.eid]||ECUP.e,ga=M.ga,gb=M.gb,adv=ga>gb||(ga===gb&&M.pen),res=ga+':'+gb+(ga===gb?' po rzutach karnych':''),rn=(CUP[M.cr]||CUP[0]).n;
  if(!adv){E.out=true;clubLog('loss',D.n+', '+rn+': odpadnięcie po meczu z: '+M.away+' ('+res+').');return toast(D.n+': koniec przygody. '+res+'.')}
  const e=euPrize(D,M.cr),p=8*(M.cr+1);S.eur+=e;K.budget+=e;S.pot+=p;E.r=M.cr+1;
  if(E.r>=D.f.length){E.won=true;addDraw(D.d);(S.euT=S.euT||{})[M.eid]=(S.euT[M.eid]||0)+1;K.fans=Math.round(K.fans*1.2);clubLog('win',D.n+' zdobyty! Finał: '+M.away+' ('+res+'). Premia: '+fmt(e)+' €.');return toast(D.n+' jest Wasz! Premia '+fmt(e)+' €, talent +'+p+'.')}
  clubLog('win',D.n+', '+rn+': awans po meczu z: '+M.away+' ('+res+'). Premia: '+fmt(e)+' €.');toast(D.n+': awans! '+res+'. Premia '+fmt(e)+' €, talent +'+p+'.');
}
// ===== Serwer =====
// Wszystko poniżej wykonuje się na serwerze. Przeglądarka wysyła tylko nazwę akcji i jej dane, nigdy stan gry.
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const isInt=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
// Lista kart wybranych do zapłaty: może jej nie być (wtedy wybiera gra), a gdy jest, to krótka i z samych identyfikatorów
const isPay=P=>P==null||Array.isArray(P)&&P.length>0&&P.length<=20&&P.every(x=>typeof x==='string'&&x.length<12);
const isNum=x=>typeof x==='number'&&Number.isFinite(x);
const isStr=(x,max)=>typeof x==='string'&&x.length<=max;
const skT=k=>own(SK,k)&&k!=='produkcja';
const byId=(list,id)=>typeof id==='string'&&list.some(x=>x.id===id);
const NAME_RE=/^[\p{L}\p{N}][\p{L}\p{N} .'-]*$/u;
function cleanName(x,min){if(typeof x!=='string')return null;const n=x.trim().replace(/\s+/g,' ');return n.length>=min&&n.length<=24&&NAME_RE.test(n)?n:null}
function matchLive(){return !!(S.match&&!S.match.done)}
// Czy jakieś osiągnięcie czeka na zaliczenie. Przeglądarka pyta o to, żeby wiedzieć, kiedy odświeżyć stan z serwera
function achDue(){return false}
// ===== Święta w Jedenastce: 25 grudnia 2026 – 6 stycznia 2027. Trzy zadania dziennie, każde daje gwiazdkę i energię, komplet daje paczkę dnia,
// a uzbierane gwiazdki otwierają prezenty. Postęp zadań to zwykłe liczniki dnia (S.day), więc nic nie trzeba osobno liczyć. =====
const XM_N=13,XM_EN=20,XM_GW=['gwiazdka','gwiazdki','gwiazdek'],XM_PAK=[{los:1},{w:40},{pot:8}],
  XM_G=[{t:5,en:80},{t:12,los:1},{t:20,w:150,pot:10},{t:28,los:2,pot:15},{t:36,los:3,w:150}],
  XM_K={t:{n:'Trening',d:n=>'Ukończ trening za '+n+' energii',v:()=>S.day.done||0},w:{n:'Praca',d:n=>'Przepracuj '+n+' energii',v:()=>S.day.wkE||0},p:{n:'Rzuty karne',d:n=>'Oddaj '+n+' strzałów z karnego',v:()=>S.day.pen||0},g:{n:'Rzuty karne',d:n=>'Strzel '+n+' gole z karnych',v:()=>S.day.penG||0},l:{n:'Obecność',d:()=>'Odbierz nagrodę za obecność',v:()=>loginState().last===today()?1:0}};
// numer dnia zabawy od 0 do 12 albo -1, gdy zabawa nie trwa
function xmDay(){const p=wday(now()),d=Math.round((Date.UTC(p.y,p.m-1,p.d)-Date.UTC(2026,11,25))/864e5);return d>=0&&d<XM_N?d:-1}
function xmTasks(d){return [['t',[80,120,100][d%3]],['w',[60,100,80][d%3]],[['p',5],['g',2],['l',1]][d%3]]}
function xmPak(d){return d===6||d===12?{los:2}:XM_PAK[d%3]}
function xmState(){const X=S.xm&&typeof S.xm==='object'?S.xm:(S.xm={st:0,d:'',c:[],g:[],k:[]});if(X.d!==today()){X.d=today();X.c=[]}return X}
function xmTxt(r){return [r.en&&'+'+r.en+' energii',r.los&&pl(r.los,LOS)+(r.los===1?' karty':' kart'),r.w&&'+'+fmt(Math.round(r.w*wage()/10)*10)+' €',r.pot&&'+'+r.pot+' talentu'].filter(Boolean).join(', ')}
function xmGive(r){if(r.en){energy();S.en+=r.en}if(r.los)addDraw(r.los);if(r.w)S.eur+=Math.round(r.w*wage()/10)*10;if(r.pot)S.pot+=r.pot}
function xmReady(){const d=xmDay();if(d<0)return 0;ensureTrain();const X=xmState();return xmTasks(d).filter((q,i)=>!X.c.includes(i)&&XM_K[q[0]].v()>=q[1]).length+XM_G.filter((g,i)=>X.st>=g.t&&!X.g.includes(i)).length}
function xmTask(i){
  const d=xmDay();if(d<0)return toast('Świąteczna zabawa trwa od 25 grudnia do 6 stycznia.');ensureTrain();const X=xmState(),q=xmTasks(d)[i];
  if(X.c.includes(i))return toast('Ta gwiazdka jest już odebrana.');if(XM_K[q[0]].v()<q[1])return toast('Najpierw dokończ zadanie.');
  X.c.push(i);X.st++;xmGive({en:XM_EN});let t='Gwiazdka i +'+XM_EN+' energii.';if(X.c.length===3){(X.k=X.k||[]).push(d);const r=xmPak(d),x=xmTxt(r);xmGive(r);t+=' Paczka dnia: '+x+'.'}toast(t);
}
function xmGift(i){
  if(xmDay()<0)return toast('Świąteczna zabawa trwa od 25 grudnia do 6 stycznia.');ensureTrain();const X=xmState(),g=XM_G[i];
  if(X.g.includes(i))return toast('Ten prezent jest już otwarty.');if(X.st<g.t)return toast('Do tego prezentu potrzebujesz '+pl(g.t,XM_GW)+'.');
  const x=xmTxt(g);X.g.push(i);xmGive(g);toast('Prezent: '+x+'.');
}
// Laboratorium formy: codzienna łamigłówka treningowa. Gracz wybiera pięć z ośmiu ćwiczeń i układa ich kolejność; liczy się kolejność, zmęczenie i budżet.
// Zestaw dnia wynika z nazwy gracza i daty, więc strona i serwer liczą to samo, a każdy gracz ma inne zadanie.
const LAB_N=5,LAB_LIM=50,LAB_REST=40,LAB_K={s:['Siła',['Przysiady ze sztangą','Skoki na skrzynię','Bieg pod górę','Praca z gumami','Wykroki z obciążeniem']],z:['Szybkość',['Sprinty na 30 metrów','Drabinka koordynacyjna','Slalom między tyczkami','Bieg ze zmianą tempa','Starty na sygnał']],t:['Technika',['Podania w trójkącie','Przyjęcie pod presją','Drybling w kwadracie','Strzały z woleja','Żonglerka w ruchu']],o:['Odnowa',['Rozciąganie i rolowanie','Basen','Masaż']]},
  LAB_W=[['Świeże nogi','Pierwsze ćwiczenie dnia daje o 30% więcej.'],['Mocny finisz','Ostatnie ćwiczenie dnia daje o 40% więcej.'],['Upał','Odnowa zdejmuje dziś 30 zmęczenia zamiast 40.'],['Lekka głowa','Technika zaraz po odnowie daje o 50% więcej.'],['Ciężka murawa','Szybkość męczy dziś o 6 bardziej.']],
  LAB_G=[[100,3],[90,2.5],[80,1.5],[70,.5]],LAB_RUN=5;
function labOn(){return !!S}
function labRnd(txt){let h=2166136261;for(let i=0;i<txt.length;i++){h^=txt.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
// Wynik planu: punkty, koszt w stawkach i przebieg krok po kroku. fm to zmęczenie po ćwiczeniu, m to lista powodów zmiany punktów
function labCalc(D,ids){
  let f=0,pts=0,c=0;const st=[];
  ids.forEach((i,n)=>{const e=D.x[i],b=n?D.x[ids[n-1]]:null,m=[];let q=1;
    if(e.k!=='o'){
      if(f>=LAB_LIM){q*=.5;m.push('zmęczenie')}
      if(b&&b.k===e.k){q*=.7;m.push('drugi raz to samo')}
      if(b&&b.k==='s'&&e.k==='z'){q*=1.3;m.push('po sile')}
      if(D.w===0&&n===0){q*=1.3;m.push('świeże nogi')}
      if(D.w===1&&n===LAB_N-1){q*=1.4;m.push('mocny finisz')}
      if(D.w===3&&b&&b.k==='o'&&e.k==='t'){q*=1.5;m.push('lekka głowa')}}
    const p=Math.round(e.p*q);f=e.k==='o'?Math.max(0,f-(D.w===2?LAB_REST-10:LAB_REST)):f+e.f+(D.w===4&&e.k==='z'?6:0);pts+=p;c+=e.c;st.push({p,f,q,m})});
  return {pts,c,st};
}
function labBest(D){let b=null;const a=[],go=()=>{if(a.length===LAB_N){const r=labCalc(D,a);if(r.c<=D.b&&(!b||r.pts>b.pts||(r.pts===b.pts&&r.c<b.c)))b={pts:r.pts,c:r.c,ids:a.slice()};return}for(let i=0;i<D.x.length;i++)if(!a.includes(i)){a.push(i);go();a.pop()}};go();return b}
// Zestaw nadaje się tylko wtedy, gdy samo branie najmocniejszych ćwiczeń od góry daje wyraźnie mniej niż dobry plan
let labC=null;
function labDay(){
  const key=S.name+'|'+today();if(labC&&labC.key===key)return labC;
  const R=labRnd('lab|'+key),ri=(a,b)=>a+Math.floor(R()*(b-a+1));let D=null;
  for(let t=0;t<12;t++){
    const ks=['s','s','z','z','t','t','o',['s','z','t'][ri(0,2)]],us={};
    const x=ks.map(k=>{let n;do n=ri(0,LAB_K[k][1].length-1);while((us[k]=us[k]||[]).includes(n));us[k].push(n);if(k==='o')return {k,n,p:ri(2,5),f:0,c:ri(5,9)};const p=ri(12,30);return {k,n,p,f:Math.round(p*(.65+R()*.6)),c:Math.max(4,Math.round(p*(.28+R()*.4)))}});
    for(let i=7;i>0;i--){const j=ri(0,i),q=x[i];x[i]=x[j];x[j]=q}
    const cs=x.map(e=>e.c).sort((a,b)=>a-b),lo=cs.slice(0,5).reduce((a,b)=>a+b,0),hi=cs.slice(3).reduce((a,b)=>a+b,0);
    D={key,x,w:ri(0,LAB_W.length-1),b:Math.round(lo+(hi-lo)*.55)};D.best=labBest(D);
    const g=[];let gc=0;for(const i of x.map((e,i)=>i).sort((a,b)=>x[b].p-x[a].p)){const rest=x.map((e,j)=>j).filter(j=>j!==i&&!g.includes(j)).map(j=>x[j].c).sort((a,b)=>a-b).slice(0,LAB_N-1-g.length).reduce((a,b)=>a+b,0);if(g.length<LAB_N&&gc+x[i].c+rest<=D.b){g.push(i);gc+=x[i].c}}
    D.gr=g;if(g.length<LAB_N||labCalc(D,g).pts<=.78*D.best.pts)break;
  }
  return labC=D;
}
function labPct(D,pts){return Math.min(100,Math.floor(100*pts/D.best.pts+1e-9))}
// Nagroda w zwykłych treningach: między punktami LAB_G rośnie równo, więc każdy procent powyżej 70 daje więcej
function labMul(pc){const i=LAB_G.findIndex(g=>pc>=g[0]);if(i<0)return LAB_G[LAB_G.length-1][1];if(!i)return LAB_G[0][1];const [a,x]=LAB_G[i],[b,y]=LAB_G[i-1];return x+(y-x)*(pc-a)/(b-a)}
// Cena jednego punktu kosztu: 15% stawki z pracy. Przy pełnej stawce nawet idealne plany spowalniały gracza, bo te euro dawały więcej u trenera
function labEur(c){return c*Math.max(5,Math.round(.15*wage()/5)*5)}
function labRun(){const L=S.lab;return L&&(L.last===today()||L.last===dayKey(wday(now()),-1))?L.run||0:0}
function lab(ids,k,d){
  ensureTrain();if(!labOn())return toast('Laboratorium formy jest w przygotowaniu.');
  if(d!==today())return toast('Zaczął się nowy dzień. Masz nowy zestaw ćwiczeń.');if(S.day.lab)return toast('Dzisiejszy plan jest już wykonany. Nowy zestaw po północy.');
  const D=labDay(),r=labCalc(D,ids);if(r.c>D.b)return toast('Plan nie mieści się w budżecie dnia.');
  const e=labEur(r.c);if(S.eur<e)return toast('Za mało euro. Ten plan kosztuje '+fmt(e)+' €.');
  const pc=labPct(D,r.pts),um=Math.max(1,Math.round(labMul(pc)*trainGain())),run=pc>=90?labRun()+1:0,L=S.lab||(S.lab={n:0,top:0,run:0,last:''});let card=0;
  S.eur-=e;S.sk[k]+=um;L.n++;if(pc===100)L.top++;L.run=run;L.last=today();if(run&&run%LAB_RUN===0){addDraw(1);card=1}
  S.day.lab={p:ids.slice(),k,pc,um,e,card};toast('Plan wykonany w '+pc+'%. '+SK[k]+' +'+fmt(um)+' um.'+(card?' Pięć dobrych dni z rzędu: losowanie karty.':''));
}
// Rozegraj akcję: pięć ataków dziennie. Gracz ma piłkę i trzy zagrania (podanie, drybling), a potem strzał. Ustawienie losuje serwer,
// szanse wynikają z odległości, obrońców na drodze piłki i krycia. Strojone symulacją (build/akcja): klikanie na oślep 23% goli, ciągle do przodu 39%, ocena boiska na oko 43-53%; ułatwione 26.12 i 27.12, bo prawdziwi gracze strzelali gola w 22% akcji, cel to 33%. Szans nie pokazujemy przed zagraniem.
// Boisko: x 0-68 (szerokość), y to metry od linii bramkowej. us to nasi (0 to gracz), op to sześciu obrońców, bramkarz stoi w bramce.
const AK_N=5,AK_ST=3,AK_GX=34,AK_E=8,AK_EO=3,AK_EM=1,AK_T=3,AK_W={2:1,3:1}; // gol: stawki i talent, celny strzał: stawki, strzał obok: stawki, losowania kart za drugi i trzeci gol w dniu
let akRes=null;
const akR=(a,b)=>a+Math.random()*(b-a),akC=(v,a,b)=>Math.max(a,Math.min(b,v)),akD=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function akSk(k){return Math.min(1,Math.log10(1+Math.max(0,+S.sk[k]||0))/5)}
// Ustawienie startowe: czterech kolegów w losowych strefach (numery od lewej), piłka w dowolnym miejscu przed polem karnym, dwóch kolegów ściśle krytych
function akNew(){
  const Z=[[akR(6,13),akR(15,27)],[akR(55,62),akR(15,27)],[akR(17,27),akR(12,22)],[akR(41,51),akR(12,22)],[akR(29,39),akR(11,20)],[akR(20,48),akR(24,31)]].map(p=>[Math.random(),p]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(p=>p[1]).sort((a,b)=>a[0]-b[0]),h=[akR(13,55),akR(27,35)],us=[h,...Z];
  const op=[14,27,41,54].map(x=>[x+(h[0]-34)*.2+akR(-3.5,3.5),akR(9.5,16)]),k=akR(.2,.45);for(const s of [-1,1])op.push([h[0]+(AK_GX-h[0])*k+s*akR(2.5,8),h[1]-akR(6,11)]);
  const m=1+Math.floor(Math.random()*4),q=1+(m+Math.floor(Math.random()*3))%4,tk=[];
  for(const j of [m,q]){const u=us[j];let n=-1;op.forEach((o,i)=>{if(!tk.includes(i)&&(n<0||akD(o,u)<akD(op[n],u)))n=i});tk.push(n);op[n]=[akC(u[0]+akR(-1.4,1.4),2,66),Math.max(4.5,u[1]-akR(.8,2.2))]}
  const l=Math.min(...op.map(o=>o[1]));us.forEach((u,i)=>{if(i)u[1]=Math.max(u[1],l+.4)});
  for(let r=0;r<3;r++)for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(akD(us[i],us[j])<6)us[j][0]=akC(us[j][0]+(us[j][0]>=us[i][0]?3:-3),4,64);
  return akFix({h:0,s:0,us,op})}
function akFix(A){for(const L of [A.us,A.op])for(const p of L){p[0]=Math.round(p[0]*100)/100;p[1]=Math.round(p[1]*100)/100}return A}
// r: odległość obrońcy od toru a-b, t: w którym miejscu toru
function akOff(o,a,b,mx){const L=akD(a,b),t=akC(((o[0]-a[0])*(b[0]-a[0])+(o[1]-a[1])*(b[1]-a[1]))/(L*L||1),0,mx);return [akD(o,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]),t]}
function akPass(A,j){
  const a=A.us[A.h],b=A.us[j];let p=.985-.004*Math.max(0,akD(a,b)-9),mk=99;
  for(const o of A.op){const [r,t]=akOff(o,a,b,1);if(t>.08&&t<.93)p*=1-.08*Math.exp(-((r/2.1)**2));mk=Math.min(mk,akD(o,b))}
  return akC(p*(1-.04*Math.exp(-((mk/2.5)**2)))*(.95+.1*akSk('podania')),.05,.97)}
function akTo(A){const a=A.us[A.h],d=Math.hypot(AK_GX-a[0],a[1]-3)||1,k=Math.min(6,Math.max(0,a[1]-5));return [a[0]+(AK_GX-a[0])/d*k,a[1]-(a[1]-3)/d*k]}
function akDrb(A){const a=A.us[A.h],b=akTo(A);let p=.97;for(const o of A.op)p*=1-.14*Math.exp(-((akOff(o,a,b,1.25)[0]/2.9)**2));return akC(p*(.93+.14*akSk('szybkosc')),.05,.94)}
function akXg(A){
  const a=A.us[A.h],m=Math.max(1,a[1]),dx=a[0]-AK_GX,th=Math.abs(Math.atan2(7.32*m,dx*dx+m*m-13.4));let g=1/(1+Math.exp(2.7-7.2*th)),mk=99;
  for(const o of A.op){const f=o[1]/m;if(f<1&&Math.abs(o[0]-(AK_GX+dx*f))<3.66*(1-f)+.7)g*=.84;mk=Math.min(mk,akD(o,a))}
  return akC(g*(1-.3*Math.exp(-((mk/2.2)**2)))*(.88+.24*akSk('strzaly')),.01,.8)}
// Po udanym zagraniu najbliższy obrońca doskakuje, reszta przesuwa się za piłką i cofa, a koledzy wychodzą na pozycje (nigdy na spalony)
function akShift(A){
  const b=A.us[A.h];let nr=0;A.op.forEach((o,i)=>{if(akD(o,b)<akD(A.op[nr],b))nr=i});
  A.op.forEach((o,i)=>{if(i===nr){const d=akD(o,b)||1,k=Math.min(Math.max(0,d-2),2.2);o[0]+=(b[0]-o[0])/d*k;o[1]+=(b[1]-o[1])/d*k}else{o[0]+=akC((b[0]-o[0])*.14,-3.5,3.5)+akR(-.7,.7);o[1]+=akC((i<4?akC(b[1]-9,5.5,15):akC(b[1]-3,8,26))-o[1],-4,2.5)+akR(-.5,.5)}o[0]=akC(o[0],2,66);o[1]=akC(o[1],4,42)});
  for(let r=0;r<2;r++)for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const d=akD(A.op[i],A.op[j]);if(d<3){const s=(3-d)/2,x=A.op[i][0]<=A.op[j][0]?1:-1;A.op[i][0]-=s*x;A.op[j][0]+=s*x}}
  const l=Math.min(b[1],...A.op.map(o=>o[1]));A.us.forEach((u,i)=>{if(i===A.h)return;u[1]=Math.max(u[1]-akR(1.5,5),l+.4,5);u[0]=akC(u[0]+akR(-2.6,2.6)+(Math.abs(u[0]-34)>20?akC(34-u[0],-1.5,1.5):0),3,65)});
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const d=akD(A.us[i],A.us[j]);if(d<4){const s=4-d,x=A.us[i][0]<=A.us[j][0]?1:-1;if(j!==A.h)A.us[j][0]+=s*x;else A.us[i][0]-=s*x}}
  return akFix(A)}
function akEur(k){return Math.round((k==='g'?AK_E:k==='o'?AK_EO:AK_EM)*wage()/10)*10}
function akcja(o,j){
  ensureTrain();const D=S.day.ak||(S.day.ak={n:0,g:0,e:0,t:0,r:[]}),L=S.ak||(S.ak={n:0,g:0,c:0});let A=S.akA;
  if(o==='n'){if(A)return;if(D.n>=AK_N)return toast('Na dziś koniec akcji. Nowe po północy.');D.n++;S.akA=akNew();return}
  if(!A)return toast('Zacznij nową akcję.');
  if(o!=='s'&&A.s>=AK_ST)return toast('To ostatnie zagranie. Teraz strzelaj.');
  if(o==='p'&&(j===A.h||j==null))return toast('Wybierz kolegę, do którego podajesz.');
  const p=o==='p'?akPass(A,j):o==='d'?akDrb(A):akXg(A),ok=Math.random()<p,from=A.us[A.h].slice(),R=akRes={o,ok:ok?1:0,p:Math.round(p*100),j:o==='p'?j:null,from};
  const end=(k,e,t)=>{S.akA=null;L.n++;D.r=(D.r||[]).concat(k).slice(-AK_N);if(e){S.eur+=e;D.e+=e}if(t){S.pot+=t;D.t+=t}R.k=k;R.e=e;R.t=t;R.A=A};
  if(o==='s'){
    if(ok){D.g++;L.g++;end('g',akEur('g'),AK_T);const w=AK_W[D.g];if(w){addDraw(w);R.card=w}if(D.g===3)L.c++;toast('Gol! +'+fmt(R.e)+' €, talent +'+AK_T+(w?'. Gol numer '+D.g+' dzisiaj: '+pl(w,LOS):''))}
    else if(Math.random()<.55){end('o',akEur('o'),0);toast('Bramkarz obronił. Za celny strzał +'+fmt(R.e)+' €')}else{end('m',akEur('m'),0);toast('Strzał obok bramki. Za dojście do strzału +'+fmt(R.e)+' €')}
    return}
  if(!ok){
    // piłkę przejmuje obrońca najbliżej toru zagrania
    const b=o==='p'?A.us[j]:akTo(A);let n=0,mn=99;A.op.forEach((q,i)=>{const r=akOff(q,from,b,1)[0];if(r<mn){mn=r;n=i}});R.x=n;end('x',0,0);return toast(o==='p'?'Podanie przechwycone.':'Obrońca zabrał Ci piłkę.')}
  if(o==='p')A.h=j;else A.us[A.h]=akTo(A);A.s++;akShift(A);
}
// Lista akcji. v sprawdza dane od gracza, f wykonuje akcję, c:1 oznacza akcję dostępną tylko z klubem
const ACT={
  train:{v:a=>skT(a[0]),f:a=>train(a[0])},
  trfill:{f:()=>trainFill()},
  cancel:{v:a=>isInt(a[0],0,Q_MAX-1),f:a=>cancelTrain(a[0])},
  claim:{v:a=>own(REW,a[0]),f:a=>claim(a[0])},
  fsClaim:{f:()=>fsClaim()},
  // Trening ekspresowy jest wyłączony: rozwój idzie przez zwykły trening w kolejce
  express:{f:()=>toast('Trening ekspresowy został wyłączony. Trenuj w zwykłej kolejce.')},
  coach:{v:a=>byId(COACH,a[0])&&skT(a[1]),f:a=>coach(a[0],a[1])},
  learn:{v:a=>typeof a[0]==='string'&&TRICKS.some(t=>t[0]===a[0])&&Array.isArray(a[1])&&a[1].length<=TR_MAX&&a[1].every(x=>isInt(x,1,10)),f:a=>learn(a[0],a[1])},
  unlearn:{f:()=>cancelLearn()},
  camp:{f:()=>camp()},
  tsAdd:{v:a=>isInt(a[0],0,2),f:a=>tsAdd(a[0])},tsReset:{f:()=>tsReset()},
  wk:{v:a=>isInt(a[0],0,WKND.length-1)&&skT(a[1]),f:a=>weekendTrain(a[0],a[1])},
  kdSet:{v:a=>Array.isArray(a[0])&&a[0].length<=5&&a[0].every(x=>isStr(x,4)),f:a=>kdSet(a[0])},
  srClaim:{v:a=>isInt(a[0],0,SR_LV),f:a=>srClaim(a[0])},
  kdUp:{v:a=>isStr(a[0],4),f:a=>kdUp(a[0])},
  star:{v:a=>byId(CARDS,a[0])&&(a[1]==null||a[1]===''||skT(a[1])),f:a=>star(a[0],a[1]||'')},
  gift:{v:a=>a[0]===150||a[0]===300,f:a=>giftClaim(a[0])},
  login:{f:()=>loginClaim()},
  xmt:{v:a=>isInt(a[0],0,2),f:a=>xmTask(a[0])},
  xmg:{v:a=>isInt(a[0],0,XM_G.length-1),f:a=>xmGift(a[0])},
  quest:{v:a=>byId(QUESTS,a[0]),f:a=>claimQuest(a[0])},
  questall:{f:()=>claimAll()},
  pos:{v:a=>own(POS,a[0]),f:a=>changePos(a[0])},
  fig:{v:a=>isInt(a[0],0,FIG_N-1),f:a=>{S.fig=a[0]}},
  skin:{v:a=>a[0]===''||skHas(a[0]),f:a=>{S.skin=a[0]||null}},
  avatar:{v:a=>isStr(a[0],60000)&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(a[0]),f:a=>{S.avatar=a[0];toast('Avatar ustawiony')}},
  avatarDel:{f:()=>{delete S.avatar;toast('Avatar usunięty')}},
  work:{v:a=>isInt(a[0],0,JOBS.length-1)&&isNum(a[1]),f:a=>work(a[0],a[1])},
  workAll:{v:a=>isInt(a[0],0,JOBS.length-1),f:a=>work(a[0],energy())},
  rest:{f:()=>rest()},
  house:{v:a=>isInt(a[0],1,HOUSES.length-1),f:a=>buyHouse(a[0])},
  car:{v:a=>isInt(a[0],1,CARS.length-1),f:a=>buyCar(a[0])},
  plane:{v:a=>isInt(a[0],1,PLANES.length-1),f:a=>buyPlane(a[0])},
  buy:{v:a=>own(ITEM,a[0])&&(a[1]==null||a[1]==='key'||skT(a[1]))&&isPay(a[2]),f:a=>buy(a[0],a[1],a[2])},
  wear:{v:a=>own(ITEM,a[0]),f:a=>wear(a[0])},
  unwear:{v:a=>SLOT.includes(a[0]),f:a=>unwear(a[0])},
  kit0:{f:()=>kit0()},
  gearOut:{v:a=>a[0]==null||own(ITEM,a[0]),f:a=>gearOut(a[0]==null?null:a[0])},
  ptSew:{v:a=>isInt(a[0],0,TIERS.length-1)&&isPay(a[1]),f:a=>ptSew(a[0],a[1])},
  ptOn:{v:a=>isInt(a[0],1,1e9)&&own(ITEM,a[1]),f:a=>ptOn(a[0],a[1])},
  ptOff:{v:a=>isInt(a[0],1,1e9),f:a=>ptOff(a[0])},
  ptScrap:{v:a=>isInt(a[0],1,1e9),f:a=>ptScrap(a[0])},
  ptMerge:{v:a=>isInt(a[0],0,TIERS.length-2),f:a=>ptMerge(a[0])},
  buyNici:{f:()=>buyNici()},
  pspSign:{v:a=>isInt(a[0],0,PSP.length-1),f:a=>pspSign(a[0])},
  bankIn:{v:a=>isNum(a[0]),f:a=>bankIn(a[0])},
  bankAll:{f:()=>bankIn(S.eur)},
  bankOut:{v:a=>a[0]==null||isNum(a[0]),f:a=>bankOut(a[0]==null?undefined:a[0])},
  fabCollect:{f:()=>fabCollect()},
  fabUp:{f:()=>fabUp()},
  duel:{v:a=>isInt(a[0],0,RIVALS.length-1),f:a=>duel(a[0])},
  dset:{v:a=>Array.isArray(a[0])&&a[0].length<=3&&a[0].every(x=>typeof x==='string'&&x.length<24),f:a=>setDset(a[0])},
  stard:{v:a=>isInt(a[0],0,STARS_N-1),f:a=>starDuel(a[0])},
  draw:{v:a=>isInt(a[0],1,100000),f:a=>drawCards(a[0]),ld:1},
  epOpen:{v:a=>a.length===0,f:()=>epOpen()},
  reroll:{f:()=>reroll(),ld:1},
  cardUp:{v:a=>isInt(a[0],0,2),f:a=>cardUp(a[0]),ld:1},
  buyDraw:{v:a=>a[0]===1||a[0]===5,f:a=>buyDraws(a[0])},
  trade:{v:a=>isInt(a[0],0,9),f:a=>trade(a[0])},
  exchange:{v:a=>byId(SETS,a[0]),f:a=>exchange(a[0])},
  cx:{v:a=>byId(CARDS,a[0])&&(a[1]==='eur'||a[1]==='en'||skT(a[1])),f:a=>exchangeOne(a[0],a[1])},
  spin:{v:a=>typeof a[0]==='string'&&(own(BETN,a[0])||/^n([0-9]|[12][0-9]|3[0-6])$/.test(a[0]))&&isNum(a[1]),f:a=>toast('Kasyno jest zamknięte. W Mieście czeka Konkurs rzutów karnych.')},
  dice:{v:a=>isNum(a[0]),f:a=>toast('Kasyno jest zamknięte. W Mieście czeka Konkurs rzutów karnych.')},
  coin:{v:a=>(a[0]==='o'||a[0]==='r')&&isNum(a[1]),f:a=>toast('Kasyno jest zamknięte. W Mieście czeka Konkurs rzutów karnych.')},
  pen:{v:a=>isInt(a[0],0,5),f:a=>penShot(a[0])},
  ak:{v:a=>['n','p','d','s'].includes(a[0])&&(a[1]==null||isInt(a[1],0,4)),f:a=>akcja(a[0],a[1])},
  lab:{v:a=>Array.isArray(a[0])&&a[0].length===LAB_N&&new Set(a[0]).size===LAB_N&&a[0].every(x=>isInt(x,0,7))&&skT(a[1])&&isStr(a[2],10),f:a=>lab(a[0],a[1],a[2])},
  tcbuy:{v:a=>byId(TCARDS,a[0]),f:a=>tcBuy(a[0])},
  tcon:{v:a=>byId(TCARDS,a[0]),f:a=>tcToggle(a[0])},
  mspd:{f:()=>toast('Każdy mecz trwa 15 minut.')},
  found:{v:a=>!S.club&&cleanName(a[0],3)!==null,f:a=>found(cleanName(a[0],3))},
  mskip:{c:1,f:()=>toast('Mecz trwa 15 minut. Wynik będzie po ostatnim gwizdku.')},
  spar:{c:1,f:()=>toast('Sparing liczy teraz serwer, tym samym silnikiem co ligę. Odśwież stronę.')},
  stars:{c:1,f:()=>toast('Mecze z drużyną gwiazd są wyłączone. Losowanie karty klubowej wpada za każdą wygraną w lidze i pucharze.')},
  tx:{c:1,v:a=>isStr(a[0],12)&&/^[fptwo]:[\w-]{1,6}$|^a:[a-z]$/.test(a[0])&&(a[0][0]!=='a'||own(TAC,a[0].slice(2))),f:a=>{S.fsL=1;setTx(a[0])}},
  xi:{c:1,v:a=>isInt(a[0],0,10)&&isInt(a[1],-1,6),f:a=>setXi(a[0],a[1])},
  sub:{c:1,v:a=>isInt(a[0],0,10)&&isInt(a[1],0,6),f:a=>subIn(a[0],a[1])},
  signSp:{c:1,v:a=>isInt(a[0],0,2),f:a=>signSponsor(a[0])},
  stUp:{c:1,f:()=>stUp()},
  zgTrain:{c:1,f:()=>toast('Zgranie rośnie tylko przez granie meczów.')},
  squad:{c:1,f:()=>toast('Kadry nie da się już wzmocnić za pieniądze.')},
  donate:{c:1,v:a=>isNum(a[0]),f:a=>donate(a[0])},
  lineup:{c:1,v:a=>a[0]===null||(Array.isArray(a[0])&&a[0].length>=1&&a[0].length<=11&&a[0].every(x=>isInt(x,1,1e9))&&new Set(a[0]).size===a[0].length),f:a=>{ensureClub();S.fsL=1;S.club.lx=a[0]?a[0].slice():null;toast(a[0]?'Skład zapisany. W jedenastce wybranych graczy: '+a[0].length+'.':'Skład ustawia się teraz sam, według siły i formy.')}},
  matBuy:{c:1,v:a=>typeof a[0]==='string'&&Object.prototype.hasOwnProperty.call(MATS,a[0])&&isInt(a[1],1,1000),f:a=>matBuy(a[0],a[1])},
  kdraw:{c:1,v:a=>isInt(a[0],1,1000),f:a=>kcDraw(a[0])},
  kbuy:{c:1,v:a=>isInt(a[0],1,KBUY_MAX),f:a=>kcBuy(a[0])},
  kcrec:{c:1,v:a=>a[0]==='all'||isInt(a[0],1,KCARDS.length),f:a=>kcRecycle(a[0])},
  ksx:{c:1,v:a=>byId(KSETS,a[0]),f:a=>ksExchange(a[0])},
  bld:{c:1,v:a=>own(BLD,a[0]),f:a=>bldUp(a[0])},
  hue:{c:1,v:a=>HUES.includes(a[0]),f:a=>{S.club.hue=a[0]}},
  fboost:{c:1,f:()=>formBoost()},
  ccamp:{c:1,f:()=>clubCamp()},
  sqtUp:{c:1,f:()=>sqtUp()},
  spt:{c:1,v:a=>byId(SPT,a[0]),f:a=>sptClaim(a[0])},
  ren:{c:1,v:a=>cleanName(a[0],3)!==null,f:a=>clubRename(cleanName(a[0],3))},
  leave:{c:1,f:()=>leave()}
};
// To, co dzieje się samo z upływem czasu: kolejka treningów, nauka triku, koniec meczu, osiągnięcia
// Nagrody, które wpadają same: Pierwsze kroki i gwiazdki świąteczne. Wielu graczy nie zauważało, że trzeba je odebrać.
// Komunikaty zbierają się osobno i na końcu łączą z komunikatem akcji, bo strona pokazuje tylko ostatni.
function autoGive(){
  let n=0;const k=OUT.toasts.length,d=xmDay();fsSkip();if(fsDone()){fsClaim();n++}
  if(d>=0){const X=xmState();xmTasks(d).forEach((q,i)=>{if(!X.c.includes(i)&&XM_K[q[0]].v()>=q[1]){xmTask(i);n++}})}
  OUT.gave.push(...OUT.toasts.splice(k));return n;
}
function outToasts(){return OUT.gave.length?[...OUT.toasts,[OUT.toasts[OUT.toasts.length-1],...OUT.gave].filter(Boolean).join(' ')]:OUT.toasts}
// Droga do legendy: 30 poziomów na sezon (15 dni, tak jak liga i karty). XP wpada samo z tego, co gracz robi: SR_SRC to źródła z dziennym limitem, SR_Q zadania na cały sezon.
// Wszystko liczy się z dziennych liczników S.day, więc nie da się tego samego policzyć dwa razy. S.sr: x i b to suma z poprzednich dni, t i m to dzisiaj, g to odebrane poziomy.
const SR_XP=50,SR_LV=30,SR_QX=50;
const SR_SRC=[
  ['log','Wejście do gry','za każdy dzień',5,m=>5],
  ['tr','Trening','1 za 10 energii',30,m=>Math.floor(m.tr/10)],
  ['liga','Mecz ligowy','5, a za wygraną 10',20,m=>5*m.lm+5*m.lw],
  ['kd','Pojedynek na karty','2, a za wygrany 4',20,m=>2*m.kd+2*m.kdw],
  ['pvp','Pojedynek na triki','1, a za wygrany 2',20,m=>m.pvp+m.pvw],
  ['pen','Rzuty karne','1 za gola',5,m=>m.pen],
  ['ak','Rozegraj akcję','2 za akcję',10,m=>2*m.ak],
  ['wk','Praca','1 za 20 energii',10,m=>Math.floor(m.wk/20)]];
const SR_DAY=SR_SRC.reduce((a,x)=>a+x[3],0);
// Zadania na sezon: [licznik, cel, opis]. Każde daje SR_QX XP od razu po spełnieniu
const SR_Q=[['log',10,'Zagraj w 10 różnych dniach'],['ful',7,'Zrób pełny trening w 7 dniach'],['lm',20,'Rozegraj 20 meczów ligowych'],['lw',8,'Wygraj 8 meczów ligowych'],['kdw',20,'Wygraj 20 pojedynków na karty'],['pvw',35,'Wygraj 35 pojedynków na triki'],['pen',30,'Strzel 30 goli z rzutów karnych'],['akg',10,'Strzel 10 goli w Rozegraj akcję'],['wk',2000,'Przepracuj 2000 energii'],['lab',8,'Wykonaj 8 planów w Laboratorium']];
// Nagrody za poziomy, im wyżej, tym lepsze. en energia, e stawki w euro, t talent, n nici, c losowania kart, h i H podpowiedzi do triku, k pewna karta danej klasy
const SR_RW=[['en',20],['e',40],['t',3],['n',20],['c',1],['en',30],['e',80],['t',6],['h',3],['k',1],['en',50],['e',120],['t',10],['n',40],['c',3],['en',70],['e',180],['t',15],['H',1],['k',2],['en',100],['e',250],['t',22],['n',80],['c',5],['en',140],['e',350],['t',35],['c',7],['k',3]];
// Wygląd: S.fig to numer postaci (0–4), S.skin założony strój, S.skn zdobyte stroje, S.skA kiedy zdobyte. Zmienia tylko obrazek, na grę nie wpływa.
// Pionier jest dla każdego, kto gra w sezonie 1: trzy lekkie zadania, postęp w S.pio. Po końcu sezonu nie da się go już zdobyć.
const FIG_N=5,PIO=[{n:'Zrób 10 treningów',t:10},{n:'Przepracuj 40 energii',t:40},{n:'Oddaj 5 strzałów z rzutu karnego',t:5}];
function skHas(id){return typeof id==='string'&&Array.isArray(S.skn)&&S.skn.includes(id)}
function pioLive(){return cardSeason()<2&&!skHas('pionier')}
function pioV(i){return Math.min(PIO[i].t,Math.max(0,Math.floor(+(S.pio||[])[i]||0)))}
function pioAdd(i,n){
  if(!pioLive())return;if(!Array.isArray(S.pio))S.pio=[0,0,0];S.pio[i]=Math.min(PIO[i].t,pioV(i)+n);
  if(PIO.every((x,k)=>pioV(k)>=x.t)){(S.skn=S.skn||[]).push('pionier');(S.skA=S.skA||{}).pionier=now();delete S.pio;OUT.gave.push('Masz skina Pionier. Założysz go w Postaci, w zakładce Skiny.')}
}
function srDay(){const D=S.day,a=D.ak||{},n=x=>Math.max(0,+x||0);return {log:1,tr:n(D.done),ful:n(D.done)>=400?1:0,lm:n(D.lm),lw:n(D.lw),kd:n(D.kd),kdw:n(D.kdw),pvp:n(D.pvp),pvw:n(D.pvW),pen:n(D.penG),ak:n(a.n),akg:n(a.g),wk:n(D.wkE),lab:D.lab?1:0}}
function srPart(m,x){return Math.min(x[3],Math.max(0,x[4](m)))}
function srSum(k){const R=S.sr||{};return ((R.b||{})[k]||0)+((R.m||{})[k]||0)}
function srInfo(){
  const R=S.sr;if(!R)return null;const q=SR_Q.filter(x=>srSum(x[0])>=x[1]).length,x=R.x+R.t+q*SR_QX,l=Math.min(SR_LV,Math.floor(x/SR_XP)),rdy=[];for(let i=1;i<=l;i++)if(!R.g.includes(i))rdy.push(i);
  return {x,l,in:l>=SR_LV?SR_XP:x-l*SR_XP,rdy,q}}
function srNew(s){return {s,x:0,t:0,d:S.day.d,g:[],b:{},m:{}}}
function srSync(){
  const s=cardSeason();if(s<1)return 0;let R=S.sr,n=0;if(!R){R=S.sr=srNew(s);n=1}
  if(R.d!==S.day.d){R.x+=R.t;for(const k in R.m)R.b[k]=(R.b[k]||0)+R.m[k];R.t=0;R.m={};R.d=S.day.d;n=1}
  if(R.s<s){srEnd();R=S.sr=srNew(s);n=1}
  const M=srDay(),t=SR_SRC.reduce((a,x)=>a+srPart(M,x),0);if(t>R.t){R.t=t;n=1}for(const k in M)if(M[k]>(R.m[k]||0)){R.m[k]=M[k];n=1}
  return n}
function srTxt(r){const k=r[0],v=r[1];return k==='en'?'+'+v+' energii':k==='e'?fmt(Math.round(v*wage()/10)*10)+' €':k==='t'?'talent +'+v:k==='n'?v+' nici':k==='c'?pl(v,LOS)+(v===1?' karty':' kart'):k==='k'?'karta '+RAR_N[v]:k==='H'?'dobra liczba do triku':'podpowiedź do triku'}
// Pewna karta: najpierw taka, której gracz jeszcze nie ma
function srGive(l){
  const r=SR_RW[l-1],k=r[0],v=r[1];S.sr.g.push(l);
  if(k==='n'){nici();S.nici+=v;return srTxt(r)}
  if(k==='k'){const c=cardSure(v);if(l===SR_LV){S.srB=S.srB||[];if(!S.srB.includes(S.sr.s))S.srB.push(S.sr.s)}return srTxt(r)+': '+c.n}
  return ptTxt(ptGive(k,v,1))}
function srClaim(l){
  const I=srInfo();if(!I)return;const L=l?I.rdy.filter(x=>x===l):I.rdy;if(!L.length)return toast('Tu nie ma jeszcze nagrody do odebrania.');
  const T=L.map(srGive);toast((T.length>1?'Nagrody':'Nagroda')+' z Drogi do legendy: '+T.join(', ')+'.')}
// Koniec sezonu: nieodebrane nagrody wpadają same, a wynik zostaje w S.srL
function srEnd(){const I=srInfo(),s=S.sr.s;if(I.rdy.length)toast('Koniec sezonu, nagrody z Drogi do legendy: '+I.rdy.map(srGive).join(', ')+'.');S.srL={s,l:I.l}}
function advance(){
  let n=0;if(S.q.length)n+=processQueue();n+=processWork();n+=processTrick();n+=processPatch();
  if(matchLive()&&matchMin()>90){settleMatch();n++}
  if(S.club)n+=clubTick();
  if(S.form==null){form();n++}
  n+=kdvTick();n+=srSync();n+=pspPay();return n+checkAch()+autoGive();
}
// Stan gry w wersji dla przeglądarki. Bez szyfru trików, a w trakcie meczu tylko z tym, co już widać na boisku i z kilkoma minutami zapasu,
// żeby nikt nie podejrzał wyniku przed końcem i nie zmieniał pod niego taktyki
function pub(){
  const P=JSON.parse(JSON.stringify(S));delete P.trSeed;if(S.trSeed&&S.tr&&S.tr.lv){P.trN={};for(const id in S.tr.lv)if(S.tr.lv[id]>0)P.trN[id]=trKnown(id)}if(P.tf)delete P.tf.nx;const M=P.match;
  if(M&&!M.done){
    const cut=Math.min(90,Math.max(0,matchMin())+Math.max(3,Math.ceil(8000/minMs())+1));
    M.ev=M.ev.filter(e=>e.m<=cut&&(cut>=90||!/^Koniec meczu/.test(e.t)));M.cut=cut;
    M.st={zn:String((M.st&&M.st.zn)||'').slice(0,cut),pp:String((M.st&&M.st.pp)||'').slice(0,cut)};
    delete M.ga;delete M.gb;delete M.my;delete M.others;delete M.pen;
  }
  return P;
}
function sane(){
  const ok=x=>typeof x==='number'&&Number.isFinite(x),pos=x=>ok(x)&&x>=0;
  if(!pos(S.eur)||!pos(S.en)||!ok(S.pot))return false;
  if(S.fs!=null&&!pos(S.fs))return false;
  for(const k in SK)if(!pos(S.sk[k]))return false;
  for(const k in S.sk)if(!own(SK,k))return false;
  if(S.draws!=null&&!pos(S.draws))return false;
  if(S.donT!=null&&!pos(S.donT))return false;
  if(S.ep!=null&&(typeof S.ep!=='object'||!pos(S.ep.n)||S.ep.n>EPK_MAX))return false;
  if(S.bank&&!pos(S.bank.amt))return false;
  if(S.club){const K=S.club;if(!ok(K.q)||(K.budget!=null&&(!pos(K.budget)||!pos(K.fans)||!ok(K.zg)))||(K.kd!=null&&!pos(K.kd))||(K.kp!=null&&!pos(K.kp))||(K.mats&&Object.keys(MATS).some(t=>K.mats[t]!=null&&!pos(K.mats[t]))))return false}
  return true;
}
// Jedno żądanie gracza. state to zapis z bazy (albo null, gdy gracz nie ma jeszcze piłkarza), t to czas serwera.
// Zwraca nowy zapis do bazy (state), wersję dla przeglądarki (view), komunikaty i informację, czy trzeba zapisać.
function serve(state,act,args,t){
  clockAt=t;OUT.toasts=[];OUT.gave=[];OUT.nav=null;cardSel=null;casRes=null;penRes=null;akRes=null;kLast=null;kSel=null;lastDraw=[];
  const fail=m=>({ok:false,err:m});
  if(typeof act!=='string'||!Array.isArray(args)||args.length>4)return fail('Nieprawidłowe żądanie.');
  if(act==='create'){
    if(state)return fail('Masz już piłkarza.');
    const n=cleanName(args[0],2);if(n===null)return fail('Imię i nazwisko: od 2 do 24 znaków, litery, cyfry, spacja, kropka, myślnik.');
    // Kraju nie wybiera się przy zakładaniu konta: kadrę na Puchar Świata przydziela baza (nt_tick) i to ona wpisuje S.nat
    if(!own(POS,args[1]))return fail('Wybierz pozycję.');
    newPlayer(n,args[1]);if(isInt(args[2],1,FIG_N-1))S.fig=args[2];ensureCareer();ensureClub();trSeed();trStart();checkAch(true);toast('Witaj w grze. Startowy talent: '+S.pot);
    return {ok:true,state:S,view:pub(),card:pubCard(),toasts:OUT.toasts,nav:null,fx:{},changed:true};
  }
  if(!state)return {ok:true,state:null,view:null,toasts:[],nav:null,fx:{},changed:false};
  S=state;ensurePot();ensureCareer();ensureTrain();ensureClub();trSeed();trStart();
  let ch=advance();if(kit0Back())ch=1;
  if(act!=='sync'){
    if(!own(ACT,act))return fail('Nieznana akcja.');
    const A=ACT[act];
    if(A.c&&!(S.club&&S.lg))return fail('Najpierw załóż klub.');
    if(A.v&&!A.v(args))return fail('Nieprawidłowe dane akcji.');
    if(A.ld)lastDraw=(S.ld||[]).map(x=>({c:CARDS.find(c=>c.id===x.c),isNew:!!x.n,rr:x.r?1:0,up:x.u?1:0})).filter(x=>x.c);
    A.f(args);ch=1;advance();
    if(A.ld)S.ld=lastDraw.slice(-25).map(x=>({c:x.c.id,n:x.isNew?1:0,...(x.rr?{r:1}:{}),...(x.up?{u:1}:{})}));
  }
  if(!sane())return fail('Akcja dała nieprawidłowy stan gry i została cofnięta.');
  const fx={};if(cardSel!=null)fx.cardSel=cardSel;if(casRes)fx.casRes=casRes;if(penRes)fx.penRes=penRes;if(akRes)fx.akRes=akRes;if(kLast){fx.kLast=kLast.map(x=>({c:x.c.no,n:x.isNew?1:0}));fx.kSel=kSel}
  if(own(ACT,act)&&ACT[act].ld)fx.ld=S.ld||[];
  return {ok:true,state:S,view:pub(),card:pubCard(),toasts:outToasts(),nav:OUT.nav,fx,changed:!!ch};
}
if(typeof globalThis.JEDENASTKA_SERVER==='object'&&globalThis.JEDENASTKA_SERVER)Object.assign(globalThis.JEDENASTKA_SERVER,{serve,pvp:pvpServe,CORE_V});
