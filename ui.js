// Jedenastka: widoki i obsługa ekranu. Zasady gry są w core.js, a każdą akcję gracza wykonuje serwer.
let nkLg='',tab='statystyki',toastT,askLeave=false,askReset=false,trainTab='z',cityTab=null,fGive='',fWant='',clubTab='g',szTab='s',shopAll=false,jobSel=-1,topTab='um',findQ='',karTab='m',casTab='r',profSel=null,profBack='z',clubSel=0,trSel=null,kkTab='n',szFilter='',szAsk='',shopCat='ko',shopPg=null,shopSkBy={},coachAll=false,nkTab='z',nkQ='',nkF='a',evPg=0,evF='';const EV_PER=8;
function showToast(m){if(typeof m==='string')m=m.replace('Załóż go w Szatni.','Załóż go w Postaci, w zakładce Skiny.');const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),Math.max(3500,Math.min(9000,String(m).length*62)))}
// Znaki na flagach, bez których kraj łatwo pomylić z innym (Chorwacja i Holandia, Meksyk i Włochy, Senegal i Mali)
const flSun=(x,y,r,R,c)=>`<g fill="${c}"><circle cx="${x}" cy="${y}" r="${r}"/><path d="${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,p=(q,b)=>(x+q*Math.cos(b)).toFixed(2)+' '+(y+q*Math.sin(b)).toFixed(2);return 'M'+p(r,a-.17)+'L'+p(R,a)+'L'+p(r,a+.17)+'z'}).join('')}"/></g>`;
const FLX={
  HR:`<path fill="#fff" d="M11.5 5h7v7q0 3.500-3.500 4.500q-3.500-1-3.500-4.500z"/><path fill="#e3000f" d="${[0,1,2,3,4].map(y=>[0,1,2,3,4].filter(x=>(x+y)%2===0&&!(y===4&&x%4===0)).map(x=>'M'+(11.5+x*1.4).toFixed(1)+' '+(5+y*2.1).toFixed(1)+'h1.4v2.1h-1.4z').join('')).join('')}"/><path fill="none" stroke="#e3000f" stroke-width=".5" d="M11.5 5h7v7q0 3.500-3.500 4.500q-3.500-1-3.500-4.500z"/><path fill="#171796" d="m11.500 4.800-.3-1.700 1.500.7.900-1.200 1.400.9 1.400-.9.9 1.200 1.500-.7-.3 1.700z"/>`,
  SN:'<path fill="#00853f" d="m15 6.600 .9 2.500 2.600.05-2.100 1.600.8 2.550L15 11.800l-2.200 1.500.8-2.550-2.100-1.600 2.600-.05z"/>',
  MX:'<g fill="none" stroke-linecap="round"><path stroke="#3f7d3a" stroke-width="1" d="M12.700 11.200q2.300 2.600 4.600 0"/><path stroke="#7a4a21" stroke-width="1.500" d="M13.300 10.200q.4-2.900 2.300-2.700q1.600.4.9 2.600"/></g><circle cx="14.900" cy="7.700" r=".75" fill="#7a4a21"/>',
  ES:'<path fill="#aa151b" d="M7.200 7.700h4.200v3.100q0 1.700-2.100 2.200q-2.100-.5-2.100-2.200z"/><path fill="#f7e2a0" d="M9.300 7.700h2.100v2.500H9.300zM7.200 10.200h2.100v2.700q-2.100-.5-2.100-2.100z"/><path fill="#8a5a12" d="M7.300 7.300l.2-1 1 .4.8-.7.8.7 1-.4.2 1z"/>',
  PT:'<circle cx="12" cy="10" r="4.200" fill="none" stroke="#ffdf3c" stroke-width="1.100"/><path fill="#fff" stroke="#d3101a" stroke-width=".9" d="M9.900 7.600h4.200v2.900q0 1.700-2.100 2.300q-2.100-.6-2.100-2.300z"/><path fill="#1c3f94" d="M11.500 8.600h1v1h-1zM10.600 9.700h1v1h-1zM12.400 9.700h1v1h-1zM11.500 10.700h1v1h-1z"/>',
  AR:flSun(15,10,1.7,3,'#f6b40e'),UY:'<path fill="#fff" d="M0 0h11.200v11.110H0z"/>'+flSun(5.5,5.5,1.9,3.8,'#f0b323'),
  US:'<g fill="#fff">'+[1.7,4.2,6.7,9.2].map((y,j)=>(j%2?[2.4,4.8,7.2,9.6]:[1.2,3.6,6,8.4,10.8]).map(x=>`<circle cx="${x}" cy="${y}" r=".5"/>`).join('')).join('')+'</g>'};
function flag(code){
  const n=NAT[code];if(!n)return '';const [,t,c,r,k]=n;let s='';
  if(t==='h'||t==='v'){const w=r||c.map(()=>1),sum=w.reduce((a,b)=>a+b,0);let o=0;
    c.forEach((col,i)=>{const len=w[i]/sum*(t==='h'?20:30);s+=t==='h'?`<rect x="0" y="${o}" width="30" height="${len+.05}" fill="${col}"/>`:`<rect x="${o}" y="0" width="${len+.05}" height="20" fill="${col}"/>`;o+=len});
    if(k)s+=`<rect width="${k[1]}" height="${k[2]}" fill="${k[0]}"/>`}
  else if(t==='n')s=`<rect width="30" height="20" fill="${c[0]}"/><rect x="8" width="5" height="20" fill="${c[1]}"/><rect y="7.5" width="30" height="5" fill="${c[1]}"/>`+(c[2]?`<rect x="9.25" width="2.5" height="20" fill="${c[2]}"/><rect y="8.75" width="30" height="2.5" fill="${c[2]}"/>`:'');
  else if(t==='x')s=`<rect width="30" height="20" fill="${c[0]}"/><rect x="13" width="4" height="20" fill="${c[1]}"/><rect y="8" width="30" height="4" fill="${c[1]}"/>`;
  else if(t==='sw')s=`<rect width="30" height="20" fill="${c[0]}"/><rect x="13" y="4" width="4" height="12" fill="${c[1]}"/><rect x="9" y="8" width="12" height="4" fill="${c[1]}"/>`;
  else if(t==='d')s=`<rect width="30" height="20" fill="${c[0]}"/><circle cx="15" cy="10" r="6" fill="${c[1]}"/>`;
  else if(t==='sal')s=`<rect width="30" height="20" fill="${c[0]}"/><path d="M0 0 30 20M30 0 0 20" stroke="${c[1]}" stroke-width="3.4"/>`;
  else if(t==='cz')s=`<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#d7141a"/><path d="M0 0 15 10 0 20z" fill="#11457e"/>`;
  else if(t==='br')s=`<rect width="30" height="20" fill="#009c3b"/><path d="M15 2.5 27 10 15 17.5 3 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.3" fill="#002776"/>`;
  else if(t==='tr')s=`<rect width="30" height="20" fill="#e30a17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.4" cy="10" r="4" fill="#e30a17"/>`;
  return `<svg class="flag" viewBox="0 0 30 20" role="img" aria-label="${n[0]}">${s}${FLX[code]||''}<rect x=".4" y=".4" width="29.2" height="19.2" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/></svg>`;
}
const CITY=[['akcja','Rozegraj akcję'],['lab','Laboratorium formy'],['karty','Karty'],['praca','Praca'],['karne','Rzuty karne'],['pojedynek','Pojedynek na triki'],['gwiazdy','Pojedynki z gwiazdami'],['sklep','Sklep'],['fabryka','Fabryka'],['dom','Dom i majątek'],['bank','Bank'],['rynek','Rynek transferowy'],['szpital','Szpital',1]];
const ICON={
  praca:'<rect x="3" y="8" width="18" height="11"/><path d="M9 8V5h6v3" fill="none" stroke="currentColor" stroke-width="2"/>',
  sklep:'<path d="M5 9h14l-1.5 11h-11z"/><path d="M9 9V7a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2"/>',
  bank:'<path d="M12 3 3 8v2h18V8z"/><rect x="5" y="11" width="2.5" height="7"/><rect x="10.75" y="11" width="2.5" height="7"/><rect x="16.5" y="11" width="2.5" height="7"/><rect x="3" y="19" width="18" height="2"/>',
  fabryka:'<path d="M3 21V10l6 4v-4l6 4V5h4v16z"/>',
  pojedynek:'<circle cx="9" cy="14" r="6"/><path d="M18 3l1.2 2.800L22 7l-2.800 1.2L18 11l-1.2-2.800L14 7l2.800-1.2z"/>',
  stadion:'<ellipse cx="12" cy="13" rx="9" ry="5.5" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="12" cy="13" rx="4" ry="2"/>',
  gwiazdy:'<path d="m12 2 3 6.500 7 .800-5.200 4.800 1.500 7L12 17.500 5.700 21.100l1.500-7L2 9.300l7-.800z"/>',
  karty:'<rect x="4" y="5" width="10" height="14" rx="1.5"/><rect x="10" y="7" width="10" height="14" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/>',
  szpital:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  ranking:'<rect x="3" y="13" width="4" height="8"/><rect x="10" y="8" width="4" height="13"/><rect x="17" y="3" width="4" height="18"/>',
  skaut:'<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14.5 14.5 21 21" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  dom:'<path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/>',
  karne:'<path d="M3 19V6h18v13h-2.200V8.200H5.200V19z"/><circle cx="12" cy="15.500" r="2.600"/>',
  kasyno:'<path fill-rule="evenodd" d="M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm2.5 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-3.5 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-3.5 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>',
  rynek:'<path d="M4 8h14l-3-3M20 16H6l3 3" fill="none" stroke="currentColor" stroke-width="2.4"/>'};
const CREATE_HTML=document.querySelector('#view').innerHTML;
const $=s=>document.querySelector(s);
// Pojedynki na triki: gracze online, mój zestaw, sparing z AI, ranking tygodnia i historia
let PVP=null,pvpAt=0,pvpTry=0,pvpTab='g';
function pvpFetch(){if(Date.now()-pvpTry<15000)return;pvpTry=Date.now();setTimeout(()=>srv('pvpInfo'),0)}
function trName(id){const t=TRICKS.find(x=>x[0]===id);return t?t[1]:'brak triku'}
// Każdy trik ma własną ikonę (img/triki)
// Odznaki za triki: brązowa od 4. poziomu, srebrna od 7., złota za 10. Grafika właściciela, tnie ją build/odznaki/tnij.py
const TRO=[['brązowa',4],['srebrna',7],['złota',10]],trOdT=l=>l>=10?3:l>=7?2:l>=4?1:0;
const trOdI=(t,x)=>`<img class="tro" src="img/triki/o${t}.webp"${x?'':` alt="${TRO[t-1][0]} odznaka" title="${TRO[t-1][0]} odznaka"`}${x?' alt=""':''} loading="lazy" decoding="sync">`;
// Odznaki typera: liczby [1. miejsce, 2. miejsce, 3. miejsce, Strzał tygodnia] z bazy
const TPO=[['1','Złoty typer','1. miejsce tygodnia'],['2','Srebrny typer','2. miejsce tygodnia'],['3','Brązowy typer','3. miejsce tygodnia'],['0','Strzał tygodnia','najtrudniejszy trafiony typ']],tpoI=i=>`<img class="tro tpo" src="img/typer/t${TPO[i][0]}.webp" alt="" loading="lazy" decoding="sync">`,tpoC=a=>[0,1,2,3].map(i=>Array.isArray(a)?Math.max(0,Math.min(9999,Math.floor(+a[i]||0))):0);
const trOdN=lv=>{const o=[0,0,0];for(const k in lv||{})if(trOdT(+lv[k]))o[trOdT(+lv[k])-1]++;return o};
function trPic(id){return TRICKS.some(x=>x[0]===id)?`img/triki/${id}.webp`:'img/trening/tryb/triki.webp'}
// Jedna runda to jeden wiersz: mój trik, wynik, trik rywala
function roundsHtml(rs,me){return `<div class="rnds">${(rs||[]).map(x=>{const ok=me?x.ok:!x.ok,my=me?[x.a,x.al]:[x.b,x.bl],his=me?[x.b,x.bl]:[x.a,x.al],adv=me?x.adv:-x.adv,ad='<small>przewaga rodzaju</small>';return `<div class="rnd ${ok?'ok':'no'}"><b><span>${my[0]?trName(my[0]):'bez triku'} <em class="num">${my[1]||0}</em></span>${adv>0?ad:''}</b><i>${ok?'wygrana':'przegrana'}</i><b><span><em class="num">${his[1]||0}</em> ${his[0]?trName(his[0]):'bez triku'}</span>${adv<0?ad:''}</b></div>`}).join('')}</div>`}
let pvpHist=-1,tfSeen='';
// Rodzaj triku: kolor i to, co bije
const TGC={o:'o',r:'r',d:'d'},TGB={o:'rozegranie',r:'defensywny',d:'ofensywny'};
function tfTile(x,o){const k=trGrp(x.id),t=o.act?'button':'div';return `<${t}${o.act?` type="button" data-act="tfPlay" data-id="${o.i}" aria-label="${trName(x.id)}, ${TGN[k]}, poziom ${x.l}, bije ${TGB[k]}"`:''} class="tft g${TGC[k]}${o.cls?' '+o.cls:''}"><i aria-hidden="true"><img src="${trPic(x.id)}" alt="" width="96" height="96"></i><b>${trName(x.id)}</b><em>${TGN[k]}</em><span>poziom <strong class="num">${x.l}</strong></span>${o.beat?`<small>bije ${TGB[k]}</small>`:''}${o.tag?`<u>${o.tag}</u>`:''}</${t}>`}
// Wynik rundy: dwa triki, punkty i powód
function tfLine(x,n,an){const p=(id,l,s,w)=>`<div class="${w?'w':''}"><img src="${trPic(id)}" alt=""><p><b class="num">${s==null?'':s}</b><span>${trName(id)} ${l}</span></p></div>`;return `<div class="tfl ${x.ok?'ok':'no'}${an?' an':''}" role="status">${p(x.a,x.al,x.sa,x.ok)}<strong>${x.ok?'Runda dla Ciebie':'Runda dla: '+esc(n)}${x.adv?`<small>${x.adv>0?'Twój trik bije jego':'jego trik bije Twój'}</small>`:''}</strong>${p(x.b,x.bl,x.sb,!x.ok)}</div>`}
function tfFight(F){
  const w=F.r.filter(x=>x.ok).length,l=F.r.length-w,ui=F.r.map(x=>x.i),uj=F.r.map(x=>x.j),key=F.id+F.n+F.r.length,an=key!==tfSeen,last=F.r[F.r.length-1];if(an)setTimeout(()=>{tfSeen=key},700);
  const tl=F.op[F.tl],sure=F.r.length===2,k=tl&&trGrp(tl.id),ans=k&&Object.keys(TBEAT).find(q=>TBEAT[q]===k);
  return `<section class="trday tfw"><div class="kdh"><b>Ty</b><strong class="num">${w}:${l}</strong><b>${esc(F.n)}</b></div>${last?tfLine(last,F.n,an):''}
  ${tl?`<div class="tfs"><b>Runda ${F.r.length+1}.</b> ${sure?'Rywalowi został tylko':'Rywal szykuje się do'}: <em class="g${TGC[k]}">${trName(tl.id)}, ${TGN[k]}</em>${sure?'.':'. To może być zmyłka.'} <span>Na to działa trik: ${TGN[ans]}.</span></div>`:''}
  <h3 class="kdo">Wybierz swój trik</h3><div class="tfr">${F.me.map((x,i)=>ui.includes(i)?tfTile(x,{cls:'used'}):tfTile(x,{act:1,i,beat:1})).join('')}</div>
  <h3 class="kdo">Triki rywala</h3><div class="tfr op">${F.op.map((x,i)=>tfTile(x,{cls:uj.includes(i)?'used':i===F.tl?'tell':'',tag:!uj.includes(i)&&i===F.tl?(sure?'zagra ten':'szykuje się'):''})).join('')}</div></section>`}
function ptList(){return `<div class="kdlt"><h3>Za każdą wygraną losujesz jedną z nagród</h3><ul>${PT_LOT.map(l=>`<li class="${l[0]<=4?'big':''}"><b>${l[1]==='e'?fmt(Math.round(l[2]*wage()/10)*10)+' €':ptTxt({k:l[1],v:l[2]})}</b><span>szansa ${l[0]}%</span></li>`).join('')}</ul></div>`}
// Bonus dnia: pasek wygranych z progami
function ptDay(){const n=S.day.pvW||0,mx=PT_DAY[PT_DAY.length-1][0];return `<div class="tfd"><b>Bonus dnia</b><span class="bar"><i style="width:${Math.min(100,100*n/mx)}%"></i></span>${PT_DAY.map(b=>`<span class="${n>=b[0]?'on':''}">${n>=b[0]?'odebrane':pl(b[0],['wygrana','wygrane','wygranych'])}: ${ptTxt({k:b[1],v:b[2]})}</span>`).join('')}</div>`}
// Pojedynki na triki: Graj, Zestaw, Sparing, Ranking i Historia. Trwająca walka (S.tf) zajmuje cały ekran
function pvpView(back){
  ensureTrain();if(!PVP||Date.now()-pvpAt>60000)pvpFetch();
  const P=PVP||{players:[],rank:[],hist:[],me:null,prev:null},D=S.day,left=Math.max(0,PVP_DAY-(D.pvp||0)),sleft=Math.max(0,DUELS-(D.duels||0)),set=mySet(),pow=setPow(set),e=energy(),known=TRICKS.filter(t=>trLvl(t[0])>0).sort((a,b)=>trLvl(b[0])-trLvl(a[0])),W=S.pvp||{},K=S.tf;
  const claim=P.prev&&S.pvpClaimed!==P.prevWk,t=K?(K.sp!=null?'s':'g'):['z','s','r','h'].includes(pvpTab)?pvpTab:'g';
  const tabs=`<div class="jobbar">${back}<nav class="toptabs ptt5" aria-label="Pojedynki na triki">${[['g','Graj'],['z','Zestaw'],['s','Sparing'],['r','Ranking'],['h','Historia']].map(x=>`<button type="button" data-act="pvptab" data-id="${x[0]}" aria-pressed="${t===x[0]}" ${K&&x[0]!==t?'disabled':''}>${x[1]}${x[0]==='r'&&claim?'<i class="trdot" role="img" aria-label="nagroda czeka"></i>':''}</button>`).join('')}</nav></div>`;
  const how=clHow,en=n=>`<span class="sken"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg><em class="num">${n}</em></span>`;
  const slot=x=>`<div class="dsl"><i class="jobic" aria-hidden="true"><img src="${trPic(x.id)}" alt="" loading="lazy"></i><b>${trName(x.id)}</b><span>poziom ${x.l}</span><span>${TGN[trGrp(x.id)]}</span></div>`;
  const end=(L,txt)=>`<section class="trday tfw tfe"><div class="kdh"><b>Ty</b><strong class="num">${L.w!=null?L.w+':'+L.l:''}</strong><b>${esc(L.n)}</b></div>${(L.rounds||[]).map(x=>tfLine(x,L.n)).join('')}<div class="pnres ${L.win?'win':'loss'}"><b>${L.win?'Wygrany pojedynek':'Przegrany pojedynek'}</b><span>${txt}</span></div>`;
  const rules=how('Jak grać',`<p class="note">Każdy ma trzy triki, a każdy trik gra tylko raz. Wygrywa, kto pierwszy ma dwie rundy.</p><p class="note">Ofensywny bije rozegranie, rozegranie bije defensywny, a defensywny bije ofensywny. Taka przewaga daje ${TR_ADV} punktów, poziom triku 10 punktów, a szczęście od 0 do ${TR_LUCK}. Dobry wybór pokona więc rywala lepszego o poziom, ale nie o trzy.</p><p class="note">Przed każdą rundą widzisz, do czego szykuje się rywal. W ${Math.round(TR_TELL*10)} przypadkach na 10 to prawda, w pozostałych zmyłka. W ostatniej rundzie wiesz to na pewno.</p><p class="note">Rywal nie musi być w grze, broni się swoim zestawem i dostaje punkt za udaną obronę. Dziennie masz ${PVP_DAY} pojedynków, każdy z innym graczem, i nie kosztują energii.</p>`);
  let body;
  if(K)body=tfFight(K);
  else if(t==='z'){
    const sel=i=>`<div class="dsl"><i class="jobic" aria-hidden="true"><img src="${trPic(set[i]&&set[i].id)}" alt=""></i><label for="f-ds-${i}">${i+1}. trik</label><select id="f-ds-${i}">${known.map(x=>`<option value="${x[0]}" ${set[i]&&set[i].id===x[0]?'selected':''}>${x[1]} · poz. ${trLvl(x[0])} · ${TGN[trGrp(x[0])]}</option>`).join('')}</select></div>`;
    body=`<section class="panel jobm"><div class="in"><div class="jobh"><div><h2>Mój zestaw</h2><p>siła ${pow}</p></div></div><form id="dsetform"><div class="dslots">${sel(0)}${sel(1)}${sel(2)}</div><button class="btn big" type="submit">Zapisz zestaw</button></form><p class="tdn">Tym zestawem grasz i bronisz się, także gdy Cię nie ma. Najbezpieczniej mieć po jednym triku z każdego rodzaju.</p></div></section>
    <section class="panel jobx"><h2>Co bije co</h2><div class="in"><div class="kvl"><div class="kv"><span>Ofensywny</span><b>bije rozegranie</b></div><div class="kv"><span>Rozegranie</span><b>bije defensywny</b></div><div class="kv"><span>Defensywny</span><b>bije ofensywny</b></div></div><p class="tdn">Wyższy poziom triku to łatwiejsze rundy i um do umiejętności.</p><button class="lnk" type="button" data-act="gotrik">Ucz się trików (${known.length} z ${TRICKS.length})</button></div></section>`;
  }else if(t==='s'){
    const L=S.duel;
    body=`${L&&L.t?end(L,L.win?'+'+fmt(L.e)+' €'+(L.p?', talent +'+L.p:'')+(L.card?' i losowanie karty':''):'Spróbuj innej kolejności')+'</section>':''}
    <div class="span trmin"><div class="dgrid">${RIVALS.map((r,i)=>{const why=!sleft?'wykorzystane na dziś':e<DUEL_EN?'za mało energii':'',tal=duelPot(r);return `<div class="dcard${why?' off':''}"><h3>${r.n}<span>siła ${r.pow}</span></h3><div class="dslots">${r.set.map(slot).join('')}</div><div class="dfoot">${why?`<span>${why}</span>`:`<button type="button" class="skbt" data-act="duel" data-id="${i}" aria-label="Sparing: ${r.n}, ${DUEL_EN} energii">Zagraj${en(DUEL_EN)}</button><span>${fmt(duelPrize(r))} €${tal?' · talent +'+tal:''}</span>`}</div></div>`}).join('')}</div>
    ${how('Jak działa sparing',`<p class="note">Trening z komputerem na tych samych zasadach, ale rywala wybierasz sam. Dziś zostało ${sleft} z ${DUELS}, a Twój zestaw ma siłę ${pow}.</p><p class="note">Nagrody są mniejsze niż z graczami i nie ma punktów do rankingu. Talent dostajesz tylko za rywala, który ma co najmniej 60% Twojej siły.</p>`)}</div>`;
  }else if(t==='r'){
    const pz=i=>pvpRankText(pvpRank(i+1,99)),end=(7-((new Date(now()).getDay()+6)%7))-1;
    body=`${P.prev&&claim?`<section class="trday span"><div class="tdcamp"><span><b>Zeszły tydzień: ${P.prev.rank}. miejsce</b> ${P.prev.pts} pkt, nagroda czeka</span><button type="button" class="tdb" data-act="pvpClaim">Odbierz nagrodę</button></div></section>`:''}
    <section class="trday span"><div class="tdh"><b>Ranking tygodnia</b><span>nowy od poniedziałku</span></div>${rkBoard(P,{pz,end,wait:!PVP})}
    <div class="rkz"><b>Nagrody niżej</b><span>Miejsca 4–10: <em>${pz(3)}</em></span><span>Każdy z punktami: <em>${pvpRankText(pvpRank(11,1))}</em></span></div>
    <p class="tdn">Do nagrody potrzebne minimum punktów: ${PVP_MIN[0]} za 1. miejsce, ${PVP_MIN[1]} za 2. i 3., ${PVP_MIN[2]} za miejsca od 4. do 10.${P.prev&&!claim?` Zeszły tydzień: ${P.prev.rank}. miejsce, nagroda odebrana.`:''}</p></section>
    <div class="span trmin">${how('Jak działa ranking','<p class="note">Za wygrany pojedynek dostajesz od 1 do 6 punktów, więcej za mocniejszego rywala, a za udaną obronę 1 punkt. Ranking zeruje się w poniedziałek. Nagrodę za zakończony tydzień odbierasz tutaj w następnym.</p>')}</div>`;
  }else if(t==='h'){
    const day=x=>new Date(x).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
    body=`<section class="trday span"><div class="tdh"><b>Ostatnie pojedynki</b><span>wygrane ${W.w||0} · przegrane ${W.l||0}</span></div>
    ${P.hist.length?P.hist.map((h,i)=>{const won=h.mine?h.win:!h.win,pts=h.mine?h.pa:h.pd,op=pvpHist===i;return `<div class="dhr"><button type="button" class="dhb" data-act="pvphist" data-id="${i}" aria-expanded="${op}"><b>${esc(h.n)}</b><span class="${won?'dok':'dno'}">${won?(h.mine?'wygrana':'udana obrona')+' · +'+pts+' pkt':h.mine?'przegrana':'nieudana obrona'}</span><small>${h.mine?'Ty zacząłeś':'rywal zaczął'} · ${day(h.at)}</small></button>${op?`<div class="dhx">${roundsHtml(h.rounds,h.mine)}</div>`:''}</div>`}).join(''):`<p class="tdn">${PVP?'Nie masz jeszcze żadnego pojedynku z graczem.':'Wczytuję historię…'}</p>`}</section>`;
  }else{
    const T=D.pvpT||{},L=S.pvpLast,free=P.players.filter(p=>!T[String(p.id).slice(0,12)]).length;
    body=`${L&&L.rw!==undefined?end(L,L.win?'+'+L.pa+' pkt do rankingu':'Rywal dostaje punkt za obronę')+(L.rw?`<p class="kdrw${L.rw.big?' big':''}"><small>${L.rw.big?'Rzadka nagroda':'Wylosowana nagroda'}</small><b>${ptTxt(L.rw)}</b></p>`:'')+(L.bn?`<p class="kdrw big"><small>Bonus dnia za ${pl(L.bn.n,['wygraną','wygrane','wygranych'])}</small><b>${ptTxt(L.bn)}</b></p>`:'')+(L.rw&&L.rw.id?'<p class="tdn"><button class="lnk" type="button" data-act="gotrik">Ucz się triku, liczby są już zaznaczone</button></p>':'')+'</section>':''}
    <section class="trday kdlo"><div class="kst jobn dst">${clSt(left+' z '+PVP_DAY,'Zostało na dziś')}${clSt(pow,'Siła Twojego zestawu')}${clSt(P.me?P.me.r+'.':'–','Miejsce w tygodniu'+(P.me?', '+P.me.pts+' pkt':''))}${clSt(W.s||0,'Wygrane z rzędu'+(W.best?', rekord '+W.best:''))}</div>
    ${!left?'<p class="tdn"><b>Na dziś koniec.</b> Nowe pojedynki po północy.</p>':free||!PVP?`<b>${L?'Kolejny pojedynek':'Zagraj pojedynek'}</b><p>Rywala losuje gra, z graczy o podobnej sile. Pojedynek nie kosztuje energii.</p><button type="button" class="tdb" data-act="pvp" data-id="los" ${PVP?'':'disabled'}>Losuj rywala</button>`:`<p class="tdn">${P.players.length?'Dziś grałeś już ze wszystkimi. Wróć jutro.':'Teraz nie ma dla Ciebie rywala. Zajrzyj później.'}</p>`}${ptDay()}${ptList()}</section>`;
  }
  return `<div class="trv3 jobv pvpv">${tabs}${t==='g'||K?`<div class="trmin">${body}</div><div class="trmin">${rules}</div>`:`<div class="cols">${body}</div>`}</div>`;
}
// Wspólny ranking pojedynków (karty i triki): liczby gracza, podium z medalami i lista z paskiem punktów.
// o: bd odznaka przy nazwie, pz nagroda za miejsce, end ile dni do końca, wait czy dane się jeszcze wczytują
function rkBil(r){const l=r.f-r.w;return r.f?`${r.w} ${r.w===1?'wygrana':r.w%10>1&&r.w%10<5&&(r.w%100<10||r.w%100>20)?'wygrane':'wygranych'} z ${r.f}, ${Math.round(100*r.w/r.f)}%`:'tylko obrona'}
function rkBoard(P,o){
  const id=P.me&&P.me.id,L=P.rank.map(r=>({...r,pid:r.id,me:r.id===id?1:0})),M=P.me,up=M&&M.r>1&&L[M.r-2],mx=Math.max(1,L[0]?L[0].pts:1),bd=r=>o.bd?o.bd(r):'';topAvLoad(L.slice(0,20));
  const pod=i=>{const r=L[i];return `<div class="rkp p${i+1}${r&&r.me?' me':''}${r?'':' free'}"><i class="rkm" role="img" aria-label="${i+1}. miejsce"><img src="img/medale/l${i+1}.webp" alt=""><b class="num">${i+1}</b></i>${r?`<span class="rkav">${topAv(r)}</span><h3>${topWho(r)}</h3><strong class="num">${fmt(r.pts)}<small> pkt</small></strong><span class="rkb">${bd(r)}${rkBil(r)}</span>`:`<h3>Miejsce czeka</h3><span class="rkb">zagraj i je zajmij</span>`}${o.pz?`<em>${o.pz(i)}</em>`:''}</div>`};
  const row=r=>`<li class="${r.me?'me':''}"><b class="num">${r.r}</b><span class="rkav">${topAv(r)}</span><div><span class="rkn">${bd(r)}${topWho(r)}</span><small>${rkBil(r)}</small></div><i class="rkl" aria-hidden="true"><u style="width:${Math.max(2,Math.round(100*r.pts/mx))}%"></u></i><strong class="num">${fmt(r.pts)}<small> pkt</small></strong></li>`;
  return `<div class="kst jobn dst rkst">${clSt(M?M.r+'.':'–','Twoje miejsce')}${clSt(M?fmt(M.pts):0,'Twoje punkty')}${clSt(up?up.pts-M.pts+1:'–',up?'Punkty do '+up.r+'. miejsca':M&&M.r===1?'Prowadzisz':'Zagraj, żeby wejść')}${clSt(o.end<1?'dziś':o.end,o.end<1?'Koniec o północy':o.end===1?'Dzień do końca':'Dni do końca')}</div>
  ${o.wait?'<p class="tdn">Wczytuję ranking…</p>':`<div class="rkpd">${pod(0)}${pod(1)}${pod(2)}</div>${L.length>3?`<ol class="rkls">${L.slice(3).map(row).join('')}</ol>`:''}${M&&!L.some(r=>r.me)?`<ol class="rkls">${row({...M,n:S.name,pid:M.id,me:1})}</ol>`:''}`}`}
// Pojedynki na karty: Graj, Talia, Ranking, Historia. Trwający pojedynek (S.kd) zajmuje całą zakładkę Graj
let KD=null,kdAt=0,kdTry=0,kdTab='g',kdPick=null;const dvRw=w=>'talent +'+w.pot+', '+pl(w.los,LOS)+(w.los===1?' karty':' kart')+(w.card?' i pewna karta '+RAR_N[w.card]:'');
function kdFetch(){if(Date.now()-kdTry<15000)return;kdTry=Date.now();setTimeout(()=>srv('kdInfo'),0)}
function kdInf(id){const j=KD_JUN.find(x=>x[0]===id),c=j?null:CARDS.find(x=>x.id===id);return j?{n:j[1],s:j[1].split(', ')[1],r:0,no:0,c:{id,no:'J',n:j[1].replace(',',''),nat:'PL',r:0,sk:'atak',fig:`<span class="lgfig kdjf">${faceSvg(id.charCodeAt(1)*7919,140,1)}</span>`}}:c?{n:c.n,s:c.n.split(' ').pop(),r:c.r,no:c.no,c}:{n:'?',s:'?',r:0,no:0,c:CARDS[0]}}
// Ulepszenie karty za powtórki, pod dużą kartą w kolekcji
function kUpBtn(c){
  const n=kdUpCost(c.id),sp=(S.cards[c.id]||0)-1,P=['powtórkę','powtórki','powtórek'];if(!n)return '<span class="kupb"><span class="mkwhy">Najwyższy poziom ulepszenia</span></span>';
  return `<span class="kupb"><button type="button" class="tdb" data-act="kdUp" data-id="${c.id}" ${sp>=n&&!S.kd?'':'disabled'}>Ulepsz o +${KD_STEP[c.r]}</button><span class="mkwhy">${S.kd?'Najpierw dokończ pojedynek':'Kosztuje '+pl(n,P)+(sp>=n?', masz '+sp:', brakuje '+(n-Math.max(0,sp)))}</span></span>`}
// Karta w pojedynku: ta sama co w kolekcji (kCard). st: statystyka tej rundy, act: przycisk, cls: „zagrana” albo „wybrana”
function kdCard(k,o){
  o=o||{};const I=kdInf(k[0]),t=o.act?'button':'div';
  return `<${t}${o.act?` type="button" data-act="${o.act}" data-id="${esc(o.id)}"${o.pr!=null?` aria-pressed="${o.pr}"`:''} aria-label="${esc(I.n)}, ${kdStats(k[0],k[1]).map((v,i)=>KD_SN[KD_ST[i]]+' '+v).join(', ')}"`:''} class="kdc${o.cls?' '+o.cls:''}">${kCard(I.c,true,{pic:1,l:k[1],st:o.st,n:o.n})}</${t}>`}
function kdRounds(K){const n=K.r.length;return `<ol class="kdq" aria-label="Rundy">${K.q.map((q,i)=>{const x=K.r[i];return `<li class="${x?(x[6]?'ok':'no'):i===n&&!K.t?'now':''}"><small>${i+1}. runda</small><b>${KD_SN[KD_ST[q]]}</b><span>${x?(x[6]?'wygrana':'przegrana'):i===n&&!K.t?'teraz':K.t?'nie grana':''}</span></li>`}).join('')}</ol>`}
// Rozstrzygnięcie rundy: obie karty, statystyka i los
function kdLast(K,an){const n=K.r.length,x=K.r[n-1];if(!x)return '';const q=K.q[n-1],side=(k,v,l,w,t)=>`<div class="${w?'w':''}"><small>${t}</small>${kdCard(k,{st:q})}<p><b class="num">${v+l}</b><span>${v} + ${l} forma dnia</span></p></div>`;
  return `<div class="kdl${an?' an':''}">${side(K.me[x[0]],x[2],x[4],x[6],'Ty')}<div class="kdm ${x[6]?'ok':'no'}"><b>${x[6]?'Runda dla Ciebie':'Runda dla rywala'}</b><span>${KD_SN[KD_ST[q]]}</span></div>${side(K.op[x[1]],x[3],x[5],!x[6],esc(K.n))}</div>`}
// Skrót ostatniej rundy nad kartami do wyboru: portrety, wyniki i kto wygrał
function kdStrip(K,an){const n=K.r.length,x=K.r[n-1];if(!x)return '';const q=K.q[n-1],p=k=>{const I=kdInf(k[0]);return I.no?`<img src="img/legendy/${I.no}s.webp" alt="">`:faceSvg(k[0].charCodeAt(1)*7919,140)},sd=(k,v,l,w)=>`<span class="kdsp r${kdInf(k[0]).r}">${p(k)}</span><p class="${w?'w':''}"><b class="num">${v+l}</b><span><i class="kdnm">${esc(kdInf(k[0]).s)}: </i>${v} + ${l}</span></p>`;
  return `<div class="kdst ${x[6]?'ok':'no'}${an?' an':''}" role="status"><div>${sd(K.me[x[0]],x[2],x[4],x[6])}</div><strong>${x[6]?'Runda dla Ciebie':'Runda dla rywala'}</strong><div class="o">${sd(K.op[x[1]],x[3],x[5],!x[6])}</div></div>`}
let kdSeen='';
// Odznaka dywizji: grafika właściciela (img/dyw), w środku numer dywizji od 5 (Podwórkowa) do 1 (Legendarna)
function dvBadge(i,sm){return `<span class="dvb d${i}${sm?' sm':''}"${sm?` title="Dywizja ${KDV[i][0]}"`:' aria-hidden="true"'}><img src="img/dyw/${i}.webp" alt="${sm?'Dywizja '+KDV[i][0]:''}" loading="lazy" decoding="sync"><b class="num" aria-hidden="true">${5-i}</b></span>`}
function dvHero(){const p=kdvPts(S.kdv),i=kdvIdx(p),nx=KDV[i+1],e=cardSeasonNext();
  return `<div class="dvh">${dvBadge(i)}<div><small>Dywizja</small><b>${KDV[i][0]}</b><span class="num">${p} pkt${nx?`, do awansu brakuje ${nx[1]-p}`:', najwyższa dywizja'}</span><div class="bar"><i style="width:${nx?Math.round(100*(p-KDV[i][1])/(nx[1]-KDV[i][1])):100}%"></i></div><small>Nowy sezon od ${e.d}.${String(e.m).padStart(2,'0')}</small></div></div>`}
function dvList(){const me=kdvIdx(kdvPts(S.kdv));return `<div class="dvl">${KDV.map((d,i)=>[d,i]).reverse().map(([d,i])=>`<div class="${i===me?'me':''}">${dvBadge(i,1)}<p><b>${d[0]}</b><span>od ${d[1]} pkt</span></p><em>${dvRw(KDV_RW[i])}</em></div>`).join('')}</div>`}
let kdRk='r';
// Gracz bez pełnej talii, który ma niewykorzystane losowania: najpierw karty, potem pojedynek
function kdNo(){const n=CARDS.filter(c=>S.cards[c.id]>0).length,d=S.draws||0;return n<5&&d>0?`<div class="kdwar"><span>${n?'Masz tylko '+pl(n,['kartę','karty','kart'])+', resztę talii uzupełniają juniorzy.':'Nie masz jeszcze żadnej karty i zagrasz samymi juniorami.'} Do wykorzystania: ${pl(d,LOS)}.</span><button type="button" class="tdb" data-act="kartab" data-id="l">Losuj karty</button></div>`:''}
// Siedem możliwych nagród za wygrany pojedynek, z szansami
function lot(){return `<div class="kdlt"><h3>Za każdą wygraną losujesz jedną z nagród</h3><ul>${KD_LOT.map(l=>`<li class="${l[0]<=4?'big':''}"><b>${kdLotTxt(l[1],l[1]==='e'?Math.round(l[2]*wage()/10)*10:l[2])}</b><span>szansa ${l[0]}%</span></li>`).join('')}</ul></div>`}
function kdView(){
  ensureTrain();if(!KD||Date.now()-kdAt>60000)kdFetch();
  const P=KD||{players:[],rank:[],hist:[],me:null},D=S.day,left=Math.max(0,KD_DAY-(D.kd||0)),me=kdMine(),pow=kdPow(me),W=S.kds||{n:0,w:0,s:0,b:0},t=S.kd?'g':['t','r','h'].includes(kdTab)?kdTab:'g',K=S.kd,L=S.kdL;
  const sub=`<section class="trday"><div class="subtabs kdsub" role="group" aria-label="Pojedynki na karty">${[['g','Graj'],['t','Talia'],['r','Ranking'],['h','Historia']].map(x=>`<button type="button" data-act="kdtab" data-id="${x[0]}" aria-pressed="${t===x[0]}" ${K&&x[0]!=='g'?'disabled':''}>${x[1]}</button>`).join('')}</div></section>`,anim=k=>{const a=k!==kdSeen;if(a)setTimeout(()=>{kdSeen=k},700);return a};
  let b='';
  if(K){
    const w=K.r.filter(x=>x[6]).length,l=K.r.length-w,q=K.q[K.r.length],um=K.r.map(x=>x[0]),uo=K.r.map(x=>x[1]);
    b=`<section class="trday kdg"><div class="kdh"><b>Ty</b><strong class="num">${w}:${l}</strong><b>${esc(K.n)}</b></div><p class="kdrv">${K.dv!=null?dvBadge(K.dv,1):''}<span>Rywal: ${K.dv!=null?'dywizja '+KDV[K.dv][0]+', ':''}siła talii ${kdPow(K.op)}, Twoja ${kdPow(K.me)}</span></p>${kdRounds(K)}${K.r.length?kdStrip(K,anim(K.id+K.r.length)):''}
    <div class="kdtx"><p><b>Runda ${K.r.length+1}: liczy się ${KD_SN[KD_ST[q]]}.</b> Wybierz kartę, każda gra tylko raz. Wygrywa, kto pierwszy ma trzy rundy.</p></div>
    <div class="kdr5">${K.me.map((k,i)=>um.includes(i)?kdCard(k,{st:q,cls:'used'}):kdCard(k,{st:q,act:'kdPlay',id:String(i)})).join('')}</div>
    <h3 class="kdo">Karty rywala</h3><div class="kdr5 op">${K.op.map((k,i)=>kdCard(k,{st:q,cls:uo.includes(i)?'used':''})).join('')}</div></section>`;
  }else if(t==='t'){
    const own=CARDS.filter(c=>S.cards[c.id]>0),lv=kdLv,cur=kdPick||me.filter(k=>k[0][0]==='k').map(k=>k[0]),ch=!!kdPick;
    b=`<section class="trday"><div class="tdh"><b>Twoja talia</b><span>siła ${pow}</span></div><div class="kdr5">${me.map(k=>kdCard(k)).join('')}</div><p class="tdn">${own.length<5?`Masz ${pl(own.length,['kartę','karty','kart'])}, resztę talii uzupełniają juniorzy. Każda wylosowana karta jest od nich mocniejsza.`:'Tą talią grasz i bronisz się, także gdy Cię nie ma w grze.'}</p></section>
    ${own.length?`<section class="trday"><div class="tdh"><b>Wybierz karty do talii</b><span>${cur.length} z 5</span></div><div class="kdgr">${own.sort((x,y)=>kdSum([y.id,lv(y.id)])-kdSum([x.id,lv(x.id)])).map(c=>{const n=kdUpCost(c.id),sp=S.cards[c.id]-1,on=cur.includes(c.id);return `<div class="kdx">${kdCard([c.id,lv(c.id)],{act:'kdpick',id:c.id,pr:on,cls:on?'sel':'',n:S.cards[c.id]})}<span class="kdlv">poziom ${lv(c.id)} z ${kdMaxLv(c.id)}</span>${!n?'<span class="mkwhy">najwyższy poziom</span>':sp>=n?`<button type="button" class="tdb" data-act="kdUp" data-id="${c.id}">Ulepsz o +${KD_STEP[c.r]}</button><span class="mkwhy">za ${pl(n,['powtórkę','powtórki','powtórek'])}</span>`:`<span class="mkwhy">brakuje ${pl(n-sp,['powtórki','powtórek','powtórek'])}</span>`}</div>`}).join('')}</div><div class="ptgo"><button type="button" class="tdb" data-act="kdSet" ${ch?'':'disabled'}>Zapisz talię</button>${ch?'<button type="button" class="tdb gh" data-act="kdundo">Cofnij</button>':''}</div></section>`:''}`;
  }else if(t==='r'){
    const e=cardSeasonNext(),Z=S.kdvL,mg=(S.kdv&&S.kdv.s===cardSeason()&&S.kdv.g)||0,end=e.d+'.'+String(e.m).padStart(2,'0'),rt=['w','s'].includes(kdRk)?kdRk:'r';
    b=`<section class="trday kdrk"><div class="subtabs" role="group" aria-label="Ranking i nagrody">${[['r','Ranking'],['w','Za wygraną'],['s','Nagrody sezonu']].map(x=>`<button type="button" data-act="kdrk" data-id="${x[0]}" aria-pressed="${rt===x[0]}">${x[1]}</button>`).join('')}</div>${rt==='w'?`${lot()}<p class="tdn">Nagroda wpada od razu po wygranym pojedynku. Euro rośnie razem z Twoją pracą, a za dużo słabszego rywala jest go mniej.</p>`
      :rt==='s'?`${dvHero()}${Z?`<p class="tdn">Poprzedni sezon: dywizja ${KDV[kdvIdx(Z.p)][0]}, ${Z.p} pkt. ${Z.ok?'Nagroda jest już u Ciebie.':'Za mało pojedynków na nagrodę.'}</p>`:''}${dvList()}<p class="tdn">Nagrodę dostaje każdy, kto zagra w sezonie co najmniej ${KDV_MIN} pojedynków. Masz ${mg}. Sezon kończy się o północy przed ${end}, a nagroda przychodzi sama.</p>`
      :rkBoard(P,{bd:r=>dvBadge(kdvIdx(r.pts),1),end:Math.max(0,Math.round((Date.UTC(e.y,e.m-1,e.d)-Date.UTC(...today().split('-').map((x,i)=>i===1?x-1:+x)))/864e5)-1),wait:!KD})}</section>`;
  }else if(t==='h'){
    const day=x=>new Date(x).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
    b=`<section class="trday"><div class="tdh"><b>Ostatnie pojedynki</b><span>wygrane ${W.w} z ${W.n}</span></div>${P.hist.length?P.hist.map(h=>{const won=h.mine?h.win:!h.win;return `<div class="dhr"><div class="dhb"><b>${esc(h.n)}</b><span class="${won?'dok':'dno'}">${h.mine?h.w+':'+h.l:h.l+':'+h.w} · ${won?(h.mine?'wygrana · +'+(10+(h.pa-3)*2)+' pkt':'udana obrona'):h.mine?'przegrana':'nieudana obrona'}</span><small>${h.mine?'Ty zacząłeś':'rywal zaczął'} · ${day(h.at)}</small></div></div>`}).join(''):`<p class="tdn">${KD?'Nie masz jeszcze żadnego pojedynku na karty.':'Wczytuję historię…'}</p>`}</section>`;
  }else{
    const T=D.kdT||{},free=P.players.filter(p=>!T[String(p.id).slice(0,15)]).length;
    b=`${L?`<section class="trday kdg"><div class="kdh"><b>Ty</b><strong class="num">${L.w}:${L.l}</strong><b>${esc(L.n)}</b></div>${kdRounds(L)}${kdLast(L,anim('L'+L.t))}<div class="pnres ${L.win?'win':'loss'}"><b>${L.win?'Wygrany pojedynek':'Przegrany pojedynek'}</b><span>${L.up?'Awans do dywizji '+KDV[kdvIdx(kdvPts(S.kdv))][0]+'! ':''}${L.win?'+'+L.dv+' pkt dywizji':L.dv?'Tracisz '+(-L.dv)+' pkt dywizji':'Nie tracisz punktów'}</span>${L.rw?`<p class="kdrw${L.rw.big?' big':''}"><small>${L.rw.big?'Rzadka nagroda':'Wylosowana nagroda'}</small><b>${kdLotTxt(L.rw.k,L.rw.v)}</b></p>`:''}</div></section>`:''}
    <section class="trday">${dvHero()}<div class="kst jobn dst">${clSt(left+' z '+KD_DAY,'Zostało na dziś')}${clSt(pow,'Siła Twojej talii')}${clSt(P.me?P.me.r+'.':'–','Miejsce w sezonie')}${clSt(W.w,'Wygrane')}</div></section>
    ${!left?'<section class="trday"><p class="tdn"><b>Na dziś koniec.</b> Nowe pojedynki po północy.</p>'+lot()+'</section>':free||!KD?`<section class="trday kdlo">${kdNo()}<b>${L?'Kolejny pojedynek':'Zagraj pojedynek'}</b><p>Rywala losuje gra, z graczy o podobnej dywizji i sile talii.</p><button type="button" class="tdb" data-act="kdStart" data-id="los" ${KD?'':'disabled'}>Losuj rywala</button>${lot()}</section>`:`<section class="trday"><p class="tdn">${P.players.length?'Dziś grałeś już ze wszystkimi. Wróć jutro.':'Teraz nie ma dla Ciebie rywala. Zajrzyj później.'}</p></section>`}`;
  }
  return `${sub}${b}<div class="trmin">${clHow('Jak grać',`<p class="note"><button type="button" class="lnk" data-act="ktgo">Pokaż samouczek</button></p><p class="note">W każdej rundzie liczy się jedna statystyka, a kolejność rund znasz od początku. Wybierasz kartę, rywal odpowiada swoją. Do statystyki każda karta dostaje od 0 do ${KD_LUCK} punktów za formę dnia. Wygrywa, kto pierwszy ma trzy rundy.</p><p class="note">Trafią na siebie dwie takie same karty? Rozstrzyga forma dnia i poziom karty. Przy równym wyniku rundę bierze ten, kto zaczął pojedynek.</p><p class="note">Każda karta gra tylko raz, więc najlepszą w obronie trzymaj na rundę obrony. Karty rywala widzisz cały czas.</p><p class="note">Punkty dywizji zbierasz przez cały sezon: wygrana daje od 6 do 16, więcej za mocniejszego rywala, a przegrana zabiera ${KDV_LOSS}. Z dywizji nie spadniesz. Na koniec sezonu dostajesz nagrodę, a nowy zaczynasz o jedną dywizję niżej.</p><p class="note">Rywal nie musi być w grze, broni się swoją talią. Dziennie masz ${KD_DAY} pojedynków, każdy z innym graczem. Rywala losuje gra: im wyższa dywizja, tym mocniejsi przeciwnicy. Nagroda w euro rośnie razem z Twoją pracą, a za dużo słabszego rywala jest mniejsza.</p><p class="note">Powtórki kart ulepszają je w zakładce Talia. Średnia statystyk zależy od jakości karty: ${[0,1,2,3].map(r=>{const c=CARDS.find(x=>x.r===r),a=l=>Math.round(kdSum([c.id,l])/4);return RAR_N[r]+' od '+a(0)+' do '+a(KD_LVS[r])}).join(', ')}. Nawet w pełni ulepszona karta nie dogoni wyższej jakości. Idą na to tylko powtórki, ostatnia sztuka zostaje.</p>`)}</div>`;
}
// Majątek: domy, pojazdy i samoloty. Każdy poziom ma własne zdjęcie w img/maj (h = dom, c = pojazd, p = samolot)
let propTab='m';
function propPic(kind,i){return `<img${kind==='c'&&i===2?' class="mjl"':''} src="img/maj/${kind}${i}.webp" alt="" width="180" height="120" loading="lazy" decoding="sync">`}
// Skrót dużych kwot: 1.250.000 → 1,25 mln
function eurK(n){const f=(x,u)=>String(+x.toFixed(x<10?2:x<100?1:0)).replace('.',',')+' '+u+' €';return n>=1e9?f(n/1e9,'mld'):n>=1e6?f(n/1e6,'mln'):fmt(n)+' €'}
function propFx(kind,x){const p=v=>'−'+Math.round(v*100)+'%';return kind==='h'&&!x.cut?['+'+x.rest,'energii z odpoczynku','bez zniżek na trening']:kind==='h'?[p(x.cut),'czas treningu','cena −'+Math.round(x.cut*50)+'% · odpoczynek +'+x.rest]:kind==='c'?[p(x.cut),'u trenerów w Ośrodku','tańsze treningi indywidualne']:[p(x.cut),'czas szycia łatek','zapas energii +'+x.en]}
// Majątek w stylu kafli: Mój dom (odpoczynek i to, co masz), a w zakładkach to, na co możesz zamienić. Kupuje tylko przycisk, nie cały kafel.
function propView(back){
  ensureTrain();const U=um(),rl=Math.max(0,REST_MAX-(S.day.rest||0)),H=house(),rc=restCost(),re=Math.round(H.rest*(evToday('rest')?1.5:1)),K={h:{l:HOUSES,k:'house',n:'Domy',own:'mieszkasz tu'},c:{l:CARS,k:'car',n:'Pojazdy',own:'jeździsz tym'},p:{l:PLANES,k:'plane',n:'Samoloty',own:'latasz tym'}},t=K[propTab]?propTab:'m',mn=v=>v?'−'+Math.round(v*100)+'%':'0%',st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`;
  const tabs=`<div class="jobbar">${back}<nav class="toptabs ptt4" aria-label="Dom i majątek">${[['m','Mój dom'],['h','Domy'],['c','Pojazdy'],['p','Samoloty']].map(x=>`<button type="button" data-act="proptab" data-id="${x[0]}" aria-pressed="${t===x[0]}">${x[1]}</button>`).join('')}</nav></div>`;
  const how=(h,b)=>`<details class="hint trhow" ${trHow?'open':''}><summary>${h}</summary>${b}</details>`;
  const tile=(o)=>`<div class="sktile mjt${o.cls||''}" style="--c:${o.c||'var(--accent)'}"><b>${o.t}${o.tag?`<span class="tag on">${o.tag}</span>`:''}</b><i aria-hidden="true">${o.img}</i><span class="skl"><strong class="num">${o.v}</strong>${o.em?`<em class="mst hi">${o.em}</em>`:''}</span><span class="skw">${o.mid}</span><span class="skc">${o.act}</span></div>`;
  let body;
  if(t==='m'){
    const nh=HOUSES[(S.house||0)+1],ovr=energy()>enMax(),full=ovr||(energy()>=enMax()&&form()>=100),why=!rl?'Na dziś koniec odpoczynku. Wróć jutro.':S.eur<rc?'Brakuje '+fmt(rc-S.eur)+' €.':ovr?'Masz więcej energii niż maksimum. Najpierw ją zużyj, bo odpoczynek by ją obniżył.':full?'Masz pełną energię i formę.':'Odzyskasz też 5% formy.';
    const mine=k=>{const T=K[k],i=S[T.k]||0,x=T.l[i||1],fx=propFx(k,x),nx=T.l[i+1],go=`<button type="button" class="skbt" data-act="proptab" data-id="${k}">${T.n}</button>`;
      return i?tile({t:x.n,tag:T.own,img:propPic(k,i),v:fx[0],em:fx[1],mid:nx?'następny: '+nx.n+' · '+eurK(nx.eur):'najlepszy w grze',act:go}):tile({t:k==='c'?'Bez pojazdu':'Bez samolotu',cls:' off',c:'var(--line)',img:propPic(k,1),v:x.n,mid:eurK(x.eur)+' · '+(k==='c'?'trenerzy ':'szycie łatek ')+fx[0],act:go})};
    body=`<section class="panel jobm"><div class="in"><div class="jobh"><span class="mjph" aria-hidden="true">${propPic('h',S.house||0)}</span><div><h2>${H.n}</h2><p>mieszkasz tu</p></div></div>
    <div class="kst jobn">${st('+'+re,'Energii z odpoczynku')}${st(energy()+' / '+enMax(),'Twoja energia')}${st(fmt(rc)+' €','Koszt odpoczynku')}${st(rl+' z '+REST_MAX,'Zostało na dziś')}</div>
    <div class="ptgo"><button class="btn big" type="button" data-act="rest" ${rl&&S.eur>=rc&&!full?'':'disabled'}>Odpocznij</button><span>${why}</span></div></div></section>
    <section class="panel jobx"><h2>Następny dom</h2><div class="in">${nh?`<div class="jobh"><span class="mjph" aria-hidden="true">${propPic('h',S.house+1||1)}</span><div><h3>${nh.n}</h3><p>${eurK(nh.eur)}</p></div></div><div class="bar"><i style="width:${Math.min(100,U<nh.req?U/nh.req*100:S.eur/nh.eur*100)}%"></i></div><p class="tdn">${U<nh.req?`Brakuje <b>${fmt(nh.req-U)} um</b> z treningu do ${fmt(nh.req)}.`:S.eur<nh.eur?`Brakuje <b>${fmt(nh.eur-S.eur)} €</b>.`:'<b>Możesz go już kupić.</b>'}</p><button class="lnk" type="button" data-act="proptab" data-id="h">Wszystkie domy</button>`:'<p class="tdn">Masz już najlepszy dom w grze.</p>'}</div></section>
    <div class="span trmin"><div class="sktiles mj2">${mine('c')}${mine('p')}</div></div>
    <section class="trday span" aria-label="Co daje majątek"><div class="tdh"><b>Co daje Twój majątek</b><span>prestiż ${prestige()}</span></div><div class="kst mjk">${st(Math.round(tMs()/1000)+' s','Zwykły trening')}${st(mn(tCut()),'Cena zwykłego treningu')}${st(mn(H.cut),'Czas nauki trików')}${st(mn(car().cut),'Trenerzy w Ośrodku')}${st(mn(plane().cut),'Czas szycia łatek')}${st('+'+plane().en,'Zapas energii')}</div>
    ${how('Jak działa majątek',`<p class="tdn">Dom skraca i potania zwykły trening, przyspiesza naukę trików i daje więcej energii z odpoczynku. Pojazd obniża ceny trenerów indywidualnych. Samolot skraca szycie łatek i powiększa zapas energii.</p><p class="tdn">Nowy zakup zastępuje poprzedni, a pieniądze za stary nie wracają. Koszt odpoczynku rośnie razem z Twoją stawką w pracy i domem.</p><p class="tdn">Prestiż: 10 punktów za poziom domu i pojazdu, 15 za poziom samolotu.</p>`)}</section>`;
  }else{
    const T=K[t],cur=S[T.k]||0,list=T.l.map((x,i)=>i).filter(i=>i>=cur&&(i||t==='h'));
    body=`<div class="span trmin"><div class="sktiles">${list.map(i=>{const x=T.l[i],on=i===cur,lock=U<x.req,ok=!on&&!lock&&S.eur>=x.eur,fx=propFx(t,x);
      return tile({t:x.n,tag:on?T.own:'',cls:on?' run':ok?'':' off',c:on?'var(--gold)':lock?'var(--line)':'var(--accent)',img:propPic(t,i),v:fx[0],em:fx[1],mid:fx[2],act:on?`<span class="skp">${i===T.l.length-1?'najlepsze, co jest w grze':'masz to teraz'}</span>`:ok?`<button type="button" class="skbt" data-act="${T.k}" data-id="${i}" aria-label="Kup: ${x.n} za ${fmt(x.eur)} €">Kup</button><span class="skp">${eurK(x.eur)}</span>`:`<span class="skp">${eurK(x.eur)} · ${lock?'od '+fmt(x.req)+' um':'brakuje '+eurK(x.eur-S.eur)}</span>`})}).join('')}</div>
    ${how(t==='h'?'Co daje dom':t==='c'?'Co daje pojazd':'Co daje samolot',`<p class="note">${t==='h'?'Lepszy dom skraca i potania zwykły trening, przyspiesza naukę trików i daje więcej energii z odpoczynku.':t==='c'?'Z własnym pojazdem szybciej dojeżdżasz na zajęcia, więc trenerzy w Ośrodku kosztują mniej.':'Samolotem latasz po materiały i na zgrupowania: łatki szyją się szybciej, a Ty mieścisz więcej energii.'} Nowy zakup zastępuje poprzedni, a pieniądze za stary nie wracają.</p>`)}</div>`;
  }
  return `<div class="trv3 jobv mjv">${tabs}<div class="cols">${body}</div></div>`;
}
// Kasyno: menu gier z boku, stół po środku, pod spodem ostatnie gry i zasady
function dieSvg(v){const P={1:[[20,20]],2:[[11,11],[29,29]],3:[[11,11],[20,20],[29,29]],4:[[11,11],[29,11],[11,29],[29,29]],5:[[11,11],[29,11],[20,20],[11,29],[29,29]],6:[[11,10],[29,10],[11,20],[29,20],[11,30],[29,30]]}[v]||[];return `<svg class="dsv" viewBox="0 0 40 40" role="img" aria-label="${v}"><rect x="1.500" y="1.500" width="37" height="37" rx="7" fill="#f1efe6" stroke="rgba(0,0,0,.4)"/>${P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.600" fill="#17231c"/>`).join('')}</svg>`}
function coinSvg(side,big){return `<svg class="csv${big?' big':''}" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#c9a227" stroke="#8a6d12" stroke-width="3"/><circle cx="30" cy="30" r="21" fill="none" stroke="#f2d16b" stroke-width="1.500" stroke-dasharray="2 3"/>${side==='o'?'<path d="M30 16l4 6 7-3-3 8 6 5-8 1 1 9-7-5-7 5 1-9-8-1 6-5-3-8 7 3z" fill="#fff3c4" stroke="#8a6d12"/>':'<text x="30" y="40" text-anchor="middle" style="font:900 28px var(--display)" fill="#fff3c4" stroke="#8a6d12">1</text>'}</svg>`}
// Laboratorium formy: wybór pięciu ćwiczeń z ośmiu i ich kolejność. Zasady i liczenie są w core.js (labCalc), tu jest tylko ekran
let labP=[],labK='',labKey='';
const LAB_C={s:'#e58a68',z:'#5fb4e8',t:'#f0b93a',o:'#7ccf6b'},labNm=e=>LAB_K[e.k][1][e.n],labIc=e=>`<i class="lbg"><img src="img/lab/${e.k}.webp" alt="" width="64" height="64" decoding="sync"></i>`;
function labSk(){return SK[labK]&&labK!=='produkcja'?labK:topKey()}
function labTap(i){const D=labDay(),n=labP.indexOf(i);if(n>=0)labP.splice(n,1);else if(labP.length>=LAB_N)showToast('Plan ma już '+LAB_N+' ćwiczeń. Usuń jedno, żeby dodać inne.');else if(D.x[i])labP.push(i)}
function labRow(D,ids,ed){
  const r=labCalc(D,ids);let h='';
  for(let n=0;n<LAB_N;n++){const i=ids[n];if(i==null){h+=`<li class="lsl no${ed&&n===ids.length?' nx':''}"><i class="lbn">${n+1}</i><span>${ed&&n===ids.length?'wybierz ćwiczenie niżej':'puste'}</span></li>`;continue}
    const e=D.x[i],s=r.st[n],hot=s.f>=LAB_LIM;
    h+=`<li class="lsl" style="--c:${LAB_C[e.k]}"><div class="lbh"><i class="lbn">${n+1}</i><b>${labNm(e)}</b></div>${labIc(e)}<div class="lsp"><strong class="num${s.q>1?' up':s.q<1?' dn':''}">+${s.p}</strong><em>${s.m.join(', ')||LAB_K[e.k][0].toLowerCase()}</em></div><div class="lsf"><span class="labf${hot?' hot':''}"><i style="width:${Math.min(100,s.f/90*100).toFixed(1)}%"></i></span><small>${hot&&n<LAB_N-1?`zmęczenie ${s.f}, <b>następne za pół</b>`:'zmęczenie '+s.f}</small></div>${ed?`<span class="lbb"><button type="button" data-act="labup" data-id="${n}" ${n?'':'disabled'} aria-label="Przesuń wcześniej: ${labNm(e)}">${CHL}</button><button type="button" data-act="labrm" data-id="${n}" aria-label="Usuń z planu: ${labNm(e)}">×</button></span>`:''}</li>`}
  return `<ol class="lbp">${h}</ol>`;
}
// Przykład krok po kroku: pokazuje się przy pierwszym wejściu, potem jest pod przyciskiem. Liczy go ta sama funkcja co prawdziwy plan
let labEx=null;
const LAB_EX={w:3,b:99,x:[{k:'t',n:1,p:26,f:21,c:9},{k:'s',n:0,p:17,f:19,c:9},{k:'z',n:1,p:28,f:21,c:14},{k:'o',n:2,p:3,f:0,c:6},{k:'t',n:2,p:27,f:31,c:11}]},LAB_ET=[
  'Masz ułożyć trening z pięciu ćwiczeń. O wyniku decyduje kolejność. Zobacz na przykładzie.',
  'Zaczynasz od zwykłego ćwiczenia. Daje 26 punktów i męczy: pasek rośnie do 21.',
  'Przysiady dają mało punktów, ale przygotowują sprint: szybkość zaraz po sile dostaje 30% premii.',
  'Jest premia: drabinka daje 36 punktów zamiast 28. Pasek przekroczył jednak białą kreskę, więc następne ćwiczenie dałoby tylko połowę.',
  'Dlatego teraz masaż. Sam daje 3 punkty, ale zdejmuje 40 zmęczenia i ratuje następne ćwiczenie.',
  'W tym przykładzie warunek dnia daje technice po odnowie 50% premii. Drybling daje więc 41 punktów zamiast 27.',
  'Razem 123 punkty. Te same ćwiczenia w odwrotnej kolejności dałyby tylko 101. Im bliżej najlepszego planu, tym więcej um dostajesz.'];
function labExGo(d){if(d==null)labEx=0;else if(d<0||labEx>=LAB_ET.length-1){labEx=-1;try{localStorage.setItem('jd-lab','1')}catch(e){}}else labEx++}
function labExView(back){
  const n=labEx,end=n===LAB_ET.length-1,ids=[0,1,2,3,4].slice(0,Math.min(5,n));
  return `<div class="trv3 jobv lbv"><div class="jobbar">${back}</div><div class="cols"><section class="trday span lbm"><div class="tdh"><b>Laboratorium formy: przykład</b><span>${n?'krok '+n+' z '+(LAB_ET.length-1):'pół minuty'}</span></div>
    <p class="lbet" aria-live="polite">${LAB_ET[n]}</p><div class="lbeb"><button class="btn" type="button" data-act="labex" data-id="1">${end?'Układam swój plan':n?'Dalej':'Pokaż przykład'}</button>${end?'':'<button class="tdb gh" type="button" data-act="labex" data-id="-1">Pomiń</button>'}</div>${n?labRow(LAB_EX,ids):''}</section></div></div>`;
}
// Zasady w obrazkach: cztery stałe i warunek dnia
function labRules(D){
  const im=k=>`<img src="img/lab/${k}.webp" alt="" width="64" height="64">`,W=LAB_W[D.w],c=(i,b,t,x)=>`<li${x?' class="lbtd"':''}><span aria-hidden="true">${i}</span><div><b>${b}</b><small>${t}</small></div></li>`;
  return `<ul class="lbru">${c(im('s')+CHR+im('z'),'+30% punktów','szybkość zaraz po sile')}${c(im('t')+im('t'),'−30% punktów','ten sam rodzaj dwa razy z rzędu')}${c('<i class="labf hot"><i style="width:70%"></i></i>','połowa punktów','gdy zmęczenie dojdzie do białej kreski ('+LAB_LIM+')')}${c(im('o'),'−'+(D.w===2?LAB_REST-10:LAB_REST)+' zmęczenia','odnowa daje odpocząć')}${c('<em>dziś</em>',W[0],W[1],1)}</ul>`;
}
// Jedno zdanie pod planem: co się teraz dzieje. Mówi o zasadach, nie podaje rozwiązania
function labHint(D,r){
  const n=labP.length,l=n?D.x[labP[n-1]]:null,f=n?r.st[n-1].f:0;
  if(r.c>D.b)return 'Plan jest za drogi. Usuń jedno ćwiczenie i weź tańsze.';
  if(!n)return 'Zacznij od kliknięcia ćwiczenia na liście niżej.';
  if(n===LAB_N)return 'Plan jest gotowy. Możesz jeszcze zmienić kolejność strzałką i sprawdzić, czy punktów przybędzie.';
  if(f>=LAB_LIM)return 'Zmęczenie wynosi '+f+'. Następne ćwiczenie da tylko połowę punktów, chyba że dasz teraz odnowę.';
  if(l.k==='s')return 'Teraz szybkość dostanie 30% premii.';
  if(l.k==='o')return D.w===3?'Teraz technika dostanie 50% premii.':'Zmęczenie spadło do '+f+'. Możesz dać mocne ćwiczenie.';
  return 'Następne ćwiczenie weź innego rodzaju niż '+LAB_K[l.k][0].toLowerCase()+', żeby nie stracić 30% punktów.';
}
function labView(back){
  ensureTrain();const D=labDay(),R=S.day.lab,L=S.lab||{n:0,top:0};if(labKey!==D.key){labKey=D.key;labP=[]}
  if(labEx==null){labEx=0;try{if(localStorage.getItem('jd-lab'))labEx=-1}catch(e){}}if(labEx>=0)return labExView(back);
  const W=LAB_W[D.w],kv=(a,b,c)=>`<div><span>${a}</span><b class="num${c?' '+c:''}">${b}</b></div>`,run=labRun(),um=pc=>fmt(Math.max(1,Math.round(labMul(pc)*trainGain()))),
    head=t=>`<div class="tdh"><b>Laboratorium formy</b><span>${t}</span></div>`,
    rules='<button class="tdb gh" type="button" data-act="labex">Pokaż przykład</button>',    stat=`<section class="trday span"><div class="kst jobn dst">${clSt(fmt(L.n),'Wykonane plany')}${clSt(fmt(L.top||0),'Idealne plany')}${clSt(run,'Dobre dni z rzędu')}${clSt((run%LAB_RUN)+' z '+LAB_RUN,'Do losowania karty')}</div></section>`;
  if(R){const r=labCalc(D,R.p),b=D.best;
    return `<div class="trv3 jobv lbv"><div class="jobbar">${back}</div><div class="cols"><section class="trday span lbm">${head('następny zestaw po północy')}<div class="pnres ${R.pc>=80?'win':'loss'}"><b>${R.pc}%</b><span>${R.pc===100?'Lepiej się nie dało.':'najlepszego planu.'} ${SK[R.k]} +${fmt(R.um)} um, koszt ${fmt(R.e)} €${R.card?', losowanie karty':''}</span></div>
      <h3>Twój plan: ${r.pts} pkt</h3>${labRow(D,R.p)}${R.pc<100?`<h3>Najlepszy plan: ${b.pts} pkt za ${fmt(labEur(b.c))} €</h3>${labRow(D,b.ids)}`:''}<p class="lbw"><b>${W[0]}</b>${W[1]}</p></section>${stat}<div class="span trmin">${rules}</div></div></div>`}
  const nx=i=>{const s=labP.length<LAB_N&&!labP.includes(i)?labCalc(D,[...labP,i]).st[labP.length]:null;return s||{p:D.x[i].p,q:1,m:[]}};
  const r=labCalc(D,labP),e=labEur(r.c),over=r.c>D.b,poor=S.eur<e,full=labP.length===LAB_N,why=!full?'Dodaj jeszcze: '+(LAB_N-labP.length):over?'Plan przekracza budżet':poor?'Za mało euro':'Wykonaj plan za '+fmt(e)+' €';
  return `<div class="trv3 jobv lbv"><div class="jobbar">${back}</div><div class="cols"><section class="panel jobm lbm"><div class="in">${head('jeden plan dziennie')}<p class="lbgl">Wybierz ${LAB_N} ćwiczeń i ustaw ich kolejność. Im więcej punktów, tym więcej um. ${rules}</p>${labRules(D)}
    ${labRow(D,labP,1)}<p class="lbhi" aria-live="polite">${labHint(D,r)}</p><div class="lbsum"><span><b class="num">${r.pts}</b> pkt</span><span class="${over?'dn':''}"><b class="num">${fmt(e)}</b> z ${fmt(labEur(D.b))} €</span>${full?`<button class="btn" type="button" data-act="lab" ${!over&&!poor?'':'disabled'}>${over||poor?why:'Wykonaj plan: '+SK[labSk()]}</button>`:''}</div><h3>Ćwiczenia do wyboru</h3><p class="note lbnx">Punkty są już policzone dla następnego miejsca: na zielono z premią, na czerwono ze stratą.</p><div class="lbx">${D.x.map((x,i)=>{const n=labP.indexOf(i),q=nx(i),dear=n<0&&labP.length<LAB_N&&r.c+x.c>D.b;return `<button type="button" class="lcd${n>=0?' on':''}" style="--c:${LAB_C[x.k]}" data-act="labadd" data-id="${i}" aria-pressed="${n>=0}"><span class="lbh"><b>${labNm(x)}</b>${n>=0?`<i class="lbn">${n+1}</i>`:''}</span>${labIc(x)}<span class="lsp"><strong class="num${q.q>1?' up':q.q<1?' dn':''}">${q.p}<u>pkt</u></strong><em>${LAB_K[x.k][0]}</em></span><span class="lcf"><span>zmęczenie <b class="num">${x.k==='o'?'−'+(D.w===2?LAB_REST-10:LAB_REST):'+'+(x.f+(D.w===4&&x.k==='z'?6:0))}</b></span><b class="num${dear?' dn':''}">${fmt(labEur(x.c))} €</b></span></button>`}).join('')}</div>
    </div></section>
  <section class="panel jobx"><h2>Plan dnia</h2><div class="in"><div class="cpr">${kv('Punkty',r.pts)}${kv('Koszt',fmt(e)+' €',over?'dn':'')}${kv('Budżet dnia',fmt(labEur(D.b))+' €')}</div><div class="bar lbbar${over?' ov':''}"><i style="width:${Math.min(100,Math.round(100*r.c/D.b))}%"></i></div>
    <h3>Co rozwijasz</h3><div class="lbk" role="group" aria-label="Umiejętność">${Object.keys(SK).filter(k=>k!=='produkcja').map(k=>`<button type="button" data-act="labsk" data-id="${k}" aria-pressed="${labSk()===k}">${SK[k]}</button>`).join('')}</div>
    <button class="btn lbgo" type="button" data-act="lab" ${full&&!over&&!poor?'':'disabled'}>${why}</button>${labP.length?'<button class="tdb gh" type="button" data-act="labclr">Wyczyść plan</button>':''}
    <h3>Nagroda</h3><div class="cpr">${kv('Idealny plan','+'+um(100)+' um')}${kv('Plan na 90%','+'+um(90)+' um')}${kv('Plan na 80%','+'+um(80)+' um')}${kv('70% i mniej','+'+um(70)+' um')}${kv(LAB_RUN+' dni od 90% z rzędu','losowanie karty')}</div><p class="note">Każdy procent powyżej 70 daje więcej um.</p></div></section>${stat}</div></div>`;
}
// Rozegraj akcję: atak rozgrywany kliknięciami. Zasady, szanse i losowanie są w core.js (akcja), tu jest tylko obraz.
// AKV: rzut boiska na obraz (piksele na metr przy bramce, odległość kamery, wysokość linii bramkowej i dołu obrazu); AKI: grafiki postaci [x,y,szerokość,wysokość] względem stóp
const AKV={w:1000,h:667,k:11.8,D:80,y0:133,y1:590,m1:36},AKI={ja:[-44.9,-100,82.4,100],kolega1:[-22.9,-100,47.4,100],kolega2:[-17.7,-100,38.4,100],obronca1:[-44.9,-100,87.4,100],obronca2:[-19.9,-100,43.9,100],bramkarz:[-52.7,-100,107.3,100]},AKT=[600,750];
const akZ=m=>AKV.D/(AKV.D-m),akP=(x,m)=>{const q=(AKV.y1-AKV.y0)/(akZ(AKV.m1)-1);return [AKV.w/2+(x-AK_GX)*AKV.k*akZ(m),AKV.y0+(akZ(m)-1)*q,(innerWidth<700?.76:.6)*akZ(m)**1.45]};
let akPrev=null,akAn=null,akRaf=0;
const akBusy=()=>!!akAn&&Date.now()-akAn.t0<akAn.ms;
// linie boiska są namalowane w obrazie (skrypt build/akcja/linie.py, ten sam rzut co akP)
const akPitch=()=>`<image href="img/mecz/akcja.webp?v=2" width="${AKV.w}" height="${AKV.h}" preserveAspectRatio="none"/>`;
// jedna postać: grupa przesuwana i skalowana przez akPut
const akMan=(id,im,fl,lb,c,act,hold)=>{const b=AKI[im];return `<g data-ak="${id}"${act?` class="akt" data-act="ak" data-id="${act}"`:''}><ellipse rx="${im==='obronca1'||im==='bramkarz'?44:24}" ry="7" cy="-2" fill="#000" opacity=".34"/>${hold?'<ellipse class="akh" rx="34" ry="11" cy="-2"/>':''}<image href="img/mecz/ak-${im}.webp" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}"${fl?' transform="scale(-1 1)"':''}/>${lb?`<g class="akn"><rect x="-19" y="-34" width="38" height="32" rx="7"/><text y="-10" fill="${c}">${lb}</text></g>`:''}</g>`};
function akPos(A,R){const P={};A.us.forEach((u,i)=>P['u'+i]=u.slice());A.op.forEach((o,i)=>P['o'+i]=o.slice());P.gk=[AK_GX,1.2];P.b=A.us[A.h].slice();return P}
// położenie wszystkich postaci w chwili t (ms) animacji
function akAt(t){
  const {res:R,prev:A,next:N}=akAn,P=akPos(A),e=x=>x<0?0:x>1?1:x<.5?2*x*x:1-(2-2*x)**2/2,a=e(t/AKT[0]),b=e((t-AKT[0])/AKT[1]),mix=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],F=A.us[A.h];let up=0;
  const to=R.o==='p'?A.us[R.j]:R.o==='d'?akTo(A):R.k==='g'?[AK_GX+(akAn.sd?2.6:-2.6),.2]:R.k==='o'?[AK_GX+(akAn.sd?1.9:-1.9),1.4]:[AK_GX+(akAn.sd?5.4:-5.4),-.6];
  if(R.o==='d'&&R.ok)P['u'+A.h]=mix(F,to,a);
  if(R.k==='x'){const o=A.op[R.x];P.b=mix(F,o,a);if(R.o==='d')P['u'+A.h]=mix(F,to,a*.6)}else P.b=mix(F,to,a);
  if(R.o==='s'){const s=akAn.sd?1:-1;P.gk=[AK_GX+(R.k==='o'?s:R.k==='g'?-s:s)*1.9*a,1.2];P.gr=(R.k==='g'?-s:s)*62*a;P.bx=26*(1-a);up=R.k==='o'?12*a:R.k==='g'?18*a:34*a}
  if(R.o==='p')up=26*Math.sin(Math.PI*a);
  if(R.ok&&R.o!=='s'&&N&&b>0){const Q=akPos(N);for(const k in P)P[k]=mix(P[k],Q[k]||P[k],b)}
  P.up=up;return P}
function akPut(P){const B=$('#akb');if(!B)return;B.querySelectorAll('[data-ak]').forEach(g=>{const k=g.dataset.ak,p=P[k];if(!p)return;let [X,Y,z]=akP(p[0],p[1]);if(k==='gk')z=innerWidth<700?.56:.47;if(k==='b')g.setAttribute('transform',`translate(${(X+(P.bx==null?26:P.bx)*z).toFixed(1)} ${(Y-(P.up||0)).toFixed(1)}) scale(${z.toFixed(3)})`);else{g.setAttribute('transform',`translate(${X.toFixed(1)} ${Y.toFixed(1)}) scale(${z.toFixed(3)})${k==='gk'&&P.gr?` rotate(${P.gr.toFixed(1)} 0 -30)`:''}`);const n=g.querySelector('.akn');if(n)n.setAttribute('transform',`translate(${((akC(X,34,AKV.w-34)-X)/z).toFixed(1)} -106) scale(${(1/z).toFixed(3)})`)}})}
function akLoop(){cancelAnimationFrame(akRaf);const f=()=>{if(!akAn||!$('#akb'))return;const t=Date.now()-akAn.t0;akPut(akAt(Math.min(t,akAn.ms)));if(t<akAn.ms)akRaf=requestAnimationFrame(f)};f()}
function akGo(R){
  const N=S.akA,q=matchMedia('(prefers-reduced-motion:reduce)').matches;akAn={res:R,prev:akPrev||R.A||N,next:N,sd:Math.random()<.5,t0:q?0:Date.now(),ms:R.ok&&R.o!=='s'?AKT[0]+AKT[1]:AKT[0]+250};
  setTimeout(()=>{if(S&&tab==='miasto'&&cityTab==='akcja'&&!typing())render()},q?0:akAn.ms+30)}
// „1 losowanie karty”, „2 losowania kart”
const losK=n=>pl(n,LOS)+(n===1?' karty':' kart');
const AKRN={g:['Gol!','win'],o:['Bramkarz obronił','loss'],m:['Obok bramki','loss'],x:['Strata','loss']};
function akView(back){
  ensureTrain();const D=S.day.ak||{n:0,g:0,e:0,t:0,r:[]},L=S.ak||{n:0,g:0,c:0},A=S.akA,busy=akBusy(),left=Math.max(0,AK_N-D.n),R=!A&&akAn&&akAn.res.k?akAn.res:null,V=busy?akAn.prev:A||(R?akAn.prev:null),row=(a,b)=>`<div><span>${a}</span><b class="num">${b}</b></div>`;
  const last=A&&A.s>=AK_ST,mt=(p,q)=>Math.round(akD(p,q))+' m',ps=A&&!busy&&!last?A.us.map((u,j)=>j!==A.h):[],nm=j=>j?String(j):'Ty';
  const men=V?V.us.map((u,i)=>[u[1],akMan('u'+i,i?(i<3?'kolega1':'kolega2'):'ja',i===2||i===4,ps[i]?nm(i):'','#fff',ps[i]?'p:'+i:'',!busy&&A&&V.h===i)]).concat(V.op.map((o,i)=>[o[1],akMan('o'+i,i<4&&i%3?'obronca1':'obronca2',i===3||i===5)]),[[1.2,akMan('gk','bramkarz')]]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')+'<g data-ak="b"><image href="img/mecz/pilka.webp" x="-9" y="-18" width="18" height="18"/></g>':'';
  setTimeout(()=>{if(!V)return;if(busy)akLoop();else if(R)akPut(akAt(akAn.ms));else akPut(akPos(V))},0);
  const chip=(id,t,d)=>`<button class="akc" type="button" data-act="ak" data-id="${id}"><span>${t}</span><b class="num">${d}</b></button>`,F=A&&A.us[A.h],G=A&&A.s&&akAn&&!akAn.res.k?akAn.res:null;
  const ctl=busy?'<p class="aks"></p>':A?`<div class="akcs">${last?'':ps.map((p,j)=>p?chip('p:'+j,j?'Podaj do '+j:'Oddaj do siebie',mt(F,A.us[j])):'').join('')+chip('d','Drybling',mt(F,akTo(A)))}${chip('s','Strzał',mt(F,[AK_GX,0]))}</div>`
    :`${R?`<div class="pnres ${AKRN[R.k][1]}"><b>${AKRN[R.k][0]}</b><span>${R.k==='g'?'+'+fmt(R.e)+' € i '+AK_T+' talentu, szansa była '+R.p+'%':R.k==='o'?'Za celny strzał +'+fmt(R.e)+' €. Szansa na gola była '+R.p+'%':R.k==='m'?'Za dojście do strzału +'+fmt(R.e)+' €. Szansa na gola była '+R.p+'%':(R.o==='d'?'Ten drybling miał ':'To podanie miało ')+R.p+'% szans'}${R.card?'. Gol numer '+D.g+' dzisiaj: '+losK(R.card):''}</span></div>`:''}${left?`<button class="btn big akgo" type="button" data-act="ak" data-id="n">${D.n?'Następna akcja':'Zacznij akcję'}</button>`:'<p class="tdn">Na dziś koniec. Nowe akcje po północy.</p>'}`;
  const tip=busy?'':A?(G?(G.o==='d'?'Udany drybling, miał ':'Celne podanie, miało ')+'<b>'+G.p+'%</b> szans. ':'')+(last?'Koniec podań. <b>Teraz strzelaj.</b>':`Zostały <b>${AK_ST-A.s}</b> ${AK_ST-A.s===1?'zagranie':'zagrania'} przed strzałem, ale możesz strzelić już teraz.`):R||D.n?'':'Masz piłkę i najwyżej trzy zagrania przed strzałem. Nie musisz użyć wszystkich, strzelać możesz w każdej chwili. Sam oceń, kto jest wolny.';
  return `<div class="trv3 jobv"><div class="jobbar">${back}</div><div class="cols"><section class="panel jobm"><div class="in"><div class="tdh"><b>Rozegraj akcję</b><span>${A||busy?'akcja '+D.n+' z '+AK_N:left?'zostało '+left+' z '+AK_N:'wróć jutro'}</span></div>
  <div class="akb" id="akb"><svg viewBox="0 12 ${AKV.w} 598" role="img" aria-label="Boisko z akcją">${akPitch()}${men}</svg>${R&&!busy?`<b class="ako ${R.k==='g'?'g':''}">${AKRN[R.k][0]}</b>`:''}</div><p class="akt0">${tip}</p>${ctl}</div></section>
  <section class="panel jobx"><h2>Dziś</h2><div class="in"><div class="akr" aria-label="Wyniki dzisiejszych akcji">${Array.from({length:AK_N},(_,i)=>{const k=(D.r||[])[i];return `<i class="${k||''}" title="${k?AKRN[k][0]:'jeszcze nie grana'}"></i>`}).join('')}</div><div class="cpr">${row('Gole',D.g+' z '+(D.r||[]).length)}${row('Zarobek',eurK(D.e))}${row('Talent','+'+D.t)}</div><h3>Nagrody</h3><div class="cpr rwd">${row('Gol',eurK(akEur('g'))+' i +'+AK_T+' talentu')}${row('Celny strzał',eurK(akEur('o')))}${row('Strzał obok bramki',eurK(akEur('m')))}${row('Drugi gol w dniu',losK(AK_W[2]))}${row('Trzeci gol w dniu',losK(AK_W[3]))}</div></div></section>
  <section class="trday span"><div class="kst jobn dst">${clSt(fmt(L.n),'Rozegrane akcje')}${clSt(fmt(L.g),'Gole')}${clSt(L.n?Math.round(100*L.g/L.n)+'%':'–','Skuteczność')}${clSt(fmt(L.c),'Dni z trzema golami')}</div></section>
  <div class="span trmin">${clHow('Od czego zależą szanse','<p class="note"><b>Podanie:</b> im krótsze i im mniej obrońców na drodze piłki, tym pewniejsze. Pilnowany kolega trudniej je przyjmie. <b>Drybling</b> przesuwa Cię o 6 metrów w stronę bramki. <b>Strzał</b> zależy od odległości, kąta i obrońców na linii strzału.</p><p class="note">Po każdym udanym zagraniu najbliższy obrońca doskakuje do piłki, a reszta przesuwa się w jej stronę. Podanie na skrzydło ściąga więc obronę z środka. Koledzy sami wychodzą na pozycje i nigdy nie są na spalonym.</p><p class="note">Liczby na przyciskach to odległości. Szansę zagrania poznajesz dopiero po nim. Każda akcja zaczyna się od nowego, losowego ustawienia, a dwóch kolegów jest na początku ściśle krytych.</p><p class="note">Pomagają też umiejętności: Podania przy podaniach, Szybkość przy dryblingu, Strzały przy strzale. Strata albo strzał kończy akcję, a rozpoczętą akcję możesz dokończyć później.</p>')}</div></div></div>`}
// Konkurs rzutów karnych: bez stawek, pięć strzałów dziennie. Sześć pól bramki to przyciski; po strzale widać, gdzie rzucił się bramkarz
// Scena w jednostkach 1000x550: linia bramkowa na y=378, światło bramki x 140-861, y 125-378 (tło: build/karne/tlo.py)
// Po strzale leci animacja (rozbieg, piłka, rzut bramkarza), potem bramkarz wraca na środek i dopiero wtedy można strzelać dalej
let penAt=0,penRaf=0;const PEN_SHOW=2500,PKT={k:320,f:420},PVB=()=>innerWidth<700?[110,30,780,520]:[0,0,1000,550];
// Pozy bramkarza: plik, proporcje, wysokość, punkt zaczepienia (stopy albo dłonie) jako część obrazka
const BRP={s:['1',.926,169.5,.5,.985],l:['2',2.552,93.2,.96,.38],u:['3',.988,179.4,.94,.09],j:['4',.238,245.7,.5,.07],k:['5',.887,121.4,.5,.98],x:['6',.659,125.8,.5,.985]};
const PCX=[215,500,785],PCY=[160,330];
// po wysokiej obronie bramkarz ląduje: z rzutu na trawę, z wyskoku na nogi
function penPose(R,t){
  const K=penPose0(R,t),T=PKT.k+PKT.f+260;if(!R||t<T||R.goal&&t>1500)return K;const a=Math.min(1,(t-T)/260);
  if(K.p==='u')return a<.45?{...K,y:K.y+a*170}:{...K,p:'l',y:252+80*Math.min(1,(a-.45)/.55)};
  if(K.p==='j')return a<.6?K:{p:'s',x:500,y:380,m:1};return K}
function penPose0(R,t){
  const e=x=>x<0?0:x>1?1:1-(1-x)**2,S0={p:'s',x:500,y:380,m:1};if(!R||t<PKT.k+30)return S0;
  const col=R.z%3,top=R.z<3,side=R.kc===0?-1:1,sv=!R.goal&&!R.miss,a=e((t-PKT.k-30)/(PKT.f-20)),mix=(p,q)=>p+(q-p)*a;
  if(R.goal&&t>1500)return {p:'x',x:R.kc===1?500:500+side*170,y:384,m:side};
  if(R.kc===1){if(col!==1||R.miss)return col===1?{p:'j',x:500,y:mix(185,150),m:1}:{...S0,x:500+(col?1:-1)*mix(0,26)};return top?{p:'j',x:500,y:mix(185,sv?148:158),m:1}:{p:'k',x:500,y:384,m:1}}
  const hi=sv?top:R.kc===col?false:top,q=sv?[PCX[col],PCY[top?0:1]]:[PCX[R.kc]-side*(R.kc===col?18:8),hi?176:332];
  return {p:hi?'u':'l',x:mix(500+side*70,q[0]),y:mix(hi?250:300,q[1]),m:side}}
function penBall(R,t){
  const T=PKT.k+PKT.f;if(!R||t<PKT.k)return [500,512,1.45,0,1];
  const col=R.z%3,top=R.z<3,X=PCX[col],Y=R.miss?78:PCY[top?0:1],a=(t-PKT.k)/PKT.f;
  if(a<1)return [500+(X-500)*a,512+(Y-512)*(1-(1-a)**1.25)-(top?0:10)*Math.sin(Math.PI*a),1.45-(R.miss?.7:.5)*a,a*520,1];
  const u=Math.min(1,(t-T)/520);
  if(R.miss)return [X+(X-500)*.12*u,Y-34*u,.75-.25*u,520+u*300,1-u];
  if(!R.goal){const d=col===1?.5:col?1:-1;return [X+d*92*u,Y+(424-Y)*u*u,.95+.25*u,520+d*400*u,1]}
  const g=355,b=u<.62?(u/.62)**2:1-.16*Math.sin(Math.PI*(u-.62)/.38);return [X+(500-X)*.05*u,Y+(g-Y)*(Y>g-20?u:b),.88,520+u*160,1]}
function penPut(t){
  const B=$('#psc');if(!B)return;const live=penRes&&t<PEN_SHOW,R=live?penRes:null,K=penPose(R,t),b=BRP[K.p],w=b[1]*b[2],k=B.querySelector('.pk'),im=B.querySelectorAll('.pk image');
  k.setAttribute('transform',`translate(${K.x.toFixed(1)} ${K.y.toFixed(1)}) scale(${K.m} 1)`);im.forEach(g=>g.style.display=g.dataset.p===K.p?'':'none');
  B.querySelector('.pks').setAttribute('cx',(K.x-(K.p==='l'||K.p==='u'?K.m*w*.5:0)).toFixed(1));
  const p=penBall(R,t),T=PKT.k+PKT.f,back=R&&R.goal&&t>=T;B.querySelectorAll('.pb').forEach((g,i)=>{g.style.display=!!back===!i?'':'none';g.setAttribute('transform',`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${p[2].toFixed(3)}) rotate(${p[3].toFixed(0)})`);g.style.opacity=p[4]});
  const r=R?Math.min(1,t/PKT.k):0,q=1-(1-r)**2;B.querySelector('.pj').setAttribute('transform',`translate(${(338+74*q).toFixed(1)} ${(547-12*q-6*Math.abs(Math.sin(r*Math.PI*2))).toFixed(1)})`);
  // siatka wybrzusza się w miejscu, w które wpadła piłka
  const n=B.querySelector('.pn'),v=back?(t-T)/620:2;if(v<1){const X=PCX[R.z%3],Y=PCY[R.z<3?0:1],z=1+.16*Math.exp(-3*v)*Math.abs(Math.cos(v*9));n.style.display='';n.querySelector('image').setAttribute('transform',`translate(${X} ${Y}) scale(${z.toFixed(3)}) translate(${-X} ${-Y})`);B.querySelector('#pnc circle').setAttribute('cx',X);B.querySelector('#pnc circle').setAttribute('cy',Y)}else n.style.display='none'}
function penLoop(){cancelAnimationFrame(penRaf);const q=matchMedia('(prefers-reduced-motion:reduce)').matches,f=()=>{if(!$('#psc'))return;const t=Date.now()-penAt;penPut(q&&t<PEN_SHOW?Math.max(t,1300):t);if(penRes&&t<PEN_SHOW)penRaf=requestAnimationFrame(f)};f()}
function penView(back){
  ensureTrain();const live=!!penRes&&Date.now()-penAt<PEN_SHOW,D=S.day,left=Math.max(0,PEN_MAX-(D.pen||0)),R=penRes,P=S.pen||{n:0,g:0,s5:0},ZN=['lewy górny róg','środek pod poprzeczkę','prawy górny róg','lewy dolny róg','środek po ziemi','prawy dolny róg'],KN=['w lewo','na środku','w prawo'],V=PVB(),dl=live?` style="animation-delay:${Math.max(0,PKT.k+PKT.f+60-(Date.now()-penAt))}ms"`:'';
  const out=R?`<div class="pnres ${R.goal?'win':'loss'}${live?' psw':''}"${dl}><b>${R.goal?'Gol! +'+fmt(R.e)+' €':R.miss?'Nad poprzeczką':'Bramkarz obronił'}</b><span>${ZN[R.z]}, bramkarz ${KN[R.kc]}${R.card?'. Komplet pięciu goli: losowanie karty':''}</span></div>`:`<p class="tdn">${left?'Wybierz miejsce w bramce i strzelaj.':'Na dziś koniec. Nowe strzały po północy.'}</p>`,row=(a,b)=>`<div><span>${a}</span><b class="num">${b}</b></div>`,L=S.penLog||[];
  const pc=(x,o,w)=>(100*(x-o)/w).toFixed(2)+'%',img='<image href="img/mecz/karne.webp" width="1000" height="550" preserveAspectRatio="none"/>',ball=`<g class="pb"><ellipse cy="12" rx="12" ry="3.500" fill="#000" opacity=".28"/><image href="img/mecz/pilka.webp" x="-13" y="-13" width="26" height="26"/></g>`;
  setTimeout(penLoop,0);
  return `<div class="trv3 jobv"><div class="jobbar">${back}</div><div class="cols"><section class="panel jobm"><div class="in"><div class="tdh"><b>Rzuty karne</b><span>${left?'zostało '+left+' z '+PEN_MAX:'wróć jutro'}</span></div>
  <div class="psc" id="psc" role="group" aria-label="Bramka"><svg viewBox="${V.join(' ')}" aria-hidden="true"><defs><clipPath id="pnc"><circle r="74"/></clipPath><clipPath id="pnr"><path d="M141 127H859V358H806L859 374H141L194 358H141z"/></clipPath></defs>${img}<g clip-path="url(#pnr)"><g class="pn" clip-path="url(#pnc)" style="display:none">${img}</g></g>${ball}<ellipse class="pks" cx="500" cy="381" rx="62" ry="8" fill="#000" opacity=".3"/><g class="pk">${Object.entries(BRP).map(([k,b])=>`<image data-p="${k}" href="img/mecz/br-${b[0]}.webp" x="${(-b[1]*b[2]*b[3]).toFixed(1)}" y="${(-b[2]*b[4]).toFixed(1)}" width="${(b[1]*b[2]).toFixed(1)}" height="${b[2]}"/>`).join('')}</g>${ball}<g class="pj"><ellipse rx="58" ry="9" cy="-3" fill="#000" opacity=".3"/><image href="img/mecz/karne-ja.webp" x="-118" y="-264" width="217" height="264"/></g></svg>
  ${left&&!live?ZN.map((n,z)=>`<button type="button" class="psz" data-act="pen" data-id="${z}" aria-label="Strzał: ${n}" style="left:${pc(140+z%3*240.5,V[0],V[2])};top:${pc(z<3?125:251,V[1],V[3])};width:${pc(240.5,0,V[2])};height:${pc(126.5,0,V[3])}"><i></i></button>`).join(''):''}${live?`<b class="ako pso ${R.goal?'g':''}"${dl}>${R.goal?'Gol!':R.miss?'Pudło!':'Obrona!'}</b>`:''}</div>${out}</div></section>
  <section class="panel jobx"><h2>Dziś</h2><div class="in"><div class="akr" aria-label="Wyniki dzisiejszych strzałów">${Array.from({length:PEN_MAX},(_,i)=>{const n=D.pen||0,x=i<n&&(!live||i<n-1)?L[n-1-i]:null;return `<i class="${x?(x.g?'g':'m'):''}" title="${x?(x.g?'gol':x.m?'pudło':'obrona'):'jeszcze nie strzelany'}"></i>`}).join('')}</div><div class="cpr">${row('Gole',(D.penG||0)-(live?R.goal:0)+' z '+((D.pen||0)-(live?1:0)))}${row('Zarobek',eurK((D.penE||0)-(live?R.e:0)))}${row('Nagroda za gola','<b class="rwd">'+eurK(penPrize())+'</b>')}${row('Pięć goli z pięciu','1 losowanie karty')}</div></div></section>
  <section class="trday span"><div class="kst jobn dst">${clSt(fmt(P.n),'Wszystkie strzały')}${clSt(fmt(P.g||0),'Gole')}${clSt(P.n?Math.round(P.g/P.n*100)+'%':'–','Skuteczność')}${clSt(fmt(P.s5||0),'Komplety 5 z 5')}</div>${L.length>(live?1:0)?`<div class="pnlog">${L.slice(live?1:0).map(x=>`<span title="${LGD.format(x.t)}, ${LGT.format(x.t)}"><b class="${x.g?'dok':'dno'}">${x.g?'gol':x.m?'pudło':'obrona'}</b>${ZN[x.z]||''}</span>`).join('')}</div>`:''}</section>
  <div class="span trmin">${clHow('Jak strzelać','<p class="note">Bramkarz pamięta Twoje dzisiejsze strzały i częściej rzuca się tam, gdzie już strzelałeś, więc zmieniaj rogi. Strzał po ziemi wpada, gdy bramkarz wybierze inną stronę. Strzał górą broni tylko w połowie przypadków, ale co siódmy taki strzał leci nad poprzeczką. Konkurs jest darmowy i nie ma w nim stawek.</p>')}</div></div></div>`;
}
function casView(back){
  ensureTrain();const D=S.day,left=CAS_MAX-(D.cas||0),R=casRes,mn=casMin(),mx=Math.min(casMax(),Math.max(mn,Math.floor(S.eur))),net=D.casNet||0,C=S.cas||{n:0,net:0,best:0};
  if(!(casStake>=mn))casStake=mn;if(casStake>casMax())casStake=casMax();
  const cell=(b,t,c,st)=>`<button class="rc ${c||''}" data-act="rbet" data-id="${b}" aria-pressed="${casBet===b}" style="${st||''}">${t}</button>`,num=n=>cell('n'+n,n,RED.includes(n)?'red':'blk'),GN={r:'Ruletka',d:'Kości',c:'Rzut monetą'};
  const menu=`<section class="panel"><h2>Kasyno</h2><nav class="vmenu" aria-label="Gra">${[['r','Ruletka','numer płaci 36×'],['d','Kości','wyższa suma wygrywa'],['c','Rzut monetą','orzeł albo reszka']].map(t=>`<button type="button" data-act="castab" data-id="${t[0]}" aria-pressed="${casTab===t[0]}"><span>${t[1]}</span><small>${t[2]}</small></button>`).join('')}</nav></section>
  <section class="panel"><h2>Dziś <span class="num">${Math.max(0,left)} z ${CAS_MAX} gier</span></h2><div class="in pside"><div class="kvl"><div class="kv"><span>Bilans dnia</span><b class="num ${net>0?'up':net<0?'dn':''}">${net>0?'+':''}${fmt(net)} €</b></div><div class="kv"><span>Stawka od</span><b class="num">${fmt(mn)} €</b></div><div class="kv"><span>Stawka do</span><b class="num">${fmt(casMax())} €</b></div><div class="kv"><span>Wszystkie gry</span><b class="num">${fmt(C.n)}</b></div><div class="kv"><span>Bilans łączny</span><b class="num ${C.net>0?'up':C.net<0?'dn':''}">${C.net>0?'+':''}${fmt(C.net)} €</b></div><div class="kv"><span>Najwyższa wygrana</span><b class="num">${fmt(C.best)} €</b></div></div></div></section>`;
  const stake=`<div class="stk"><label class="field">Stawka (€)<input id="f-stake" type="number" min="${mn}" max="${casMax()}" step="100" inputmode="numeric" value="${Math.floor(casStake)}"></label><div class="seg">${[['min','Min'],['half','½'],['dbl','×2'],['max','Max']].map(b=>`<button class="btn ghost" type="button" data-act="stk" data-id="${b[0]}">${b[1]}</button>`).join('')}</div><span class="note">możliwa wygrana: <b class="num">${fmt(Math.round(Math.floor(casStake)*(casTab==='r'?(casBet&&casBet[0]==='n'?36:casBet&&casBet[0]==='d'?3:2):CAS_PAY))-Math.floor(casStake))} €</b></span></div>`;
  const out=R&&R.g===casTab?`<div class="casres ${R.d>0?'win':R.d<0?'loss':''}"><b>${R.d>0?'Wygrana +'+fmt(R.d)+' €':R.d<0?'Przegrana −'+fmt(-R.d)+' €':'Remis, stawka wróciła'}</b><span class="note">stawka ${fmt(R.x)} €</span></div>`:'';
  let game;
  if(casTab==='d'){
    const hand=(t,a)=>`<div class="hand"><span class="note">${t}</span><div>${a?a.map(dieSvg).join(''):dieSvg(0)+dieSvg(0)}</div><b class="num">${a?a[0]+a[1]:'?'}</b></div>`;
    game=`<p class="lead">Ty i krupier rzucacie dwiema kośćmi. Wyższa suma wygrywa, przy remisie stawka wraca.</p>
    <div class="felt dicef">${hand('Ty',R&&R.g==='d'?R.a:null)}<span class="vsx">kontra</span>${hand('Krupier',R&&R.g==='d'?R.b:null)}</div>${out}${stake}
    <div class="trgo"><button class="btn big" data-act="dice" ${left>0?'':'disabled'}>Rzuć kośćmi</button></div>`;
  }else if(casTab==='c'){
    game=`<p class="lead">Wybierz stronę monety. Trafienie wypłaca ${String(CAS_PAY).replace('.',',')}× stawki.</p>
    <div class="felt coinf">${R&&R.g==='c'?`<div class="hand"><span class="note">Wypadło</span>${coinSvg(R.res,1)}<b>${R.res==='o'?'orzeł':'reszka'}</b><span class="note">Twój typ: ${R.side==='o'?'orzeł':'reszka'}</span></div>`:`<div class="hand"><span class="note">Moneta czeka</span>${coinSvg('o',1)}</div>`}</div>${out}${stake}
    <div class="trgo"><button class="btn big" data-act="coin" data-id="o" ${left>0?'':'disabled'}>${coinSvg('o')}Stawiam na orła</button><button class="btn big" data-act="coin" data-id="r" ${left>0?'':'disabled'}>${coinSvg('r')}Stawiam na reszkę</button></div>`;
  }else{
    game=`<p class="lead">Ruletka z jednym zerem. Wybierz jedno pole na stole, ustaw stawkę i zakręć.</p>
    <div class="felt"><div class="tbl"><div class="rb">${cell('n0','0','zero','grid-row:1/4')}${[3,2,1].map(r=>Array.from({length:12},(_,i)=>num(i*3+r)).join('')).join('')}
    <span></span>${cell('d1','1 do 12','','grid-column:span 4')}${cell('d2','13 do 24','','grid-column:span 4')}${cell('d3','25 do 36','','grid-column:span 4')}
    <span></span>${cell('low','1 do 18','','grid-column:span 2')}${cell('even','Parzyste','','grid-column:span 2')}${cell('red','Czerwone','red','grid-column:span 2')}${cell('black','Czarne','blk','grid-column:span 2')}${cell('odd','Nieparzyste','','grid-column:span 2')}${cell('high','19 do 36','','grid-column:span 2')}</div></div>
    <div class="rres">${R&&R.g==='r'?`<span class="note">Wypadło</span><i class="rnum ${R.n?(RED.includes(R.n)?'red':'blk'):'zero'}">${R.n}</i><span class="note">Twoje pole: ${betName(R.bet)}</span>`:`<span class="note">Twoje pole</span><b>${casBet?betName(casBet):'nie wybrano'}</b>`}</div></div>${out}${stake}
    <div class="trgo"><button class="btn big" data-act="spin" ${left>0&&casBet?'':'disabled'}>Zakręć</button><span class="note">${casBet?'Stawiasz na: '+betName(casBet)+'.':'Najpierw kliknij pole na stole.'}</span></div>`;
  }
  const day=t=>new Date(t).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'}),log=S.casLog||[];
  const body=`<section class="panel span"><h2>${GN[casTab]||GN.r} <span class="num">${Math.max(0,left)} z ${CAS_MAX} gier na dziś</span></h2><div class="in">${game}
  <h3 class="sec">Ostatnie gry</h3>${log.length?`<div class="evt">${log.map(e=>`<div class="ev ${e.d>0?'win':e.d<0?'loss':'draw'}"><time>${day(e.t)}</time><span>${GN[e.g]}: stawka ${fmt(e.x)} €, ${e.d>0?'wygrana +'+fmt(e.d)+' €':e.d<0?'przegrana −'+fmt(-e.d)+' €':'remis'}</span></div>`).join('')}</div>`:'<p class="empty">Jeszcze nie grałeś.</p>'}
  <h3 class="sec">Zasady i wypłaty</h3>
  <div class="rewg"><div class="kv"><span>Ruletka: numer</span><b>36× stawki</b></div><div class="kv"><span>Ruletka: tuzin</span><b>3× stawki</b></div><div class="kv"><span>Ruletka: kolor, parzyste, połowa</span><b>2× stawki</b></div><div class="kv"><span>Kości: wyższa suma</span><b>${String(CAS_PAY).replace('.',',')}× stawki</b></div><div class="kv"><span>Kości: remis</span><b>stawka wraca</b></div><div class="kv"><span>Moneta: trafienie</span><b>${String(CAS_PAY).replace('.',',')}× stawki</b></div></div>
  <p class="note">Gra toczy się wyłącznie o euro z gry. Stawka zależy od Twoich zarobków w pracy: teraz od ${fmt(mn)} do ${fmt(casMax())} €, najwyżej ${CAS_MAX} gier dziennie. W każdej grze kasyno ma niewielką przewagę, około 2–3%, więc na dłuższą metę kasyno wygrywa. To rozrywka, a nie sposób na zarabianie.</p></div></section>`;
  return `<div class="trn"><div class="trside">${back}${menu}</div><div class="cols">${body}</div></div>`;
}
// Praca: menu z boku, w środku wybrana praca z kalkulatorem wypłaty albo drabinka ofert
let workTab='p',workN=0,jobManual=false;
// Ikona pracy: numery z JOB_ICO mają własną grafikę img/praca/NN.webp, reszta wspólną teczkę
const JOB_ICO=JOBS.map((j,i)=>i+1);
function jobImg(i){return 'img/praca/'+(JOB_ICO.includes(i+1)?String(i+1).padStart(2,'0'):'praca')+'.webp'}
function workPay(J,n){return Math.round(jobRate(J)*n*(evToday('pay')?1.25:1)*(1+TS_K.eur*tsL(2)))}
function wkLeftTxt(){const W=S&&S.shift;if(!W)return '';const l=Math.max(0,Math.ceil((W.end-now())/1000)),m=Math.floor(l/60),h=Math.floor(m/60);return (h?h+':'+String(m%60).padStart(2,'0'):m)+':'+String(l%60).padStart(2,'0')}
function wkPct(){const W=S&&S.shift;return W?Math.max(0,Math.min(100,(now()-W.at)/Math.max(1,W.end-W.at)*100)):0}
function workView(back){
  ensureTrain();const W=S.shift||null,U=um(),e=energy(),D=S.day,open=JOBS.filter(j=>U>=j.req),next=JOBS.find(j=>U<j.req);if(!jobManual||jobSel<0||U<JOBS[jobSel].req){jobSel=bestJob();jobManual=false}
  const J=JOBS[jobSel],rate=jobRate(J),pay=evToday('pay'),pm=Math.round((prodMult()-1)*100),wl=workLeft(),can=Math.min(e,wl);workN=Math.max(0,Math.min(can,Math.floor(workN)||0));if(!workN&&can)workN=can;
  // Praca bez bocznej kolumny: zakładki u góry, kafel pracy i kafel następnej oferty obok siebie, na dole pasek dnia.
  const tabs=`<div class="jobbar">${back}<nav class="toptabs" aria-label="Praca">${[['p','Idź do pracy'],['o','Oferty pracy']].map(t=>`<button type="button" data-act="worktab" data-id="${t[0]}" aria-pressed="${(workTab==='o'?'o':'p')===t[0]}">${t[1]}</button>`).join('')}</nav></div>`;
  const ico=j=>`<i class="jobic" aria-hidden="true"><img src="${jobImg(j.i)}" alt="" loading="lazy"></i>`,bolt='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',st=(v,l,id)=>`<div><b class="num"${id?` id="${id}"`:''}>${v}</b><span>${l}</span></div>`;
  let body;
  if(workTab==='o'){
    // Oferty: najpierw dostępne od najlepszej, potem zablokowane od najbliższej
    const list=open.slice().reverse().concat(JOBS.filter(j=>U<j.req));
    body=`<div class="span trmin"><div class="sktiles">${list.map(j=>{const ok=U>=j.req,on=j.i===jobSel;return `<div class="sktile${on?' run':''}${ok?'':' off'}" style="--c:${ok?'var(--accent)':'var(--line)'}"><b>${j.n}${on?'<span class="tag on">wybrana</span>':''}</b><i aria-hidden="true"><img src="${jobImg(j.i)}" alt="" loading="lazy"></i><span class="skl"><strong class="num">${fmt(jobRate(j))} €</strong><em class="mst hi">za energię</em></span><span class="skw">${fmt(workPay(j,100))} € za 100 energii</span><span class="skc">${on?'<button type="button" class="skbt" data-act="worktab" data-id="p">Idź do pracy</button>':ok?`<button type="button" class="skbt" data-act="job" data-id="${j.i}" aria-label="Wybierz pracę: ${j.n}">Wybierz</button>`:`<span class="skp">od ${fmt(j.req)} um · brakuje ${fmt(j.req-U)}</span>`}</span></div>`}).join('')}</div>
    <details class="hint trhow" ${trHow?'open':''}><summary>Jak działają oferty</summary><p class="note">Im więcej masz um z treningu (teraz ${fmt(U)}), tym lepsze oferty. Stawki zawierają już Twoją premię za Produkcję${pay?' i dzisiejszy Dzień wypłaty (+25%)':''}. Lepsza praca zawsze płaci więcej, więc gra sama wybiera najlepszą dostępną.</p></details></div>`;
  }else{
    body=`${!W&&wl?restBar():''}<section class="panel jobm"><div class="in">
    <div class="jobh">${ico(W&&JOBS[W.i]||J)}<div><h2>${(W&&JOBS[W.i]||J).n}</h2><p>${W?'Jesteś w pracy':fmt(rate)+' € za punkt energii'}${pay?' <span class="tag on">Dzień wypłaty +25%</span>':''}</p></div></div>
    ${W?`<div class="kst jobn">${st(wkLeftTxt(),'Do końca zmiany','wk-end')}${st(fmt(W.pay)+' €','Wypłata po zmianie')}${st('+'+fmt(W.pr||0),'Produkcja')}</div><div class="bar"><i id="wk-bar" style="width:${wkPct()}%"></i></div><p class="tdn">Zmiana trwa ${wkDur(W.n*WORK_MS)} (${W.n} energii). W tym czasie możesz normalnie trenować.</p>`
    :can?`<form class="jobf" id="workform"><div class="jobe"><label for="f-work">Energia</label><input id="f-work" type="number" min="1" max="${can}" step="1" inputmode="numeric" value="${workN||''}" placeholder="do ${can}">${[['10','10'],['50','50'],['100','100'],['all','Cała']].map(x=>`<button class="tdb gh" type="button" data-act="wkn" data-id="${x[0]}">${x[1]}</button>`).join('')}</div>
    <div class="kst jobn">${st(fmt(workPay(J,workN))+' €','Wypłata','wk-pay')}${st(workN?wkDur(workN*WORK_MS):'0 min','Czas pracy','wk-time')}${st('+'+fmt(Math.floor(workN/2)),'Produkcja','wk-prod')}${st(e-workN,'Zostanie energii','wk-left')}</div>
    <button class="btn big" type="submit">Pracuj</button></form>`
    :`<p class="empty">${!wl?'Dzienny limit pracy jest wykorzystany. Wróć jutro.':'Nie masz energii. Wraca 1 punkt co 90 sekund.'}</p>`}</div></section>
    <section class="panel jobx"><h2>Następna oferta</h2><div class="in">${next?`<div class="jobh">${ico(next)}<div><h3>${next.n}</h3><p>${fmt(jobRate(next))} € za energię</p></div></div><div class="bar"><i style="width:${Math.min(100,U/next.req*100)}%"></i></div><p class="tdn">Brakuje <b>${fmt(next.req-U)} um</b> z treningu do ${fmt(next.req)}.</p><button class="lnk" type="button" data-act="worktab" data-id="o">Wszystkie oferty</button>`:'<p class="tdn">Masz już najlepszą pracę w grze.</p>'}</div></section>
    <section class="trday span" aria-label="Praca dziś"><div class="tdh"><b>Dziś w pracy</b><span class="num">${fmt(D.wkE||0)} / ${WORK_CAP} energii</span></div><div class="bar"><i style="width:${Math.min(100,(D.wkE||0)/WORK_CAP*100)}%"></i></div>
    <p class="ksub">Zarobione <b>${fmt(D.wk||0)} €</b> · Produkcja <b>${fmt(S.sk.produkcja)}</b> · Premia do stawki <b>+${pm}%</b></p>
    <details class="hint trhow" ${trHow?'open':''}><summary>Jak działa praca</summary><p class="tdn">Wydajesz energię i idziesz na zmianę: ${WORK_MS/1000} sekund za każdy punkt. Wypłata przychodzi po zakończeniu, także gdy gra jest zamknięta. Dziennie przepracujesz najwyżej ${WORK_CAP} energii, najlepiej tej, która zostaje po treningu.</p><p class="tdn">Każde 2 punkty energii w pracy to +1 Produkcji, która podnosi stawkę, coraz wolniej, najwyżej o 100%. Lepsze prace odblokowują się razem z um z treningu. Od Twojej stawki liczą się też kontrakt sponsora, nagrody za obecność, ceny losowań kart, nagrody za rzuty karne i zarobek fabryki.</p></details></section>`;
  }
  return `<div class="trv3 jobv">${tabs}<div class="cols">${body}</div></div>`;
}
// Bank: u góry lokata z liczbami i zapełnieniem limitu, pod spodem dwa równe kafle, wpłata i wypłata
let bkIn='',bkOut='';
function bankCan(o){return o?bankBal():Math.max(0,Math.min(Math.floor(S.eur),bankMax()-bankBal()))}
function bankPrev(){const n=Math.min(bankCan(0),Math.floor(+bkIn)||0);return n>0?'Dziennie zarobisz o '+fmt(Math.floor(n*BANK_RATE))+' € więcej.':'Możesz wpłacić do '+fmt(bankCan(0))+' €.'}
function bankView(back){
  const b=bankBal(),d=bankDaily(),mx=bankMax(),days=Math.max(0,Math.ceil(BANK_DAYS-(now()-S.bank.at)/864e5)),st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`;
  const quick=(o,can)=>[['25','25%'],['50','50%'],['100','Wszystko']].map(x=>`<button class="tdb gh" type="button" data-act="bkq" data-id="${o}:${x[0]}" ${can?'':'disabled'}>${x[1]}</button>`).join('');
  const box=(o,form,id,t,val,can,btn,note)=>`<section class="panel"><h2>${t}</h2><div class="in"><form class="jobf" id="${form}"><div class="jobe bke"><label for="${id}">Kwota</label><input id="${id}" type="number" min="1" step="1" inputmode="numeric" value="${val}" placeholder="0" ${can?'':'disabled'}>${quick(o,can)}</div><p class="tdn"${o?'':' id="bk-prev"'}>${note}</p><button class="btn big" type="submit" ${can?'':'disabled'}>${btn}</button></form></div></section>`;
  const ci=bankCan(0),full=mx-b<1;
  return `<div class="trv3 jobv bankv">${back}<div class="cols"><section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic" aria-hidden="true"><img src="img/bank/bank.webp" alt=""></i><div><h2>Lokata</h2><p>${String(Math.round(BANK_RATE*1000)/10).replace('.',',')}% dziennie</p></div></div>
    <div class="kst jobn">${st(fmt(b)+' €','Masz w banku')}${st(b&&!d?'wstrzymane':'+'+fmt(d)+' €','Odsetki dziennie')}${st(fmt(b-S.bank.amt)+' €','Narosło od ostatniej operacji')}${st(b?days+(days===1?' dzień':' dni'):'—','Jeszcze rosną odsetki')}</div>
    <div class="bar"><i style="width:${Math.min(100,b/mx*100)}%"></i></div><p class="tdn">Lokata zapełniona w <b>${Math.min(100,Math.floor(b/mx*100))}%</b>, mieści najwyżej ${fmt(mx)} €.${b&&!d?' <b>Odsetki stoją: zrób dowolną wpłatę albo wypłatę, żeby znów rosły.</b>':''}</p>
    <details class="hint trhow" ${trHow?'open':''}><summary>Jak działa bank</summary><p class="tdn">Pieniądze wypłacisz w dowolnej chwili, w całości albo w części, bez utraty odsetek. Limit lokaty rośnie razem z Twoją stawką w pracy.</p><p class="tdn">Odsetki naliczają się najwyżej przez ${BANK_DAYS} dni od ostatniej wpłaty lub wypłaty. Każda operacja dolicza je do lokaty i liczy ${BANK_DAYS} dni od nowa, więc wystarczy zajrzeć raz w tygodniu.</p></details></div></section>
    ${box(0,'bankform','f-bank','Wpłać',bkIn,ci>0,'Wpłać na lokatę',full?'Lokata jest pełna.':ci>0?bankPrev():'Nie masz euro do wpłacenia.')}${box(1,'boutform','f-bout','Wypłać',bkOut,b>0,'Wypłać na konto',b?'Możesz wypłacić do '+fmt(b)+' €.':'Lokata jest pusta.')}</div></div>`;
}
// Fabryka łatek: menu z boku, a w środku szycie, gotowe łatki albo magazyn i rozbudowa
let fabTab='a',fabAll=false,ptPick={};
function patchIcon(t,big){const n=Math.max(1,Math.min(TIERS.length,(+t||0)+1));return `<img class="iico${big?' big':''} ptimg" src="img/latki/latka-${n<10?'0':''}${n}.webp" alt="" width="168" height="168" loading="lazy" decoding="sync">`}
function ptDur(ms){const m=Math.round(ms/60000);return m<60?m+' min':Math.floor(m/60)+' godz.'+(m%60?' '+m%60+' min':'')}
function fabView(back){
  ensureTrain();const P=S.pt||{cur:null,list:[]},n=nici(),U=um(),top=TIERS.reduce((b,r,t)=>U>=r?t:b,0),cur=P.cur,free=P.list.filter(p=>!p.on).length;
  if(fabTab==='r')fabTab='a';
  // Fabryka bez bocznej kolumny: Przegląd (magazyn, nici, szycie), Szyj łatkę i Moje łatki jako kafle
  const tabs=`<div class="jobbar">${back}<nav class="toptabs ptt3" aria-label="Fabryka">${[['a','Fabryka'],['s','Szyj łatkę'],['m','Moje łatki']].map(t=>`<button type="button" data-act="fabtab" data-id="${t[0]}" aria-pressed="${fabTab===t[0]}">${t[1]}${t[0]==='m'&&free?'<i class="trdot" role="img" aria-label="wolne łatki"></i>':''}</button>`).join('')}</nav></div>`;
  const st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`,how=(t,x)=>`<details class="hint trhow" ${trHow?'open':''}><summary>${t}</summary>${x}</details>`;
  const prog=cur?`<span class="skw skrun"><span class="skbar"><i id="pt-bar" data-ms="${ptCost(cur.t).ms}"></i></span><span id="pt-left" class="num"></span></span>`:'';
  const tile=o=>`<div class="sktile pttl${o.cls||''}" style="--c:${o.c||'var(--accent)'}"><b>${o.t}${o.tag?`<span class="tag on">${o.tag}</span>`:''}</b><i aria-hidden="true">${patchIcon(o.p)}</i><span class="skl"><strong class="num">+${fmt(ptB(o.p))}</strong><em class="mst hi">um${o.em?' · '+o.em:''}</em></span>${o.mid}<span class="skc">${o.act}</span></div>`,line=x=>`<span class="skw">${x}</span>`,cls=t=>'Klasa '+TNAME[t].replace(/i?ej$/,'a');
  let body;
  if(fabTab==='s'){
    const best=Math.min(top,2*S.fab.lv+1),list=TIERS.map((_,t)=>t).filter(t=>fabAll||(t<=best+1&&t>=best-4)||(cur&&cur.t===t)).reverse();
    body=`<div class="span trmin"><nav class="subtabs ptsub" aria-label="Które klasy">${[[0,'Klasy dla mnie'],[1,'Wszystkie klasy']].map(x=>`<button type="button" ${!!x[0]===fabAll?'':'data-act="faball"'} aria-pressed="${!!x[0]===fabAll}">${x[1]}</button>`).join('')}</nav>
    <div class="sktiles">${list.map(t=>{const c=ptCost(t),have=colCount(c.col),run=cur&&cur.t===t,lock=U<TIERS[t]||S.fab.lv<ptFabNeed(t),why=U<TIERS[t]?'od '+fmt(TIERS[t])+' um z treningu':S.fab.lv<ptFabNeed(t)?'od '+ptFabNeed(t)+'. poziomu fabryki':cur?'trwa inne szycie':have<c.n?'brakuje kart: masz '+have:n<c.nici?'brakuje nici: masz '+fmt(n):S.eur<c.eur?'brakuje euro: '+fmt(c.eur)+' €':'';
      return tile({p:t,t:cls(t),tag:run?'szyje się':'',cls:run?' run':why?' off':'',c:lock?'var(--line)':'',em:'<span class="ptsz">szycie </span>'+ptDur(c.ms),mid:run?prog:line(`<i class="dot" style="--cc:${COLS[c.col].c}"></i>${pl(c.n,KARTN)} ${COLS[c.col].n} · ${fmt(c.nici)} nici`),act:run?'<span class="skp">trafi do Moich łatek</span>':why?`<span class="skp">${why}</span>`:`<button type="button" class="skbt" data-act="ptSew" data-id="${t}" aria-label="Szyj łatkę klasy ${TNAME[t]}">Szyj</button><span class="skp">${fmt(c.eur)} €</span>`})}).join('')}</div>
    ${how('Jak działa szycie','<p class="note">Łatka dodaje stałą liczbę um do przedmiotu, do którego ją przyszyjesz: połowę bonusu przedmiotu tej samej klasy. Przed szyciem wybierasz, które karty z kolekcji oddasz. Naraz szyjesz jedną łatkę, także gdy nie grasz.</p>')}</div>`;
  }else if(fabTab==='m'){
    const frees={};for(const p of P.list)if(!p.on)frees[p.t]=(frees[p.t]||0)+1;const mg=Object.keys(frees).map(Number).filter(t=>frees[t]>=2&&t<TIERS.length-1).sort((a,b)=>b-a);
    const can=S.inv.map(id=>ITEM[id]).filter(it=>it&&!it.x&&!ptOf(it.id)).sort((a,b)=>(S.items[b.slot]===b.id)-(S.items[a.slot]===a.id)||b.b-a.b);
    const scrap=p=>`<button type="button" class="skx" data-act="ptScrap" data-id="${p.id}">Spruj · +${ptScrapNici(p.t)} nici</button>`;
    body=`<div class="span trmin">${P.list.length?`<div class="sktiles">${P.list.slice().sort((a,b)=>!!a.on-!!b.on||b.t-a.t).map(p=>{const it=p.on&&ITEM[p.on];return tile({p:p.t,t:cls(p.t),tag:it?'':'wolna',c:it?'':'var(--gold)',mid:it?line(`${it.n} · ${S.items[it.slot]===it.id?'założone':'w Szatni'}`):can.length?`<span class="skw"><select id="f-pt-${p.id}" data-pt="${p.id}" aria-label="Przyszyj do przedmiotu">${can.map(x=>`<option value="${x.id}" ${ptPick[p.id]===x.id?'selected':''}>${x.n}${S.items[x.slot]===x.id?' (założone)':''}</option>`).join('')}</select></span>`:line('brak wolnego przedmiotu'),act:it?`<button type="button" class="skx" data-act="ptOff" data-id="${p.id}" ${n>=ptOffCost(p.t)?'':'disabled'}>Odpruj · ${fmt(ptOffCost(p.t))} nici</button>`:(can.length?`<button type="button" class="skbt" data-act="ptOn" data-id="${p.id}">Przyszyj</button>`:'')+scrap(p)})}).join('')}</div>
    ${mg.length?`<div class="trday pthd"><div class="tdh"><b>Połącz dwie w jedną</b><span>z dwóch wolnych tej samej klasy</span></div></div><div class="sktiles">${mg.map(t=>{const why=U<TIERS[t+1]?'od '+fmt(TIERS[t+1])+' um z treningu':S.fab.lv<ptFabNeed(t+1)?'od '+ptFabNeed(t+1)+'. poziomu fabryki':n<ptMergeCost(t)?'brakuje nici: '+fmt(ptMergeCost(t)):'';return tile({p:t+1,t:cls(t+1),cls:why?' off':'',mid:line(`z ${frees[t]>2?'dwóch z '+frees[t]:'dwóch'} po +${fmt(ptB(t))} um`),act:why?`<span class="skp">${why}</span>`:`<button type="button" class="skbt" data-act="ptMerge" data-id="${t}">Połącz</button><span class="skp">${fmt(ptMergeCost(t))} nici</span>`})}).join('')}</div>`:''}`:`<section class="trday"><p class="tdn">Nie masz jeszcze żadnej łatki.</p><div><button type="button" class="tdb" data-act="fabtab" data-id="s">Uszyj pierwszą</button></div></section>`}
    ${how('Jak działają łatki',`<p class="note">Każdy przedmiot ze sklepu mieści jedną łatkę, a sprzętu legendy nie da się łatać. Odprucie kosztuje nici, a łatka wraca tutaj. Wolną łatkę możesz spruć i odzyskać część nici albo połączyć z drugą tej samej klasy w jedną wyższej. Masz ${P.list.length} z ${PT_MAX} miejsc.</p>`)}</div>`;
  }else{
    const sk=fabStock(),cap=fabRate()*8,mx=Math.min(TIERS.length-1,2*S.fab.lv+1),nb=NICI_BUY-(S.day.nici||0);
    body=`<section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic" aria-hidden="true"><img src="img/fabryka/fabryka.webp" alt=""></i><div><h2>Fabryka łatek</h2><p>poziom ${S.fab.lv} z 10</p></div></div>
    <div class="kst jobn ptn">${st(fmt(sk)+' €','W magazynie')}${st(fmt(fabRate())+' €','Zarobek na godzinę')}${st(niciRate(),'Nici na godzinę')}${st(mx+1+' z '+TIERS.length,'Klasy łatek do uszycia')}</div>
    <div class="bar"><i style="width:${Math.min(100,sk/cap*100)}%"></i></div><p class="tdn">${sk>=cap?'<b>Magazyn jest pełny i przestał rosnąć.</b>':'Magazyn mieści 8 godzin zarobku, czyli '+fmt(cap)+' €.'}</p>
    <div class="ptgo"><button class="btn big" type="button" data-act="fabCollect" ${sk?'':'disabled'}>Odbierz ${fmt(sk)} €</button>${S.fab.lv<10?`<button class="btn ghost big" type="button" data-act="fabUp">Rozbuduj za ${fmt(fabCost())} €</button><span>+25% zarobku, +2 nici na godzinę, dwie klasy łatek</span>`:'<span>Fabryka jest rozbudowana do końca.</span>'}</div></div></section>
    <section class="panel jobx"><h2>Nici</h2><div class="in"><div class="ptnr"><i class="jobic" aria-hidden="true"><img src="img/fabryka/nici.webp" alt=""></i><div class="kst ptnc">${st(fmt(n),'z '+fmt(niciCap())+' w magazynie')}</div></div><div class="bar"><i style="width:${Math.min(100,n/niciCap()*100)}%"></i></div><p class="tdn">${n>=niciCap()?'Magazyn jest pełny. Uszyj łatkę, żeby fabryka przędła dalej.':'Fabryka przędzie je sama, '+niciRate()+' na godzinę, także gdy nie grasz.'}</p><div><button class="tdb gh" type="button" data-act="buyNici" ${nb>0?'':'disabled'}>Kup ${NICI_PACK} za ${fmt(niciPrice())} €</button></div><p class="tdn ptnb">Dziś jeszcze ${Math.max(0,nb)} z ${NICI_BUY} paczek.</p></div></section>
    <section class="trday span" aria-label="Szycie"><div class="tdh"><b>${cur?'Szyje się łatka':'Szycie'}</b><span>${cur?'klasy '+TNAME[cur.t]:'nic się teraz nie szyje'}</span></div>
    ${cur?`<div class="ptcur">${patchIcon(cur.t)}<div><p class="ksub"><b>+${fmt(ptB(cur.t))} um</b> do przedmiotu</p>${prog}</div></div>`:'<div><button type="button" class="tdb" data-act="fabtab" data-id="s">Szyj łatkę</button></div>'}
    ${free?`<div class="tdcamp"><span><b>${free===1?'Jedna łatka czeka':'Wolne łatki: '+free}</b> przyszyj do przedmiotu, wtedy zacznie dodawać um</span><button type="button" class="tdb" data-act="fabtab" data-id="m">Przyszyj</button></div>`:''}
    ${how('Jak działa fabryka',`<p class="tdn">Łatka ulepsza dowolny przedmiot ze sklepu o stałą liczbę um. Do uszycia potrzebujesz kart kolekcjonerskich, nici i euro. Jest ${TIERS.length} klas: im lepsza, tym droższa i dłużej się szyje, od ${ptDur(ptCost(0).ms)} do ${ptDur(ptCost(TIERS.length-1).ms)}. Lepsze klasy wymagają więcej um z treningu i wyższego poziomu fabryki.</p><p class="tdn">Fabryka zarabia i przędzie nici sama. Jej zarobek zależy od Twojej stawki w najlepszej dostępnej pracy.</p>`)}</section>`;
  }
  return `<div class="trv3 jobv fabv2">${tabs}<div class="cols">${body}</div></div>`;
}
function crImg(u,sm){return `<img class="crest${sm?' sm':''} cimg" src="${u}" alt="${sm?'':'Herb klubu'}" decoding="sync">`}
function crest(nm,sm){
  nm=nm||S.club.name;if(CRN[nm])return crImg(CRN[nm],sm);let hsh=0;for(const ch of nm)hsh=(hsh*31+ch.charCodeAt(0))>>>0;
  const ini=nm.split(/\s+/).map(x=>x[0]||'').join('').slice(0,3).toUpperCase();
  return `<svg class="crest${sm?' sm':''}" viewBox="0 0 100 120" ${sm?'aria-hidden="true"':'role="img" aria-label="Herb klubu"'}><path d="M50 4 92 16v40c0 28-18 48-42 60C26 104 8 84 8 56V16z" fill="hsl(${S&&S.club&&nm===S.club.name&&S.club.hue!=null?S.club.hue:hsh%360} 55% 26%)" stroke="#e9efe4" stroke-width="3"/><path d="M50 14 83 23v33c0 22-14 38-33 48z" fill="#fff" fill-opacity=".1"/><text x="50" y="66" text-anchor="middle" font-family="Open Sans,Arial,sans-serif" font-weight="800" font-size="${ini.length>2?30:38}" fill="#fff">${esc(ini)}</text></svg>`;
}
// Droga do legendy: poziomy sezonu z XP (zasady SR_* w core.js). Pasek pod górnymi liczbami jest na każdym ekranie i prowadzi do zakładki w Zadaniach.
const SRI={log:['trening/tal/dzienny-cel','kalendarz'],tr:['trening/tal/zwykly','trening'],liga:['klub/tytuly','liga'],kd:['trening/tal/karty','miasto:karty'],pvp:['trening/tal/pojedynek','miasto:pojedynek'],pen:['trening/tal/karne','miasto:karne'],ak:['klub/atak','miasto:akcja'],wk:['praca/19','miasto:praca']},
  SRP={en:'nag/p-en',e:'nag/p-eur',t:'nag/p-tal',n:'nag/p-nici',c:'nag/p-los',h:'nag/p-trik',H:'nag/p-trik'};
let srX=-1,srLv=-1,srT=0;
// Odznaka sezonu: grafika z wieńcem i liczbą w środku (poziom na Drodze, numer sezonu w profilu)
function srBdg(n,c){return `<span class="srbd${c?' '+c:''}"><img src="img/sezon/odznaka.webp" alt=""><b class="num">${n}</b></span>`}
const SRX='<img class="sxp" src="img/sezon/xp.webp" alt="" width="22" height="20">';
function srHex(n,c){return `<span class="srhx${c?' '+c:''}"><b class="num">${n}</b></span>`}
// Mały pasek w górze ekranu. Gdy przybędzie XP, wskaźnik podjeżdża i pokazuje, ile wpadło
function srBar(){
  const e=$('#srb');if(!e)return;const I=S&&S.sr?srInfo():null;if(!I){e.hidden=true;return}
  const full=I.l>=SR_LV,up=srX>=0&&I.x>srX?I.x-srX:0,p=Math.min(100,100*I.in/SR_XP);
  if(!e.firstChild||e.hidden){e.innerHTML='<img src="img/sezon/xp.webp" alt="" width="20" height="18"><span class="srn"></span><span class="srl"><i></i></span><span class="sre"></span><span class="srw"></span>';e.hidden=false}
  const q=s=>e.querySelector(s),put=(s,t)=>{const x=q(s);if(x.textContent!==t)x.textContent=t};
  put('.srn','Poziom '+I.l);q('.srn').dataset.k='Poz. '+I.l;q('.srl i').style.width=p+'%';const lab=full?'komplet':I.in+' / '+SR_XP+' XP';if(!e.classList.contains('up'))put('.sre',lab);
  {const w=I.rdy.length?'Odbierz'+(I.rdy.length>1?`<i> ${I.rdy.length}</i>`:''):'Nagrody';if(e.dataset.w!==w||!q('.srw').firstChild){e.dataset.w=w;q('.srw').innerHTML=w}}e.classList.toggle('rdy',!!I.rdy.length);
  e.setAttribute('aria-label',`Droga do legendy, poziom ${I.l}, ${full?'wszystkie poziomy zdobyte':I.in+' z '+SR_XP+' XP'}${I.rdy.length?', nagrody do odebrania: '+I.rdy.length:''}`);
  if(up){put('.sre',srLv>=0&&I.l>srLv?'Nowy poziom!':'+'+up+' XP');e.classList.add('up');clearTimeout(srT);srT=setTimeout(()=>{e.classList.remove('up');srBar()},2600)}
  srX=I.x;srLv=I.l}
function srIcon(r){return r[0]==='k'?`<img class="srk" src="img/karty/k${r[1]}s.webp" alt="" width="56" height="78">`:`<img src="img/${SRP[r[0]]}.webp" alt="" width="72" height="72">`}
function srView(){
  const I=srInfo();if(!I)return '<section class="trday"><p class="tdn">Wczytuję poziomy…</p></section>';
  const nx=cardSeasonNext(),left=Math.max(0,Math.round((Date.UTC(nx.y,nx.m-1,nx.d)-Date.UTC(...today().split('-').map((x,i)=>i===1?x-1:+x)))/864e5)-1),M=srDay(),full=I.l>=SR_LV,big=[10,20,30].find(x=>x>I.l);
  return `<section class="trday srh"><div class="srh1">${srBdg(I.l,'big')}<div><h2>Droga do legendy</h2><p>${full?'Masz wszystkie 30 poziomów. Gratulacje!':`Do poziomu ${I.l+1} brakuje <b class="num">${SRX}${SR_XP-I.in} XP</b>`}</p><div class="srl"><i style="width:${Math.min(100,100*I.in/SR_XP)}%"></i><em class="num">${full?'komplet':I.in+' / '+SR_XP+' XP'}</em></div><small>${left?'Sezon kończy się za '+pl(left,['dzień','dni','dni']):'Dziś ostatni dzień sezonu'}. Wszystko jest za darmo.</small></div></div>
    ${big?`<div class="srh2"><img src="img/karty/k${big/10}s.webp" alt=""><p><small>Poziom ${big}</small><b>Pewna karta ${RAR_N[big/10]}</b></p></div>`:''}
    ${I.rdy.length?`<button type="button" class="tdb srall" data-act="srClaim" data-id="0">Odbierz ${I.rdy.length>1?'wszystko ('+I.rdy.length+')':'nagrodę'}</button>`:''}</section>
  <section class="trday"><div class="tdh"><b>Nagrody</b><span>im wyższy poziom, tym lepsza</span></div><ol class="srg">${SR_RW.map((q,i)=>{const l=i+1,got=S.sr.g.includes(l),rdy=!got&&l<=I.l,k=q[0]==='k';
    return `<li class="${got?'got':rdy?'rdy':l===I.l+1?'nxt':''}${k?' ms m'+q[1]:l%5===0?' md':''}">${srHex(l)}<i aria-hidden="true">${srIcon(q)}</i><b>${srTxt(q)}</b>${rdy?`<button type="button" class="tdb" data-act="srClaim" data-id="${l}" aria-label="Odbierz nagrodę za poziom ${l}">Odbierz</button>`:`<small>${got?'odebrane':(l===SR_LV?'i odznaka sezonu<br>':'')+'brakuje <strong class="num">'+fmt(l*SR_XP-I.x)+' XP</strong>'}</small>`}</li>`}).join('')}</ol></section>
  <section class="trday"><div class="tdh"><b>Za co dostajesz XP</b><span class="num">${SRX}dziś ${S.sr.t} z ${SR_DAY}</span></div><div class="srs">${SR_SRC.map(x=>{const v=srPart(M,x),im=SRI[x[0]];return `<button type="button" data-act="xmto" data-id="${im[1]}" class="${v>=x[3]?'ok':''}"><img src="img/${im[0]}.webp" alt="" width="52" height="52"><p><b>${x[1]}</b><span>${x[2]}</span></p><strong class="num">${v}<small> / ${x[3]}</small></strong><span class="bar"><i style="width:${100*v/x[3]}%"></i></span></button>`}).join('')}</div><p class="tdn">XP wpada samo, niczego nie trzeba klikać. Limity odnawiają się o północy.</p></section>
  <section class="trday"><div class="tdh"><b>Zadania na sezon</b><span>każde daje ${SR_QX} XP, czyli cały poziom</span></div><ul class="srq">${SR_Q.map(x=>{const v=Math.min(x[1],srSum(x[0])),ok=v>=x[1];return `<li class="${ok?'ok':''}"><p><b>${x[2]}</b><span class="bar"><i style="width:${100*v/x[1]}%"></i></span></p><strong class="num">${ok?SRX+'+'+SR_QX+' XP':fmt(v)+' / '+fmt(x[1])}</strong></li>`}).join('')}</ul></section>
  <div class="trmin">${clHow('Jak to działa',`<p class="note">Każde ${SR_XP} XP to nowy poziom i nowa nagroda. Kto gra prawie codziennie, dojdzie do 30. poziomu przed końcem sezonu, nawet jeśli opuści kilka dni.</p><p class="note">Na 30. poziomie dostajesz pewną kartę legendarną i odznakę sezonu, którą widać w Twoim profilu. Po sezonie nie da się jej już zdobyć.</p><p class="note">Pewna karta to najpierw taka, której jeszcze nie masz. Nieodebrane nagrody wpadną same na koniec sezonu, a potem zaczynasz od nowa.</p>`)}</div>`}
let achTab='s';
let achCat='';
// Ikona zadania: umiejętności mają swoją, pozostałe biorą najbliższą tematem z gotowych grafik gry
const QICO={don:'klub/budzet',spar:'klub/zgranie',um:'trening/tal/zwykly',potn:'praca/19',talent:'trening/tal/talent',dev:'trening/tal/dzienny-cel',mecz:'praca/08',wygr:'praca/23',gole:'trening/um/skutecznosc',asy:'trening/um/podania',odb:'trening/um/obrona',obr:'trening/um/bronienie',awans:'praca/19',tyt:'puchary/liga-m',puchar:'puchary/kraj-m',wierny:'trening/um/kondycja',kibice:'praca/03',val:'praca/18',prod:'trening/um/produkcja',dom:'praca/12',fab:'fabryka/fabryka',spons:'praca/07',sprzet:'praca/13',latki:'fabryka/nici',karty:'trening/tal/karty',legk:'trening/tal/karty',kawans:'trening/tal/karty',sety:'trening/tal/karty',leg:'trening/tal/legenda',trik:'trening/tryb/triki',duel:'trening/tal/pojedynek',pvpw:'trening/tal/pojedynek',gw:'trening/tal/gwiazdy',kdw:'klub/tytuly',pen:'trening/tal/karne',akg:'klub/atak',lab:'klub/forma',kolek:'trening/tal/dzienny-cel'};
function qImg(q){return 'img/'+(q.id==='top'?'trening/um/'+topKey():q.id.startsWith('m_')?'trening/um/'+q.id.slice(2):QICO[q.id]||'trening/tal/dzienny-cel')+'.webp'}
function questCard(q){
  const {l,v,ok}=questState(q),t=q.t[l],p=Math.min(100,v/t*100);
  return `<div class="dcard qst${ok?' rdy':''}"><h3>${q.n}<span>poziom ${l+1} z ${q.t.length}</span></h3><div class="mknf"><i class="jobic" aria-hidden="true"><img src="${qImg(q)}" alt="" loading="lazy"></i><div><p>${q.d(t)}</p><div class="bar"><i style="width:${p}%"></i></div><small class="num">${fmt(Math.floor(Math.min(v,t)))} / ${fmt(t)}</small></div></div><div class="dfoot">${ok?`<button type="button" class="skbt" data-act="quest" data-id="${q.id}" aria-label="Odbierz nagrodę: ${q.n}">Odbierz</button>`:'<em>Nagroda</em>'}<span>${qRew(q,l)}</span></div></div>`;
}
// Zadania w stylu kafli: Do zrobienia i Zakończone u góry, kategorie w pasku. Gotowe do odbioru są zawsze pierwsze, dalej te najbliżej końca.
// Zadania nie do zrobienia na danej pozycji (odbiory liczą się tylko obrońcy, obrony bramkarzowi, a gole i asysty bramkarzowi nie wpadają) są schowane, chyba że gracz ma już w nich postęp
const QPOS={odb:p=>p==='OBR',obr:p=>p==='BR',gole:p=>p!=='BR',asy:p=>p!=='BR'};
function qFit(q,s){
  // mistrzostwo umiejętności, która na tej pozycji nie liczy się w meczu: pokazujemy dopiero, gdy gracz ma już połowę, żeby nie zachęcać do trenowania na darmo
  if(q.g==='sk'&&q.id!=='m_kondycja'&&!POS[S.pos].w[q.id.slice(2)])return s.l>0||s.v>=q.t[0]/2;
  if(q.id==='don'&&!S.club&&!S.team)return s.l>0||s.v>0;
  return !QPOS[q.id]||QPOS[q.id](S.pos)||s.l>0||s.v>0}
// Gotowe nagrody za zadania: pasek z jednym przyciskiem na Postaci i w Treningu, bo zakładka Zadania na telefonie jest w Menu
function qsBar(){
  const R=QUESTS.map(q=>({q,s:questState(q)})).filter(x=>x.s.ok);if(!R.length)return '';
  return `<section class="trday span drb"><div class="tdcamp"><span><b>${pl(R.length,['nagroda czeka','nagrody czekają','nagród czeka'])} za zadania</b> ${R.slice(0,2).map(x=>qRew(x.q,x.s.l)).join(', ')}${R.length>2?' i więcej':''}</span><button class="tdb" type="button" data-act="questall">Odbierz${R.length>1?' wszystkie':''}</button></div></section>`}
function vOsiagniecia(){
  ensureTrain();const all=QUESTS.map(q=>({q,s:questState(q)})),open=all.filter(x=>!x.s.end&&qFit(x.q,x.s)),rdy=open.filter(x=>x.s.ok),log=S.qlog||[],done=questDone(),z=achTab==='z',st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`;
  const tabs=`<nav class="toptabs ptt3p" aria-label="Zadania">${[['s','Droga do legendy','Legenda'],['n','Do zrobienia','Zadania'],['z','Zakończone','Zakończone']].map(x=>`<button type="button" data-act="achtab" data-id="${x[0]}" aria-pressed="${achTab===x[0]}"><span class="lbf">${x[1]}</span><span class="lbs">${x[2]}</span>${(x[0]==='s'&&S.sr&&srInfo().rdy.length)||(x[0]==='n'&&rdy.length)?'<i class="trdot" role="img" aria-label="nagroda czeka"></i>':''}</button>`).join('')}</nav>`;
  let body;
  if(achTab==='s')body=srView();
  else if(z){
    const day=t=>new Date(t).toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'}),full=all.filter(x=>x.s.end);
    body=`<section class="trday"><div class="tdh"><b>Zakończone zadania</b><span>${done} z ${QTOT} poziomów</span></div>${log.length?`<table class="drk"><thead><tr><th>Dzień</th><th>Zadanie</th><th>Nagroda</th></tr></thead><tbody>${log.map(e=>{const q=QUESTS.find(x=>x.id===e.id);return q?`<tr><td class="num">${day(e.t)}</td><td>${q.n} <small>poziom ${e.l+1}</small></td><td>${esc(e.r)}</td></tr>`:''}).join('')}</tbody></table>`:'<p class="tdn">Nie masz jeszcze wykonanego zadania. Pierwsze wpadnie przy 100 um z treningu.</p>'}${full.length?`<p class="tdn"><b>Ukończone w całości:</b> ${full.map(x=>x.q.n).join(', ')}.</p>`:''}</section>`;
  }else{
    const pr=x=>x.s.v/x.q.t[x.s.l],list=open.filter(x=>!achCat||x.q.g===achCat).sort((a,b)=>(b.s.ok?1:0)-(a.s.ok?1:0)||(a.s.ok?0:pr(b)-pr(a)));
    const cat=(id,n)=>{const r=rdy.some(x=>!id||x.q.g===id);return `<button type="button" data-act="achcat" data-id="${id}" aria-pressed="${achCat===id}">${n}${r&&id?'<i class="trdot" role="img" aria-label="nagroda czeka"></i>':''}</button>`};
    body=`<section class="trday" aria-label="Twoje zadania"><div class="kst jobn dst gwn qstn">${st(rdy.length,'Do odebrania')}${st(open.length-rdy.length,'W trakcie')}${st(done+' z '+QTOT,'Wykonane poziomy')}${st(fmt(achPts()),'Punkty')}</div><div class="subtabs qstc" role="group" aria-label="Kategorie zadań">${cat('','Wszystkie')}${QCAT.map(c=>cat(c[0],c[0]==='sk'?'Umiejętności':c[1])).join('')}</div>${rdy.length?`<div class="tdcamp"><span><b>${pl(rdy.length,['nagroda czeka','nagrody czekają','nagród czeka'])}</b> odbierzesz jednym kliknięciem</span><button class="tdb" type="button" data-act="questall">Odbierz wszystkie</button></div>`:''}</section>
    <div class="trmin">${list.length?`<div class="dgrid">${list.map(x=>questCard(x.q)).join('')}</div>`:'<section class="trday"><p class="tdn">Wszystkie zadania w tej kategorii są wykonane. Gratulacje.</p></section>'}
    <details class="hint trhow" ${trHow?'open':''}><summary>Jak działają zadania</summary><p class="note">Każde zadanie ma poziomy o rosnącym progu. Gdy spełnisz warunek, odbierz nagrodę, a zadanie przejdzie na kolejny poziom. Za poziom dostajesz też ${ACH_PTS} punktów.</p><p class="note">Nagrody w euro przy meczach, pracy i trikach liczą się od Twojej stawki w najlepszej dostępnej pracy, więc rosną razem z Tobą. Nagroda w um trafia do najważniejszej umiejętności Twojej pozycji.</p></details></div>`;
  }
  return `<div class="trv3">${tabs}${body}</div>`;
}
const MON=['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'],MONG=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'],WD=['Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela'],WDN=['niedziela','poniedziałek','wtorek','środa','czwartek','piątek','sobota'];
let calOff=0,calSel=null,calTab='m';
let cityNext=null;
// Święta: zakładka w kalendarzu i pasek w Postaci. Zasady i nagrody są w core.js (XM_*)
const XMI={t:['trening/tal/zwykly','trening','Trenuj'],w:['praca/19','miasto:praca','Do pracy'],p:['trening/tal/karne','miasto:karne','Strzelaj'],g:['trening/tal/karne','miasto:karne','Strzelaj'],l:['trening/tal/dzienny-cel','','']};
const xmStar=on=>xmI('gwiazda','xms'+(on?' on':''));
// lampki: sznur co 40 px z żarówkami w pięciu kolorach; śnieg: miejsce płatka wynika z zegara, więc odświeżenie widoku go nie cofa
// grafiki od właściciela (img/swieta): pięć paczek, otwarta paczka i gwiazda
const xmI=(n,c)=>`<img class="${c||'xmbx'}" src="img/swieta/${n}.webp?v=2" alt="" width="240" height="240" decoding="sync">`,XMC=['zielony','kremowy','bordo','zloty','legenda'];
// paczka dnia: trzy zwykłe na zmianę, złota w Sylwestra, najlepsza na koniec; prezenty za gwiazdki idą po kolei od najskromniejszego
const xmDc=i=>XMC[i===12?4:i===6?3:i%3];
const xmBox=(i,open)=>xmI(open?'otwarty':xmDc(i));
// ile jeszcze czeka dziś: zadania bez gwiazdki i prezenty gotowe do otwarcia
function xmLeft(){const d=xmDay();if(d<0)return 0;const X=xmState();return 3-X.c.length+XM_G.filter((g,i)=>X.st>=g.t&&!X.g.includes(i)).length}
// pozycja w menu tylko na czas zabawy
function xmNav(){const n=$('#nav');if(!n)return;const a=$('#nav-xm');if(xmDay()<0){if(a)a.remove();return}if(a)return;const e=document.createElement('a');e.id='nav-xm';e.href='#swieta';e.innerHTML=xmI('zloty','xmni')+'<span>Święta</span><em id="nb-swieta" hidden></em>';n.insertBefore(e,n.firstChild)}
// okno raz dziennie: dzisiejsze zadania i paczka. Nie wchodzi na samouczek, ankietę ani mecz na żywo; automatyczne testy otwierają je same
function xmPop(){
  if(!S||xmDay()<0||$('#xmw')||$('#pollw')||document.hidden||tutI>=0||tab==='nazywo'||tab==='mecz'||osrSel||navigator.webdriver)return;
  try{if(localStorage.getItem('jd-xm')===today())return}catch(e){return}
  if(xmState().c.length===3)return;xmShow();
}
function xmShow(){
  try{localStorage.setItem('jd-xm',today())}catch(e){}
  const d=xmDay(),X=xmState(),w=document.createElement('div');w.id='xmw';w.className='pollw';
  w.innerHTML=`<div class="pollb xmpb" role="dialog" aria-modal="true" aria-labelledby="xm-h">${xmBox(d)}<h2 id="xm-h">${d===0?'Wesołych Świąt!':d===7?'Szczęśliwego Nowego Roku!':'Święta w Jedenastce'}</h2><p class="pollq">Dzisiejsza paczka to niespodzianka. Otworzysz ją za trzy zadania:</p><ul>${xmTasks(d).map((q,i)=>`<li>${xmStar(X.c.includes(i))}${XM_K[q[0]].d(q[1])}</li>`).join('')}</ul><p class="note">Za każde zadanie od razu gwiazdka i +${XM_EN} energii.</p><button class="btn" type="button" data-xm="go">Zobacz zadania</button><button class="lnk" type="button" data-xm="x">Później</button></div>`;
  const close=()=>{document.removeEventListener('keydown',key);w.remove()},key=e=>{if(e.key==='Escape')close()};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-xm]');if(!b&&e.target!==w)return;close();if(b&&b.dataset.xm==='go')location.hash='swieta'});
  document.addEventListener('keydown',key);document.body.appendChild(w);try{w.querySelector('.btn').focus()}catch(e){}
}
// Gdy brakuje energii: odpoczynek od razu przy treningu i pracy, bez szukania domu w Mieście
// Pasek dnia nad zwykłym treningiem: postęp, kolejka jednym przyciskiem i nagrody, które przepadają o północy
// gap: przycisk kolejki stoi już na pasku o zaniedbanych umiejętnościach, więc tu się nie powtarza
function trDay(gap){
  const D=S.day,q=S.q.length,P=fillPlan(),n=P.L.length,gf=D.gift||[],G=GIFTS.filter(g=>g.t<DAY_CAP&&D.done>=g.t&&!gf.includes(g.t)),full=D.used+T_EN>DAY_CAP,ms=q?Math.max(0,S.qAt+tMs()-now())+(q-1)*tMs():0,
    nx=GIFTS.find(g=>D.done<g.t),t=q?`W kolejce ${pl(q,['trening','treningi','treningów'])}, koniec o ${LGT.format(now()+ms)}. Możesz zamknąć grę, zrobią się same.`:full?'':n?'Kolejka jest pusta.':energy()<T_EN?'Energia się skończyła, wraca 1 co 90 sekund.':S.eur<tEur(bestKey())?'Brakuje euro, zarobisz w Mieście.':'';
  return `<section class="trday span trq" aria-label="Dzisiejszy trening"><div class="tdh"><b>Dzisiejszy trening</b><span class="num">${D.done} z ${DAY_CAP} energii</span></div><div class="bar"><i style="width:${Math.min(100,D.done/DAY_CAP*100)}%"></i></div>
  <p class="tdn trqn">${nx?`Jeszcze ${nx.t-D.done} energii treningu i dostaniesz: <b>${nx.t>=DAY_CAP?'nagrodę do wyboru':nx.n}</b>.`:'Pełny trening zrobiony. Jutro zaczynasz od nowa.'}</p>
  ${t||(n&&!gap)?`<div class="tdcamp"><span>${t}${n&&!gap?` <b>Zapełnij</b> dobierze ${pl(n,['trening','treningi','treningów'])} za ${fmt(P.cost)} €.`:''}</span>${n&&!gap?`<button type="button" class="tdb" data-act="trfill">Zapełnij kolejkę<span class="sken"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg><em class="num">${n*T_EN}</em></span></button>`:''}</div>`:''}
  ${G.map(g=>`<div class="tdcamp trqg"><span><b>Prezent za ${g.t} energii treningu:</b> ${g.n}. Przepada o północy.</span><button type="button" class="tdb" data-act="gift" data-id="${g.t}">Odbierz</button></div>`).join('')}
  ${D.done>=DAY_CAP&&!D.bonus?`<div class="tdr"><span>Wybierz nagrodę</span>${Object.keys(REW).map(id=>`<button type="button" class="tdb" data-act="claim" data-id="${id}">${REW[id][0]} <i>${REW[id][1]()}</i></button>`).join('')}</div>`:''}</section>`}
function restBar(){const l=Math.max(0,REST_MAX-(S.day.rest||0));if(energy()>=T_EN||!l)return '';const rc=restCost(),re=Math.min(enMax()-energy(),Math.round(house().rest*(evToday('rest')?1.5:1))),ok=S.eur>=rc;
  return `<section class="trday span drb"><div class="tdcamp"><span><b>Brakuje energii?</b> Odpoczynek w domu: +${re} energii za ${fmt(rc)} €. Dziś jeszcze ${l} z ${REST_MAX}.${ok?'':' Brakuje Ci '+fmt(rc-S.eur)+' €.'}</span><button class="tdb" type="button" data-act="rest" ${ok?'':'disabled'}>Odpocznij</button></div></section>`}
// Przypomnienie o niewykorzystanych losowaniach kart na ekranie Postać; znika samo, gdy nie ma losowań
function drBar(){const d=S.draws||0;if(d<1)return '';const no=!CARDS.some(c=>S.cards[c.id]>0);return `<section class="trday drb"><div class="tdcamp"><span><b>Masz ${pl(d,LOS)} kart</b> ${no?'Są darmowe, a karty przydadzą się w pojedynkach i Sklepie.':'Są darmowe i wzmocnią talię oraz kolekcje.'}</span><button class="tdb" type="button" data-act="kaall">${d>1?'Losuj wszystkie':'Losuj kartę'}</button></div></section>`}
function xmView(){
  const d=xmDay(),X=xmState(),T=xmTasks(d),L=XM_N-1-d,mx=XM_G[XM_G.length-1].t,ico=im=>`<i class="jobic" aria-hidden="true"><img src="img/${im}.webp" alt=""></i>`;
  return `<section class="trday xmh"><div class="xmht"><h2>Święta w Jedenastce</h2><p>Codziennie trzy zadania. Za każde sama wpada gwiazdka, a gwiazdki otwierają prezenty.</p><small>${L?'Zabawa trwa do 6 stycznia, zostało '+pl(L,['dzień','dni','dni'])+'.':'Dziś ostatni dzień zabawy.'}</small></div><div class="xmhs">${xmStar(1)}<b class="num">${X.st}</b><span>${pl(X.st,XM_GW).replace(/^\S+ /,'')}</span></div></section>
  <section class="trday"><div class="tdh"><b>Zadania na dziś</b><span>zrobione ${X.c.length} z 3</span></div><div class="dgrid clm3 xmq">${T.map((q,i)=>{const K=XM_K[q[0]],v=Math.min(q[1],K.v()),ok=v>=q[1],got=X.c.includes(i),I=XMI[q[0]];
      return `<div class="dcard qst${ok&&!got?' rdy':''}${got?' off':''}"><h3>${K.n}<span>${xmStar(got)}</span></h3><div class="mknf">${ico(I[0])}<div><p>${K.d(q[1])}</p><div class="bar"><i style="width:${v/q[1]*100}%"></i></div><small class="num">${fmt(v)} / ${q[1]}</small></div></div><div class="dfoot">${got?'<em>Odebrane</em>':ok?`<button type="button" class="skbt" data-act="xmt" data-id="${i}">Odbierz</button>`:I[1]?`<button type="button" class="skbt gh" data-act="xmto" data-id="${I[1]}">${I[2]}</button>`:'<button type="button" class="skbt gh" data-act="login">Odbierz obecność</button>'}<span>gwiazdka, +${XM_EN} energii</span></div></div>`}).join('')}</div>
    <p class="tdn xmp"><span>${X.c.length===3?`Komplet na dziś, paczka odebrana: <b>${xmTxt(xmPak(d))}</b>.${d<XM_N-1?' Jutro czeka następna.':''}`:`Za komplet trzech zadań otworzysz paczkę dnia. Co jest w środku, to niespodzianka. Zadania zmieniają się o północy.`}</span></p>
    <div class="xmk">${Array.from({length:XM_N},(_,i)=>{const got=(X.k||[]).includes(i),D=new Date(Date.UTC(2026,11,25+i));return `<div class="${got?'got':i<d?'miss':i===d?'now':''}"><span>${i===d?'dziś':D.getUTCDate()+'.'+String(D.getUTCMonth()+1).padStart(2,'0')}</span>${xmBox(i,got)}<b>${got?xmTxt(xmPak(i)):i<d?'':'?'}</b></div>`}).join('')}</div></section>
  <section class="trday"><div class="tdh"><b>Prezenty za gwiazdki</b><span class="num">${X.st} z ${mx}</span></div><div class="bar"><i style="width:${Math.min(100,X.st/mx*100)}%"></i></div>
    <div class="cldy xmg">${XM_G.map((g,i)=>{const got=X.g.includes(i),ok=!got&&X.st>=g.t;return `<div class="${got?'got':ok?'now':''}">${xmI(got?'otwarty':XMC[i]||XMC[4])}<span>${pl(g.t,XM_GW)}</span><b>${xmTxt(g)}</b>${ok?`<button type="button" class="tdb" data-act="xmg" data-id="${i}">Otwórz</button>`:`<em>${got?'otwarty':'brakuje '+(g.t-X.st)}</em>`}</div>`}).join('')}</div>
    <p class="tdn">Gwiazdki się nie zerują. Na ostatni prezent potrzeba 12 kompletów zadań. Nieotwarte prezenty przepadają po 6 stycznia. Nagrody w euro liczą się od Twojej stawki w pracy.</p></section>`;
}
function calData(){
  const D={},g=k=>D[k]||(D[k]={w:0,d:0,l:0,ach:[],log:[]});
  if(S.club)for(const e of S.club.log||[]){const o=g(dkey(new Date(e.t)));o.log.push(e);if(e.k==='win')o.w++;else if(e.k==='draw')o.d++;else if(e.k==='loss')o.l++}
  for(const e of S.qlog||[]){const q=QUESTS.find(x=>x.id===e.id);if(q)g(dkey(new Date(e.t))).ach.push({l:e.l,n:q.n,r:e.r})}
  return D;
}
// obrazki nagród za obecność i wydarzeń tygodnia
const LGI={en:'trening/um/kondycja',eur:'klub/budzet',pot:'trening/tal/talent',los:'trening/tal/karty'},WKI={rest:'klub/c',duel:'trening/tal/pojedynek',coach:'klub/a',pen:'trening/tal/karne',pay:'klub/budzet',cards:'trening/tal/karty',match:'klub/tytuly'},clIm=n=>n?`<img src="img/${n}.webp" alt="" loading="lazy" decoding="sync">`:'';
// mecze mojego klubu według dnia, z terminarza jego ligi
function calMatches(){
  const o={},my=LG&&LG.mine;if(S.club&&(!LG||Date.now()-lgAt>300000))lgFetch();if(!my)return o;
  let D=LG;if(my.lg!==LG.lg){const mem=LGMEM[my.lg];D=mem&&mem.d&&Array.isArray(mem.d.m)?mem.d:null}if(!D||!Array.isArray(D.clubs))return o;
  const C={};D.clubs.forEach(c=>C[c.id]=c);const add=cup=>x=>{if(!x[3]||!x[4]||(x[3]!==my.id&&x[4]!==my.id))return;const home=x[3]===my.id,k=dkey(new Date(x[2]*1000));(o[k]=o[k]||[]).push({t:x[2]*1000,home,cup,r:x[0],opp:C[home?x[4]:x[3]],s:x[5]==null?null:[x[5],x[6]]})};
  (D.m||[]).forEach(add(0));(D.cup||[]).forEach(add(1));for(const k in o)o[k].sort((a,b)=>a.t-b.t);return o;
}
const calXm=dt=>{const i=Math.round((Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate())-Date.UTC(2026,11,25))/864e5);return i>=0&&i<XM_N?i:-1};
// Dni Pucharu Świata w kalendarzu: nazwa etapu i mecze własnej kadry
const NT_DAYS={'2027-1-25':'kolejka 1','2027-1-26':'kolejka 2','2027-1-27':'kolejka 3 i ćwierćfinały','2027-1-28':'półfinały i finał'};
function ntDay(k){if(!ntOn()||!NT_DAYS[k])return null;ntNeed();const me=NT&&NT.me;return {n:NT_DAYS[k],m:me?(NT.m||[]).filter(m=>(m[4]===me||m[5]===me)&&dkey(new Date(m[3]*1000))===k):[],me}}
function vKalendarz(){
  ensureTrain();const now=new Date(),first=new Date(now.getFullYear(),now.getMonth()+calOff,1),y=first.getFullYear(),mo=first.getMonth(),n=new Date(y,mo+1,0).getDate(),lead=(first.getDay()+6)%7,tk=today(),D=calData(),L=loginState(),got=new Set(L.days),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime(),sk=calSel||tk;
  const claimed=L.last===tk,ci=claimed?(L.streak-1)%7:L.streak%7,wkd=evNow(),tev=WEEK[wkd];
  const login=c=>`<button class="tdb${c||''}" type="button" data-act="login" ${claimed?'disabled':''}>${claimed?'Odebrane, wróć jutro':'Odbierz: '+loginText(ci)}</button>`;
  const tabs=`<nav class="toptabs ${xmDay()<0?'ptt3p':'ptt4p'}" aria-label="Kalendarz">${[...(xmDay()<0?[]:[['s','Święta','Święta']]),['m','Miesiąc','Miesiąc'],['n','Nagroda za obecność','Obecność'],['w','Wydarzenia tygodnia','Wydarzenia']].map(t=>`<button type="button" data-act="caltab" data-id="${t[0]}" aria-pressed="${calTab===t[0]}"><span class="lbf">${t[1]}</span><span class="lbs">${t[2]}</span>${(t[0]==='n'&&!claimed)||(t[0]==='s'&&xmReady())?'<i class="trdot" role="img" aria-label="nagroda czeka"></i>':''}</button>`).join('')}</nav>`;
  const top=`<section class="trday"><div class="tdcamp"><span><b>${tev?tev.n:'Zwykły dzień'}</b> ${tev?tev.d:'dziś bez wydarzenia tygodnia'}</span>${calTab==='n'?'':login()}</div></section>`;
  let body;if(calTab==='s'&&xmDay()<0)calTab='m';
  if(calTab==='s')body=xmView();
  else if(calTab==='n'){
    const inMonth=L.days.filter(k=>{const p=k.split('-');return +p[0]===now.getFullYear()&&+p[1]===now.getMonth()+1}).length;
    body=`<section class="trday"><div class="tdh"><b>Seria: ${pl(L.streak,['dzień','dni','dni'])}</b><span>w tym miesiącu ${pl(inMonth,['dzień','dni','dni'])}</span></div>
    <div class="cldy">${LOGIN.map((r,i)=>{const st=i<ci||(i===ci&&claimed)?'got':i===ci?'now':'';return `<div class="${st}">${clIm(LGI[r[0]])}<span>Dzień ${i+1}</span><b>${loginText(i)}</b><em>${st==='got'?'odebrane':st==='now'?'dziś':''}</em></div>`}).join('')}</div><div class="ptgo">${login()}</div></section>
    <div class="trmin">${clHow('Jak działa seria','<p class="note">Raz dziennie odbierasz nagrodę. Każdy kolejny dzień z rzędu to następny stopień, a po siódmym cykl zaczyna się od nowa. Opuszczony dzień zeruje serię. Nagrody w euro liczą się od Twojej stawki w pracy.</p>')}</div>`;
  }else if(calTab==='w'){
    body=`<section class="trday"><div class="tdh"><b>Tydzień</b><span>wydarzenia wracają co tydzień</span></div><div class="cldy clwk">${[1,2,3,4,5,6,0].map(d=>{const e=WEEK[d];return `<div class="${d===wkd?'now':e?'':'off'}">${e?clIm(WKI[e.id]):''}<span>${WDN[d]}</span><b>${e?e.n:'Zwykły dzień'}</b>${e?`<p>${e.d}</p>`:''}<em>${d===wkd?'dziś':''}</em></div>`}).join('')}</div></section>
    <div class="trmin">${clHow('Co jeszcze w tygodniu','<p class="note">W sobotę i niedzielę w zakładce Trening czeka też trening weekendowy. Ranking pojedynków na triki zamyka się w niedzielę o północy, a nagrodę za tydzień odbierasz od poniedziałku.</p>')}</div>`;
  }else{
    const CM=calMatches();let cells=WD.map((w,i)=>`<div class="wd">${['pon.','wt.','śr.','czw.','pt.','sob.','niedz.'][i]}</div>`).join('');for(let i=0;i<lead;i++)cells+='<span></span>';
    for(let d=1;d<=n;d++){const dt=new Date(y,mo,d),k=dkey(dt),ev=WEEK[dt.getDay()],o=D[k],cm=CM[k],xi=calXm(dt),mt=o?[o.w?o.w+' W':'',o.d?o.d+' R':'',o.l?o.l+' P':''].filter(Boolean).join(' '):'';
      cells+=`<button type="button" class="${k===tk?'today':dt.getTime()<t0?'past':''}" data-act="calday" data-id="${k}" aria-pressed="${sk===k}" aria-label="${d} ${MONG[mo]}${ev?', '+ev.n:''}"><b class="num">${d}</b>${xi>=0?xmI((S.xm&&S.xm.k||[]).includes(xi)?'otwarty':xmDc(xi),'calx'):''}${ntDay(k)?'<span class="calnt">Puchar Świata</span>':ev?`<span>${ev.n}</span>`:''}<small>${ntDay(k)?ntDay(k).m.map(m=>`<i class="cmm" title="Mecz kadry">${LGT.format(m[3]*1000)}</i>`).join('')||'<i class="cmm" title="Puchar Świata">PŚ</i>':''}${cm&&!mt?`<i class="cmm" title="Mecze klubu">${cm.map(x=>LGT.format(x.t)).join(', ')}</i>`:''}${got.has(k)?'<i class="ok" title="Nagroda za obecność odebrana">✓</i>':''}${mt?`<i title="Mecze klubu">${mt}</i>`:''}${o&&o.ach.length?`<i class="st" title="Wykonane zadania">★ ${o.ach.length}</i>`:''}</small></button>`}
    const [sy,sm,sd]=sk.split('-').map(Number),sdt=new Date(sy,sm-1,sd),sev=WEEK[sdt.getDay()],so=D[sk],sm2=CM[sk]||[],sx=calXm(sdt),hm=t=>new Date(t).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'}),row=(a,b)=>`<div><span>${a}</span><b class="num">${b}</b></div>`;
    body=`<div class="cols"><section class="panel jobm"><div class="in"><div class="tdh"><b>${MON[mo]} ${y}</b><span class="rztg"><button class="tdb gh" type="button" data-act="calnav" data-id="-1" aria-label="Poprzedni miesiąc">${CHL}</button><button class="tdb gh" type="button" data-act="calnav" data-id="0" ${calOff?'':'disabled'}>Dziś</button><button class="tdb gh" type="button" data-act="calnav" data-id="1" aria-label="Następny miesiąc">${CHR}</button></span></div><div class="cal cal2">${cells}</div></div></section>
    <section class="panel jobx"><h2>${sd} ${MONG[sm-1]}, ${WDN[sdt.getDay()]}</h2><div class="in"><div class="cpr">${row('Wydarzenie',sev?sev.n:'brak')}${row('Nagroda',got.has(sk)?'odebrana':sk===tk?'czeka na odbiór':sdt.getTime()<t0?'nieodebrana':'przed Tobą')}${sx>=0?row('Paczka świąteczna',(S.xm&&S.xm.k||[]).includes(sx)?'odebrana':xmTxt(xmPak(sx))):''}${so&&(so.w||so.d||so.l)?row('Bilans klubu',so.w+' W, '+so.d+' R, '+so.l+' P'):''}${row('Wykonane zadania',so?so.ach.length:0)}</div>
    ${sev?`<p class="tdn">${sev.d}</p>`:''}${(z=>z?`<div class="clmm"><b>Puchar Świata, ${z.n}</b>${z.m.map(m=>`<div class="nxr"><i>${flag(m[4]===z.me?m[5]:m[4])}</i><div><b><button class="lnk" type="button" data-act="ntc" data-id="${m[4]===z.me?m[5]:m[4]}">${NAT[m[4]===z.me?m[5]:m[4]][0]}</button></b><span>rywal Twojej kadry${m[10]?', '+esc(m[10]):''}</span></div><div class="nxt"><b class="num">${m[6]==null?LGT.format(m[3]*1000):m[6]+':'+m[7]}</b></div></div>`).join('')||'<p class="tdn">Terminarz znajdziesz w Rozgrywkach.</p>'}</div>`:'')(ntDay(sk))}<div class="clmm"><b>Mecze klubu</b>${sm2.length?sm2.map(x=>`<div class="nxr">${x.opp?clubCrest(x.opp):'<i></i>'}<div><b>${x.opp?lgLink(x.opp):'rywal'}</b><span>${x.cup?'puchar kraju':'liga, kolejka '+x.r}, ${x.home?'u siebie':'wyjazd'}</span></div><div class="nxt"><b class="num">${x.s?x.s[0]+':'+x.s[1]:LGT.format(x.t)}</b></div></div>`).join(''):'<p class="tdn">Tego dnia klub nie gra.</p>'}</div>${so&&(so.ach.length||so.log.length)?`<ul class="clgs">${so.ach.map(a=>`<li><time>zadanie</time>${a.n}: ${esc(a.r)}</li>`).join('')}${so.log.map(e=>`<li><time>${hm(e.t)}</time>${esc(e.m)}</li>`).join('')}</ul>`:''}</div></section></div>`;
  }
  return `<div class="trv3 jobv">${tabs}${calTab==='s'?'':top}${body}</div>`;
}
let wkK='';
function wkSkl(){return SK[wkK]&&wkK!=='produkcja'?wkK:topKey()}
// Gwiazdki talentu: do startu sezonu 2 widzi je tylko konto administracji, potem wszyscy
function tsShow(){return tsOn()||REPORTS!==null}
const TS_UI=[['trening/tal/zwykly',l=>'treningi krótsze i tańsze o '+3*l+'%'],['trening/um/kondycja',l=>'forma wraca o '+5*l+'% szybciej, Kondycja w meczu mocniejsza o '+8*l+'%'],['klub/budzet',l=>'praca i sponsor płacą '+2*l+'% więcej, maks. energia +'+5*l]];
let tsAsk=false;
const tsStar='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 15.1 8.5 22.4 9.3 17 14.3 18.5 21.6 12 18 5.5 21.6 7 14.3 1.6 9.3 8.9 8.5Z"/></svg>';
function tsRow(n,of){return `<span class="tsst" role="img" aria-label="${n} z ${of}">${Array.from({length:of},(_,i)=>`<i class="${i<n?'on':''}">${tsStar}</i>`).join('')}</span>`}
// Gwiazdki na profilu gracza (własnym i cudzym)
function tsProf(a){if(!Array.isArray(a)||!a.some(x=>+x>0))return '';return `<div class="tspf">${TSN.map((t,i)=>`<span>${t} ${tsRow(Math.max(0,Math.min(TS_MAX,Math.floor(+a[i]||0))),TS_MAX)}</span>`).join('')}</div>`}
function tsView(T,M,pm){
  const on=tsOn(),A=Array.isArray(S.ts)?S.ts:[0,0,0],got=TST.filter(x=>T>=x).length,free=tsFree(),nx=TST[got],pr=got?TST[got-1]:0,used=tsSum(),n=cardSeasonNext(),rs=S.tsS===cardSeason();
  return `<section class="trday talh tsv" aria-label="Twój talent"><div class="tdh"><b><img class="talic" src="img/trening/tal/talent.webp" alt="" width="44" height="44">Talent</b><span>${on?free?'do rozdania: '+pl(free,['gwiazdka','gwiazdki','gwiazdek']):'':'gwiazdki ruszają 10 stycznia'}</span></div>
    <div class="kst"><div><b class="num">${fmt(T)}</b><span>Twoje punkty talentu</span></div><div><b class="num">×${f2(M)}</b><span>Mnożnik treningu</span></div><div><b class="num">${got} z ${TST.length}</b><span>Zdobyte gwiazdki</span></div></div>
    <div class="tsnx">${tsRow(got,TST.length)}<div class="bar"><i style="width:${nx?Math.round(100*(T-pr)/(nx-pr)):100}%"></i></div><p>${nx?`Następna gwiazdka przy <b>${fmt(nx)}</b> pkt, brakuje <b>${fmt(Math.ceil(nx-S.pot))}</b>.`:'Masz wszystkie gwiazdki talentu.'}</p></div></section>
  <div class="tsps">${TSN.map((t,i)=>{const l=Math.max(0,Math.min(TS_MAX,+A[i]||0)),mx=l>=TS_MAX,ok=on&&free&&!mx;return `<section class="dcard tsp${ok?' go':''}"><h3>${t}</h3><div><img src="img/${TS_UI[i][0]}.webp" alt="" width="64" height="64" loading="lazy">${tsRow(l,TS_MAX)}<p>${l?'<b>Masz:</b> '+TS_UI[i][1](l):'Jeszcze bez gwiazdek.'}</p><p class="tdn">${mx?'Komplet gwiazdek na tej ścieżce.':'Po '+(l+1)+'. gwiazdce: '+TS_UI[i][1](l+1)}</p><button type="button" class="btn" data-act="tsadd" data-id="${i}" ${ok?'':'disabled'}>${mx?'Komplet':!on?'Od 10 stycznia':free?'Daj gwiazdkę':'Brak wolnej gwiazdki'}</button></div></section>`}).join('')}</div>
  <div class="trmin">${on&&used?`<section class="trday"><p class="tsrs">${rs?`Wybór w tym sezonie już zmieniony, następny raz od ${n.d}.${String(n.m).padStart(2,'0')}.`:tsAsk?'Wszystkie gwiazdki wrócą do Ciebie, a następna zmiana będzie możliwa dopiero w nowym sezonie. <button type="button" class="lnk" data-act="tsreset">Tak, rozdaję od nowa</button> <button type="button" class="lnk" data-act="tsask" data-id="0">Zostawiam</button>':'<button type="button" class="lnk" data-act="tsask" data-id="1">Rozdaj gwiazdki od nowa</button> Możesz to zrobić raz w sezonie.'}</p></section>`:''}${clHow('Jak to działa',`<p class="note">Talent mnoży um z każdego treningu i nigdy nie spada. Za kolejne progi (${TST.map(fmt).join(', ')} pkt) dostajesz gwiazdki i sam wybierasz, w którą ścieżkę je wkładasz. Talentu przy tym nie tracisz.</p><p class="note">Gwiazdek jest ${TST.length}, a miejsc 15, więc wszystkiego nie weźmiesz. Wybór możesz zmienić raz w sezonie. Skala mnożnika: ${[400,1000,2000,4000,8000].map(x=>fmt(x)+' pkt ×'+f2(pm(x))).join(', ')}.</p>`)}</div>`;
}
// Trening weekendowy: wybór umiejętności przyciskami i trzy pakiety jako karty z torbą
function wkView(){
  const on=isWeekend(),used=S.wk===wkId(),en=energy(),k=wkSkl();
  return `<section class="trday span wkbx" aria-label="Trening weekendowy"><div class="tdh"><b>Trening weekendowy</b><span>${!on?'otwarty w sobotę i niedzielę':used?'pakiet na ten weekend wybrany':'jeden pakiet na weekend'}</span></div>
  <p class="wkl">Co rozwijasz</p><div class="lbk" role="group" aria-label="Umiejętność">${Object.keys(SK).filter(x=>x!=='produkcja').map(x=>`<button type="button" data-act="wksk" data-id="${x}" aria-pressed="${x===k}">${SK[x]}</button>`).join('')}</div>
  <div class="wkcs">${WKND.map((p,i)=>{const ok=on&&!used&&en>=p.en;return `<div class="wkcd${on&&!used?'':' off'}" style="--c:${p.c}"><img src="img/trening/weekend/${i+1}.webp" alt="" width="360" height="308" decoding="sync"><h3>${p.n} pakiet</h3><b class="num">+${fmt(p.x*trainGain())} um</b><span>talent +${p.x}</span><button type="button" class="btn" data-act="wk" data-id="${i}" ${ok?'':'disabled'} aria-label="${p.n} pakiet: ${SK[k]} +${fmt(p.x*trainGain())} um, talent +${p.x}, koszt ${p.en} energii">${!on?'W weekend':used?'Znowu za tydzień':ok?'Wybierz':'Za mało energii'}<span class="sken"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg><em class="num">${p.en}</em></span></button></div>`}).join('')}</div>
  <p class="tdn">Wybierasz jeden pakiet na cały weekend i nie da się go zmienić. Większy daje więcej um i talentu, ale kosztuje więcej energii.</p></section>`;
}
function bonusPanel(){
  const worn=SLOT.map(s=>ITEM[S.items[s]]).filter(Boolean),tot=worn.reduce((s,it)=>s+itemAmt(it),0);
  return `<section class="panel"><h2>Bonus przedmiotów</h2><div class="in"><p class="bigb">Twój bonus wynosi <span class="num">${fmt(tot)}</span> um</p>
  ${worn.length?`<div class="kvs">${worn.map(it=>`<div class="kv"><span>${it.sk==='key'?'Kluczowe um':it.sk==='top'?SK[topKey()]:SK[it.sk]} (${it.slot})</span><b class="num">+${fmt(itemAmt(it))}</b></div>`).join('')}</div>`:'<p class="note">Nie masz założonego żadnego przedmiotu. Kup sprzęt w Sklepie.</p>'}</div></section>`;
}
// Karta klubowa: tło ligi, herb klubu i ramka rzadkości to trzy obrazy na sobie, a teksty leżą w polach ramki
let kkLg=-1,kkSet='z';
const KLS=KLIG.map(l=>l[0].replace('Liga ',''));
function kkCard(c,n,o){
  o=o||{};const b=o.big?'':'s',nm=n?esc(c.n):'Nieznany klub',im=(k,f)=>`<img class="${k}" src="img/kk/${f}.webp" alt="" loading="lazy" decoding="sync">`,
    inner=`${im('qkt','t'+c.lg+b)}${im('qkh','h'+c.no)}${im('qkr','r'+c.r+b)}<i class="qkn num">${c.no}</i><b class="qkp">${n?esc(c.n):'?'}</b><span class="qka">${KLS[c.lg]}</span><span class="qkb num">${o.nw?'nowa':n?'×'+n:'brak'}</span>`,cls=`qk r${c.r}${n?'':' none'}${o.big?' big':''}`;
  return o.big||o.st?`<div class="${cls}">${inner}</div>`:`<button type="button" class="${cls}" data-act="kcard" data-id="${c.no}" aria-pressed="${!!o.sel}" aria-label="Karta ${c.no}: ${nm}, ${RAR_N[c.r]}${n?', sztuk: '+n:', brak w kolekcji'}">${inner}</button>`;
}
function kkView(){
  const K=kc(),sel=KCARDS.find(c=>c.no===kSel)||KCARDS[0],n=K.kc[sel.no]||0,left=Math.max(0,KBUY_MAX-(S.day.kbuy||0)),own=KCARDS.filter(c=>K.kc[c.no]).length,sets=kkTab==='k',D=kcDup(),rdy=KSETS.filter(x=>!ksUsed(x)&&!ksMiss(x).length).length,pc=x=>(Math.round(x*1000)/10).toLocaleString('pl-PL')+'%';
  const top=`<section class="trday span" aria-label="Karty klubowe"><div class="subtabs" role="group" aria-label="Widok">${[['n','Nasze karty'],['k','Kolekcje'+(rdy?' ('+rdy+')':'')]].map(t=>`<button type="button" data-act="kktab" data-id="${t[0]}" aria-pressed="${sets===(t[0]==='k')}">${t[1]}</button>`).join('')}</div><div class="kst jobn dst gwn">${clSt(own+' z '+KCARDS.length,'Różne karty')}${clSt(K.kd,'Losowania do użycia')}${clSt(D.n,'Powtórki')}${clSt(eurK(K.budget),'Budżet klubu')}</div>
    <div class="ptgo clkd"><button class="tdb${K.kd>1?' gh':''}" type="button" data-act="kdraw" data-id="1" ${K.kd>=1?'':'disabled'}>Losuj 1</button>${K.kd>1?`<button class="tdb" type="button" data-act="kdraw" data-id="${Math.min(KDRAW_MAX,K.kd)}">${K.kd>KDRAW_MAX?'Losuj '+KDRAW_MAX:'Losuj wszystkie ('+K.kd+')'}</button>`:''}<button class="tdb gh" type="button" data-act="kbuy" data-id="1" ${left&&K.budget>=kcPrice()?'':'disabled'}>Kup losowanie za ${eurK(kcPrice())}</button>${D.n?`<button class="tdb gh" type="button" data-act="kcrec" data-id="all">Oddaj powtórki za ${fmt(D.m)} materiałów</button>`:''}<span>kupić możesz dziś jeszcze ${left}</span></div></section>`;
  const how=clHow('Jak działają karty klubowe',`<p class="note">Klub dostaje dwa losowania za wygraną i jedno za remis w lidze i pucharze. Kolejne kupisz z budżetu, najwyżej ${KBUY_MAX} dziennie. Szanse: karta zwykła ${pc(KRW[0])}, rzadka ${pc(KRW[1])}, epicka ${pc(KRW[2])}, legendarna ${pc(KRW[3])}. Najpóźniej co ${KPITY}. losowanie daje kartę co najmniej rzadką.</p><p class="note">Wymiana zabiera po jednej sztuce każdej karty z kolekcji i jest możliwa raz w sezonie. Poziom kadry podnosi siłę zawodników komputera, najwyżej o 6% Twojego potencjału. Powtórki oddasz za materiały budowlane: zwykła ${KRM[0]}, rzadka ${KRM[1]}, epicka ${KRM[2]}, legendarna ${KRM[3]}. Ostatnia sztuka zawsze zostaje. Kluby na kartach są zmyślone.</p>`);
  if(sets){
    const SG=[['z','Zwykłe'],['r','Rzadkie'],['l','Całe ligi'],['s','Specjalne']],nx=cardSeasonNext();
    return `${top}<section class="trday span"><p class="tdn">Każdą kolekcję wymienisz <b>raz w sezonie</b>. Następny sezon od ${nx.d}.${nx.m<10?'0':''}${nx.m}. Oddajesz po jednej sztuce każdej karty.</p><div class="subtabs" role="group" aria-label="Rodzaj kolekcji">${SG.map(g=>{const q=KSETS.filter(x=>x.k===g[0]&&!ksUsed(x)&&!ksMiss(x).length).length;return `<button type="button" data-act="kkset" data-id="${g[0]}" aria-pressed="${kkSet===g[0]}">${g[1]}${q?' ('+q+')':''}</button>`}).join('')}</div></section>
    <div class="span trmin"><div class="dgrid qkset">${KSETS.filter(x=>x.k===kkSet).map(x=>{const all=ksCards(x),miss=ksMiss(x),h=all.length-miss.length,us=ksUsed(x);return `<div class="dcard clc${us?' off':''}"><h3>${x.n}<span>${h} z ${all.length}</span></h3><div class="qkm">${all.map(c=>`<img class="${K.kc[c.no]?'':'no'}" src="img/kk/h${c.no}.webp" alt="${esc(c.n)}${K.kc[c.no]?'':' (brak)'}" title="${c.no}. ${esc(c.n)}${K.kc[c.no]?'':', brak'}" loading="lazy">`).join('')}</div><p class="qkw">${ksText(x)}</p><div class="dfoot">${us?`<span class="dok">wymieniona, znów od ${nx.d}.${nx.m<10?'0':''}${nx.m}</span>`:miss.length?`<span class="mkwhy">brakuje ${pl(miss.length,['karty','kart','kart'])}</span>`:`<button type="button" class="skbt" data-act="ksx" data-id="${x.id}">Wymień</button>`}</div></div>`}).join('')}</div>${how}</div>`}
  const list=KCARDS.filter(c=>kkLg<0||c.lg===kkLg);
  return `${top}${kLast.length?`<section class="trday span qkd"><div class="tdh"><b>Ostatnie losowanie</b><span>${pl(kLast.length,['karta','karty','kart'])}</span></div><div class="qkl">${kLast.slice().sort((a,b)=>b.c.r-a.c.r).slice(0,12).map(x=>kkCard(x.c,K.kc[x.c.no]||1,{st:1,nw:x.isNew})).join('')}</div></section>`:''}
  <section class="trday span qkd"><div class="subtabs qkf" role="group" aria-label="Liga">${[[-1,'Wszystkie'],...KLS.map((l,i)=>[i,l])].map(t=>`<button type="button" data-act="kklg" data-id="${t[0]}" aria-pressed="${kkLg===t[0]}">${t[1]}</button>`).join('')}</div>
    <div class="kview"><div class="kgal">${list.map(c=>kkCard(c,K.kc[c.no]||0,{sel:c.no===sel.no})).join('')}</div>
    <aside class="kside">${kkCard(sel,n,{big:1})}<dl class="ls"><div><dt>Rzadkość</dt><dd class="rart r${sel.r}">${RAR_N[sel.r]}</dd></div><div><dt>Liga</dt><dd>${KLS[sel.lg]}</dd></div><div><dt>Sztuk</dt><dd>${n||'brak'}</dd></div></dl>${n>1?`<button class="tdb gh" type="button" data-act="kcrec" data-id="${sel.no}">Oddaj jedną za ${KRM[sel.r]} materiałów</button>`:''}</aside></div></section>
  <div class="span trmin">${how}</div>`;
}
function tcView(){
  ensureTrain();const left=TC_BUY-(S.day.tcb||0),on=TCARDS.find(c=>c.id===S.tcOn&&tcN(c.id)>0);
  return `<section class="panel span"><h2>Karty taktyczne <span>${on?'aktywna: '+on.n:'żadna nie jest aktywna'}</span></h2><div class="in">
  <p class="note">Karta taktyczna działa przez jeden mecz ligi albo pucharu. Aktywuj jedną przed meczem: zagra w najbliższym spotkaniu i wtedy ubywa jedna sztuka. W sparingu karty nie działają i się nie zużywają. Kluby AI też zagrywają karty, mniej więcej w co piątym meczu; kto jaką zagrał, widać w relacji w 1. minucie. Karty kupisz za euro, dziś jeszcze ${Math.max(0,left)} z ${TC_BUY}.</p>
  <div class="tcs">${TCARDS.map(c=>{const n=tcN(c.id),act=S.tcOn===c.id&&n>0;return `<div class="tc ${act?'on':''}"><div class="cd"><b>${c.n}</b><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${c.i}</svg><span>${c.d}</span></div><span class="note">Ilość: <b class="num" style="color:var(--ink)">${pl(n,['sztuka','sztuki','sztuk'])}</b></span><div class="seg">${n?`<button class="btn ${act?'':'ghost'}" data-act="tcon" data-id="${c.id}" aria-pressed="${act}">${act?'Aktywna':'Aktywuj'}</button>`:''}<button class="btn ghost" data-act="tcbuy" data-id="${c.id}" ${left>0?'':'disabled'}>Kup za ${fmt(tcPrice(c))} €</button></div></div>`}).join('')}</div></div></section>`;
}
function mgrView(){
  ensureTrain();const K=S.club,L=S.lg,row=(n,d,b)=>`<div class="row"><div class="grow"><b>${n}</b><div class="note">${d}</div></div>${b}</div>`,go=(t,l)=>`<button class="btn ghost" data-act="ctab" data-id="${t}">${l}</button>`,done=S.day.spc||[];
  return `<section class="panel span"><h2>Panel managera klubu <span class="num">budżet ${fmt(K.budget)} €</span></h2><div class="in"><p class="note">Tu zarządzasz klubem. Wszystko w tym panelu opłacasz z budżetu klubu, nie z własnej kieszeni. Kontrakty, pensje, zastępcy i wiadomości do zawodników dojdą w wersji online, gdy w klubie będą grali inni gracze.</p></div></section>
  <section class="panel"><h2>Zarząd klubu</h2><div class="in"><div class="kv"><span>Właściciel</span><b>${esc(S.name)}</b></div><div class="kv"><span>Asystent</span><b>wolne miejsce</b></div><p class="note">Asystent będzie mógł robić w klubie wszystko to, co właściciel: ustawiać taktykę, robić zmiany w meczu, rozbudowywać klub i wydawać budżet. W klubie jesteś jedynym graczem, więc asystenta nie da się na razie wskazać.</p></div></section>
  <section class="panel"><h2>Zarządzanie klubem</h2><div class="in">
  <form class="form" id="renform"><label class="field">Nowa nazwa klubu<input id="f-ren" maxlength="24" required placeholder="${esc(K.name)}"></label><button class="btn" type="submit">Zmień za ${fmt(mgrCost(5000))} €</button></form>
  <div class="row"><div class="grow"><b>Kolor herbu</b><div class="note">zmiana jest darmowa</div></div>${crest(K.name,1)}<div class="seg">${HUES.map(x=>`<button class="btn ghost" data-act="hue" data-id="${x}" aria-pressed="${K.hue===x}" aria-label="Kolor ${x}" style="background:hsl(${x} 55% 30%);min-width:34px">&nbsp;</button>`).join('')}</div></div>
  ${row('Sponsorzy',K.sponsor?'umowa: '+esc(K.sponsor.n)+', zostało meczów: '+K.sponsor.left:'klub szuka sponsora',go('s','Otwórz'))}
  ${row('Kasacja klubu','rozwiązujesz klub, a jego miejsce w lidze przejmuje zawodnik z kadry albo AI','<button class="btn ghost" data-act="mgrLeave">Przejdź</button>')}</div></section>
  <section class="panel"><h2>Ustawienia meczowe</h2><div class="in">
  ${row('Zgranie klubu i taktyka','zgranie '+K.zg+'% · taktyka: '+TAC[K.tac].l,go('sk','Otwórz'))}
  <div class="row"><div class="grow"><b>Ustawienie</b><div class="note">więcej obrońców wzmacnia obronę, pomocników posiadanie piłki, a napastników atak · najbliższy rywal gra ${botForm(L.t[1+(L.round%(L.t.length-1))].n)}</div></div><div class="seg">${FORMS.map(f=>`<button class="btn ghost" data-act="fm" data-id="${f}" aria-pressed="${(K.fm||'4-4-2')===f}">${f}</button>`).join('')}</div></div>
  ${row('Zredukuj zmęczenie','forma '+form()+'% · odnowa biologiczna daje +10% · dziś jeszcze '+Math.max(0,2-(S.day.fb||0))+' z 2',`<button class="btn" data-act="fboost" ${(S.day.fb||0)>=2||form()>=100?'disabled':''}>Odnowa za ${fmt(mgrCost(3000))} €</button>`)}</div></section>
  <section class="panel"><h2>Rozbudowa</h2><div class="in">${Object.keys(BLD).map(k=>row(BLD[k].n+' <span class="tag on">poziom '+bld(k)+' z '+BLD_MAX+'</span>',BLD[k].d,bld(k)>=BLD_MAX?'<span class="tag on">maksimum</span>':`<button class="btn" data-act="bld" data-id="${k}" ${K.budget>=bldCost(k)?'':'disabled'}>Rozbuduj za ${fmt(bldCost(k))} €</button>`)).join('')}
  ${row('Stadion','poziom '+K.st+' · '+fmt(stCap())+' miejsc',go('s','Otwórz'))}</div></section>
  <section class="panel"><h2>Inne</h2><div class="in">
  ${row('Sparingi i puchar','mecze towarzyskie i Puchar Krajowy',go('r','Otwórz'))}
  ${row('Karty klubowe','dwa losowania za wygraną, jedno za remis; kolekcje dają budżet, materiały, zgranie i poziom kadry',go('kk','Otwórz'))}
  ${row('Obóz szkoleniowy','raz na sezon: poziom kadry +3% (mocniejsi zawodnicy AI), zgranie +10, Twoja forma 100%',`<button class="btn" data-act="ccamp" ${K.campS===L.season?'disabled':''}>${K.campS===L.season?'Wykorzystany':'Wyślij za '+fmt(mgrCost(25000))+' €'}</button>`)}
  <div><p class="note">Zadania od sponsora${K.sponsor?', codziennie nowe':': najpierw podpisz umowę ze sponsorem'}</p>${SPT.map(q=>row(q.n,'postęp: '+Math.min(q.t,q.v())+' z '+q.t+' · nagroda: '+fmt(mgrCost(q.x))+' € do budżetu',done.includes(q.id)?'<span class="tag on">odebrane</span>':`<button class="btn" data-act="spt" data-id="${q.id}" ${K.sponsor&&q.v()>=q.t?'':'disabled'}>Odbierz</button>`)).join('')}</div>
  ${row('Szpital','pojawi się razem z kontuzjami','<span class="tag">wkrótce</span>')}</div></section>`;
}
function giftStrip(){const d=S.day.gift||[],dn=S.day.done||0;return `<div class="gifts">${GIFTS.map(g=>{const got=g.t<400?d.includes(g.t):!!S.day.bonus,rdy=!got&&dn>=g.t;return `<div class="${got?'ok':rdy?'rdy':''}"><b class="num">${g.t}</b><span class="note">${g.t>=400?'nagroda do wyboru':g.n}</span>${got?'<span class="tag on">odebrane</span>':g.t>=400?`<span class="tag">${rdy?'wybierz nagrodę':'próg'}</span>`:`<button class="btn" data-act="gift" data-id="${g.t}" ${rdy?'':'disabled'}>Odbierz</button>`}</div>`}).join('')}</div>`}
let rewOpen=false,trHow=false,trRew=false,coachSel='',klGrp=0;
// Domyślny avatar gracza, który nie wgrał własnego (grafika od właściciela)
const AV0='img/avatar.webp';
let starPg=-1,starTab='d';
function starChance(st){return starCh(st.pot,st.i)}
// Pojedynki z gwiazdami w stylu kafli: następny rywal i stan dnia u góry, pod nimi dziesięć kart jednej części drabinki
// Kluby gwiazd to te same kluby co na kartach klubowych, więc mają te same herby
function starCrest(n){const c=KCARDS.find(k=>k.n===n);return c?`<img class="crestimg" src="img/kk/h${c.no}.webp" alt="" loading="lazy">`:crest(n,1)}
function starsView(back){
  ensureTrain();const W=S.stars||{},per=10,pages=STARS_N/per,first=starNext(),left=Math.max(0,STARS_DAY-(S.day.sd||0)),P=potential(),e=energy(),won=starsWon(),L=S.starLast,t=starTab==='p'?'p':'d',st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`;
  const pg=Math.max(0,Math.min(pages-1,starPg<0?Math.floor(Math.min(first,STARS_N-1)/per):starPg));
  const can=i=>!W[i]&&i>=first&&i<first+STARS_REACH,why=left<1?'wykorzystane na dziś':e<STARS_EN?'za mało energii':'',en=`<span class="sken"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg><em class="num">${STARS_EN}</em></span>`;
  const tabs=`<div class="jobbar">${back}<nav class="toptabs" aria-label="Pojedynki z gwiazdami">${[['d','Drabinka'],['p','Pokonane']].map(x=>`<button type="button" data-act="startab" data-id="${x[0]}" aria-pressed="${t===x[0]}">${x[1]}</button>`).join('')}</nav></div>`;
  let body;
  if(t==='p'){
    const day=x=>new Date(x).toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'}),list=Object.keys(W).map(Number).sort((a,b)=>b-a);
    body=`<section class="trday span"><div class="tdh"><b>Pokonane gwiazdy</b><span>${won} z ${STARS_N}</span></div>${list.length?`<table class="drk"><thead><tr><th>Nr</th><th>Gwiazda</th><th>Potencjał</th><th>Pokonana</th></tr></thead><tbody>${list.map(i=>{const x=starInfo(i);return `<tr><td class="num">${i+1}</td><td>${x.n}</td><td class="num">${fmt(x.pot)}</td><td class="num">${W[i]>1?day(W[i]):''}</td></tr>`}).join('')}</tbody></table>`:'<p class="tdn">Nie pokonałeś jeszcze żadnej gwiazdy. Pierwsza czeka na drabince.</p>'}</section>`;
  }else{
    const x=first<STARS_N?starInfo(first):null,ch=x?starChance(x):0,r=x?starRew(first):null,sd=x?starStudy(first):0,pc=v=>Math.round(v*100)+'%';
    const rwd=r=>'+'+r.pot+' talentu · '+fmt(r.eur)+' €'+(r.los?' · '+pl(r.los,LOS)+' kart':'');
    body=`<section class="panel jobm"><div class="in">${x?`<div class="jobh"><i class="jobic" aria-hidden="true">${starCrest(x.club)}</i><div><h2>${x.n}</h2><p>gwiazda nr ${first+1} · ${esc(x.club)}</p></div></div>
    <div class="kst jobn gwn">${st(pc(ch),'Szansa na wygraną')}${st(fmt(P),'Twój potencjał')}${st(fmt(x.pot),'Potencjał gwiazdy')}${st(sd+' z '+STARS_STUDY_MAX,'Rozpracowanie')}</div>
    <div class="bar"><i style="width:${ch*100}%"></i></div>
    <div class="ptgo"><button class="btn big" type="button" data-act="stard" data-id="${first}" ${why?'disabled':''}>Wyzwij${en}</button><span>${why||'nagroda: '+rwd(r)}</span></div>`:'<div class="jobh"><div><h2>Drabinka ukończona</h2><p>pokonałeś wszystkie sto gwiazd</p></div></div>'}</div></section>
    <section class="panel jobx"><h2>Dziś</h2><div class="in"><div class="kst gwd">${st(left+' z '+STARS_DAY,'Zostało pojedynków')}${st(won+' z '+STARS_N,'Pokonane gwiazdy')}</div><div class="bar"><i style="width:${won/STARS_N*100}%"></i></div>${L?`<p class="tdn">Ostatnio: ${esc(starInfo(L.i).n)}, <span class="${L.win?'dok':'dno'}">${L.win?'wygrana':'przegrana'}</span><br>${L.win?esc(L.r):'szansa wynosiła '+pc(L.ch)}</p>`:''}</div></section>
    <div class="span trmin"><div class="trday gwp"><div class="subtabs" role="group" aria-label="Części drabinki">${Array.from({length:pages},(_,k)=>`<button type="button" data-act="starpg" data-id="${k}" aria-pressed="${k===pg}">${k*per+1}–${k*per+per}</button>`).join('')}</div></div>
    <div class="gwg">${Array.from({length:per},(_,k)=>starInfo(pg*per+k)).map(x=>{const w=W[x.i],ok=can(x.i),rw=starRew(x.i);return `<div class="gwc${w?' won':ok?'':' off'}${rw.los?' led':''}"><h3><span class="num">${x.i+1}</span>${x.n}</h3><i class="jobic" aria-hidden="true">${starCrest(x.club)}</i><b class="num">${w?'pokonana':pc(starChance(x))}</b><span>${w?day2(w):'potencjał '+fmt(x.pot)}</span><small>${w?'':rwd(rw)}</small><div class="dfoot">${w?'':ok?(why?`<span>${why}</span>`:`<button type="button" class="skbt" data-act="stard" data-id="${x.i}" aria-label="Wyzwij: ${x.n}, ${STARS_EN} energii">Wyzwij${en}</button>`):'<span>poza zasięgiem</span>'}</div></div>`}).join('')}</div>
    ${`<details class="hint trhow" ${trHow?'open':''}><summary>Jak działa drabinka</summary><p class="note">Sto gwiazd od najsłabszej do najmocniejszej. Liczy się Twój potencjał przeciw potencjałowi gwiazdy: z równą masz 50%, a z dwa razy mocniejszą 20%. W zasięgu są zawsze trzy kolejne niepokonane gwiazdy, a każdą pokonujesz raz.</p><p class="note">Po każdej porażce rozpracowujesz rywala i Twoja szansa z nim rośnie o jedną czwartą, najwyżej trzykrotnie po ośmiu porażkach. Co dziesiąta gwiazda dokłada losowania kart. Dziennie rozegrasz najwyżej ${STARS_DAY} pojedynków. Gwiazdy i ich kluby są zmyślone.</p></details>`}</div>`;
  }
  return `<div class="trv3 jobv">${tabs}<div class="cols">${body}</div></div>`;
}
function day2(x){return x>1?new Date(x).toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'}):''}
function drawSky(){
  const c=$('#skyline');if(!c||!c.getContext)return;
  const d=Math.min(2,self.devicePixelRatio||1),W=c.width=Math.max(300,c.clientWidth)*d,H=c.height=150*d,x=c.getContext('2d');let s=11;
  const r=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296};
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#050a08');g.addColorStop(1,'#12301a');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<70;i++){x.fillStyle='rgba(255,255,255,'+(.15+r()*.4)+')';x.fillRect(r()*W,r()*H*.5,d,d)}
  for(const [col,lo,hi,lit] of [['#0c1a12',.25,.6,0],['#07100b',.4,.8,1]]){
    for(let px=-10*d;px<W;){const bw=(26+r()*44)*d,bh=H*(lo+r()*(hi-lo));x.fillStyle=col;x.fillRect(px,H-bh,bw,bh);
      if(lit)for(let wy=H-bh+6*d;wy<H-5*d;wy+=7*d)for(let wx=px+4*d;wx<px+bw-5*d;wx+=6*d)if(r()<.3){x.fillStyle=r()<.8?'rgba(240,185,58,.75)':'rgba(143,208,25,.8)';x.fillRect(wx,wy,2.5*d,3*d)}
      px+=bw+(1+r()*5)*d}
  }
  const sx=W*.8,sy=H-18*d;x.fillStyle='#0b160e';x.beginPath();x.ellipse(sx,sy+10*d,70*d,26*d,0,Math.PI,0);x.fill();
  for(const dx of [-62,62]){x.fillStyle='#1b2a1e';x.fillRect(sx+dx*d-1.5*d,sy-52*d,3*d,60*d);const gl=x.createRadialGradient(sx+dx*d,sy-54*d,0,sx+dx*d,sy-54*d,34*d);gl.addColorStop(0,'rgba(230,255,200,.9)');gl.addColorStop(.15,'rgba(200,255,150,.35)');gl.addColorStop(1,'rgba(160,230,90,0)');x.fillStyle=gl;x.fillRect(sx+dx*d-34*d,sy-88*d,68*d,68*d)}
}
function plink(ci,i,n,me){return me?esc(n):`<button class="lnk" data-act="prof" data-id="${ci}:${i}">${esc(n)}</button>`}
// Gdzie była piłka: murawa z pięcioma strefami, im jaśniejsza strefa, tym dłużej była w niej piłka
function zonesSvg(p){
  const mx=Math.max(1,...p),top=p.indexOf(Math.max(...p)),ZL=['pole karne','połowa gospodarzy','środek pola','połowa gości','pole karne'];
  return `<div class="hpit" role="img" aria-label="Gra w pięciu strefach boiska, od pola karnego gospodarzy: ${p.join('%, ')}%"><div class="mpf"></div><div class="hpz">${p.map((v,i)=>`<div${i===top?' class="top"':''} style="--a:${(.05+.6*v/mx).toFixed(2)}"><b class="num">${v}%</b><span>${ZL[i]}</span></div>`).join('')}</div>${pitchLn()}</div>`;
}
const PW=1000,PH=560,RM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let TL=null,PST=null,animOff=false;
function hsh(a,b){let x=(a^Math.imul(b+1,2654435761))>>>0;x^=x>>>15;x=Math.imul(x,2246822519)>>>0;x^=x>>>13;x=Math.imul(x,3266489917)>>>0;return (x^x>>>16)>>>0}
function rnd(seed){let x=seed>>>0||1;return ()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
function sstep(u){return u<=0?0:u>=1?1:u*u*(3-2*u)}
function spot(s,li,j,n,sg,ly){
  const a=s?-sg:sg,x=[48,195,370,525][li]+(a>0?[22,200,250,300][li]:[10,75,185,200][li])*a;
  const y=li?280+(PH*(j+1)/(n+1)-280)*(.92-.14*Math.abs(a))+ly*[0,46,56,40][li]:280+ly*18;
  return [s?PW-x:x,y];
}
function timeline(M){
  const fm=M.fm||['4-4-2','4-4-2'],key=[M.at,M.ev.length,M.chg||0,(M.subs||[]).length,fm.join()].join(':');
  if(TL&&TL.key===key)return TL;
  const T=[matchTeam(M),botTeam(M.away,1)],LI=[lineIdx(T[0],fmOf(fm[0])),lineIdx(T[1],fmOf(fm[1]))],at=[[],[]];
  for(const s of [0,1]){at[s][LI[s][0]]=[0,0,1];for(let li=1;li<4;li++)LI[s][li].forEach((i,j)=>{at[s][i]=[li,j,LI[s][li].length]})}
  const segs=[],sgK=[[0,0]],lyK=[[0,0]],pulls=[T[0].map(()=>[]),T[1].map(()=>[])],zn=(M.st&&M.st.zn)||'',pp=(M.st&&M.st.pp)||'',A={},long=1,dec=long?.25:.8;
  for(const e of M.ev)if(e.a&&!A[e.m])A[e.m]=e.a;
  const P=(s,i)=>({s,i}),midP=s=>P(s,LI[s][2][LI[s][2].length>>1]),h0=midP(0);let hold=h0;
  const pass=(t0,t1,b,f)=>{segs.push({t0,t1,a:hold,b,f:f||0});hold=b},pull=(s,i,t0,t1,x,y)=>pulls[s][i].push([t0,t1,t1+dec,x,y]);
  for(let m=1;m<=90;m++){
    const r=rnd(hsh(M.at%2147483647,m)),t=m-1,a=A[m],z=zn[m-1]==null?2:+zn[m-1],x=a?a[0]:pp[m-1]!=null?+pp[m-1]:z<2?1:z>2?0:m&1;let o=0;
    // Wznowienie po strzale: ze środka po golu, od bramkarza po pudle
    if(hold.s==null){const w=hold.to;if(hold.k==='net'){pass(t,t+.07,{x:500,y:280});pass(t+.08,t+.15,midP(w));sgK.push([t+.08,0]);lyK.push([t+.08,0]);o=.16}else{pass(t,t+.13,P(w,LI[w][0]));o=.14}}
    const next=ix=>{let i,k=0;do{i=ix[Math.floor(r()*ix.length)]}while(hold.s===x&&hold.i===i&&++k<8);return P(x,i)};
    const b0=a?Math.max(o,long?.7:0):1,L=LI[x],zr=a?2:x?4-z:z,ix=zr<=1?L[1].concat(L[2],[L[0]]):zr===2?L[1].concat(L[2]):L[2].concat(L[3]);
    // Spokojne rozegranie: piłka krąży między zawodnikami drużyny, która ją ma
    if(b0>o){const K=a?4:long?7:2,w=(b0-o)/K;for(let k=0;k<K;k++)pass(t+o+w*k,t+o+w*(k+.7),next(ix))}
    if(!a){sgK.push([t+.7,[-.8,-.42,x?-.1:.1,.42,.8][z]]);lyK.push([t+.7,(r()*2-1)*.7]);continue}
    // Akcja z relacji: podający, strzelec i obrońca odgrywają to, co opisuje komentarz
    const code=a[1],pi=a[2],si=a[3],di=a[4],wg=a[5],y=1-x,dir=x?-1:1,GX=x?0:PW,py=at[x][pi]||[0,0,1],sy=PH*(py[1]+1)/(py[2]+1)-280,side=Math.abs(sy)>40?(sy>0?1:-1):r()<.5?-1:1,gi=LI[y][0],v=q=>t+b0+(1-b0)*q,r1=r(),r2=r();
    if(!T[x][pi]||!T[x][si]||!T[y][di])continue;
    sgK.push([v(.45),dir*(code===1?.45:.85)]);lyK.push([v(.45),wg?side*.9:side*.3*r1]);
    const back=code===1?170:0,Pp=wg?[GX-dir*(190+back+50*r1),280+side*215]:[GX-dir*(300+back+60*r1),280+side*(30+60*r2)];
    if(hold.s!==x||hold.i!==pi)pass(v(0),v(.16),P(x,pi));
    pull(x,pi,v(.05),v(.36),Pp[0],Pp[1]);
    if(code===1){pull(x,si,v(.2),v(.6),GX-dir*230,280-side*60);pull(y,di,v(.25),v(.6),Pp[0]+dir*80,Pp[1]-side*(wg?70:25));pass(v(.42),v(.62),P(y,di));continue}
    const dx=code===9?70:code===2||code===3?175+30*r2:wg?100+40*r2:150+40*r2,Sp=[GX-dir*dx,280-side*(wg?20+50*r1:40*r1)];
    pull(x,si,v(.15),v(.62),Sp[0],Sp[1]);pass(v(.38),v(.56),P(x,si));
    if(code!==9)pull(y,di,v(.3),v(.66),Sp[0]+dir*18,Sp[1]+side*8);
    if(code===9)pass(v(.82),v(.98),P(y,di));
    else if(code===2)pass(v(.74),v(.86),P(y,di));
    else if(code===4||code===5){
      pass(v(.6),v(.68),{x:GX-dir*110,y:280});pull(x,si,v(.56),v(.7),GX-dir*142,280);pull(y,gi,v(.74),v(.92),GX-dir*10,280+(code===5?side:-side)*30);
      pass(v(.84),v(.93),code===4?{x:GX+dir*13,y:280+side*34,k:'net',to:y}:P(y,gi),1);
    }else if(code===6){pull(y,gi,v(.64),v(.84),GX-dir*12,280+side*22);pass(v(.7),v(.84),{x:GX+dir*15,y:280+side*(66+50*r2),k:'out',to:y},1)}
    else if(code===7){pull(y,gi,v(.64),v(.84),GX-dir*(14+10*r2),280+side*(8+22*r1));pass(v(.7),v(.84),P(y,gi),1)}
    else if(code===8){pull(y,gi,v(.66),v(.86),GX-dir*12,280-side*(8+16*r1));pass(v(.7),v(.84),{x:GX+dir*13,y:280+side*(12+26*r2),k:'net',to:y},1)}
  }
  return TL={key,at,segs,sgK,lyK,pulls,h0};
}
function kf(K,t){let lo=0,hi=K.length-1;while(lo<hi){const md=(lo+hi+1)>>1;if(K[md][0]<=t)lo=md;else hi=md-1}const a=K[lo],b=K[lo+1];return b?a[1]+(b[1]-a[1])*sstep((t-a[0])/(b[0]-a[0])):a[1]}
function plPos(tl,s,i,t,ms,sg,ly){
  const q=tl.at[s][i],p=spot(s,q[0],q[1],q[2],sg,ly),ph=s*11+i;let x=p[0]+(q[0]?5:2)*Math.sin(ms/830+ph*1.9),y=p[1]+(q[0]?5:2)*Math.cos(ms/1170+ph*2.7);
  for(const u of tl.pulls[s][i]){if(t<=u[0]||t>=u[2])continue;const w=t<u[1]?sstep((t-u[0])/(u[1]-u[0])):1-sstep((t-u[1])/(u[2]-u[1]));x+=(u[3]-x)*w;y+=(u[4]-y)*w}
  return [x,y];
}
function ballAt(tl,t,D){
  let lo=0,hi=tl.segs.length-1,sm=null;while(lo<=hi){const md=(lo+hi)>>1;if(tl.segs[md].t0<=t){sm=tl.segs[md];lo=md+1}else hi=md-1}
  const ref=r=>r.s==null?[r.x,r.y]:[D[r.s][r.i][0]+(r.s?-15:15),D[r.s][r.i][1]+9],b=ref(sm?sm.b:tl.h0);
  if(!sm||t>=sm.t1)return b;
  const a=ref(sm.a),u=(t-sm.t0)/(sm.t1-sm.t0),e=sm.f?1-(1-u)*(1-u):sstep(u);return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e];
}
function drawPitch(){
  const M=S&&S.match,svg=document.getElementById('m-pitch');if(!M||M.done||!S.club||!svg)return;
  const tl=timeline(M),ms=now()-M.at;let t=Math.min(90,Math.max(0,ms/minMs()));if(RM)t=Math.floor(t);
  if(svg._at!==tl.key){svg._at=tl.key;svg._g=[0,1].map(s=>tl.at[s].map((q,i)=>svg.querySelector('[data-pl="'+s+'-'+i+'"]')));svg._b=svg.querySelector('#m-ball');svg._gl=svg.querySelector('#m-goal')}
  if(!PST||PST.at!==M.at)PST={at:M.at,l:[[],[]],o:[[],[]],b:null,bo:[0,0],f:0};
  const now=now(),k=Math.exp(-Math.min(100,now-PST.f)/110),sg=kf(tl.sgK,t),ly=kf(tl.lyK,t),D=[[],[]];PST.f=now;
  // Nagła zmiana celu (nowe ustawienie, powrót do karty) nie przeskakuje, tylko wygasza się w ułamku sekundy
  const ease=(p,l,o,lim)=>{if(l&&Math.hypot(p[0]-l[0],p[1]-l[1])>lim){o[0]+=l[0]-p[0];o[1]+=l[1]-p[1]}o[0]*=k;o[1]*=k;return [p[0]+o[0],p[1]+o[1]]};
  for(const s of [0,1])for(let i=0;i<tl.at[s].length;i++){
    const p=plPos(tl,s,i,t,RM?0:ms,sg,ly),d=D[s][i]=ease(p,PST.l[s][i],PST.o[s][i]||(PST.o[s][i]=[0,0]),26),g=svg._g[s][i];PST.l[s][i]=p;
    if(g)g.setAttribute('transform','translate('+d[0].toFixed(1)+' '+d[1].toFixed(1)+')');
  }
  const b=ballAt(tl,t,D),bd=ease(b,PST.b,PST.bo,150);PST.b=b;if(svg._b)svg._b.setAttribute('transform','translate('+bd[0].toFixed(1)+' '+bd[1].toFixed(1)+')');
  if(svg._gl){let op=0;for(const e of M.ev)if(e.k==='goal'&&e.m<=t){const d=(t-e.m)*minMs();if(d<2600)op=Math.max(op,1-d/2600)}svg._gl.setAttribute('opacity',op.toFixed(2))}
  const pg=document.getElementById('m-prog');if(pg)pg.style.width=(t/90*100).toFixed(2)+'%';
}
function frame(){requestAnimationFrame(frame);if(animOff||!S||tab!=='mecz'||!S.match||S.match.done)return;try{drawPitch()}catch(e){animOff=true}}
function lineupSvg(M,cur){
  const fm=M.fm||['4-4-2','4-4-2'],live=cur<=90,sn=n=>esc(String(n).split(' ').slice(-1)[0]),T=[matchTeam(M.ev?M:null),botTeam(M.away,1)];
  const side=s=>{const L=lineIdx(T[s],fmOf(fm[s]));let k=0,o='';[[L[0]],L[1],L[2],L[3]].forEach((ix,li)=>ix.forEach((i,j)=>{const q=T[s][i],p=spot(s,li,j,ix.length,s?.4:-.4,0);k++;
    o+=`<g data-pl="${s}-${i}" transform="translate(${Math.round(p[0])} ${Math.round(p[1])})"><circle r="17" fill="${s?'#2f6fb5':'#4f8f10'}" stroke="${q.me?'#f0b93a':'#fff'}" stroke-width="${q.me?4:2}"/><text y="5" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${k}</text><text y="35" text-anchor="middle" font-size="13" font-weight="${q.me?700:500}" fill="${q.me?'#f0b93a':'#fff'}" stroke="#0b1505" stroke-width="3.5" paint-order="stroke">${sn(q.n)}</text></g>`}));return o};
  return `<svg class="zones lineup" ${live?'id="m-pitch"':''} viewBox="-26 -6 1052 572" role="img" aria-label="Boisko z ustawieniem obu drużyn: ${fm[0]} kontra ${fm[1]}" font-family="Open Sans,Arial,sans-serif"><rect x="-26" y="-6" width="1052" height="572" fill="#1f5c1b"/>${[0,1,2,3,4].map(i=>`<rect x="${i*200+100}" y="-6" width="100" height="572" fill="#000" fill-opacity=".1"/>`).join('')}
  <g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3"><rect x="4" y="4" width="992" height="552"/><path d="M500 4v552M4 130h150v300H4M996 130H846v300h150M4 215h55v130H4M996 215h-55v130h55"/><circle cx="500" cy="280" r="80"/><path d="M4 238h-22v84H4M996 238h22v84h-22" stroke-opacity=".9"/></g>
  ${side(0)}${side(1)}${live?`<circle id="m-ball" r="8" fill="#fff" stroke="#0b1505" stroke-width="3" transform="translate(500 280)"/><text id="m-goal" x="500" y="304" text-anchor="middle" font-size="76" font-weight="900" font-style="italic" fill="#f0b93a" stroke="#0b1505" stroke-width="8" paint-order="stroke" opacity="0">GOL!</text>`:''}</svg>`;
}
function linesHtml(H,A,fm,min,z){
  const a=lineStr(H,fm[0],min,z),b=lineStr(A,fm[1],min,1),row=(l,r,x,y)=>`<div class="duel"><span>${l} <b class="num">${f1(x)}</b></span><div class="bar" role="img" aria-label="${l} ma ${Math.round(share(x,y)*100)}% szans w tym pojedynku"><i style="width:${Math.round(share(x,y)*100)}%"></i></div><span><b class="num">${f1(y)}</b> ${r}</span></div>`;
  return `<p class="zh">Pojedynki linii</p><div class="duels">${row('Twój atak','ich obrona',a.att,b.def)}${row('Twoja pomoc','ich pomoc',a.ctl,b.ctl)}${row('Twoja obrona','ich atak',a.def,b.att)}</div>
  <p class="note">Siłę linii daje potencjał zawodników, którzy w niej grają, i ich liczba w ustawieniu. U Ciebie liczy się też um odpowiedzialna za daną akcję. Zielona część paska to Twoja przewaga w pojedynku, niebieska rywala. Skrzydłami atakujesz na ich obronę (${f1(b.def)}), środkiem na ich pomoc (${f1(b.scr)}).</p>`;
}
function matchParts(){
  const M=S.match,cur=matchMin(),evs=M.ev.filter(e=>e.m<=cur),sc=[0,0],who=[[],[]],zp=zonePct(M,cur);
  for(const e of evs){if(e.k==='goal'){sc[e.s]++;who[e.s].push('<i class="gb" role="img" aria-label="gol"></i>'+e.m+"' "+esc(e.n))}else if(e.k==='card')who[e.s].push('<i class="yc" role="img" aria-label="żółta kartka"></i>'+e.m+"' "+esc(e.n))}
  return {cur,head:`<div class="score"><div class="tm">${crest(M.home,1)}<div><b>${esc(M.home)}</b><div class="note">${who[0].join('<br>')}</div></div></div><div class="sc"><b class="num">${sc[0]}–${sc[1]}</b><span>${cur>90?'koniec':Math.max(1,cur)+' min'}</span></div><div class="tm r">${crest(M.away,1)}<div><b>${esc(M.away)}</b><div class="note">${who[1].join('<br>')}</div></div></div></div>`,
    lines:M.done||!S.club||!S.lg?'':linesHtml(matchTeam(M),botTeam(M.away,M.os||lgAvg()),[fmOf((M.fm||[])[0]),fmOf((M.fm||[])[1])],Math.max(1,Math.min(90,cur)),myZ(M.tc)),
    zones:zp?`<p class="zh">Posiadanie piłki w strefach boiska</p>${zonesSvg(zp)}<p class="note">Po lewej pole karne gospodarzy, po prawej pole karne gości. Im wyższy procent pod bramką rywala, tym częściej drużyna dochodziła do strzału.</p>`:'',
    log:evs.slice().reverse().map(e=>`<div class="ev ${e.k==='goal'?'goal '+(e.s?'loss':'win'):e.k==='card'||e.k==='info'?'info':''}"><time>${e.m} min</time><span>${esc(e.t)}</span></div>`).join('')||'<p class="note">Pierwszy gwizdek.</p>'};
}
function matchInner(){
  const M=S.match,p=matchParts();
  return `<div id="m-head">${p.head}</div>
  <div class="bar"><i id="m-prog" style="width:${Math.min(100,p.cur/90*100)}%"></i></div>
  <div class="mgrid2"><div><p class="zh">Boisko · ustawienie ${(M.fm||['4-4-2'])[0]} kontra ${(M.fm||['','4-4-2'])[1]}</p>${lineupSvg(M,p.cur)}<p class="note">Zielone kółka to Twoja drużyna, niebieskie to rywal. Ty masz złotą obwódkę.${p.cur<=90?' Piłka wędruje od zawodnika do zawodnika zgodnie z relacją.':''}</p></div>
  <div><h3 class="sec">Relacja</h3><div class="mlog" id="m-log">${p.log}</div><div id="m-lines">${p.lines}</div><div id="m-zones">${p.zones}</div></div></div>`;
}
function matchTick(){const p=matchParts();for(const k of ['head','lines','zones','log']){const e=document.getElementById('m-'+k);if(e)e.innerHTML=p[k]}}
// Co umiejętność robi w meczu na danej pozycji. Opisy odpowiadają temu, co liczy silnik meczu na serwerze
const SKDO={
  NAP:{atak:'wygrywasz pojedynek z obrońcą i dochodzisz do strzału',skutecznosc:'celny strzał częściej kończy się golem, także z rzutu karnego',strzaly:'mocniejszy i celniejszy strzał, więcej udanych prób z dystansu',celnosc:'strzał częściej leci w światło bramki',szybkosc:'częściej wychodzisz sam na sam i trudniej Cię zatrzymać'},
  POM:{podania:'rzadziej tracisz piłkę, częściej zawiązujesz akcję, lepsze akcje środkiem i więcej asyst',dosrodkowania:'lepsze akcje skrzydłem; najlepszy w drużynie wykonuje rzuty rożne i wolne',atak:'gdy sam kończysz akcję, łatwiej mijasz obrońcę',obrona:'pressing: częściej odbierasz piłkę, a rywalowi trudniej dojść do strzału',celnosc:'Twoje strzały częściej lecą w bramkę',szybkosc:'częściej wygrywasz walkę o piłkę i wychodzisz sam na sam'},
  OBR:{obrona:'wygrywasz pojedynki z atakującymi, blokujesz strzały i wybijasz piłkę po stałych fragmentach',szybkosc:'napastnik rzadziej Ci ucieka, więc rywal ma mniej sytuacji sam na sam',podania:'rzadziej tracisz piłkę przy wyprowadzaniu jej spod własnej bramki',dosrodkowania:'gdy akcja idzie skrzydłem, często dośrodkowujesz Ty; możesz też wykonywać stałe fragmenty'},
  BR:{bronienie:'bronisz strzały z gry i rzuty karne',podania:'rzadziej tracisz piłkę przy wznowieniach gry',szybkosc:'lepiej bronisz sytuacje sam na sam',obrona:'pewniej wychodzisz do dośrodkowań z rzutów rożnych i wolnych'}};
// Podział umiejętności gracza względem wag pozycji: ile procent sumy przypada na umiejętność i czy to za mało, za dużo, czy w sam raz.
function posShare(){
  const w=POS[S.pos].w,keys=Object.keys(w),tot=keys.reduce((a,k)=>a+Math.max(1,S.sk[k]),0),o={};
  for(const k of keys){const mine=Math.round(Math.max(1,S.sk[k])/tot*100),need=Math.round(w[k]*100);o[k]={mine,need,st:mine<need-4?'lo':mine>need+4?'hi':'ok'}}
  return o;
}
// Kondycja nie wchodzi do potencjału, ale decyduje, ile sił zostaje w drugiej połowie. Najwięcej biegają pomocnicy, najmniej bramkarz.
const KNT={POM:'bardzo ważna: biegasz najwięcej w drużynie',OBR:'ważna: trzyma siły w drugiej połowie',NAP:'ważna: trzyma siły w drugiej połowie',BR:'mało ważna: bramkarz prawie się nie męczy'},KNS={POM:'bardzo ważna',OBR:'ważna',NAP:'ważna',BR:'mało ważna'};
function kondSt(){return eff('kondycja')>=kondNeed()?'ok':'lo'}
function hint(k){
  const w=POS[S.pos].w[k];
  if(w)return 'waga '+Math.round(w*100)+'% · '+((SKDO[S.pos]||{})[k]||'liczy się na pozycji '+POS[S.pos].n);
  if(k==='kondycja')return KNT[S.pos]+' · cel: '+fmt(kondNeed())+' · dodaje też +1 do maks. energii za każde 15';
  return 'nie liczy się na Twojej pozycji';
}
// Zakładki u góry Postaci: profil, sponsor i kariera. Kariera to osobny adres, ale ma ten sam pasek, żeby dało się wrócić jednym kliknięciem.
// Można podpisać sponsora, a nie ma umowy: kropka przy Postaci i zakładce Sponsor oraz pasek na Postaci
function pspCan(){return !pspOn()&&um()>=Math.min(...PSP.map(o=>o.req))}
function postacTabs(cur){return `<nav class="toptabs ptt4p" aria-label="Postać"><button type="button" data-act="${cur==='k'?'postac':'stattab'}" data-id="s" aria-pressed="${cur==='s'}">Postać</button><button type="button" data-act="${cur==='k'?'postac':'stattab'}" data-id="p" aria-pressed="${cur==='p'}">Sponsor${pspCan()?'<i class="trdot" role="img" aria-label="możesz podpisać umowę"></i>':''}</button><button type="button" data-act="gotab" data-id="kariera" aria-pressed="${cur==='k'}">Kariera</button><button type="button" data-act="${cur==='k'?'postac':'stattab'}" data-id="w" aria-pressed="${cur==='w'}">Skiny</button></nav>`}
// Postać: jeden kafelek z tym, co czeka na gracza, zamiast kilku pasków nad ekranem
function pstWait(){
  const L=[],add=(im,b,s,act,lab,id)=>L.push(`<li><img src="img/${im}.webp" alt="" width="36" height="36"><p><b>${b}</b><span>${s}</span></p><button class="tdb" type="button" data-act="${act}"${id?` data-id="${id}"`:''}>${lab}</button></li>`);
  if(!S.inv.length&&um()<TIERS[1])add('trening/tal/osrodek','Strój na start za darmo','sześć przedmiotów, razem +60 um','kit0','Odbierz');
  const R=QUESTS.map(q=>({q,s:questState(q)})).filter(x=>x.s.ok);if(R.length)add('trening/tal/dzienny-cel',pl(R.length,['nagroda czeka','nagrody czekają','nagród czeka'])+' za zadania',R.slice(0,2).map(x=>qRew(x.q,x.s.l)).join(', ')+(R.length>2?' i więcej':''),'questall','Odbierz');
  const d=S.draws||0;if(d)add('nag/p-los','Masz '+pl(d,LOS)+' kart','darmowe, wzmocnią talię i kolekcje','kaall','Losuj');
  if(xmDay()>=0){const X=xmState(),n=xmReady();add('swieta/gwiazda','Święta w Jedenastce',`dziś ${X.c.length} z 3 zadań, masz ${pl(X.st,XM_GW)}`,'xmgo',n?'Odbierz: '+n:'Zobacz')}
  if(pspCan()){const o=PSP.filter(x=>um()>=x.req).sort((a,b)=>b.req-a.req)[0];add('nag/p-eur','Możesz podpisać sponsora',`${esc(o.n)}: ${fmt(pspVal(o.i))} € od razu`,'stattab','Wybierz','p')}
  if(pioLive())add('nowosci/pionier','Skin Pionier za darmo',`zadania do ${pioEnd()}, masz ${pioN()} z 3`,'pio','Zobacz');
  return `<section class="trday kpw"><div class="tdh"><b>Czeka na Ciebie</b><span>${L.length?pl(L.length,['rzecz','rzeczy','rzeczy']):''}</span></div>${L.length?`<ul class="kwl">${L.join('')}</ul>`:'<p class="tdn">Wszystko odebrane. Zrób trening albo sprawdź, kiedy grasz następny mecz.</p>'}</section>`;
}
// Najbliższy mecz na Postaci: herby, godzina i jeden przycisk. Bez klubu podpowiedź, jak go zdobyć
function pstMatch(){
  const n=MYN&&MYN.next,has=S.club||S.team,k=n&&LGD.format(n.ko),day=!n?'':k===LGD.format(now())?'dziś':k===LGD.format(now()+864e5)?'jutro':k,go=(a,id,l)=>`<div class="ptgo"><button class="tdb" type="button" data-act="${a}" data-id="${id}">${l}</button></div>`;
  return `<section class="trday kpm"><div class="tdh"><b>Najbliższy mecz</b><span>${n?(n.cup?LGC[MYN.lg]:LGN[MYN.lg]):''}</span></div>${n?`<div class="kmv"><div>${crest(n.h,1)}<b>${esc(n.h)}</b></div><p><strong class="num">${LGT.format(n.ko)}</strong><span>${day}</span></p><div>${crest(n.a,1)}<b>${esc(n.a)}</b></div></div>${S.club?go('ctab','sk','Ustaw skład'):go('rz','l','Zobacz ligę')}`:has?`<p class="tdn">${MYN?'Twój klub nie ma już meczów w tym sezonie.':'Terminarz pojawi się za chwilę.'}</p>${go('rz','l','Zobacz ligę')}`:um()<100?`<p class="tdn">Brakuje Ci ${pl(Math.ceil(100-um()),['um','um','um'])}. Od 100 um przejmiesz klub za darmo i zagrasz w lidze.</p>${go('gotab','trening','Idź na trening')}`:`<p class="tdn">Nie masz jeszcze klubu. Przejmij wolny za darmo albo dołącz do klubu innego gracza.</p>${go('rzs','l|k','Wybierz klub')}`}</section>`;
}
function pstTrain(){
  const D=S.day,q=S.q.length,ms=q?Math.max(0,S.qAt+tMs()-now())+(q-1)*tMs():0,nx=GIFTS.find(g=>D.done<g.t);
  return `<section class="trday kpt"><div class="tdh"><b>Dzisiejszy trening</b><span class="num">${D.done} z ${DAY_CAP} energii</span></div><div class="bar"><i style="width:${Math.min(100,D.done/DAY_CAP*100)}%"></i></div><p class="tdn">${q?`W kolejce ${pl(q,['trening','treningi','treningów'])}, koniec o ${LGT.format(now()+ms)}.`:'Kolejka jest pusta.'}</p><p class="tdn">${nx?`Jeszcze ${nx.t-D.done} energii do nagrody: <b>${nx.t>=DAY_CAP?'do wyboru':nx.n}</b>.`:'Pełny trening zrobiony.'}</p><div class="ptgo"><button class="tdb" type="button" data-act="gotab" data-id="trening">Trenuj</button></div></section>`;
}
function vStatystyki(){
  const w=POS[S.pos].w,eq=Object.values(S.items).map(id=>ITEM[id]).filter(Boolean),tabs=postacTabs(statTab==='p'||statTab==='w'?statTab:'s'),st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`;
  if(statTab==='p')return `<div class="trv3 jobv">${tabs}<div class="cols">${sponsorView()}</div></div>`;
  if(statTab==='w')return `<div class="trv3 jobv szv">${tabs}<div class="szg"><section class="lock-scene szm skws" aria-label="Twój zawodnik">${lockerBg()}${mannequin(null,'',skOn())}</section><div class="skw1">${skView()}</div></div></div>`;
  const av=typeof S.avatar==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(S.avatar)?S.avatar:AV0,C=S.club&&S.career.length?S.career[S.career.length-1]:null,cs=careerSum,f=form(),sp=pspOn(),cn=S.club?S.club.name:S.team&&S.team.n,gk=S.pos==='BR';
  // Dopóki w tym klubie nie skończył się żaden sezon (sm = m), liczby z całego wpisu kariery są liczbami tego sezonu. Później liczy je serwer (sconc, ssv, siv)
  const how=(h,b)=>`<details class="hint trhow" ${trHow?'open':''}><summary>${h}</summary>${b}</details>`,se=(k,g,l)=>st(C?(C.sm===C.m?C[g]:C[k])||0:0,l+' <i>· kariera '+fmt(cs(g))+'</i>');
  // Kluczowe umiejętności pozycji stoją pierwsze i są jaśniejsze; dwunaste miejsce zajmuje Talent
  const ks=Object.keys(SK).sort((x,y)=>(w[y]||0)-(w[x]||0));
  return `<div class="trv3 jobv posv">${tabs}<div class="szg pog kpb">
  <section class="panel jobm kpj"><div class="in"><div class="jobh"><button type="button" class="poav" data-act="avpick" aria-label="Zmień avatar" title="Zmień avatar"><img src="${av}" alt=""></button><div><h2>${esc(S.name)}</h2><p>${POS[S.pos].n} · ${S.age} lat${ntOn()||!NAT[S.nat]?'':' · '+flag(S.nat)+NAT[S.nat][0]}</p><p class="pocl">${cn?`<button class="lnk" type="button" data-act="clubname" data-id="${esc(cn)}">${esc(cn)}</button>`:'Bez klubu'}${sp?' · sponsor: '+esc(sp.n):''}</p>${ntTag(S.name)}</div></div>
    <div class="kst jobn ksn">${clSi('forma',f+'%','Forma')}${clSi('wartosc',eurK(value()),'Wartość')}${clSi('rozwoj',Math.round(devPct()*100)+'%','Idealny rozwój')}${clSi('sprzet','+'+fmt(itemSum()),'UM ze sprzętu')}</div>${tsOn()?tsProf(S.ts):''}
    <details class="hint"><summary>Zmień pozycję</summary><form class="form" id="posform"><label class="field">Nowa pozycja<select id="f-newpos">${Object.keys(POS).map(k=>`<option value="${k}" ${k===S.pos?'selected':''}>${POS[k].n}</option>`).join('')}</select></label><button class="btn ghost" type="submit">Zmień za ${fmt(posCost())} €</button><p class="note">Raz dziennie. Umiejętności zostają, zmienia się to, które liczą się w meczu.</p></form></details>
    </div></section>
  ${pstWait()}
  <section class="trday kpu" aria-label="Umiejętności"><div class="tdh"><b>Umiejętności</b><span>${fmt(um())} um z treningu</span></div>
    <div class="skm">${ks.map(k=>{const b=bonus(k);return `<div class="${w[k]?'key':''}"><img src="img/trening/um/${k}.webp" alt="" width="44" height="44" loading="lazy"><p><b class="num">${fmt(S.sk[k])}${b?`<i>+${fmt(b)}</i>`:''}</b><span>${SK[k]}</span></p></div>`}).join('')}<div><img src="img/trening/tal/talent.webp" alt="" width="44" height="44" loading="lazy"><p><b class="num">${fmt(S.pot)}<i>×${f2(potMult())}</i></b><span>Talent</span></p></div></div></section>
  ${pstTrain()}${pstMatch()}
  <section class="trday kps" aria-label="Ten sezon"><div class="tdh"><b>Ten sezon</b><span>mecze ligowe</span></div>
    <div class="kst jobn dst pose">${st(fmt((C?C.sm:0)*90),'Minuty <i>· kariera '+fmt(cs('m')*90)+'</i>')}${gk?se('sconc','ga','Puszczone gole'):se('sg','g','Gole')}${gk?st(cs('cs'),'Bez straty gola <i>· kariera</i>'):se('sa','a','Asysty')}${gk?se('ssv','sv','Obrony'):se('siv','iv','Odbiory')}</div>
    ${how('Jak to działa',`<p class="tdn"><b>Jaśniejsze</b> są umiejętności, które liczą się w meczu na Twojej pozycji. Potencjał to Twoja siła na boisku: przy idealnym rozwoju wynosi dwa razy tyle co um, a spada, gdy um są źle rozłożone.</p><p class="tdn"><b>Talent</b> mnoży um z każdego treningu, triku, karty i zadania. Sprzęt z Szatni dodaje um w meczu i do potencjału, ale progi prac, sponsorów i sprzętu liczą tylko um z treningu.</p><p class="tdn"><b>Wartość</b> to 150 € za punkt um i 400 € za punkt talentu. ${gk?'Obrony to strzały, które zatrzymujesz':'Odbiory to piłki, które zabierasz rywalom'} w meczach ligowych i pucharowych.${S.lastNote?' Nota za ostatni mecz: '+f1(S.lastNote)+'.':''}</p>`)}</section>
  <section class="lock-scene szm" aria-label="Twój sprzęt, ${eq.length} z ${SLOT.length} założone">${lockerBg()}${mannequin(null,'',skOn())}<button class="tdb pozs" type="button" data-act="gotab" data-id="szatnia">Zmień sprzęt</button></section></div></div>`;
}
// Ustawienia konta: osobna zakładka otwierana z karty piłkarza (avatar albo link pod nazwą)
function vKonto(){
  const ok=typeof S.avatar==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(S.avatar);
  const box=(t,h,c)=>`<section class="panel rztb ${c||''}"><div class="in"><div class="tdh"><b>${t}</b></div>${h}</div></section>`;
  return `<div class="trv3 jobv"><div class="cols acc2"><section class="panel jobm span"><div class="in"><div class="jobh"><span class="poav"><img src="${ok?S.avatar:AV0}" alt="Avatar"></span><div><h2>${esc(S.name)}</h2><p>${esc(userMail||'')}</p></div></div>
    <div class="ptgo"><button class="tdb" type="button" data-act="avpick">${ok?'Zmień avatar':'Dodaj avatar'}</button>${ok?'<button class="tdb gh" type="button" data-act="avdel">Usuń avatar</button>':''}<button class="tdb gh" type="button" data-act="acclogout">Wyloguj</button></div><p class="tdn">Adresu e-mail inni gracze nie widzą. Avatar widzą wszyscy.</p></div></section>
  ${box('Hasło',`<form class="accpw" id="passform"><label for="f-npass">Nowe hasło, co najmniej 8 znaków</label><div class="clrn"><span class="pwrap"><input id="f-npass" type="password" autocomplete="new-password" minlength="8" maxlength="72" required><button type="button" class="eye" data-eye aria-label="Pokaż hasło" aria-pressed="false">${PI.eye}</button></span><button class="tdb" type="submit">Zmień hasło</button></div></form><p class="tdn">Po zmianie zostajesz zalogowany na tym urządzeniu.</p>`)}
  ${box('Twoje dane','<p class="tdn">Plik zawiera wszystko, co gra przechowuje o Twoim koncie: adres e-mail, stan gry, wiadomości i wpisy na czacie.</p><div class="ptgo"><button class="tdb gh" type="button" data-act="lgapi" data-id="mydata||">Pobierz moje dane</button></div>')}
  ${box('Pomoc i zasady','<p class="tdn">Samouczek jeszcze raz pokaże najważniejsze zakładki.</p><div class="ptgo"><button class="tdb gh" type="button" data-act="tutgo">Pokaż samouczek</button><a class="tdb gh" href="#regulamin">Regulamin i prywatność</a></div>')}
  ${box('Usunięcie konta',`<p class="tdn">Tego nie da się cofnąć. Znikną piłkarz, cały postęp, wiadomości i wpisy na czacie. Klub wróci do komputera.</p>${accAsk?`<form class="accdel2" id="delform"><label for="f-del">Żeby potwierdzić, wpisz nazwę swojego piłkarza</label><div class="clrn"><input id="f-del" type="text" maxlength="40" autocomplete="off" required><button class="tdb dng2" type="submit">Usuń na zawsze</button></div></form>`:''}<div class="ptgo"><button class="tdb gh" type="button" data-act="accask">${accAsk?'Anuluj usuwanie':'Usuń konto'}</button></div>`)}</div></div>`;
}
let accAsk=false,passBusy=false;
async function passChange(){
  const i=$('#f-npass'),pw=i?i.value:'';if(passBusy||!sb)return;if(pw.length<8)return showToast('Hasło musi mieć co najmniej 8 znaków.');
  passBusy=true;try{const {error}=await sb.auth.updateUser({password:pw});if(error)showToast(authErr(error));else{const j=$('#f-npass');if(j)j.value='';showToast('Hasło zmienione')}}catch(e){showToast(authErr(e))}finally{passBusy=false}
}
// Sponsor zawodnika: lista firm z kwotą kontraktu, podpisuje się jedną na 7 dni
let statTab='s';
// Znaki sponsorów zawodnika: każdy ma własny, ręcznie narysowany symbol w polu 40x40.
const SPI=[
 c=>`<path d="M20 15c8 0 13 4.600 13 10.500 0 7.200-7.500 8.500-11 13.500-1 1.300-3 1.300-4 0C14.500 34 7 32.700 7 25.500 7 19.600 12 15 20 15z" fill="#fff"/><path d="M20 15V3M20 15c0-5-3.500-8.500-8-10M20 15c0-5 3.500-8.500 8-10" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round"/><path d="M14 22c2 1 4 1 6 0" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
 c=>`<g fill="none" stroke="#fff" stroke-width="3"><circle cx="15" cy="25" r="11"/><circle cx="30.500" cy="11" r="6.500"/><circle cx="33" cy="31" r="3.500"/></g><path d="M9.500 22a6.500 6.500 0 0 1 5-4.500" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>`,
 c=>`<g fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round"><path d="M3 8.500h34M3 31.500h34"/><path d="M3 16c7.500 0 9-4.500 17-4.500S29.500 16 37 16M3 24c7.500 0 9 4.500 17 4.500S29.500 24 37 24"/></g><ellipse cx="20" cy="20" rx="5" ry="3.300" fill="#fff"/>`,
 c=>`<circle cx="20" cy="20" r="4.200" fill="#fff"/><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M13 12.500a10.500 10.500 0 0 0 0 15M27 12.500a10.500 10.500 0 0 1 0 15"/><path d="M6.500 6.500a19 19 0 0 0 0 27M33.500 6.500a19 19 0 0 1 0 27"/></g>`,
 c=>`<path d="M20 2.500c7 8.500 12 14.500 12 21.500a12 12 0 0 1-24 0c0-7 5-13 12-21.500z" fill="#fff"/><path d="M14 25a6 6 0 0 0 6 6" fill="none" stroke="${c}" stroke-width="2.600" stroke-linecap="round"/>`,
 c=>`<ellipse cx="19.500" cy="22" rx="14" ry="10.500" fill="#fff"/><path d="M11.500 14.500l2-6.500 6 4.500z" fill="#fff"/><rect x="31" y="18" width="6.500" height="8.500" rx="2.500" fill="#fff"/><rect x="10" y="29" width="4.500" height="8" rx="1" fill="#fff"/><rect x="24.500" y="29" width="4.500" height="8" rx="1" fill="#fff"/><path d="M5.500 20.500c-3.500-.500-3.500-5 0-5.500" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><path d="M15.500 15.500h8" stroke="${c}" stroke-width="2.600" stroke-linecap="round"/><circle cx="27.500" cy="19.500" r="1.700" fill="${c}"/>`,
 c=>`<path d="M1 25c7-13 14.500-14 19-4.500C24.500 11 32 12 39 25c-7-5-13-4-19 5-6-9-12-10-19-5z" fill="#fff"/><circle cx="20" cy="9" r="3.200" fill="#fff"/>`,
 c=>`<path d="M20 38V8" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/><ellipse cx="20" cy="6.500" rx="3" ry="5" fill="#fff"/>${[13,20,27].map(y=>`<ellipse cx="13.800" cy="${y}" rx="5.600" ry="3" fill="#fff" transform="rotate(38 13.800 ${y})"/><ellipse cx="26.200" cy="${y}" rx="5.600" ry="3" fill="#fff" transform="rotate(-38 26.200 ${y})"/>`).join('')}`,
 c=>`<circle cx="20" cy="20" r="14.500" fill="none" stroke="#fff" stroke-width="7.500" stroke-dasharray="6.100 3"/><circle cx="20" cy="20" r="6.500" fill="none" stroke="#fff" stroke-width="2.600"/><circle cx="20" cy="20" r="1.800" fill="#fff"/>`,
 c=>`<rect x="4" y="4" width="32" height="32" rx="4" fill="#fff"/><path d="M12.500 29.500L20 10.500l7.500 19M15.300 23.500h9.400" fill="none" stroke="${c}" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>`,
 c=>`<path d="M15 2.500h10v6.500l5 8v19.500a2.500 2.500 0 0 1-2.500 2.500h-15a2.500 2.500 0 0 1-2.500-2.500V17l5-8z" fill="#fff"/><path d="M15 5.500h10" stroke="${c}" stroke-width="2" /><circle cx="16" cy="24" r="4.200" fill="${c}"/><ellipse cx="25" cy="31.500" rx="3.800" ry="2.800" fill="${c}"/><circle cx="24.500" cy="19.500" r="2.200" fill="${c}"/>`,
 c=>`<g fill="#fff"><rect x="14" y="2.500" width="12" height="11.500" rx="1"/><rect x="7" y="16" width="12" height="11.500" rx="1"/><rect x="21" y="16" width="12" height="11.500" rx="1"/><rect x="3" y="29.500" width="34" height="3.200"/><rect x="4.500" y="32.700" width="5" height="4.800"/><rect x="17.500" y="32.700" width="5" height="4.800"/><rect x="30.500" y="32.700" width="5" height="4.800"/></g>`,
 c=>`<g fill="#fff"><rect x="3.500" y="28" width="6.500" height="9" rx="1"/><rect x="12.500" y="21" width="6.500" height="16" rx="1"/><rect x="21.500" y="13" width="6.500" height="24" rx="1"/><rect x="30.500" y="4" width="6.500" height="33" rx="1"/></g>`
];
const SP_BALL=c=>`<circle cx="20" cy="20" r="15" fill="none" stroke="#fff" stroke-width="3"/><path d="M20 12l7 5-2.700 8.200h-8.600L13 17z" fill="#fff"/>`;
// Logo sponsorów zawodnika: gotowe grafiki od właściciela (img/sponsorzy/zawodnik). Dla nazwy spoza listy zostaje dawne logo rysowane w kodzie.
// Sponsorzy klubu zostają samym tekstem (decyzja właściciela).
const SP_IMG={'Warzywniak Burak':'zawodnik/warzywniak-burak','Myjnia Bąbel':'zawodnik/myjnia-babel','Meble Sęk':'zawodnik/meble-sek','Radio Trybuna':'zawodnik/radio-trybuna','Napoje Źródło':'zawodnik/napoje-zrodlo','Bank Skarbonka':'zawodnik/bank-skarbonka','Linie Bocian':'zawodnik/linie-bocian','Piekarnia Kłos':'zawodnik/piekarnia-klos','Wulkanizacja Bieżnik':'zawodnik/wulkanizacja-bieznik','Drukarnia Czcionka':'zawodnik/drukarnia-czcionka','Mleczarnia Łaciata':'zawodnik/mleczarnia-laciata','Hurtownia Paleta':'zawodnik/hurtownia-paleta','Telefonia Zasięg':'zawodnik/telefonia-zasieg'};
function spLogo(o){
  const nm=String((o&&o.n)||'');
  if(Object.prototype.hasOwnProperty.call(SP_IMG,nm))return `<img class="splogo" src="img/sponsorzy/${SP_IMG[nm]}.svg" width="170" height="60" alt="${esc(nm)}" loading="lazy">`;
  return spLogoGen(o||{n:nm,c:'#2f3a46'});
}
function spLogoGen(o){
  const n=String(o.n||''),k=n.indexOf(' '),cat=k>0?n.slice(0,k):'',brand=k>0?n.slice(k+1):n,L=brand.length,fs=L<=4?31:L<=5?29:L<=6?26:L<=7?23.500:L<=8?21:18.500,ic=(SPI[o.i]||SP_BALL)(o.c);
  return `<svg class="splogo" viewBox="0 0 170 60" role="img" aria-label="${esc(n)}"><rect width="170" height="60" fill="${o.c}"/><path d="M0 0H62L50 60H0z" fill="rgba(0,0,0,.3)"/><path d="M62 0h2.500L52.500 60H50z" fill="rgba(255,255,255,.3)"/><path d="M96 60 170 34V60z" fill="rgba(0,0,0,.14)"/><g transform="translate(8 10)">${ic}</g>${cat?`<text x="68" y="17.500" fill="#fff" fill-opacity=".82" style="font:700 9.500px var(--display);letter-spacing:.2em;text-transform:uppercase">${esc(cat)}</text>`:''}<text x="67" y="${cat?47:41}" fill="#fff" style="font:900 ${fs}px var(--display);letter-spacing:.03em;text-transform:uppercase">${esc(brand)}</text></svg>`;
}
function sponsorView(){
  const sp=pspOn(),U=um(),day=t=>new Date(t).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}),left=sp?Math.max(0,sp.until-now()):0,d=Math.floor(left/864e5),h=Math.floor(left%864e5/36e5);
  // Najpierw firmy, które podpiszą od razu (najlepiej płacąca pierwsza), potem zablokowane od najbliższej
  const ok=PSP.filter(o=>U>=o.req).sort((a,b)=>b.req-a.req),no=PSP.filter(o=>U<o.req).sort((a,b)=>a.req-b.req);
  return `${sp?`<section class="trday span"><div class="spk">${spLogo(PSP[sp.i]||{n:sp.n,c:'#2f3a46'})}<div><b>${esc(sp.n)}</b><span>Twój sponsor do ${day(sp.until)}, zostało ${d?pl(d,['dzień','dni','dni'])+' ':''}${h} godz.</span><span>${sp.d===today()?'dzisiejsza energia odebrana, jutro kolejna':'energia czeka na dziś'}</span></div><strong class="num">+${(PSP[sp.i]||{en:0}).en} energii dziennie</strong></div></section>`:''}
  <div class="span trmin"><div class="dgrid">${ok.concat(no).map(o=>{const lock=U<o.req,mine=sp&&sp.i===o.i;return `<div class="dcard spc2${lock||sp&&!mine?' off':''}"><h3>${esc(o.n)}</h3>${spLogo(o)}<div class="dfoot">${lock?`<span>od ${fmt(o.req)} um</span>`:mine?'<span class="dok">Twój sponsor</span>':sp?'<span>masz już kontrakt</span>':`<button type="button" class="skbt" data-act="pspSign" data-id="${o.i}" aria-label="Podpisz: ${esc(o.n)}, ${fmt(pspVal(o.i))} €">Podpisz</button>`}<b class="num">${fmt(pspVal(o.i))} €<small>+${o.en} energii dziennie</small></b></div></div>`}).join('')}</div>
  <details class="hint trhow" ${trHow?'open':''}><summary>Jak działa sponsor</summary><p class="note">Podpisujesz kontrakt na ${PSP_DAYS} dni i od razu dostajesz całą kwotę. Do tego sponsor codziennie dokłada energię, gdy wejdziesz do gry: wpada sama, także ponad pełny zapas. Lepsza firma daje jej więcej. Sponsora zmienisz dopiero, gdy kontrakt wygaśnie, bo nie da się go zerwać wcześniej.</p><p class="note">Im więcej um z treningu (teraz ${fmt(U)}), tym więcej firm chce podpisać. Kwoty rosną razem z Twoimi zarobkami w najlepszej dostępnej pracy.</p></details></div>`;
}
// Trofea (grafiki od właściciela, img/puchary): duże w gablocie i nagłówkach, małe (-m) przy wpisach
const TROF=[['liga','Mistrzostwo ligi'],['kraj','Puchar kraju'],['mistrzow','Puchar Mistrzów'],['europejski','Puchar Europejski']];
// cc: kraj ligi. Puchar i mistrzostwo mają wtedy tarczę z flagą, a medal wstążkę w barwach kraju (build/flagi.py z grafik właściciela)
const HCC=['PL','EN','ES','IT','DE','FR'],trI=(k,m,cc)=>`<img class="trf-i" src="img/puchary/${k}${HCC.includes(cc)&&(k==='liga'||k==='kraj')?'-'+cc:''}${m?'-m':''}.webp?v=2" alt="" loading="lazy" decoding="sync">`;
const trKey=t=>/Mistrzów/.test(t)?'mistrzow':/Europejsk/.test(t)?'europejski':/puchar/i.test(t)?'kraj':'liga';
const MEDN=[['l1','Złoto w lidze'],['l2','Srebro w lidze'],['l3','Brąz w lidze'],['k1','Złoto w pucharze kraju'],['k2','Srebro w pucharze kraju'],['m1','Złoto Pucharu Mistrzów'],['m2','Srebro Pucharu Mistrzów'],['e1','Złoto Pucharu Europejskiego'],['e2','Srebro Pucharu Europejskiego']],
  // nagrody indywidualne ligi: litera, klucz w league_stats, nazwa, pozycja, która w niej startuje, pełna nazwa klasyfikacji
  INDK=[['g','g','Gole','NAP','Gole napastników'],['a','a','Asysty','POM','Asysty pomocników'],['i','iv','Odbiory','OBR','Odbiory obrońców'],['c','cs','Czyste konta','BR','Czyste konta bramkarzy']],INDN=[1,2,3].flatMap(p=>INDK.map(k=>[k[0]+p,k[2]+', '+p+'. miejsce']));
const mdI=(k,cc)=>`<img class="md-i" src="img/medale/${k}${HCC.includes(cc)&&'lkgaic'.includes(k[0])?'-'+cc:''}.webp?v=2" alt="" loading="lazy" decoding="sync">`;
// Gablota z danych gracza albo z serwera: przepuszczamy tylko znane klucze i liczby. Wynik: suma i podział na kraje.
function honRead(h,part){const o={};const x=h&&typeof h==='object'&&h[part]&&typeof h[part]==='object'?h[part]:{};
  for(const k in x){const m=(part==='t'?/^([lkme])([A-Z]{2})?$/:/^([lkmegaic][123])([A-Z]{2})?$/).exec(k),n=Math.min(999,Math.floor(+x[k]||0));if(!m||n<1)continue;const e=o[m[1]]=o[m[1]]||{n:0,c:[]};e.n+=n;if(m[2]&&NAT[m[2]])e.c.push([m[2],n])}return o}
// kraj, w którym jest najwięcej takich trofeów: jego barwy ma grafika
const honCC=e=>e&&e.c.length?e.c.slice().sort((a,b)=>b[1]-a[1])[0][0]:'';
const honFl=e=>e&&e.c.length>1?`<small class="hfl">${e.c.sort((a,b)=>b[1]-a[1]).map(c=>`<i title="${NAT[c[0]][0]}">${flag(c[0])}×${c[1]}</i>`).join('')}</small>`:'';
// ps: pozycja zawodnika; z nagród indywidualnych widać medale jego pozycji oraz te, które zdobył wcześniej na innej
function trCase(h,ps,od,tp){const T=honRead(h,'t'),M=honRead(h,'m'),K=['l','k','m','e'],sum=o=>Object.values(o).reduce((a,e)=>a+e.n,0),nt=sum(T),ni=INDN.reduce((a,x)=>a+(M[x[0]]?M[x[0]].n:0),0),nm=sum(M)-ni,ik=INDK.find(k=>k[3]===ps),
    fig=(im,e,l)=>`<figure class="${e?'':'no'}">${im}<figcaption><b class="num">${e?'×'+e.n:'0'}</b><span>${l}</span>${honFl(e)}</figcaption></figure>`;
  return `<section class="trday"><div class="tdh"><b>Trofea</b><span>${nt?'zdobyte z klubem: '+nt:'jeszcze żadnego'}</span></div><div class="trcase">${TROF.map((x,i)=>fig(trI(x[0],0,honCC(T[K[i]])),T[K[i]],x[1])).join('')}</div></section>
  <section class="trday"><div class="tdh"><b>Medale</b><span>${nm?'zdobyte: '+nm:'jeszcze żadnego'}</span></div><div class="trcase mds">${MEDN.map(x=>fig(mdI(x[0],honCC(M[x[0]])),M[x[0]],x[1])).join('')}</div></section>
  <div class="tr3"><section class="trday"><div class="tdh"><b>Nagrody indywidualne</b><span>${ni?'zdobyte: '+ni:'pierwsza trójka ligi'}</span></div><div class="trcase mds ind">${INDK.flatMap(k=>[1,2,3].filter(p=>!ik||k===ik||M[k[0]+p]).map(p=>fig(mdI(k[0]+p,honCC(M[k[0]+p])),M[k[0]+p],k[2]+', '+p+'. miejsce'))).join('')}</div></section>${trOdS(od)}${tpoS(tp)}</div>`}
function tpoS(a){const c=tpoC(a),n=c[0]+c[1]+c[2]+c[3];return `<section class="trday"><div class="tdh"><b>Odznaki typera</b><span>${n?'zdobyte: '+n:'co tydzień cztery do zdobycia'}</span></div><div class="trcase mds od4">${TPO.map((x,i)=>`<figure class="${c[i]?'':'no'}">${tpoI(i)}<figcaption><b class="num">${c[i]?'×'+c[i]:'0'}</b><span>${x[1]}${x[1].startsWith('Strzał')?'':', '+x[2]}</span></figcaption></figure>`).join('')}</div></section>`}
// Odznaki za triki w Karierze; o = [brązowe, srebrne, złote]
const trOdC=o=>[0,1,2].map(i=>Array.isArray(o)?Math.max(0,Math.min(TRICKS.length,Math.floor(+o[i]||0))):0);
function trOdS(o){if(!Array.isArray(o))return '';const c=trOdC(o),n=c[0]+c[1]+c[2];return `<section class="trday"><div class="tdh"><b>Odznaki za triki</b><span>${n?'triki z odznaką: '+n+' z '+TRICKS.length:'pierwsza za 4. poziom triku'}</span></div><div class="trcase mds od3">${TRO.map((x,i)=>`<figure class="${c[i]?'':'no'}">${trOdI(i+1,1)}<figcaption><b class="num">${c[i]?'×'+c[i]:'0'}</b><span>${x[0][0].toUpperCase()+x[0].slice(1)}, ${x[1]}. poziom</span></figcaption></figure>`).join('')}</div></section>`}
// Historia klubu: trofea (z serwera, razem z profilem klubu), bilans sezonu z terminarza oraz bilans i sezony od przejęcia klubu (z Kariery gracza)
function clHistV(){
  const my=LG&&LG.mine,D=my?(LG.lg===my.lg?LG:LGMEM[my.lg]&&LGMEM[my.lg].d):null,id=my?my.id:LGX?LGX.id:0,X=id?CLUBX[id]:null;
  if(id&&(!X||Date.now()-X.at>120000)&&(!X||Date.now()-(X.ld||0)>15000)){CLUBX[id]={...(X||{}),ld:Date.now(),at:X?X.at:0};setTimeout(()=>srv('api','clubinfo',{club:id,lg:lgSel}),0)}
  const T=X&&Array.isArray(X.titles)?X.titles:[],cnt={};T.forEach(x=>{const k=trKey(String(x.t));cnt[k]=(cnt[k]||0)+1});
  const mine=x=>x[5]!=null&&(x[3]===id||x[4]===id),gs=x=>x[3]===id?[+x[5],+x[6]]:[+x[6],+x[5]],lg=D?D.m.filter(mine).sort((a,b)=>a[2]-b[2]):[],cup=D?(D.cup||[]).filter(mine):[],
    sum=(L,c)=>L.reduce((o,x)=>{const [f,a]=gs(x),w=c?x[7]===id:f>a,d=!c&&f===a;o.m++;o.f+=f;o.a+=a;o[w?'w':d?'d':'l']++;return o},{m:0,w:0,d:0,l:0,f:0,a:0}),A=sum(lg),B=sum(cup,1),Z={};for(const k in A)Z[k]=A[k]+B[k];
  const row=(n,o,c)=>`<tr class="${c||''}"><td>${n}</td><td class="num">${o.m}</td><td class="num">${o.w}</td><td class="num">${o.d}</td><td class="num">${o.l}</td><td class="num">${o.f}:${o.a}</td></tr>`;
  // rekordy sezonu: tylko z meczów ligi i pucharu
  const all=lg.concat(cup),big=all.filter(x=>gs(x)[0]>gs(x)[1]).sort((a,b)=>(gs(b)[0]-gs(b)[1])-(gs(a)[0]-gs(a)[1])||gs(b)[0]-gs(a)[0])[0],cs=all.filter(x=>gs(x)[1]===0).length;let run=0,best=0;for(const x of lg){run=gs(x)[0]>=gs(x)[1]?run+1:0;best=Math.max(best,run)}
  const nm=q=>{const c=D&&D.clubs.find(c=>c.id===q);return c?esc(c.n):'rywal'},E=(S.career||[]).filter(e=>!e.to).slice(-1)[0],tb=MYN&&MYN.place,ss=E?E.seasons.filter(x=>x.place!=null).slice().reverse():[],since=E&&E.from?new Date(E.from).toLocaleDateString('pl-PL'):'';
  return `<section class="trday span"><div class="tdh"><b>Trofea</b><span>${T.length?'zdobyte przez klub: '+T.length:'jeszcze żadnego'}</span></div><div class="trcase">${TROF.map(x=>`<figure class="${cnt[x[0]]?'':'no'}">${trI(x[0],0,my&&my.lg)}<figcaption><b class="num">${cnt[x[0]]?'×'+cnt[x[0]]:'0'}</b><span>${x[1]}</span></figcaption></figure>`).join('')}</div>${T.length?`<div class="cpr clhT">${T.map(x=>`<div class="trr">${trI(trKey(String(x.t)),1,my&&my.lg)}<b>${esc(String(x.t))}</b><span>Sezon ${esc(String(x.s))}</span></div>`).join('')}</div>`:''}</section>
  <section class="trday span"><div class="tdh"><b>${D?'Sezon '+D.season:'Ten sezon'}</b><span>${Z.m&&tb?tb+'. miejsce w lidze':''}</span></div>${Z.m?`<table class="drk clhB"><thead><tr><th>Rozgrywki</th><th>Mecze</th><th>Wygrane</th><th>Remisy</th><th>Porażki</th><th>Bramki</th></tr></thead><tbody>${row('Liga',A)}${B.m?row('Puchar kraju',B):''}${B.m?row('Razem',Z,'me'):''}</tbody></table>
    <div class="kst jobn dst">${clSt(big?gs(big)[0]+':'+gs(big)[1]:'–',big?'Najwyższa wygrana, '+nm(big[3]===id?big[4]:big[3]):'Najwyższa wygrana')}${clSt(best,'Najdłużej bez porażki')}${clSt(cs,'Mecze bez straty gola')}${clSt((Z.f/Z.m).toFixed(1).replace('.',','),'Gole na mecz')}</div>`:`<p class="tdn">${LGX&&!my?'Klub nie gra w lidze, tylko w sparingach, więc nie zbiera bilansu ani miejsc w sezonach.':'Klub nie rozegrał jeszcze meczu w tym sezonie. Bilans pojawi się po pierwszym spotkaniu.'}</p>`}</section>
  ${LGX&&!my&&!(E&&E.m)?'':`<section class="trday span"><div class="tdh"><b>Od przejęcia klubu</b><span>${since?'prowadzisz go od '+since:''}</span></div>${E&&E.m?`<div class="kst jobn dst">${clSt(fmt(E.w+E.d+E.l),'Mecze')}${clSt(E.w+' / '+E.d+' / '+E.l,'Wygrane, remisy, porażki')}${clSt(E.gf+':'+E.ga,'Bramki')}${clSt(E.w+E.d+E.l?Math.round(100*E.w/(E.w+E.d+E.l))+'%':'–','Wygrane mecze')}</div>`:''}
    ${ss.length?`<table class="drk clhB"><thead><tr><th>Sezon</th><th>Liga</th><th>Miejsce</th></tr></thead><tbody>${ss.map(x=>`<tr><td class="num">${x.no}</td><td>${LGN[x.lg]||'–'}</td><td class="num">${x.place}.</td></tr>`).join('')}</tbody></table>`:LGX&&!my?'':'<p class="tdn">Miejsca z zakończonych sezonów dopiszą się tutaj same, pierwsze po ostatniej kolejce tego sezonu.</p>'}</section>`}`;
}
// Krótki pasek zdobytych medali pod wizytówką zawodnika
function medRow(h,od,dv,tp){const M=honRead(h,'m'),L=MEDN.concat(INDN).filter(x=>M[x[0]]),O=trOdC(od),P=tpoC(tp);return L.length||O.some(x=>x)||P.some(x=>x)||KDV[dv]?`<div class="mdrow" aria-label="Medale i odznaki">${L.map(x=>`<span title="${x[1]}">${mdI(x[0],honCC(M[x[0]]))}<b class="num">×${M[x[0]].n}</b></span>`).join('')}${[2,1,0].filter(i=>O[i]).map(i=>`<span title="Triki, ${TRO[i][0]} odznaka">${trOdI(i+1,1)}<b class="num">×${O[i]}</b></span>`).join('')}${[0,1,2,3].filter(i=>P[i]).map(i=>`<span title="Typer: ${TPO[i][1]}">${tpoI(i)}<b class="num">×${P[i]}</b></span>`).join('')}${KDV[dv]?`<span>${dvBadge(dv,1)}</span>`:''}</div>`:''}
function vKariera(){
  const H=S.career;
  if(!H.length)return `<div class="trv3 jobv">${postacTabs('k')}<section class="trday"><p class="tdn"><b>Nie grałeś jeszcze w żadnym klubie.</b> Przejmij klub albo dołącz do innego gracza, a historia pojawi się tutaj.</p><div><a class="tdb" href="#liga">Przejdź do Rozgrywek</a></div></section></div>`;
  const sum=k=>H.reduce((t,e)=>t+(e[k]||0),0),day=t=>t?new Date(t).toLocaleDateString('pl-PL'):'—';
  const done=H.reduce((t,e)=>t+e.seasons.filter(x=>x.place!==null).length,0),rows=[];
  H.forEach(e=>{e.seasons.forEach(x=>rows.push({...x,club:e.club}));if(!e.to&&(S.club||S.team))rows.push({no:(MYN&&MYN.season)||(S.lg&&S.lg.season)||1,lg:MYN?MYN.lg:'',place:'trwa',m:e.sm,g:e.sg,a:e.sa,club:e.club})});
  const st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`;
  return `<div class="trv3 jobv">${postacTabs('k')}<section class="trday"><div class="kst kar1">${st(fmt(sum('m')),'Mecze')}${st(fmt(sum('g')),'Gole')}${st(fmt(sum('a')),'Asysty')}${st(sum('w')+'-'+sum('d')+'-'+sum('l'),'Bilans W-R-P')}${st(done,'Sezony')}${st(H.length,'Kluby')}</div></section>
  ${trCase(S.hon,S.pos,trOdN(S.tr&&S.tr.lv),(TP||tpFetch(),TP&&TP.aw))}
  <section class="trday"><div class="tdh"><b>Kluby</b></div><table class="drk"><thead><tr><th>Od</th><th>Klub</th><th class="kdt">Bilans</th><th class="kdt">Bramki</th><th>Mecze</th><th>Gole</th><th>Asysty</th></tr></thead><tbody>
  ${H.slice().reverse().map(e=>`<tr class="${e.to?'':'me'}"><td class="num">${day(e.from)}</td><td>${esc(e.club)}</td><td class="num kdt">${e.w}-${e.d}-${e.l}</td><td class="num kdt">${e.gf}:${e.ga}</td><td class="num">${e.m}</td><td class="num">${e.g}</td><td class="num">${e.a}</td></tr>`).join('')}</tbody></table></section>
  <section class="trday"><div class="tdh"><b>Sezon po sezonie</b></div><table class="drk"><thead><tr><th>Sezon</th><th>Klub</th><th class="kdt">Liga</th><th>Miejsce</th><th class="kdt">Mecze</th><th>Gole</th><th>Asysty</th></tr></thead><tbody>
  ${rows.reverse().map(x=>`<tr class="${x.place==='trwa'?'me':''}"><td class="num">${x.no}</td><td>${esc(x.club)}</td><td class="kdt">${LGN[x.lg]||(x.level?x.level+'. liga':'–')}</td><td class="num">${x.place===null?'odejście':x.place}</td><td class="num kdt">${x.m}</td><td class="num">${x.g}</td><td class="num">${x.a}</td></tr>`).join('')}</tbody></table>${H.some(e=>e.from===null)?'<p class="tdn">Statystyki sprzed dodania Kariery nie były zapisywane, więc liczą się od bieżącego sezonu.</p>':''}</section></div>`;
}
function dailyBonus(){
  const D=S.day;
  if(D.bonus)return `<p class="note">Dzisiejsza nagroda odebrana: ${REW[D.bonus][0]}. Kolejna jutro.</p>`;
  if(D.done>=DAY_CAP)return `<p class="note">Pełny trening ukończony. Wybierz jedną nagrodę:</p><div>${Object.keys(REW).map(id=>`<div class="row"><div class="grow"><b>${REW[id][0]}</b><div class="note">${REW[id][1]()}</div></div><button class="btn" data-act="claim" data-id="${id}">Wybieram</button></div>`).join('')}</div>`;
  return `<p class="note">Po pełnym treningu (${DAY_CAP} energii) wybierasz jedną:</p><div class="rewg">${Object.keys(REW).map(id=>`<div class="kv"><span>${REW[id][0]}</span><b>${REW[id][1]()}</b></div>`).join('')}</div>`;
}
function dailyBar(){const D=S.day;return `<div class="daybar"><div class="bar"><i style="width:${Math.min(100,D.done/DAY_CAP*100)}%"></i></div>${giftStrip()}</div>`}
function dailyPanel(){
  const D=S.day;
  return `<section class="panel"><h2>Dzienny trening <span class="num">${D.used} / ${DAY_CAP}</span></h2><div class="in"><div><div class="note">Ukończono ${D.done} z ${DAY_CAP} energii zwykłego treningu. Limit odnawia się o północy.</div>${giftStrip()}<div class="bar"><i style="width:${Math.min(100,D.done/DAY_CAP*100)}%"></i></div></div>${dailyBonus()}</div></section>`;
}
// Grafiki treningu: ikony umiejętności, ikony rodzajów treningu i rysunek boiska treningowego. Wszystko narysowane ręcznie.
const S2='fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"';
const SKICO={
  atak:`<circle cx="7.500" cy="16.500" r="4.500"/><path d="M13 11l7.500-7.500M14.500 3.500h6v6" ${S2}/>`,
  skutecznosc:`<circle cx="12" cy="12" r="9" ${S2}/><circle cx="12" cy="12" r="5" ${S2}/><circle cx="12" cy="12" r="1.900"/>`,
  strzaly:`<circle cx="16" cy="12" r="5.500"/><path d="M2.500 7.500h6M1.500 12h7M2.500 16.500h6" ${S2}/>`,
  celnosc:`<circle cx="12" cy="12" r="6.500" ${S2}/><path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5" ${S2}/><circle cx="12" cy="12" r="1.700"/>`,
  szybkosc:`<path d="M3 6l6 6-6 6M10 6l6 6-6 6M17 6l5 6-5 6" ${S2}/>`,
  kondycja:`<path d="M12 21C5.500 15.500 2 12.300 2 8.200A5.200 5.200 0 0 1 12 6.300 5.200 5.200 0 0 1 22 8.200c0 4.100-3.500 7.300-10 12.800z"/>`,
  obrona:`<path d="M12 2l8 3v6.200c0 5.300-3.400 8.800-8 10.800-4.600-2-8-5.500-8-10.800V5z"/>`,
  podania:`<circle cx="5" cy="18" r="3"/><circle cx="19" cy="6" r="3"/><path d="M8 15.500l8-6.800" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-dasharray="1 4"/>`,
  bronienie:`<path d="M7.500 22v-5.500l-2.500-3.500V7.300a1.500 1.500 0 0 1 3 0V11h1V4.200a1.500 1.500 0 0 1 3 0V11h1V4.800a1.500 1.500 0 0 1 3 0V11.500h1V8a1.500 1.500 0 0 1 3 0v8c0 3.300-2.200 6-5.500 6z"/>`,
  dosrodkowania:`<path d="M4 19C6 9 13 5 20.500 8" ${S2}/><path d="M20.500 8l-5.200-.800M20.500 8l-2.300 4.600" ${S2}/><circle cx="4" cy="19.500" r="2.600"/>`
};
const TRICO={
  z:`<path d="M2.500 9.500v5M5.500 7v10M18.500 7v10M21.500 9.500v5M5.500 12h13" ${S2}/>`,
  e:`<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>`,
  o:`<rect x="5" y="4.500" width="14" height="16.500" rx="2" ${S2}/><path d="M9 3h6v3.500H9z"/><path d="M9 13l2.200 2.200L15.500 11" ${S2}/>`,
  t:`<path d="M12 2l2.300 7.200L21.500 11.500l-7.200 2.300L12 21l-2.300-7.200L2.500 11.500l7.200-2.300z"/>`,
  g:`<rect x="5" y="3" width="14" height="18" rx="2" ${S2}/><path d="M12 8l1.200 2.700 2.900.300-2.200 2 .600 2.900L12 14.400l-2.500 1.500.600-2.900-2.200-2 2.900-.300z"/>`,
  w:`<rect x="3" y="5" width="18" height="16" rx="2" ${S2}/><path d="M3 10h18M8 3v4M16 3v4" ${S2}/><circle cx="14" cy="15.500" r="1.600"/><circle cx="18" cy="15.500" r="1.600"/>`
};
// Zdjęcie w panelu: pas z prawdziwą fotografią podbarwioną na zieleń gry, z tytułem i jednym zdaniem.
function scene(k,t,s){return `<div class="pscene" style="--ph:url(img/sceny/${k}.webp)"><div><b>${t}</b>${s?`<span>${s}</span>`:''}</div></div>`}
function skIco(k){return `<svg class="ski" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SKICO[k]||''}</svg>`}
const TRIMG={z:'zwykly',o:'osrodek',t:'triki',g:'legenda',w:'weekend'};
function trIco(k){return TRIMG[k]?`<img class="ski trim" src="img/trening/tryb/${TRIMG[k]}.webp" width="26" height="26" alt="">`:`<svg class="ski" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${TRICO[k]||''}</svg>`}
// Źle rozłożone umiejętności: przy rozwoju poniżej 60% pasek mówi, co ciągnie potencjał w dół i ile da jedna pełna kolejka treningu (dobór jak w fillPlan).
const GAP_LV=.6;
function trGap(){
  if(um()<100||devPct()>=GAP_LV)return '';const w=POS[S.pos].w,K=Object.keys(w),g=trainGain(),keep={...S.sk},p0=potential();let p1=p0;
  const low=K.slice().sort((a,b)=>S.sk[a]/w[a]-S.sk[b]/w[b]).filter(k=>posShare()[k].mine<w[k]*50).slice(0,3).map(k=>SK[k].toLowerCase());if(!low.length)return '';
  try{for(let i=0;i<Q_MAX;i++)S.sk[K.slice().sort((a,b)=>w[b]/S.sk[b]-w[a]/S.sk[a])[0]]+=g;p1=potential()}finally{S.sk=keep}
  if(p1<p0*1.05)return '';const n=low.length>1?low.slice(0,-1).join(', ')+' i '+low[low.length-1]:low[0];
  const nf=fillPlan().L.length,act=nf?`<button type="button" class="tdb" data-act="trfill">Zapełnij kolejkę<span class="sken"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg><em class="num">${nf*T_EN}</em></span></button>`:S.day.used+T_EN>DAY_CAP?'<span class="fsw">Dzisiejszy limit treningu wykorzystany, zacznij od tego jutro.</span>':S.q.length>=Q_MAX?'<span class="fsw">Kolejka jest pełna.</span>':energy()<T_EN?'<span class="fsw">Poczekaj na energię.</span>':'<span class="fsw">Brakuje euro, zarobisz w Mieście.</span>';
  return `<section class="trday span trgap" aria-label="Zaniedbane umiejętności"><div class="tdcamp"><span><b>Zaniedbane umiejętności obniżają Twój potencjał.</b> Najbardziej brakuje Ci: ${n}. Pełna kolejka treningu, którą dobierze gra, podniesie potencjał z ${fmt(p0)} do około ${fmt(p1)}.</span>${act}</div></section>`;
}
function vTrening(){
  ensureTrain();if(trainTab==='e')trainTab='z';
  const w=POS[S.pos].w,g=trainGain(),best=bestKey(),D=S.day;
  const stripe=k=>w[k]>=.2?'var(--accent)':w[k]?'var(--gold)':k==='kondycja'?'#4aa3d8':'#5a2a26';
  const tint=k=>w[k]>=.2?'var(--accent)':w[k]?'var(--gold)':k==='kondycja'?'#4aa3d8':'var(--muted)';
  const skn=(k,extra)=>`<div class="skn"><span class="skt" style="--c:${tint(k)}">${skIco(k)}</span><div><b>${SK[k]}</b>${extra||''}</div></div>`;
  const cell=(k,extra)=>`<td style="border-left:4px solid ${stripe(k)}">${skn(k,(extra||'')+`<div class="note">${hint(k)}</div>`)}</td>`;
  const legend='Kolor z lewej: zielony to umiejętność kluczowa na Twojej pozycji, żółty pomocnicza, niebieski Kondycja, czyli siły na drugą połowę, ciemnoczerwony bez wpływu na mecz na tej pozycji.';
  const tinfo={z:S.q.length+' / '+Q_MAX,e:'od ręki',o:D.center?'wykorzystany':'1 dziennie',t:Object.values(S.tr.lv).reduce((a,b)=>a+b,0)+' poz.',g:D.star?'wykorzystany':'1 dziennie',w:'sob. i niedz.'};
  // Rodzaje treningu stoją u góry jako zakładki z ikoną, a postęp dnia, nagroda, rada trenera i obóz na dole pod treścią. Dzięki temu kafle mają całą szerokość.
  const TSH={z:'Zwykły',o:'Ośrodek',t:'Triki',g:'Legenda',w:'Weekend',a:'Talent'};
  // Kropka przy zakładce: trening raz dziennie, którego dziś jeszcze nie było.
  const TDOT={o:!D.center,g:!D.star&&CARDS.some(c=>S.cards[c.id]>0),w:isWeekend()&&S.wk!==wkId()};
  const tabs=`<nav class="toptabs trtabs" aria-label="Rodzaj treningu">${[['z','Zwykły trening'],['o','Ośrodek szkoleniowy'],['t','Triki'],['g','Trening z legendą'],['w','Trening weekendowy'],['a','Talent']].map(t=>`<button type="button" data-act="ttab" data-id="${t[0]}" aria-pressed="${trainTab===t[0]}"><span class="lbf">${t[1]}</span><span class="lbs">${TSH[t[0]]}</span>${TDOT[t[0]]?'<i class="trdot" role="img" aria-label="dostępny dziś"></i>':''}</button>`).join('')}</nav>`;
  // Dół: jeden pasek bez ramek. Postęp dnia z trzema progami, nagroda za pełny trening i obóz talentów. Przycisk pokazuje się dopiero, gdy jest co odebrać.
  const gf=D.gift||[],step=g=>{const got=g.t<DAY_CAP?gf.includes(g.t):!!D.bonus,rdy=!got&&D.done>=g.t;return `<div class="${got?'ok':rdy?'rdy':''}"><b class="num">${g.t}</b><span>${g.t>=DAY_CAP?'nagroda do wyboru':g.n}</span>${got?'<em>odebrane</em>':rdy&&g.t<DAY_CAP?`<button type="button" class="tdb" data-act="gift" data-id="${g.t}">Odbierz</button>`:''}</div>`};
  const pick=D.done>=DAY_CAP&&!D.bonus?'':D.bonus?`<p class="tdn">Dzisiejsza nagroda: ${REW[D.bonus][0]}. Kolejna jutro.</p>`:D.done>=DAY_CAP?`<div class="tdr"><span>Wybierz nagrodę</span>${Object.keys(REW).map(id=>`<button type="button" class="tdb" data-act="claim" data-id="${id}">${REW[id][0]} <i>${REW[id][1]()}</i></button>`).join('')}</div>`:`<details class="hint tdw" ${trRew?'open':''}><summary>Nagrody do wyboru za ${DAY_CAP}</summary><p class="tdn">${Object.keys(REW).map(id=>`${REW[id][0]} <b>${REW[id][1]()}</b>`).join(' · ')}</p></details>`;
  const dayp=trainTab==='z'?`<div class="tdh"><b>Prezenty za trening</b><span>progi liczone w energii, codziennie od nowa</span></div><div class="tdg">${GIFTS.map(step).join('')}</div>${pick}`:'';
  const camp=`<div class="tdcamp wkob"><img src="img/trening/tal/oboz.webp" alt="" width="176" height="176"><span><b>Obóz talentów</b> jednorazowo +25 talentu, każdy kolejny o 20% droższy</span><button type="button" class="tdb gh" data-act="camp">Jedź za ${fmt(campCost())} €</button></div>`,inG=['z','o','t'].includes(trainTab),campT=`<section class="trday tcamp" aria-label="Obóz talentów">${camp}</section>`;
  const side=dayp||!inG?`<section class="trday" aria-label="Premie treningowe">${dayp}${inG?'':camp}</section>`:'';
  // Tabela umiejętności zwykłego treningu: grupy według wagi na pozycji gracza, w wierszu przycisk z kosztem.
  // Energia i czas są takie same w każdym wierszu, więc stoją raz, nad tabelą. Koszt zależy od poziomu umiejętności i stoi na przycisku.
  const wmax=Math.max(...Object.values(w)),order=Object.keys(SK).filter(k=>k!=='produkcja').sort((a,b)=>(w[b]||0)-(w[a]||0)||(b==='kondycja')-(a==='kondycja'));
  const grp=[['Kluczowe na pozycji '+POS[S.pos].n,'liczą się najmocniej w meczu',order.filter(k=>w[k]>=.2)],['Pomocnicze','liczą się w meczu, ale słabiej',order.filter(k=>w[k]&&w[k]<.2)],['Pozostałe','nie liczą się w meczu na tej pozycji',order.filter(k=>!w[k])]].filter(x=>x[2].length);
  const wcell=k=>w[k]?`<span class="wbar"><i style="width:${Math.round(w[k]/wmax*100)}%;background:${stripe(k)}"></i></span><span class="num">${Math.round(w[k]*100)}%</span>`:`<span class="note">${k==='kondycja'?KNS[S.pos]:'bez wpływu'}</span>`;
  const PSH=posShare(),PST={lo:'Trenuj więcej',hi:'Za dużo',ok:'W sam raz'},SKD=SKDO[S.pos]||{},cap=t=>t?t[0].toUpperCase()+t.slice(1):'';
  const mcell=k=>PSH[k]?`<b class="num">${PSH[k].mine}%</b><span class="mst ${PSH[k].st}">${PST[PSH[k].st]}</span>`:'';
  const skTable=btn=>`<div class="tbl"><table class="t1 tt trt trn2 trn3"><thead><tr><th>Umiejętność</th><th><span class="tlg">Poziom</span><span class="tsm">Poz.</span></th><th>Waga<span class="tlg"> w meczu</span></th><th class="mc">U Ciebie</th><th></th></tr></thead>
    ${grp.map(x=>`<tbody><tr class="grp"><th colspan="5" scope="colgroup">${x[0]} <span>${x[1]}</span></th></tr>${x[2].map(k=>`<tr class="${k===best?'rec':''}${SKD[k]?' hasd':''}"><td style="border-left:4px solid ${stripe(k)}">${skn(k,(k===best?' <span class="tag on">polecane</span>':'')+(SKD[k]?`<small class="skd">${cap(SKD[k])}</small>`:''))}</td><td class="num">${fmt(S.sk[k])}</td><td class="wc">${wcell(k)}${PSH[k]?`<span class="mcs">u Ciebie <b class="num">${PSH[k].mine}%</b> <span class="mst ${PSH[k].st}">${PST[PSH[k].st].toLowerCase()}</span></span>`:''}</td><td class="mc">${mcell(k)}</td><td>${btn(k)}</td>${SKD[k]?`<td class="skdc" style="border-left:4px solid ${stripe(k)}">${cap(SKD[k])}</td>`:''}</tr>`).join('')}</tbody>`).join('')}</table></div>`;
  // Wspólne klocki kafla dla wszystkich rodzajów treningu: belka z nazwą, ikona umiejętności, duża liczba, linijka opisu, rząd z przyciskiem.
  const bolt='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>';
  const wline=k=>w[k]?`<span class="wbar"><i style="width:${Math.round(w[k]/wmax*100)}%;background:${stripe(k)}"></i></span>cel ${Math.round(w[k]*100)}%${PSH[k]?' · masz '+PSH[k].mine+'%':''}`:k==='kondycja'?KNS[S.pos]+' w 2. połowie · cel '+fmt(kondNeed()):'bez wpływu na mecz';
  const lvl=k=>`<strong class="num">${fmt(S.sk[k])}</strong>${PSH[k]?`<em class="mst ${PSH[k].st}">${PST[PSH[k].st].toLowerCase()}</em>`:''}`;
  const tile=o=>`<div class="sktile${o.cls||''}" style="--c:${o.c}"><b>${o.t}${o.tag||''}</b><i aria-hidden="true"><img src="${o.src||`img/trening/${o.img||'um/'+o.ico}.webp`}" alt="" loading="lazy">${o.od||''}</i><span class="skl">${o.big}</span>${o.mid}<span class="skc">${o.act}</span></div>`;
  const en=n=>`<span class="sken">${bolt}<em class="num">${n}</em></span>`;
  let body;
  if(trainTab==='a'){
    // Talent: ile go masz, co daje i wszystkie źródła w jednym miejscu. Każdy kafel prowadzi tam, gdzie talent się zdobywa.
    const pm=p=>1+.43*Math.pow(p/400,.9),T=Math.round(S.pot),M=potMult(),SC=[0,400,1000,2000,4000,8000],nx=SC.find(x=>x>T);
    const go=(act,id,l)=>`<button type="button" class="skbt" data-act="${act}" data-id="${id}">${l}</button>`,lk=(h,l)=>`<a class="skbt" href="#${h}">${l}</a>`;
    const src=(t,img,big,mid,act)=>tile({c:'var(--gold)',t,img:'tal/'+img,big:`<strong class="num">${big}</strong>`,mid:`<span class="skw">${mid}</span>`,act});
    const talTop=tsShow()?tsView(T,M,pm):`    <section class="trday talh" aria-label="Twój talent"><div class="tdh"><b><img class="talic" src="img/trening/tal/talent.webp" alt="" width="44" height="44">Talent</b><span>mnoży um z każdego treningu</span></div>
    <div class="kst"><div><b class="num">${fmt(T)}</b><span>Twoje punkty talentu</span></div><div><b class="num">×${f2(M)}</b><span>Mnożnik treningu</span></div><div><b class="num">+${Math.round((M-1)*100)}%</b><span>Więcej um niż bez talentu</span></div><div><b class="num">+${g} um</b><span>Zwykły trening za ${T_EN} energii</span></div><div><b class="num">+${fmt(COACH[COACH.length-1].x*g)} um</b><span>Trening u najlepszego trenera</span></div><div><b class="num">${nx?fmt(nx-T):'—'}</b><span>${nx?'Brakuje do progu '+fmt(nx)+' pkt (×'+f2(pm(nx))+')':'Najwyższy próg skali osiągnięty'}</span></div></div>
    <div class="talsc" role="img" aria-label="Skala talentu">${SC.map(x=>`<div class="${T>=x?'on':''}"><b class="num">×${f2(pm(x))}</b><span>${fmt(x)} pkt</span></div>`).join('')}</div>
    <p class="tdn">Wygrana w pojedynku na triki może dać od +3 do +12, ranking tygodnia pojedynków daje do +40, a miejsca w lidze +${PRZ.l.p1[2]}, +${PRZ.l.p2[2]}, +${PRZ.l.p3[2]}, +${PRZ.l.p4[2]} i mniej za kolejne. Talent nigdy nie spada. Każdy punkt trochę podnosi mnożnik, a mnożnik działa na zwykły trening, trenerów w ośrodku, trening weekendowy, sesje i nagrody liczone w um. Im wcześniej go zbierasz, tym więcej treningów zdąży na nim skorzystać.</p></section>`;
    body=`<div class="span trmin"><div class="trz">
    ${talTop}${tsShow()?'<section class="trday tssr"><div class="tdh"><b>Skąd brać talent</b><span>każde miejsce otworzysz jednym kliknięciem</span></div></section>':''}
    <div class="sktiles">
    ${src('Zwykły trening','zwykly','+1','za każdy trening, do '+Math.floor(DAY_CAP/T_EN)+' dziennie',go('ttab','z','Trenuj')+'<span class="skp">'+T_EN+' energii</span>')}
    ${src('Ośrodek szkoleniowy','osrodek','+'+COACH.map(c=>c.pot).join(' / +'),'raz dziennie, zależy od trenera',go('ttab','o','Trenerzy')+(D.center?'<span class="skp">dziś wykorzystany</span>':''))}
    ${src('Trening weekendowy','weekend','+'+WKND.map(p=>p.x).join(' / +'),'jeden pakiet na weekend',go('ttab','w','Zobacz pakiety'))}
    ${src('Trening z legendą','legenda','+'+CARD.starPot,'raz dziennie, za kartę legendy',go('ttab','g','Karty')+(D.star?'<span class="skp">dziś wykorzystany</span>':''))}
    ${src('Dzienny trening','dzienny-cel','+5 i +15','+5 za 300 energii, +15 za pełny',go('ttab','z','Zobacz postęp')+'<span class="skp">'+D.done+' / '+DAY_CAP+'</span>')}
    ${src('Obóz talentów','oboz','+25','każdy kolejny o 20% droższy','<button type="button" class="skbt" data-act="camp">Jedź</button><span class="skp">'+fmt(campCost())+' €</span>')}
    ${src('Mecze ligi i pucharu','karne','+2 / +1','wygrana +2, remis +1',lk('liga','Rozgrywki'))}
    ${src('Miejsce w lidze','gwiazdy','do +'+PRZ.l.p1[2],'na koniec sezonu, zależnie od miejsca',lk('liga','Tabela'))}
    ${src('Typer i Top tygodnia','karty','do +200','co tydzień, pierwsza dziesiątka',lk('typer','Typer'))}
    ${src('Pojedynki','pojedynek','do +12','losowa nagroda za wygraną na triki',lk('miasto','Miasto'))}
    ${src('Nagrody i karty','karty','różnie','kalendarz, zadania, zestawy kart',lk('kalendarz','Kalendarz'))}
    </div></div></div>`;
  }else if(trainTab==='o'){
    // Ośrodek: najpierw wybór trenera (trzy karty), pod spodem kafle umiejętności z ceną u wybranego trenera.
    const used=COACH.find(c=>c.id===D.center),cs=COACH.find(c=>c.id===coachSel)||COACH[COACH.length-1];
    body=`<div class="span trmin"><div class="trz">${used?`<p class="trstop">Dziś trenowałeś u: ${used.n}. Wróć jutro.</p>`:''}
    <div class="coachs">${COACH.slice().reverse().map(c=>{const st=COACH.indexOf(c)+3;return `<button type="button" class="coachc" data-act="coachsel" data-id="${c.id}" aria-pressed="${c.id===cs.id}"><img src="img/trenerzy/${c.id}.webp" alt="" width="72" height="72" loading="lazy"><span><b>${c.n}</b><span class="stars" role="img" aria-label="${st} z 5 gwiazdek">${'★'.repeat(st)}<i>${'★'.repeat(5-st)}</i></span><small>+${fmt(c.x*g)} um · ${c.en} energii · talent +${c.pot}</small></span></button>`}).join('')}</div><p class="coachi">${cs.n}: +${fmt(cs.x*g)} um · ${cs.en} energii · talent +${cs.pot}</p>
    <div class="sktiles">${order.map(k=>tile({c:stripe(k),t:SK[k],ico:k,cls:used?' off':'',big:lvl(k),mid:`<span class="skw">${wline(k)}</span>`,act:`<button type="button" class="skbt" data-act="coach" data-id="${cs.id}:${k}" ${used?'disabled':''} aria-label="Trenuj u trenera ${cs.n}: ${SK[k]}, ${cs.en} energii, +${fmt(cs.x*g)} um, ${fmt(cCost(cs,k))} €">Trenuj${en(cs.en)}</button><span class="skp">${fmt(cCost(cs,k))} €</span>`})).join('')}${campT}</div>
    <details class="hint trhow" ${trHow?'open':''}><summary>Jak działa ośrodek</summary><p class="note">Raz dziennie możesz wziąć indywidualny trening u jednego z trenerów. Nie zużywa dziennego limitu treningu. Wybierz trenera, a potem umiejętność. Lepszy trener daje więcej um i talentu, ale kosztuje więcej energii i euro. Cena zależy też od poziomu trenowanej umiejętności.</p></details></div></div>`;
  }else if(trainTab==='t'){
    const cur=S.tr.cur,ct=cur&&TRICKS.find(x=>x[0]===cur.id);
    const list=TRICKS.slice().sort((a,b)=>(w[b[2]]||0)-(w[a[2]]||0));
    const total=Object.values(S.tr.lv).reduce((a,b)=>a+b,0);
    const prog=ct?`<h3 class="sec">Trwa nauka: ${ct[1]}, poziom ${trLvl(ct[0])+1} <span id="tr-left"></span></h3><div class="row trnow"><div class="grow"><div class="bar"><i id="tr-bar"></i></div><div class="note">Wynik próby poznasz, gdy pasek dojdzie do końca. W tym czasie nie zaczniesz nauki innego triku.</div></div><button class="btn ghost" data-act="unlearn">Przerwij</button></div>`:'';
    const st=TRICKS.find(x=>x[0]===trSel);
    if(st&&trLvl(st[0])<TR_MAX){
      // ekran jednego triku: współczynniki do zaznaczenia, po jednym na każdy poziom
      const lv=trLvl(st[0]),n=lv+1,kn=(S.trN&&S.trN[st[0]])||[],H=S.trH&&S.trH[st[0]]&&S.trH[st[0]].l===n?S.trH[st[0]]:null,no=H?H.no:[],left=10-no.length;
      if(H&&H.yes&&trPick[0]==null)trPick[0]=H.yes;if(no.includes(trPick[0]))trPick[0]=null;
      body=`<section class="panel span"><h2>Triki <span class="num">${pl(total,['poziom','poziomy','poziomów'])}</span></h2><div class="in">
      <button class="lnk trback" data-act="trback">${CHL}Lista trików</button>${prog}
      <h3 class="sec">${st[1]}, poziom: ${n} <span>rozwija: ${SK[st[2]]} · nagroda +${fmt(trReward(n))} um · próba trwa ${trDur(lv)}</span></h3>
      <form id="trform" class="trf">${kn.length?`<div class="coef trkn"><b>Odgadnięte</b><div class="trkl" role="img" aria-label="Odgadnięte liczby: ${kn.join(', ')}">${kn.map(x=>`<span class="num">${x}</span>`).join('')}</div></div>`:''}
      <div class="coef" role="radiogroup" aria-label="Nowa liczba"><b>${H&&H.yes?'Znasz już tę liczbę':n===1?'Zgadnij liczbę':'Zgadnij następną'}${no.length&&!(H&&H.yes)?` <span class="tag">${left===1?'została jedna':'zostało '+left}</span>`:''}</b><div class="cf">${[1,2,3,4,5,6,7,8,9,10].map(v=>{const x=H&&H.yes?H.yes!==v:no.includes(v);return `<label${x?' class="xx"':''}><input type="radio" name="tr-0" value="${v}" data-trk="0" ${trPick[0]===v?'checked':''} ${x?'disabled':''}><span>${v}</span></label>`}).join('')}</div></div>
      <div class="trgo"><button class="btn" type="submit" ${cur?'disabled':''}>Spróbuj się nauczyć</button><span class="note">Próba kosztuje ${TR_EN} energii.${cur?' Najpierw musi się skończyć trwająca nauka.':''}</span></div></form>
      ${(()=>{const t=trOdT(lv),x=TRO[t];return `<p class="trod">${trOdI(t+1,1)}<span>${lv+1===x[1]?`Ten poziom daje <b>${['brązową','srebrną','złotą'][t]} odznakę</b> triku.`:`Do odznaki <b>${['brązowej','srebrnej','złotej'][t]}</b> brakuje ${pl(x[1]-lv,['poziomu','poziomów','poziomów'])}.`} Odznaki widać w Twoim profilu.</span></p>`})()}
      <h3 class="sec">Jak się nauczyć triku?</h3>
      <div class="howto"><p>Każdy poziom triku to jedna tajna liczba od 1 do 10. Wybierasz ją, czekasz na wynik próby i od razu wiesz, czy trafiłeś.</p><p>Gra pamięta za Ciebie: złe liczby skreśla, a trafione zostają odgadnięte. Na kolejnym poziomie szukasz już tylko nowej.</p><p>Liczby są inne na każdym koncie. Podpowiedzi możesz wygrać w pojedynkach na triki.</p></div></div></section>`;
    }else{
      // Lista trików jako kafle. Trwająca nauka pokazuje pasek na swoim kaflu.
      body=`<div class="span trmin"><div class="trz"><div class="sktiles">${list.map(t=>{const l=trLvl(t[0]),mx=l>=TR_MAX,on=cur&&cur.id===t[0];return tile({c:stripe(t[2]),t:t[1],src:trPic(t[0]),od:trOdT(l)?trOdI(trOdT(l),1):'',cls:(on?' run':'')+(mx?' trmx':''),tag:on?'<span class="tag on">trwa nauka</span>':mx?'<span class="tag on">opanowany</span>':'',
        big:`<strong class="num">${mx?'MAX':l}</strong>${mx?'':`<em class="mst hi">z ${TR_MAX} poziomów</em>`}`,
        mid:on?`<span class="skw skrun"><span class="skbar"><i id="tr-bar"></i></span><span id="tr-left" class="num"></span></span>`:`<span class="skw">rozwija: ${SK[t[2]]}${mx?'':' · próba '+trDur(l)}${!mx&&S.trH&&S.trH[t[0]]&&S.trH[t[0]].l===l+1&&S.trH[t[0]].no.length?' · '+(S.trH[t[0]].yes?'znasz liczbę':'zostało '+(10-S.trH[t[0]].no.length)):''}</span>`,
        act:mx?'<span class="skp">wszystkie poziomy opanowane</span>':on?`<button type="button" class="skx" data-act="unlearn">Przerwij</button><span class="skp">wynik po zakończeniu</span>`:`<button type="button" class="skbt" data-act="trsel" data-id="${t[0]}" aria-label="${l?'Ucz się dalej':'Ucz się'}: ${t[1]}, ${TR_EN} energii, nagroda +${fmt(trReward(l+1))} um">${l?'Ucz się dalej':'Ucz się'}${en(TR_EN)}</button><span class="skp">+${fmt(trReward(l+1))} um</span>`})}).join('')}${campT}</div>
      <details class="hint trhow" ${trHow?'open':''}><summary>Jak działają triki</summary><p class="note">Każdy trik ma ${TR_MAX} poziomów i rozwija jedną umiejętność. Żeby się go nauczyć, zgadujesz tajną liczbę od 1 do 10, po jednej na każdy poziom. Gra skreśla te, które już sprawdziłeś. Próba kosztuje ${TR_EN} energii, a im wyższy poziom, tym dłużej czekasz na wynik: od ${trDur(0)} na pierwszym poziomie do ${trDur(TR_MAX-1)} na ostatnim. Uczysz się jednego triku naraz. Za 4. poziom dostajesz brązową odznakę triku, za 7. srebrną, a za 10. złotą. Razem masz ${pl(total,['poziom','poziomy','poziomów'])}.</p></details></div></div>`;
    }
  }else if(trainTab==='w'){body=wkView();
  }else if(trainTab==='g'){
    const own=CARDS.filter(c=>S.cards[c.id]>0),used=D.star;
    body=`<section class="panel span"><h2>Trening z legendą <span>${used?'wykorzystany':'1 dziennie'}</span></h2><div class="in">
    <p class="note">Raz dziennie możesz potrenować z legendą z karty kolekcjonerskiej. Karta przepada po treningu. Zwykła karta daje mniej więcej tyle um, co ${CARD.star} treningi, rzadka tyle, co ${CARD.star*RAR_V[1]}, epicka ${CARD.star*RAR_V[2]}, a legendarna ${CARD.star*RAR_V[3]}. Do tego talent +${CARD.starPot}. Dokładny wynik losuje się z widełek przy karcie. Sam wybierasz umiejętność. Losowania kart zdobywasz w treningu, pojedynkach na triki i z dziennego bonusu, a losujesz i oglądasz karty w Mieście.${used?' Dziś już trenowałeś z legendą. Wróć jutro.':''}</p>
    ${own.length?(()=>{const sel=own.find(c=>c.id===cardSel)||own[0],rg=starRange(sel);
      return `<div class="kview lgtr"><div class="kgal">${own.map(c=>kCard(c,true,{n:S.cards[c.id],sel:c.id===sel.id})).join('')}</div>
      <aside class="kside">${kCard(sel,true,{big:1})}<dl class="ls"><div><dt>Rzadkość</dt><dd class="rart r${sel.r}">${RAR_N[sel.r]}</dd></div><div><dt>Trening da</dt><dd class="num">${fmt(rg[0])}–${fmt(rg[1])} um</dd></div><div><dt>Talent</dt><dd class="num">+${CARD.starPot}</dd></div><div><dt>Masz sztuk</dt><dd class="num">${S.cards[sel.id]}</dd></div></dl>
      <label class="field">Którą umiejętność trenować<select id="f-stark"><option value="">${SK[sel.sk]} (z karty)</option>${Object.keys(SK).filter(k=>k!=='produkcja'&&k!==sel.sk).map(k=>`<option value="${k}"${starSk===k?' selected':''}>${SK[k]}</option>`).join('')}</select></label>
      <button class="btn" data-act="star" data-id="${sel.id}" ${used?'disabled':''}>${used?'Dziś już trenowałeś':'Trenuj z tą legendą'}</button><p class="pc">Karta przepada po treningu.</p></aside></div>`})():'<p class="empty">Nie masz jeszcze żadnej karty. Karty losujesz w Mieście, w zakładce Karty.</p>'}</div></section>`;
  }else{
    const blocked=D.used+T_EN>DAY_CAP||S.q.length>=Q_MAX;
    const sec=Math.round(tMs()/1000);
    const left=D.used+T_EN>DAY_CAP?'Dzienny limit treningu jest wykorzystany. Wróć jutro.':S.q.length>=Q_MAX?'Kolejka jest pełna. Poczekaj, aż skończy się trening, albo anuluj jeden z kolejki.':'';
    // Kafel umiejętności: belka z nazwą, ikona w sześciokącie, poziom, waga na pozycji i koszt. Kliknięcie kafla dodaje trening do kolejki.
    // Postęp treningu i kolejka siedzą na kaflu trenowanej umiejętności, nie w osobnym pasku nad kaflami. Koszt energii stoi na przycisku.
    const QN={};S.q.forEach(x=>{QN[x]=(QN[x]||0)+1});
    const bolt='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>';
    const skTile=k=>{const p=PSH[k],n=QN[k]||0,run=S.q[0]===k,wait=n-(run?1:0);
      const tag=n?`<span class="tag on">${run?(wait?'trening · +'+wait+' w kolejce':'trening'):'w kolejce'+(n>1?' · '+n:'')}</span>`:k===best?'<span class="tag on">polecane</span>':'';
      return `<div class="sktile${k===best?' rec':''}${run?' run':''}${blocked?' off':''}" style="--c:${stripe(k)}"><b>${SK[k]}${tag}</b><i aria-hidden="true"><img src="img/trening/um/${k}.webp" alt="" loading="lazy"></i><span class="skl"><strong class="num">${fmt(S.sk[k])}</strong>${p?`<em class="mst ${p.st}">${PST[p.st].toLowerCase()}</em>`:k==='kondycja'?`<em class="mst ${kondSt()}">${PST[kondSt()].toLowerCase()}</em>`:''}</span>${run?`<span class="skw skrun"><span class="skbar"><i id="q-bar"></i></span><span id="q-left" class="num"></span></span>`:`<span class="skw">${w[k]?`<span class="wbar"><i style="width:${Math.round(w[k]/wmax*100)}%;background:${stripe(k)}"></i></span>cel ${Math.round(w[k]*100)}%${p?' · masz '+p.mine+'%':''}`:k==='kondycja'?KNS[S.pos]+' w 2. połowie · cel '+fmt(kondNeed()):'bez wpływu na mecz'}</span>`}<span class="skc"><button type="button" class="skbt" data-act="train" data-id="${k}" ${blocked?'disabled':''} aria-label="Trenuj: ${SK[k]}, ${T_EN} energii, +${g} um, ${fmt(tEur(k))} €">Trenuj<span class="sken">${bolt}<em class="num">${T_EN}</em></span></button>${n?`<button type="button" class="skx" data-act="cancel" data-id="${S.q.lastIndexOf(k)}" aria-label="Anuluj trening: ${SK[k]}">Anuluj</button>`:`<span class="skp">+${g} um · ${fmt(tEur(k))} €</span>`}</span></div>`};
    const gap=trGap();body=`${gap}${trDay(!!gap)}${(D.used+T_EN>DAY_CAP?'':restBar())||kitBar()||qsBar()||drBar().replace('trday drb','trday span drb')}<div class="span trmin"><div class="trz">
    <div class="sktiles">${order.map(skTile).join('')}${campT}</div>
    <details class="hint trhow" ${trHow?'open':''}><summary>Jak działa trening</summary><p class="note">Kliknij „Trenuj” na kaflu, żeby dodać trening do kolejki, albo „Zapełnij kolejkę”, a gra dobierze umiejętności najlepsze na Twojej pozycji. Liczba przy błyskawicy na przycisku to koszt w energii. Postęp widać na kaflu trenowanej umiejętności, a „Anuluj” zdejmuje z kolejki ostatni trening tej umiejętności. Jeden trening kosztuje ${T_EN} energii i euro: ${T_EUR} € plus pół euro za każdy punkt trenowanej umiejętności${tCut()?', z Twoim domem o '+Math.round(tCut()*100)+'% taniej':''}. Koszt stoi na każdym kaflu. Trening trwa ${sec} s i daje +${g} um (${T_EN} × mnożnik talentu ${f2(potMult())}) oraz +1 talentu. W kolejce mieści się ${Q_MAX} treningów. Wykonują się po kolei, także gdy gra jest zamknięta.</p><p class="note"><b>Cel i masz:</b> „cel” mówi, jaką część Twoich umiejętności powinna mieć ta jedna, a „masz” ile ma dziś. Najwyższy potencjał, czyli siłę w meczu, dostajesz wtedy, gdy oba procenty są podobne. Pompowanie jednej umiejętności, gdy inne stoją na początku, prawie nic nie daje, więc najpierw trenuj te z dopiskiem „trenuj więcej”. Umiejętności z dopiskiem „bez wpływu na mecz” nie liczą się w meczu na Twojej pozycji: gra traktuje je jak u przeciętnego zawodnika z tej pozycji, więc ich brak nie szkodzi. Kondycja nie wchodzi do potencjału, ale decyduje, ile sił zostaje Ci w drugiej połowie meczu. Bez niej pomocnik traci do końca meczu nawet połowę siły, obrońca i napastnik do 40%, a bramkarz najwyżej 10%. Gdy dojdziesz do celu podanego na kaflu, strata jest mała. Cel rośnie razem z Twoim potencjałem. Kondycja powiększa też zapas energii.</p><p class="note"><b>Polecane:</b> znacznik stoi przy umiejętności z Twojej pozycji, która najbardziej odstaje od pozostałych względem swojej wagi. Jej trening najmocniej podniesie potencjał.</p><p class="note"><b>Co daje talent:</b> mnoży um z każdego treningu, teraz ×${f2(potMult())}, czyli +${Math.round((potMult()-1)*100)}%. Rośnie o 1 po każdym treningu, a szybciej u trenerów w ośrodku szkoleniowym, w meczach, pojedynkach i z nagród.</p></details>
    </div></div>`;
  }
  return `<div class="trv3">${tabs}<div class="cols">${body}</div>${trainTab==='a'?'':side}</div>`;
}
// Sklep: rodzaje sprzętu jako kafle z ikoną, pod nimi lista przedmiotów wybranego rodzaju, po sześć klas na stronie
// Lista umiejętności do wyboru dla koszulki
// Umiejętność wybrana w sklepie dla danego rodzaju sprzętu. Na start ta, którą ten rodzaj dawał dotąd.
function shopSk(){const d=ITEM[shopCat+'_0'].sk;return shopSkBy[shopCat]||(d==='top'?'key':d)}
function skOpts(cur){return `<option value="key" ${cur==='key'?'selected':''}>Kluczowe um, według wag</option>`+Object.keys(SK).filter(k=>k!=='produkcja').map(k=>`<option value="${k}" ${cur===k?'selected':''}>${SK[k]}</option>`).join('')}
const SHOP_CATS=[['ko','Koszulki'],['sp','Spodenki'],['ge','Getry'],['kr','Korki'],['op','Opaski'],['pi','Piłki']],SHOP_PER=12;
// Darmowy strój na start: pasek w Sklepie i Szatni tylko dla nowych graczy, czyli bez żadnego sprzętu i przed drugą klasą (500 um).
// Pozostali odbiorą pierwszą klasę pojedynczo na kaflu w Sklepie
function kitBar(){return S.inv.length||um()>=TIERS[1]?'':`<section class="trday span"><div class="tdcamp"><span><b>Strój na start za darmo</b> sześć przedmiotów, razem +60 um, od razu na Tobie</span><button class="tdb" type="button" data-act="kit0">Odbierz</button></div></section>`}
function shopPanel(){
  const U=um(),top=TIERS.reduce((b,r,t)=>U>=r?t:b,0),list=ITEMS.filter(it=>!it.x&&it.id.startsWith(shopCat+'_')),pages=Math.ceil(list.length/SHOP_PER),pg=Math.max(0,Math.min(pages-1,shopPg==null?Math.floor(top/SHOP_PER):shopPg));
  // Sklep w stylu kafli: pasek z rodzajem sprzętu, wyborem um i stroną, pod nim kafle klas. Kupuje tylko przycisk, nie cały kafel, bo zakupu nie da się cofnąć.
  const sk=shopSk(),skN=k=>k==='key'?'kluczowe um':k==='top'?SK[topKey()]:SK[k],slot=list[0].slot,worn=ITEM[S.items[slot]];
  const rec=list.filter(it=>U>=it.req&&!S.inv.includes(it.id)&&colCount(itemCost(it).col)>=itemCost(it).n&&(!worn||itemRank(it)>itemRank(worn))).pop();
  const tiles=list.slice(pg*SHOP_PER,pg*SHOP_PER+SHOP_PER).map(it=>{const on=S.items[it.slot]===it.id,has=S.inv.includes(it.id),lock=U<it.req,c=itemCost(it),have=colCount(c.col),ok=!has&&!lock&&have>=c.n;
    return `<div class="sktile pttl shtl${on||it===rec?' run':''}${!has&&!ok?' off':''}" style="--c:${has?'var(--gold)':lock?'var(--line)':'var(--accent)'}"><b>Klasa ${TNAME[it.t].replace(/i?ej$/,'a')}${on?'<span class="tag on">założone</span>':it===rec?'<span class="tag on">polecane</span>':''}</b><i aria-hidden="true">${itemIcon(it,1)}</i><span class="skl"><strong class="num">+${fmt(has?itemAmt(it):it.b)}</strong><em class="mst hi">${has?skN(itemSk(it)):sk==='key'?'um łącznie':skN(sk)}</em></span><span class="skw">${has?'masz w Szatni':!c.n?'za darmo dla każdego':`<i class="dot" style="--cc:${COLS[c.col].c}"></i>${pl(c.n,KARTN)} ${COLS[c.col].n} · masz ${have}`}</span><span class="skc">${on?`<button type="button" class="skx" data-act="unwear" data-id="${it.slot}">Zdejmij</button>`:has?`<button type="button" class="skbt" data-act="wear" data-id="${it.id}">Załóż</button>`:lock?`<span class="skp">od ${fmt(it.req)} um · brakuje ${fmt(it.req-U)}</span>`:ok?`<button type="button" class="skbt" data-act="buy" data-id="${it.id}" aria-label="${c.n?'Kup':'Odbierz'}: ${it.n}${c.n?', '+pl(c.n,KARTN):''}">${c.n?'Kup':'Odbierz'}</button>`:`<span class="skp">brakuje ${pl(c.n-have,KARTN)}</span>`}</span></div>`}).join('');
  return `${kitBar()}<section class="trday span shopbar" aria-label="Sklep"><div class="shopcats" role="group" aria-label="Rodzaj sprzętu">${SHOP_CATS.map(c=>`<button type="button" data-act="shopcat" data-id="${c[0]}" aria-pressed="${shopCat===c[0]}">${itemIcon(ITEM[c[0]+'_'+top],1)}<span>${c[1]}</span></button>`).join('')}</div>
  <div class="shopset"><label for="f-shopsk">Nowy przedmiot ma dawać</label><select id="f-shopsk">${skOpts(sk)}</select><div class="subtabs" role="group" aria-label="Strony listy">${Array.from({length:pages},(_,i)=>`<button type="button" data-act="shoppg" data-id="${i}" aria-pressed="${i===pg}">Klasy ${i*SHOP_PER+1}–${Math.min(list.length,i*SHOP_PER+SHOP_PER)}</button>`).join('')}</div></div></section>
  <div class="span trmin"><div class="sktiles">${tiles}</div>
  <details class="hint trhow" ${trHow?'open':''}><summary>Jak działa sklep</summary><p class="note">Sprzęt kupujesz za karty legend, które losujesz w Mieście. Umiejętność wybierasz przed zakupem: kupiony przedmiot daje już tylko ją i nie da się tego zmienić. „Kluczowe um” dzielą się między umiejętności Twojej pozycji według wag.</p><p class="note">Pierwsza klasa jest za darmo. Każdy kolejny przedmiot kosztuje karty z jednej kolekcji: od 1 w drugiej klasie do 11 w ostatniej. Przed zakupem widzisz, które karty oddasz, i możesz wybrać inne z tej samej kolekcji. Stary sprzęt rozbierzesz w Szatni na nici do łatek, a droższe klasy oddają też losowania kart. Kolejne klasy odblokowują się z Twoim łącznym um: teraz ${fmt(U)}, czyli klasa ${top+1} z ${TIERS.length}.</p></details></div>`;
}
// ===== Wygląd sprzętu =====
// Każdy przedmiot ma własny wygląd: klasa sprzętu wyznacza dwie barwy i wzór, osobny dla koszulek, spodenek, getrów, korków, opasek i piłek.
// Ten sam rysunek trafia na piłkarza w Szatni i na ikonę przedmiotu, więc w sklepie widać dokładnie to, co potem ma się na sobie.
const KIT2=['#3c434b','#2f3a46','#1f2a36','#1f5a2a','#f2f2f2','#0f3d3a','#f2f2f2','#101a3a','#f4d35e','#1d3b1f','#1c1c1c','#7a1f1f','#1b2a4a','#f2f2f2','#f2d16b','#1a1a2e','#f2f2f2','#f4d35e','#111827','#f2f2f2','#b8860b','#c9a227'];
const P_SHIRT='M132 96 L104 102 Q84 108 76 128 L68 172 L98 180 L104 150 L108 250 L192 250 L196 150 L202 180 L232 172 L224 128 Q216 108 196 102 L168 96 Q150 116 132 96 Z',P_SHORTS='M108 238 L192 238 L198 318 L156 318 L150 272 L144 318 L102 318 Z';
const P_SOCKL='M116 362 Q112 405 121 454 L143 454 Q150 405 147 362 Z',P_SOCKR='M184 362 Q188 405 179 454 L157 454 Q150 405 153 362 Z',P_BOOTL='M112 450 L146 450 L148 470 Q149 483 132 484 L118 484 Q106 483 108 468 Z',P_BOOTR='M188 450 L154 450 L152 470 Q151 483 168 484 L182 484 Q194 483 192 468 Z';
const P_BAND='M199 147 L229 139 L233 157 L201 166 Z';
function kitKind(it){return it.slot==='Koszulka'?'ko':it.slot==='Spodenki'?'sp':it.slot==='Getry'?'ge':it.slot==='Korki'?'kr':it.slot==='Piłka'?'pi':'op'}
function kitLook(it){return it.x?{a:it.c,b:'#f2d16b',p:99,v:1}:{a:it.c,b:KIT2[it.t]||'#20262b',p:it.t,v:it.t>=11?1:0}}
function drawShirt(it,look){
  const {a,b,p,v}=look||kitLook(it),q=p%11,rows=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');let pat='';
  if(p===99)pat=`<path d="M100 128 150 176 200 128" fill="none" stroke="${b}" stroke-width="11"/><path d="M100 150 150 198 200 150" fill="none" stroke="${b}" stroke-width="4"/>`;
  else if(q===1)pat=rows(6,i=>`<rect x="${84+i*24}" y="90" width="12" height="166" fill="${b}"/>`);
  else if(q===2)pat=rows(5,i=>`<rect x="60" y="${120+i*27}" width="180" height="13" fill="${b}"/>`);
  else if(q===3)pat=`<path d="M98 100 130 94 200 252 162 252Z" fill="${b}"/>`;
  else if(q===4)pat=`<rect x="150" y="88" width="92" height="170" fill="${b}"/>`;
  else if(q===5)pat=`<path d="M100 138 150 186 200 138" fill="none" stroke="${b}" stroke-width="13"/>`;
  else if(q===6)pat=rows(13,i=>`<rect x="${82+i*11.5}" y="90" width="2.4" height="166" fill="${b}"/>`);
  else if(q===7)pat=`<path d="M104 102Q84 108 76 128L68 172 98 180 104 150ZM196 102Q216 108 224 128L232 172 202 180 196 150Z" fill="${b}"/>`;
  else if(q===8)pat=`<rect x="150" y="88" width="92" height="86" fill="${b}"/><rect x="58" y="174" width="92" height="84" fill="${b}"/>`;
  else if(q===9)pat=`<rect x="58" y="144" width="184" height="30" fill="${b}"/><rect x="58" y="180" width="184" height="5" fill="${b}"/>`;
  else if(q===10)pat=rows(5,i=>`<path d="M${62+i*36} 262 L${124+i*36} 88" stroke="${b}" stroke-width="11"/>`);
  const collar=v?`<path d="M132 96 150 122 168 96" fill="none" stroke="${b}" stroke-width="6"/><path d="M132 96 144 112 150 100ZM168 96 156 112 150 100Z" fill="${b}"/>`:`<path d="M132 96Q150 116 168 96" fill="none" stroke="${q?b:'#fff'}" stroke-opacity="${q?1:.55}" stroke-width="6"/>`;
  return `<path d="${P_SHIRT}" fill="${a}"/><g clip-path="url(#kc-ko)">${pat}</g><path d="M68 172 98 180M232 172 202 180" stroke="${b}" stroke-width="${v?8:5}"/>${collar}<path d="M172 126h14v9q-7 7-14 0z" fill="${p===99?b:'#fff'}" fill-opacity="${p===99?1:.8}"/><path d="${P_SHIRT}" fill="url(#k-sh)"/><path d="M104 150 108 250M196 150 192 250" stroke="#000" stroke-opacity=".18" stroke-width="2"/>`;
}
function drawShorts(it){
  const {a,b,p}=kitLook(it),q=p%6;let pat='';
  if(p===99)pat=`<path d="M100 300h100v20H100z" fill="${b}"/><path d="M108 246h84" stroke="${b}" stroke-width="5"/>`;
  else if(q===1)pat=`<path d="M111 238 105 318M189 238 195 318" stroke="${b}" stroke-width="9"/>`;
  else if(q===2)pat=`<path d="M100 304h100v16H100z" fill="${b}"/>`;
  else if(q===3)pat=`<path d="M108 238 100 320 124 320ZM192 238 200 320 176 320Z" fill="${b}"/>`;
  else if(q===4)pat=`<path d="M100 320 150 262 200 320Z" fill="${b}"/>`;
  else if(q===5)pat=`<path d="M113 238 108 318M119 238 115 318M187 238 192 318M181 238 185 318" stroke="${b}" stroke-width="2.6"/>`;
  return `<path d="${P_SHORTS}" fill="${a}"/><g clip-path="url(#kc-sp)">${pat}</g><path d="M108 242h84" stroke="${q?'#000':b}" stroke-opacity="${q?.3:1}" stroke-width="7"/><path d="${P_SHORTS}" fill="url(#k-sh)"/><path d="M150 272v-26" stroke="#000" stroke-opacity=".22" stroke-width="2"/>`;
}
function drawSocks(it){
  const {a,b,p}=kitLook(it),q=p%5;let pat='';
  if(p===99)pat=`<rect x="108" y="360" width="84" height="16" fill="${b}"/><rect x="108" y="384" width="84" height="4" fill="${b}"/><rect x="108" y="438" width="84" height="18" fill="${b}"/>`;
  else if(q===0)pat=`<rect x="108" y="360" width="84" height="15" fill="${b}"/>`;
  else if(q===1)pat=[378,400,422].map(y=>`<rect x="108" y="${y}" width="84" height="10" fill="${b}"/>`).join('');
  else if(q===2)pat=`<rect x="108" y="416" width="84" height="40" fill="${b}"/>`;
  else if(q===3)pat=`<rect x="108" y="364" width="84" height="5" fill="${b}"/><rect x="108" y="374" width="84" height="5" fill="${b}"/>`;
  else pat=`<rect x="128" y="360" width="7" height="96" fill="${b}"/><rect x="165" y="360" width="7" height="96" fill="${b}"/>`;
  return `<path d="${P_SOCKL}${P_SOCKR}" fill="${a}"/><g clip-path="url(#kc-ge)">${pat}</g><path d="${P_SOCKL}${P_SOCKR}" fill="url(#k-sh2)"/>`;
}
function drawBoots(it){
  const {a,b,p}=kitLook(it),q=p%6;let pat='';
  if(p===99)pat=`<rect x="104" y="448" width="92" height="10" fill="${b}"/><path d="M118 462l14 10M182 462l-14 10" stroke="${b}" stroke-width="4"/>`;
  else if(q===1)pat=`<rect x="104" y="472" width="92" height="14" fill="${b}"/>`;
  else if(q===2)pat=`<rect x="104" y="458" width="92" height="8" fill="${b}"/>`;
  else if(q===3)pat=`<rect x="128" y="446" width="44" height="42" fill="${b}"/>`;
  else if(q===4)pat=`<path d="M122 450h14l-2 22h-10zM178 450h-14l2 22h10z" fill="${b}"/>`;
  else if(q===5)pat=`<rect x="104" y="448" width="92" height="7" fill="${b}"/><path d="M110 466 146 478M190 466 154 478" stroke="${b}" stroke-width="3"/>`;
  return `<path d="${P_BOOTL}${P_BOOTR}" fill="${a}"/><g clip-path="url(#kc-kr)">${pat}</g><path d="M122 456h14M123 462h13M124 468h11M178 456h-14M177 462h-13M176 468h-11" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/><path d="M110 484h36M190 484h-36" stroke="${q===0&&p!==99?b:'#0b0f0c'}" stroke-width="4"/><path d="M114 486v4M128 486v4M142 486v4M186 486v4M172 486v4M158 486v4" stroke="#cfd4d0" stroke-width="3"/><path d="${P_BOOTL}${P_BOOTR}" fill="url(#k-sh2)"/>`;
}
function drawBand(it){
  const {a,b,p}=kitLook(it),q=p%5;let pat='';
  if(p===99)pat=`<path d="M216 143l2.300 5.200 5.700.500-4.300 3.800 1.300 5.600-5-3-5 3 1.300-5.600-4.300-3.800 5.700-.500z" fill="${b}"/>`;
  else if(q===0)pat=`<path d="M200 156 232 147" stroke="${b}" stroke-width="5"/>`;
  else if(q===1)pat=`<path d="M210 145 213 163M220 142 223 160" stroke="${b}" stroke-width="4"/>`;
  else if(q===2)pat=`<path d="M200 151 231 143M201 162 233 153" stroke="${b}" stroke-width="2.6"/>`;
  else if(q===3)pat=`<path d="M208 148l6 6-4 8M217 146l6 6-4 8" fill="none" stroke="${b}" stroke-width="3"/>`;
  else pat=`<circle cx="216" cy="153" r="5.500" fill="${b}"/>`;
  return `<path d="${P_BAND}" fill="${a}"/><g clip-path="url(#kc-op)">${pat}</g><path d="${P_BAND}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/>`;
}
function drawBall(it){
  const {a,b,p}=kitLook(it),q=p%6,cx=250,cy=478;let pat;
  if(q===1)pat=`<path d="M250 460l5.300 11.800 12.900 1.300-9.700 8.600 2.800 12.700-11.300-6.600-11.300 6.600 2.800-12.700-9.700-8.600 12.900-1.300z" fill="${a}"/>`;
  else if(q===2)pat=`<rect x="222" y="468" width="56" height="9" fill="${a}"/><rect x="222" y="481" width="56" height="5" fill="${b}"/>`;
  else if(q===3)pat=`<path d="M250 454l12 18h-24zM232 492l6-18 12 16zM268 492l-6-18-12 16z" fill="${a}"/><path d="M238 474h24l-12 16z" fill="${b}"/>`;
  else if(q===4)pat=`<circle cx="250" cy="478" r="15" fill="none" stroke="${a}" stroke-width="6"/><circle cx="250" cy="478" r="5" fill="${b}"/>`;
  else if(q===5)pat=`<path d="M228 470q22-14 44 0M226 484q24 16 48 0" fill="none" stroke="${a}" stroke-width="6"/><path d="M250 454v48" stroke="${b}" stroke-width="3"/>`;
  else pat=`<path d="M250 466l11 8-4 13h-14l-4-13z" fill="${a}"/><path d="M250 466v-12M261 474l12-4M257 487l8 11M243 487l-8 11M239 474l-12-4" stroke="${a}" stroke-width="3"/>`;
  return `<circle cx="${cx}" cy="${cy}" r="24" fill="url(#k-ball)"/><g clip-path="url(#kc-pi)">${p===99?`<circle cx="250" cy="478" r="24" fill="${a}" fill-opacity=".35"/>`:''}${pat}</g><circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="#06100a" stroke-opacity=".6" stroke-width="2"/>`;
}
function pieceSvg(it){return ({ko:drawShirt,sp:drawShorts,ge:drawSocks,kr:drawBoots,op:drawBand,pi:drawBall})[kitKind(it)](it)}
const KIT_VB={ko:'62 88 176 168',sp:'98 234 104 88',ge:'106 356 88 104',kr:'104 444 48 50',op:'194 134 44 36',pi:'222 450 56 56'};
// Sprzęt ma gotowe grafiki w img/sprzet: miniatury do list (folder m) i warstwy założone na manekina (folder w).
function itemIcon(it,big){return `<img class="iico${big?' big':''}" src="img/sprzet/m/${it.id}.webp" alt="" width="144" height="144" loading="lazy" decoding="sync">`}
// Piłkarz w szatni. Ciało jest stałe, a na nim leżą warstwy założonego sprzętu
function bodyTop(SK1){return `  <path d="M100 106Q84 112 80 150L76 196 96 198 104 150ZM200 106Q216 112 220 150L224 196 204 198 196 150Z" fill="${SK1}"/>
  <path d="M76 196Q70 230 74 262L90 262Q96 230 96 198ZM224 196Q230 230 226 262L210 262Q204 230 204 198Z" fill="${SK1}"/>
  <ellipse cx="82" cy="276" rx="10" ry="14" fill="${SK1}"/><ellipse cx="218" cy="276" rx="10" ry="14" fill="${SK1}"/>
  <path d="M100 104Q150 92 200 104L192 170Q188 210 188 240L112 240Q112 210 108 170Z" fill="${SK1}"/>
  <path d="M128 150q22 10 44 0M150 150v60" fill="none" stroke="#7a5238" stroke-opacity=".35" stroke-width="2"/>
  <rect x="138" y="72" width="24" height="32" rx="6" fill="#b17e59"/>
  <ellipse cx="124" cy="54" rx="5" ry="8" fill="#c08a63"/><ellipse cx="176" cy="54" rx="5" ry="8" fill="#c08a63"/>
  <ellipse cx="150" cy="50" rx="25" ry="30" fill="${SK1}"/>
  <path d="M124 48Q121 15 150 14Q179 15 176 48Q172 31 150 28Q128 31 124 48Z" fill="#231811"/>
  <path d="M135 44h11M154 44h11" stroke="#231811" stroke-width="2.600" stroke-linecap="round"/><ellipse cx="140.500" cy="51" rx="2.600" ry="2" fill="#1c130d"/><ellipse cx="159.500" cy="51" rx="2.600" ry="2" fill="#1c130d"/>
  <path d="M150 53v9q0 3-4 3" fill="none" stroke="#8a5a40" stroke-width="1.800" stroke-linecap="round"/><path d="M142 70q8 3 16 0" fill="none" stroke="#7d4a3a" stroke-width="2.200" stroke-linecap="round"/>`}
// Barwy krajów na kartach legend
const NKIT={PL:['#f2f2f2','#d4213d',7],BR:['#f4d35e','#1f7a3a',11],IT:['#1f55b5','#f2f2f2',11],ES:['#b8202a','#f2c230',11],DE:['#f2f2f2','#1c1c1c',9],AR:['#f2f2f2','#74acdf',1],FR:['#1f3a8a','#d4213d',9]};
const rarTag=c=>c.r?` <span class="tag rar r${c.r}">${RAR_N[c.r]}</span>`:'';
// Karta legendy: rysowany piłkarz przypisany do numeru karty (img/legendy/N.webp, mniejszy Ns.webp). To wymyślone postacie, nie podobizny.
function kcFig(c,big){return c.fig||`<img class="lgfig" src="img/legendy/${c.no}${big?'':'s'}.webp?v=3" alt="" loading="lazy" decoding="sync">`}
// Karta legendy: portret, cztery statystyki (te same, które liczą się w pojedynkach), nazwisko. Kropki to poziomy ulepszenia: pełne masz, puste możesz jeszcze zdobyć.
// o.l: poziom (domyślnie z kolekcji gracza), o.st: statystyka, która liczy się w tej rundzie, o.pic: sama karta bez przycisku
const KD_SA=['ATA','OBR','TEC','SZY'];
function kdLv(id){return Math.min(kdMaxLv(id),Math.max(0,Math.floor(+((S&&S.cl)||{})[id]||0)))}
function kCard(c,own,o){
  o=o||{};const nm=own?esc(c.n):'Nieznana legenda',cls=`kc r${c.r}${own?'':' none'}${o.big?' big':''} tp`,l=o.l!=null?o.l:kdLv(c.id),mx=kdMaxLv(c.id),S4=kdStats(c.id,l),len=(own?c.n:'?').length,
    inner=`<span class="kcf"><span class="kca">${kcFig(c,o.big)}</span><i class="kcn num">${c.no}</i>${own&&mx?`<i class="kcl" role="img" aria-label="poziom ${l} z ${mx}">${Array.from({length:mx},(_,i)=>`<u${i<l?' class="on"':''}></u>`).join('')}</i>`:''}${o.n>1?`<i class="kcx num">×${o.n}</i>`:''}<span class="kcs">${S4.map((v,i)=>`<span${o.st===i?' class="on"':''}><b class="num">${own?v:'?'}</b><small>${o.big?KD_SN[KD_ST[i]]:KD_SA[i]}</small></span>`).join('')}</span><span class="kcp">${flag(c.nat)}<b>${own?esc(c.n):'?'}</b></span></span>`;
  const nk=NKIT[c.nat]||NKIT.PL,stl=`--n1:${nk[0]};--n2:${nk[1]};--tp:url(img/karty/k${c.r}${o.big?'':'s'}.webp?v=2);--kn:${Math.min(8.4,Math.round(1500/Math.max(8,len))/10*.98).toFixed(1)}`;
  if(o.pic)return `<span class="${cls}" style="${stl}">${inner}</span>`;
  return o.big?`<div class="${cls}" style="${stl}">${inner}</div>`:`<button type="button" class="${cls}" style="${stl}" data-act="card" data-id="${c.id}" aria-pressed="${!!o.sel}" aria-label="Karta ${c.no}: ${nm}, ${RAR_N[c.r]}${own?', '+S4.map((v,i)=>KD_SN[KD_ST[i]]+' '+v).join(', ')+(o.n>1?', sztuk: '+o.n:''):', brak w kolekcji'}">${inner}</button>`}
// Kolekcja jako galeria kart: z lewej wszystkie karty, z prawej wybrana w dużym rozmiarze
function kGallery(has,cnt,sel,foot,only){
  const list=only||CARDS,co=COLS[sel.col],own=has(sel);
  return `<div class="kview"><div class="kgal">${list.length?list.map(c=>kCard(c,has(c),{n:cnt(c),sel:c.id===sel.id})).join(''):'<p class="empty">Nie ma tu żadnej karty.</p>'}</div>
  <aside class="kside">${kCard(sel,own,{big:1})}<dl class="ls"><div><dt>Rzadkość</dt><dd class="rart r${sel.r}">${RAR_N[sel.r]}</dd></div><div><dt>Pozycja</dt><dd>${co.p}</dd></div>${own?`<div><dt>Poziom</dt><dd>${kdLv(sel.id)} z ${kdMaxLv(sel.id)}</dd></div><div><dt>Występy i gole</dt><dd class="num">${sel.m} i ${sel.g}</dd></div><div><dt>Trenuje</dt><dd>${SK[sel.sk]}</dd></div>`:''}</dl><p class="pc">${foot(sel,own)}</p></aside></div>`}
let kFlt='a',kGrp='',kdKey='',kdScr='';
let starSk='';
const CLOOK={c1:{l:{a:'#2f3a46',b:'#93d97d',p:7,v:0}},c2:{l:{a:'#7a1f1f',b:'#f2f2f2',p:5,v:0},pre:'<path d="M121 44Q114 104 126 118L174 118Q186 104 179 44Q176 10 150 10Q124 10 121 44Z" fill="#3a2516"/>'},c3:{l:{a:'#101a3a',b:'#f2d16b',p:9,v:1},post:'<path d="M124 48Q121 15 150 14Q179 15 176 48Q172 31 150 28Q128 31 124 48Z" fill="#c2c2b8"/>'}};
function coachSvg(id){const c=CLOOK[id]||CLOOK.c1;return `<svg class="lgsvg" viewBox="46 6 208 214" aria-hidden="true">${c.pre||''}${bodyTop('url(#k-skin)')}${c.post||''}${drawShirt(null,c.l)}</svg>`}
// Manekin w szatni. Układ 920 × 1800 (zdjęcie manekina 887 × 1774 od lewego górnego rogu). Każdy przedmiot ma gotową warstwę „założoną”
// w img/sprzet/w, przyciętą do stałej ramki swojego rodzaju. Kolejność od spodu: getry, korki, spodenki, koszulka, opaska, piłka.
// Opaska ma dwie wersje: na gołym ramieniu (id) i na rękawie koszulki (r_id).
const MQ_W=920,MQ_H=1800,MQ_BOX={ko:[169,255,709,878],sp:[239,786,635,1146],ge:[237,1223,643,1629],kr:[209,1596,671,1772],op:[587,443,698,541],pi:[676,1547,890,1763],or:[588,425,708,507]};
// Szatnia za manekinem: grafika właściciela, kwadrat przycinany po bokach, podłoga zaczyna się na 79% wysokości
const SZ_BG='img/sprzet/szatnia.webp?v=1',SZ_MN='img/sprzet/manekin.webp';
function lockerBg(){return '<img class="szbg" src="'+SZ_BG+'" alt="" decoding="sync" draggable="false">'}
// Szatnia i postać pokazują się razem, a nie po kawałku. szWarm pobiera tło, manekina i założony sprzęt zaraz po wejściu do gry i trzyma je w pamięci,
// szScene przy odświeżeniu zostawia gotową scenę, a gdy brakuje obrazków, odsłania ją dopiero w całości (najpóźniej po 8 sekundach).
const SZIMG={};let szKey='';
function szWarm(){
  if(!S||!S.items)return;const k=SLOT.map(x=>S.items[x]||'').concat(S.fig||0,skOn()).join('|');if(k===szKey)return;szKey=k;
  const t=document.createElement('template');t.innerHTML=lockerBg()+mannequin(null,'',skOn());
  for(const i of t.content.querySelectorAll('img')){const u=i.getAttribute('src');if(SZIMG[u])continue;const m=SZIMG[u]=new Image();m.src=u;if(m.decode)m.decode().catch(()=>{delete SZIMG[u]})}
}
// Obrazki na ekranie pokazują się razem, a nie jeden po drugim. imWait zaraz po narysowaniu ekranu chowa te, których jeszcze nie ma, i odsłania je wspólnie,
// gdy przyjdą wszystkie widoczne (najpóźniej po 1,5 sekundy). Karta to dwa obrazki, szablon i postać: zawsze odsłania się w całości.
// imWarm pobiera w tle najczęstsze obrazki gry (img/lista.json, robi ją build/imgs_ui.py), więc kolejne ekrany otwierają się już gotowe.
const IMG={};let imEnd=0,imW=0;
function imGet(u){if(IMG[u])return IMG[u];const i=new Image(),e=IMG[u]={i,ok:false};e.p=new Promise(r=>{i.onload=()=>{e.ok=true;r()};i.onerror=()=>{e.ok=true;delete IMG[u];r()}});i.src=u;if(i.complete&&i.naturalWidth)e.ok=true;return e}
// Zdjęcia pod kafelkami: wszystkie pobierają się zaraz po wejściu do gry i zostają w pamięci. Dopóki brakuje zdjęcia do otwieranego ekranu,
// kafelki są ciemne (klasa kfw), a potem zdjęcia i ikony odsłaniają się razem.
const KFOTO=['mecz/tlo-gol.webp',...['um-atak','um-skutecznosc','um-strzaly','um-celnosc','um-szybkosc','um-kondycja','um-obrona','um-podania','um-dosrodkowania','tr-oboz','tr-dzis','ms-akcja','ms-lab','ms-praca','ms-karne','ms-pojedynek','miasto-gora','kl-klub','kl-taktyka','kl-stadion','kl-budowa','kl-finanse','kl-kibice','pu-mistrzow','pu-europejski','pu-swiata.webp?v=3','pas-typer-c','pas-zadania-c','pas-talent-c','pas-trening-c','pas-sparing-c','pas-sklep-c',innerWidth<=700?'droga-m':'droga'].map(x=>'tla/'+(x.includes('.')?x:x+'.webp')),'tla/miasto-kafel.webp?v=2','start/b-ogolny.webp','start/b-rozgrywki-ligowe.webp','start/b-wspolny-klub.webp','start/il-karty-legend.webp','start/il-mecz-na-zywo.webp','start/il-taktyka.webp','start/il-transfer.webp','start/il-trening.webp','tla/ciemne.webp?v=2','tla/k-boisko.webp?v=1','tla/k-bramka.webp?v=1','tla/k-klub.webp?v=1','tla/k-miasto.webp?v=1','tla/k-murawa.webp?v=1','tla/k-noc.webp?v=1','tla/k-trybuny.webp?v=1'],KFS='.hb,.sktile,.tcamp,.city .tile,.kpb .panel,.kpb .trday';let kfW=0;
// Zasada wyglądu: zdjęcie ma jedno okno na zakładkę, pierwsze od góry (klasa hb). Reszta jest lekko przezroczysta i widać przez nią stadion.
// Toplisty, czat, karty i kafle Miasta nie mają takiego okna. Wysoka lista na górze też zostaje bez zdjęcia.
function heroMark(){
  const v=$('#view');if(!v||v.querySelector('.mpitch,.mpct')||tab==='statystyki'||tab==='toplisty'||tab==='czat'||(tab==='miasto'&&(!cityTab||cityTab==='karty')))return;
  const hd=v.querySelector('.trday.trhd'); // baner pucharu ma pierwszeństwo przed okienkami nad nim
  for(const e of v.querySelectorAll('.panel:not(.pfsz),.trday,.dcard')){if(e.matches('.dcard'))break;if(hd&&e!==hd||e.matches('.tcamp')||e.parentNode.closest('.panel,.trday,.fsb'))continue;const h=e.offsetHeight;if(h<84)continue;if(h<=(innerWidth<=700?680:460)&&!e.matches('.clov')&&tab!=='kariera'&&!(tab==='klub'&&clubTab==='hi'))e.classList.add('hb');heroBar(e);break}
}
// Pasek z nazwą dla pierwszego okna, które go nie ma (np. okno z herbem klubu). Taki sam tytuł w środku okna już się nie powtarza.
function heroT(){
  if(tab==='miasto'){const c=CITY.find(x=>x[0]===cityTab);return cityTab==='gwiazdy'?'Następny rywal':cityTab==='fabryka'?'Fabryka łatek':cityTab==='dom'?'Dom i majątek':c?c[1]:''}
  if(tab==='klub')return {g:'Klub',sk:'Skład i taktyka',s:'Stadion',bd:'Budynki klubowe',mt:'Materiały',fi:'Budżet klubu',rz:'Rozwój drużyny',hi:'Historia',pr:'Prośby',kk:'Karty klubowe'}[clubTab]||'';
  return {kariera:'Kariera',osiagniecia:'Zadania',kalendarz:'Kalendarz',poczta:'Poczta',typer:'Typer',zapros:'Zaproszenia',mecz:'Sparing'}[tab]||'';
}
function heroBar(e){
  const f=e.firstElementChild,n=heroT();if(!n||!f||e.matches('.srh')||e.querySelector(':scope>h2,:scope>h3,:scope>.tdh,:scope>.in>.tdh:first-child,:scope>.xmht'))return;
  const pn=e.matches('.panel'),b=document.createElement(pn?'h2':'div');if(pn)b.textContent=n;else{b.className='tdh';const x=document.createElement('b');x.textContent=n;b.append(x)}b.classList.add('tytw');e.prepend(b);
  const d=e.querySelector('.jobh h2');if(d&&d.textContent.trim().toLowerCase()===n.toLowerCase())d.classList.add('hdup');
}
function kfWarm(){if(kfW||(navigator.webdriver&&!self.IMT))return;kfW=1;const c=navigator.connection;if(c&&c.saveData)return;for(const u of KFOTO)imGet('img/'+u)}
function kfNeed(v){const o=new Map(),H=innerHeight;for(const e of v.querySelectorAll(KFS)){const b=e.getBoundingClientRect();if(!b.width||b.top>H||b.bottom<0)continue;const c=getComputedStyle(e),m=((e.matches('.tile')&&c.getPropertyValue('--tp'))||c.getPropertyValue('--ph')).match(/img\/[^)"']+/);if(m&&!o.has(m[0])){const g=imGet(m[0]);if(!g.ok)o.set(m[0],g.p)}}return [...o.values()]}
function imWait(){
  const v=$('#view');if(!v)return;v.classList.remove('kfw');const F=kfNeed(v),M=new Map(),add=(el,q)=>{const k=el.closest('.kc')||el,a=M.get(k);if(a)a.push(q);else M.set(k,[q])};
  for(const i of v.querySelectorAll('img')){if(i.complete||i.closest('.lock-scene,#chatlist'))continue;add(i,new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})}))}
  for(const e of v.querySelectorAll('[style*="url(img/"]')){if(!e.closest('.kc')&&e.textContent.trim())continue;/* napis na grafice nie czeka na tło */const m=e.getAttribute('style').match(/url\((img\/[^)]+)\)/),g=m&&imGet(m[1]);if(g&&!g.ok)add(e,g.p)}
  if(!M.size&&!F.length)return;const t=Date.now();if(t>imEnd+600)imEnd=t+1500;if(t>=imEnd)return;if(F.length)v.classList.add('kfw');
  const vis=[],H=innerHeight;
  for(const [k,a] of M){const r=k.getBoundingClientRect();if(r.width&&r.top<H&&r.bottom>0){vis.push([k,a]);k.classList.add('iw')}else if(k.classList.contains('kc')){k.classList.add('iw');Promise.all(a).then(()=>k.classList.remove('iw'))}}
  if(!vis.length&&!F.length)return;let d=0;const n=v._kf=(v._kf||0)+1,end=()=>{if(d)return;d=1;if(v._kf===n)v.classList.remove('kfw');for(const [k] of vis)k.classList.remove('iw')};
  Promise.all(vis.map(x=>Promise.all(x[1])).concat(F)).then(end);setTimeout(end,imEnd-t);
}
// Sprzęt: okienka (m) i warstwy na postaci (w). Po wejściu do gry pobieramy to, co gracz ma i co kupi niedługo, a po wejściu do Szatni resztę sklepu,
// dzięki czemu założenie, zdjęcie i przeglądanie półek nie czeka na obrazki.
let itW=0;
function itWarm(all){
  if(!S||itW>=(all?2:1)||(navigator.webdriver&&!self.IMT))return;itW=all?2:1;const c=navigator.connection;if(c&&(c.saveData||(c.effectiveType&&c.effectiveType!=='4g')))return;
  const M=id=>'img/sprzet/m/'+id+'.webp',W=id=>'img/sprzet/w/'+id+'.webp',own=[...new Set([...SLOT.map(x=>S.items[x]),...(S.inv||[])].filter(id=>ITEM[id]))],t0=TIERS.filter(q=>q<=um()).length-1,q=[...own.map(M)];
  for(const it of ITEMS)if(it.t<99&&(all||Math.abs(it.t-t0)<=2))q.push(M(it.id));if(all)for(const id of own){q.push(W(id));if(ITEM[id].slot==='Opaska')q.push('img/sprzet/w/r_'+id+'.webp')}
  let n=0;const go=()=>{if(n>=q.length||!S)return;const e=imGet(q[n++]);if(e.ok)go();else e.p.then(go)};for(let k=0;k<4;k++)go();
}
function imWarm(){
  if(imW||!S||(navigator.webdriver&&!self.IMT))return;imW=1;const c=navigator.connection;if(c&&(c.saveData||(c.effectiveType&&c.effectiveType!=='4g')))return;
  setTimeout(()=>fetch('img/lista.json').then(r=>r.ok?r.json():[]).then(L=>{if(!Array.isArray(L))return;const phone=innerWidth<=700,q=L.filter(x=>typeof x[0]==='string'&&(x[1]===2||(x[1]===1)===phone)).map(x=>'img/'+x[0]);let n=0;const go=()=>{if(n>=q.length||!S)return;const e=imGet(q[n++]);if(e.ok)go();else e.p.then(go)};itWarm();for(let k=0;k<4;k++)go()}).catch(()=>{}),2500);
}
function szScene(old){
  document.querySelectorAll('#view .lock-scene').forEach((n,k)=>{
    const h=n.outerHTML,o=old[k];if(o&&o._h===h){n.replaceWith(o);return}n._h=h;
    const L=[...n.querySelectorAll('.szbg,.mnq img,.gvs img')].filter(i=>!(i.complete&&i.naturalWidth));for(const i of L)i.loading='eager';if(!L.length||(o&&L.length<3))return;
    n.classList.add('scw');let d=0;const end=()=>{if(!d){d=1;n.classList.remove('scw')}};
    Promise.all(L.map(i=>i.decode?i.decode().catch(()=>{}):0)).then(end);setTimeout(end,8000)});
}
// Skiny: cały strój postaci na jednej grafice (img/skiny, ten sam kadr co manekin). Zmieniają tylko wygląd, sprzęt dalej dodaje um.
// Zdobyte są w S.skn, założony w S.skin, postać w S.fig (pilnuje serwer). Każdy strój ma osobną grafikę dla każdej z pięciu postaci
const SKINY=[{id:'pionier',n:'Pionier',d:'Dla tych, którzy grają od sezonu 1. Później nie da się go zdobyć ani kupić.',do:'9 stycznia 2027',z:'Za trzy zadania w sezonie 1. Później nie da się go zdobyć ani kupić.'},
  {id:'xi',n:'Drużyna sezonu',tw:1,d:'Dla jedenastu najlepszych graczy sezonu.',z:'Dla jedenastu najlepszych graczy sezonu we wszystkich ligach. Nie da się go kupić ani zdobyć inaczej.',det:['Wyszywany herb','Haft XI z laurem','Ręcznie szyte korki']}];
const FIGS=['Szatyn','Blondyn','Krótkie czarne włosy','Kręcone włosy i broda','Proste czarne włosy'];
const figSrc=f=>f>0&&f<FIG_N?'img/postac/p'+f+'.webp?v=2':SZ_MN,skSrc=(id,f)=>'img/skiny/'+id+(f>0&&f<FIG_N?'-'+f:'')+'.webp?v=4',figOk=f=>Number.isInteger(f)&&f>0&&f<FIG_N?f:0;
const figPick=(on,act)=>`<div class="fgs" role="group" aria-label="Wygląd zawodnika">${FIGS.map((n,i)=>act?`<button type="button" data-act="${act}" data-id="${i}" aria-pressed="${on===i}" aria-label="${n}" title="${n}"><img src="img/postac/t${i}.webp?v=2" alt="" width="176" height="176"></button>`:`<label title="${n}"><input type="radio" name="fig" value="${i}" aria-label="${n}"${on===i?' checked':''}><img src="img/postac/t${i}.webp?v=2" alt="" width="176" height="176"></label>`).join('')}</div>`;
function figView(){return `<section class="trday fgv" aria-label="Wygląd"><div class="tdh"><b>Wygląd</b><span>nie wpływa na grę</span></div>${figPick(figOk(S.fig),'fig')}</section>`}
function skOn(){return skHas(S.skin)?S.skin:''}
// Zadania na skina Pionier: do końca sezonu 1, licznik prowadzi serwer (S.pio)
function pioN(){return PIO.filter((x,i)=>pioV(i)>=x.t).length}
function pioEnd(){const n=cardSeasonNext(),d=new Date(Date.UTC(n.y,n.m-1,n.d-1));return d.toLocaleDateString('pl-PL',{day:'numeric',month:'long',timeZone:'UTC'})}
const skDay=t=>+t>0?new Date(+t).toLocaleDateString('pl-PL',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Warsaw'}):'';
// Kolekcja skinów: koszulka w ramie z tabliczką jak w gablocie kolekcjonera. Numer zdobywcy i liczba posiadaczy liczą się z rankingu graczy (pub.ss)
function skRank(id,t){
  if(!TOP||!Array.isArray(TOP.rows))return [0,0];const A=TOP.rows.map(r=>(Array.isArray(r.ss)?r.ss:[]).find(e=>Array.isArray(e)&&e[0]===id)).filter(Boolean);
  return [+t>0?A.filter(e=>+e[1]>0&&+e[1]<+t).length+1:0,A.length];
}
const SKDET=['Wyszywany herb','Haft sezonu','Ręcznie szyte korki'];
const skFrame=(x,a,b,off)=>`<div class="skr${off?' off':''}${x.tw?' tw':''}"><img src="img/skiny/${x.id}-g.webp?v=2" alt="Koszulka ze skina ${x.n} w gablocie" width="780" height="991"><p><b>${a}</b><span>${b}</span></p></div>`;
const skFree=n=>`<div class="skfr">${`<div><img src="img/skiny/gablota.webp?v=1" alt="" width="420" height="534" loading="lazy"></div>`.repeat(n)}</div>`;
function skItem(x,o){
  const [nr,n0]=skRank(x.id,o.t),n=o.has&&n0?Math.max(n0,nr):n0,d=skDay(o.t),r=(a,b)=>`<div><dt>${a}</dt><dd>${b}</dd></div>`;
  return `<article class="skf">${skFrame(x,x.n,o.has?(nr?'nr '+nr:'sezon 1'):'do zdobycia',!o.has)}
    <div class="sktx"><h3>${x.n}</h3><p>${x.z}</p>${o.has?`<dl>${d?r('Zdobyty',d):''}${nr?r('Kolejność',nr+'. zdobywca'):''}${n?r('W grze',pl(n,['gracz ma','graczy ma','graczy ma'])+' ten skin'):''}${x.do?r('Dostępny','tylko do '+x.do):''}</dl>`:o.extra||''}${o.act||''}</div><div class="skph">${(x.det||SKDET).map((k,i)=>`<figure><img src="img/skiny/${x.id}-d${i+1}.webp?v=2" alt="" width="504" height="680" loading="lazy"><figcaption>${k}</figcaption></figure>`).join('')}</div></article>`;
}
// Skiny na profilu: co gracz ma, za co i od kiedy. Kto nie ma żadnego, nie ma tej zakładki
function skProf(pr){
  const L=(Array.isArray(pr.ss)?pr.ss:[]).map(e=>Array.isArray(e)?[SKINY.find(x=>x.id===e[0]),e[1]]:[]).filter(e=>e[0]);if(!L.length)return '';
  const on=L.find(e=>e[0].id===pr.sn)||L[0];
  return `<div class="szg skpg"><section class="lock-scene szm skws" aria-label="${esc(pr.n)} w skinie ${on[0].n}">${lockerBg()}${mannequin({},'Piłkarz '+pr.n+' w skinie '+on[0].n,on[0].id,pr.fg)}</section><div class="skw1"><section class="trday skcol" aria-label="Kolekcja skinów"><div class="tdh"><b>Kolekcja skinów</b><span>${pl(L.length,['skin','skiny','skinów'])}${pr.sn===on[0].id?', '+on[0].n+' teraz na sobie':''}</span></div>${L.map(([x,t])=>skItem(x,{has:1,t})).join('')}</section></div></div>`;
}
function skView(){
  if(!TOP||Date.now()-topAt>300000)topFetch();
  const on=skOn(),L=SKINY.filter(x=>skHas(x.id)||x.id==='xi'||(x.id==='pionier'&&pioLive())),h=L.filter(x=>skHas(x.id)).length;
  return `<section class="trday skcol" id="skiny" aria-label="Kolekcja skinów"><div class="tdh"><b>Twoja kolekcja</b><span>${h?pl(h,['skin','skiny','skinów']):'jeszcze pusta'}</span></div>${L.map(x=>{const has=skHas(x.id);return skItem(x,{has,t:has?(S.skA||{})[x.id]:0,
      act:has?`<button type="button" class="btn${on===x.id?' ghost':''}" data-act="skin" data-id="${on===x.id?'':x.id}">${on===x.id?'Zdejmij skina':'Załóż skina'}</button>`:x.id==='xi'?`<div class="skbs"><button type="button" class="btn" data-act="xigo">Zobacz skład</button></div>`:'',
      extra:x.id==='xi'?xiSk():`<ul class="pio">${PIO.map((q,i)=>{const v=pioV(i),ok=v>=q.t;return `<li class="${ok?'ok':''}"><span>${q.n}</span><b class="num">${v} z ${q.t}</b><i class="bar"><i style="width:${Math.round(v/q.t*100)}%"></i></i></li>`}).join('')}</ul><p class="tdn">Masz czas do ${pioEnd()}. Koszulka wpadnie do kolekcji sama, po trzecim zadaniu.</p>`})}).join('')}${skFree(5)}<p class="tdn">Puste gabloty czekają na następne skiny. Skiny zdobywa się w grze i nie da się ich kupić. Zmieniają tylko wygląd, um ze sprzętu zostaje.</p></section>`;
}
function mannequin(IT,lab,sk,fg){fg=figOk(IT?fg:fg==null?S.fig:fg);
  const g=s=>ITEM[(IT||S.items)[s]],ko=g('Koszulka'),f=v=>Math.round(v*1000)/1000;
  const box=b=>`left:${f(b[0]/MQ_W*100)}%;top:${f(b[1]/MQ_H*100)}%;width:${f((b[2]-b[0])/MQ_W*100)}%;height:${f((b[3]-b[1])/MQ_H*100)}%`;
  const im=(it,k,pre)=>it?`<img src="img/sprzet/w/${pre||''}${it.id}.webp" alt="" decoding="sync" style="${box(MQ_BOX[k])}">`:'';
  if(SKINY.some(x=>x.id===sk))return `<div class="mnq" role="img" aria-label="${lab?esc(lab):'Twój piłkarz'}, skin ${SKINY.find(x=>x.id===sk).n}"><img src="${skSrc(sk,fg)}" alt="" decoding="sync" style="${box([0,0,887,1774])}">${im(g('Piłka'),'pi')}</div>`;
  return `<div class="mnq" role="img" aria-label="${lab?esc(lab):'Twój piłkarz w założonym sprzęcie'}"><img src="${figSrc(fg)}" alt="" decoding="sync" style="${box([0,0,887,1774])}">${im(g('Getry'),'ge')}${im(g('Korki'),'kr')}${im(g('Spodenki'),'sp')}${im(ko,'ko')}${ko?im(g('Opaska'),'or','r_'):im(g('Opaska'),'op')}${im(g('Piłka'),'pi')}</div>`;
}
// Wspólne definicje dla rysunków sprzętu: obrysy do przycinania wzorów, cienie i materiały. Wstawiane do strony raz
function kitDefs(){
  return `<svg id="kdefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <clipPath id="kc-ko"><path d="${P_SHIRT}"/></clipPath><clipPath id="kc-sp"><path d="${P_SHORTS}"/></clipPath><clipPath id="kc-ge"><path d="${P_SOCKL}${P_SOCKR}"/></clipPath><clipPath id="kc-kr"><path d="${P_BOOTL}${P_BOOTR}"/></clipPath><clipPath id="kc-op"><path d="${P_BAND}"/></clipPath><clipPath id="kc-pi"><circle cx="250" cy="478" r="24"/></clipPath>
  <linearGradient id="k-sh" x1="0" x2="1"><stop offset="0" stop-opacity=".4"/><stop offset=".3" stop-opacity="0"/><stop offset=".7" stop-opacity="0"/><stop offset="1" stop-opacity=".4"/></linearGradient>
  <linearGradient id="k-sh2" x1="0" x2="1"><stop offset="0" stop-opacity=".3"/><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".3"/></linearGradient>
  <linearGradient id="k-skin" x1="0" x2="1"><stop offset="0" stop-color="#a97752"/><stop offset=".45" stop-color="#dba783"/><stop offset="1" stop-color="#a5714d"/></linearGradient>
  <radialGradient id="k-ball" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b4bab6"/></radialGradient>
  <linearGradient id="k-lock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b4029"/><stop offset="1" stop-color="#0f2819"/></linearGradient>
  <linearGradient id="k-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232d27"/><stop offset="1" stop-color="#0b110e"/></linearGradient>
  <linearGradient id="k-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#94693c"/><stop offset="1" stop-color="#5c3f22"/></linearGradient>
  <radialGradient id="k-spot"><stop offset="0" stop-color="#eaf6e4" stop-opacity=".2"/><stop offset="1" stop-color="#eaf6e4" stop-opacity="0"/></radialGradient>
  </defs></svg>`;
}
document.body.insertAdjacentHTML('beforeend',kitDefs());
function vSzatnia(){
  ensureTrain();
  const tabs=`<nav class="toptabs sztb" aria-label="Szatnia">${[['s','Szatnia'],['k','Sklep']].map(x=>`<button type="button" data-act="sztab" data-id="${x[0]}" aria-pressed="${szTab===x[0]}">${x[1]}</button>`).join('')}</nav>`;
  if(szTab==='k')return `<div class="trv3">${tabs}<div class="cols">${shopPanel()}</div></div>`;
  const worn=SLOT.map(x=>ITEM[S.items[x]]).filter(Boolean),tot=worn.reduce((a,it)=>a+itemAmt(it),0),spare=S.inv.map(id=>ITEM[id]).filter(it=>it&&S.items[it.slot]!==it.id).sort((a,b)=>itemRank(b)-itemRank(a)),kinds=SLOT.filter(x=>spare.some(it=>it.slot===x));
  if(szFilter&&!kinds.includes(szFilter))szFilter='';
  const shown=spare.filter(it=>!szFilter||it.slot===szFilter),st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`,better=it=>{const w=ITEM[S.items[it.slot]];return !w||itemRank(it)>itemRank(w)};
  const old=gearOld(),oldB=old.reduce((a,it)=>{const g=gearBack(it);return {los:a.los+g.los,nici:a.nici+g.nici}},{los:0,nici:0}),gbT=g=>!g.nici?'nic, bo był za darmo':fmt(g.nici)+' nici'+(g.los?' i '+pl(g.los,LOS)+(g.los===1?' karty':' kart'):'');if(szAsk&&(szAsk==='*'?!old.length:!spare.some(it=>it.id===szAsk)))szAsk='';
  const cat=x=>(SHOP_CATS.find(c=>ITEM[c[0]+'_0'].slot===x)||SHOP_CATS[0])[0],kn=it=>it.x?it.n:'klasa '+TNAME[it.t].replace(/i?ej$/,'a'),sk=it=>{const k=itemSk(it);return k==='key'?'kluczowe um':k==='top'?SK[topKey()]:SK[k]};
  const pt=it=>{if(szAsk===it.id)return gearBack(it).nici?'+'+gbT(gearBack(it)):'nic nie odda, był za darmo';const q=!it.x&&ptOf(it.id);return kn(it)+(q?' · w tym łatka +'+fmt(ptB(q.t)):'')};
  const tile=(it,act,tag,cls,c)=>`<div class="sktile pttl shtl${cls}" style="--c:${c}"><b>${it.slot}${tag?`<span class="tag on">${tag}</span>`:''}</b><i aria-hidden="true">${itemIcon(it,1)}</i><span class="skl"><strong class="num">+${fmt(itemAmt(it))}</strong><em class="mst hi">${sk(it)}</em></span><span class="skw"><span class="szn">${pt(it)}</span></span><span class="skc">${act}</span></div>`;
  const empty=x=>`<div class="sktile pttl shtl off" style="--c:var(--line)"><b>${x}</b><i aria-hidden="true">${itemIcon(ITEM[cat(x)+'_0'],1)}</i><span class="skl"><strong class="szp">Puste miejsce</strong></span><span class="skw">${spare.some(it=>it.slot===x)?'masz coś w zapasie':'nic nie dodaje'}</span><span class="skc"><button type="button" class="skbt" data-act="szbuy" data-id="${cat(x)}">Do sklepu</button></span></div>`;
  return `<div class="trv3 szv">${tabs}<div class="szg"><section class="lock-scene szm" aria-label="Twój zawodnik">${lockerBg()}${mannequin(null,'',skOn())}</section>
  <div class="szt"><div class="sztt">${figView()}${kitBar()}<section class="trday" aria-label="Twój sprzęt"><div class="kst jobn dst gwn">${st('+'+fmt(tot),'um ze sprzętu')}${st(worn.length+' z '+SLOT.length,'założone')}${st(spare.length,'w zapasie')}</div></section></div>
  <div class="sktiles">${SLOT.map(x=>{const it=ITEM[S.items[x]];return it?tile(it,`<button type="button" class="skx" data-act="unwear" data-id="${x}">Zdejmij</button>`,'','','var(--gold)'):empty(x)}).join('')}</div></div></div>
  ${spare.length?`<div class="trmin szs"><section class="trday"><div class="tdh"><b>W zapasie</b><span>${spare.length}</span></div>${kinds.length>1?`<div class="subtabs" role="group" aria-label="Rodzaj przedmiotu">${[['','Wszystko']].concat(kinds.map(x=>[x,x])).map(f=>`<button type="button" data-act="szf" data-id="${f[0]}" aria-pressed="${szFilter===f[0]}">${f[1]}</button>`).join('')}</div>`:''}${old.length?`<div class="tdcamp"><span><b>${old.length===1?'Jeden przedmiot jest słabszy':'Słabsze od założonych: '+old.length}</b> ${szAsk==='*'?'znikną na stałe'+(oldB.nici?', a dostaniesz '+gbT(oldB):''):oldB.nici?'rozbierz i odzyskaj '+gbT(oldB):'rozbierz, żeby zrobić porządek. Były za darmo, więc nic nie oddadzą'}</span>${szAsk==='*'?'<button class="tdb" type="button" data-act="gearOut">Potwierdź</button><button class="tdb gh" type="button" data-act="szask" data-id="">Anuluj</button>':'<button class="tdb" type="button" data-act="szask" data-id="*">Rozbierz słabsze</button>'}</div>`:''}</section>
  <div class="sktiles">${shown.map(it=>{const up=better(it);return tile(it,szAsk===it.id?`<button type="button" class="skbt" data-act="gearOut" data-id="${it.id}">Potwierdź</button><button type="button" class="skx" data-act="szask" data-id="">Anuluj</button>`:`<button type="button" class="skbt" data-act="wear" data-id="${it.id}" aria-label="Załóż: ${it.n}">Załóż</button>${it.x?'':`<button type="button" class="skx" data-act="szask" data-id="${it.id}" aria-label="Rozbierz: ${it.n}">Rozbierz</button>`}`,up?'lepsze':'',up?' run':'','var(--accent)')}).join('')}</div></div>`:''}</div>`;
}
// Jedno zdanie pod nazwą miejsca na kaflu miasta.
const CITYD={praca:'Zamień energię na euro',dom:'Dom, samochód i samolot',sklep:'Koszulki, korki, piłki i reszta sprzętu',bank:'Odłóż pieniądze na lokatę',fabryka:'Szyj łatki do sprzętu',pojedynek:'Zmierz się z innym graczem',gwiazdy:'Rywale z najwyższej półki',karne:'Seria strzałów z jedenastu metrów',karty:'Losuj, zbieraj i graj z innymi',szpital:'Leczenie kontuzji',rynek:'Kup zawodników do swojego klubu',lab:'Ułóż najlepszy trening dnia',akcja:'Poprowadź atak i strzel gola'};
// Żółta kropka na kaflu: coś darmowego czeka na odebranie (losowania, strój na start, pełny magazyn fabryki)
function fabFull(){return now()-S.fab.at>=8*36e5}
function cityRdy(id){return id==='karty'?S.draws>0:id==='sklep'?!!kitBar():id==='fabryka'?fabFull():false}
function cityStatus(id){
  if(id==='rynek')return !S.club?'dla właścicieli klubów':MK&&MK.club?'transfery: '+(MK.mine||[]).length+' z '+MK.slots:'lista zmienia się codziennie';
  if(id==='praca')return S.shift?'W pracy, wypłata '+fmt(S.shift.pay)+' €':fmt(jobRate(JOBS[bestJob()]))+' € za punkt energii';
  if(id==='dom')return house().n+(S.car?' · '+car().n:'')+(S.plane?' · '+plane().n:'');
  if(id==='gwiazdy')return 'pokonane: '+starsWon()+' z '+STARS_N+' · dziś '+Math.max(0,STARS_DAY-(S.day.sd||0))+' z '+STARS_DAY;
  if(id==='skaut'){const n=QUESTS.filter(q=>{const l=S.quests[q.id]||0;return l<q.t.length&&q.v()>=q.t[l]}).length;return n?'zadania do odebrania: '+n:'lista zadań · wykonane: '+questDone()}
  if(id==='sklep')return 'masz: '+S.inv.length+' z '+ITEMS.filter(i=>!i.x).length;
  if(id==='bank')return fmt(bankBal())+' € na lokacie';
  if(id==='fabryka'){const P=S.pt,f=P?P.list.filter(p=>!p.on).length:0;return (P&&P.cur?'szyje się łatka':f?'wolne łatki: '+f:'łatki do sprzętu')+' · '+(fabFull()?'magazyn pełny, ':'')+fmt(fabStock())+' € do odbioru'}
  if(id==='pojedynek')return S.tf?'Pojedynek trwa, dokończ go':'z graczami: '+Math.max(0,PVP_DAY-(S.day.pvp||0))+' z '+PVP_DAY+' · sparing: '+Math.max(0,DUELS-(S.day.duels||0))+' z '+DUELS;
  if(id==='lab')return S.day.lab?'dziś: '+S.day.lab.pc+'% najlepszego planu':'nowy zestaw ćwiczeń czeka';
  if(id==='akcja'){const a=S.day.ak,l=AK_N-(a?a.n:0);return S.akA?'akcja w toku, dokończ ją':l>0?l+(l===5?' akcji':l===1?' akcja':' akcje')+' na dziś':'gole dziś: '+a.g+' z '+AK_N}
  if(id==='karne')return Math.max(0,PEN_MAX-(S.day.pen||0))+' strzałów na dziś';
  if(id==='karty'){const n=KD_DAY-(S.day.kd||0);return S.kd?'pojedynek w toku, dokończ go':(n>0?'pojedynki: '+n+' z '+KD_DAY:'masz: '+cardCount())+(S.draws?' · '+pl(S.draws,LOS):'')}
  return '';
}
function vMiasto(){
  ensureTrain();
  const back='<div class="seg span"><button class="btn ghost" data-act="cityBack">'+CHL+'Miasto</button></div>';
  if(cityTab==='praca')return workView(back);
  if(cityTab==='rynek')return vRynek(back);
  if(cityTab==='gwiazdy')return starsView(back);
  if(cityTab==='skaut'){cityTab=null;achTab='n';achCat='';goTab('osiagniecia');return vOsiagniecia()}
  if(cityTab==='dom')return propView(back);
  if(cityTab==='sklep')return `<div class="trv3">${back}<div class="cols">${shopPanel()}</div></div>`;
  if(cityTab==='bank')return bankView(back);
  if(cityTab==='fabryka')return fabView(back);
  if(cityTab==='pojedynek')return pvpView(back);
  if(cityTab==='lab'&&labOn())return labView(back);
  if(cityTab==='akcja')return akView(back);
  if(cityTab==='karne'||cityTab==='kasyno')return penView(back);
  if(cityTab==='karty'){
    const sel=CARDS.find(c=>c.id===cardSel)||CARDS[0],n=S.cards[sel.id]||0,co=COLS[sel.col];
    const dr=S.draws||0;
    const rr0=lastDraw[lastDraw.length-1],own=c=>S.cards[c.id]>0,row=(a,b)=>`<div><span>${a}</span><b class="num">${b}</b></div>`;
    const pL=`<div class="cols"><section class="panel jobm"><div class="in"><div class="tdh"><b>Losuj kartę</b><span>rzadka lub lepsza najpóźniej za ${pl(pityLeft(),LOS)}</span></div><div class="kst jobn">${clSt(fmt(dr),'Twoje losowania')}${rarOdds().map((p,r)=>`<div><b class="num rart r${r}">${(p*100).toFixed(p<.1?1:0).replace('.',',')}%</b><span>${RAR_N[r]}</span></div>`).join('')}</div>
    <div class="ptgo"><button class="tdb" type="button" data-act="draw" data-id="1" ${dr?'':'disabled'}>Losuj 1</button><button class="tdb" type="button" data-act="draw" data-id="5" ${dr>=5?'':'disabled'}>Losuj 5</button><button class="tdb gh" type="button" data-act="draw" data-id="${dr}" ${dr>1?'':'disabled'}>Losuj wszystkie</button></div>
    ${lastDraw.length?(()=>{const one=lastDraw.length===1,dk=lastDraw.map(x=>x.c.id).join(',')+'|'+cardCount()+'|'+(S.draws||0),an=dk!==kdKey;if(an)setTimeout(()=>{kdKey=dk},900);
      return `<div class="kdraw"><div class="kdr${one?' one':''}${an?' anim':''}">${lastDraw.map((x,i)=>`<div class="kdi" style="--i:${Math.min(i,12)}">${kCard(x.c,true,{big:one,n:S.cards[x.c.id]||1})}<span class="${x.isNew?'dok':'mkwhy'}">${x.isNew?'nowa':'powtórka'}</span></div>`).join('')}</div></div>`})():''}
    ${rr0?`<div class="tdcamp"><span><b>${rr0.c.n}</b> oddasz tę kartę i wylosujesz inną, raz na każdą wylosowaną</span>${rr0.rr?'<span class="mkwhy">już wymieniona</span>':`<button class="tdb gh" type="button" data-act="reroll">Losuj ponownie za ${eurK(rerollCost())}</button>`}</div>`:''}</div></section>
    <section class="panel jobx"><h2>Kup losowania</h2><div class="in"><p class="tdn">Dziś jeszcze ${buyLeft()} z ${buyMax()}. Cena rośnie razem z Twoimi zarobkami.</p><div class="ptgo"><button class="tdb gh" type="button" data-act="buyDraw" data-id="1" ${buyLeft()>=1?'':'disabled'}>1 za ${eurK(drawPrice(1))}</button><button class="tdb gh" type="button" data-act="buyDraw" data-id="5" ${buyLeft()>=5?'':'disabled'}>5 za ${eurK(drawPrice(5))}</button></div></div></section>
    <div class="span trmin">${clHow('Skąd brać losowania',`<div class="cpr">${row('Ukończony zwykły trening','szansa 2%')}${row('Trening ekspresowy','szansa 4%')}${row('Wygrana w pojedynku na triki','szansa '+(PT_LOT.filter(l=>l[1]==='c').reduce((a,l)=>a+l[0],0))+'%')}${row('Trzecia wygrana na triki w ciągu dnia','1 losowanie')}${row('Ranking tygodnia na triki','od 1 do 6 losowań')}${row('Wygrany sparing uliczny','szansa 5%')}${row('Co dziesiąta pokonana gwiazda','3 losowania')}${row('300 energii treningu w ciągu dnia','1 losowanie')}${row('Bonus za pełny trening (do wyboru)','2 losowania')}${row('Siódmy dzień logowania z rzędu','2 losowania')}${row('Część zadań','od 1 losowania')}${row('Pięć goli z rzutów karnych','1 losowanie')}${row('Drugi gol w dniu w Rozegraj akcję',pl(AK_W[2],LOS))}${row('Trzeci gol w dniu w Rozegraj akcję',pl(AK_W[3],LOS))}${row('Wygrana w pojedynku na karty','szansa '+(KD_LOT.filter(l=>l[1]==='c').reduce((a,l)=>a+l[0],0))+'%')}${row('Dywizja w pojedynkach na koniec sezonu','od '+KDV_RW[0].los+' do '+KDV_RW[4].los+' losowań')}${row('Mistrzostwo ligi','5 losowań')}${row('2. i 3. miejsce w lidze','2 losowania')}${row('Zdobycie pucharu kraju','5 losowań')}${row('Top tygodnia i Typer','od 2 do 12 losowań')}</div><p class="note">Najpóźniej co ${PITY}. losowanie daje kartę co najmniej rzadką. Kartę możesz też zużyć na trening z legendą w zakładce Trening.</p>`)}</div></div>`;
    const kf=COLS[kFlt]?kFlt:'a',kl=kf==='a'?CARDS:CARDS.filter(c=>c.col===kf);
    const pM=`<section class="trday"><div class="kst jobn dst">${clSt(CARDS.filter(own).length+' z '+CARDS.length,'Różne karty')}${RAR_N.map((nm,r)=>`<div><b class="num rart r${r}">${CARDS.filter(c=>c.r===r&&own(c)).length} z ${CARDS.filter(c=>c.r===r).length}</b><span>${nm}</span></div>`).join('')}</div></section>
    <section class="trday"><div class="subtabs qstc" role="group" aria-label="Kolekcja">${[['a','Wszystkie']].concat(Object.keys(COLS).map(k=>[k,COLS[k].n])).map(k=>`<button type="button" data-act="kflt" data-id="${k[0]}" aria-pressed="${kf===k[0]}">${k[1]}${k[0]==='a'?'':` <small class="num">${CARDS.filter(c=>c.col===k[0]&&own(c)).length}/${CARDS.filter(c=>c.col===k[0]).length}</small>`}</button>`).join('')}</div>
    ${kGallery(own,c=>S.cards[c.id]||0,kl.includes(sel)?sel:kl.find(own)||kl[0],(c,o)=>o?pl(S.cards[c.id]||0,['sztuka','sztuki','sztuk'])+kUpBtn(c):'Nie masz tej karty',kl)}</section>
    <div class="trmin">${clHow('Co oznaczają kolory i liczby','<p class="note">Cztery liczby to Atak, Obrona, Technika i Szybkość. Liczą się w pojedynkach na karty. Kropki pokazują poziom: złote już masz, puste możesz zdobyć za powtórki w zakładce Pojedynki, Talia.</p><p class="note">Kolor ramki i romby w rogu oznaczają rzadkość: szara to karta zwykła, niebieska rzadka, fioletowa epicka, złota legendarna. Karty nawiązują do legend piłki: imiona i nazwiska są celowo zmienione, a rysunek to umowny piłkarz w barwach kraju, nie podobizna.</p>')}</div>`;
    const kGs=[...new Set(SETS.map(x=>x.g))];if(!kGs.includes(kGrp))kGrp=kGs[0];
    const ksN=cardSeasonNext(),ksD=ksN.d+' '+['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'][ksN.m-1],ksOk=x=>!setMissing(x).length&&!setUsed(x);
    const pK=`<section class="trday"><div class="tdh"><b>Kolekcje</b><span>${SETS.filter(ksOk).length} z ${SETS.length} gotowych do wymiany</span></div><p class="tdn">Każdą kolekcję wymienisz <b>raz w sezonie</b>. Następny sezon od ${ksD}. Oddajesz po jednej sztuce każdej karty.</p><div class="subtabs qstc" role="group" aria-label="Grupa kolekcji">${kGs.map(g=>{const r=SETS.filter(x=>x.g===g&&ksOk(x)).length;return `<button type="button" data-act="kgrp" data-id="${esc(g)}" aria-pressed="${kGrp===g}">${g}${r?' <i class="trdot" role="img" aria-label="gotowe do wymiany"></i>':''}</button>`}).join('')}</div></section>
    <div class="kst2">${SETS.filter(x=>x.g===kGrp).map(x=>{const all=setCards(x),miss=setMissing(x),have=all.length-miss.length,used=setUsed(x);
      return `<section class="trday${used?' used':''}"><div class="kshd"><div><b>${x.n}</b><span>${x.d||pl(all.length,['karta','karty','kart'])}</span></div><div><b class="ksrw">${rewText(x)}</b><span>nagroda</span></div>${used?`<span class="mkwhy">wymieniony, ponownie od ${ksD}</span>`:`<button class="tdb" type="button" data-act="exchange" data-id="${x.id}" ${miss.length?'disabled':''}>${miss.length?'masz '+have+' z '+all.length:'Wymień'}</button>`}</div><div class="bar"><i style="width:${Math.round(100*have/Math.max(1,all.length))}%"></i></div>
      <div class="ksc">${all.map(c=>kCard(c,S.cards[c.id]>0,{n:S.cards[c.id]||0,sel:c.id===sel.id})).join('')}</div></section>`}).join('')}</div>
    <div class="trmin">${clHow('Zasady wymiany',`<p class="note">Każdy zestaw wymienisz raz w sezonie. Nowy sezon zaczyna się ${ksD} i wtedy wszystkie zestawy są znowu do wzięcia. Wymiana zabiera po jednej sztuce każdej karty z zestawu, więc powtórki warto trzymać.</p><p class="note">Karta rzadka liczy się za ${RAR_V[1]} zwykłe, epicka za ${RAR_V[2]}, legendarna za ${RAR_V[3]}. W nagrodach w um rzadka za ${RAR_U[1]}, epicka za ${RAR_U[2]}, legendarna za ${RAR_U[3]} zwykłych. Nagrody rosną razem z Tobą: um liczą się od Twojego treningu, a euro od stawki w najlepszej dostępnej pracy. Um trafiają do najważniejszej umiejętności Twojej pozycji.</p><p class="note">Klasy kart: oddajesz komplet jednej rzadkości. Rzadkie dają energię, epickie losowania, a cztery legendy um liczone tak wysoko jak w komplecie wszystkich kart. Zestawy pozycji i komplet wszystkich kart dają za pierwszym razem także sprzęt legendy. Nie da się go kupić i jest mocniejszy od wszystkiego ze sklepu, bo jego bonus to procent Twoich um łącznie.</p>`)}</div>`;
    const cxL=CX_MAX-(S.day.cx||0),pW=`<section class="trday kwym"><div class="tdh"><b>Wymień kartę</b><span>dziś jeszcze ${cxL} z ${CX_MAX}</span></div>${cardCount()?`<form class="msgf" id="cxform"><label for="f-cxc">Karta, którą oddajesz</label><select id="f-cxc">${CARDS.filter(c=>S.cards[c.id]>0).map(c=>`<option value="${c.id}">${cardLabel(c)} · ${c.n} · masz ${S.cards[c.id]}</option>`).join('')}</select><label for="f-cxr">Nagroda, tu podana za kartę zwykłą</label><select id="f-cxr">${Object.keys(SK).filter(k=>k!=='produkcja').map(k=>`<option value="${k}">${cxText(null,k)}</option>`).join('')}<option value="eur">${cxText(null,'eur')}</option><option value="en">${cxText(null,'en')}</option></select><button class="tdb" type="submit" ${cxL<1?'disabled':''}>Wymień</button></form>`:'<p class="tdn">Nie masz jeszcze żadnej karty.</p>'}<p class="tdn">Zebranie całej kolekcji opłaca się dużo bardziej.</p></section>
    <div class="trmin">${clHow('Ile warta jest rzadsza karta',`<p class="note">W euro i energii karta rzadka daje ${RAR_V[1]} razy więcej niż zwykła, epicka ${RAR_V[2]}, legendarna ${RAR_V[3]}. W um rzadka ${RAR_U[1]} razy, epicka ${RAR_U[2]}, legendarna ${RAR_U[3]} razy więcej.</p>`)}</div>`;
    const pG=`<section class="panel span"><h2>Giełda kart <span class="sub">nowe oferty codziennie o północy</span></h2><div class="in">
    <p class="note">Kolekcjonerzy z miasta wymieniają kartę za kartę tej samej rzadkości. Dwie oferty dziennie dają kartę o klasę rzadszą, ale z dopłatą. Raz dziennie trafia się też wymiana karty legendarnej na inną legendarną. Każdą ofertę można wykorzystać raz.</p>
    <div class="form"><label class="field">Szukam karty<select id="f-give"><option value="">Dowolna</option>${CARDS.map(c=>`<option value="${c.id}" ${fGive===c.id?'selected':''}>${cardLabel(c)}</option>`).join('')}</select></label><label class="field">Chcę oddać kartę<select id="f-want"><option value="">Dowolna</option>${CARDS.map(c=>`<option value="${c.id}" ${fWant===c.id?'selected':''}>${cardLabel(c)}</option>`).join('')}</select></label></div>
    ${(()=>{const done=S.day.trades||[],list=offers().filter(o=>(!fGive||o.g.id===fGive)&&(!fWant||o.w.id===fWant));return list.length?`<div class="tbl"><table class="t1 tt"><thead><tr><th>Kolekcjoner</th><th>Daje</th><th>Chce</th><th>Dopłata</th><th></th></tr></thead><tbody>${list.map(o=>{const have=S.cards[o.w.id]>0,used=done.includes(o.i);return `<tr><td><b>${o.who}</b></td><td class="num">${cardLabel(o.g)}</td><td class="num">${cardLabel(o.w)}<div class="note">${have?'masz '+S.cards[o.w.id]:'nie masz'}</div></td><td class="num">${o.fee?fmt(tradeFee()*o.fee)+' €':'brak'}</td><td>${used?'<span class="tag on">wymieniono</span>':`<button class="btn" data-act="trade" data-id="${o.i}" ${have?'':'disabled'}>Wymień</button>`}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="note">Dziś nikt nie ma takiej oferty. Zmień filtr albo zajrzyj jutro.</p>'})()}</div></section>`;
    const lastC=rr0,pA=`${lastC&&lastC.up?(()=>{const dk='up|'+lastC.c.id+'|'+cardCount()+'|'+(S.upN||0),an=dk!==kdKey;if(an){setTimeout(()=>{kdKey=dk},900);if(kdScr!==dk){kdScr=dk;setTimeout(()=>{const e=document.getElementById('kup');if(e&&e.scrollIntoView)e.scrollIntoView({block:'center',behavior:'smooth'})},80)}}
      return `<section class="trday"><div class="kdraw" id="kup"><div class="kdr one${an?' anim':''}"><div class="kdi" style="--i:0">${kCard(lastC.c,true,{big:1,n:S.cards[lastC.c.id]||1})}<span class="${lastC.isNew?'dok':'mkwhy'}">${lastC.isNew?'nowa w kolekcji':'powtórka'}</span></div></div></div></section>`})():''}
    <div class="trmin"><div class="dgrid clm3">${[0,1,2].map(r=>{const sp=spareCount(r),pool=CARDS.filter(c=>c.r===r+1);return `<div class="dcard clc kupc${sp>=UP_N?'':' off'}"><h3>${RAR_N[r]} na ${['rzadką','epicką','legendarną'][r]}</h3><div class="upic" aria-hidden="true"><span class="kstk">${Array.from({length:UP_N},(_,i)=>`<i class="kth${i<sp?' on':''}" style="--tp:url(img/karty/k${r}s.webp?v=2);--i:${i}"></i>`).join('')}</span><b>→</b><i class="kth big" style="--tp:url(img/karty/k${r+1}s.webp?v=2)"><em>?</em></i></div><div class="mknf"><div><b class="num">${sp} z ${UP_N}</b><em>powtórek</em><div class="bar"><i style="width:${Math.min(100,Math.round(100*sp/UP_N))}%"></i></div><span>losowa z ${pl(pool.length,KARTN)}, masz ${pool.filter(own).length}</span></div></div><div class="dfoot">${sp>=UP_N?`<button class="skbt" type="button" data-act="cardUp" data-id="${r}">Awansuj</button>`:`<span class="mkwhy">brakuje ${UP_N-sp}</span>`}</div></div>`}).join('')}</div>
    ${clHow('Jak działa awans kart',`<p class="note">Oddajesz ${UP_N} powtórki kart jednej rzadkości i dostajesz jedną losową kartę o klasę rzadszą. Idą tylko powtórki, więc ostatnia sztuka każdej karty zostaje w kolekcji. Od karty zwykłej do legendarnej potrzeba ${UP_N*UP_N*UP_N} powtórek kart zwykłych.</p>`)}</div>`;
    const ktabs=`<div class="jobbar">${back}<nav class="toptabs ptt5 ptt6" aria-label="Karty">${[['d','Pojedynki','Graj'],['m','Moje karty','Moje'],['l','Losuj','Losuj'],['a','Awans','Awans'],['k','Kolekcje','Zestawy'],['w','Wymiana','Wymiana']].map(t=>`<button type="button" data-act="kartab" data-id="${t[0]}" aria-pressed="${karTab===t[0]}"><span class="lbf">${t[1]}</span><span class="lbs">${t[2]}</span>${t[0]==='l'&&dr||t[0]==='d'&&S.kd||t[0]==='k'&&SETS.some(ksOk)?'<i class="trdot" role="img" aria-label="do użycia"></i>':''}</button>`).join('')}</nav></div>`;
    return `<div class="trv3 jobv karv">${ktabs}${karTab==='d'?kdView():({m:pM,l:pL,a:pA,k:pK,w:pW})[karTab]||pM}</div>`;
  }
  // Samo Miasto to same kafle, bez ramki i bez banera (decyzja właściciela). Szpital wróci na listę, gdy będzie gotowy.
  return `<div class="city cityx">${CITY.filter(c=>c[0]!=='szpital'&&(c[0]!=='lab'||labOn())).map(c=>`<button class="tile" data-act="city" data-id="${c[0]}" ${c[2]?'disabled':''}><i style="--ph:url(img/kafle/${c[0]}.webp?v=3)" aria-hidden="true"></i><b>${c[1]}${cityRdy(c[0])?'<i class="cdot" role="img" aria-label="coś do odebrania"></i>':''}</b><small>${CITYD[c[0]]||''}</small><span>${c[2]?'Wkrótce':cityStatus(c[0])}</span></button>`).join('')}</div>`;
}
// Liga: wspólne rozgrywki wszystkich graczy. Dane przychodzą z serwera, tabela liczy się z wyników.
let LG=null,lgAt=0,lgTry=0,lgTab='t',lgDay=-1,lgMine=false,lgOld=false,viaClub=false,lgSel='',MYN=null,LGX=null,cupTab='k',lgClubSel=0;
// Kadra klubu: 11 miejsc na boisku. Gracze (właściciel i przyjęci) zajmują miejsca na swoich pozycjach, resztę obsadza AI.
const LGNM={EN:[['James','Oliver','Harry','Jack','George','Noah','Leo','Oscar','Charlie','Henry'],['Ashby','Thorne','Whitlock','Marsh','Fenwick','Holloway','Radley','Stroud','Pemberton','Garrick','Wexford','Hale']],
ES:[['Mateo','Hugo','Pablo','Álvaro','Diego','Javier','Sergio','Marcos','Iván','Rubén'],['Almagro','Robledo','Cifuentes','Tejada','Oropesa','Villalba','Arjona','Zurita','Peralta','Montoro','Baeza','Lorca']],
IT:[['Luca','Marco','Matteo','Andrea','Davide','Simone','Paolo','Enrico','Fabio','Nicola']
,['Bellandi','Roveri','Santoro','Galdini','Marchetto','Tibaldi','Corsini','Varese','Lanzetta','Pedrini','Morandi','Fossati']],
DE:[['Lukas','Jonas','Felix','Maximilian','Niklas','Tobias','Florian','Moritz','Jan','Erik']
,['Brandner','Hollweg','Kesten','Wiegand','Röttger','Steinhoff','Albers','Lindqvist','Dornbusch','Fehring','Mertens','Vogler']],
FR:[['Louis','Hugo','Lucas','Théo','Mathis','Antoine','Julien','Clément','Maxime','Bastien'],['Delcourt','Marchais','Rousselot','Vannier','Beaumarchand','Laforge','Charpin','Desnoyer','Aubrac','Tissier','Malherbe','Cordier']]};
const LGPOS=['BR','OBR','OBR','OBR','OBR','POM','POM','POM','NAP','NAP','NAP'];
// Nazwiska zawodników AI. W kadrze klubu (jedenastka 0–10 i ławka 20–26) nazwisko się nie powtarza, w całej lidze nie ma dwóch zawodników
// o tym samym imieniu i nazwisku, a dwa kluby z jednej ligi mają najwyżej pięć wspólnych nazwisk, więc w meczu nie mylą się drużyny.
// Każde z 18 miejsc w kadrze ma cztery nazwiska do wyboru; wybór to prosta nad ciałem GF(4), stąd tak mało powtórek.
// Zawodnik z jedenastki, który trafił na ławkę (numery 30–40), zachowuje nazwisko.
const BOTN={PL:['Adam Bartek Cezary Damian Eryk Filip Grzegorz Hubert Igor Jakub Kamil Marcin Norbert Oskar Rafał Szymon Tomasz Wojtek','Zając Wrona Kruk Bąk Gil Kos Słowik Dzięcioł Borsuk Jeleń Sarna Ryś Żbik Kuna Bóbr Sowa Czapla Jastrząb Lis Wilk Baran Kozioł Kania Szpak Gawron Sikora Bocian Żuraw Kogut Karp Szczupak Okoń Sokół Jeż Łoś Tur Dąbek Jawor Lipka Kalina Głóg Brzoza Wierzba Sosna Jagoda Chmiel Kminek Jarząb Olcha Pokrzywa Rosa Mróz Wicher Zima Śnieg Potok Górka Dolina Łąka Polak Kamyk Skała Młynek Kowal Bednarz Cieśla Kołodziej Garncarz Tkacz Rybak Łuczak Strzelec'],EN:['James Oliver Harry Jack George Noah Leo Oscar Charlie Henry Arthur Freddie Thomas Edward Samuel Alfie','Ashby Thorne Whitlock Marsh Fenwick Holloway Radley Stroud Pemberton Garrick Wexford Hale Aldridge Barlow Birchall Blakeley Bramwell Brindle Burrell Calloway Chilton Colby Copley Cranshaw Dalby Denholm Draycott Eastwick Elmore Fairley Farnham Gatley Glenville Haddon Halstead Harcliffe Hartwell Hexham Hollis Ingham Kelham Kirkby Langdale Larkin Linford Lockley Maltby Marlowe Melford Milburn Norwell Oakley Ormond Paxton Penrose Prescott Ravenhill Redfern Rushton Selby Sherwin Stanhope Stockwell Tarleton Thackeray Tilbury Upton Wakeley Walden Westcott Wickham Yardley'],ES:['Mateo Hugo Pablo Álvaro Diego Javier Sergio Marcos Iván Rubén Adrián Gonzalo Nicolás Víctor Tomás Emilio','Almagro Robledo Cifuentes Tejada Oropesa Villalba Arjona Zurita Peralta Montoro Baeza Lorca Alarcón Albarrán Alcorta Almansa Aranda Arévalo Ballester Barranco Bermejo Bolaños Cabañas Calatrava Camacho Cárdenas Carmona Castaño Cazorla Cervera Cordero Cuenca Escalante Espinar Estévez Fontana Galindo Galera Granados Hermosa Hinojosa Jarana Jurado Lozoya Luque Madrigal Manzano Medrano Merino Mondragón Montalvo Morales Navarrete Olivares Ordóñez Osuna Palomar Pastrana Pedraza Quesada Quintero Redondo Requena Saavedra Salcedo Sandoval Segovia Solano Toledo Trujillo Utrera Valverde'],IT:['Luca Marco Matteo Andrea Davide Simone Paolo Enrico Fabio Nicola Giulio Pietro Stefano Tommaso Emanuele Riccardo','Bellandi Roveri Santoro Galdini Marchetto Tibaldi Corsini Varese Lanzetta Pedrini Morandi Fossati Albanesi Antonelli Baldini Barbieri Bassani Benvenuti Bernardi Boschi Brambilla Calvani Camerini Canali Carminati Casadei Castelli Cattaneo Ceccarelli Colombari Cortesi Damiani Donati Fabbri Falconi Fantini Ferraro Filippi Fiorentini Franchi Gallina Garavaglia Gatti Gentili Giordani Grassi Guidi Landini Leonardi Lombardi Mancuso Marchesi Mazzoni Melani Montanari Negrini Nobili Olivieri Orlandi Pagani Palmieri Parisi Pasquini Pellizzari Ravelli Ricciardi Rinaldi Sabatini Salvini Tedeschi Valentini Zanetta'],DE:['Lukas Jonas Felix Maximilian Niklas Tobias Florian Moritz Jan Erik Hannes Sebastian Matthias Philipp Anton Benedikt','Brandner Hollweg Kesten Wiegand Röttger Steinhoff Albers Lindqvist Dornbusch Fehring Mertens Vogler Achterberg Ahrens Baumgart Beckhaus Bergmann Bielefeld Böhme Brinkmann Burghardt Dahlmann Dietrich Ebeling Eichhorn Engelke Falkenberg Feldhaus Gerlach Giesecke Grothe Haberland Hagedorn Hartwig Heidkamp Hellwig Henning Hillebrand Holtmann Horstmann Jansen Kaltenbach Kirchner Klostermann Kohlhase Krause Kreutzer Landwehr Lehnhoff Lohmann Marquardt Meinhardt Neuberg Nordmann Oberland Ostermann Petersen Rademacher Reinhold Rosenau Sandkamp Schilling Seidel Sonntag Tiedemann Uhlmann Volkmann Wagenknecht Weidner Westphal Winkelmann Ziegler'],FR:['Louis Hugo Lucas Théo Mathis Antoine Julien Clément Maxime Bastien Romain Étienne Victor Adrien Gabriel Quentin','Delcourt Marchais Rousselot Vannier Beaumarchand Laforge Charpin Desnoyer Aubrac Tissier Malherbe Cordier Allard Arnoux Barbier Baudin Bellanger Berthelot Besson Blondel Bonnard Bouvier Brossard Caron Chabrol Chapuis Chartier Chauvin Collet Courtois Dauphin Deschanel Devaux Dubreuil Dufour Dupré Faucher Ferrand Fontaine Fournier Gaillard Garnier Gaudin Gautier Germain Guérin Guillot Hébert Jacquet Jourdan Lacombe Lambert Langlois Lebrun Leclerc Lefranc Legrand Lemaire Mallet Maréchal Mercier Meunier Morel Moulin Navarre Parmentier Perrin Picard Renaud Rivière Royer Vasseur']};for(const k in BOTN)BOTN[k]=BOTN[k].map(x=>x.split(' '));
function lgBot(lg,id,i){
  const N=BOTN[lg]||BOTN.PL,nf=N[0].length,nl=N[1].length;if(i>=30&&i<=40)i-=30;
  const j=i>=0&&i<=10?i:i>=20&&i<=26?i-9:-1;
  if(j>=0&&id>0){const c=id%16,q=(j+5*c)%18,v=(c>>2)^[[0,0,0,0],[0,1,2,3],[0,2,3,1],[0,3,1,2]][c&3][q&3],l=q+18*v;return N[0][(c+11*l+3)%nf]+' '+N[1][l]}
  let h=(Math.imul(id,73856093)^Math.imul(i+1,19349663))>>>0;h=(h^(h>>>13))>>>0;return N[0][h%nf]+' '+N[1][(h>>>8)%nl];
}
// Rozwój klubu komputera między sezonami: strzałka i opis w profilu klubu, pod spodem historia ostatnich sezonów
const DEVK={przelom:'sezon przełomowy',kryzys:'kryzys',wzrost:'wzrost',spadek:'spadek','bez zmian':'bez zmian',los:''};
function dvPct(p){p=+p||0;return (p>0?'+':p<0?'−':'')+Math.abs(p).toLocaleString('pl-PL',{minimumFractionDigits:1,maximumFractionDigits:1})+'%'}
function devTrend(v){const p=+v.p||0,up=p>=1.5,dn=p<=-1.5,k=DEVK[v.k]||'';return `<span class="dvt ${up?'up':dn?'dn':'eq'}"><i aria-hidden="true">${up?'▲':dn?'▼':'●'}</i> ${up?'rośnie':dn?'słabnie':'stoi'} ${dvPct(p)}</span>${k&&k!=='wzrost'&&k!=='spadek'&&k!=='bez zmian'?` <span class="tag${v.k==='przelom'?' on':''}">${k}</span>`:''}`}
function devHist(v){
  const H=Array.isArray(v.h)?v.h:[];
  return `<p class="note">Po każdym sezonie klub komputera rośnie albo słabnie. Klub, który skończył ligę wyżej, niż wskazywała jego siła, rozwija się lepiej, a ten, który zawiódł, słabnie. Raz na jakiś czas zdarza się sezon przełomowy albo kryzys, nawet do 15%. Zmiana wchodzi stopniowo przez pierwsze 15 dni sezonu.${H.length?'':' W pierwszym sezonie o zmianie decyduje los.'}</p>${H.length?`<table class="drk"><thead><tr><th>Sezon</th><th>Zmiana siły</th><th>Miejsce / wg siły</th></tr></thead><tbody>${H.map(h=>`<tr><td class="num">${+h[0]||0}</td><td>${devTrend({p:h[1],k:h[2]})}</td><td class="num">${+h[3]&&+h[4]?(+h[4])+'. / '+(+h[3])+'.':'–'}</td></tr>`).join('')}</tbody></table>`:''}`;
}
// ===== Rynek transferowy: wspólna dla ligi lista zawodników, zakup na stałe za własne euro =====
let MK=null,mkAt=0,mkTry=0,mkAsk='';
let mkLg='PL';
function mkNeed(){if(LGX){if((!MK||MK.lg!==mkLg||Date.now()-mkAt>60000)&&Date.now()-mkTry>(MK&&MK.lg===mkLg?15000:4000)){mkTry=Date.now();setTimeout(()=>srv('api','mkinfo',{mlg:mkLg}),0)}return}if((!MK||Date.now()-mkAt>60000)&&Date.now()-mkTry>15000){mkTry=Date.now();setTimeout(()=>srv('api','mkinfo',{lg:lgSel}),0)}}
function botUm(pos,str,k){const v=skVals(null,{bot:1,pos,pot:str,k:k||{}});return ATTR.reduce((t,a)=>t+v[a[0]],0)}
function botSkLine(pos,str,k){const v=skVals(null,{bot:1,pos,pot:str,k:k||{}});return ATTR.filter(a=>v[a[0]]>0).sort((a,b)=>v[b[0]]-v[a[0]]).slice(0,4).map(a=>a[2]+' '+fmt(v[a[0]])).join(' · ')}
// O ile procent zakup zmieni dziś siłę całej drużyny; liczy to serwer na prawdziwym składzie i formie
const mkG=o=>typeof o.g==='number'?o.g:null,mkGt=g=>'+'+(g<10?String(g).replace('.',','):Math.round(g))+'%';
// Najlepszy zawodnik, na którego klub stać już teraz: podpowiedź w Przeglądzie klubu
function mkBest(){return MK&&MK.club&&!LGX?(MK.list||[]).filter(o=>!mkWhy(o)&&mkG(o)>=2).sort((a,b)=>b.g-a.g)[0]||null:null}
function mkEur(w){return Math.round((+w||0)*wage()/100)*100}
const PN4={BR:'bramkarz',OBR:'obrońca',POM:'pomocnik',NAP:'napastnik'};
// Co stoi na przeszkodzie zakupowi. Pusty tekst oznacza, że zawodnika można kupić od razu.
function mkWhy(o){
  const hasRep=typeof o.rep==='number',cost=mkEur(o.w),bud=(S.club&&+S.club.budget)||0;
  if(o.sold)return o.me?'kupiony przez Ciebie':'kupił: '+esc(o.sold);
  if((MK.mine||[]).length>=MK.slots)return 'brak wolnego miejsca w klubie';
  if((+o.cls||0)>=4&&(MK.mine||[]).some(x=>x.cls>=4))return 'masz już gwiazdę';
  if(MK.s<o.req)return 'klub musi mieć siłę '+fmt(o.req);
  if(!hasRep)return 'nie ma kogo zastąpić na tej pozycji';
  if(mkG(o)!=null?o.g<=0:o.str<=o.rep)return 'nie wzmocni dziś Twojej drużyny';
  return bud<cost?'brakuje '+eurK(cost-bud)+' w budżecie':'';
}
function mkCard(o,mine){
  const cl=+o.cls||0,nm=esc(sgName(MK.lg,o.seed)),cost=mine?0:mkEur(o.w),why=mine?'':mkWhy(o),id=(mine?'s':'b')+o.id,ask=mkAsk===id,gain=!mine&&!o.sold?mkG(o)||0:0,half=!mine&&+o.w0>+o.w,no='<button class="skx" type="button" data-act="mkask" data-id="">Anuluj</button>';
  const act=mine?(ask?`<button class="skbt" type="button" data-act="mksell" data-id="${o.id}">Potwierdź sprzedaż</button>${no}`:`<button class="skx" type="button" data-act="mkask" data-id="${id}">Sprzedaj</button><span>${fmt(mkEur(o.back))} €</span>`)
    :why?`<span class="mkwhy">${why}</span>${o.sold?'':`<span>${eurK(cost)}</span>`}`
    :ask?`<button class="skbt" type="button" data-act="mkbuy" data-id="${o.id}">Potwierdź: ${fmt(cost)} €</button>${no}`:`<button class="skbt" type="button" data-act="mkask" data-id="${id}" aria-label="Kup: ${nm} za ${fmt(cost)} €">Kup</button><span>${fmt(cost)} €</span>${half?`<s class="mkhf">${fmt(mkEur(o.w0))} €</s>`:''}`;
  return `<div class="dcard mkn c${cl}${why?' off':''}"><h3>${nm}<span>${o.sc&&!o.sold?'od skauta':MKC[cl]}</span></h3><div class="mknf"><i class="jobic" aria-hidden="true">${sgFace(o.seed,S.club?S.club.name:'',1,MK.lg,LG&&LG.mine?LG.mine.id:0)}</i><div><b class="num">${fmt(o.str)}</b><em>siła</em><span>${PN4[o.pos]||''}${o.k?' · '+fmt(botUm(o.pos,o.str,o.k))+' um':''}${o.sc&&!o.sold?' · '+MKC[cl]:''}</span>${gain>0?`<span class="dok">siła drużyny ${mkGt(gain)}</span>`:''}</div></div>${o.k?`<p>${botSkLine(o.pos,o.str,o.k)}</p>`:''}<div class="dfoot">${act}</div></div>`;
}
let mkTab='l';
// Podgląd rynku dla prowadzącego grę: klub poza ligą, więc widać listę wybranej ligi, propozycje skautów i kupionych, ale nic się nie kupuje. Prawa pilnuje baza (market_view)
function mkViewer(box){
  const V=MK&&MK.view&&MK.lg===mkLg?MK:null,L=V?V.list||[]:[],O=V?V.own||[]:[],A=L.filter(o=>!o.for),B=L.filter(o=>o.for);
  const card=(o,own)=>{const cl=+o.cls||0;return `<div class="dcard mkn c${cl}${o.sold&&!own?' off':''}"><h3>${esc(sgName(mkLg,o.seed))}<span>${MKC[cl]}</span></h3><div class="mknf"><i class="jobic" aria-hidden="true">${sgFace(o.seed,o.sold||o.for||'',1,mkLg,+o.cid||0)}</i><div><b class="num">${fmt(o.str)}</b><em>siła</em><span>${PN4[o.pos]||''}${o.k?' · '+fmt(botUm(o.pos,o.str,o.k))+' um':''}</span></div></div>${o.k?`<p>${botSkLine(o.pos,o.str,o.k)}</p>`:''}<div class="dfoot">${own?`<span class="mkwhy">gra w: ${esc(o.sold||'')}</span>`:o.sold?`<span class="mkwhy">kupił: ${esc(o.sold)}</span>`:`<span class="mkwhy">${o.for?'dla: '+esc(o.for):'klub od siły '+fmt(+o.req||0)}</span><span>${eurK(mkEur(o.w))}</span>`}</div></div>`};
  const sec=(t,n,x,own,no)=>`<section class="trday span"><div class="tdh"><b>${t}</b><span>${n}</span></div></section><div class="span trmin">${x.length?`<div class="dgrid">${x.map(o=>card(o,own)).join('')}</div>`:`<div class="trday"><p class="tdn">${no}</p></div>`}</div>`;
  return `<section class="trday span"><div class="subtabs qstc" role="group" aria-label="Liga">${Object.keys(LGN).map(l=>`<button type="button" data-act="mkvl" data-id="${l}" aria-pressed="${mkLg===l}">${esc(LGN[l])}</button>`).join('')}</div><p class="tdn"><b>Podgląd.</b> Twój klub gra poza ligą, więc nic tu nie kupisz. Ceny są liczone z Twojej stawki w pracy, u każdego klubu są inne.</p></section>${!V?box('Wczytuję rynek…'):sec('Dziś na rynku','sprzedani: '+A.filter(o=>o.sold).length+' z '+A.length,A,0,'Dziś lista jest pusta.')+sec('Propozycje skautów','każdą widzi tylko jeden klub',B,0,'Dziś żaden właściciel nie zajrzał jeszcze na rynek.')+sec('Kupieni w tej lidze',String(O.length),O,1,'Nikt jeszcze nikogo nie kupił.')}`;
}
// Rynek w stylu kafli: w Mieście zakładki stoją u góry obok powrotu, w Klubie (inKlub) jako przyciski w pasku, bo tam górę zajmuje menu klubu
function rynekPanel(inKlub){
  const box=(x,y)=>`<section class="trday span"><p class="tdn">${x}</p>${y||''}</section>`;
  if(!S.club)return box('<b>Rynek jest dla właścicieli klubów.</b> Gdy przejmiesz klub w lidze, kupisz tu zawodników do swojej drużyny.','<div><a class="tdb" href="#liga">Przejdź do ligi</a></div>');
  mkNeed();
  if(LGX)return mkViewer(box);
  if(!MK)return box('Wczytuję listę zawodników…');
  if(!MK.club)return box('Twój klub nie gra jeszcze w lidze. Rynek otworzy się, gdy klub zajmie w niej miejsce.');
  const mine=MK.mine||[],all=MK.list||[],bud=(+S.club.budget)||0,cap=Math.max(0,Math.min(4,+MK.cap||1)),nx=MK.st<3?3:MK.st<6?6:10,nextSt=MK.slots>=4?0:nx,capNext=cap>=4?0:nx,st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`,half=mine.length<MK.slots&&all.some(o=>!o.sold&&+o.w0>+o.w);
  // Kolejność: najpierw skaut, potem ci, których można kupić, na końcu zablokowani i sprzedani; w każdej grupie od największego wzmocnienia
  const rk=o=>o.sold?4:!mkWhy(o)?0:/^brakuje/.test(mkWhy(o))?1:o.sc?2:3,gn=o=>mkG(o)!=null?o.g:-1e9,list=all.slice().sort((x,y)=>rk(x)-rk(y)||(y.sc?1:0)-(x.sc?1:0)||gn(y)-gn(x)),free=all.filter(o=>!o.sold).length;
  const how=`<details class="hint trhow" ${trHow?'open':''}><summary>Jak działa rynek</summary><p class="note">Kupiony zawodnik zajmuje miejsce najsłabszego kolegi ze swojej pozycji i zostaje na stałe. Lista jest wspólna dla ligi i zmienia się o północy: kto pierwszy, ten kupuje. Propozycja skauta jest tylko dla Ciebie.</p><p class="note">Płaci budżet klubu, a przy sprzedaży wraca do niego połowa ceny. Ceny rosną razem z Twoją stawką w pracy. Pierwszy zakup Rezerwowego albo Ligowca kosztuje połowę. Procent na karcie mówi, o ile zakup podniesie dziś siłę całej drużyny. Siła na karcie to siła w Twoim klubie: rośnie razem z ligą i rozwojem drużyny, a zawodnik się nie starzeje.</p><p class="note">Siła Twojej drużyny musi mieć co najmniej 70% siły zawodnika; tylko Rezerwowy przyjdzie do każdego. Miejsca są od jednego do czterech (stadion na poziomie 3, 6 i 10), a Gwiazda ligi albo Legenda może być jedna. Skaut sięga teraz do klasy ${MKC[cap]}${capNext?', a od stadionu na poziomie '+capNext+' do klasy '+MKC[cap+1]:''}. Legendy trafiają się tylko na liście ligi.</p></details>`;
  const tb=[['l','Do kupienia'],['m','Moi zawodnicy ('+mine.length+')']].map(x=>`<button type="button" data-act="mktab" data-id="${x[0]}" aria-pressed="${mkTab===x[0]}">${x[1]}</button>`).join('');
  return `<section class="trday span" aria-label="Twój klub na rynku">${inKlub?`<div class="subtabs" role="group" aria-label="Rynek transferowy">${tb}</div>`:''}<div class="kst jobn dst gwn">${st(eurK(bud),'Budżet klubu')}${st(fmt(MK.s),'Siła drużyny')}${st(mine.length+' z '+MK.slots,'Miejsca'+(nextSt?', kolejne: stadion '+nextSt:' na transfery'))}${st(free,'Do kupienia, zmiana o północy')}</div>${half&&mkTab==='l'?'<p class="tdn mkft">Pierwszy transfer jest <b>za pół ceny</b>. Dotyczy to Rezerwowego i Ligowca.</p>':''}${all.some(o=>!o.sold&&mkEur(o.w)>bud)?'<div><button class="lnk" type="button" data-act="ctabgo" data-id="fi">Wpłać do budżetu klubu</button></div>':''}</section>
  ${mkTab==='l'&&mine.length>=MK.slots?`<section class="trday span"><div class="tdcamp"><span><b>${MK.slots===1?'Jedyne miejsce na transfer jest zajęte.':'Wszystkie miejsca na transfery są zajęte.'}</b> Żeby kupić następnego, sprzedaj kogoś z kupionych${nextSt?' albo rozbuduj stadion do poziomu '+nextSt:''}.</span><button class="tdb" type="button" data-act="mktab" data-id="m">Moi zawodnicy</button>${nextSt?'<button class="tdb gh" type="button" data-act="ctabgo" data-id="s">Stadion</button>':''}</div></section>`:''}
  <div class="span trmin">${mkTab==='m'?(mine.length?`<div class="dgrid">${mine.map(o=>mkCard(o,1)).join('')}</div>`:'<div class="trday"><p class="tdn">Nie masz jeszcze zawodników z rynku.</p></div>'):list.length?`<div class="dgrid">${list.map(o=>mkCard(o,0)).join('')}</div>`:'<div class="trday"><p class="tdn">Dziś lista jest pusta. Wróć jutro.</p></div>'}${how}</div>`;
}
function vRynek(back){
  const n=(MK&&MK.mine||[]).length;
  return `<div class="trv3 jobv">${S.club&&MK&&MK.club?`<div class="jobbar">${back}<nav class="toptabs" aria-label="Rynek transferowy">${[['l','Do kupienia'],['m','Moi zawodnicy'+(n?' ('+n+')':'')]].map(x=>`<button type="button" data-act="mktab" data-id="${x[0]}" aria-pressed="${mkTab===x[0]}">${x[1]}</button>`).join('')}</nav></div>`:back}<div class="cols">${rynekPanel()}</div></div>`}
// Profil zawodnika komputera: inny niż profil gracza, bo to nie jest konto, tylko zawodnik prowadzony przez grę
let lgAi=null;
function aiProfile(c,q,LN){
  const Q=lgSquad(c),all=Q.sq.concat(Q.bench),p=all.find(x=>x.bot&&(x.q!=null?x.q:x.i)===q),back=`<div class="jobbar"><div class="seg span"><button class="btn ghost" type="button" data-act="lgclub" data-id="${c.id}">${CHL}${esc(c.n)}</button></div></div>`;
  if(!p)return `<div class="trv3 jobv">${back}<section class="trday"><p class="tdn">Tego zawodnika nie ma już w kadrze klubu.</p></section></div>`;
  const inXi=Q.sq.includes(p),K=p.k||{},mx=Math.max(1,...ATTR.map(a=>+K[a[0]]||0)),w=POS[p.pos]?POS[p.pos].w:{},key=new Set(Object.keys(w).map(k=>({atak:'a',obrona:'o',podania:'p',bronienie:'b',celnosc:'c',strzaly:'s',dosrodkowania:'d',skutecznosc:'f',szybkosc:'v'})[k]));
  let goals=0;for(const x of (LG.m||[]).concat(LG.cup||[])){const ev=Array.isArray(x[8])?x[8]:Array.isArray(x[7])?x[7]:[];const k=x[3]===c.id?0:x[4]===c.id?1:-1;if(k<0)continue;for(const e of ev)if(e[1]===k&&e[2]===q)goals++}
  const sk=ATTR.filter(a=>(+K[a[0]]||0)>0);
  return `<div class="trv3 jobv">${back}<div class="cols"><section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic" aria-hidden="true">${p.sg?sgFace(p.sg,c.n,1,LG.lg,c.id):botFace(LG.lg,c.id,q,c.n,1)}</i><div><h2>${esc(p.n)}</h2><p>${POS[p.pos]?POS[p.pos].n:''} · ${lgLink(c)}</p><p class="pocl">zawodnik komputera${p.sg?', kupiony na rynku ('+(MKC[p.cl]||'transfer').toLowerCase()+')':''}, ${inXi?'pierwsza jedenastka':'ławka'}</p></div></div>
  <div class="kst jobn">${clSt(p.pot>0?fmt(Math.round(p.pot)):'–','Siła w meczu')}${clSt(fmt(botUm(p.pos,p.pot,p.k)),'UM')}${clSt(p.f!=null?p.f+'%':'–','Forma')}${clSt(goals,'Gole w sezonie')}</div><p class="tdn">${p.sg?'Kupił go właściciel klubu na rynku transferowym.':c.o?'Jego siła zależy od potencjału właściciela klubu i od rozbudowy klubu.':'Jego siła zależy od poziomu ligi i od tego, jak rozwija się jego klub.'} Forma zmienia się z dnia na dzień.</p></div></section>
  ${sk.length?`<section class="panel jobx"><h2>Umiejętności</h2><div class="in"><div class="aisk">${sk.map(a=>`<div class="${key.has(a[0])?'key':''}"><span>${a[2]}</span><i><u style="width:${Math.round((+K[a[0]]||0)/mx*100)}%"></u></i><b class="num">${fmt(Math.round(+K[a[0]]||0))}</b></div>`).join('')}</div></div></section>`:''}</div></div>`;
}
// Twarz zawodnika komputera: rysowana z ligi, numeru klubu i miejsca w kadrze, więc ten sam zawodnik wygląda zawsze tak samo.
// To umowny rysunek w stylu trenerów z ośrodka szkoleniowego, nie podobizna żadnej prawdziwej osoby.
// Twarze zawodników komputera: img/twarze. TWG to grupy numerów, TWQ kwoty na 18 miejsc w kadrze zależnie od ligi,
// TWS górna krawędź koszulki co 8 pikseli (litera to wysokość ponad 140), żeby pokolorować ją na kolor klubu.
const TWG=[[1,2,3,4,5,6,7,8,10,11,12,13,14,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,65,69,71,74,79],[33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,67,73,77,80],[49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,66,70,75],[68,72,76,78]],TWQ={PL:[10,5,2,1],EN:[6,5,6,1],ES:[5,9,3,1],IT:[6,8,3,1],DE:[9,4,4,1],FR:[6,5,6,1]},TWV=3;
const TWS={1:'jgdaWTPJWgkmnnlicGNSWadhj',2:'plifcYVOiortttrohOUYcfjmw',3:'plifcYVPgmqrssrokbTXbfjmp',4:'soliebYTipsuvutqmOVZdhlps',5:'wjgdZWSMYhloppolfGOTXbfjw',6:'wifcYVRKZhlnonmiZKRVZcfjw',7:'wnjgdZWQdmqsttsqlLSXaeimw',8:'wmifcYUOelprsrqmgNUYcgjnw',10:'mjgcZVQKYhlnoomjbKRVZdgkw',11:'ljfcZWTOGejmnnlhZMSWZdgjw',12:'mjgcYVQJZimoppnkeIQVZcgjw',13:'pmifcYUPfmqstsrpjNUYcfjmp',14:'njgcZWSMZimppomiHNSWZdgkm',16:'plifcYVPfmqrsrqnhPVZcfimo',17:'rokhdZVQKgmpqrpnjKQWbfjnq',18:'solhdaWQcjoqssqniMTZdhlos',19:'spmifbXSMhmqrsrokNTYcgkor',20:'solieaWQbjnqrrqniMUZdhlor',21:'yuqmieYQouyyyyyvpQYeimquy',22:'wrnjfbWNiptvwvtpjOWbfjnsw',23:'xsokgcXQjquxyxvrlPXcgkotx',24:'ytplhdYQkrvyyyvrlQZdhlpuy',25:'ygcZVRNHWdikllkhcTJOTXbgy',26:'yieaWSOHZfjlmlkgaHOSWafjy',27:'ylgdaWTOHejnoomjeIOTXbfjy',28:'ojfcYUPJZglnoomjeGMQVZdim',29:'ymifcYUOYhmqrsrokdNTXcgky',30:'ylhebXTOajoqsrqmhJQVZdimy',31:'ypmieaVPemruwwvsogPVaejny',32:'yrnjfbXQhptwyywtphSYcglpy',65:'ytplhdYTgptwxxwtnOUafjosy',69:'yuplgcXQnuyyyyyvpPWcglpuy',71:'xsnieZVOiquxyxvrlMUZdimrw',74:'yuqnjfbUkrvxyywtoSZeimquy',79:'ysojfbXRLkqtuusoiNUZdimqy',33:'ysokgcYSemruvvurmNUaeimqy',34:'ytokgcXQmswyyyxupPWbgkosx',35:'ytplhdZTNntvxxwtpOTZeimrv',36:'wsokgcXQkrvxyxvsnPXcgkotx',37:'xsojeaVQgpuxyywtoeSYdhmrv',38:'wsnieZVPgouxyywtnMSYdhmrv',39:'xtplhdZTOnswyywtoeSYdhmqu',40:'yuqlhdYTfnswyywtoOVbfkotx',41:'rnjgcYUOckpsttspkKSXbfjnr',42:'rnjfbWRLiortutrngKSXbfjnr',43:'xsojfbXRbkquwwusnfQXcgkps',44:'yrnjgcXPiptwxwurlPXbgkotx',45:'ytplhdZSeotxyyxuoMTZeinsy',46:'uqmieZUMkrvxyyvsmLSYdhlpt',47:'ytqmidZSMmsvxxwtoeTaejnsy',48:'ytplhdYShqvyyyyvqhSZeinrw',67:'ywsokfbUpwyyyyyxshWchmqvy',73:'yuqmieaXiquwyxwtodYdhmquy',77:'xrmieaWRblqtvvtqlMTYdhlpu',80:'ytpkgbWPjptwxwuqkOVZeinsx',49:'rmieaVRLZhmpppolgIPVZdimr',50:'smieZVQJdkoqrqolfJQVaeins',51:'xsnjfbWPhptwxxvrmOWbfjotx',52:'ypjfbXSNZinpqqokeMSXcglqy',53:'yqlhdZVQIflpqqplgIQVaehmy',54:'ypkhdZVQKjnqsrpmgKSWaeiny',55:'yrnjfbXQhpuwyywtoNSXcgkpt',56:'xsokgbXQhptwyxvsnOUYdhlqv',57:'yrnjfbXQemruvvurmePWbgkoy',58:'wsokgbXPlswyyywsnPWbgkosw',59:'yqmieZVNfmqtutspkKQXbgkos',60:'rnjfbXSKfmqstsrniJRXbgknr',61:'yrmhdZVQclqsutsoiMUYdimry',62:'tokgbXTMemqtutrnfMSWbfjos',63:'yykhdZVRKekoppolfKRWaejyy',64:'qmieaWSLdkprttrokKRWaeinq',66:'yvrnieYfqwyyyyyytkWdimrvy',70:'ytpkfbfXlswyyywskUacglpuy',75:'yuqmhdZRnuyyyyyxsjXchlquy',68:'yuqmhdYUNmsvxxvsmOVafkoty',72:'ytpkgbXQfotwyxvrkOWbfkpuy',76:'yuqlhdZRntxyyyywrQYdhmqvy',78:'vpliebWRakorssqmePVZeimqv'};
function clubHue(nm){if(S&&S.club&&nm===S.club.name&&S.club.hue!=null)return S.club.hue;let h=0;for(const ch of String(nm||''))h=(h*31+ch.charCodeAt(0))>>>0;return h%360}
function botSeed(lg,id,i){i=+i||0;if(i>=30&&i<=40)i-=30;const L=String(lg||'PL');let h=(Math.imul((+id||0)+7,73856093)^Math.imul(i+3,19349663)^Math.imul(L.charCodeAt(0)*31+(L.charCodeAt(1)||0),83492791))>>>0;h=(h^(h>>>15))>>>0;h=Math.imul(h,2246822519)>>>0;return (h^(h>>>13))>>>0}
// Wygląd to numer twarzy, litera koloru włosów (k czarne, b brązowe, r kasztanowe) i minus z przodu, gdy twarz jest odbita w lustrze
// Osoby od 101: rysy jednej twarzy na głowie innej (build/twarze/nowe.py). TWM: numer głowy (0 = wyrzucona), TWR: zakresy numerów według karnacji
const TWM='31 21 1 18 28 65 12 0 32 6 29 0 23 30 11 7 27 26 3 20 25 22 69 14 79 4 24 17 19 16 10 13 71 8 2 21 12 32 3 27 29 18 25 31 1 28 0 23 30 65 74 20 6 7 0 24 22 79 26 71 11 4 10 8 19 14 16 13 27 18 29 22 32 24 31 3 21 12 28 17 1 25 30 6 26 7 20 23 0 74 10 65 13 0 4 27 24 29 18 11 79 71 8 16 14 3 32 21 12 20 31 28 74 6 30 17 26 25 23 22 11 1 7 4 19 10 32 21 29 18 27 24 0 79 65 14 71 13 8 16 20 74 31 0 26 30 29 32 27 3 28 6 25 22 0 67 39 80 37 48 40 0 35 38 33 43 44 41 34 47 46 73 36 77 45 80 43 42 48 41 37 33 34 40 36 0 47 73 44 46 39 38 67 77 45 42 37 80 36 48 43 33 40 46 41 44 77 45 47 34 35 39 73 67 38 48 77 37 42 40 44 80 35 73 36 0 46 43 67 38 45 33 34 39 41 48 37 40 77 45 34 43 42 44 80 33 39 47 73 36 35 67 41 0 38 48 40 42 44 37 39 43 34 45 77 80 46 47 41 73 33 38 67 36 35 48 37 43 40 77 45 0 80 47 73 42 33 67 34 41 46 36 39 38 35 40 48 37 43 77 64 53 63 49 58 50 56 52 70 57 59 51 60 62 61 75 54 55 53 60 49 52 70 64 57 63 55 54 58 75 50 59 62 51 56 61 53 63 57 75 54 70 64 60 51 50 58 49 59 62 52 55 56 61 64 57 53 63 59 58 51 50 61 54 60 70 75 49 55 56 52 53 62 63 54 56 58 50 64 61 75 57 60 51 55 49 70 62 59 52 53 54 57 63 70 60 56 55 59 51 78 41 68 72 76 73 78 68 76 72 39 78 68 72 76 25 72 68 22 76 78 72 68 78 76 68 76 78 68 76 78 68 78 76'.split(' ').map(Number),TWR=[[101,254],[256,400],[401,500],[501,534]],TWA=TWG.flat(),twAb=c=>c<58?c-48:c<91?c-55:c-61,twGl=n=>n>100?TWM[n-101]:n;
function twarz(l,hue,big){
  l=String(l);const f=l[0]==='-',k=f?l.slice(1):l,d=big?'M0 200'+Array.from(TWS[twGl(+l)]||'',(c,i)=>'L'+i*8+' '+(140+twAb(c.charCodeAt(0)))).join('')+'V200Z':'';
  return `<svg class="bface${big?' big':''}" viewBox="${big?'0 0 192 200':'22 2 148 148'}" aria-hidden="true"><circle cx="96" cy="100" r="112" fill="#3a6b4c"/><g${f?' transform="matrix(-1 0 0 1 192 0)"':''}>${d?`<path d="${d}" fill="hsl(${hue},62%,36%)"/>`:''}<image href="img/twarze/${k}.webp?v=${TWV}" width="192" height="200"/></g></svg>`}
function faceSvg(h,hue,big){h=h>>>0;return twarz(TWA[h%TWA.length],hue,big)}
// Twarze przypisane na stałe: liga, 16 klubów po 18 miejsc (to samo miejsce = to samo nazwisko). Nie przeliczać od nowa
const TWK={PL:'252 266 55 230 205 133 78 67 28 41 26 180 177 263 318 435 247 132|200 217 203 275 145 39 46 40 61 80 32 218 139 472 224 131 506 242|484 387 193 229 367 70 42 10 22 7 71 195 165 151 148 334 270 533|213 360 107 60 504 338 62 4 65 5 25 371 130 343 210 124 119 277|162 264 225 228 256 289 192 49 68 31 3 422 300 214 216 117 219 261|118 251 123 240 51 143 54 33 1 6 79 312 173 267 308 197 510 276|202 102 316 63 227 191 73 72 64 69 13 170 339 268 185 299 221 146|524 311 250 178 297 56 142 11 34 16 14 172 103 433 380 208 144 372|129 184 287 370 331 190 52 30 21 38 59 226 234 220 306 109 104 527|238 274 296 66 249 335 141 152 47 74 36 523 105 246 404 154 121 110|114 169 116 164 333 128 175 125 43 29 44 480 150 161 260 502 416 259|345 431 273 212 284 176 115 75 37 20 27 223 237 166 239 514 106 386|285 167 163 511 362 188 127 57 2 19 12 196 368 355 168 329 426 120|158 269 50 258 272 236 186 222 17 24 18 405 211 182 301 518 183 327|156 135 187 101 525 53 35 126 23 48 45 198 209 320 389 153 245 417|235 157 465 113 271 138 77 149 8 76 58 174 293 171 332 351 160 140',
EN:'116 435 471 133 460 48 79 39 57 51 64 399 220 252 307 504 213 302|444 145 508 375 65 436 19 408 40 70 49 339 414 376 297 247 217 158|398 193 229 68 445 423 26 470 33 52 21 373 469 290 162 212 362 486|421 241 457 293 341 76 37 13 59 31 77 246 313 493 102 407 166 446|123 131 289 488 264 483 1 43 75 71 72 495 128 386 338 477 402 249|143 337 406 276 467 47 4 17 38 56 66 115 312 154 403 500 203 502|426 130 274 105 23 288 482 418 42 45 6 185 454 299 472 422 514 168|372 142 178 117 8 433 3 36 69 58 55 491 455 516 466 316 311 393|517 481 384 190 381 27 492 458 22 80 46 214 420 226 411 427 161 292|188 429 332 177 271 432 443 468 74 54 20 490 310 268 167 519 285 215|164 474 424 308 441 419 35 480 12 10 32 175 371 103 333 513 383 499|248 273 442 356 25 334 24 11 61 62 41 453 306 176 464 533 170 447|462 357 461 301 479 18 44 28 60 29 73 135 440 473 296 515 232 107|236 369 139 413 150 405 416 67 452 2 50 449 129 527 344 327 272 197|284 126 489 234 78 478 14 30 417 53 5 439 187 322 295 270 256 450|174 501 456 319 415 404 434 16 34 7 63 368 431 323 138 235 202 365',
ES:'266 133 327 307 65 24 11 388 39 73 76 302 493 470 315 485 222 348|472 156 300 261 394 339 25 375 50 41 71 411 103 314 258 350 525 177|154 398 312 193 391 387 362 14 44 42 55 522 364 403 213 495 313 200|163 357 277 393 62 61 349 360 54 48 18 293 518 351 166 116 167 274|519 386 264 297 59 289 53 361 34 74 4 369 380 247 265 131 158 444|370 373 323 378 356 23 32 381 13 51 68 162 341 486 309 190 467 337|299 385 333 130 58 3 31 72 70 67 2 263 376 396 318 282 443 202|153 117 311 383 433 336 66 372 17 69 43 408 175 374 306 363 290 510|187 384 359 212 256 6 30 353 52 77 46 298 481 424 342 248 303 528|379 371 260 335 26 22 29 389 64 12 78 343 234 468 340 329 426 395|135 164 480 358 344 516 322 49 36 5 45 330 377 419 294 139 291 186|331 431 176 273 334 1 284 345 47 33 79 533 442 367 417 126 301 124|317 321 501 418 27 285 296 75 80 60 7 304 390 324 320 110 209 224|441 308 283 272 28 527 56 280 19 20 37 287 319 161 150 355 316 405|269 392 295 270 259 21 63 514 40 16 35 328 500 123 453 397 203 105|235 526 429 332 8 271 368 10 365 38 57 465 257 170 251 305 276 278',
IT:'133 485 266 17 338 291 327 363 38 78 36 213 177 295 424 149 169 446|264 278 167 314 4 64 59 22 73 60 35 247 339 350 277 156 200 505|290 193 287 3 495 11 69 301 71 67 37 501 470 265 380 312 500 212|368 400 529 310 28 62 18 49 7 10 39 267 471 139 130 316 385 374|305 289 516 325 483 57 24 52 8 46 80 323 333 162 106 386 136 131|373 434 334 276 20 21 337 72 44 26 14 403 234 353 420 190 309 317|404 191 482 457 25 288 263 279 33 47 68 360 174 256 105 227 280 199|222 372 311 297 23 27 530 358 336 58 50 153 209 180 357 322 362 469|450 298 126 356 74 517 384 56 63 40 45 123 378 148 259 269 158 129|251 519 116 79 12 70 274 6 346 51 41 260 270 185 432 321 375 379|393 164 261 272 522 66 53 1 2 42 48 166 480 383 202 394 302 252|248 176 533 406 342 13 345 292 54 34 65 320 467 225 331 198 318 397|235 135 370 307 515 285 332 293 271 61 43 296 110 163 476 487 224 188|161 175 369 283 319 430 308 16 29 77 76 455 344 330 441 388 186 150|518 187 417 489 392 284 306 381 281 5 75 117 223 313 103 203 391 389|415 429 170 340 282 30 390 31 32 19 55 257 304 395 124 273 510 352',
DE:'218 424 518 202 230 33 60 43 27 59 16 238 490 213 235 304 171 274|106 339 278 197 47 145 63 20 50 55 78 242 219 203 314 133 122 472|212 290 423 492 41 39 193 11 76 6 8 129 445 104 408 114 118 378|324 252 123 116 180 70 144 4 65 68 52 215 277 335 174 498 346 446|222 228 142 167 483 192 131 73 38 44 14 504 250 386 419 466 168 458|287 434 470 381 115 58 143 79 2 28 13 298 531 248 208 153 259 420|162 105 166 191 227 42 34 72 66 71 25 360 421 130 152 473 285 493|214 178 239 311 117 433 36 7 21 24 49 308 372 103 225 510 499 477|209 165 456 359 201 77 190 54 62 69 29 284 226 481 505 384 231 136|454 138 149 371 102 46 141 3 48 23 10 411 407 443 513 251 160 310|279 186 261 164 297 45 200 26 61 18 22 457 441 175 196 511 150 488|245 237 273 176 528 35 140 53 19 30 57 403 334 431 253 109 195 316|293 240 362 393 448 515 127 56 31 64 17 376 224 415 188 163 199 221|236 430 172 427 333 502 139 5 1 12 40 380 125 344 161 405 463 154|394 234 128 187 198 514 75 126 80 67 51 220 439 223 444 137 320 148|506 429 135 462 243 113 210 185 74 37 32 247 389 426 124 351 345 401',
FR:'230 388 476 133 17 485 79 43 78 51 48 424 188 460 175 410 385 327|533 278 181 333 378 339 433 53 5 6 52 203 436 356 156 117 494 411|229 486 387 367 23 20 459 77 75 67 45 115 495 461 453 214 213 511|313 443 252 463 338 471 18 63 29 21 36 296 462 301 516 202 124 450|228 419 264 131 1 483 12 58 74 65 37 289 488 386 480 416 521 325|276 143 467 456 3 434 337 31 30 35 39 159 292 517 420 405 470 220|130 421 490 519 26 288 69 493 54 34 38 166 129 116 332 457 479 268|369 336 413 263 25 19 76 22 47 10 61 469 180 408 239 383 484 430|458 406 190 384 323 481 14 492 2 55 16 373 347 530 248 404 161 320|468 523 473 274 371 335 32 11 57 4 56 135 310 379 432 177 154 401|491 455 322 186 193 72 71 73 59 50 28 197 297 394 308 452 128 477|140 442 447 331 489 334 273 431 24 46 8 162 176 417 167 514 454 270|260 321 362 445 123 429 13 40 27 64 49 465 163 251 515 451 113 395|150 441 139 341 105 466 402 435 33 66 80 114 125 499 380 247 344 522|137 187 126 234 101 284 381 403 44 60 70 392 170 439 478 508 464 256|138 498 348 398 271 415 68 7 42 41 62 440 235 426 185 103 423 210'},twC={};
function twLiga(lg){return twC[lg]||(twC[lg]=TWK[lg].split('|').map(c=>c.split(' ').map(Number)))}
function twKadra(lg,id){return twLiga(TWQ[lg]?lg:'PL')[((+id||1)-1)%16]}
function botFace(lg,id,i,nm,big){i=+i||0;if(i>=30&&i<=40)i-=30;const K=twKadra(lg,id);return twarz(K[(i>=20?i-9:i)%18],clubHue(nm),big)}
// Zawodnik z rynku transferowego: nazwisko i twarz wynikają z jego ziarna, więc na liście rynku i w kadrze to ta sama osoba
const MKC=['Rezerwowy','Ligowiec','Solidny','Czołowy','Gwiazda ligi','Legenda'];
function sgName(lg,seed){const N=LGNM[lg]||[FN,LN];seed=(+seed||0)>>>0;return N[0][seed%N[0].length]+' '+N[1][(seed>>>7)%N[1].length]}
// Zawodnik z rynku ma twarz, której nie ma nikt z tej ligi. Ziarno (serwer: market_seed) niesie dzień i miejsce na liście:
// dzień ustala kolejność twarzy (z wagą ligi), a miejsce wskazuje jedną z nich, więc na liście z jednego dnia nikt się nie powtarza
const sgH=(a,b)=>{let h=Math.imul(a+1,2654435761)^Math.imul(b+1,1597334677);h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);return ((h^h>>>16)>>>0)/4294967296};
const twW={};
function twWolne(lg){if(twW[lg])return twW[lg];const Z=new Set(twLiga(lg).flat());return twW[lg]=TWR.map(([a,b])=>{const L=[];for(let n=a;n<=b;n++)if(twGl(n)&&!Z.has(n))L.push(n);return L})}
function sgFace(seed,nm,big,lg){
  lg=TWQ[lg]?lg:'PL';const q=TWQ[lg],s=Math.max(0,(+seed||1)-1),d=Math.floor(s/31250000),k=Math.floor(s%31250000/1953125);
  const L=twWolne(lg).flatMap((g,i)=>g.map(n=>[-Math.log(sgH(n,d)+1e-9)*g.length/q[i],n])).sort((a,b)=>a[0]-b[0]);
  return twarz(L[k%L.length][1],clubHue(nm),big)}
// Nazwisko i twarz zawodnika komputera z danych składu: kupiony ma swoje, pozostali wynikają z numeru
function bNm(lg,c,p,i){return p&&p.sg?sgName(lg,p.sg):lgBot(lg,c.id,p&&p.q!=null?p.q:i)}
function plFace(n){const me=S&&n===S.name,row=!me&&TOP&&TOP.rows?TOP.rows.find(r=>r&&r.n===n):null,src=me&&typeof S.avatar==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(S.avatar)?S.avatar:row&&typeof row.av==='string'&&IMG_RE.test(row.av)?row.av:'';return src?`<img class="bface hum" src="${src}" alt="">`:`<img class="bface hum" src="${AV0}" alt="">`}
function bFc(lg,c,p,i,big){return p&&p.sg?sgFace(p.sg,c.n,big,lg,c.id):botFace(lg,c.id,p&&p.q!=null?p.q:i,c.n,big)}
function slotBot(c,sl){const T=c&&c.tm,p=T&&Array.isArray(T.xi)?T.xi[sl]:null;return p&&p.sg?p:null}
function aiLink(c,q,nm){return `<button class="lnk" type="button" data-act="aipf" data-id="${c.id}|${q}">${esc(nm)}</button>`}
// Umiejętności meczowe zawodnika (te, których używa silnik meczu): u gracza to jego umiejętność razy forma, u zawodnika AI wynikają z siły i pozycji
const ATTR=[['a','Atak','Atak'],['o','Obr.','Obrona'],['p','Pod.','Podania'],['d','Dośr.','Dośrodkowania'],['c','Cel.','Celność'],['s','Strz.','Strzały'],['f','Skut.','Skuteczność'],['v','Szyb.','Szybkość'],['b','Bram.','Bronienie']];
function kHead(){return ATTR.map(a=>`<th class="ak"><abbr title="${a[2]}">${a[1]}</abbr></th>`).join('')}
const SKI={a:0,o:1,p:2,b:3,c:4,s:5,d:6,f:7,v:8};
function plOf(c,n){return c&&n?(c.pl||[]).find(x=>x.n===n):null}
// P = {n,bot,pot,pos,k}: gracz albo zawodnik AI w wierszu tabeli
function skVals(c,P){const o={},q=P.bot?null:plOf(c,P.n),sk=q&&Array.isArray(q.sk)&&q.sk.length>=8?q.sk:null,k=P.k||{};
  for(const a of ATTR)o[a[0]]=Math.max(0,Math.round(sk?+sk[SKI[a[0]]]||0:+k[a[0]]||0));
  // napastnik AI nie ma wpisanych Podań ani Obrony, a silnik liczy mu je jako przeciętne dla napastnika o jego sile
  if(P.bot&&P.pos==='NAP'){if(k.p==null)o.p=Math.round((+P.pot||0)*.05);if(k.o==null)o.o=Math.round((+P.pot||0)*.03)}
  return o}
function kCells(c,P){const v=skVals(c,P);let mx=0;for(const a of ATTR)mx=Math.max(mx,v[a[0]]);return ATTR.map(a=>`<td class="num ak${v[a[0]]&&v[a[0]]===mx?' top':''}">${fmt(v[a[0]])}</td>`).join('')}
function upCells(c,P){const q=P.bot?null:plOf(c,P.n),v=skVals(c,P),sum=ATTR.reduce((t,a)=>t+v[a[0]],0);return `<td class="num">${q&&q.um!=null?fmt(+q.um+(+q.ui||0)):fmt(sum)}</td><td class="num"><b>${P.bot?fmt(+P.pot||0):q&&q.pot!=null?fmt(+q.pot):fmt(+P.pot||0)}</b></td>`}
function grpRow(n,t,cnt,bn){return `<tr class="grp${bn?' bn':''}"><th colspan="${n}">${t} <span class="num">${cnt}</span></th></tr>`}
const KNOTE='Um to suma umiejętności razem ze sprzętem, Pot. to potencjał. Kolumny od Ataku do Bronienia to umiejętności, z których liczy silnik meczu: u gracza z treningu razem z um ze sprzętu (w meczu każdą mnoży forma: przy 100% liczy się cała, przy 0% połowa), u zawodnika AI wynikają z jego potencjału, pozycji i formy. Pogrubiona jest najmocniejsza strona zawodnika. Podania decydują o utrzymaniu piłki i zawiązaniu akcji, Obrona o odbiorach, Dośrodkowania o stałych fragmentach, Celność i Strzały o tym, czy strzał leci w bramkę, Skuteczność o golu, Szybkość o wyjściach sam na sam i wygranych pojedynkach biegowych, Bronienie o obronach bramkarza.';
function lgSquad(c){
  const T=c.tm;
  if(T&&Array.isArray(T.xi)){const cn=T.c||[4,4,2],pos=i=>i===0?'BR':i<=cn[0]?'OBR':i<=cn[0]+cn[1]?'POM':'NAP';
    return {fm:T.fm,sq:T.xi.map((p,i)=>p&&p.n?{pos:pos(i),np:natOf(p,pos(i)),i,q:i,n:p.n,pid:p.i,pot:+p.r||0,f:p.f,x:p.x?1:0,own:p.n===c.o,k:p.k}:{pos:pos(i),np:natOf(p,pos(i)),x:p&&p.x?1:0,i,q:p&&p.q!=null?p.q:i,n:bNm(LG.lg,c,p,i),sg:p&&p.sg,cl:p&&p.cl,bot:1,pot:p?+p.r||0:0,f:p?p.f:null,k:p&&p.k}),bench:(T.bench||[]).map(p=>p.n?{pos:p.p,n:p.n,pid:p.i,pot:+p.r||0,f:p.f,own:p.n===c.o,k:p.k}:{pos:p.p,q:p.q,n:bNm(LG.lg,c,p,p.q),sg:p.sg,cl:p.cl,bot:1,pot:+p.r||0,f:p.f,k:p.k})}}
  const sq=LGPOS.map((pos,i)=>({pos,i,n:lgBot(LG.lg,c.id,i),bot:1})),bench=[];
  for(const p of c.pl||[]){let k=sq.findIndex(x=>x.bot&&x.pos===p.pos);if(k<0)k=sq.findIndex((x,i)=>x.bot&&i>0);const e={pos:p.pos,n:p.n,pot:+p.pot||0,own:p.own};if(k<0)bench.push(e);else sq[k]={...e,i:k}}
  return {sq,bench};
}
// Mecz otwarty z profilu klubu: przycisk powrotu wraca do tego profilu i tej samej zakładki
let mFrom=null;const mRem=()=>{mFrom=tab==='liga'&&lgTab==='c'&&lgClubSel?{c:lgClubSel,cp:cpTab,lg:LG?LG.lg:''}:null};
// Mecz z nowego silnika: szczegóły (ustawienia, składy, przebieg minuta po minucie) są ostatnim elementem wiersza meczu
let lgMx=null,lgPaint=0,mLg=null,SP=null,spAt=0,spTry=0,spView=false,spWas=false;
// Szczegóły zakończonych meczów nie przychodzą razem z ligą: jest tylko znacznik [1, karne, karne], a przebieg pobiera się po otwarciu i zostaje w MDC
const MDC={},mdKey=(lg,k,r,s)=>[lg,LG?LG.season:0,k,r,s].join('|');
function mTag(x){const d=x[x.length-1];return Array.isArray(d)&&d.length&&d.length!==2&&typeof d[0]==='number'?d:null}
function mHas(x){const t=mTag(x);return !!mDet(x)||!!(t&&t[0]===1)}
function mdFill(d){if(!d)return;for(const [k,L] of [['l',d.m],['c',d.cup]])for(const x of L||[])if(mTag(x)){const c=MDC[[d.lg,d.season,k,x[0],x[1]].join('|')];if(c)x[x.length-1]=c}}
// Pobieranie przebiegu: osobno dla każdego meczu. Gdy trwa inne zapytanie, czeka na swoją kolej; po dwóch nieudanych próbach pokazuje przycisk
const MDW={};
function mdFetch(k,r,s){
  const lg=LG.lg,K=mdKey(lg,k,r,s),w=MDW[K];if(w)return !w.fail;MDW[K]={n:0};
  const here=()=>lgTab==='x'&&lgMx&&LG&&mdKey(LG.lg,lgMx.k,lgMx.r,lgMx.s)===K,
    go=t=>{if(MDC[K]||!here()){delete MDW[K];return}
      if(busy&&t<60){setTimeout(go,250,t+1);return}
      MDW[K].n++;srv('api','livematch',{k,c:lg,r,s,lg:lgSel}).then(()=>{if(MDC[K]||!here()){delete MDW[K];return}if(MDW[K].n<2)setTimeout(go,1200,0);else{MDW[K].fail=1;render()}})};
  setTimeout(go,0,0);return true}
function mDet(x){const d=x[x.length-1];return d&&typeof d==='object'&&!Array.isArray(d)?d:null}
// Doliczony czas gry: D.at = [minuty doliczone w 1. połowie, w 2. połowie]. W zapisie meczu minuty idą po kolei (1..90+doliczone),
// a mecz zawsze trwa 15 minut, więc jedna minuta meczu trwa 900 s podzielone przez liczbę wszystkich minut
function mAt(D){const a=D&&Array.isArray(D.at)?D.at:[0,0];return [+a[0]||0,+a[1]||0]}
function mN(D){const a=mAt(D);return 90+a[0]+a[1]}
function mLab(D,t){const a=mAt(D);t=Math.max(1,+t||0);if(t<=45)return ''+t;if(t<=45+a[0])return '45+'+(t-45);const u=t-a[0];return u<=90?''+u:'90+'+(u-90)}
const MINPL=['','jedną minutę','dwie minuty','trzy minuty','cztery minuty','pięć minut','sześć minut'];
function mMin(x){const N=mN(mDet(x));return Math.max(0,Math.min(N,Math.floor((now()-x[2]*1000)*N/900000)))}
// Nazwisko zawodnika z protokołu meczu. Zawodnik AI, który wszedł z ławki w miejsce innego, dostaje własne nazwisko
function mName(D,k,club,sl,mn){const p=D&&D.lu&&D.lu[k]&&D.lu[k][sl];if(p&&p.n)return p.n;if(p&&p.sg)return sgName(mLg||(LG&&LG.lg)||'PL',p.sg);const sw=mn!=null&&((D&&D.tl)||[]).some(e=>e[2]==='c'&&e[4]==null&&e[1]===k&&e[3]===sl&&e[0]<=mn);return lgBot(mLg||(LG&&LG.lg)||'PL',club.id,sw?sl+60:sl)}
function lgLiveAny(){const t=now();return !!LG&&(LG.m||[]).concat(LG.cup||[]).some(x=>x[5]==null&&x[3]&&x[4]&&x[2]*1000<=t&&t-x[2]*1000<(x.length>=10?22:17)*60000)}
// Stan boiska w danej minucie: kto stoi na której pozycji (numery z protokołu), kto dostał kartkę, kto wyleciał
// Ustawienie drużyny w danej minucie. D.fm to ustawienie po wszystkich zmianach, a każda zmiana ('fm') pamięta poprzednie
function mFm(D,k,mn){const e=((D&&D.tl)||[]).find(e=>e[2]==='fm'&&e[1]===k&&e[0]>mn);return (e?e[5]:D&&D.fm&&D.fm[k])||'4-4-2'}
const mCn=(D,k,mn)=>mFm(D,k,mn).split('-').map(Number);
function mState(D,mn){
  const on=[0,1].map(k=>Array.from({length:11},(_,i)=>{const p=(D.lu[k]||[])[i];return p&&p.q!=null?p.q:i})),off=[{},{}],yel=[{},{}];
  for(const e of D.tl||[]){if(e[0]>mn)continue;const k=e[1];
    if(e[2]==='z'||(e[2]==='c'&&e[4]!=null)){const j=on[k].indexOf(e[3]);if(j>=0)on[k][j]=e[4]}else if(e[2]==='fm')on[k]=e[4].slice();else if(e[2]==='r')off[k][e[3]]=1;else if(e[2]==='y')yel[k][e[3]]=(yel[k][e[3]]||0)+1;else if(e[2]==='c')delete yel[k][e[3]]}
  return {on,off,yel};
}
// Ile sił ma zawodnik w danej minucie (procent). Te same zasady co w silniku meczu: męczy się od 45. minuty, Kondycja to opóźnia,
// wysoki pressing i szybkie tempo przyspieszają, a rezerwowy wchodzi świeży
function mFit(D,k,i,q,mn){
  const at=mAt(D)[0];if(mn-at<=45)return 100;
  const L=(D.lu[k]||[]),e=L.find((p,j)=>p&&(p.q!=null?p.q:j)===q)||((D.bb||[])[k]||[]).find(p=>p&&p.q===q),cn=mCn(D,k,mn),ps=i===0?'BR':i<=cn[0]?'OBR':i<=cn[0]+cn[1]?'POM':'NAP';
  const r=e?+e.r||0:0,wk=e&&e.k&&e.k.w!=null&&r>0?+e.k.w/(r*KND[ps]):.85,tx=(D.tx||[])[k]||'nsnm0',ld=(tx[1]==='w'?1.25:tx[1]==='n'?.85:1)*(tx[2]==='s'?1.15:tx[2]==='w'?.88:1);
  let sn=0;for(const x of D.tl||[])if((x[2]==='c'||x[2]==='z')&&x[1]===k&&x[4]===q&&x[0]<=mn)sn=x[0];
  return Math.round(100-100*Math.min(.6,KNL[ps]*(1-.9*Math.min(1,wk))*ld*Math.max(0,Math.min(1.1,(mn-(sn||at)-45)/45))));
}
function mRand(s){let x=(s>>>0)||1;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
const ZNAME=['pole karne gospodarzy','połowa gospodarzy','środek pola','połowa gości','pole karne gości'];
// Relacja minuta po minucie. Silnik meczu podaje: kto ma piłkę, każde podanie i przechwyt, akcje, strzały, faule, kartki, zmiany i strefę boiska.
// Każda minuta zaczyna się od zawodnika, który skończył z piłką poprzednią. W trwającej minucie relacja odsłania się etapami:
// najpierw rozegranie, potem sytuacja pod bramką, a dopiero na końcu wynik akcji (gol, strzał obok, obrona, blok).
function mStory(D,H,A,mn,seed,fin,myK,phase){
  const C=[H,A],zn=D.zn||'',pp=D.pp||'',cn=[0,1].map(k=>mCn(D,k,0)),on=[0,1].map(k=>Array.from({length:11},(_,i)=>{const p=(D.lu[k]||[])[i];return p&&p.q!=null?p.q:i})),off=[{},{}],sc=[0,0],by={},rows=[],last={},ABC='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(const e of D.tl||[])if(e[0]<=mn){const m=Math.max(1,e[0]);(by[m]=by[m]||[]).push(e)}
  const AT=mAt(D),NT=mN(D),H1=45+AT[0];
  const tn=k=>esc(C[k].n),TM=['gospodarze','goście'],TMG=['gospodarzy','gości'],cap=s=>s[0].toUpperCase()+s.slice(1),TXT={o:'gra ofensywna',d:'gra defensywna',n:'gra normalna'},RANK={info:0,yel:1,red:2,loss:3,win:3};
  let bk=null,bp=null,pe='',hk=null,hp=null,vsc=[0,0],ycN=0,stK=null,stN=0;const gcnt={},trk=[],txt=[];
  const sn=f=>'<b>'+String(f).replace(/<\/?b>/g,'').split(' ').pop()+'</b>';
  // Wyróżnik zawodnika: umiejętność wytrenowana wyraźnie ponad normę jego pozycji. Relacja wspomina o nim raz na mecz,
  // przy akcji, w której ta umiejętność zagrała (gol z dystansu, wygrany sprint, odbiór, obrona bramkarza)
  const TNORM={BR:{b:.3,p:.075,v:.03},OBR:{o:.225,p:.1,d:.075,v:.09},POM:{p:.15,d:.1,a:.075,o:.075,c:.05,v:.08},NAP:{a:.15,f:.125,s:.1,c:.075,v:.09}},tSaid={};
  const trait=(k,q)=>{const L=D.lu[k]||[],i=L.findIndex((p,j)=>p&&(p.q!=null?p.q:j)===q);if(i<0||i>10)return null;const p=L[i],kk=p&&p.k,r0=+(p&&p.r)||0;if(!kk||!p.n||r0<=0)return null;
    const N=TNORM[i===0?'BR':i<=cn[k][0]?'OBR':i<=cn[k][0]+cn[k][1]?'POM':'NAP'];let best=null,bv=1.4;for(const a in N){const v=((+kk[a]||0)+1)/(N[a]*r0+1);if(v>=bv){bv=v;best=a}}return best};
  const TTXT={s:['Strzał z dystansu to jego znak firmowy.','Tak uderzać z daleka potrafi w tej drużynie tylko on.'],f:['Pod bramką rzadko się myli.','Najlepszy egzekutor w zespole pokazuje, jak kończy się akcje.'],a:['W pojedynku z obrońcą jest bardzo trudny do zatrzymania.','Obrońcy mają z nim dziś mnóstwo kłopotów.'],
    v:['Szybkością zostawił obrońców daleko w tyle.','Kiedy rusza sprintem, mało kto za nim nadąża.'],p:['Jego podania otwierają dziś grę.','Takie podania to jego specjalność.'],d:['Dośrodkowania to jego specjalność.','Wrzutka w punkt, z takiej trudno nie skorzystać.'],
    o:['Odbiór piłki to jego specjalność.','Przejść obok niego to dziś wielka sztuka.'],b:['Refleks tego bramkarza robi różnicę.','Z takim bramkarzem obrona może grać spokojniej.']};
  const tnote=(k,q,want)=>{if(q==null)return '';const t=trait(k,q);if(!t||(want&&!want.includes(t))||tSaid[k+':'+q])return '';tSaid[k+':'+q]=1;const a=TTXT[t];return ' '+a[(q+k)%a.length]};
  for(let m=1;m<=mn;m++){
    const r=mRand(Math.imul(seed|0,131)+m*7919),E=by[m]||[],out=[],notes=[],nm=(k,sl,mm)=>'<b>'+esc(mName(D,k,C[k],sl,mm==null?m:mm))+'</b>',lim=m===mn&&phase?phase:3;let stg=1;
    // zdanie z kilku wariantów; ten sam wariant nie pada dwa razy z rzędu
    const one=(key,a)=>{let i=Math.floor(r()*a.length);if(a.length>1&&last[key]===i)i=(i+1+Math.floor(r()*(a.length-1)))%a.length;last[key]=i;return a[i]},say=(t,c)=>out.push([stg,t,c||'info']);
    // co ten gol zmienia w meczu i który to gol strzelca
    const gctx=(s,q)=>{const a=sc[s],b=sc[1-s],n=gcnt[s+':'+q]=(gcnt[s+':'+q]||0)+1;
      let t=a===b?(a===0?one('gc0',['Wynik meczu otwarty.',`${cap(TM[s])} wychodzą na prowadzenie.`,'To pierwszy gol w tym meczu.']):one('gc4',[`${cap(TM[s])} znów prowadzą.`,`${cap(TM[s])} wychodzą na prowadzenie.`]))
        :a+1===b?one('gc1',['Jest wyrównanie.',`${cap(TM[s])} doprowadzają do remisu.`,'Mecz zaczyna się od nowa.'])
        :a<b?(a+2===b?`Gol kontaktowy, ${TM[s]} wracają do gry.`:`${cap(TM[s])} odrabiają część strat.`)
        :a+1-b>=3?one('gc3',['Robi się wysoko.',`${cap(TM[1-s])} są dziś bezradni.`,`${cap(TM[s])} nie zwalniają tempa.`]):one('gc2',[`${cap(TM[s])} podwyższają prowadzenie.`,`${cap(TM[s])} mają już dwa gole zapasu.`,`${cap(TM[s])} powiększają przewagę.`]);
      if(n===2)t+=' To jego drugi gol w tym meczu.';else if(n===3)t+=' Hat-trick!';else if(n>3)t+=` To już jego ${n}. gol dzisiaj.`;
      if(m-AT[0]>=85&&a<=b)t+=m>90+AT[0]?' Gol w doliczonym czasie gry!':' Gol w samej końcówce!';return ' '+t};
    const line=(k,li)=>{const a=cn[k],lo=li===0?0:li===1?1:li===2?1+a[0]:1+a[0]+a[1],hi=li===0?1:li===1?1+a[0]:li===2?1+a[0]+a[1]:11;return on[k].slice(lo,hi).filter(q=>!off[k][q])};
    const pick=(k,lis,not)=>{let c=[];for(const li of lis)c=c.concat(line(k,li));c=c.filter(q=>q!==not);if(!c.length)c=on[k].slice(1).filter(q=>!off[k][q]&&q!==not);return c.length?c[Math.floor(r()*c.length)]:on[k][1]};
    const ok=(k,q)=>q!=null&&q>=0&&on[k].includes(q)&&!off[k][q],gkOf=k=>on[k][0];
    for(const e of E)if(e[2]==='z'||(e[2]==='c'&&e[4]!=null)){const j=on[e[1]].indexOf(e[3]);if(j>=0)on[e[1]][j]=e[4];if(bk===e[1]&&bp===e[3])bp=e[4]}else if(e[2]==='fm'){on[e[1]]=e[4].slice();cn[e[1]]=String(e[3]).split('-').map(Number)}
    const act=E.find(e=>'bofmsg'.includes(e[2])),def=E.find(e=>e[2]==='i'||e[2]==='u'),z=zn[m-1]!=null?+zn[m-1]:null;
    const k=pp[m-1]!=null?+pp[m-1]:act?act[1]:def?1-def[1]:bk!=null?bk:(r()<.5?0:1),o=1-k,rel=z==null?2:Math.max(1,Math.min(3,k?4-z:z)),G=cap(TM[k]);
    if(bk!=null&&!ok(bk,bp))bp=pick(bk,[2]);
    // kto zaczyna minutę z piłką i co robi: podanie do partnera albo strata (z silnika; przy starszych meczach relacja dobiera zawodników sama)
    const quiet=!E.some(e=>'bofmsgiu'.includes(e[2])),isAct=E.some(e=>e[2]==='b'||e[2]==='o'),hasB=!!(D.ps&&D.ps.length>=3*m&&(D.ps[3*m-1]==='k'||D.ps[3*m-1]==='x')&&(D.ps.length%3===0||D.ps.length>=270));
    let p0,from,to,turn,h,named=false,fNamed=false,pre='',passDone=false;const hn=()=>{const f=nm(k,h);if(!named)return f;named=false;return sn(f)};
    if(hasB){turn=D.ps[3*m-1]==='x';p0=turn?o:k;from=ABC.indexOf(D.ps[3*m-3]);to=ABC.indexOf(D.ps[3*m-2]);if(!ok(p0,from))from=pick(p0,[2]);if(!ok(k,to))to=pick(k,[2],turn?-1:from)}
    else{const st0=m===1||m===H1+1||bk==null;p0=st0?k:bk;from=st0?pick(k,[3]):bp;turn=p0!==k;to=turn?pick(k,[2,1]):quiet?pick(k,rel===1?(r()<.2?[0]:[1]):rel===2?[2]:[3,2],from):from}
    let F=nm(p0,from);
    // ścieżka piłki w tej minucie do boiska na żywo: [ułamek minuty, drużyna, zawodnik, miejsce]. Nie losuje niczego, więc nie zmienia relacji
    const W=[[0,p0,from,m===1||m===H1+1||pe==='g'?'ko':null]],wp=(t,a,q,o)=>W.push([Math.min(.97,Math.max(t,W[W.length-1][0]+.07)),a,q,o||null]);
    trk[m]={w:W,z:z==null?2:z,cn:cn.map(x=>x.slice()),on:on.map(x=>x.slice()),off:[{...off[0]},{...off[1]}],b:[]};const bd=(t,d,im,a,q)=>trk[m].b.push([t,d,im,a,q]);for(const e of E)if(e[2]==='c'||e[2]==='z')bd(.02,.34,'zmiana',e[1],e[4]!=null?e[4]:e[3]);
    if(m===1||m===H1+1||bk==null){say((m===1?'Pierwszy gwizdek. ':m===H1+1?'Początek drugiej połowy. ':'')+`Od środka zaczynają ${TM[p0]}, piłkę ma ${F}.`);F=sn(F);fNamed=true}
    else if(pe==='g'){say(one('ko',[`${cap(TM[p0])} wznawiają grę od środka, piłkę ma ${F}.`,`Piłka wraca na środek boiska. Zaczynają ${TM[p0]}, przy piłce ${F}.`,`Po golu grę od środka wznawia ${F}.`]));F=sn(F);fNamed=true}
    else pre=pe==='m'?one('pm',['wznawia grę od bramki','ustawia piłkę na piątym metrze i wznawia grę','wybija piłkę od bramki']):pe==='s'?one('ps',['po udanej interwencji wprowadza piłkę do gry','wyrzuca piłkę ręką po swojej obronie','uspokaja grę i podaje nogą']):pe==='u'?one('pu',['wznawia grę z rzutu wolnego','szybko rozgrywa rzut wolny','ustawia piłkę i wznawia grę']):pe==='o'?'wznawia grę z rzutu wolnego po spalonym rywala':'';
    const pre0=pre;if(turn){const N=nm(k,to);
      say(pre?one('tp',[`${F} ${pre}, ale podanie przecina ${N}.`,`${F} ${pre}, lecz piłkę przejmuje ${N}.`,`${F} ${pre}. Zagranie jest niedokładne i piłkę ma ${N}.`])
        :from===gkOf(p0)?one('tg',[`${F} wybija piłkę daleko w pole, w powietrzu wygrywa ją ${N}.`,`${F} zagrywa długo od bramki, ale nie do adresata. Piłkę zgarnia ${N}.`,`${F} zagrywa nogą do partnera, ale niedokładnie. Piłkę ma ${N}.`,`${F} próbuje rozpocząć akcję krótkim podaniem, pressing rywala działa i piłkę przejmuje ${N}.`])
        :one('tt',[`${F} traci piłkę w pojedynku, przejmuje ją ${N}.`,`Niedokładne podanie, które zagrał ${F}. Piłkę przejmuje ${N}.`,`${N} odbiera piłkę rywalowi. Stracił ją ${F}, teraz przy piłce są ${TM[k]}.`,`${F} za długo zwleka z podaniem i ${N} wyłuskuje mu piłkę spod nóg.`,`${F} próbuje dryblingu, ale ${N} jest szybszy i zabiera piłkę.`,`${N} czyta zamiar rywala i przechwytuje podanie, które zagrał ${F}.`,`${F} podaje w poprzek boiska prosto pod nogi rywala. Dziękuje ${N}.`,`Twarde wejście barkiem, czysto: ${N} zabiera piłkę, a ${F} zostaje na murawie. Sędzia każe grać dalej.`,`${F} źle przyjmuje piłkę, ta odskakuje mu na dwa metry i dopada do niej ${N}.`,`${F} chce zagrać piętą, ale ${N} to przewidział i ma piłkę.`,`${N} dopada do rywala, zanim ten zdążył się odwrócić. ${F} traci piłkę.`,`Za mocne podanie, ${F} nie trafił do partnera. Piłkę zbiera ${N}.`,`Pressing ${TMG[k]} przynosi efekt: ${F} nie ma do kogo zagrać i traci piłkę. Ma ją ${N}.`]));
      pre='';h=to;named=true;passDone=true}
    else if(isAct&&to!==from){const Tn=nm(k,to);
      say(pre?`${F} ${pre}, piłkę dostaje ${Tn}.`:one('lp',[`${F} zagrywa do partnera, piłkę ma ${Tn}.`,`${F} podaje, przyjmuje ${Tn}.`,`${F} oddaje piłkę, dostaje ją ${Tn}.`,`${F} rozgląda się i gra do boku. Tam jest ${Tn}.`,`Krótkie podanie: ${F} oddaje piłkę, przejmuje ją ${Tn}.`,`${F} wypatrzył wolnego partnera. Piłkę ma ${Tn}.`]));pre='';h=to;named=true;passDone=true}
    else{h=from;named=fNamed}
    {const tk=turn&&from!==gkOf(p0)&&!pre0&&!/przechwy|iedokładn|podaje|przecina|zagrani/.test(out[out.length-1][1]);if(h!==from||k!==p0)wp(tk?.26:.2,k,h,tk?'tk':null)}
    const cT=E.some(e=>e[2]==='p'||(e[2]==='f'&&e[4]>0))?.44:.62,reb=E.find(e=>'gsm'.includes(e[2])&&(e[2]==='g'?e[5]:e[4])===5);let rt=0,fk=false,dfk=false,pen=false,played=false,ek=k,ep=h,et='';
    // sytuacja pod bramką: to samo zdanie niezależnie od tego, jak akcja się skończy, żeby wynik był niewiadomą do końca
    const setup=(s,x,kd)=>{const X=nm(s,x),Xs=X.split(' ').pop();stg=2;wp(reb?.4:.49,s,x,'d'+(kd===0?0:kd===2?2:1));
      say(kd===0?one('sk0',[`${X} nie ma komu podać, więc próbuje z dystansu…`,`${X} uderza z ponad dwudziestu metrów…`,`Nikt nie atakuje strzelca: ${X} przymierza zza pola karnego…`,`${X} schodzi z piłką do środka i decyduje się na strzał z daleka…`,`Piłka odbija się przed polem karnym, dopada do niej ${X} i uderza bez przyjęcia…`])
        :kd===2?one('sk2',[`${X} ucieka obrońcom i jest sam na sam z bramkarzem…`,`Błąd w ustawieniu obrony! ${X} ma przed sobą tylko bramkarza…`,`Stuprocentowa sytuacja: ${X} dostaje piłkę na piątym metrze…`,`${X} wychodzi czysto za plecy obrońców, bramkarz zostaje na linii…`,`Świetne podanie rozcina obronę. ${X} jest w polu karnym zupełnie sam…`])
        :x===h?one('su0',[`${Xs} widzi lukę w obronie i rusza na bramkę…`,`${Xs} nie ogląda się na partnerów, składa się do strzału…`,`${Xs} mija jednego rywala, jest na skraju pola karnego…`,`${Xs} ma trochę miejsca, podnosi głowę i uderza…`])
        :rt?one('su1',[`Piłka idzie na skrzydło i wraca dośrodkowaniem w pole karne. Wyskakuje do niej ${X}…`,`Wrzutka z boku boiska, piłka spada pod nogi. Dopada do niej ${X}…`,`Akcja skrzydłem, płaskie zagranie przed bramkę. Zamyka je ${X}…`,`Dośrodkowanie na długi słupek, tam czeka ${X}…`,`Piłka zagrana wzdłuż linii, zgranie do środka i z pierwszej piłki uderza ${X}…`])
        :one('su2',[`Prostopadłe podanie dostaje ${X}, wychodzi na pozycję…`,`Jeszcze jedno podanie i ${X} ma piłkę na szesnastym metrze. Składa się do strzału…`,`${X} dostaje piłkę przed polem karnym, przekłada ją na lepszą nogę…`,`Szybka klepka w środku i ${X} jest przed obrońcami. Uderza…`,`Piłka trafia pod nogi: ${X} ma ją w polu karnym, bramkarz wychodzi z bramki…`]));stg=3};
    for(const e of E){const t=e[2],s=e[1];
      if(t==='t')notes.push(m<=1&&e[4]!==1?`${tn(s)}: od pierwszej minuty ${TXT[e[3]]||TXT.n}.`:e[4]===1?`${tn(s)}: zmiana taktyki, ${TXT[e[3]]||TXT.n}.`
        :(()=>{const ld=sc[s]-sc[1-s];return e[3]==='o'?(ld<0?one('to',[`Trener ${tn(s)} daje sygnał do ataku. ${cap(TM[s])} przesuwają się wyżej i grają odważniej.`,`${tn(s)}: zmiana nastawienia, od teraz gra ofensywna. ${cap(TM[s])} muszą gonić wynik.`,`Ławka ${tn(s)} reaguje. Więcej zawodników pod polem karnym rywala, mniej asekuracji z tyłu.`])
          :one('to0',[`Trener ${tn(s)} nie chce remisu i daje sygnał do ataku. ${cap(TM[s])} przesuwają się wyżej.`,`Ławka ${tn(s)} idzie po zwycięstwo: więcej zawodników pod polem karnym rywala.`]))
        :e[3]==='d'?(ld>=3?one('td3',[`Wynik jest bezpieczny. Trener ${tn(s)} każe oszczędzać siły i spokojnie rozgrywać piłkę.`,`${tn(s)} kontroluje mecz. Przy takim prowadzeniu nie ma po co forsować tempa.`])
          :ld<=-3?one('tdm',[`Trener ${tn(s)} cofa zespół, żeby nie stracić kolejnych goli.`,`Ławka ${tn(s)} ogranicza straty: wszyscy za linię piłki.`])
          :ld===0?one('td0',[`Trener ${tn(s)} zadowala się remisem i cofa zespół.`,`${tn(s)}: od teraz gra defensywna. Punkt z takim rywalem to dobry wynik.`])
          :one('td',[`Trener ${tn(s)} cofa zespół. ${cap(TM[s])} bronią teraz wyniku.`,`${tn(s)}: zmiana nastawienia, od teraz gra defensywna. Liczy się pilnowanie własnej bramki.`,`Ławka ${tn(s)} uspokaja zawodników i każe im wrócić za linię piłki.`]))
        :ld<0?one('tnm',[`Trener ${tn(s)} odpuszcza pogoń. Zespół wraca do zwykłego ustawienia.`,`${tn(s)}: koniec szturmu. Przy takim wyniku liczy się już tylko spokojne dogranie meczu.`])
          :one('tn',[`Trener ${tn(s)} wraca do zwykłego ustawienia. ${cap(TM[s])} nie muszą już ryzykować.`,`${tn(s)} uspokaja grę: koniec szturmu, wraca gra normalna.`])})());
      else if(t==='c')notes.push(e[4]!=null?((by[m-1]||[]).some(x=>x[2]==='j'&&x[1]===s&&x[3]===e[3])?`Kontuzjowany ${nm(s,e[3])} opuszcza boisko. W drużynie ${tn(s)} zastępuje go ${nm(s,e[4])}.`:`Zmiana w drużynie ${tn(s)}: schodzi ${nm(s,e[3])}, wchodzi ${nm(s,e[4])}.`):`Zmiana w drużynie ${tn(s)}: schodzi ${nm(s,e[3],m-1)}, wchodzi ${nm(s,e[3])}.`);
      else if(t==='k'){const c=TCARDS.find(x=>x.id===e[3]);if(c)notes.push(`${tn(s)} zagrywa kartę taktyczną: <b>${esc(c.n)}</b> (${esc(c.d.charAt(0).toLowerCase()+c.d.slice(1))}).`)}
      else if(t==='fm')notes.push(`${tn(s)} zmienia ustawienie z ${esc(e[5])} na ${esc(e[3])}.`);
      else if(t==='z')notes.push(`Zmiana w drużynie ${tn(s)}: schodzi ${nm(s,e[3])}, wchodzi ${nm(s,e[4])}.`);
      else if(t==='o'){played=true;const Hn=hn();say((pre?`${Hn} ${pre}. `:'')+one('o1',[`${pre?'Od razu':Hn} posyła długie podanie za linię obrony…`,`${pre?'Szybko':Hn} zagrywa prostopadle do napastnika…`,`${pre?'Bez namysłu':Hn} szuka napastnika zagraniem nad obrońcami…`]));pre='';stg=3;const XL=line(k,3).filter(q=>q!==h),XQ=XL.length?XL[m%XL.length]:on[k].slice(1).filter(q=>q!==h&&!off[k][q]).pop(),XN=nm(k,XQ);say(one('o2',[`Sędzia liniowy podnosi chorągiewkę. Na spalonym był ${XN}.`,`Spalony, pułapka ofsajdowa ${TMG[o]} zadziałała. Złapał się na nią ${XN}.`,`Gwizdek. ${XN} ruszył za wcześnie, spalony.`]));ek=o;ep=pick(o,[1]);et='o';wp(.6,k,XQ,'d1');bd(.68,.3,'rozny',k,XQ)}
      else if(t==='b'){played=true;rt=e[3]?1:0;const s2=ok(k,e[5])?e[5]:pick(k,[2],h),S2=nm(k,s2),Hn=hn();if(s2!==h)wp(.34,k,s2,rt?'wg':'a');else if(rt)wp(.36,k,h,'wg');
        if(s2===h)say(pre?`${Hn} ${pre} i sam rusza z piłką do przodu.`:one('b0',[`${Hn} sam rusza z piłką do przodu.`,`${Hn} nie szuka partnera, tylko prowadzi piłkę w stronę bramki rywala.`,`${Hn} przyspiesza z piłką przy nodze, rywale cofają się pod własne pole karne.`,`${Hn} bierze grę na siebie i wchodzi z piłką na połowę rywala.`]));
        else say(pre?one('bp',[`${Hn} ${pre}, piłkę w środku pola przyjmuje ${S2}.`,`${Hn} ${pre}. Akcję ${TMG[k]} rozprowadza ${S2}.`,`${Hn} ${pre}, a w środku boiska czeka już ${S2}.`])
          :h===gkOf(k)?one('bg',[`${Hn} zagrywa krótko od bramki, piłkę w środku pola przyjmuje ${S2}.`,`${Hn} wyrzuca piłkę ręką do partnera. Akcję ${TMG[k]} rozprowadza ${S2}.`,`${Hn} gra długą piłkę na środek boiska, opanowuje ją ${S2}.`])
          :one('bb',[`${Hn} rusza z piłką i podaje do środka, gdzie przyjmuje ją ${S2}.`,`${Hn} podnosi głowę i zagrywa do partnera. Akcję ${TMG[k]} rozprowadza ${S2}.`,`${G} przyspieszają: ${Hn} oddaje piłkę, ma ją ${S2}.`,`${Hn} gra krótko do najbliższego partnera. Z piłką rusza ${S2}.`,`${Hn} mija rywala i odgrywa do tyłu. Tempo akcji nadaje ${S2}.`,`${Hn} zagrywa między liniami, piłkę przyjmuje ${S2} i obraca się w stronę bramki.`,`Dwa szybkie podania i ${G.toLowerCase()} są pod polem karnym rywala. Piłkę ma ${S2}.`]));
        pre='';h=s2;ep=h}
      else if(t==='u'){played=true;const FO=nm(s,e[3]),vi=ok(1-s,e[4])?e[4]:h,V=nm(1-s,vi);const ea=e[5]===1||e[5]===2;wp(ea?.35:.46,1-s,vi,e[5]===2?'d2':e[5]===1?'d0':null);trk[m].f={t:ea?.4:.55,a:[s,e[3]],v:[1-s,vi],d:ea?.1:.32};bd(ea?.41:.57,ea?.12:.2,'gwizdek',1-s,vi);
        if(e[5]===2){stg=2;say(one('u2',[`${V} wpada z piłką w pole karne i pada po wejściu rywala. Faulował ${FO}. Sędzia wskazuje na jedenasty metr!`,`${FO} spóźnia się z wślizgiem w polu karnym i podcina rywala. Poszkodowany ${V}, będzie rzut karny dla ${TMG[1-s]}!`,`Zamieszanie w szesnastce, ${FO} ciągnie rywala za koszulkę. Gwizdek! Rzut karny dla ${TMG[1-s]}.`]),myK==null?'info':1-s===myK?'win':'loss')}
        else if(e[5]===1){stg=2;say(one('u1',[`${rt?'Po zagraniu na skrzydło':'Po podaniu środkiem'} przy piłce jest ${V}, ale tuż przed polem karnym fauluje go ${FO}. Rzut wolny dla ${TMG[1-s]}.`,`${V} wpada z piłką pod pole karne i pada po wejściu rywala. Faulował ${FO}, rzut wolny dla ${TMG[1-s]}.`,`${FO} ratuje się faulem tuż przed szesnastką. Poszkodowany ${V}, będzie rzut wolny z groźnej pozycji.`]))}
        else{const Hn=hn();stg=1;say(vi===h?`${Hn} ${pre?pre+', prowadzi piłkę':'prowadzi piłkę'} ${rel===1?'na własnej połowie':rel===3?'na połowie rywala':'w środku pola'}.`:`${Hn} ${pre?pre+' i podaje':'podaje'} do przodu, piłkę przyjmuje ${V}.`);stg=2;
          say(one('u0',[`${FO} spóźnia się z wejściem i fauluje.`,`${FO} ciągnie rywala za koszulkę. Gwizdek.`,`${FO} zatrzymuje go nieprzepisowo.`,`${FO} zahacza go od tyłu, faul.`,`Ostre wejście: ${FO} trafia w nogi rywala.`,`${FO} przerywa akcję faulem taktycznym.`])+` Rzut wolny dla ${TMG[1-s]}.`);pre='';ek=1-s;ep=vi;et='u'}
        h=vi}
      else if(t==='j'){trk[m].j=[s,e[3]];bd(.62,.36,'apteczka',s,e[3]);say(`<i class="inj" role="img" aria-label="kontuzja"></i>${one('kj',['nie podnosi się z murawy, na boisko wbiegają masażyści.','trzyma się za nogę i daje znak, że nie jest w stanie grać dalej.','po tym starciu długo leży na boisku. Wygląda to na kontuzję.'].map(x=>nm(s,e[3])+' '+x))}`,'red')}
      else if(t==='p'){played=true;pen=true;stg=2;const X=nm(s,e[3]);wp(.57,s,e[3],'pk');say(one('pk',[`Piłkę na jedenastym metrze ustawia ${X}. Krótki rozbieg…`,`Do rzutu karnego podchodzi ${X}. Bramkarz tańczy na linii…`,`${X} bierze piłkę i sam ustawia ją na wapnie. Gwizdek sędziego…`]));stg=3;h=e[3]}
      else if(t==='y'){bd(cT,cT<.5?.11:.27,'zolta',s,e[3]);say(`<i class="yc" role="img" aria-label="żółta kartka"></i>${one('yc',['Żółta kartka:','Sędzia sięga po żółtą kartkę. Ukarany:','Jest żółta kartka, dostaje ją'])} ${nm(s,e[3])}.`,'yel');ycN++;if(ycN===4||ycN===7)say(`To już ${ycN}. żółta kartka w tym meczu, sędzia ma sporo pracy.`,'yel')}
      else if(t==='r'){bd(cT,cT<.5?.11:.27,'czerwona',s,e[3]);trk[m].r=[s,e[3]];trk[m].rt=cT;say(`<i class="rcd" role="img" aria-label="czerwona kartka"></i>${e[4]===2?'Druga żółta kartka, a więc czerwona!':'Czerwona kartka za brutalny faul!'} ${nm(s,e[3])} schodzi z boiska, ${TM[s]} grają dalej w osłabieniu.`,'red');off[s][e[3]]=1}
      else if(t==='f'){played=true;fk=true;stg=2;const T=nm(s,e[3]);dfk=e[4]===2;wp(e[4]===0?.59:.55,s,e[3],e[4]===0?'co':dfk?'fd':'fk');
        say(dfk?one('f2',[`Piłkę ustawia ${T}. Mur stoi, będzie uderzał bezpośrednio…`,`${T} bierze długi rozbieg, bramkarz ustawia mur…`,`Dobra odległość do strzału. Do piłki podchodzi ${T} i nie szuka partnerów…`]):e[4]===1?one('f1',[`Do piłki podchodzi ${T} i dośrodkowuje w pole karne…`,`Piłkę ustawia ${T}. Wrzutka na piąty metr…`,`${T} bierze krótki rozbieg i posyła piłkę w tłum zawodników…`]):e[4]===0?one('f0',[`${rt?'Dośrodkowanie ze skrzydła':'Strzał sprzed pola karnego'} blokują obrońcy, piłka wychodzi za linię końcową. Rzut rożny dla ${TMG[s]}, dośrodkowuje ${T}…`,`Obrońca wybija piłkę za linię końcową. Do narożnika idzie ${T} i wrzuca w pole karne…`,`Będzie rzut rożny dla ${TMG[s]}. Dośrodkowuje ${T}, piłka leci na bliższy słupek…`,`Bramkarz paruje piłkę za linię końcową. Rzut rożny, w narożniku ustawia ją ${T}…`,`Piłka po rykoszecie wychodzi na rzut rożny. ${T} wrzuca na dalszy słupek…`,`Kolejny rzut rożny dla ${TMG[s]}. ${T} tym razem gra krótko i dopiero potem dośrodkowuje…`,`Rzut rożny. ${T} podnosi rękę, to sygnał dla partnerów, i posyła piłkę w pole karne…`]):`Stały fragment gry dla ${TMG[s]}. Dośrodkowuje ${T}…`);h=e[3];stg=3}
      else if(t==='i'){played=true;const d=nm(s,e[3]),wi=()=>wp(fk||e[4]!=null?.7:.32,s,e[3],dfk?'mr':fk?'hd':e[4]!=null?'tk':'tk');
        if(dfk)say(one('iw',[`Prosto w mur! Odbitą piłkę zbiera ${d}.`,`Mur wyskoczył i zatrzymał strzał. Piłkę wybija ${d}.`,`Za nisko, piłka odbija się od muru i trafia pod nogi, ma ją ${d}.`]));
        else if(fk)say(one('if',[`${d} wygrywa pojedynek w powietrzu i wybija piłkę.`,`${d} jest pierwszy przy piłce i oddala zagrożenie.`,`Dośrodkowanie jest za długie, piłkę spokojnie przejmuje ${d}.`,`Zamieszanie w polu karnym, ale ${d} wybija piłkę jak najdalej od bramki.`,`${d} wyskakuje najwyżej i głową oddala niebezpieczeństwo.`,`Bramkarz wychodzi do dośrodkowania i piąstkuje, a piłkę zbiera ${d}.`,`Piłka przelatuje nad wszystkimi, po drugiej stronie ma ją już ${d}.`,`${d} ubiega napastnika na bliższym słupku i wybija piłkę.`]));
        else if(e[4]==null)say(`${d} odbiera piłkę i przerywa akcję rywali.`);
        else{setup(1-s,e[4]);say(one('ib',[`${d} rzuca się pod nogi i blokuje strzał!`,`${d} w ostatniej chwili wybija mu piłkę spod nogi.`,`${d} zdążył z interwencją, strzał zablokowany.`,`Nic z tego: ${d} wygrywa pojedynek i zabiera piłkę.`,`${d} czyta zamiar rywala i czystym wślizgiem kończy akcję.`,`${d} ustawia się idealnie i nie daje się minąć.`,`${d} dogania rywala i w pełnym biegu wybija mu piłkę.`,`${d} wchodzi barkiem, czysto, i akcja się kończy.`,`${d} przewiduje podanie i ucina je w zarodku.`])+tnote(s,e[3],['o','v']))}
        wi();ek=s;ep=e[3];et='i'}
      else if(t==='m'&&e[4]===3){played=true;stg=3;say(one('pm3',['Pudło! Piłka mija słupek, rzut karny zmarnowany.','Wysoko nad poprzeczką! Strzelec chowa twarz w dłoniach.','Słupek! Piłka wychodzi w pole, karny niewykorzystany.']),'yel');ek=1-s;ep=gkOf(1-s);et='m';wp(.7,s,-1,'M')}
      else if(t==='m'&&(e[4]===4||e[4]===5)){played=true;stg=3;say(e[4]===4?one('m4',['Tuż nad poprzeczką! Bramkarz tylko odprowadził piłkę wzrokiem.','Piłka minęła mur, ale i słupek.','Za lekko podkręcony, piłka wychodzi obok bramki.','Wysoko nad bramką, z tego rzutu wolnego nic nie będzie.']):one('m5',['Dobitka nad bramką! Miał przed sobą pustą połowę bramki.','Dobitka obok słupka, obrońcy oddychają z ulgą.','Nie trafił czysto w piłkę i dobitka mija bramkę.']));ek=1-s;ep=gkOf(1-s);et='m';wp(.7,s,-1,'M')}
      else if(t==='m'){played=true;setup(s,e[3],e[4]);say(one(e[4]===0?'m0':e[4]===2?'m2':'m',e[4]===0?['Daleko od bramki.','Piłka leci wysoko nad poprzeczką, bramkarz nawet się nie ruszył.','Mocno, ale niecelnie.','Strzał z dystansu mija słupek o dobry metr.','Piłka szybuje nad bramką i ląduje za reklamami.']:e[4]===2?['Niewiarygodne! Z kilku metrów obok bramki.','Fatalne pudło, to powinien być gol.','Trafia w słupek! Piłka wraca w pole i obrońcy ją wybijają.','Za długo zwlekał i uderzył nad poprzeczką. Zmarnowana setka.','Poprzeczka! Piłka odbija się od niej i wychodzi w pole.']:['Obok słupka!','Wysoko nad poprzeczką.','Piłka mija bramkę o centymetry.','Niecelnie, piłka ląduje na trybunach.','Minimalnie obok, bramkarz tylko odprowadził piłkę wzrokiem.','Źle trafia w piłkę i strzał wychodzi daleko od bramki.','Piłka ociera się o słupek i wychodzi za linię końcową.','Za mocno odchylony, piłka leci nad bramką.','Strzał z trudnej pozycji, piłka przelatuje wzdłuż bramki i nikt jej nie dotyka.','Obrońca zdążył go przycisnąć i uderzenie wyszło bardzo niecelne.']));ek=1-s;ep=gkOf(1-s);et='m';wp(.7,s,-1,'M')}
      else if(t==='s'&&e[4]===3){played=true;stg=3;const K=nm(1-s,gkOf(1-s));say(one('ps3',[`${K} broni rzut karny! Wyczuł strzelca i odbił piłkę.`,`Obroniony! ${K} rzuca się w dobry róg i zatrzymuje strzał z jedenastu metrów.`,`${K} zostaje do końca na nogach i łapie piłkę. Karny obroniony!`]),'yel');ek=1-s;ep=gkOf(1-s);et='s';wp(.7,1-s,gkOf(1-s),'S')}
      else if(t==='s'&&(e[4]===4||e[4]===5)){played=true;stg=3;const K=nm(1-s,gkOf(1-s));say((e[4]===4?one('s4',[`${K} wyciąga się i wybija piłkę zmierzającą pod poprzeczkę!`,`${K} widział piłkę od początku i łapie ją przy słupku.`,`Strzał nad murem, ale ${K} jest na miejscu.`]):one('s5',[`${K} broni drugi raz z rzędu! Co za refleks.`,`${K} zdążył się podnieść i zatrzymuje także dobitkę!`,`Dobitka prosto w bramkarza. ${K} przykrywa piłkę ciałem.`]))+tnote(1-s,gkOf(1-s),['b']));ek=1-s;ep=gkOf(1-s);et='s';wp(.7,1-s,gkOf(1-s),'S')}
      else if(t==='s'&&reb){played=true;setup(s,e[3],e[4]);stg=2;const K=nm(1-s,gkOf(1-s)),R=nm(s,reb[3]);wp(.56,1-s,gkOf(1-s),'S');say(one('rb',[`${K} odbija piłkę przed siebie, a tam jest już ${R}…`,`${K} broni, ale nie łapie piłki. Dopada do niej ${R}…`,`${K} paruje strzał pod nogi rywala. Dobija ${R}…`]));wp(.63,s,reb[3],'d2');bd(.57,.1,'obrona',1-s,gkOf(1-s));h=reb[3]}
      else if(t==='s'){played=true;setup(s,e[3],e[4]);const K=nm(1-s,gkOf(1-s));say(one(e[4]===0?'s0':e[4]===2?'s2':'s',e[4]===0?[`${K} widzi piłkę przez cały czas i łapie ją pewnie.`,`${K} paruje mocny strzał nad poprzeczkę.`,`Piłka leci w środek bramki, ${K} nie ma z nią kłopotu.`,`${K} odbija piłkę przed siebie, ale obrońcy są przy niej pierwsi.`]:e[4]===2?[`${K} wygrywa pojedynek sam na sam!`,`${K} wychodzi z bramki, skraca kąt i odbija piłkę nogami!`,`Co za parada! ${K} ratuje zespół w sytuacji, w której wszyscy widzieli już gola.`,`${K} do końca stoi na nogach i zatrzymuje strzał z bliska.`]:[`${K} broni!`,`${K} odbija piłkę na bok i łapie ją przy drugiej próbie.`,`Świetna interwencja, ${K} wyciąga się jak struna.`,`Prosto w bramkarza, ${K} łapie bez kłopotu.`,`${K} wygrywa ten pojedynek, piłka zostaje w jego rękach.`,`Strzał jest celny, ale ${K} stoi tam, gdzie trzeba.`,`${K} instynktownie odbija piłkę nogą, a potem ją nakrywa.`,`${K} rzuca się w róg i zbija piłkę do boku.`,`Mocny strzał, ale ${K} jest dobrze ustawiony i wybija piłkę pięściami.`,`${K} zostaje na linii do końca i odbija piłkę barkiem.`])+tnote(1-s,gkOf(1-s),['b']));ek=1-s;ep=gkOf(1-s);et='s';wp(.7,1-s,gkOf(1-s),'S')}
      else if(t==='g'){played=true;const X=nm(s,e[3]),a=e[4]!=null&&e[4]!==e[3]?nm(s,e[4]):null;
        if(e[5]===3){stg=3;say(one('gp',['GOL! Pewnie wykonany rzut karny, bramkarz rzucił się w drugi róg.','GOL! Mocno pod poprzeczkę, bramkarz bez szans.','GOL! Bramkarz wyczuł intencje, ale strzał był zbyt precyzyjny.'])+` ${tn(0)} ${sc[0]+(s===0)}:${sc[1]+(s===1)} ${tn(1)}.`+gctx(s,e[3]),myK==null||s===myK?'win':'loss')}
        else if(e[5]===4){stg=3;say(one('g4',['GOL! Prosto z rzutu wolnego, piłka przelatuje nad murem i wpada w okienko!','GOL! Podkręcona piłka mija mur i ląduje przy słupku, bramkarz nawet nie drgnął.','GOL z rzutu wolnego! Bramkarz sięgnął piłki, ale nie zdołał jej zatrzymać.'])+` ${tn(0)} ${sc[0]+(s===0)}:${sc[1]+(s===1)} ${tn(1)}.`+gctx(s,e[3]),myK==null||s===myK?'win':'loss')}
        else if(e[5]===5){stg=3;say(one('g5',['GOL! Dobitka z bliska, bramkarz nie zdążył się podnieść.','GOL! Pierwszy przy odbitej piłce i do pustej bramki.','GOL! Bramkarz obronił raz, przy dobitce był bez szans.'])+` ${tn(0)} ${sc[0]+(s===0)}:${sc[1]+(s===1)} ${tn(1)}.`+gctx(s,e[3]),myK==null||s===myK?'win':'loss')}
        else if(fk){stg=3;say(one('gf',[`GOL! Najwyżej wyskakuje ${X} i głową pokonuje bramkarza.`,`GOL! Piłka spada pod nogi, a ${X} z bliska wpycha ją do siatki.`,`GOL! ${X} uprzedza obrońców i trafia przy słupku.`])+(a?` Dośrodkowywał ${a}.`:'')+` ${tn(0)} ${sc[0]+(s===0)}:${sc[1]+(s===1)} ${tn(1)}.`+gctx(s,e[3])+(a?tnote(s,e[4],['d']):''),myK==null||s===myK?'win':'loss')}
        else{setup(s,e[3],e[5]);say(one(e[5]===0?'g0':e[5]===2?'g2':'g',e[5]===0?['GOL! Co za uderzenie z dystansu, piłka wpada w samo okienko!','GOL! Mocny strzał zza pola karnego, bramkarz był zasłonięty.','GOL! Piłka po rykoszecie myli bramkarza i wpada do siatki.','GOL! Bramkarz sięgnął piłki końcami palców, ale strzał był za mocny.','GOL! Bomba z dwudziestu pięciu metrów, piłka jeszcze przyspiesza po koźle.','GOL! Podkręcony strzał zza szesnastki mija bramkarza i wpada przy dalszym słupku.','GOL! Nikt nie doskoczył do strzelca, a on przymierzył idealnie.']:e[5]===2?['GOL! Z zimną krwią obok wychodzącego bramkarza.','GOL! Kładzie bramkarza zwodem i trafia do pustej bramki.','GOL! Pewne wykończenie z kilku metrów.','GOL! Podcinka nad bramkarzem, piłka spokojnie wpada do siatki.','GOL! Czeka do końca na ruch bramkarza i posyła piłkę w drugi róg.','GOL! Mija bramkarza i z ostrego kąta trafia do siatki.','GOL! Strzał między nogami bramkarza, nie do obrony.']:['GOL! Piłka w siatce, bramkarz bez szans.','GOL! Bramkarz dotknął piłki, ale nie zdołał jej zatrzymać.','GOL! Idealnie przy słupku.','GOL! Piłka wpada pod poprzeczkę.','GOL! Bramkarz rzucił się w drugi róg.','GOL! Precyzyjne uderzenie po ziemi.','GOL! Strzał z pierwszej piłki, bramkarz nie zdążył zareagować.','GOL! Piłka odbija się jeszcze od słupka i wpada do bramki.','GOL! Uderzenie w krótki róg, tam bramkarz się go nie spodziewał.','GOL! Spokojnie, technicznie, obok interweniującego obrońcy.'])+(a?` ${one('ga',['Asysta:','Podawał','Ostatnie podanie zagrał','Akcję wypracował'])} ${a}.`:'')+` ${tn(0)} ${sc[0]+(s===0)}:${sc[1]+(s===1)} ${tn(1)}.`+gctx(s,e[3])+tnote(s,e[3],e[5]===0?['s','f']:e[5]===2?['v','f','a']:['f','a','s','v'])+(a?tnote(s,e[4],['p','d']):''),myK==null||s===myK?'win':'loss')}
        if(fk&&e[5]!==3&&e[5]!==4)wp(.64,s,e[3],'d2');wp(.7,s,-1,'G');sc[s]++;ek=1-s;ep=pick(1-s,[3]);et='g'}
    }
    stg=1;
    if(!played&&passDone){const Hn=hn();say(one('tq',[`${Hn} uspokaja grę i rozgląda się za partnerami.`,`${Hn} od razu szuka podania do przodu, ale nie ma komu zagrać.`,`${Hn} osłania piłkę i czeka, aż partnerzy wyjdą na pozycje.`,`${Hn} wyprowadza piłkę spod pressingu i uspokaja tempo.`,`${Hn} cofa piłkę do obrońców, ${TM[k]} zaczynają budować akcję.`,`${Hn} ma przed sobą wolne pole, ale woli poczekać na kolegów.`]));ep=h}
    else if(!played){const b=to,B=nm(k,b),Hn=hn();if(b!==h)wp(.3,k,b);
      say(pre?(b===h?`${Hn} ${pre} i sam prowadzi piłkę.`:`${Hn} ${pre}, piłkę ${rel===2?'w środku pola ':rel===3?'na połowie rywala ':''}dostaje ${B}.`)
        :b===h?one('p0',[`${Hn} prowadzi piłkę i szuka miejsca do podania.`,`${Hn} holuje piłkę wzdłuż linii, nikt go nie atakuje.`,`${Hn} zwalnia grę i czeka na ruch partnerów.`,`${Hn} przekłada piłkę z nogi na nogę, ${TM[o]} cofają się na własną połowę.`,`${Hn} próbuje minąć rywala, ale musi się wycofać. Piłka zostaje przy nim.`,`${Hn} osłania piłkę ciałem i rozgląda się po boisku.`])
        :h===gkOf(k)?one('pg',[`${Hn} wprowadza piłkę do gry krótkim podaniem, dostaje ją ${B}.`,`${Hn} wybija piłkę od bramki, opanowuje ją ${B}.`,`${Hn} rozgląda się i zagrywa do najbliższego partnera. Przy piłce ${B}.`,`${Hn} czeka, aż rywale się cofną, i podaje. Piłkę ma ${B}.`])
        :rel===1?one('p1',[`${Hn} rozgrywa spokojnie na własnej połowie, piłkę dostaje ${B}.`,`${G} budują akcję od tyłu: ${Hn} zagrywa wszerz boiska, przyjmuje ${B}.`,`${Hn} nie widzi wolnego partnera z przodu i cofa piłkę. Ma ją teraz ${B}.`,`${Hn} oddaje piłkę do tyłu, ${TM[o]} nie atakują wysoko. Przy piłce ${B}.`,`${Hn} przerzuca piłkę na drugą stronę boiska, tam jest ${B}.`,`Spokojna wymiana podań w obronie ${TMG[k]}. ${Hn} gra do boku, piłkę ma ${B}.`,`${Hn} ucieka spod pressingu i zagrywa do partnera. Przyjmuje ${B}.`])
        :rel===2?one('p2',[`${Hn} gra do środka pola, piłkę przyjmuje ${B} i osłania ją przed rywalem.`,`Wymiana podań w środkowej strefie: ${Hn} oddaje piłkę, ma ją ${B}.`,`${Hn} przyspiesza grę krótkim podaniem. ${B} przyjmuje piłkę i rozgląda się za partnerami.`,`${G} utrzymują się przy piłce. ${Hn} zagrywa do boku, tam czeka ${B}.`,`${Hn} mija jednego rywala i podaje dalej. Piłkę w środku boiska ma ${B}.`,`${Hn} zmienia stronę ataku długim podaniem. Piłkę opanowuje ${B}.`,`${Hn} gra na jeden kontakt, ${B} odgrywa i wychodzi na pozycję. Piłka wraca do niego.`,`Walka w środku pola. ${Hn} wygrywa przebitkę i zgrywa do partnera, którym jest ${B}.`])
        :one('p3',[`${G} są już na połowie rywala. ${Hn} zagrywa do przodu, piłkę przed polem karnym ma ${B}, ale obrona stoi ciasno.`,`${Hn} przenosi grę na połowę przeciwnika. ${B} przyjmuje piłkę przy linii bocznej i czeka na wsparcie.`,`Atak pozycyjny ${TMG[k]}: ${Hn} podaje, ${B} zastawia piłkę przed obrońcą i szuka miejsca do dogrania.`,`${Hn} szuka podaniem napastnika. ${B} przyjmuje piłkę tyłem do bramki, ${TM[o]} bronią całą drużyną.`,`${Hn} zagrywa w uliczkę, ale za mocno. ${B} dogania piłkę dopiero przy linii końcowej i musi się cofnąć.`,`${G} krążą z piłką wokół pola karnego. ${Hn} oddaje ją na bok, tam jest ${B}.`,`${Hn} próbuje klepki pod polem karnym. ${B} utrzymuje piłkę, ale nie ma miejsca na strzał.`]));
      ep=b}
    if(D.pe&&D.pe.length>=2*m&&(D.pe[2*m-2]==='0'||D.pe[2*m-2]==='1')){const q=ABC.indexOf(D.pe[2*m-1]);bk=+D.pe[2*m-2];bp=q>=0?q:ep}else{bk=ek;bp=ep}pe=et;
    stg=1;for(const n of notes)say(n);
    stg=3;
    // seria akcji jednej drużyny, podsumowania liczb co jakiś czas i zapowiedź końcówki
    {const att=E.some(e=>e[2]==='b'||e[2]==='f'),gol=E.some(e=>e[2]==='g');
      if(att){if(stK===k)stN++;else{stK=k;stN=1}if(stN===3&&!gol)say(one('mo',[`${G} nie wypuszczają rywala z jego połowy, to już trzecia akcja z rzędu.`,`${G} wyraźnie przyspieszyli. ${cap(TM[o])} bronią się całą drużyną.`,`Napór ${TMG[k]} rośnie, kolejna akcja pod bramką rywala.`]))}
      else if(stK!==k){stK=null;stN=0}
      if(m===30||m-AT[0]===60||m-AT[0]===75){const a=[0,0];for(let q=1;q<=m;q++){const F=[0,0];for(const e of by[q]||[]){if(e[2]==='f'&&e[4]!==2){a[e[1]]++;F[e[1]]=1}else if(e[2]==='m'||e[2]==='s')a[e[1]]++;else if(e[2]==='g'&&!F[e[1]])a[e[1]]++}}
        const ps=pp.slice(0,m),p=ps.length?Math.round(100*(ps.split('0').length-1)/ps.length):50;
        say(`Po ${m<=45?m:m-AT[0]} minutach: strzały ${a[0]}:${a[1]}, posiadanie piłki ${p}% do ${100-p}%.`+(Math.abs(a[0]-a[1])>=4?` ${cap(TM[a[0]>a[1]?0:1])} mają wyraźnie więcej sytuacji.`:''))}
      if(m-AT[0]===80){const d=sc[0]-sc[1];say(d===0?'Ostatnie dziesięć minut i wciąż remis. Jeden błąd może rozstrzygnąć mecz.':Math.abs(d)===1?`Ostatnie dziesięć minut. ${cap(TM[d>0?1:0])} muszą zaryzykować, żeby gonić wynik.`:`Ostatnie dziesięć minut. ${cap(TM[d>0?0:1])} spokojnie kontrolują wynik.`)}}
    if(m===45&&AT[0])say(`Sędzia dolicza ${MINPL[AT[0]]||AT[0]+' min'} do pierwszej połowy.`);if(m===H1)say(`Sędzia kończy pierwszą połowę. Do przerwy ${sc[0]}:${sc[1]}.`);else if(m===90+AT[0]&&AT[1])say(`Koniec regulaminowego czasu. Sędzia dolicza ${MINPL[AT[1]]||AT[1]+' min'}.`);if(m===NT&&fin)say(`Koniec meczu. ${tn(0)} ${sc[0]}:${sc[1]} ${tn(1)}.`);
    {const L=W[W.length-1],a=E.find(e=>e[2]==='s'&&(!reb||e===reb));if(a)bd(.72,.25,'obrona',1-a[1],gkOf(1-a[1]));
      if(L[3]==='M'&&out.some(x=>/[Tt]rafia w słupek|^Słupek|[Pp]oprzeczka!/.test(x[1]))){L[3]='P';W.push([.8,L[1],-1,'R']);bd(.71,.26,'slupek',-2,0)}
      if(m===H1||(m===NT&&fin))bd(.9,.1,'gwizdek',-1,0)}
    txt[m]=out.map(x=>[x[0],x[1],x[2]]);const vis=out.filter(x=>x[0]<=lim),more=out.some(x=>x[0]>lim);let cls='info';for(const x of vis)if(RANK[x[2]]>RANK[cls])cls=x[2];
    if(m===mn){if(more){hk=k;hp=h}else{hk=bk;hp=bp}vsc=more?[sc[0]-E.filter(e=>e[2]==='g'&&e[1]===0).length,sc[1]-E.filter(e=>e[2]==='g'&&e[1]===1).length]:sc.slice();
      if(more&&out.some(x=>x[0]<=lim&&x[0]===3)){/* gol z rzutu rożnego jest już widoczny */}}
    const EV=(lim>=3?['g','r','p','s','m','j','y']:[]).map(q=>E.find(e=>e[2]===q)).find(Boolean),post=/[Ss]łup|oprzecz/.test(vis.map(x=>x[1]).join(' ')),
      im=EV?{g:'gol',r:'czerwona',p:'karny',s:'obrona',m:post?'slupek':'',j:'apteczka',y:'zolta'}[EV[2]]:(q=>q?'zmiana':E.some(e=>e[2]==='f'&&e[4]===0)&&lim>1?'rozny':m===1||m===H1||m===H1+1||m===NT||E.some(e=>e[2]==='u')&&lim>1?'gwizdek':notes.length?'taktyka':'')(E.some(e=>e[2]==='c'||e[2]==='z'));
    rows.push(`<div class="ev ${EV&&EV[2]==='g'?'evg ':''}${cls}${(m>45&&m<=H1)||m>90+AT[0]?' addt':''}"><time>${mLab(D,m)}'${z!=null?`<small>${ZNAME[more&&(z===0||z===4)&&lim<2?(z?3:1):z]}</small>`:''}</time><i class="evi">${im?`<img src="img/mecz/${im}.webp" alt="">`:''}</i><span>${vis.map(x=>x[1]).join(' ')}${more?' <em class="dots" aria-label="akcja trwa">· · ·</em>':''}</span></div>`);
  }
  return {trk,txt,html:rows.reverse().join(''),bk:hk,bp:hp,sc:vsc,more:mn>=1&&phase&&phase<3};
}
// ===== Boisko na żywo =====
// Ruch liczy się z zegara meczu i ze ścieżki piłki zapisanej razem z relacją (mStory: trk), więc każdy widz widzi to samo, a odświeżenie strony niczego nie zmienia.
// Współrzędne: x od bramki gospodarzy (0) do bramki gości (1), y od górnej linii (0) do dolnej (1).
let MP=null,mpRaf=0,mpRep=null;
const MPZ=[.09,.27,.5,.73,.91],mpH=(a,b,c)=>{const x=Math.imul(a*374761393+b*668265263+c*2147483647|0,1274126177);return ((x^(x>>>16))>>>0)/4294967296},mpE=x=>x<=0?0:x>=1?1:x*x*(3-2*x),mpL=(a,b,t)=>a+(b-a)*t;
// miejsce zawodnika w ustawieniu, w układzie własnej drużyny (0 = własna bramka)
function mpBase(cn,j){if(j===0)return [.045,.5];let li,i,n;if(j<=cn[0]){li=.2;i=j-1;n=cn[0]}else if(j<=cn[0]+cn[1]){li=.45;i=j-1-cn[0];n=cn[1]}else{li=.69;i=j-1-cn[0]-cn[1];n=Math.max(1,10-cn[0]-cn[1])}
  const y=(i+1)/(n+1),out=Math.abs(y-.5);return [li+(li<.3?out*.12:li<.6?0:-out*.12),.5+(y-.5)*1.14]}
// z zapisu relacji robi listę punktów piłki: [czas w minutach, x, y, drużyna, zawodnik, miejsce]
function mpBuild(trk,D,txt){
  const cn0=[0,1].map(k=>mCn(D,k,0)),P=[];let last=null;
  for(let m=1;m<trk.length;m++){const T=trk[m];if(!T)continue;const cn=T.cn||cn0;const zx=MPZ[T.z],TX=((txt&&txt[m])||[]).map(z=>z[1]).join(' ');
    for(const w of T.w){const [f,k,q,o]=w,ax=v=>k?1-v:v,h=mpH(m,q+7,k+1),h2=mpH(m,q+31,k+5),j=q<0?-1:T.on[k].indexOf(q);let x,y;
      if(o==='ko'){x=.5;y=.5}else if(o==='a'){const b=mpBase(cn[k],Math.max(0,j));x=ax(.6+h*.08);y=(k?1-b[1]:b[1])*.8+.1+(h2-.5)*.1}
      else if(o==='d0'){x=ax(.75+h*.04);y=.5+(h2-.5)*.4}else if(o==='d1'){x=ax(.855+h*.03);y=.5+(h2-.5)*.32}else if(o==='d2'){x=ax(.91+h*.02);y=.5+(h2-.5)*.18}
      else if(o==='pk'){x=ax(.895);y=.5}else if(o==='wg'){x=ax(.8+h*.07);y=h2<.5?.07+h*.05:.93-h*.05}else if(o==='P'){x=ax(1);y=.5+(h2<.5?-1:1)*.055}else if(o==='R'){x=ax(.86+h*.04);y=.5+(h-.5)*.4}else if(o==='co'){x=ax(.992);y=h<.5?.012:.988}else if(o==='fd'){x=ax(.755+h*.035);y=.5+(h2-.5)*.4}else if(o==='mr'){x=ax(.13+h*.03);y=.5+(h2-.5)*.26}else if(o==='fk'){x=ax(.74+h*.05);y=h2<.5?.2+h*.12:.8-h*.12}
      else if(o==='G'){x=ax(1.014);y=.5+(h-.5)*.075}else if(o==='M'){x=ax(1.03);y=.5+(h2<.5?-1:1)*(.075+h*.1)}else if(o==='S'){x=ax(.035);y=.5+(h-.5)*.07}
      else if((o==='b'||o==='tk')&&last&&last[4]>=0){x=last[1]+(k?1:-1)*.012;y=last[2]+(h<.5?-1:1)*.022}else if(o==='hd'){x=ax(.08+h*.05);y=.5+(h2-.5)*.24}
      else if(j===0){x=ax(.06);y=.5+(h-.5)*.08}
      else{const b=mpBase(cn[k],Math.max(0,j));x=mpL(ax(b[0]+.06),zx+(h-.5)*.1,.72);y=mpL(k?1-b[1]:b[1],.5,.12)+(h2-.5)*.14;
        // relacja mówi o linii bocznej, końcowej albo zmianie strony: piłka jest dokładnie tam
        if(w===T.w[T.w.length-1]&&f>0){if(/przy linii bocznej/.test(TX))y=y<.5?.06+h*.03:.94-h*.03;else if(/na drugą stronę boiska|zmienia stronę ataku/.test(TX))y=last&&last[2]>.5?.1+h*.08:.9-h*.08;else if(/przy linii końcowej/.test(TX)){x=ax(.955);y=y<.5?.16+h*.08:.84-h*.08}}}
      // ten sam zawodnik z piłką w następnej minucie zaczyna tam, gdzie skończył
      if(f===0&&last&&last[3]===k&&last[4]===q&&o!=='ko'){x=last[1];y=last[2]}
      const mv=f===0&&last&&(last[3]!==k||last[4]!==q||last[1]!==x||last[2]!==y);last=[m-1+(mv?.09:f),Math.max(-.018,Math.min(1.018,x)),Math.max(.015,Math.min(.985,y)),k,q,o,mv?1:0,0];P.push(last)}
    // spokojna minuta: zawodnik nie stoi z piłką, tylko rusza z nią dłużej albo gra z najbliższym partnerem i dostaje ją z powrotem
    const g=last?m-last[0]:0,q=last?last[4]:-1,k=last?last[3]:0,o=last&&last[5];
    if(q>=0&&g>.5&&!T.f&&!T.r&&!T.j&&(o==null||o==='a'||o==='b'||o==='tk')&&T.on[k].indexOf(q)>0){const L=last,s=TX;
      if(/prowadzi piłkę|holuje|osłania|mija |minąć|przekłada|sam rusza|dogania/.test(s))L[7]=1;
      else{const ox=k?1-L[1]:L[1],c=[];T.on[k].forEach((z,j)=>{if(!j||z===q||T.off[k][z])return;const b=mpBase(cn[k],j),X=b[0]+(ox-.5)*.42+.065,x=k?1-X:X,y=(k?1-b[1]:b[1])+(L[2]-.5)*.2,d=Math.hypot((x-L[1])*105,(y-L[2])*68);if(d>7&&d<32)c.push([d,z,x,y])});c.sort((a,b)=>a[0]-b[0]);
        const C=c[Math.floor(mpH(m,q,61)*Math.min(3,c.length))];if(C){const cl=v=>Math.max(.03,Math.min(.97,v));P.push([L[0]+g*.32,cl(mpL(C[2],L[1],.25)),cl(mpL(C[3],L[2],.25)),k,C[1],null,0,0]);
          last=[L[0]+g*.62,cl(L[1]+(k?-1:1)*(mpH(m,q,67)-.35)*.07),cl(L[2]+(mpH(m,q,71)-.5)*.08),k,q,null,0,0];P.push(last)}}}}
  // pojedynki: odbiór (t) i faul (f): [czas, rodzaj, kto wchodzi, kto traci albo pada]
  const du=[];for(let i=1;i<P.length;i++){const p=P[i-1],n=P[i];if(n[5]==='tk'&&p[4]>=0&&p[3]!==n[3])du.push([n[0]-.05,'t',[n[3],n[4]],[p[3],p[4]]])}
  for(let m=1;m<trk.length;m++)if(trk[m]&&trk[m].f)du.push([m-1+trk[m].f.t,'f',trk[m].f.a,trk[m].f.v,trk[m].f.d]);
  for(let m=1;m<trk.length;m++)if(trk[m]&&trk[m].j)du.push([m-1+.6,'f',[-1,-1],trk[m].j]);
  const bg=[];for(let m=1;m<trk.length;m++)for(const z of (trk[m]&&trk[m].b)||[])bg.push([m-1+z[0],m-1+z[0]+z[1],z[2],z[3],z[4]]);
  return {P,cn:cn0,du,bg}}
// zawodnik prowadzi piłkę: rusza z nią kawałek w stronę bramki rywala i wraca do miejsca, z którego poda (d od 0 do 1)
function mpHold(P,i,d){const p=P[i],n=P[i+1],end=n?n[0]:Math.floor(p[0])+1,L=end-p[0],amp=p[4]<0||['co','fk','fd','pk','ko','S','G','M','P','R'].includes(p[5])?0:p[7]?Math.min(.09,L*.11):Math.min(.05,L*.07),e=mpE(d),b=Math.sin(Math.PI*e)*amp,c=Math.sin(2*Math.PI*e)*amp,sd=mpH(i,p[4]+3,7)<.5?-1:1,go=n&&!mpSame(p,n)&&!n[6]?.1*e:0;
  return [p[1]+(n?(n[1]-p[1])*go:0)+(p[3]?-b:b),p[2]+(n?(n[2]-p[2])*go:0)+sd*(b*.55+c*.5)]}
// kopnięta piłka rusza szybko i zwalnia, strzał leci równo
const mpK=(n,u)=>'GMSP'.includes(n[5]||'-')?u:1-Math.pow(1-u,1.75);
const mpSame=(p,n)=>p[3]===n[3]&&p[4]===n[4]&&p[1]===n[1]&&p[2]===n[2];
// [x, y, punkt, postęp lotu, wysokość, ile trzyma]
function mpBall(P,T){if(!P.length)return [.5,.5,-1,0,0,0];let a=0,b=P.length-1;if(T<=P[0][0])return [P[0][1],P[0][2],0,0,0,0];while(a<b){const c=(a+b+1)>>1;if(P[c][0]<=T)a=c;else b=c-1}
  const p=P[a],n=P[a+1],end=n?n[0]:Math.floor(p[0])+1,gap=end-p[0],fly=!n||mpSame(p,n)?0:n[6]?.07:n[5]==='tk'?Math.min(gap*.6,.05):Math.min(gap*.7,Math.max(.045,Math.hypot((n[1]-p[1])*105,(n[2]-p[2])*68)/('GMSP'.includes(n[5]||'-')?340:235))),st=end-fly;if(T<=st||!n||!fly){const d=Math.max(0,Math.min(1,(T-p[0])/Math.max(.02,st-p[0]))),h=mpHold(P,a,d);return [h[0],h[1],a,0,0,d,st]}
  const u=Math.min(1,(T-st)/fly),e=mpK(n,u),h=mpHold(P,a,1),d=Math.hypot(n[1]-p[1],n[2]-p[2]);return [mpL(h[0],n[1],e),mpL(h[1],n[2],e),a,u,(n[5]==='tk'?.22:n[5]==='hd'||['co','fk','wg'].includes(p[5])&&!'GMSP'.includes(n[5]||'-')?1:Math.min(1,d*1.6))*4*u*(1-u),1,st]}
// klatka boiska w chwili T (w minutach meczu)
function mpFrame(M,T0,dt,lead){
  const m=Math.max(1,Math.min(M.trk.length-1,Math.floor(T0)+1)),t=M.trk[m];if(!t)return null;if(t.cn)M.cn=t.cn;const T=T0+(lead||0);const P=M.P,B=mpBall(P,T),i=Math.max(0,B[2]),own=P[i]?(B[3]>.5&&P[i+1]?P[i+1][3]:P[i][3]):0,sm=[-.06,.04,.12,.2,.29,.4].map(d=>mpBall(P,T-d)),bx=sm.reduce((a,z)=>a+z[0],0)/6,by=sm.reduce((a,z)=>a+z[1],0)/6,nb=[(sm[0][0]+sm[1][0]+sm[2][0])/3,(sm[0][1]+sm[1][1]+sm[2][1])/3],pl=[];
  if(M.own==null)M.own=own;M.own=mpL(M.own,own,1-Math.exp(-(dt||33)/480));
  for(let k=0;k<2;k++)for(let j=0;j<11;j++){const q=t.on[k][j];if(q==null||t.off[k][q])continue;const b=mpBase(M.cn[k],j),obx=k?1-bx:bx,oby=k?1-by:by,att=k?M.own:1-M.own;
    let x=b[0],y=b[1];if(j===0){x=.04+.045*Math.max(0,obx-.3);y=.5+(oby-.5)*.16}else{x=b[0]+(obx-.5)*.42+(att-.5)*.13;x=Math.max(.07+b[0]*.12,Math.min(.6+b[0]*.52,x));y=b[1]+(oby-.5)*.2;x+=Math.sin(T*5.3+j*1.7+k*2.9)*.009+Math.sin(T*3.1+j*2.9+k)*.011;y+=Math.cos(T*4.6+j*2.3+k)*.012+Math.sin(T*2.7+j*1.3+k*2)*.016}
    if(k){x=1-x;y=1-y}
    // najbliżsi rywale doskakują do piłki od strony własnej bramki, koledzy podchodzą na rozegranie
    if(j>0){const dx=(nb[0]-x)*105,dy=(nb[1]-y)*68,d=Math.hypot(dx,dy),pr=.46*(1-mpE((d-5)/19)),us=k?M.own:1-M.own;x+=((nb[0]+(k?1:-1)*.036)-x)*pr*(1-us)+(nb[0]-x)*.12*(1-mpE((d-9)/22))*us;y+=(nb[1]-y)*pr*(1-us)*.9+(nb[1]-y)*.12*(1-mpE((d-9)/22))*us}
    // zawodnik biegnie do miejsca, w którym dostaje piłkę albo z niej strzela
    let near=0;{let pa=null,pb=null,ia=0;for(let n=i;n>=0&&T-P[n][0]<1.6;n--)if(P[n][3]===k&&P[n][4]===q){pa=P[n];ia=n;break}for(let n=i+1;n<P.length&&P[n][0]-T<1.3;n++)if(P[n][3]===k&&P[n][4]===q){pb=P[n];break}
      const mx=j===0?.85:1;let ra=0,za=null,ca=0;
      if(pa){za=ia===i?mpHold(P,i,B[5]):mpHold(P,ia,1);const nx=P[ia+1];ra=nx?(nx===pb&&nx[5]==='co'?pa[0]+.03:Math.max(pa[0],nx[0]-.1)):T;ca=mpE(1-Math.max(0,T-ra)/.62)}
      const cb=pb?mpE(1-(pb[0]-T)/.62):0,gap=pa&&pb?pb[0]-ra:9;
      if(gap<.85){const f=mpE((T-ra)/Math.max(.03,pb[0]-.02-ra)),w=Math.max(ca,cb,1-mpE((gap-.35)/.5));near=w;x=mpL(x,mpL(za[0],pb[1],f),w*mx);y=mpL(y,mpL(za[1],pb[2],f),w*mx)}
      else{if(pa){x=mpL(x,za[0],ca*mx);y=mpL(y,za[1],ca*mx)}if(pb){x=mpL(x,pb[1],cb*mx);y=mpL(y,pb[2],cb*mx)}near=Math.max(ca,cb)}}
    pl.push([k,j,q,x,y,near])}
  const cur=P[i],nx=P[i+1],B0=lead?mpBall(P,T0):B,c0=P[Math.max(0,B0[2])],n0=P[Math.max(0,B0[2])+1],hold=B0[3]>.6&&n0&&n0[4]>=0?n0:c0&&c0[4]>=0?c0:null;
  // nikt nie stoi na nikim: kto nie ma piłki, odsuwa się od sąsiada
  let cr=false;const win=(a,b,c,d)=>T<=a||T>=d?0:T<b?mpE((T-a)/(b-a)):T>c?mpE((d-T)/(d-c)):1,fo=[Math.max(1,10-M.cn[0][0]-M.cn[0][1]),Math.max(1,10-M.cn[1][0]-M.cn[1][1])];
  for(let n=Math.max(0,i-3);n<Math.min(P.length,i+4);n++){const e=P[n],t0=e[0],o=e[5],s=e[3],bs=x=>s?1-x:x;let w=0;
    if(o==='co'||o==='fk'){w=win(t0-.5,t0-.1,t0+.14,t0+.44);if(w>.4)cr=true;if(w){let na=0,nd=0;for(const p of pl.slice().sort((a,b)=>b[1]-a[1])){if(p[1]===0||(p[0]===s&&p[2]===e[4]))continue;let z=null;if(p[0]===s){if(na<4)z=[[.905,.4],[.875,.6],[.93,.6],[.835,.46]][na++]}else if(p[1]<=10-fo[1-s]&&nd<6)z=[[.8,.3],[.845,.68],[.9,.7],[.935,.47],[.88,.5],[.9,.29]][nd++];if(z){p[3]=mpL(p[3],bs(z[0]+(mpH(n,p[1],11)-.5)*.02),w);p[4]=mpL(p[4],z[1]+(mpH(n,p[1],13)-.5)*.05,w);p[5]=Math.max(p[5],w*.6)}}}}
    else if(o==='fd'){w=win(t0-.16,t0-.05,t0+.13,t0+.3);if(w>.4)cr=true;if(w){const gx=(bs(1)-e[1])*105,gy=(.5-e[2])*68,gl=Math.hypot(gx,gy)||1,ux=gx/gl,uy=gy/gl,wx=e[1]*105+ux*10,wy=e[2]*68+uy*10;
      pl.filter(p=>p[0]!==s&&p[1]>0).sort((a,b)=>Math.hypot(a[3]*105-wx,a[4]*68-wy)-Math.hypot(b[3]*105-wx,b[4]*68-wy)).slice(0,4).sort((a,b)=>a[4]-b[4]).forEach((p,c)=>{const f=(c-1.5)*3.3;p[3]=mpL(p[3],(wx-uy*f*Math.sign(ux||1))/105,w);p[4]=mpL(p[4],(wy+Math.abs(ux)*f)/68,w);p[5]=Math.max(p[5],w*.8);if(w>.3)p.wl=1})}}
    else if(o==='pk'){w=win(t0-.2,t0-.03,t0+.24,t0+.4);if(w>.4)cr=true;if(w)for(const p of pl){if(p[1]===0||(p[0]===s&&p[2]===e[4]))continue;const x=bs(p[3]);if(x>.79)p[3]=mpL(p[3],bs(.77-mpH(n,p[1],17)*.05),w)}}
    else if(o==='ko'){const go=n&&P[n-1][5]==='G';w=go?win(t0-.19,t0-.07,t0+.03,t0+.3):win(t0-.5,t0-.08,t0+.03,t0+.3);if(w)for(const p of pl){if(p[0]===s&&p[2]===e[4])continue;if(go)p[5]=Math.max(p[5],w);const x=p[0]?1-p[3]:p[3];if(x>.465){const y=mpL(x,.465,w);p[3]=p[0]?1-y:y}}}
    else if('GMP'.includes(o||'-')&&o){w=win(t0-.06,t0+.01,t0+.12,t0+.26);if(w)for(const p of pl)if(p[1]===0&&p[0]!==s)p[4]=mpL(p[4],.5+(e[2]-.5)*(o==='G'?.75:.6),w);
      // po golu strzelec biegnie w stronę narożnika, a najbliżsi koledzy do niego
      if(o==='G'){w=win(t0+.012,t0+.1,t0+.2,t0+.3);const g=P[n-1];if(w&&g){const sy=g[2]<.5?-1:1,X=.905,Y=.5+sy*.27;let c=0;for(const p of pl.filter(p=>p[0]===s&&p[1]>0).sort((a,b)=>Math.hypot((a[3]-bs(X))*105,(a[4]-Y)*68)-Math.hypot((b[3]-bs(X))*105,(b[4]-Y)*68))){const me=p[2]===g[4],z=me?[0,0]:[[-.045,-.03],[-.03,.085],[-.075,.03],[.01,-.1]][c];if(!me&&!z)continue;if(!me)c++;p[3]=mpL(p[3],bs(X+z[0]),w);p[4]=mpL(p[4],Y+sy*-z[1],w);p[5]=Math.max(p[5],w)}}}}}
  if(t.r){const f=T0-Math.floor(T0);const r0=(t.rt||.72)+.06;if(f>r0)for(const p of pl)if(p[0]===t.r[0]&&p[2]===t.r[1]){const w=mpE((f-r0)/.24);p[4]=mpL(p[4],1.04,w)}}
  const dn=(M.du||[]).filter(z=>T>z[0]-.3&&T<z[0]+.25),inD=p=>dn.some(z=>T>z[0]-.14&&T<z[0]+.12&&((z[2][0]===p[0]&&z[2][1]===p[2])||(z[3][0]===p[0]&&z[3][1]===p[2])));
  for(const z of dn)if(z[1]==='f'){const a=pl.find(p=>p[0]===z[2][0]&&p[2]===z[2][1]),v=pl.find(p=>p[0]===z[3][0]&&p[2]===z[3][1]);if(a&&v&&a[1]!==0){const w=T<z[0]?mpE((T-z[0]+.3)/.26):mpE((z[0]+.25-T)/.2);a[3]=mpL(a[3],v[3]+(z[3][0]?-1:1)*.024,w);a[4]=mpL(a[4],v[4]+.02,w)}}
  const isH=p=>inD(p)||(cur&&p[0]===cur[3]&&p[2]===cur[4])||(B[3]>0&&nx&&p[0]===nx[3]&&p[2]===nx[4]);
  for(let r=0;r<2;r++)for(let a=0;a<pl.length;a++)for(let c=a+1;c<pl.length;c++){const A=pl[a],C=pl[c];if(A.wl&&C.wl)continue;let dx=(C[3]-A[3])*105/6.2,dy=(C[4]-A[4])*68/7.4;const d=Math.hypot(dx,dy);if(d>=1)continue;if(d<.02){dx=.6;dy=.8}const f=(1-d)/Math.max(.02,Math.hypot(dx,dy)),ha=isH(A)||A[1]===0?0:1,hc=isH(C)||C[1]===0?0:1,t=ha+hc;if(!t)continue;
    A[3]-=dx*f*6.2/105*ha/t;A[4]-=dy*f*7.4/68*ha/t;C[3]+=dx*f*6.2/105*hc/t;C[4]+=dy*f*7.4/68*hc/t}
  for(const p of pl)if(p[1]>0&&!(cur&&cur[5]==='co'&&p[0]===cur[3]&&p[2]===cur[4])&&!(nx&&nx[5]==='co'&&p[0]===nx[3]&&p[2]===nx[4]))p[3]=Math.max(.022,Math.min(.978,p[3]));
  return {m,pl,b:B0,hold,z:t.z,cr}}
function mpDamp(o,tx,ty,ti,vm,dt){ // o=[x,y,q,vx,vy] w metrach i metrach na sekundę
  const w=2/ti,k=w*dt,e=1/(1+k+.48*k*k+.235*k*k*k);let cx=o[0]-tx,cy=o[1]-ty;const m=vm*ti,l=Math.hypot(cx,cy);if(l>m){cx*=m/l;cy*=m/l}
  const gx=o[0]-cx,gy=o[1]-cy,ax=(o[3]+w*cx)*dt,ay=(o[4]+w*cy)*dt;o[3]=(o[3]-w*ax)*e;o[4]=(o[4]-w*ay)*e;o[0]=gx+(cx+ax)*e;o[1]=gy+(cy+ay)*e}
let mpImg=null;function mpInit(id,D,H,A,ST,x,live,NT){if(!mpImg){mpImg=new Image();mpImg.src='img/mecz/tlo-gol.webp'}
  const o=mpBuild(ST.trk,D,ST.txt);if(!MP||MP.id!==id)MP={id,own:null};MP.P=o.P;MP.cn=o.cn;MP.du=o.du;MP.bg=o.bg;MP.trk=ST.trk;if(MP.el)MP.el.n={};MP.ck='';
  Object.assign(MP,{D,H,A,txt:ST.txt,ko:x[2]*1000,NT,live,lg:mLg,TK:900000/NT,sc:x[5]!=null?[x[5],x[6]]:null});if(!live&&(!mpRep||mpRep.id!==id))mpRep=null}
// minuty do skrótu: gole, strzały, karne i czerwone kartki
function mpKey(D){const s=new Set();for(const e of D.tl||[])if('gsmpr'.includes(e[2]))s.add(Math.max(1,e[0]));return [...s].sort((a,b)=>a-b)}
function mpScore(D,T){const g=[0,0];for(const e of D.tl||[])if(e[2]==='g'&&Math.max(1,e[0])-1+.7<=T)g[e[1]]++;return g}
const mpSn=(M,k,q,m)=>{const n=String(mName(M.D,k,k?M.A:M.H,q,m)),w=n.split(' '),l=w.pop();if(!w.length)return l;
  if(M.dn!==m||M.dt!==M.trk){M.dn=m;M.dt=M.trk;M.dc={};const t=M.trk[m];if(t)for(let a=0;a<2;a++)for(const z of t.on[a]){const x=String(mName(M.D,a,a?M.A:M.H,z,m)).split(' ').pop();M.dc[x]=(M.dc[x]||0)+1}}
  return M.dc[l]>1?w[0][0]+'. '+l:l};
// Po odświeżeniu widoku zostaje to samo boisko: bez tego koszulki i piłka znikałyby przy każdym odświeżeniu
function mpKeep(old){const n=document.querySelector('#view .mpitch');if(!n){return}if(old&&old.dataset.k===n.dataset.k)n.replaceWith(old);mpDraw(true);mpKick()}
function mPitch(D,live,done){
  const pl=[];for(let k=0;k<2;k++)for(let j=0;j<11;j++)pl.push(`<div class="mpp s${k}${j?'':' gk'}" data-p="${k}-${j}"><i><b class="num">${j+1}</b></i><span></span></div>`);
  return `<section class="panel mpitch" data-k="${esc(MP.id)}:${live?1:0}"><div class="mpt"><div class="mpf"></div>${pitchLn()}<div class="mpfld" id="mpfld"><svg class="mptr" aria-hidden="true"><path/></svg>${pl.join('')}<div class="mpduel" aria-hidden="true"><i></i></div>${[0,1,2].map(()=>'<div class="mpbd" hidden><img src="img/mecz/gwizdek.webp" alt=""></div>').join('')}<div class="mpball"><i></i></div></div>
    <div class="mpgol" id="mpgol" hidden></div>${done?`<button type="button" class="mpplay${mpRep?' on':''}" data-mpplay>${mpRep?'Zatrzymaj skrót':'Obejrzyj skrót'}</button>`:''}</div>
    <div class="mpcap" id="mpcap" aria-live="off"><b class="num"></b><p></p></div></section>`}
function mpTick(){mpRaf=0;if(!document.getElementById('mpfld')||!MP)return;mpRaf=requestAnimationFrame(mpTick);if(!document.hidden)mpDraw()}
function mpDraw(force){
  const f=document.getElementById('mpfld');if(!f||!MP)return;const M=MP,n=performance.now();if(!force&&M.lt&&n-M.lt<(RM?900:4))return;const dt=Math.min(400,n-(M.lt||n));M.lt=n;
  let T,still=false;if(M.live){const tr=(now()-M.ko)/M.TK-1,er=M.ck2==null?9:tr-M.ck2-dt/M.TK;M.ck2=Math.abs(er)>.12?tr:M.ck2+dt/M.TK+er*Math.min(.5,dt/900);T=Math.max(0,Math.min(M.NT-.001,M.ck2))}
  else if(mpRep){const L=mpRep.L,e=(Date.now()-mpRep.t0)/4600,i=Math.floor(e);if(i>=L.length){mpRep=null;const b=document.querySelector('[data-mpplay]');if(b){b.textContent='Obejrzyj skrót';b.classList.remove('on')}T=0;still=true}else T=L[i]-1+Math.min(.999,(e-i)*1.02)}
  else{T=0;still=true}
  const W=f.clientWidth,Hh=f.clientHeight,F=mpFrame(M,T,dt,still?0:.032);if(!F)return;const snap=still||RM||M.sn||M.pT==null||T<M.pT-.002||T-M.pT>.12;M.sn=0;M.pT=T;
  const el=M.el&&M.el.f===f?M.el:(M.el={f,p:{},b:f.querySelector('.mpball'),t:f.querySelector('.mptr path'),n:{},s:{}});if(f._cr!==!!(F.cr&&!still)){f._cr=!!(F.cr&&!still);f.classList.toggle('crowd',f._cr)}if(!M.el.p['0-0'])f.querySelectorAll('.mpp').forEach(d=>M.el.p[d.dataset.p]=d);
  const S0={};if(F.pl.some(p=>{const o=el.s[p[0]+'-'+p[1]];return o&&o[2]!==p[2]}))for(const id in el.s)S0[id[0]+':'+el.s[id][2]]=el.s[id].slice();
  const seen={};for(const [k,j,q,x,y,near] of F.pl){const id=k+'-'+j,d=el.p[id];if(!d)continue;seen[id]=1;let px=x,py=y;if(still){const b=mpBase(M.cn[k],j);px=k?1-b[0]*.68:b[0]*.68;py=k?1-b[1]:b[1]}
    const tx=px*105,ty=py*68;let o=el.s[id];if(o&&o[2]!==q&&S0[k+':'+q])o=el.s[id]=S0[k+':'+q].slice();if(!o||snap)o=el.s[id]=[tx,ty,q,0,0];else if(o[2]!==q)o=el.s[id]=[52.5+(k?4:-4),69,q,0,0,52.5+(k?4:-4),66];else{const nn=M.P[Math.max(0,F.b[2])+1],co=nn&&nn[5]==='co'&&nn[3]===k&&nn[4]===q;const fl=1-Math.exp(-dt/mpL(230,95,near));o[5]=mpL(o[5]==null?tx:o[5],tx,fl);o[6]=mpL(o[6]==null?ty:o[6],ty,fl);mpDamp(o,o[5],o[6],mpL(.55,.27,near),co?40:mpL(10,27,near),dt/1000)}
    d.style.transform=`translate(${(o[0]/105*W).toFixed(2)}px,${(o[1]/68*Hh).toFixed(2)}px)`;let ro=Math.max(-7,Math.min(7,o[3]*.7)),lx=0;if(!still&&!snap){const cu=M.P[Math.max(0,F.b[2])],nn=M.P[Math.max(0,F.b[2])+1];if(cu&&nn&&cu[3]===k&&cu[4]===q&&nn[5]!=='tk'&&!mpSame(cu,nn)){const u=(T-F.b[6]+.012)/.05;if(u>0&&u<1)ro+=Math.sin(Math.PI*u)*15*(nn[1]>=cu[1]?1:-1)}
      if(j===0&&nn&&nn[3]>=0){for(const e of [cu,nn])if(e&&'GMSP'.includes(e[5]||'-')&&(e[5]==='S'?e[3]===k:e[3]!==k)){const a=T-e[0];if(a>-.045&&a<.2){const g=Math.min(1,(a+.045)/.05)*Math.min(1,Math.max(0,(.2-a)/.07));ro=(e[2]<.5?-1:1)*(k?-1:1)*66*g}}}
      for(const z of M.du){const a=T-z[0];if(a<-.06||a>.34)continue;const w=z[2][0]===k&&z[2][1]===q,l=z[3][0]===k&&z[3][1]===q;if(w&&a<.09){const u=(a+.06)/.15,g=Math.sin(Math.PI*u);ro=(k?-1:1)*26*g;lx=(k?-1:1)*7*g}else if(l&&a>=0){if(z[1]==='f'){const L=z[4]||.32,g=Math.min(1,a/.03)*Math.min(1,Math.max(0,(L-a)/(L*.25)));ro=(k?-1:1)*82*g}else if(a<.17)ro+=(k?1:-1)*24*Math.exp(-a/.05)*Math.cos(a*95)}}}
    d.firstChild.style.transform=`translateX(${lx.toFixed(1)}px) rotate(${ro.toFixed(1)}deg)`;const hb=!still&&F.hold&&F.hold[3]===k&&F.hold[4]===q;
    if(el.n[id]!==q+':'+F.m){el.n[id]=q+':'+F.m;const u=(M.D.lu[k]||[]).concat((M.D.bb||[])[k]||[]).find((p,ix)=>p&&(p.q!=null?p.q:ix)===q),me=u&&u.n&&S&&u.n===S.name;d.lastChild.textContent=mpSn(M,k,q,F.m);d.classList.toggle('re',!!(u&&u.n));d.classList.toggle('me',!!me)}
    if(d._hb!==hb){d._hb=hb;d.classList.toggle('hb',hb)}if(d._hd){d._hd=0;d.style.visibility=''}}
  for(const id in el.p)if(!seen[id]&&!el.p[id]._hd){el.p[id]._hd=1;el.p[id].style.visibility='hidden'}
  const b=F.b,step=W<500?11:W<900?16:19,mpPos=p=>{if(p&&p[4]>=0){const z=(M.trk[F.m]||{on:[[],[]]}).on[p[3]].indexOf(p[4]),o=z>=0&&el.s[p[3]+'-'+z];if(o&&o[2]===p[4]){const sp=Math.min(1,Math.hypot(o[3],o[4])/9),tch=(.5+.5*Math.sin(n/95+p[4]))*sp*step*.45;return [o[0]/105*W+(p[5]==='S'?0:(p[3]?-1:1)*(step+tch)),o[1]/68*Hh]}}return p?[p[1]*W,p[2]*Hh]:[W/2,Hh/2]};
  let bx=W/2,by=Hh/2;if(!still&&M.P.length){const p=M.P[Math.max(0,b[2])],nn=M.P[Math.max(0,b[2])+1],A=mpPos(p);if(nn&&b[3]>0){const C=mpPos(nn),e=mpK(nn,b[3]);bx=mpL(A[0],C[0],e);by=mpL(A[1],C[1],e);if(nn[5]==='tk')by+=Math.sin(Math.PI*b[3])*step*1.3*(nn[2]>p[2]?-1:1)}else{bx=A[0];by=A[1]}}
  if(snap)M.hb=[];if(M.bx!=null&&!snap)M.rot=(M.rot||0)+(bx-M.bx)*4.2;M.bx=bx;M.by=by;el.b.style.transform=`translate(${bx.toFixed(2)}px,${by.toFixed(2)}px)`;el.b.firstChild.style.transform=`translateY(${(-b[4]*Hh*.05*(still?0:1)).toFixed(1)}px) rotate(${Math.round(M.rot||0)}deg) scale(${(1+(still?0:b[4])*.35).toFixed(2)})`;
  // ikona nad zawodnikiem: kartka, gwizdek, spalony, kontuzja, zmiana, obrona, słupek
  {const L=still?[]:(M.bg||[]).filter(z=>T>=z[0]&&T<z[1]).slice(-3);f.querySelectorAll('.mpbd').forEach((e,i)=>{const z=L[i],ky=z?z[0]+z[2]:'';if(e._k!==ky){e._k=ky;e.hidden=!z;if(z)e.firstChild.src='img/mecz/'+z[2]+'.webp'}if(z){let x=W/2,y=Hh/2;if(z[3]===-2){x=bx;y=by}else if(z[3]>=0){const j=(M.trk[F.m]||{on:[[],[]]}).on[z[3]].indexOf(z[4]),o=j>=0&&el.s[z[3]+'-'+j];if(!o){e.hidden=true;e._k='';return}x=o[0]/105*W;y=o[1]/68*Hh}e.style.transform=`translate(${x.toFixed(1)}px,${Math.max(30,y).toFixed(1)}px)`}})}
  // błysk w chwili starcia
  if(!still){const z=(M.du||[]).find(z=>T>=z[0]&&T<z[0]+.03);if(z&&M.dl!==z[0]){M.dl=z[0];const e=f.querySelector('.mpduel');if(e&&!RM){e.style.transform=`translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}}}
  // ślad ciągnie się tylko za lecącą piłką
  M.hb=(M.hb||[]).filter(z=>n-z[2]<420);if(b[3]>0&&!still)M.hb.push([bx,by+9,n]);el.t.setAttribute('d',M.hb.length>2?M.hb.map((z,i)=>(i?'L':'M')+z[0].toFixed(1)+' '+z[1].toFixed(1)).join(''):'');
  // podpis pod boiskiem i napis po golu
  const cap=document.getElementById('mpcap'),fr=T-Math.floor(T),ph=fr<.35?1:fr<.7?2:3,TL=M.txt[F.m]||[],LP=TL.filter(z=>z[0]===ph),lo=ph===1?0:ph===2?.35:.7,hi=ph===1?.35:ph===2?.7:1,ix=LP.length?Math.min(LP.length-1,Math.floor((fr-lo)/(hi-lo)*LP.length)):-1,LL=ix>=0?LP[ix]:TL.filter(z=>z[0]<ph).pop(),g=mpScore(M.D,T);
  const ck=still?'s':F.m+':'+ph+':'+ix+':'+g;if(M.live&&!force&&T<M.trk.length-1&&M.ph&&M.ph!==F.m+':'+ph&&!typing())setTimeout(()=>{lgPaint=Date.now();repaint()},0);M.ph=F.m+':'+ph;const late=M.live&&Math.floor(T)+1>M.trk.length-1;if(late&&!typing()&&!M.lw){M.lw=1;setTimeout(()=>{M.lw=0;lgPaint=Date.now();repaint()},0)}if(cap&&!(late&&cap._k)&&(M.ck!==ck||cap._k!==ck)){M.ck=cap._k=ck;cap.firstChild.textContent=still?'':(M.live?'':g[0]+':'+g[1]+'  ')+mLab(M.D,F.m)+"'";cap.lastChild.innerHTML=still?'Skrót pokazuje wszystkie strzały, gole i czerwone kartki z tego meczu.':(LL?LL[1]:cap1(ZNAME[F.z])+'.')}
  const go=document.getElementById('mpgol');if(go){let e=null;if(!still)for(const v of M.D.tl||[]){const m=Math.max(1,v[0]),rt=(M.trk[m]&&M.trk[m].rt)||.62,d=T-(m-1+(v[2]==='r'?rt:.7));if((v[2]==='g'&&d>=(M.live?.12:.09)&&d<(M.live?.38:.3))||(v[2]==='r'&&d>=0&&d<(rt<.5?.11:.36)))e=v}
    const gk=e?e.join():'';if(go._k!==gk){go._k=gk;go.hidden=!e;if(e){const k=e[1],c=k?M.A:M.H;go.className='mpgol '+(e[2]==='g'?'g':'r');go.innerHTML=e[2]==='g'?`<b>GOL!</b><span>${esc(mName(M.D,k,c,e[3],e[0]))}</span><em>${esc(M.H.n)} <strong class="num">${g[0]}:${g[1]}</strong> ${esc(M.A.n)}</em>`:`<b>Czerwona kartka</b><span>${esc(mName(M.D,k,c,e[3],e[0]))}</span><em>${esc(c.n)}</em>`}}}
}
function mpKick(){if(!mpRaf&&document.getElementById('mpfld'))mpRaf=requestAnimationFrame(mpTick)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mpplay]');if(!b||!MP)return;if(mpRep)mpRep=null;else mpRep={id:MP.id,t0:Date.now(),L:mpKey(MP.D)};b.textContent=mpRep?'Zatrzymaj skrót':'Obejrzyj skrót';b.classList.toggle('on',!!mpRep);MP.own=null;MP.sn=1;mpKick()});
// Oś czasu meczu: gole, kartki i zmiany obu drużyn; gospodarze nad linią, goście pod nią
function mTime(D,tl,mn,NT){
  const ic={g:'<i class="gl"></i>',y:'<i class="yc"></i>',r:'<i class="rcd"></i>'},nmz={g:'gol',y:'żółta kartka',r:'czerwona kartka',c:'zmiana',z:'zmiana'},H1=45+mAt(D)[0];
  return `<div class="mtl"><div class="mtb"><i style="width:${mn/NT*100}%"></i><u style="left:${H1/NT*100}%"></u></div>${tl.filter(e=>'gyrcz'.includes(e[2])).map(e=>`<span class="k${e[1]} t${e[2]}" style="left:${Math.max(1,e[0])/NT*100}%" title="${mLab(D,e[0])}', ${nmz[e[2]]}">${ic[e[2]]||'<img src="img/mecz/zmiana.webp" alt="">'}</span>`).join('')}</div>`}
function cap1(s){return s?s[0].toUpperCase()+s.slice(1):s}
// Taktyka w trakcie meczu: te same ustawienia co w Klubie. Podpowiedzi mówią, na co dane ustawienie jest dobre (te same zasady co public.tx_edge w bazie)
const TXH={a:{d:'dobra na ofensywnego rywala, zła na normalnego',n:'dobra na defensywnego rywala, zła na ofensywnego',o:'dobra na normalnego rywala, zła na defensywnego'},p:{n:'dobry na szybkie tempo rywala, zły na wolne',s:'bez zysku i bez ryzyka',w:'dobry na wolne tempo rywala, zły na szybkie'},t:{w:'dobre na niski pressing rywala, złe na wysoki',n:'bez zysku i bez ryzyka',s:'dobre na wysoki pressing rywala, złe na niski'},w:{s:'dobre, gdy rywal ma mniej niż czterech obrońców',m:'bez zysku i bez ryzyka',c:'dobre, gdy rywal ma mniej niż czterech pomocników'},o:{0:'bez zysku i bez ryzyka',1:'dobra na grę środkiem, zła na skrzydła'}},
  TXR=[['a','Nastawienie',[['d','Defensywne'],['n','Normalne'],['o','Ofensywne']]],['p','Pressing',[['n','Niski'],['s','Średni'],['w','Wysoki']]],['t','Tempo gry',[['w','Wolne'],['n','Normalne'],['s','Szybkie']]],['w','Kierunek',[['s','Skrzydła'],['m','Mieszany'],['c','Środek']]],['o','Pułapka',[['0','Wyłączona'],['1','Włączona']]]];
function txEdge(me,op,mc,oc){const A={do:1,on:1,nd:1,od:-1,no:-1,dn:-1},P={ww:1,ns:1,ws:-1,nw:-1},dir=(w,c)=>Math.max(-2,Math.min(2,w==='s'?4-c[0]:w==='c'?4-c[1]:0)),tr=(o,w)=>o==='1'?(w==='c'?1:w==='s'?-1:0):0;
  return Math.max(-.3,Math.min(.3,.12*(A[me[0]+op[0]]||0)+.12*(P[me[1]+op[2]]||0)-.12*(P[op[1]+me[2]]||0)+.04*dir(me[3],oc)-.04*dir(op[3],mc)+.08*tr(me[4],op[3])-.08*tr(op[4],me[3])))}
let mlDr=null;
function mlCur(D,i,mn){const t=String((D.tx||[])[i]||'nsnm0').padEnd(5,'0');let a=t[0];if(!(D.own||[])[i])for(const e of D.tl||[])if(e[2]==='t'&&e[1]===i&&e[0]<=mn)a=e[3];return a+t.slice(1)}
// Pasek pod wynikiem dla właściciela: przypomina, że może prowadzić mecz, i mówi, co akurat warto zrobić. tl, sl = ile zostało zmian taktyki i zawodników.
// Znika, gdy nie ma już czego zmienić albo decyzja nie zdążyłaby zadziałać (działa po około trzech minutach meczu)
function mlTip(D,k,club,mn,st,tl,sl,fitOf){
  if((tl<=0&&sl<=0)||mn>=mN(D)-4)return '';
  const fm=i=>mCn(D,i,mn),ed=txEdge(mlCur(D,k,mn),mlCur(D,1-k,mn),fm(k),fm(1-k));let q=null,f=75;
  if(sl>0&&mn-mAt(D)[0]>45)st.on[k].forEach((z,i)=>{if(i&&!st.off[k][z]&&!(D.tl||[]).some(e=>e[1]===k&&'cz'.includes(e[2])&&e[0]>mn&&e[0]<=mn+3&&e[3]===z)){const v=fitOf(z);if(v<f){f=v;q=z}}});
  const t=tl>0&&ed<-.05?'Twoja taktyka pasuje rywalowi, zmień ją.':q!=null?`${esc(mName(D,k,club,q,mn))} ma już tylko ${f}% sił, możesz go zmienić.`:tl>0&&sl>0?'W każdej chwili możesz zmienić taktykę i zawodników.':tl>0?'Możesz jeszcze zmienić taktykę.':'Możesz jeszcze zmienić zawodników.';
  return `<div class="mtip"><p><b>Prowadzisz ten mecz.</b> ${t}<small>Zostało: taktyka ${Math.max(0,tl)} z 3, zawodnicy ${Math.max(0,sl)} z 3</small></p><button class="btn" type="button" data-act="mtip">Taktyka i zmiany</button></div>`}
function mlTac(D,k,mn,tc,key){
  const cur=mlCur(D,k,mn),op=mlCur(D,1-k,mn),fm=i=>mCn(D,i,mn),f0=D.fm[k]||'4-4-2';
  if(!mlDr||mlDr.key!==key||mlDr.cur!==cur||mlDr.f0!==f0)mlDr={key,cur,d:cur,f0,f:f0};const nf=mlDr.f!==f0;const d=mlDr.d,no=tc>=3,ed=txEdge(cur,op,fm(k),fm(1-k)),W={d:'defensywnie',n:'normalnie',o:'ofensywnie'},PP={n:'niski pressing',s:'średni pressing',w:'wysoki pressing'},TT={w:'wolne tempo',n:'normalne tempo',s:'szybkie tempo'},KK={s:'ataki skrzydłami',m:'ataki z różnych stron',c:'ataki środkiem'};
  return `<div class="mltc"><p class="mlop"><b>Rywal gra ${W[op[0]]||'normalnie'}</b>: ${PP[op[1]]}, ${TT[op[2]]}, ${KK[op[3]]}${op[4]==='1'?', pułapka ofsajdowa':''}, ustawienie ${esc(mFm(D,1-k,mn))}. <span class="${ed>.05?'up':ed<-.05?'dn':''}">${ed>.15?'Twoja taktyka bardzo dobrze na to odpowiada.':ed>.05?'Twoja taktyka dobrze na to odpowiada.':ed<-.15?'Twoja taktyka bardzo mu pasuje, zmień coś.':ed<-.05?'Twoja taktyka pasuje rywalowi, zmień coś.':'Taktycznie jest po równo.'}</span></p>
    <div class="mltr mlfm"><span>Ustawienie</span><div class="seg" role="group" aria-label="Ustawienie">${FORMS.map(f=>`<button class="btn ghost" type="button" data-act="mlf" data-id="${f}" aria-pressed="${mlDr.f===f}" ${no?'disabled':''}>${f}</button>`).join('')}</div><small>${nf?'Zawodnicy przejdą na najbliższe pozycje. Kto zagra nie na swojej, będzie miał 65% siły.':'Tylko na ten mecz. W Klubie zostaje Twoje stałe ustawienie.'}</small></div>
    ${TXR.map(([c,t,o],i)=>`<div class="mltr"><span>${t}</span><div class="seg" role="group" aria-label="${t}">${o.map(z=>`<button class="btn ghost" type="button" data-act="mlt" data-id="${c}:${z[0]}" aria-pressed="${d[i]===z[0]}" ${no?'disabled':''}>${z[1]}</button>`).join('')}</div><small>${TXH[c][d[i]]||''}</small></div>`).join('')}
    <div class="mlgo"><p>${no?'Wykorzystałeś trzy zmiany taktyki.':d!==cur||nf?'Masz niezapisane zmiany.':'Zmiany taktyki: '+tc+' z 3.'}</p><button class="btn" type="button" data-act="mltx" ${no||(d===cur&&!nf)?'disabled':''}>Zastosuj taktykę</button></div></div>`}
// Tablica zmian w meczu: wygląda jak Skład i taktyka w Klubie. Klik w zawodnika, klik w rezerwowego, potwierdzenie
let mlSel=null;
function mlBoard(D,k,club,mn,st,bench,bots,fitOf,open,why,key){
  if(!mlSel||mlSel.key!==key)mlSel={key,x:null,b:null};
  const cn=mCn(D,k,mn),X=[7,28,53,79],PN={BR:'bramkarz',OBR:'obrońca',POM:'pomocnik',NAP:'napastnik'},on=st.on[k],role=i=>i===0?'BR':i<=cn[0]?'OBR':i<=cn[0]+cn[1]?'POM':'NAP',rows=[[0],[],[],[]],sn=n=>esc(String(n).split(' ').pop());
  for(let i=1;i<11;i++)rows[i<=cn[0]?1:i<=cn[0]+cn[1]?2:3].push(i);
  const going=q=>(D.tl||[]).some(e=>e[1]===k&&'cz'.includes(e[2])&&e[0]>mn&&e[0]<=mn+3&&e[3]===q),dead=(q,i)=>i===0||st.off[k][q]||going(q),
    B=bench.map(p=>({v:+p.i,n:p.n,p:p.p,r:+p.r||0,re:1})).concat(bots.map(p=>({v:-p.q-1,n:mName(D,k,club,p.q,mn),p:p.p,r:+p.r||0})));
  let xi=mlSel.x==null?-1:on.indexOf(mlSel.x);if(xi>=0&&dead(mlSel.x,xi))xi=-1;if(xi<0)mlSel.x=null;const bs=B.find(p=>p.v===mlSel.b)||null;if(!bs)mlSel.b=null;
  const own=(i,p)=>p.p===role(i),pw=(i,p)=>own(i,p)?p.r:Math.round(p.r*OFFP),btn=(id,nm,pos,num,em,cls,st0,pr,ok,no,small)=>`<button type="button" class="ball${pos==='BR'?' gk':''}${cls}${ok?' ok':''}" data-act="mlsel" data-id="${id}" aria-pressed="${pr}" style="${st0}--pc:${PCOL[pos]}" title="${esc(nm)}, ${PN[pos]||''}" ${no?'disabled':''}><i class="num"><b>${em}</b></i><strong class="plt num">${num}</strong><span>${sn(nm)}</span>${small?`<small>${small}</small>`:''}</button>`;
  let out='';rows.forEach((ix,li)=>ix.forEach((i,j)=>{const q=on[i],u=(D.lu[k]||[]).concat((D.bb||[])[k]||[]).find((p,z)=>p&&(p.q!=null?p.q:z)===q),nm=mName(D,k,club,q,mn),red=st.off[k][q];
    out+=btn('x:'+q,nm,role(i),red?'–':fitOf(q)+'%',i+1,(u&&u.n?(u.n===S.name?' me':' real'):'')+(red?' off':'')+(going(q)?' go':''),`left:${X[li]}%;top:${Math.round(1000*(j+1)/(ix.length+1))/10}%;`,mlSel.x===q,open&&bs&&xi<0&&!dead(q,i)&&own(i,bs),!open||dead(q,i),'')}));
  const O=xi>=0?mName(D,k,club,mlSel.x,mn):'',ready=xi>=0&&bs,pen=ready&&!own(xi,bs);
  return `<div class="mlb"><div class="board sqb">${pitchLn()}${out}</div>${open?`<div class="benchrow sqb skbr mlbn">${B.map((p,bi)=>btn('b:'+p.v,p.n,p.p,plN(xi>=0?pw(xi,p):p.r),12+bi,(p.re?(p.n===S.name?' me':' real'):'')+(xi>=0&&!own(xi,p)?' np':''),'',mlSel.b===p.v,xi>=0&&!bs&&own(xi,p),false,PN[p.p])).join('')}</div>
    <div class="mlgo">${ready?`<p><b>${esc(O)}</b> schodzi, wchodzi <b>${esc(bs.n)}</b>.${pen?` To ${PN[bs.p]}, a zagra jako ${PN[role(xi)]}, więc słabiej: siła ${fmt(pw(xi,bs))} zamiast ${fmt(bs.r)}.`:''}</p><button class="btn" type="button" data-act="mlsub">Zrób zmianę</button>`:`<p>${xi>=0?`Schodzi <b>${esc(O)}</b>. Wybierz rezerwowego. Podświetleni grają na tej pozycji, pozostali zagrają słabiej, a ich siła na plakietce już to uwzględnia.`:bs?`Wchodzi <b>${esc(bs.n)}</b>. Wybierz na boisku, kto ma zejść. Podświetlone miejsca to jego pozycja, na innych zagra słabiej.`:'Kliknij zawodnika na boisku, a potem rezerwowego. Na plakietkach widać, ile kto ma jeszcze sił, a u rezerwowych ich siłę gry.'}</p>`}</div>`:`<p class="tdn">${why}</p>`}</div>`}
// Klik nie może przepaść, gdy relacja akurat się odświeża: dopóki kafel się nie zmienił, zostaje ten sam
function mctKeep(old){const n=document.querySelector('#view .mpct');if(n){n._h=n.innerHTML;if(old&&old._h===n._h)n.replaceWith(old)}}
// Oceny zawodników 1–10, liczone z zapisu meczu: gole, asysty, strzały, odbiory, podania, obrony, kartki, stracone gole i wynik.
// Każdy widz widzi te same oceny, bo zapis jest wspólny. fin = mecz zakończony (dochodzi wynik i czyste konto)
function mRate(D,mn,fin){
  const ABC='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',R=[{},{}],SN=[{},{}],cn=[0,1].map(k=>mCn(D,k,0)),on=[0,1].map(k=>Array.from({length:11},(_,i)=>{const p=(D.lu[k]||[])[i];return p&&p.q!=null?p.q:i})),sc=[0,0],NT=mN(D);
  const go=(k,q,m)=>{if(q!=null&&q>=0&&R[k][q]==null){R[k][q]=6;SN[k][q]=[m,NT]}},add=(k,q,v)=>{if(q!=null&&q>=0){go(k,q,0);R[k][q]+=v}},li=(k,j)=>j===0?0:j<=cn[k][0]?1:j<=cn[k][0]+cn[k][1]?2:3,all=(k,f)=>on[k].forEach((q,j)=>{const v=f(li(k,j));if(v&&q>=0)add(k,q,v)});
  on.forEach((a,k)=>a.forEach(q=>go(k,q,0)));const by={};for(const e of D.tl||[])if(e[0]<=mn)(by[Math.max(1,e[0])]=by[Math.max(1,e[0])]||[]).push(e);
  for(let m=1;m<=mn;m++){
    for(const e of by[m]||[])if((e[2]==='c'||e[2]==='z')&&e[4]!=null){const j=on[e[1]].indexOf(e[3]);if(j>=0){on[e[1]][j]=e[4];if(SN[e[1]][e[3]])SN[e[1]][e[3]][1]=m;go(e[1],e[4],m)}}else if(e[2]==='fm'){const k=e[1],was=on[k];on[k]=e[4].map(q=>was.includes(q)?q:-1);cn[k]=String(e[3]).split('-').map(Number)}
    const s=D.ps||'',k=+(D.pp||'')[m-1],a=ABC.indexOf(s[3*m-3]),b=ABC.indexOf(s[3*m-2]);if(k===0||k===1){if(s[3*m-1]==='k'){add(k,a,.035);add(k,b,.015)}else if(s[3*m-1]==='x'){add(1-k,a,-.07);add(k,b,.09)}}
    for(const e of by[m]||[]){const t=e[2],k=e[1],q=e[3];
      if(t==='g'){sc[k]++;add(k,q,e[5]===3?.8:1.1);if(e[4]!=null&&e[4]!==q)add(k,e[4],.7);all(1-k,l=>l===0?-.3:l===1?-.14:l===2?-.05:0)}
      else if(t==='s'){add(k,q,e[4]===3?-.5:.1);add(1-k,on[1-k][0],e[4]===3?1:e[4]===2||e[4]===5?.38:.26)}
      else if(t==='m')add(k,q,e[4]===3?-.7:e[4]===2?-.2:-.06);
      else if(t==='i')add(k,q,.2);else if(t==='u')add(k,q,-.05);else if(t==='y')add(k,q,-.25);
      else if(t==='r'){add(k,q,-1.3);if(SN[k][q])SN[k][q][1]=m;const j=on[k].indexOf(q);if(j>=0)on[k][j]=-1}}
  }
  if(fin)for(const k of [0,1]){const d=sc[k]-sc[1-k];all(k,l=>(d>0?.3:d<0?-.25:0)+(sc[1-k]===0?(l===0?.6:l===1?.35:0):0))}
  let best=null;for(const k of [0,1])for(const q in R[k]){const v=Math.round(Math.max(3,Math.min(10,R[k][q]))*10)/10;R[k][q]=v;const w=v+(sc[k]>sc[1-k]?.05:0);if(SN[k][q][1]-SN[k][q][0]>=30&&(!best||w>best[3]))best=[k,+q,v,w]}
  return {R,best}}
// Składy obu drużyn w danej minucie: numer, nazwisko, linia, kartki; gracze na złoto, wykluczeni przekreśleni
function mLineups(D,H,A,mn,fin){
  const RT=mn>=10?mRate(D,mn,fin):null;
  const st=mState(D,mn),PL=['br','obr','pom','nap'],tired=mn-mAt(D)[0]>45;
  const side=(k,club)=>{const cn=mCn(D,k,mn),lu=D.lu[k]||[];
    return `<div><h4>${esc(club.n)} · ${esc(D.fm[k]?mFm(D,k,mn):'')}</h4><ol>${st.on[k].map((q,i)=>{const p=lu.find((z,j)=>z&&(z.q!=null?z.q:j)===q)||{},gone=st.off[k][q],rv=RT&&RT.R[k][q],li=i===0?0:i<=cn[0]?1:i<=cn[0]+cn[1]?2:3;
      return `<li class="${p.n?'real':''}${gone?' gone':''}"><b class="num">${i+1}</b><span>${esc(mName(D,k,club,q,mn))}</span>${gone?'<i class="rcd" role="img" aria-label="czerwona kartka"></i>':st.yel[k][q]?'<i class="yc" role="img" aria-label="żółta kartka"></i>':''}${tired&&!gone&&!fin?(f=>`<i class="mfit${f<75?' lo':''} num" title="siły zawodnika">${f}%</i>`)(mFit(D,k,i,q,mn)):''}${rv!=null?`<i class="mrt num${rv>=7.5?' hi':rv<5.5?' lo':''}" title="ocena za mecz">${f1(rv)}</i>`:''}<em>${PL[li]}</em></li>`}).join('')}</ol></div>`};
  return `<div class="mlu">${side(0,H)}${side(1,A)}</div>`;
}
function lgMatchPage(x,C,opt){
  const W=!!(opt&&opt.watch),SPR=W||!!(opt&&opt.spar);mLg=SPR?opt.lg:LG.lg;
  const D0=mDet(x),H=C[x[3]],A=C[x[4]],live=x[5]==null,NT=mN(D0),TK=900000/NT,mn=live?mMin(x):NT,off=now()-x[2]*1000-mn*TK,ph=live&&mn>=1?(off<.35*TK?1:off<.7*TK?2:3):0;
  // w trwającej minucie wynik akcji (gol, strzał, blok, kartka) pojawia się dopiero na końcu, razem z relacją
  const D=ph&&ph<3?{...D0,tl:(D0.tl||[]).filter(e=>e[0]!==mn||!('gsmi'.includes(e[2])||(ph<2&&'yru'.includes(e[2]))))}:D0,cup=!SPR&&x.length>=10,tl=(D.tl||[]).filter(e=>e[0]<=mn),cnt=(k,ty)=>tl.filter(e=>e[1]===k&&ty.includes(e[2])).length,nm=(k,sl)=>esc(mName(D,k,k?A:H,sl,mn)),st=mState(D,mn);
  const PS=(()=>{const pp=(D.pp||'').slice(0,Math.max(1,mn)),ps=D.ps||'',o={po:null,k:[0,0],x:[0,0]};if(pp.length){const h0=pp.split('0').length-1;o.po=[Math.round(h0/pp.length*100),100-Math.round(h0/pp.length*100)]}for(let g=1;g<=pp.length&&3*g<=ps.length;g++){const sd=+pp[g-1];if(ps[3*g-1]==='x')o.x[sd]++;else if(ps[3*g-1]==='k')o.k[sd]++}o.has=ps.length>=3;return o})(),P=PS.po||(live?D.p:(D.st&&D.st.p)),duel=(t,a,b)=>{const sum=(+a||0)+(+b||0)||1;return `<div class="dl2"><b class="num">${fmt(Math.round(a))}</b><span>${t}</span><b class="num">${fmt(Math.round(b))}</b><div class="bar two"><i style="width:${+a||+b?a/sum*100:50}%"></i></div></div>`};
  const inM=!W&&(SPR||!!(LG.mine&&(x[3]===LG.mine.id||x[4]===LG.mine.id))),mk=SPR?(!W&&opt.myId!=null&&x[4]===opt.myId?1:0):(LG.mine&&x[4]===LG.mine.id?1:0),mine=live&&mn<NT&&inM&&(SPR?!!opt.own:LG.mine.r==='o'||!!LG.mine.a),LBL=W?opt.label:SPR?'Sparing':'';let ctl='',tip='';
  if(mine){const me=SPR?{id:opt.myId,tm:opt.tm}:C[LG.mine.id],on=st.on[mk].slice(1).filter(q=>!st.off[mk][q]);
    const played=(D.lu[mk]||[]).map(q=>q&&q.n).filter(Boolean),T=me.tm||{},bench=(T.bench||[]).concat(T.xi||[]).filter(q=>q&&q.n&&!played.includes(q.n)),tc=(D.chg||[0,0])[mk],sbn=(D.sb||[0,0])[mk],cur=(D.tx[mk]||'n')[0],usedB=(D.tl||[]).filter(e=>e[1]===mk&&e[2]==='c'&&e[0]<=mn+3&&e[4]!=null).map(e=>e[4]),nsub=(D.tl||[]).filter(e=>e[1]===mk&&'cz'.includes(e[2])&&e[0]<=mn+3).length,bots=((D.bb||[])[mk]||[]).filter(q=>q&&q.q!=null&&q.p!=='BR'&&!usedB.includes(q.q)),fitOf=q=>mFit(D,mk,st.on[mk].indexOf(q),q,mn),psOf=q=>{const i=st.on[mk].indexOf(q),cn=mCn(D,mk,mn);return i<=cn[0]?'OBR':i<=cn[0]+cn[1]?'POM':'NAP'};
    const seats=!(sbn>=3||nsub>=5||!(bench.length||bots.length)),nap=sbn>=3?'Wykorzystałeś trzy zmiany.':nsub>=5?'Drużyna wykorzystała już pięć zmian.':'Na ławce nie ma nikogo, kto mógłby wejść.';
    tip=mlTip(D,mk,me,mn,st,3-tc,seats?Math.min(3-sbn,5-nsub):0,fitOf);
    ctl=`<div class="tdh"><b><img class="mpti" src="img/mecz/taktyka.webp" alt="">Zmiany i taktyka</b><span class="num">zmiany ${sbn} z 3</span></div>
    ${mlBoard(D,mk,me,mn,st,seats?bench:[],seats?bots:[],fitOf,seats,nap,x[2]+':'+me.id)}
    ${mlTac(D,mk,mn,tc,x[2]+':'+me.id)}
    ${clHow('Jak to działa',`<p class="note">Decyzja zaczyna działać po około trzech minutach meczu (pół minuty na zegarze), a to, co już się wydarzyło, zostaje. Zmienić możesz kilka rzeczy naraz, także ustawienie, np. 4-4-2 na 4-3-3: po „Zastosuj taktykę” liczą się jako jedna zmiana. Przy nowym ustawieniu zawodnicy przechodzą na najbliższe pozycje, a kto zagra nie na swojej, ma 65% siły. Najwięcej daje dobra odpowiedź na to, co gra rywal, i to właśnie w wyrównanych meczach. W drugiej połowie zawodnicy słabną, a rezerwowy wchodzi ze świeżymi siłami. Rezerwowy może wejść za każdego poza bramkarzem, ale nie na swojej pozycji gra z 65% siły. Gdy potem zmienisz ustawienie i zwolni się jego pozycja, przejdzie na nią i odzyska pełną siłę. Drużyna ma w meczu najwyżej pięć zmian razem ze zmianami, które robi sama. Za zawodnika z czerwoną kartką nikt nie wchodzi.</p>`)}`}
  const ST=mn>=1?mStory(D0,H,A,mn,x[2],!live,inM?mk:null,ph):null,zs=(D.zn||'').slice(0,Math.max(1,mn)),zc=[0,0,0,0,0];for(const ch of zs)zc[+ch]++;const zp=zs.length?zc.map(v=>Math.round(v/zs.length*100)):null;
  const TXN={o:'ofensywne',d:'defensywne',n:'normalne'},link=c=>SPR?esc(c.n):lgLink(c);
  // pod nazwą każdej drużyny: jej siła w tym meczu (pierwsza jedenastka) oraz gole, kartki i zmiany z minutą
  const SUB=(c,l,d)=>`<svg class="sbi ${c}" viewBox="0 0 10 10" role="img" aria-label="${l}"><path d="${d}"/></svg>`,under=k=>{const c=k?A:H,v=D.ln&&D.ln[k],n=(sl,m)=>esc(mName(D,k,c,sl,m)),L=[];
    for(const e of tl){if(e[1]!==k)continue;const m=Math.max(1,e[0]),t=e[2];
      if(t==='g')L.push([m,'<i class="gl" role="img" aria-label="gol"></i>'+n(e[3],m)+(e[5]===3?' <small>(rzut karny)</small>':e[5]===4?' <small>(rzut wolny)</small>':e[5]===5?' <small>(dobitka)</small>':e[4]!=null&&e[4]!==e[3]?' <small>(asysta: '+n(e[4],m)+')</small>':'')]);
      else if(t==='j')L.push([m,'<i class="inj" role="img" aria-label="kontuzja"></i>'+n(e[3],m)+' <small>kontuzja</small>']);
      else if(t==='y')L.push([m,'<i class="yc" role="img" aria-label="żółta kartka"></i>'+n(e[3],m)]);
      else if(t==='r')L.push([m,'<i class="rcd" role="img" aria-label="czerwona kartka"></i>'+n(e[3],m)+(e[4]===2?' <small>druga żółta</small>':'')]);
      else if(t==='z'||t==='c')L.push([m,SUB('sbin','wchodzi','M5 1 9 6H6.4v3H3.6V6H1z')+(e[4]!=null?n(e[4],m):n(e[3],m))+' '+SUB('sbout','schodzi','M5 9 1 4h2.6V1h2.8v3H9z')+'<small>'+(e[4]!=null?n(e[3],m):n(e[3],m-1))+'</small>'])}
    const tc=TCARDS.find(x=>x.id===(D.tc||[])[k]);
    return `${Array.isArray(v)&&v.length>=3?`<span class="tstr">Siła drużyny <i class="num">${f1((+v[0]+ +v[1]+ +v[2])/3)}</i>${tc?' · karta: '+esc(tc.n):''}</span>`:''}${L.length?`<ul class="tev">${L.map(x=>`<li><time>${mLab(D,x[0])}'</time><span>${x[1]}</span></li>`).join('')}</ul>`:''}`};
  const PENS=cup&&Array.isArray(D0.pen)&&cnt(0,'g')===cnt(1,'g')?()=>{const v=live?Math.max(0,Math.floor((now()-(+D0.pt||0)*1000)/8000)):99,a=D0.pen.slice(0,v),g=k=>a.filter(e=>e[0]===k&&e[2]===1).length;return 'karne '+g(0)+':'+g(1)}:null;
  const head=`<div class="score"><div class="tm">${clubCrest(H)}<div class="tmi"><b>${link(H)}</b>${under(0)}</div></div><div class="sc"><b class="num">${cnt(0,'g')}–${cnt(1,'g')}</b><span>${PENS?PENS():live?mLab(D0,mn)+"'":'koniec'}</span></div><div class="tm r">${clubCrest(A)}<div class="tmi"><b>${link(A)}</b>${under(1)}</div></div></div>${mTime(D,tl,mn,NT)}${!live&&D.ps?(b=>b?`<p class="mvp">Zawodnik meczu: <b>${esc(mName(D,b[0],b[0]?A:H,b[1],NT))}</b> <i class="mrt num hi">${f1(b[2])}</i></p>`:'')(mRate(D,mn,true).best):''}`;
  // seria rzutów karnych po remisie w pucharze: strzały odsłaniają się co osiem sekund
  const PEN=cup&&Array.isArray(D0.pen)&&cnt(0,'g')===cnt(1,'g')?D0.pen:null,pn=PEN?(live?Math.max(0,Math.min(PEN.length,Math.floor((now()-(+D0.pt||0)*1000)/8000))):PEN.length):0,PV=PEN?PEN.slice(0,pn):[],pg=k=>PV.filter(e=>e[0]===k&&e[2]===1).length;
  const back=mFrom?'<button class="btn ghost" type="button" data-act="mback">'+CHL+'Profil klubu</button>':W?'<button class="btn ghost" type="button" data-act="lvback">'+CHL+'Na żywo</button>':SPR?'<button class="btn ghost" type="button" data-act="sparback">'+CHL+'Sparing</button>':cup?'<a class="btn ghost" href="#rozgrywki">'+CHL+'Puchar</a>':'<button class="btn ghost" type="button" data-act="lgtab" data-id="t">'+CHL+'Liga</button>',box=(t,n,h,cl)=>`<section class="panel rztb ${cl||''}"><div class="in"><div class="tdh"><b>${t}</b><span class="num">${n||''}</span></div>${h}</div></section>`;
  const rel=box('Relacja',live?mLab(D0,mn)+'. minuta':'90 minut'+(NT>90?' + '+(NT-90):''),`<div class="evt mrel">${ST?ST.html:'<p class="tdn">Drużyny wychodzą na boisko. Za chwilę pierwszy gwizdek.</p>'}</div>`,'mprl');let pit='';{const sty=ST||mStory(D0,H,A,1,x[2],false,inM?mk:null,3);const nxt=live&&mn>=1&&mn<NT&&(D0.pp||'').length>mn?mStory(D0,H,A,mn+1,x[2],false,inM?mk:null,3):live&&mn<1&&(D0.pp||'').length>1?mStory(D0,H,A,2,x[2],false,inM?mk:null,3):null;mpInit(x[2]+':'+x[3]+':'+x[4],D0,H,A,nxt||sty,x,live,NT);pit=mPitch(D0,live,!live);}
  const sta=box('Statystyki','',`${duel('atak',D.ln[0][0],D.ln[1][0])}${duel('pomoc',D.ln[0][2],D.ln[1][2])}${duel('obrona',D.ln[0][1],D.ln[1][1])}<hr>${P?duel('posiadanie piłki, %',P[0],P[1]):''}${duel('strzały',cnt(0,'gsm'),cnt(1,'gsm'))}${duel('strzały celne',cnt(0,'gs'),cnt(1,'gs'))}${duel('odbiory',cnt(0,'i'),cnt(1,'i'))}${(()=>{const sp=(k,w)=>tl.filter(e=>e[1]===k&&e[2]==='f'&&(w?e[4]===0:e[4]!==0)).length;return duel('rzuty rożne',sp(0,1),sp(1,1))+duel('rzuty wolne',sp(0,0),sp(1,0))})()}${cnt(0,'p')+cnt(1,'p')?duel('rzuty karne',cnt(0,'p'),cnt(1,'p')):''}${PS.has?duel('celne podania',PS.k[0],PS.k[1])+duel('przechwyty',PS.x[0],PS.x[1]):''}${duel('faule',cnt(0,'u'),cnt(1,'u'))}${duel('żółte kartki',cnt(0,'y'),cnt(1,'y'))}${duel('czerwone kartki',cnt(0,'r'),cnt(1,'r'))}`,'mpst'),lin=box('Składy',esc(D.fm[0])+' kontra '+esc(D.fm[1]),`<div class="mpl2"><div>${mLineups(D,H,A,mn,!live)}</div>${zp?`<div><p class="mpzo">Gdzie była piłka</p>${zonesSvg(zp)}</div>`:''}</div>`,'mpln'+(ctl?' span':''));
  const pens=PEN?box('Rzuty karne',pg(0)+':'+pg(1),`<div class="mpen">${[0,1].map(k=>`<div><h4>${esc((k?A:H).n)}</h4><ol>${PV.filter(e=>e[0]===k).map(e=>`<li class="${e[2]===1?'g':''}"><span>${esc(mName(D0,k,k?A:H,e[1],NT))}</span><b>${e[2]===1?'gol':e[2]===0?'obrona':'pudło'}</b></li>`).join('')||'<li><span>Za chwilę pierwszy strzał</span></li>'}</ol></div>`).join('')}</div>`,'span mpek'):'';
  return `<div class="trv3 jobv mpg"${live?` data-mlive="${x[2]}" data-nt="${NT}" data-key="${mn*3+ph}"${PEN?` data-pt="${+D0.pt||0}" data-pn="${pn}" data-pm="${PEN.length}"`:''}`:''}><div class="jobbar"><div class="seg span">${back}</div></div>
  <section class="trday mhd"><p class="tdn">${SPR?esc(LBL):cup?'Puchar kraju':'Liga, kolejka '+x[0]}, ${LGD.format(x[2]*1000)}, ${LGT.format(x[2]*1000)}</p>${head}${tip}</section>
  <div class="cols mp2${ctl?' hc':pens?' hp':''}">${pit}${ctl?`<section class="panel rztb mpct"><div class="in">${ctl}</div></section>`:''}${rel}${pens}${sta}${lin}
  <div class="span trmin">${clHow('Jak czytać mecz',`<p class="note">${live?'Mecz trwa 15 minut razem z czasem doliczonym. Przebieg odsłania się sam, minuta po minucie. Na boisku gospodarze grają na biało, goście na niebiesko, a piłka idzie po podaniach z relacji. ':''}Na złoto gracze, pozostali to zawodnicy komputera. Siła zawodnika to jego potencjał razy forma. Z nich i z ustawienia powstają atak, pomoc i obrona, pomnożone przez zgranie (${fmt(D.zg[0])}% i ${fmt(D.zg[1])}%). Nastawienie: ${TXN[(D.tx[0]||'n')[0]]} i ${TXN[(D.tx[1]||'n')[0]]}.</p><p class="note">Stałe fragmenty wykonuje zawodnik z najlepszymi dośrodkowaniami w jedenastce${D.tk?': '+nm(0,D.tk[0])+' i '+nm(1,D.tk[1]):''}. Piłka: w każdej minucie zawodnik z piłką podaje albo ją traci. Im lepsze ma Podania i im słabszą Obronę ma rywal, który go naciska, tym rzadziej strata; o piłkę częściej walczy ten rywal z danej strefy, który ma najlepszą Obronę, więc jeden dobry odbierający w pomocy robi różnicę. Kto dobrze podaje, częściej też zawiązuje akcję pod bramką. Kartki: za faul sędzia może pokazać żółtą, druga żółta tego samego zawodnika to czerwona, a za brutalny faul czerwona od razu. Drużyna z czerwoną kartką gra do końca w osłabieniu. Wysoki pressing to więcej fauli, niski mniej. Rzut wolny sprzed pola karnego to dośrodkowanie albo strzał nad murem, który wykonuje najlepszy strzelec z dystansu. Gdy bramkarz odbije strzał przed siebie, partner może dobić. Oceny od 1 do 10 liczą się z goli, asyst, strzałów, odbiorów, podań, obron, kartek i wyniku. Rzut karny: faul w polu karnym zdarza się mniej więcej raz na trzy mecze, strzela najlepszy wykonawca drużyny przeciw bronieniu bramkarza. Siły: od początku drugiej połowy zawodnicy słabną, najbardziej pomocnicy, a bramkarz prawie wcale. Dobra Kondycja to opóźnia, wysoki pressing i szybkie tempo przyspieszają, a rezerwowy wchodzi świeży. Procent przy nazwisku w składach pokazuje, ile sił zostało.${cup?' Remis w pucharze rozstrzygają rzuty karne: po pięć strzałów, a potem do pierwszej różnicy. Liczą się Skuteczność i Strzały strzelca oraz Bronienie bramkarza.':''} Kontuzja: po faulu poszkodowany czasem nie może grać dalej i w następnej minucie zastępuje go zawodnik z ławki.${SPR?' W sparingu i w pucharze kontuzja kończy się na zejściu z boiska.':' Gracz kontuzjowany w meczu ligowym pauzuje od jednego do trzech najbliższych meczów ligowych klubu.'}${SPR?'':' W lidze czerwona kartka i co czwarta żółta w sezonie oznaczają pauzę gracza do najbliższego meczu ligowego klubu.'}</p>`)}</div></div></div>`;
}
function lgEvents(x,C){
  const ev=Array.isArray(x[8])?x[8]:Array.isArray(x[7])?x[7]:null;if(!ev||!ev.length||!C[x[3]]||!C[x[4]])return '';
  const D=mDet(x),S2=D?null:[lgSquad(C[x[3]]).sq,lgSquad(C[x[4]]).sq],side=k=>ev.filter(e=>e[1]===k).map(e=>(e[3]!=null?e[3]:D?mLab(D,e[0]):e[0])+"' "+esc(D?mName(D,k,C[x[k?4:3]],e[2],e[0]):(S2[k][e[2]]||{}).n||'')).join(', ');
  return `<div class="lge"><span></span><span class="h">${side(0)}</span><span></span><span class="a">${side(1)}</span></div>`;
}
// Ranking najsilniejszych klubów na serwerze: wszystkie ligi, także kluby AI. Siła to pierwsza jedenastka, tak jak w meczu
let CRK=null,crkAt=0,crkTry=0;
function crkNeed(){if((!CRK||Date.now()-crkAt>300000)&&Date.now()-crkTry>15000){crkTry=Date.now();setTimeout(()=>srv('api','clubrank',{lg:lgSel}),0)}}
function myStr(){if(LGX)return SP&&SP.s!=null?f1(+SP.s):'—';return MYN&&MYN.s!=null?f1(+MYN.s):'—'}
function teamStrip(c,sub){
  const T=c&&c.tm;if(!T||T.A==null)return '';
  const TXN={o:'ofensywne',d:'defensywne',n:'normalne'},real=(T.xi||[]).filter(p=>p&&p.n).length+(T.bench||[]).filter(p=>p&&p.n).length,t=(k,v,cl)=>`<div class="ts${cl?' '+cl:''}"><b class="num">${v}</b><span>${k}</span></div>`;
  return `<div class="tstrip${sub?' sub':''}" role="group" aria-label="Siła drużyny w meczu">${t('Siła drużyny',f1(+c.s||((+T.A+ +T.D+ +T.M)/3)),'main')}${t('Atak',fmt(Math.round(T.A)))}${t('Pomoc',fmt(Math.round(T.M)))}${t('Obrona',fmt(Math.round(T.D)))}${t('Zgranie',fmt(T.zg)+'%')}${t('Ustawienie',esc(T.fm))}${t('Nastawienie',TXN[(T.tx||'n')[0]]||'normalne')}${t('Gracze w kadrze',real+' z 18')}</div>`;
}
function crS(c){return c?`<span class="crs">${clubCrest(c)}</span>`:''}
function lgLink(c){return c?`<button class="lnk" type="button" data-act="lgclub" data-id="${c.id}">${esc(c.n)}</button>`:'do ustalenia'}
const LGN={PL:'Liga polska',EN:'Liga angielska',ES:'Liga hiszpańska',IT:'Liga włoska',DE:'Liga niemiecka',FR:'Liga francuska'},LGC={PL:'Puchar Polski',EN:'Puchar Anglii',ES:'Puchar Hiszpanii',IT:'Puchar Włoch',DE:'Puchar Niemiec',FR:'Puchar Francji'};
function lgFetch(){if(Date.now()-lgTry<15000)return;lgTry=Date.now();setTimeout(()=>srv('lgInfo',lgSel),0)}
function lgStale(){return !LG||Date.now()-lgAt>60000||(lgSel&&LG.lg!==lgSel)}
function lgPick(){if(!LG||!LG.leagues)return '';return `<div class="rzfl" role="group" aria-label="Kraj">${LG.leagues.map(l=>`<button type="button" class="l${l.lg}" data-act="lgsel" data-id="${l.lg}" aria-pressed="${(lgSel||LG.lg)===l.lg}" title="${LGN[l.lg]||''}"><b>${esc(l.n)}${LG.mine&&LG.mine.lg===l.lg?'<i>Twoja</i>':''}</b><span>${flag(l.lg)}<em><small>Liga</small>1</em></span></button>`).join('')}</div>`}
// Przychodzą dane ligi: zapamiętuję najbliższy mecz własnego klubu (liga albo puchar) do bocznego paska i strony klubu
// Pamięć ostatnio pobranych lig. Przełączenie ligi pokazuje ją od razu z pamięci, a świeże dane dochodzą w tle.
// Pozostałe ligi strona dociąga sama, po jednej, gdy gracz ogląda ligę albo puchary i nic innego się nie dzieje.
const LGMEM={};let lgBg=null,lgBgT=0;
function lgWarm(){
  clearTimeout(lgBgT);if(!S||!LG||!LG.leagues||lgBg)return;const nx=LG.leagues.map(l=>l.lg).find(x=>!LGMEM[x]);if(!nx)return;
  lgBgT=setTimeout(()=>{if(lgBg||!S||(tab!=='liga'&&tab!=='rozgrywki'&&tab!=='europa'))return;if(busy||pending.length||document.hidden)return lgWarm();lgBg=nx;srv('lgInfo',nx).then(()=>{lgBg=null;lgWarm()})},2500);
}
// Klub poza ligą (konto administracji): serwer podaje klub bez ligi. Reszta strony traktuje to jak brak klubu w lidze, a skład bierze ze sparingów
function lgTake(d){
  mdFill(d);if(d.mine&&!d.mine.lg){d.mx=d.mine;d.mine=null}LGX=d.mx||null;
  LG=d;lgAt=Date.now();lgSel=d.lg;LGMEM[d.lg]={d,at:lgAt};
  if(!d.mine)MYN=null;
  else if(d.my){const C={};d.clubs.forEach(c=>C[c.id]=c);const all=d.m.filter(x=>x[5]==null).map(x=>({ko:x[2],h:x[3],a:x[4],cup:0,x})).concat((d.cup||[]).filter(x=>x[5]==null&&x[3]&&x[4]).map(x=>({ko:x[2],h:x[3],a:x[4],cup:1,x}))).filter(x=>x.h===d.my||x.a===d.my).sort((a,b)=>a.ko-b.ko)[0];
    const T=lgTable();const mc=C[d.my]||{},mt=mc.tm||{};MYN={lg:d.lg,season:d.season,s:mc.s,adm:mt.A!=null?[mt.A,mt.M,mt.D]:null,real:Array.isArray(mt.xi)?mt.xi.concat(mt.bench||[]).filter(p=>p&&p.n).length:null,place:T.findIndex(r=>r.c.id===d.my)+1,next:all&&C[all.h]&&C[all.a]?{h:C[all.h].n,a:C[all.a].n,ko:all.ko*1000,cup:all.cup,x:all.x}:null}}
}
// Odpowiedź serwera z ligą. Gdy gracz w międzyczasie wybrał inną, tylko ją zapamiętuję: spóźniona odpowiedź nie może cofnąć wyboru.
function lgGot(d){
  const mid=x=>x&&x.lg?x.id:0;
  if(!LG||!lgSel||d.lg===lgSel||mid(d.mine)!==mid(LG.mine))return lgTake(d);
  const a=LG,b=lgAt,c=lgSel;lgTake(d);LG=a;lgAt=b;lgSel=c;if(d.mine)LG.mine=d.mine;
}
function lgLoad(){return !!(LG&&lgSel&&LG.lg!==lgSel)}
// Najbliższe mecze mojego klubu (n sztuk, liga i puchar) w panelu klubu; nazwa rywala prowadzi do jego profilu
let myLgTry=0;
// Szansa na wynik według stosunku sił, zmierzona na 700 meczach silnika: [ln(gospodarz/gość), wygrana gospodarza, remis]
const WPT=[[-1.4,.01,.02],[-1.05,.02,.06],[-.7,.04,.14],[-.35,.15,.19],[0,.36,.31],[.35,.68,.14],[.7,.92,.05],[1.05,.97,.02],[1.4,.98,.01]];
function winP(a,b){const q=Math.max(-1.4,Math.min(1.4,Math.log(Math.max(1,a)/Math.max(1,b)))),i=Math.min(WPT.length-2,Math.floor((q+1.4)/.35)),t=(q-WPT[i][0])/.35,x=k=>WPT[i][k]+(WPT[i+1][k]-WPT[i][k])*t;return [x(1),x(2),Math.max(0,1-x(1)-x(2))]}
function myLgD(){const my=LG&&LG.mine;if(!my)return null;if(my.lg===LG.lg)return LG;const m=LGMEM[my.lg];return m&&m.d&&Array.isArray(m.d.m)?m.d:null}
// Forma drużyny: ostatnie pięć meczów ligi i pucharu
function klForm(){
  const D=myLgD(),id=D&&LG.mine.id;if(!D)return '';const C={};D.clubs.forEach(c=>C[c.id]=c);
  const L=(D.m||[]).concat(D.cup||[]).filter(x=>x[5]!=null&&(x[3]===id||x[4]===id)).sort((a,b)=>a[2]-b[2]).slice(-5);
  return L.length?`<div class="klf"><span>Ostatnie mecze</span>${L.map(x=>{const h=x[3]===id,a=h?x[5]:x[6],b=h?x[6]:x[5],o=C[h?x[4]:x[3]],k=a>b?'w':a<b?'l':'';return `<i class="fd ${k}" title="${o?esc(o.n):''} ${a}:${b}">${k==='w'?'W':k==='l'?'P':'R'}</i>`}).join('')}</div>`:''}
// Najbliższy mecz: herby, siła obu drużyn i szansa na wynik
function klBig(o,C,my){
  const x=o.x,home=x[3]===my.id,A=C[x[3]],B=C[x[4]],v=x[2]*1000,t=now(),live=v<=t&&mDet(x),sa=clubStr(A),sb=clubStr(B),W=sa&&sb?winP(sa,sb):null,P=W?(home?W:[W[2],W[1],W[0]]).map(q=>Math.round(q*100)):null;if(P)P[1]=100-P[0]-P[2];
  const side=(c,s)=>`<div>${clubCrest(c)}<b>${lgLink(c)}</b><span class="num">siła ${fmt(Math.round(s))}</span></div>`,d=LGD.format(v),dn=d===LGD.format(t)?'dziś':d===LGD.format(t+864e5)?'jutro':d;
  return `<div class="klb"><p>${o.cup?'puchar kraju':'liga, kolejka '+x[0]}, ${home?'u siebie':'wyjazd'}</p><div class="klv2">${side(A,sa)}<strong class="num">${live?'trwa':LGT.format(v)}<small>${live?'':dn}</small></strong>${side(B,sb)}</div>
    ${live?`<button class="tdb" type="button" data-act="lgmatch" data-id="${o.cup?'c':'l'}|${x[0]}|${x[1]}">Oglądaj na żywo</button>`:`${P?`<div class="klp" role="img" aria-label="Szansa na wygraną ${P[0]}%, remis ${P[1]}%, porażka ${P[2]}%"><i style="flex:${P[0]}"></i><i style="flex:${P[1]}"></i><i style="flex:${P[2]}"></i></div><div class="klpt"><span>wygrana <b class="num">${P[0]}%</b></span><span>remis <b class="num">${P[1]}%</b></span><span>porażka <b class="num">${P[2]}%</b></span></div>`:''}<button class="tdb gh" type="button" data-act="ctab" data-id="sk">Ustaw skład</button>`}</div>`}
// Do zrobienia w klubie: najwyżej trzy najważniejsze sprawy, każda z przyciskiem. Gdy nic nie czeka, paska nie ma
const KLB={f:'więcej euro od sponsora',e:'zarobek po każdym meczu',g:'darmowe materiały co dzień',a:'mocniejsi zawodnicy komputera',d:'mocniejsi zawodnicy komputera',b:'szybciej przybywa kibiców',c:'szybciej wraca forma'};
function kcLeft(){const K=S.club;return K?K.kd==null?3:+K.kd||0:0}
// Ile spraw czeka w klubie: znaczek przy Klubie. Liczę tylko to, co da się zrobić od razu: prośby, brak sponsora, nagrody od niego, trening kadry, karty i wolny plac budowy
function klWait(){
  const A=clApps(),n=A?A.ap.length:0,K=S.club;if(!K||K.budget==null)return n;
  const up=!K.build&&['st',...Object.keys(BLD)].some(k=>upWhy(k)==='');
  return n+(K.sponsor?SPT.filter(q=>q.v()>=q.t&&!(S.day.spc||[]).includes(q.id)).length:1)+(sqt()<SQT_MAX&&sqtWait()<=0&&K.budget>=sqtCost()?1:0)+(kcLeft()>0?1:0)+(up?1:0)}
function klTodo(){
  const K=S.club,o=[],go=(act,id,t)=>`<button type="button" class="tdb" data-act="${act}"${id?` data-id="${id}"`:''}>${t}</button>`,add=(im,t,d,b)=>o.push(`<li><img src="img/klub/${im}.webp?v=1" alt="" width="44" height="44"><p><b>${t}</b><span>${d}</span></p>${b}</li>`);
  if(K.sponsor)for(const q of SPT)if(q.v()>=q.t&&!(S.day.spc||[]).includes(q.id))add('budzet','Sponsor płaci '+eurK(mgrCost(q.x)),q.n+': zrobione',go('spt',q.id,'Odbierz'));
  if(xiOut())add('ustawienie','Nie ma Cię w jedenastce','mecz minie bez Twoich goli i statystyk',go('ctab','sk','Popraw skład'));
  if(!K.sponsor&&!(fsCur()>=0&&FS[fsCur()].id==='sponsor'))add('budzet','Podpisz sponsora',`do ${eurK(Math.max(...sponsorOffers().map(x=>x.pay)))} po każdym meczu i codzienne zadania`,go('ctab','fi','Wybierz ofertę'));
  {const A=clApps();if(A)add('zgranie',A.ap.length===1?'Gracz prosi o dołączenie':'Prośby o dołączenie: '+A.ap.length,'Ty decydujesz, kto zagra w klubie',go('ctab','pr','Zobacz'))}
  if((!MK||Date.now()-mkAt>3600000)&&LG&&LG.mine&&LG.mine.r==='o')mkNeed();
  {const b=mkBest();if(b)add('wartosc','Stać Cię na zawodnika',`${MKC[+b.cls||0]}, ${PN4[b.pos]||''}: siła drużyny ${mkGt(b.g)}, koszt ${eurK(mkEur(b.w))}`,go('ctab','rt','Zobacz'))}
  if(sqt()<SQT_MAX&&sqtWait()<=0&&K.budget>=sqtCost()&&!(fsCur()>=0&&FS[fsCur()].id==='kadra'))add('sila','Trening kadry',`mocniejsza drużyna, koszt ${eurK(sqtCost())}`,go('sqtUp','','Trenuj'));
  if(kcLeft()>0)add('../trening/tal/karty','Karty klubowe do odkrycia','masz ich '+kcLeft()+', a kolekcje dają budżet, materiały i siłę',go('klall','','Losuj'));
  if(!K.build){const L=(K.sponsor?['f']:[]).concat(['e','g','a','d','b','c']).filter(k=>upWhy(k)==='').sort((a,b)=>bld(a)-bld(b)),k=L[0];
    if(k)add(k,`${BLD[k].n}, poziom ${bld(k)+1}`,`${KLB[k]}, koszt ${eurK(bldCost(k))}`,go('bld',k,'Buduj'));
    else if(upWhy('st')==='')add('st','Stadion, poziom '+(K.st+1),`+${50*(K.st+1)} kibiców i wyższe budynki, koszt ${eurK(stCost())}`,go('stUp','','Rozbuduj'))}
  {const c=xiClub(),T=c&&c.tm;if(T&&T.man&&Array.isArray(T.xi)){const cn=T.c||[4,4,2],bad=T.xi.find((p,i)=>p&&p.f!=null&&p.f<78&&(T.bench||[]).some(q=>q&&q.p===lineOf(cn,i)&&(+q.r||0)*(+q.f||0)>(+p.r||0)*p.f*1.03));if(bad)add('forma','Zmęczony zawodnik w składzie',`forma ${Math.round(bad.f)}%, na ławce jest lepszy`,go('ctab','sk','Zmień skład'))}}
  return o.length?`<ul class="span kltd" aria-label="Do zrobienia w klubie">${o.slice(0,3).join('')}</ul>`:''}
function myNext3(n){
  const my=LG&&LG.mine;if(!LG||Date.now()-lgAt>300000||(my&&my.lg!==LG.lg&&!lgSel))lgFetch();
  // gracz ogląda akurat inną ligę: trzy mecze biorę z zapamiętanych danych jego własnej ligi, a gdy ich nie ma, dociągam je w tle
  let D=LG;
  if(my&&my.lg!==LG.lg){const mem=LGMEM[my.lg];D=mem&&mem.d&&Array.isArray(mem.d.m)?mem.d:null;
    if((!mem||Date.now()-mem.at>300000)&&!lgBg&&Date.now()-myLgTry>15000){myLgTry=Date.now();lgBg=my.lg;setTimeout(()=>srv('lgInfo',my.lg).then(()=>{lgBg=null;if(tab==='klub'&&clubTab==='g')render()}),0)}}
  if(!my||!D){const n=MYN&&MYN.next;return n?`<div class="clvs"><span>${crest(n.h,1)}<b>${esc(n.h)}</b></span><span>${crest(n.a,1)}<b>${esc(n.a)}</b></span></div><p class="tdn">${LGD.format(n.ko)}, ${LGT.format(n.ko)}</p>`:LGX?'<p class="tdn">Klub gra poza ligą, więc nie ma terminarza. Możesz umawiać sparingi.</p><div><button class="tdb" type="button" data-act="gotab" data-id="mecz">Umów sparing</button></div>':'<p class="tdn">Terminarz pojawi się, gdy klub wejdzie do ligi. Trwa to do kilku minut.</p>'}
  const C={};D.clubs.forEach(c=>C[c.id]=c);const mine=x=>x[5]==null&&x[3]&&x[4]&&(x[3]===my.id||x[4]===my.id),nx=(D.m||[]).filter(mine).map(x=>({x,cup:0})).concat((D.cup||[]).filter(mine).map(x=>({x,cup:1}))).sort((a,b)=>a.x[2]-b.x[2]).slice(0,n||3),t=now();
  const dn=v=>{const d=LGD.format(v);return d===LGD.format(t)?'dziś':d===LGD.format(t+864e5)?'jutro':d};
  const row=o=>{const x=o.x,home=x[3]===my.id,opp=C[home?x[4]:x[3]],v=x[2]*1000,live=v<=t&&mDet(x);
    return `<div class="nxr">${opp?clubCrest(opp):'<i></i>'}<div><b>${lgLink(opp)}</b><span>${o.cup?'puchar kraju':'liga, kolejka '+x[0]}, ${home?'u siebie':'wyjazd'}</span></div>${live?`<button class="tdb" type="button" data-act="lgmatch" data-id="${o.cup?'c':'l'}|${x[0]}|${x[1]}">Oglądaj</button>`:`<div class="nxt"><b class="num">${LGT.format(v)}</b><span class="num">${dn(v)}</span></div>`}</div>`};
  return nx.length?(C[nx[0].x[3]]&&C[nx[0].x[4]]?klBig(nx[0],C,my)+nx.slice(1).map(row).join(''):nx.map(row).join('')):'<p class="tdn">Twój klub nie ma już meczów w tym sezonie.</p>';
}
function lgNextHtml(){const n=MYN&&MYN.next;return n?`<div class="vs"><div class="vs-t">${crest(n.h,1)}${esc(n.h)}</div><div class="vs-m"><b class="num">${LGD.format(n.ko)}, ${LGT.format(n.ko)}</b><span class="note">${n.cup?LGC[MYN.lg]:LGN[MYN.lg]} · trwa 15 minut, obejrzysz go na żywo w zakładce Rozgrywki</span></div><div class="vs-t">${crest(n.a,1)}${esc(n.a)}</div></div>`:`<p class="note">${MYN?'Twój klub nie ma już meczów w tym sezonie.':'Terminarz Twojego klubu jest w zakładce Rozgrywki. Jeśli klub dopiero powstał, wejdzie do ligi w ciągu kilku minut.'}</p>`}
const LGZ={timeZone:'Europe/Warsaw'},LGF=new Intl.DateTimeFormat('pl-PL',{...LGZ,weekday:'long',day:'numeric',month:'long'}),LGT=new Intl.DateTimeFormat('pl-PL',{...LGZ,hour:'2-digit',minute:'2-digit'}),LGD=new Intl.DateTimeFormat('pl-PL',{...LGZ,day:'numeric',month:'numeric'});
// Mała tabela do Przeglądu klubu: n miejsc wokół mojego klubu, z danych mojej ligi (także gdy gracz ogląda akurat inną).
function myTable5(n){
  const my=LG&&LG.mine;if(!my)return '';
  let D=LG;if(my.lg!==LG.lg){const mem=LGMEM[my.lg];D=mem&&mem.d&&Array.isArray(mem.d.m)?mem.d:null}
  if(!D||!Array.isArray(D.clubs))return '';
  const T={};for(const c of D.clubs)T[c.id]={c,m:0,gf:0,ga:0,p:0};
  for(const x of D.m||[]){if(x[5]==null)continue;const h=T[x[3]],a=T[x[4]];if(!h||!a)continue;h.m++;a.m++;h.gf+=x[5];h.ga+=x[6];a.gf+=x[6];a.ga+=x[5];if(x[5]>x[6])h.p+=3;else if(x[5]<x[6])a.p+=3;else{h.p++;a.p++}}
  const rows=Object.values(T).sort((a,b)=>b.p-a.p||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.c.n.localeCompare(b.c.n,'pl')),i=rows.findIndex(r=>r.c.id===my.id);if(i<0)return '';
  n=Math.min(n||5,rows.length);const a=Math.max(0,Math.min(rows.length-n,i-(n>>1)));
  return `<section class="panel jobx kmt"><h2>Tabela</h2><div class="in"><div class="mt5">${rows.slice(a,a+n).map((r,k)=>`<div class="${r.c.id===my.id?'me':''}"><span class="num">${a+k+1}.</span>${clubCrest(r.c)}<b>${lgLink(r.c)}</b><span class="num">${r.m} m.</span><b class="num">${r.p} pkt</b></div>`).join('')}</div><button class="lnk" type="button" data-act="ctab" data-id="l">Cała tabela</button></div></section>`;
}
function lgTable(){
  const T={};for(const c of LG.clubs)T[c.id]={c,m:0,w:0,d:0,l:0,gf:0,ga:0,p:0};
  for(const x of LG.m){if(x[5]==null)continue;const h=T[x[3]],a=T[x[4]];if(!h||!a)continue;h.m++;a.m++;h.gf+=x[5];h.ga+=x[6];a.gf+=x[6];a.ga+=x[5];if(x[5]>x[6]){h.w++;a.l++;h.p+=3}else if(x[5]<x[6]){a.w++;h.l++;a.p+=3}else{h.d++;a.d++;h.p++;a.p++}}
  return Object.values(T).sort((a,b)=>b.p-a.p||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.c.n.localeCompare(b.c.n,'pl'));
}
function lgRow(x,C,t,withDay){
  const ko=x[2]*1000,D=mDet(x),live=x[5]==null&&D&&D.live,mn=live?mMin(x):0,g=k=>D.tl.filter(e=>e[2]==='g'&&e[1]===k&&e[0]<=mn).length;
  const st=x[5]!=null?`<b class="num">${x[5]}:${x[6]}</b>`:live?`<b class="num livesc">${g(0)}:${g(1)}<small>${mLab(D,mn)}'</small></b>`:t>=ko?'<span class="tag on">trwa</span>':'<span class="tag">zaplanowany</span>',me=LG.my&&(x[3]===LG.my||x[4]===LG.my);
  return `<div class="lgm${me?' me':''}${D?' clk':''}"${D?` data-act="lgmatch" data-id="${x.length>=10?'c':'l'}|${x[0]}|${x[1]}" role="button" tabindex="0" title="Zobacz przebieg meczu"`:''}><span class="num">${withDay?LGD.format(ko)+', ':''}${LGT.format(ko)}</span><span class="h">${lgLink(C[x[3]])}${crS(C[x[3]])}</span>${st}<span class="a">${crS(C[x[4]])}${lgLink(C[x[4]])}</span></div>${lgEvents(x,C)}`;
}
// Profil klubu w układzie profilu zawodnika: menu z boku (Profil, Kadra, Mecze, Tytuły), informacje główne, trzy najbliższe mecze i kafle sezonu
let cpTab='i';
// Klasa klubu w gwiazdkach liczy się z siły drużyny (średnia ataku, pomocy i obrony). Progi idą w tempie rozwoju gry:
// mniej więcej 3 dni, tydzień, 2 tygodnie, miesiąc, 7 tygodni, 3, 4 i 6 miesięcy przeciętnie aktywnej gry.
const KST=[[1,0],[1.5,700],[2,1500],[2.5,4000],[3,10000],[3.5,25000],[4,60000],[4.5,110000],[5,200000]];
function kstLv(s){s=+s||0;let i=0;while(i<KST.length-1&&s>=KST[i+1][1])i++;return i}
function kstTxt(v){return String(v).replace('.',',')+' '+(v===1?'gwiazdka':v===5?'gwiazdek':'gwiazdki')}
function kstRow(s){const v=KST[kstLv(s)][0];return `<span class="strs" style="--p:${v*20}%" role="img" aria-label="Klasa klubu: ${kstTxt(v)} na 5">★★★★★</span>`}
function clubStr(c){const T=c&&c.tm;return +c.s||(T&&T.A!=null?(+T.A+ +T.D+ +T.M)/3:0)}
function starLine(v){v=+v||0;const i=kstLv(v),nx=KST[i+1],pr=nx?Math.max(0,Math.min(100,100*(v-KST[i][1])/(nx[1]-KST[i][1]))):100;
  return `<div class="clst2">${kstRow(v)}<div class="bar"><i style="width:${pr}%"></i></div><span>${nx?'do '+kstTxt(nx[0])+' brakuje '+fmt(Math.max(1,Math.ceil(nx[1]-v)))+' siły':'najwyższa klasa klubu'}</span></div>`}
function starScale(){return `<p class="note">Gwiazdki zależą od siły drużyny, czyli średniej ataku, pomocy i obrony. Skala jest ta sama dla klubów graczy i klubów komputera we wszystkich ligach.</p><div class="cpg">${KST.map(t=>`<span>${kstRow(t[1])}<b class="num">${t[1]?'od '+fmt(t[1]):'na start'}</b></span>`).join('')}</div>`}
// Jedenastka klubu w tarczach: kolor ramki to pozycja, pasek pod spodem to forma. Gracz ma swoje zdjęcie, zawodnik komputera rysowaną twarz
const XPN={BR:'bramkarz',OBR:'obrońca',POM:'pomocnik',NAP:'napastnik'},XPX=[9,30,54,79];
function xiBoard(c){
  const Q=lgSquad(c),cn=(c.tm&&c.tm.c)||[4,4,2],lines=[[0],[],[],[]];for(let i=1;i<11;i++)lines[i<=cn[0]?1:i<=cn[0]+cn[1]?2:3].push(i);
  const tile=(p,i,l,t)=>{const f=p.f!=null?Math.max(0,Math.min(100,Math.round(+p.f))):null,sn=esc(String(p.n).split(' ').slice(-1)[0]);
    return `<button type="button" class="xit${p.bot?'':p.n===S.name?' me':' real'}${p.x?' np':''}" data-act="${p.bot?'aipf':'gracz'}" data-id="${p.bot?c.id+'|'+(p.q!=null?p.q:i):esc(p.n)}" style="left:${l}%;top:${t}%;--pc:${PCOL[p.np||p.pos]}" title="${esc(p.n)}, ${XPN[p.np||p.pos]}${p.x?', gra jako '+XPN[p.pos]+', więc słabiej':''}, potencjał ${fmt(p.pot)}${f!=null?', forma '+f+'%':''}"><span class="xif"><i class="xia"></i><i class="xib">${p.bot?bFc(LG.lg,c,p,i,1):plFace(p.n)}</i><em class="num">${i+1}</em></span><strong class="num">${plN(p.pot)}</strong>${f!=null?`<i class="xiw${f<80?' lo':''}"><i style="width:${f}%"></i></i>`:''}<b>${sn}</b></button>`};
  return `<div class="board xitb${Math.max(...cn)<5?' x4':''}">${pitchLn()}${lines.map((ix,li)=>ix.map((i,j)=>Q.sq[i]?tile(Q.sq[i],i,XPX[li],Math.round(1000*(ix.length>3?.03+.94*(j+.5)/ix.length:(j+1)/(ix.length+1)))/10):'').join('')).join('')}</div>`;
}
// Porównanie z klubem gracza i mecze między nimi w tym sezonie
function xiSide(c,C,M,cupM,Tm){
  const my=LG&&LG.my||0,mc=my&&my!==c.id?C[my]:null,mt=mc&&mc.tm&&mc.tm.A!=null?mc.tm:null,Q=lgSquad(c).sq,fr=Q.filter(p=>p.f!=null),af=fr.length?Math.round(fr.reduce((a,p)=>a+(+p.f||0),0)/fr.length):null,top=Q.slice().sort((a,b)=>b.pot-a.pot).slice(0,mt?3:6),mx=top.length?top[0].pot||1:1,row=(a,b)=>`<div><span>${a}</span><b class="num">${b}</b></div>`,
    cmp=(n,k)=>{const v=Math.round(+Tm[k]||0),w=mt?Math.round(+mt[k]||0):0,q=w?v/w:0;return `<div class="xic"><span>${n}</span><b class="num">${fmt(v)}</b>${mt?`<small class="${q>1.1?'dn':q<.9?'up':''}">Wasz ${fmt(w)}</small>`:''}</div>`},
    h2h=mc?M.concat(cupM).filter(x=>(x[3]===my&&x[4]===c.id)||(x[4]===my&&x[3]===c.id)).sort((a,b)=>a[2]-b[2]):[],
    spO=SP&&SP.own&&Array.isArray(SP.opps)?SP.opps.find(o=>+o[0]===c.id):null,inv=!spO||my===c.id?'':SP.left<1?'<span class="mkwhy">Dzisiejszy sparing już rozegrany</span>':spO[6]?'<span class="mkwhy">Ten klub ma już dziś komplet sparingów</span>':`<button class="tdb" type="button" data-act="spar" data-id="${c.id}">Zagraj sparing</button>`;
  return `${mt?`<div class="xics">${cmp('Atak','A')}${cmp('Pomoc','M')}${cmp('Obrona','D')}</div>`:''}${mt?'<p class="xit3">Najmocniejsi zawodnicy</p>':''}<div class="xitl">${top.map(p=>`<div style="--pc:${PCOL[p.pos]}"><span><b>${esc(p.n)}</b><small>${XPN[p.pos]}</small></span><strong class="num">${plN(p.pot)}</strong><i><i style="width:${Math.max(3,Math.round(100*p.pot/mx))}%"></i></i></div>`).join('')}</div>${af!=null?`<div class="cpr">${row('Średnia forma jedenastki',af+'%')}</div>`:''}
    ${mc?`<div class="xih"><b>Mecze między Wami</b>${h2h.length?h2h.map(x=>{const home=x[3]===my,d=x[5]!=null,f=home?x[5]:x[6],a=home?x[6]:x[5];return `<div><span>${LGD.format(x[2]*1000)}, ${M.includes(x)?'liga':'puchar'}, ${home?'u Was':'u nich'}</span>${d?`<strong class="num cps ${f>a?'w':f<a?'l':'d'}">${f}:${a}</strong>`:`<em>${LGT.format(x[2]*1000)}</em>`}</div>`}).join(''):'<p class="tdn">W tym sezonie nie gracie ze sobą.</p>'}</div>`:''}${inv?`<div class="ptgo">${inv}</div>`:''}`;
}
function clubProfile(c,C,M,t,my,LN){
  const X=CLUBX[c.id];if((!X||Date.now()-X.at>120000)&&(!X||Date.now()-(X.ld||0)>15000)){CLUBX[c.id]={...(X||{}),ld:Date.now(),at:X?X.at:0};setTimeout(()=>srv('api','clubinfo',{club:c.id,lg:lgSel}),0)}
  const T=lgTable(),pi=T.findIndex(r=>r.c.id===c.id),r=T[pi],mm=M.filter(x=>x[3]===c.id||x[4]===c.id),done=mm.filter(x=>x[5]!=null),RN=['1/8 finału','ćwierćfinał','półfinał','finał'];
  const cupM=(LG.cup||[]).filter(x=>x[3]===c.id||x[4]===c.id),lc=cupM[cupM.length-1],cupTxt=!lc?'nie gra':lc[7]==null?'gra: '+RN[lc[0]-1]:lc[7]===c.id?(lc[0]===4?'zdobywca pucharu':'awans, czeka na rywala'):'odpadł: '+RN[lc[0]-1];
  const form=done.slice(-5).map(x=>{const gf=x[3]===c.id?x[5]:x[6],ga=x[3]===c.id?x[6]:x[5];return gf>ga?'W':gf<ga?'P':'R'}),dsc=X&&X.descr?X.descr:'',titles=X&&Array.isArray(X.titles)?X.titles:[];
  const isOwner=LG.mine&&LG.mine.r==='o'&&LG.mine.id===c.id,isMember=LG.mine&&LG.mine.r==='m'&&LG.mine.id===c.id,applied=(c.ap||[]).some(a=>a.n===S.name),free=!S.club&&!S.team&&!LG.mine,full=(c.pl||[]).length>=(c.cap||18),idl=c.o&&!S.club&&(+c.idl===1&&!S.team||+c.idl&&isMember)?1:0,can=(!c.o||idl)&&!S.club&&(!S.team||idl)&&um()>=CLUB_UM,memb=(c.pl||[]).filter(q=>!q.own).length;
  const api=(op,name,txt,cls)=>`<button class="tdb${cls==='pri'?'':' gh'}" type="button" data-act="lgapi" data-id="${op}|${c.id}|${esc(name||'')}">${txt}</button>`,row=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`;
  const can1=can&&!clubWhy(c.lk),nx=cardSeasonNext(),[why,btn]=isOwner?['','<button class="tdb gh" type="button" data-act="ctab" data-id="pm">Zarząd klubu</button>']:isMember&&!(idl&&can1)?['Grasz w tym klubie.',api('quit','','Odejdź z klubu')]:can1&&idl?[isMember?'Właściciela nie ma w grze od 4 dni. Jako zawodnik tego klubu możesz go przejąć.':'Właściciela nie ma w grze od 4 dni, więc klub można przejąć razem z miejscem w tabeli, stadionem, kadrą i budżetem.',`<button class="tdb" type="button" data-act="lgJoin" data-id="${c.id}">Przejmij klub</button>`]:can1?[c.lk?'Klub czołówki. Masz dość um, żeby go przejąć razem z miejscem w tabeli, stadionem i częścią kibiców.':'Klub jest wolny. Przejmiesz go razem z miejscem w tabeli.',`<button class="tdb" type="button" data-act="lgJoin" data-id="${c.id}">Przejmij klub</button>`]:!c.o&&c.lk?['Klub czołówki. '+(um()<c.lk?`Przejmie go gracz, który ma co najmniej ${fmt(c.lk)} um. Masz ${fmt(um())}.`:`Masz dość um, ale najpierw musisz prowadzić swój klub do końca sezonu. Przenieść się możesz od ${nx.d}.${String(nx.m).padStart(2,'0')}.`),'']:c.o&&applied?['Twoja prośba czeka na decyzję klubu.',api('unapply','','Wycofaj prośbę')]:c.o&&free&&memb>=CLUB_GUESTS?['Komplet: gra tu już właściciel i dwóch graczy.','']:c.o&&free?[`Klub ma ${clFreeT(memb)}. Zajmiesz w kadrze miejsce zawodnika komputera ze swojej pozycji. O przyjęciu decyduje właściciel${c.as?' albo asystent':''}.`,api('apply','','Poproś o dołączenie','pri')]:c.o?['Żeby tu dołączyć, musisz najpierw odejść ze swojego klubu.','']:!S.club&&!S.team?[`Ten klub przejmiesz od ${CLUB_UM} um.`,'']:['',''];
  const tabs=`<div class="jobbar"><div class="seg span"><button class="btn ghost" type="button" data-act="lgtab" data-id="t">${CHL}Liga</button></div><nav class="toptabs ptt5" aria-label="Profil klubu">${[['i','Profil'],['k','Kadra'],['m','Mecze'],['st','Stadion'],['t','Tytuły']].map(b=>`<button type="button" data-act="cptab" data-id="${b[0]}" aria-pressed="${cpTab===b[0]}">${b[1]}</button>`).join('')}</nav></div>`;
  let body;
  if(cpTab==='k'){
    const Q=lgSquad(c),goals={};for(const x of mm.concat(cupM)){const ev=Array.isArray(x[8])?x[8]:Array.isArray(x[7])?x[7]:[];const k=x[3]===c.id?0:1;for(const e of ev)if(e[1]===k)goals[e[2]]=(goals[e[2]]||0)+1}
    const prow=(p,i,bench)=>`<tr class="${bench?'bn ':''}${!p.bot?'me':''}"><td><span class="bfn">${p.bot?bFc(LG.lg,c,p,i):plFace(p.n)}<span class="skn2"><b>${p.bot?aiLink(c,p.q!=null?p.q:i,p.n):`<button class="lnk" type="button" data-act="gracz" data-id="${esc(p.n)}">${esc(p.n)}</button>`}</b><small>${POS[p.pos]?POS[p.pos].n:''}${p.sg?' · '+(MKC[p.cl]||'transfer'):p.bot?'':p.own?' · właściciel':' · gracz'}</small></span></span></td>${upCells(c,p).replace('<td class="num">','<td class="num kdt">')}<td class="num">${p.f!=null?p.f+'%':'–'}</td><td class="num">${bench&&!p.bot?'':goals[p.q!=null?p.q:i]||0}</td>${skAll?kCells(c,p):''}<td class="cpa">${!p.bot&&p.n!==S.name?`<button class="tdb gh" type="button" data-act="mailto" data-id="${esc(p.n)}">Napisz</button>${isOwner&&!p.own?api('kick',p.n,'Zwolnij'):''}`:''}</td></tr>`;
    const apps=isOwner&&(c.ap||[]).length?`<section class="trday span"><div class="tdh"><b>Prośby o dołączenie</b><span class="num">${c.ap.length}</span></div>${c.ap.map(a=>`<div class="cpap"><div><b><button class="lnk" type="button" data-act="gracz" data-id="${esc(a.n)}">${esc(a.n)}</button></b><span>${POS[a.pos]?POS[a.pos].n:'pozycja nieznana'}, potencjał ${fmt(+a.pot||0)}</span></div>${memb>=CLUB_GUESTS?'<span class="mkwhy">brak miejsca</span>':api('accept',a.n,'Przyjmij','pri')}${api('reject',a.n,'Odrzuć')}</div>`).join('')}</section>`:'',nc=skAll?15:6,grp=t=>`<tr class="skg2"><th colspan="${nc}">${t}</th></tr>`;
    body=`${apps}<section class="trday span"><div class="tdh"><b>Kadra</b><button class="lnk" type="button" data-act="skall">${skAll?'Ukryj umiejętności':'Pokaż umiejętności'}</button></div>
    <div class="tbl"><table class="drk skz cpk${skAll?' all':''}"><thead><tr><th>Zawodnik</th><th class="kdt">UM</th><th>Potencjał</th><th>Forma</th><th>Gole</th>${skAll?kHead():''}<th></th></tr></thead><tbody>${grp('Jedenastka')}${Q.sq.map((p,i)=>prow(p,i)).join('')}${Q.bench.length?grp('Ławka')+Q.bench.map((p,i)=>prow(p,i,1)).join(''):''}</tbody></table></div></section>
    <div class="span trmin">${clHow('Jak czytać kadrę',`<p class="note">Forma zmienia siłę zawodnika: przy 100% gra pełną siłą, przy 70% wyraźnie słabiej. Gole pochodzą z meczów ligi i pucharu w tym sezonie. W klubie gra właściciel i najwyżej dwóch graczy, resztę kadry z 18 osób uzupełniają zawodnicy komputera.</p>${skAll?`<p class="note">${KNOTE}</p>`:''}`)}</div>`;
  }else if(cpTab==='m')body=`${cupM.length?`<section class="panel span rztb cpm"><div class="in"><div class="tdh"><b>Puchar kraju</b><span>${cupTxt}</span></div><div class="cpml">${cupM.filter(x=>C[x[3]]&&C[x[4]]).map(x=>rzRow(x,C,t,1)).join('')||'<p class="tdn">Czeka na rywala.</p>'}</div></div></section>`:''}<section class="panel span rztb cpm"><div class="in"><div class="tdh"><b>Liga</b><span class="num">${done.length} z ${mm.length} rozegrane</span></div><div class="cpml">${mm.map(x=>rzRow(x,C,t,1)).join('')}</div></div></section>`;
  else if(cpTab==='st'){
    // Stadion dowolnego klubu: poziom, pojemność i kibice przychodzą z serwera razem z profilem klubu
    const sd=CLUBX[c.id]&&CLUBX[c.id].sd;
    if(!sd||typeof sd!=='object')body=`<section class="trday span"><p class="tdn">Wczytuję stadion.</p></section>`;
    else{const lv=Math.max(1,Math.min(15,Math.round(+sd.lv)||1)),cap=Math.max(0,Math.round(+sd.cap)||0),fans=Math.max(0,Math.round(+sd.fans)||0),att=Math.min(cap,fans),pc=cap?Math.round(att/cap*100):0,bl=sd.bl&&typeof sd.bl==='object'?sd.bl:{},lvOf=k=>Math.max(0,Math.min(BLD_MAX,Math.round(+bl[k])||0));
      body=`<section class="trday span"><div class="tdh"><b>Stadion</b><span>poziom ${lv} z 15</span></div><div class="kst jobn dst">${clSt(fmt(cap),'Miejsc')}${clSt(fmt(att),'Widzów na meczu')}${clSt(fmt(fans),'Kibiców klubu')}${clSt(pc+'%','Zapełnienie trybun')}</div><div class="bar"><i style="width:${Math.min(100,pc)}%"></i></div></section>
      <section class="panel span osrh">${osrScene(k=>k==='st'?lv:lvOf(k),false)}</section>
      <div class="span trmin">      ${clHow('Jak rośnie stadion',`<p class="note">${sd.ai?'Klub komputera rozbudowuje stadion z sezonu na sezon, najwyżej do poziomu 12, a budynki rosną razem z nim. Mocniejsze kluby i te po udanym sezonie budują szybciej. Gdy klub przejmie gracz, liczy się stadion gracza: zaczyna od poziomu 1.':'Stadion rozbudowuje właściciel za pieniądze z budżetu klubu i materiały, najwyżej do poziomu 15. Kibiców przybywa po wygranych i remisach, a ubywa po porażkach.'}</p>`)}</div>`}}
  else if(cpTab==='t')body=`<section class="trday span"><div class="tdh"><b>Tytuły</b><span class="num">${titles.length||''}</span></div>${titles.length?`<div class="cpr">${titles.map(x=>`<div class="trr">${trI(trKey(String(x.t)),1,LG.lg)}<b>${esc(String(x.t))}</b><span>Sezon ${esc(String(x.s))}</span></div>`).join('')}</div>`:'<p class="tdn">Ten klub nie ma jeszcze żadnego tytułu. Trafiają tu mistrzostwa ligi i wygrane puchary z zakończonych sezonów.</p>'}</section>`;
  else{
    const gsc=x=>x[3]===c.id?[x[5],x[6]]:[x[6],x[5]],F=X&&X.fin,Tm=c.tm&&c.tm.A!=null?c.tm:null,last3=done.map(x=>({t:x[2],lab:'liga',go:mHas(x)?['lgmatch','l|'+x[0]+'|'+x[1]]:null,home:x[3]===c.id,oid:x[3]===c.id?x[4]:x[3],gf:gsc(x)[0],ga:gsc(x)[1]}))
      .concat(cupM.filter(x=>x[5]!=null&&x[3]&&x[4]).map(x=>({t:x[2],lab:'puchar',go:mHas(x)?['lgmatch','c|'+x[0]+'|'+x[1]]:null,home:x[3]===c.id,oid:x[3]===c.id?x[4]:x[3],gf:gsc(x)[0],ga:gsc(x)[1]})))
      .concat((X&&Array.isArray(X.sp)?X.sp:[]).filter(h=>Array.isArray(h)&&h.length>=7).map(h=>{const home=+h[1]===c.id;return {t:+h[0],lab:'sparing',go:+h[7]>0?['spopen',+h[7]]:null,home,oid:home?+h[3]:+h[1],on:String(home?h[4]:h[2]||''),gf:home?+h[5]:+h[6],ga:home?+h[6]:+h[5]}}))
      .sort((a,b)=>b.t-a.t).slice(0,4);
    const nx=mm.filter(x=>x[5]==null).map(x=>({x,cup:0})).concat(cupM.filter(x=>x[5]==null&&x[3]&&x[4]).map(x=>({x,cup:1}))).sort((a,b)=>a.x[2]-b.x[2]).slice(0,4),when=v=>LGD.format(v*1000)+', '+LGT.format(v*1000);
    const TXN={o:'ofensywne',d:'defensywne',n:'normalne'},dash='–';if(!isMember&&!isOwner&&(S.club||S.team)&&(!SP||Date.now()-spAt>120000))spFetch();crkNeed();const rkI=CRK?CRK.filter(q=>!q[6]).findIndex(q=>q[0]===c.id)+1:0;
    body=`<section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic clcr" aria-hidden="true">${clubCrest(c)}</i><div><h2${nmL(c.n)}>${esc(c.n)}</h2><p>${LN} · ${pi+1}. miejsce</p></div>${X&&X.sd?stPic(X.sd.lv):''}</div>${dsc?`<p class="tdn cpds">${esc(dsc)}</p>`:''}
    <div class="kst jobn ksn">${clSi('sila',f1(clubStr(c)),'Siła drużyny')}${Tm?clSi('atak',fmt(Math.round(Tm.A)),'Atak')+clSi('pomoc',fmt(Math.round(Tm.M)),'Pomoc')+clSi('obrona',fmt(Math.round(Tm.D)),'Obrona')+clSi('zgranie',fmt(Tm.zg)+'%','Zgranie')+clSi('ustawienie',esc(Tm.fm),'Ustawienie, '+(TXN[(Tm.tx||'n')[0]]||'normalne')):''}${F&&F.f!=null?clSi('kibice',fmt(+F.f),'Kibice'):''}${Tm||F&&F.f!=null?clSi('tytuly',titles.length||dash,'Tytuły'):''}</div>${starLine(clubStr(c))}</div></section>
    <section class="panel jobx"><h2>O klubie</h2><div class="in"><div class="cpr">${row('Właściciel',c.o?`<button class="lnk" type="button" data-act="gracz" data-id="${esc(c.o)}">${esc(c.o)}</button>`:'komputer')}${c.o?row('Asystent',c.as?`<button class="lnk" type="button" data-act="gracz" data-id="${esc(c.as)}">${esc(c.as)}</button>`:isOwner?'<button class="lnk" type="button" data-act="ctab" data-id="pm">brak, wybierz</button>':'brak'):''}${c.o&&X&&+X.since>0?row('Od',new Date(+X.since).toLocaleDateString('pl-PL')):''}${c.o?'':row('Styl gry',AIST[aiStyle(c.id)])}${c.o||!c.dv?'':row('W tym sezonie',devTrend(c.dv))}${F&&F.i!=null?row('Ostatni dochód',eurK(+F.i)):''}${F?row('Sponsor',F.s?esc(F.s):'brak'):''}${row('Puchar kraju',cupTxt)}${c.o?row('Gracze w klubie',1+memb):''}${rkI?row('Ranking klubów',rkI+'. miejsce'):''}</div>${why?`<p class="tdn">${why}</p>`:''}${btn?`<div class="ptgo">${btn}</div>`:''}${c.o&&!isOwner?`<p class="zgl"><button class="lnk" type="button" data-act="fbrep" data-id="klub ${esc(c.n)}">Zgłoś nazwę, herb albo opis</button></p>`:''}</div></section>
    ${Tm&&Array.isArray(Tm.xi)?`<section class="panel jobm xibx"><div class="in"><div class="tdh"><b>Wyjściowa jedenastka</b><span class="xil">${Object.keys(XPN).map(k=>`<i style="--pc:${PCOL[k]}">${XPN[k]}</i>`).join('')}</span></div>${xiBoard(c)}</div></section><section class="panel jobx"><h2>${LG.my&&LG.my!==c.id?'Porównanie z Wami':'Najmocniejsi zawodnicy'}</h2><div class="in">${xiSide(c,C,M,cupM,Tm)}</div></section>`:''}
    <section class="panel rztb cp2"><div class="in"><div class="tdh"><b>Najbliższe mecze</b></div><div class="clnxs">${nx.length?nx.map(o=>{const x=o.x,home=x[3]===c.id,opp=C[home?x[4]:x[3]];return `<div class="clnx">${opp?clubCrest(opp):''}<div><b>${lgLink(opp)}</b><span>${when(x[2])} · ${o.cup?'puchar':'liga'}, ${home?'u siebie':'wyjazd'}</span></div></div>`}).join(''):'<p class="tdn">Brak meczów w tym sezonie.</p>'}</div></div></section>
    <section class="panel rztb cp2"><div class="in"><div class="tdh"><b>Ostatnie mecze</b></div><div class="clnxs">${last3.length?last3.map(o=>{const opp=C[o.oid],res=o.gf>o.ga?'w':o.gf<o.ga?'l':'d';const el=o.go?['button type="button" title="Zobacz przebieg meczu" data-act="'+o.go[0]+'" data-id="'+o.go[1]+'"','button']:['div','div'];return `<${el[0]} class="clnx${o.go?' go':''}">${opp?clubCrest(opp):crest(String(o.on||'Rywal'),1)}<div><b>${opp?(o.go?esc(opp.n):lgLink(opp)):esc(o.on||'rywal')}</b><span>${when(o.t)} · ${o.lab}, ${o.home?'u siebie':'wyjazd'}</span></div><strong class="num cps ${res}" title="${{w:'wygrana',d:'remis',l:'porażka'}[res]}">${o.gf}:${o.ga}</strong></${el[1]}>`}).join(''):'<p class="tdn">Jeszcze nic nie rozegrali.</p>'}</div></div></section>
    ${done.length?(()=>{const cs=done.filter(x=>gsc(x)[1]===0).length,hm=done.filter(x=>x[3]===c.id),aw=done.filter(x=>x[4]===c.id),pts=L=>L.reduce((a,x)=>a+(gsc(x)[0]>gsc(x)[1]?3:gsc(x)[0]===gsc(x)[1]?1:0),0),big=done.slice().sort((a,b)=>(gsc(b)[0]-gsc(b)[1])-(gsc(a)[0]-gsc(a)[1])||gsc(b)[0]-gsc(a)[0])[0],bg=gsc(big),goals={};
      for(const x of done){const ev=Array.isArray(x[7])?x[7]:[],k=x[3]===c.id?0:1;for(const e of ev)if(e[1]===k)goals[e[2]]=(goals[e[2]]||0)+1}
      const Q=lgSquad(c),all=Q.sq.map((p,i)=>({p,k:p.q!=null?p.q:i})).concat((Q.bench||[]).filter(p=>p.q!=null).map(p=>({p,k:p.q}))),top=Object.keys(goals).sort((a,b)=>goals[b]-goals[a])[0],tp=top!=null?all.find(o=>String(o.k)===String(top)):null;
      return `<section class="trday span"><div class="tdh"><b>Sezon ${LG.season}</b><span>${form.length?'forma: '+form.join(' '):''}</span></div><div class="kst jobn dst">${clSt(r.p,'Punkty')}${clSt(r.w+' / '+r.d+' / '+r.l,'Wygrane, remisy, porażki')}${clSt(r.gf+':'+r.ga,'Bramki')}${clSt(cs,'Mecze bez straty gola')}${clSt(hm.length?pts(hm):dash,'Punkty u siebie')}${clSt(aw.length?pts(aw):dash,'Punkty na wyjeździe')}${clSt(bg[0]>bg[1]?bg[0]+':'+bg[1]:dash,bg[0]>bg[1]?'Najwyższa wygrana, '+esc((C[big[3]===c.id?big[4]:big[3]]||{}).n||'rywal'):'Najwyższa wygrana')}${clSt(tp&&goals[top]?goals[top]:dash,tp&&goals[top]?'Najlepszy strzelec, '+esc(tp.p.n):'Najlepszy strzelec')}</div></section>`})():''}
    <div class="span trmin">${clHow('Gwiazdki i rozwój klubu',starScale()+(c.o||!c.dv?'':devHist(c.dv)))}</div>`;
  }
  return `<div class="trv3 jobv cpf">${tabs}<div class="cols">${body}</div></div>`;
}
// Klasyfikacje ligi w sezonie: gracze po nazwie, zawodnicy AI po miejscu w składzie swojego klubu
function stWho(r,C){
  if(r[2])return {f:plFace(r[2]),n:`<button class="lnk" type="button" data-act="gracz" data-id="${esc(r[2])}">${esc(r[2])}</button>`,me:r[2]===S.name};
  const c=C[r[0]]||{id:r[0],n:''},sb=slotBot(c,r[1]),q=sb&&sb.q!=null?sb.q:r[1];
  return {f:sb&&sb.sg?sgFace(sb.sg,c.n,0,LG.lg,c.id):botFace(LG.lg,c.id,r[1],c.n),n:aiLink(c,q,sb&&sb.sg?sgName(LG.lg,sb.sg):lgBot(LG.lg,c.id,r[1]))};
}
// md: litera medalu, gdy za tę klasyfikację jest nagroda na koniec sezonu; równa liczba daje wspólne miejsce, tak samo liczy serwer
function stCard(h,R,C,md){
  R=(R||[]).filter(r=>C[r[0]]).slice(0,10);if(!R.length)return '';
  const a=stWho(R[0],C),pc=r=>1+R.filter(x=>x[3]>r[3]).length;
  return `<div class="dcard rzst"><h3>${h}${md?`<span class="stmd" title="Medal na koniec sezonu">${mdI(md+'1',LG.lg)}</span>`:''}</h3><div class="mknf"><i class="jobic" aria-hidden="true">${a.f}</i><div><b class="num">${fmt(R[0][3])}</b><span class="rznm">${a.n}</span><span>${lgLink(C[R[0][0]])}</span></div></div><ol>${R.slice(1).map((r,i)=>{const w=stWho(r,C);const pp=pc(r);return `<li class="${w.me?'me':''}"><i class="num">${md&&pp<4?mdI(md+pp,LG.lg):(md?pp:i+2)+'.'}</i>${w.f}<span><b>${w.n}</b><small>${lgLink(C[r[0]])}</small></span><strong class="num">${fmt(r[3])}</strong></li>`}).join('')}</ol></div>`;
}
function lgStatsBody(C){
  const ST=LG.stats||{},cat=[...INDK.map(k=>[k[1],k[4]]),['sv','Obrony bramkarza'],['pa','Celne podania'],['px','Przechwyty'],['yc','Żółte kartki'],['rc','Czerwone kartki']],cards=cat.map(c=>stCard(c[1],ST[c[0]],C,(INDK.find(k=>k[1]===c[0])||[])[0])).join('');
  // własna klasyfikacja medalowa: ta dla pozycji gracza, z miejscem liczonym jak przy medalach (równa liczba, wspólne miejsce)
  const K=INDK.find(k=>k[3]===S.pos)||INDK[0],R=(ST[K[1]]||[]).filter(r=>C[r[0]]),mi=LG.mine&&LG.mine.lg===LG.lg?LG.mine.id:0,m=mi&&R.find(r=>r[0]===mi&&r[2]===S.name),
    own=cards?`<section class="trday stown"><p><b>Medale są osobno dla każdej pozycji.</b> ${mi?`Ty walczysz w klasyfikacji „${K[4]}”: ${m?`<b class="num">${1+R.filter(x=>x[3]>m[3]).length}. miejsce</b> (${fmt(m[3])})`:'na razie poza czołówką'}. `:''}Wszystkie gole i asysty, bez względu na pozycję, są w <a class="lnk" href="#toplisty">Toplistach</a>.</p></section>`:'';
  return `<div class="span trmin">${own}${cards?`<div class="dgrid clm4 rzsg">${cards}</div>`:'<section class="trday"><div class="tdh"><b>Statystyki</b></div><p class="tdn">Klasyfikacje pojawią się po pierwszej kolejce.</p></section>'}${clHow('Jak liczą się statystyki',`<p class="note">Liczą się mecze ligi w tym sezonie. Każda klasyfikacja z medalami jest dla jednej pozycji: gole dla napastników, asysty dla pomocników, odbiory dla obrońców, czyste konta dla bramkarzy. Gol obrońcy albo asysta napastnika liczą się w wyniku meczu i w karierze, ale nie w tych klasyfikacjach. Odbiór dostaje obrońca, który wygrał pojedynek z atakującym albo wybił piłkę po stałym fragmencie; obronę dostaje bramkarz za każdy celny strzał bez gola; asystę najczęściej pomocnik z dobrymi podaniami, a po stałym fragmencie jego wykonawca. Podanie i przechwyt silnik liczy co minutę: podanie udaje się tym częściej, im lepsze Podania ma zawodnik z piłką i im słabsza Obrona rywala. Czerwona kartka i co czwarta żółta w sezonie oznaczają pauzę gracza do najbliższego meczu ligowego jego klubu.</p>`)}</div>`
}
// ===== Nowe menu (podgląd): wąski pasek ikon z boku, górny pasek bez logo, na telefonie liczby w jednym przesuwanym wierszu =====
// Od 24 grudnia 2026 włączone wszystkim (NAV2_ALL). Adres z dopiskiem ?menu=stare wraca do starego menu w tej przeglądarce, ?menu=nowe przywraca nowe.
const NAV2_ALL=true;let NAV2=NAV2_ALL;
try{const q=new URLSearchParams(location.search).get('menu');if(q==='nowe')localStorage.setItem('jd-menu','2');else if(q==='stare')localStorage.setItem('jd-menu','1');const v=localStorage.getItem('jd-menu');if(v==='2')NAV2=true;else if(v==='1')NAV2=false}catch(e){}
// Link z zaproszeniem (?z=kod): kod czeka w przeglądarce do rejestracji, a adres od razu wraca do zwykłej postaci.
let INV=null;
try{const q=new URLSearchParams(location.search),z=(q.get('z')||'').toLowerCase();if(/^[a-z0-9]{7}$/.test(z)){localStorage.setItem('jd-inv',JSON.stringify({c:z,at:Date.now()}));q.delete('z');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}
  const o=JSON.parse(localStorage.getItem('jd-inv')||'null');if(o&&/^[a-z0-9]{7}$/.test(o.c)&&Date.now()-o.at<30*864e5)INV=o;else localStorage.removeItem('jd-inv')}catch(e){}
function invName(){
  if(!INV||INV.t||!sb||!sb.rpc)return;INV.t=1;
  sb.rpc('invite_from',{p_code:INV.c}).then(r=>{if(!r||r.error)return;if(!r.data){INV=null;try{localStorage.removeItem('jd-inv')}catch(e){}document.querySelectorAll('.invb').forEach(e=>e.remove());return}INV.n=String(r.data).slice(0,24);document.querySelectorAll('.invn').forEach(e=>{e.textContent=INV.n})},()=>{});
}
const invBar=c=>INV?`<p class="invb ${c||''}">Zaprasza Cię <b class="invn">${esc(INV.n||'znajomy')}</b>. Za 100 um i własny klub dostaniesz 50 energii i 3 losowania kart.</p>`:'';
const NAV2_MQ=matchMedia('(min-width:1025px)'),NAV2_Q=['kalendarz','poczta','czat','zapros'];
// Na komputerze wizytówka gracza i skróty (kalendarz, poczta, czat, zaproszenia) siedzą w górnym pasku; na telefonie wracają do wysuwanego menu.
// Zadania zostają w bocznym pasku pod Treningiem, z krótszym podpisem.
// Górny pasek na komputerze to dwa skośne bloki, a między nimi widać stadion. Pod nimi leży to samo nieruchome tło co pod stroną (.hbg),
// więc przewijana treść jest równo ucięta pod paskiem i nie prześwituje. Gdy brakuje miejsca na wycięcie, pasek jest cały.
function headCut(){
  const h=document.querySelector('.head'),st=$('#status');if(!h||!st||!document.body.classList.contains('playing'))return;
  if(!NAV2_MQ.matches){h.classList.remove('hfull');h.style.setProperty('--h1',Math.round(st.getBoundingClientRect().height)+'px');return}
  const w=h.getBoundingClientRect(),L=[...h.querySelectorAll('.who,#hico,#srb')].reduce((a,e)=>{const r=e.getBoundingClientRect();return r.width?Math.max(a,r.right):a},0),f=st.querySelector('.stat');if(!f||!L)return;
  const l=L-w.left+34,r=w.right-f.getBoundingClientRect().left+34;
  h.classList.toggle('hfull',l+r>w.width+8);h.style.setProperty('--hl',Math.round(l)+'px');h.style.setProperty('--hr',Math.round(r)+'px');
}
// Telefon: w górnym pasku są naraz trzy liczby, następne trzy po przesunięciu palcem albo strzałką
function stPage(){const st=$('#status'),b=$('#stnx');if(!st||!b)return;const w=st.clientWidth,p=w&&st.scrollLeft>w/2?1:0;b.classList.toggle('back',!!p);st.dataset.p=p}
{const st=$('#status'),b=$('#stnx');if(st&&b){st.addEventListener('scroll',stPage,{passive:true});b.addEventListener('click',()=>st.scrollTo({left:st.dataset.p==='1'?0:st.scrollWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}))}}
function nav2Place(){
  if(!NAV2)return;const head=document.querySelector('.head'),st=$('#status'),side=$('#side'),nav=$('#nav'),who=document.querySelector('.who');if(!head||!st||!side||!nav||!who)return;
  document.body.classList.add('nav2');document.documentElement.classList.add('nav2h');
  // wysokość górnego paska: boczne menu zaczyna się tuż pod nim, a przewijanie do elementu nie chowa go pod paskiem
  if(!head._ro&&self.ResizeObserver){head._ro=new ResizeObserver(()=>{document.documentElement.style.setProperty('--hh',head.getBoundingClientRect().height.toFixed(2)+'px')});head._ro.observe(head)}
  let ico=$('#hico');if(!ico){ico=document.createElement('nav');ico.id='hico';ico.setAttribute('aria-label','Skróty')}
  {const z=nav.querySelector('a[href="#osiagniecia"] span');if(z)z.textContent='Zadania'}
  if(self.ResizeObserver&&!head._rc){head._rc=new ResizeObserver(headCut);for(const e of [head,who,$('#srb'),...st.children])if(e)head._rc.observe(e)}
  if(NAV2_MQ.matches){
    if(who.parentNode!==head)head.insertBefore(who,st);if(ico.parentNode!==head)head.insertBefore(ico,st);
    for(const h of NAV2_Q){const a=nav.querySelector(`a[href="#${h}"]`);if(!a)continue;const ph=document.createComment('skrót');a.before(ph);a._ph=ph;a.title=(a.querySelector('span')||a).textContent.trim();ico.appendChild(a)}
    // ustawienia konta i wylogowanie to na komputerze dwie ikony obok skrótów, na telefonie zwykłe odnośniki w menu
    for(const id of ['#acc-go','#logout']){const a=$(id);if(a)ico.appendChild(a)}
  }else{
    for(const id of ['#acc-go','#logout']){const a=$(id);if(a&&a.parentNode!==nav)nav.appendChild(a)}
    if(who.parentNode!==side)side.insertBefore(who,side.firstChild);
    for(const a of [...ico.querySelectorAll('a')]){if(a._ph){a._ph.replaceWith(a);a._ph=null;a.removeAttribute('title')}}
    if(ico.parentNode)ico.remove();
  }
}
function rzWrap(cur,html){return `<div class="trv3 rzv">${rzTabs(cur)}${html}</div>`}
// ===== Rozgrywki: jedna pozycja w menu, wybór rozgrywek w belce u góry =====
// Zakładki u góry ekranu. Grupa z podstronami rozwija listę: myszą po najechaniu (kliknięcie otwiera pierwszą podstronę), dotykiem i klawiaturą po kliknięciu.
// g: {a: akcja, id, n: nazwa, s: krótka nazwa na telefon, on, dot, sub: [{a, id, n, on, b: licznik}]}
let rolO='',rolPt='';
function rolTabs(lab,G,cls){return `<nav class="rol${cls?' '+cls:''}" aria-label="${lab}">${G.map((g,i)=>{const L=g.sub||[],cur=g.on&&L.find(x=>x.on),k=lab+i,op=L.length&&rolO===k,nm=`<span class="lbf">${g.n}</span><span class="lbs">${g.s||g.n}</span>`;
  return `<div class="rog${g.on?' on':''}${op?' open':''}"><button type="button" data-act="${g.a}" data-id="${g.id}" aria-pressed="${!!g.on}"${L.length?` data-rol="${k}" aria-haspopup="true" aria-expanded="${!!op}"`:''}><span class="rnm">${nm}</span>${cur?`<small>${cur.n}</small>`:''}${g.dot?'<i class="trdot" role="img" aria-label="do decyzji"></i>':''}${L.length?'<i class="rch" aria-hidden="true"></i>':''}</button>${L.length?`<div class="rom${L.length>7?' r2':''}" role="group" aria-label="${g.n}">${L.map(x=>`<button type="button" data-act="${x.a||g.a}" data-id="${x.id}" aria-pressed="${!!x.on}">${x.n}${x.b?`<b class="num">${x.b}</b>`:''}</button>`).join('')}</div>`:''}</div>`}).join('')}</nav>`}
function rolSet(k){rolO=k;document.querySelectorAll('.rol [data-rol]').forEach(b=>{const o=b.dataset.rol===k;b.setAttribute('aria-expanded',o);b.parentNode.classList.toggle('open',o)})}
document.addEventListener('pointerdown',e=>{rolPt=e.pointerType||''},true);
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.rol button'),h=b&&b.dataset.rol;
  // e.detail 0 to klawiatura albo skrypt; skrypt nie jest zdarzeniem zaufanym i ma zadziałać jak zwykłe kliknięcie
  if(h&&e.isTrusted&&(rolPt!=='mouse'||e.detail===0)){e.preventDefault();e.stopPropagation();rolSet(rolO===h?'':h);return}
  if(rolO)rolSet('');
  if(b&&!h){const g=b.closest('.rog');if(g)g.classList.add('shut')}
},true);
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!rolO)return;const b=document.querySelector(`.rol [data-rol="${rolO}"]`);rolSet('');if(b)b.focus()});
const LGSUB=[['t','Tabela'],['s','Statystyki'],['n','Nagrody'],['k','Kluby'],['jd','Drużyna dnia'],['j','Drużyna sezonu']],NTSUB=[['g','Grupy'],['t','Terminarz'],['s','Statystyki'],['p','Nagrody']];
function rzTabs(cur){const l=cur==='l',nt=cur==='nt';return rolTabs('Rozgrywki',[{a:'rz',id:'l',n:'Liga',on:l,sub:LGSUB.map(b=>({a:l?'lgtab':'rzs',id:l?b[0]:'l|'+b[0],n:b[1],on:l&&(lgTab===b[0]||(b[0]==='t'&&lgTab==='m'))}))},{a:'rz',id:'k',n:'Puchar kraju',s:'Puchar',on:cur==='k'},{a:'rz',id:'lm',n:'Puchar Mistrzów',s:'Mistrzów',on:cur==='lm'},{a:'rz',id:'le',n:'Puchar Europejski',s:'Europejski',on:cur==='le'},...(ntOn()?[{a:'rz',id:'nt',n:'Puchar Świata',s:'Świata',on:nt,sub:NTSUB.map(b=>({a:nt?'ntg':'rzs',id:nt?b[0]:'nt|'+b[0],n:b[1],on:nt&&ntTab===b[0]}))}]:[]),{a:'rz',id:'nz',n:'Na żywo',on:cur==='nz'}],'rzt')}
const LGW=new Intl.DateTimeFormat('pl-PL',{...LGZ,weekday:'short'}),LGDN=new Intl.DateTimeFormat('pl-PL',{...LGZ,day:'numeric'});
let rzAll=false;
// Wiersz meczu w terminarzu z lewej: gospodarz, wynik albo godzina, gość. Rozegrany albo trwający mecz otwiera przebieg meczu.
function rzRow(x,C,t,withDay,extra){
  const ko=x[2]*1000,D=mDet(x),live=x[5]==null&&D&&D.live,mn=live?mMin(x):0,g=k=>D.tl.filter(e=>e[2]==='g'&&e[1]===k&&e[0]<=mn).length,me=LG.my&&(x[3]===LG.my||x[4]===LG.my);
  const mid=x[5]!=null?`<span class="mid num">${withDay?`<small>${LGD.format(ko)}</small>`:''}${x[5]}:${x[6]}</span>`:live?`<span class="mid lv num">${g(0)}:${g(1)}<i>${mLab(D,mn)}'</i></span>`:`<span class="mid t num">${withDay?`<small>${LGD.format(ko)}</small>`:''}${LGT.format(ko)}${t>=ko?'<i>trwa</i>':''}</span>`;
  const h=C[x[3]],a=C[x[4]],inner=`<span class="tm h"><b>${esc(h.n)}</b>${crS(h)}</span>${mid}<span class="tm">${crS(a)}<b>${esc(a.n)}</b></span>`,cls=`rzm${me?' me':''}${extra?' xtra':''}${mHas(x)?' go':''}`;
  return mHas(x)?`<button type="button" class="${cls}" data-act="lgmatch" data-id="${x.length>=10?'c':'l'}|${x[0]}|${x[1]}" title="Zobacz przebieg meczu">${inner}</button>`:`<div class="${cls}">${inner}</div>`;
}
// ===== Drużyna dnia i Drużyna sezonu: punkty graczy z meczów ligowych wszystkich krajów, liczy je baza (xi_info) =====
let XJ=null,xjAt=0,xjTry=0,xjErr=false,xiP='';
const XI_D=new Intl.DateTimeFormat('pl-PL',{timeZone:'Europe/Warsaw',day:'numeric',month:'long'});
const XI_N={BR:1,OBR:4,POM:3,NAP:3},XI_MN={BR:'Bramkarze',OBR:'Obrońcy',POM:'Pomocnicy',NAP:'Napastnicy'},XI_WS={BR:'bramkarzy',OBR:'obrońców',POM:'pomocników',NAP:'napastników'},XI_MIN=15;
function xiFetch(){
  if(!sb||!sb.rpc||Date.now()-xjTry<15000)return;xjTry=Date.now();
  const again=()=>{if((tab==='liga'&&(lgTab==='j'||lgTab==='jd')||tab==='statystyki'&&statTab==='w')&&!typing())repaint()},bad=()=>{if(!XJ){xjErr=true;again()}};
  sb.rpc('xi_info').then(r=>{const d=r&&!r.error&&r.data;if(!d||typeof d!=='object'||!Array.isArray(d.xi))return bad();XJ=d;xjAt=Date.now();xjErr=false;again()},bad)}
// Skąd punkty: najpierw to, co na danej pozycji waży najwięcej
function xiWhy(p,g,a,iv,sv,cs){
  const G=pl(+g||0,['gol','gole','goli']),A=pl(+a||0,['asysta','asysty','asyst']),C=pl(+cs||0,['czyste konto','czyste konta','czystych kont']),L=[];
  if(p==='BR')L.push([sv,pl(+sv||0,['obrona','obrony','obron'])],[cs,C]);else if(p==='OBR')L.push([iv,pl(+iv||0,['odbiór','odbiory','odbiorów'])],[cs,C],[g,G],[a,A]);else if(p==='POM')L.push([a,A],[g,G]);else L.push([g,G],[a,A]);
  return L.filter(x=>+x[0]>0).map(x=>x[1]).join(', ')||'bez punktów'}
function xiPitch(L){
  const xs={BR:9.5,OBR:30,POM:55,NAP:81},sn=n=>n.length>13?n.split(' ').slice(-1)[0]:n;let no=0;
  return `<div class="board xitb x4 xijb">${pitchLn()}${Object.keys(XI_N).map(p=>{const n=XI_N[p],R=L.filter(x=>x[1]===p).sort((a,b)=>a[2]-b[2]);return Array.from({length:n},(_,j)=>{no++;const x=R[j],y=Math.round(1000*(n>3?.03+.94*(j+.5)/n:(j+1)/(n+1)))/10,st=`left:${xs[p]}%;top:${y}%;--pc:#c9a24e`,nm=x?String(x[0]):'';
    return x?`<button type="button" class="xit ${x[11]?'me':'real'}" data-act="gracz" data-id="${esc(nm)}" style="${st}" title="${esc(nm)}, ${XPN[p]}: ${esc(xiWhy(p,x[5],x[6],x[7],x[8],x[9]))}"><span class="xif"><i class="xia"></i><i class="xib">${plFace(nm)}</i></span><strong class="num">${fmt(+x[3]||0)}</strong><b>${esc(sn(nm))}</b></button>`:`<span class="xit wol" style="${st}"><span class="xif"><i class="xia"></i><i class="xib"></i></span><b>wolne</b></span>`}).join('')}).join('')}</div>`}
function xiMe(){
  const m=XJ.me,games=m?+m.games||0:0,act=+XJ.act||0,need=+XJ.need||10;
  let h='',s='';
  if(!m){h=S.club||S.team?'Czekasz na pierwszy mecz':'Nie grasz jeszcze w lidze';s=S.club||S.team?'Punkty zobaczysz po pierwszym meczu ligowym w swoim klubie.':'Do drużyny sezonu potrzebujesz klubu: własnego albo innego gracza.'}
  else{const n=XI_N[m.pos]||3,ws=XI_WS[m.pos]||'';
    if(!m.pl){h=+m.pts>0?'W tym sezonie już nie zdążysz':'Bez punktów';s=+m.pts>0?'Do końca zostało za mało kolejek albo dni, żeby spełnić warunki. Dalej możesz trafić do Drużyny dnia.':'Pierwsze punkty dają '+({BR:'obrony i czyste konta',OBR:'odbiory i czyste konta',POM:'asysty i gole',NAP:'gole'})[m.pos]+'.'}
    else if(+m.pl<=n){h='Jesteś w Drużynie sezonu';s=m.pl+'. miejsce wśród '+ws+'. Utrzymaj je do ostatniej kolejki.'}
    else{const d=Math.max(0,(+m.cut||0)-(+m.pts||0));h=m.pl+'. miejsce wśród '+ws;s=d?'Do Drużyny sezonu brakuje Ci '+pl(d,['punktu','punktów','punktów'])+'.':'Masz tyle samo punktów co ostatni w Drużynie sezonu. Zdecydował remis.'}}
  return `<section class="trday xime"><div class="tdh"><b>${h}</b></div><p class="tdn">${s}</p><div class="kst jobn dst">${clSt(m?fmt(+m.pts||0):'–','Punkty')}${clSt(games>=XI_MIN?games:games+' z '+XI_MIN,'Mecze')}${clSt(act>=need?act:act+' z '+need,'Dni w grze')}${clSt(+XJ.dn||0,'W Drużynie dnia')}</div>${!m&&!S.club&&!S.team&&um()>=CLUB_UM?'<div class="ptgo"><button class="tdb" type="button" data-act="lgtab" data-id="k">Wybierz klub</button></div>':''}</section>`}
// Zamknięta gablota Drużyny sezonu: ile brakuje graczowi do skina
function xiSk(){
  if(!XJ||Date.now()-xjAt>60000)xiFetch();
  const m=XJ&&XJ.me,n=m?XI_N[m.pos]||3:0,d=m?Math.max(0,(+m.cut||0)-(+m.pts||0)):0,end=XJ&&XJ.end?XI_D.format(Date.parse(XJ.end+'T12:00:00Z')):'',r=(a,b)=>`<div><dt>${a}</dt><dd>${b}</dd></div>`;
  return `<dl>${r('Sztuk na sezon','11')}${end?r('Najbliższe wręczenie',end):''}${m&&m.pl?r('Twoje miejsce',m.pl+'. wśród '+XI_WS[m.pos])+r(+m.pl<=n?'Teraz':'Do składu brakuje',+m.pl<=n?'jesteś w składzie':d?pl(d,['punkt','punkty','punktów']):'jednej pozycji'):''}</dl>`}
// Co jest do wygrania: skin w gablocie i nagroda za Drużynę dnia
function xiPrize(day){
  const cs=`<div class="skr tw"><img src="img/skiny/xi-g.webp?v=2" alt="Koszulka ze skina Drużyna sezonu w gablocie" width="780" height="991"><p><b>Drużyna sezonu</b><span>sezon ${+XJ.s||1}</span></p></div>`;
  if(day)return `<section class="trday xipd"><div><h3>Nagroda za dzień</h3><div class="xipi"><span><img src="img/nag/p-tal.webp" alt="" width="52" height="52"><b>+15</b><i>talentu</i></span><span><img src="img/nag/p-los.webp" alt="" width="52" height="52"><b>1</b><i>losowanie karty</i></span></div><p>Każdy z jedenastu graczy dostaje ją od razu po ostatnim meczu dnia. Nic nie trzeba odbierać.</p></div><div class="xipn">${cs}<div><h3>Grasz też o skina</h3><p>Punkty z każdego dnia liczą się do Drużyny sezonu.</p><button type="button" class="btn ghost" data-act="lgtab" data-id="j">Zobacz skład</button></div></div></section>`;
  const x=SKINY.find(s=>s.id==='xi'),end=XJ.end?XI_D.format(Date.parse(XJ.end+'T12:00:00Z')):'';
  return `<section class="trday xipz">${cs}
    <div><h3>Nagroda</h3><p>${end?end.charAt(0).toUpperCase()+end.slice(1)+' j':'J'}edenastu graczy dostanie skina Drużyna sezonu. Na tabliczce każdy będzie miał sezon i swoją pozycję. Nie da się go kupić ani zdobyć inaczej.</p><p>Do tego znaczek XI przy nazwie przez cały następny sezon.</p>
    <div class="xith">${x.det.map((k,i)=>`<img src="img/skiny/xi-d${i+1}.webp?v=2" alt="${k}" title="${k}" width="504" height="680" loading="lazy">`).join('')}</div></div></section>`}
function vXi(){
  if(!XJ||Date.now()-xjAt>60000)xiFetch();
  if(!TOP&&typeof topFetch==='function')topFetch();
  if(!XJ)return `<section class="trday"><p class="tdn">${xjErr?'Nie udało się wczytać składu. Spróbuj za chwilę.':'Wczytuję skład.'}</p></section>`;
  const day=lgTab==='jd',L=day?XJ.dl||[]:XJ.xi,P=XI_N[xiP]?xiP:XJ.me&&XI_N[XJ.me.pos]?XJ.me.pos:XI_N[S.pos]?S.pos:'NAP',R=(XJ.rk||{})[P]||[],dn=!!XJ.day,left=30-(+XJ.rd||0),end=XJ.end?XI_D.format(Date.parse(XJ.end+'T12:00:00Z')):'';
  const row=x=>`<li class="${x[10]?'me':''}"><i class="num">${x[1]}</i>${flag(x[3])}<span><button class="lnk" type="button" data-act="gracz" data-id="${esc(x[0])}">${esc(x[0])}</button><small>${esc(xiWhy(P,x[4],x[5],x[6],x[7],x[8]))}</small></span><b class="num">${fmt(+x[2]||0)}</b></li>`;
  return `<div class="xig"><section class="panel xiw1"><div class="in"><div class="tdh"><b>${day?'Drużyna dnia'+(XJ.day?` <em>${XI_D.format(Date.parse(XJ.day+'T12:00:00Z'))}</em>`:''):'Drużyna sezonu '+(+XJ.s||1)+(end?` <em>do ${end}</em>`:'')}</b></div>
    <p class="tdn">${day?(dn?`Jedenastu najlepszych graczy z ${XJ.day===today()?'dzisiejszych meczów ligowych':'meczów ligowych tego dnia'}. ${XJ.day===today()?'Nagrody są już rozdane.':'Dzisiejszą drużynę poznamy po ostatnim meczu, około 21:50.'}`:'Pierwszy skład pojawi się po ostatnim meczu, około 21:50.'):left>0?`Jedenastu najlepszych graczy ze wszystkich lig po ${pl(+XJ.rd||0,['kolejce','kolejkach','kolejkach'])}. Zostało ${left}.`:'Sezon się skończył.'}</p>${xiPitch(L)}</div></section>
  ${xiPrize(day)}<div class="xir">${xiMe()}<section class="trday xirk"><div class="tdh"><b>Najlepsi w sezonie</b></div><div class="subtabs" role="group" aria-label="Pozycja">${Object.keys(XI_N).map(p=>`<button type="button" data-act="xip" data-id="${p}" aria-pressed="${p===P}">${XI_MN[p]}</button>`).join('')}</div>${R.length?`<div class="xitp"><h3>W składzie</h3><ol>${R.filter(x=>+x[1]<=XI_N[P]).map(row).join('')}</ol></div>${R.length>XI_N[P]?`<h3>Czekają na miejsce</h3><ol>${R.filter(x=>+x[1]>XI_N[P]).map(row).join('')}</ol>`:''}`:'<p class="tdn">Nikt nie ma jeszcze punktów na tej pozycji.</p>'}</section>
  <section class="trday xirl"><div class="tdh"><b>Jak trafić do Drużyny sezonu</b></div><div class="xiru"><div><h3>Punkty</h3><table><tbody>${[['Gol',4],['Asysta',3],['Czyste konto, bramkarz i obrońca',4],['Odbiór, obrońca',1],['Obrona, bramkarz',1]].map(x=>`<tr><td>${x[0]}</td><td class="num">${x[1]}</td></tr>`).join('')}</tbody></table></div>
    <div><h3>Warunki</h3><p>Liczą się mecze ligowe ze wszystkich krajów. Porównujemy tylko graczy z tej samej pozycji, komputer nie zajmuje miejsc.</p><p>Potrzebujesz ${XI_MIN} meczów w sezonie i ${+XJ.need||10} dni w grze${+XJ.s===1?', liczonych od 30 grudnia':''}. Przy równej liczbie punktów wyżej jest ten, kto zagrał mniej meczów.</p></div></div></section></div>`}
function vLiga(){
  if(lgStale())lgFetch();else lgWarm();
  if(lgTab==='j'||lgTab==='jd')return `<div class="trv3 rzv">${rzTabs('l')}${vXi()}</div>`;
  if(!LG)return `<div class="trv3 rzv">${rzTabs('l')}<section class="trday"><p class="tdn">Wczytuję tabelę i terminarz.</p></section></div>`;
  const t=now(),C={};LG.clubs.forEach(c=>C[c.id]=c);
  if(lgTab==='x'){const mx=lgMx&&(lgMx.k==='c'?LG.cup||[]:LG.m).find(x=>x[0]===lgMx.r&&x[1]===lgMx.s);if(mx&&mDet(mx)&&C[mx[3]]&&C[mx[4]])return lgMatchPage(mx,C);if(mx&&mHas(mx)&&C[mx[3]]&&C[mx[4]]){const ld=mdFetch(lgMx.k,lgMx.r,lgMx.s);return `<div class="trv3 rzv">${rzTabs(lgMx.k==='c'?'k':'l')}<section class="trday"><p class="tdn">${ld?'Wczytuję przebieg meczu.':'Nie udało się wczytać przebiegu meczu.'}</p>${ld?'':'<div class="ptgo"><button class="tdb" type="button" data-act="mdre">Spróbuj ponownie</button></div>'}</section></div>`}lgTab='m'}
  if(lgLoad())return `<div class="trv3 rzv">${rzTabs('l')}${lgPick()}<section class="trday"><p class="tdn">Wczytuję ligę.</p></section></div>`;
  const M=LG.m.filter(x=>C[x[3]]&&C[x[4]]).sort((a,b)=>a[2]-b[2]),first=M.length?M[0][2]*1000:0,open=M.filter(x=>x[5]==null),played=M.length-open.length,nextR=open.length?Math.min(...open.map(x=>x[0])):30,my=LG.my?C[LG.my]:null,free=LG.clubs.filter(c=>!c.o).length;
  const days=Math.max(1,Math.ceil(Math.max(0,...M.map(x=>x[0]))/2));if(lgDay<0||lgDay>=days)lgDay=open.length?Math.floor((open[0][0]-1)/2):days-1;
  const myNext=my?open.find(x=>x[3]===my.id||x[4]===my.id):null,before=t<first;
  const LN=LGN[LG.lg]||'Liga',mineElse=LG.mine&&LG.mine.lg!==LG.lg;
  if(lgTab==='m')lgTab='t';
  const dAt=d=>{const m=M.find(x=>x[0]===2*d+1)||M.find(x=>x[0]===2*d+2);return m?m[2]*1000:0},tk=LGD.format(t),today=Array.from({length:days},(_,d)=>d).find(d=>dAt(d)&&LGD.format(dAt(d))===tk);
  const wn=Math.min(6,days),w0=Math.max(0,Math.min(lgDay-2,days-wn)),strip=`<div class="rzdays" style="--n:${wn}"><button type="button" class="ar" data-act="lgday" data-id="-1" ${lgDay?'':'disabled'} aria-label="Poprzedni dzień">${CHL}</button>${Array.from({length:wn},(_,i)=>w0+i).map(d=>`<button type="button" data-act="lgdayset" data-id="${d}" aria-pressed="${d===lgDay}"${d===today?' class="td"':''} aria-label="${dAt(d)?LGF.format(dAt(d)):''}"><small>${d===today?'dziś':dAt(d)?LGW.format(dAt(d)):''}</small><b class="num">${dAt(d)?LGDN.format(dAt(d)):''}</b></button>`).join('')}<button type="button" class="ar" data-act="lgday" data-id="1" ${lgDay<days-1?'':'disabled'} aria-label="Następny dzień">${CHR}</button></div>`;
  let list='',hid=0;
  if(lgMine&&my)list=M.filter(x=>x[3]===my.id||x[4]===my.id).map(x=>rzRow(x,C,t,1)).join('');
  else{
    // na telefonie widać najpierw pięć najważniejszych meczów dnia: mój klub, trwające i najbliższe
    const dm=M.filter(x=>x[0]===2*lgDay+1||x[0]===2*lgDay+2),isLive=x=>x[5]==null&&t>=x[2]*1000,keep=new Set(),add=a=>{for(const x of a){if(keep.size>=5)break;keep.add(x)}};
    add(dm.filter(x=>my&&(x[3]===my.id||x[4]===my.id)));add(dm.filter(isLive));add(dm.filter(x=>x[5]==null&&!isLive(x)));add(dm.filter(x=>x[5]!=null).reverse());hid=dm.length-keep.size;
    list=[2*lgDay+1,2*lgDay+2].map(r=>{const a=dm.filter(x=>x[0]===r);return a.length?`<p class="rzk${a.some(x=>keep.has(x))?'':' xtra'}">Kolejka ${r} <span class="num">od ${LGT.format(a[0][2]*1000)}</span></p>${a.map(x=>rzRow(x,C,t,0,!keep.has(x))).join('')}`:''}).join('');
  }
  const term=`<section class="panel rzterm"><div class="in"><div class="tdh"><b>Terminarz</b><span class="rztg">${my?`<button class="tdb gh" type="button" data-act="lgmine" aria-pressed="${lgMine}">Mój klub</button>`:''}<button class="tdb gh" type="button" data-act="lgtoday" ${!lgMine&&today!=null&&lgDay===today?'disabled':''}>Dziś</button></span></div>
  ${lgMine&&my?'':strip}<div class="rzlist${rzAll||lgMine?' all':''}">${list||'<p class="tdn">Brak meczów.</p>'}</div>${hid>0&&!lgMine?`<button type="button" class="rzmore" data-act="rzall">${rzAll?'Pokaż mniej':'Wszystkie mecze dnia ('+(hid+5)+')'}</button>`:''}</div></section>`;
  const say=(b,c)=>`<section class="trday span"><p class="tdn">${b}</p>${c||''}</section>`;
  const noClub=mineElse?say(`Oglądasz: ${LN}. Twój klub gra w: ${LGN[LG.mine.lg]}.`):!my?(LGX?say('Twój klub '+esc(S.club?S.club.name:'')+' gra poza ligą. Oglądasz: '+LN+'.'):S.club?say(free?'Twój klub '+esc(S.club.name)+' zajmie w lidze miejsce najsłabszego klubu bez właściciela. Trwa to do kilku minut.':'Wszystkie kluby we wszystkich ligach mają właścicieli. Kolejny poziom lig dojdzie później.'):(um()>=CLUB_UM?say(free>LG.clubs.filter(c=>!c.o&&c.lk).length?'Nie masz jeszcze klubu. Wolny klub możesz przejąć za darmo.':'Nie masz jeszcze klubu. W tej lidze nie ma już wolnych, ale są w innych krajach.','<div class="ptgo"><button class="tdb" type="button" data-act="cpk">Wybierz klub</button></div>'):say(`Nie masz jeszcze klubu. Przejmiesz go za darmo, gdy dojdziesz do ${CLUB_UM} um.`))):'';
  if(lgTab==='ai'&&lgAi&&C[lgAi.c])return aiProfile(C[lgAi.c],lgAi.q,LN);
  if(lgTab==='c'&&C[lgClubSel])return clubProfile(C[lgClubSel],C,M,t,my,LN);
  if(lgTab==='c'&&lgClubSel&&lgStale())return `<div class="trv3"><section class="trday"><p class="tdn">Wczytuję klub.</p></section></div>`;
  let body;
  if(lgTab==='s')body=lgStatsBody(C);
  else if(lgTab==='k'){
    const can=!S.club&&!S.team&&um()>=CLUB_UM,own=c=>my&&c.id===my.id;
    body=`${noClub}<div class="span trmin"><div class="dgrid clm4 rzkl">${LG.clubs.slice().sort((a,b)=>b.s-a.s).map(c=>{const act=own(c)?'<span class="dok">Twój klub</span>':c.o&&!(+c.idl===1&&can&&!clubWhy(c.lk))?`<button class="skx" type="button" data-act="lgclub" data-id="${c.id}">Profil</button>`:c.lk&&(!can||clubWhy(c.lk))?`<span class="mkwhy">klub czołówki, od ${fmt(c.lk)} um</span>`:can?`<button class="skbt" type="button" data-act="lgJoin" data-id="${c.id}">Przejmij</button>`:`<span class="mkwhy">${S.club?'wolny':'wolny, od '+CLUB_UM+' um'}</span>`;
      return `<div class="dcard clc${own(c)?' me':''}"><h3>${lgLink(c)}</h3><div class="mknf"><i class="jobic clcr" aria-hidden="true">${clubCrest(c)}</i><div><b class="num">${f1(+c.s||0)}</b><em>siła</em><span>${c.o?'prowadzi '+esc(c.o):'klub komputera'}</span></div></div><div class="dfoot">${act}</div></div>`}).join('')}</div>${clHow('Jak przejąć klub','<p class="note">Klub bez właściciela prowadzi komputer. Po kliknięciu „Przejmij” klub jest Twój razem z jego miejscem w tabeli, punktami i terminarzem. Możesz prowadzić jeden własny klub albo dołączyć do klubu innego gracza, jeśli właściciel Cię przyjmie. W klubie gracza pozostałych zawodników w drużynie gra komputer. Najmocniejsze kluby komputera gonią najlepszego gracza w lidze, a najsłabsze zostają przy nowych graczach.</p>')}</div>`;
  }else if(lgTab==='n'){
    const w=wage(),L=PRZ.l;
    body=`<section class="trday span"><div class="kst jobn dst">${clSt(first?LGD.format(first)+', '+LGT.format(first):'–',before?'Start sezonu':'Początek sezonu')}${clSt(played+' z '+M.length,'Rozegrane mecze')}${clSt(Math.min(30,nextR)+' z 30','Kolejka')}${clSt(myNext?LGD.format(myNext[2]*1000)+', '+LGT.format(myNext[2]*1000):'–','Twój następny mecz')}</div></section>
    <div class="rznl"><section class="panel rznw"><div class="in"><div class="tdh"><b>Za każdy mecz ligowy</b></div>${przTab('Wynik',[przRow('','Wygrana',L.w,0),przRow('','Remis',L.d,0),przRow('','Porażka',L.x,0)],0)}<p class="tdn">Dostają właściciel klubu i gracze z jego drużyny. W niedzielę o 25% więcej.</p></div></section>
    <section class="panel rznw rzind"><div class="in"><div class="tdh"><b>Statystyki indywidualne na koniec sezonu</b><span>każda pozycja ma swoją klasyfikację</span></div><div class="indp">${[1,2,3].map(p=>{const z=PRZ.s['p'+p],x=['talent +'+z[2],pl(z[3],['losowanie karty','losowania kart','losowań kart'])].join(', ');return `<div class="p${p}"><div class="indm">${INDK.map(k=>`<span title="${k[2]}, ${p}. miejsce">${mdI(k[0]+p,LG.lg)}</span>`).join('')}</div><b>${p}. miejsce</b><strong class="num">${eurK(z[0]*w)}</strong><small>${x}</small></div>`}).join('')}</div>
      <p class="tdn">Napastnicy walczą o gole, pomocnicy o asysty, obrońcy o odbiory, bramkarze o czyste konta. Twoja klasyfikacja: <b>${(INDK.find(k=>k[3]===S.pos)||INDK[0])[2].toLowerCase()}</b>. Przy równej liczbie miejsce jest wspólne. Medale zobaczysz w gablocie i w profilu. <button class="lnk" type="button" data-act="lgtab" data-id="s">Klasyfikacje sezonu</button></p></div></section></div>
    <section class="panel rznw"><div class="in"><div class="tdh trh">${trI('liga',0,LG.lg)}<b>Za miejsce na koniec sezonu</b><span>${flag(LG.lg)}${LN}</span></div>${przTab('Miejsce',[przRow(mdI('l1',LG.lg),'1. miejsce',L.p1),przRow(mdI('l2',LG.lg),'2. miejsce',L.p2),przRow(mdI('l3',LG.lg),'3. miejsce',L.p3),przRow('','4. miejsce',L.p4),przRow('','5–8. miejsce',L.p5),przRow('','9–12. miejsce',L.p9),przRow('','13–16. miejsce',L.p13)])}
      <p class="tdn">Premię dla zawodnika dostają właściciel i gracze z jego drużyny, każdy pełną. Cała należy się od ${PRZ_FULL} kolejek w klubie, za krótszy czas proporcjonalnie. Medal i pewna karta są od ${MED_MIN} meczów w sezonie. Mistrz nosi tytuł przy nazwie do końca następnego sezonu, a jego klub dostaje gwiazdkę na stałe.</p></div></section>
    <div class="span trmin">${clHow('Skąd te kwoty i kiedy są mecze',`<p class="note">Nagrody liczą się od Twojej płacy za punkt energii w najlepszej dostępnej pracy (teraz ${fmt(w)} €), więc rosną razem z Tobą. Dwie kolejki dziennie, o 12:00 i 18:00. W każdej 8 meczów, kolejny co 30 minut. Serwer rozgrywa je sam, a wynik pojawia się 20 minut po rozpoczęciu. Nagrody wpadają same, gdy jesteś w grze.</p>`)}</div>`;
  }else{
    const T=lgTable(),FM={};for(const x of M){if(x[5]==null)continue;(FM[x[3]]=FM[x[3]]||[]).push(x[5]>x[6]?'w':x[5]<x[6]?'l':'d');(FM[x[4]]=FM[x[4]]||[]).push(x[6]>x[5]?'w':x[6]<x[5]?'l':'d')}
    body=`${noClub}${term}<section class="panel rztb"><div class="in"><div class="tdh"><b>${LN}</b><span>${before?'start '+LGD.format(first)+', '+LGT.format(first):'sezon '+LG.season+', kolejka '+Math.min(30,nextR)+' z 30'}</span></div>
    <table class="drk"><thead><tr><th></th><th>Klub</th><th>M</th><th class="kdt">W</th><th class="kdt">R</th><th class="kdt">P</th><th>Bramki</th><th class="kdt fmc">Forma</th><th>Pkt</th></tr></thead><tbody>${T.map((r,i)=>`<tr class="${i<4?'q1':i<8?'q3':''}${my&&r.c.id===my.id?' me':''}"><td class="num">${i+1}</td><td>${crS(r.c)}${lgLink(r.c)}${clStar(r.c.n)}${r.c.o&&!(my&&r.c.id===my.id)?` <small>${esc(r.c.o)}</small>`:''}</td><td class="num">${r.m}</td><td class="num kdt">${r.w}</td><td class="num kdt">${r.d}</td><td class="num kdt">${r.l}</td><td class="num">${r.gf}:${r.ga}</td><td class="kdt fmc"><span class="fm" title="Ostatnie mecze, od najstarszego">${(FM[r.c.id]||[]).slice(-5).map(v=>`<i class="${v}"></i>`).join('')||'–'}</span></td><td class="num"><b>${r.p}</b></td></tr>`).join('')}</tbody></table>
    <p class="tdn rzleg"><span><i class="q1"></i>Puchar Mistrzów</span><span><i class="q3"></i>Puchar Europejski</span></p></div></section>
    <div class="span trmin">${clHow('Zasady ligi i historia mistrzów',`<p class="note">Każdy klub gra z każdym dwa razy, sezon trwa 15 dni, a po nim od razu zaczyna się następny. Przy nazwie klubu widać właściciela, kluby bez podpisu prowadzi AI. O awansie do pucharów decyduje tylko miejsce w tabeli na koniec sezonu: pierwsza czwórka gra w następnym sezonie w Pucharze Mistrzów, miejsca od piątego do ósmego w Pucharze Europejskim.</p>${honTable('L',['Mistrz','Wicemistrz','Trzecie miejsce'],'sezon trwa, mistrza poznamy po ostatniej kolejce')}`)}</div>`;
  }
  return `<div class="trv3 rzv">${rzTabs('l')}${lgPick()}<div class="cols rz2${lgTab==='t'?' tt2':''}">${body}</div></div>`;
}
// Historia zwycięzców rozgrywek. Serwer zapisuje ją na koniec każdego sezonu: [rozgrywki, sezon, miejsce, klub, właściciel, punkty].
// Pierwszy wiersz to sezon, który trwa; pod nim zakończone sezony od najnowszego.
// Tabela nagród: w kolumnie zawodnika wszystko, co dostaje gracz (euro, talent, losowania, pewna karta), obok premia do budżetu klubu. Kwoty liczą się od stawki oglądającego
function przRow(ic,n,z,own){const x=[z[2]?'talent +'+z[2]:'',z[3]?pl(z[3],['losowanie karty','losowania kart','losowań kart']):'',z[4]?'karta '+RAR_N[z[4]]:''].filter(Boolean).map(t=>`<small>${t}</small>`).join('');
  return `<tr><td><div class="pzn">${ic?`<i>${ic}</i>`:''}<p><b>${n}</b></p></div></td><td class="num pzz"><b>${z[0]?eurK(z[0]*wage()):'–'}</b>${x?`<p>${x}</p>`:''}</td>${own===0?'':`<td class="num">${z[1]?eurK(z[1]*wage()):'–'}</td>`}</tr>`}
const przTab=(h,rows,own)=>`<table class="drk pzt pz2"><thead><tr><th>${h}</th><th>Dla zawodnika</th>${own===0?'':'<th>Dla klubu</th>'}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
function cupPrize(k){
  const P=PRZ[k],eu=k!=='k',tr={k:'kraj',m:'mistrzow',e:'europejski'}[k],R=(o)=>o.reduce((a,z)=>a.map((v,i)=>v+z[i]),[0,0,0,0]),all=R([P.r1,P.r2,P.r3,P.r4].concat(eu?[P.in,P.w,P.w,P.w]:[]));
  return `<section class="panel rznw span"><div class="in"><div class="tdh trh">${trI(tr,0,LG.lg)}<b>Nagrody</b>${eu?'':`<span>${flag(LG.lg)}${LGC[LG.lg]||''}</span>`}</div>
  ${przTab('Etap',[przRow(mdI(k+'1',LG.lg),'Wygrany finał',P.r4),przRow(mdI(k+'2',LG.lg),'Przegrany finał',P.f),przRow('','Wygrany półfinał',P.r3),przRow('','Wygrany ćwierćfinał',P.r2),przRow('','Wygrana 1/8 finału',P.r1)].concat(eu?[przRow('','Wygrana w grupie',P.w),przRow('','Remis w grupie',P.d),przRow('','Udział w pucharze',P.in)]:[]))}
  <p class="tdn">Nagrody się sumują. Kto wygra ${eu?'wszystkie mecze':'cały puchar'}, zbiera razem <b>${eurK(all[0]*wage())}</b>, talent +${all[2]}, ${pl(all[3],['losowanie karty','losowania kart','losowań kart'])} i <b>${eurK(all[1]*wage())}</b> dla klubu. Zwycięzca dostaje też pewną kartę ${RAR_N[P.r4[4]].replace(/a$/,'ą')} i tytuł przy nazwie do końca następnego sezonu. Za odpadnięcie wcześniej jest ${eurK(P.x[0]*wage())}.</p>
  <p class="tdn">Premię dla zawodnika dostają właściciel i gracze z jego drużyny, każdy pełną. Medal jest dla tego, kto zagrał w tej edycji choć raz.</p></div></section>`}
function honTable(comp,heads,now1){
  const H=(LG&&Array.isArray(LG.hist)?LG.hist:[]).filter(h=>Array.isArray(h)&&h[0]===comp&&Number.isFinite(+h[1])),BY={};for(const h of H)(BY[+h[1]]=BY[+h[1]]||{})[+h[2]]=h;
  const ss=Object.keys(BY).map(Number).sort((a,b)=>b-a),cell=h=>h?`<b>${esc(String(h[3]||''))}</b>${h[4]?` <span class="note">${esc(String(h[4]))}</span>`:''}${comp==='L'&&h[5]!=null?` <span class="note num">${fmt(+h[5]||0)} pkt</span>`:''}`:'<span class="note">—</span>';
  return ss.length?`<table class="drk hon2"><thead><tr><th>Sezon</th>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${ss.map(s=>`<tr><td class="num">${s}</td>${heads.map((_,i)=>`<td>${cell(BY[s][i+1])}</td>`).join('')}</tr>`).join('')}</tbody></table>`:`<p class="note">${now1?now1[0].toUpperCase()+now1.slice(1)+'.':'Jeszcze nikt.'}</p>`;
}
// Szablon fazy grupowej Pucharu Mistrzów i Pucharu Europejskiego: sześć grup po cztery kluby, po jednym z każdego z czterech miejsc w tabeli,
// każdy z innego kraju. Miejsca są puste do końca sezonu; przy miejscu z oglądanej ligi widać, kto zajmuje je dziś.
// Grupy pokazują same miejsca („Mistrz Polski”), bez nazw klubów: do końca sezonu nikt jeszcze nie awansował (decyzja właściciela).
function euGroups(lm){
  const LS=['PL','EN','ES','IT','DE','FR'],GEN={PL:'Polski',EN:'Anglii',ES:'Hiszpanii',IT:'Włoch',DE:'Niemiec',FR:'Francji'},NM=lm?['Mistrz','Wicemistrz','3. drużyna','4. drużyna']:['5. drużyna','6. drużyna','7. drużyna','8. drużyna'];
  return `<div class="dgrid clm3 rzgr">${'ABCDEF'.split('').map((g,gi)=>`<div class="dcard grc"><h3>Grupa ${g}</h3><ul>${[0,1,2,3].map(p=>{const l=LS[(gi+p)%6];return `<li>${flag(l)}<span>${NM[p]} ${GEN[l]}</span></li>`}).join('')}</ul></div>`).join('')}</div>`;
}
let bkR=0;
function vPuchar(){
  if(lgStale())lgFetch();else lgWarm();
  const eu=tab==='europa';if(eu){if(cupTab!=='lm'&&cupTab!=='le')cupTab='lm'}else cupTab='k';
  const cur=eu?cupTab:'k',wrap=h=>`<div class="trv3 rzv">${rzTabs(cur)}${h}</div>`;
  if(!LG||(!eu&&lgLoad()))return wrap((LG?lgPick():'')+'<section class="trday"><p class="tdn">Wczytuję puchary.</p></section>');
  const t=now(),C={};LG.clubs.forEach(c=>C[c.id]=c);const K=LG.cup||[],RN=['1/8 finału','Ćwierćfinały','Półfinały','Finał'];
  if(!eu){
    const side=(x,id,g)=>`<span class="${x[7]&&x[7]===id?'w':''}${LG.my&&id===LG.my?' me':''}">${id&&C[id]?crS(C[id])+`<b>${mHas(x)?esc(C[id].n):lgLink(C[id])}</b>`:'<b class="no">do ustalenia</b>'}<i class="num">${g==null?'':g}</i></span>`;
    const tie=x=>{const D=mDet(x),run=x[5]==null&&x[3]&&x[4]&&t>=x[2]*1000,b=side(x,x[3],x[5])+side(x,x[4],x[6])+(x[5]!=null&&x[5]===x[6]?`<small>${D&&Array.isArray(D.pen)?'karne '+[0,1].map(k=>D.pen.filter(e=>e[0]===k&&e[2]===1).length).join(':'):mTag(x)&&mTag(x).length===3?'karne '+mTag(x)[1]+':'+mTag(x)[2]:'rzuty karne'}</small>`:run?'<small class="lv">trwa</small>':'');return mHas(x)?`<button type="button" class="bkm" data-act="lgmatch" data-id="c|${x[0]}|${x[1]}" title="Zobacz przebieg meczu">${b}</button>`:`<div class="bkm">${b}</div>`};
    const now0=[1,2,3,4].find(r=>K.some(x=>x[0]===r&&x[5]==null))||4,sel=bkR||now0,day=r=>{const a=K.filter(x=>x[0]===r);return a.length?LGD.format(a[0][2]*1000)+', '+LGT.format(a[0][2]*1000):''};
    const champ=K.find(x=>x[0]===4&&x[7]),mine=LG.my&&C[LG.my]?K.filter(x=>x[3]===LG.my||x[4]===LG.my):[],myCp=!mine.length?'–':champ&&champ[7]===LG.my?'zdobywca':mine.some(x=>x[7]&&x[7]!==LG.my)?'odpadł':'gra dalej',CS=LG.cstats||{},cards=stCard('Strzelcy pucharu',CS.g,C)+stCard('Asysty w pucharze',CS.a,C);
    return wrap(`${lgPick()}<section class="trday trhd p${LG.lg}">${trI('kraj',0,LG.lg)}<div class="tdh"><b>${LGC[LG.lg]||'Puchar kraju'}</b><span>${champ&&C[champ[7]]?'zdobywca: '+esc(C[champ[7]].n):'sezon '+(+LG.season||1)}</span></div><div class="kst jobn dst">${clSt(LG.clubs.length,'Kluby')}${clSt(champ?'koniec':['1/8','1/4','1/2','Finał'][now0-1],'Runda')}${clSt(champ?'–':day(now0)||'po losowaniu','Najbliższe mecze')}${clSt(myCp,'Twój klub')}</div></section>
    <section class="trday"><div class="tdh"><b>Drabinka</b><span>przegrany odpada</span></div>
    ${K.length?`<div class="subtabs bkt" role="group" aria-label="Runda">${RN.map((n,i)=>`<button type="button" data-act="bkr" data-id="${i+1}" aria-pressed="${sel===i+1}">${['1/8','1/4','1/2','Finał'][i]}</button>`).join('')}</div>
    <div class="bk2">${[1,2,3,4].map(r=>`<div class="bkc${sel===r?' on':''}"><p><b>${RN[r-1]}</b><span>${day(r)}</span></p><div>${K.filter(x=>x[0]===r).map(tie).join('')}</div></div>`).join('')}</div>`:'<p class="tdn">Drabinka pojawi się po losowaniu.</p>'}</section>
    ${cupPrize('k')}
    <div class="trmin">${cards?`<div class="dgrid clm4 rzsg">${cards}</div>`:''}${clHow('Zasady i zdobywcy pucharu',`<p class="note">Gra wszystkie 16 klubów ligi. Jeden mecz, przegrany odpada, przy remisie rozstrzygają rzuty karne. Mecze gra serwer o 10:00, kolejny co 15 minut, w dni podane nad rundami. Wynik pojawia się 20 minut po rozpoczęciu.</p><p class="note">Do Pucharu Mistrzów i Pucharu Europejskiego awansuje się tylko z tabeli ligi.</p>${honTable('C',['Zdobywca','Finalista'],'puchar trwa, zdobywcę poznamy po finale')}`)}</div>`);
  }
  const lm=cupTab==='lm',NM=lm?'Puchar Mistrzów':'Puchar Europejski',T=lgTable(),pl=(LG.m||[]).some(x=>x[5]!=null),pick=pl?(lm?T.slice(0,4):T.slice(4,8)):[];
  return wrap(`<section class="trday trhd">${trI(lm?'mistrzow':'europejski')}<div class="tdh"><b>${NM}</b><span>${(+LG.season||1)<2?'pierwsza edycja w sezonie 2':'sezon '+LG.season}</span></div><div class="kst jobn dst">${clSt(lm?'1–4':'5–8','Miejsca dające awans')}${clSt('24','Kluby z sześciu lig')}${clSt('6','Grup po cztery kluby')}${clSt('16','Klubów gra dalej')}</div></section>
  <div class="trmin">${euGroups(lm)}</div>
  <div class="${pick.length?'eu2':'trmin'}">${cupPrize(lm?'m':'e')}
  ${pick.length?`<section class="panel rztb"><div class="in"><div class="tdh"><b>Kto awansowałby dziś</b><span>${LGN[LG.lg]}</span></div><table class="drk"><tbody>${pick.map((r,i)=>`<tr class="${LG.my&&r.c.id===LG.my?'me':''}"><td class="num">${(lm?1:5)+i}</td><td>${crS(r.c)}${lgLink(r.c)}${r.c.o?` <small>${esc(r.c.o)}</small>`:''}</td><td class="num"><b>${r.p} pkt</b></td></tr>`).join('')}</tbody></table></div></section>`:''}</div>
  <div class="trmin">${clHow('Zasady i zwycięzcy',`<p class="note">${lm?'Grają cztery najlepsze kluby z każdej z sześciu lig.':'Grają kluby z miejsc od piątego do ósmego z każdej z sześciu lig.'} W każdej grupie jest po jednym klubie z każdego z czterech miejsc w tabeli, każdy z innego kraju. W grupie każdy gra z każdym raz. Dalej przechodzą dwa najlepsze kluby z każdej grupy i cztery najlepsze z trzecich miejsc, a od 1/8 finału gra się jeden mecz o awans. Miejsca w grupach zapełnią się po ostatniej kolejce sezonu. Puchar kraju daje nagrody, ale nie daje miejsca w tych rozgrywkach.</p>${honTable(lm?'M':'E',['Zwycięzca','Finalista'],(+LG.season||1)<2?'pierwsza edycja ruszy w sezonie 2':'edycja trwa, zwycięzcę poznamy po finale')}`)}</div>`);
}
// ===== Puchar Świata reprezentacji: losowanie kadry, selekcjonerzy, grupy i terminarz =====
// Otwarte dla graczy 29.12.2026 (nt_cfg.open w bazie).
const NT_OPEN=true,NT_END=Date.UTC(2027,0,24,21),ntOn=()=>NT_OPEN||REPORTS!==null;
let NT=null,ntAt=0,ntTry=0,ntTab='g',ntRnd=0,ntSel='',ntPt='i',ntSpin=0,ntFl=0;
// Skład i siła kadry. Skład selekcjonera (NT.l) albo ułożony sam według potencjału; wolne miejsca uzupełniają gracze z tej pozycji.
// Gracz nie na swojej pozycji daje trzy czwarte potencjału. Siła: suma jedenastki dzielona przez 11, formacje tak samo na swoje miejsca. Tak samo liczyć musi serwer meczów.
const NTPO=['BR','OBR','POM','NAP'],ntPot=s=>+s[4]||0;
const NTF=['4-4-2','4-3-3','4-5-1','3-5-2','3-4-3','5-3-2','5-4-1'];
let ntEd=null; // zmieniany skład: {f, x:[nazwa albo null], sel: numer miejsca albo nazwa rezerwowego}
function ntFill(L,cn,x){
  const by=NTPO.map(k=>L.filter(s=>s[2]===k).sort((a,b)=>ntPot(b)-ntPot(a))),nm={},on=new Set();L.forEach(s=>nm[s[1]]=s);
  const xi=cn.flatMap((n,li)=>Array.from({length:n},()=>({k:NTPO[li],li})));
  if(x)xi.forEach((o,i)=>{const s=nm[x[i]];if(s&&!on.has(s[1])){o.s=s;on.add(s[1])}});
  xi.forEach(o=>{if(!o.s){const s=by[o.li].find(s=>!on.has(s[1]));if(s){o.s=s;on.add(s[1])}}});
  xi.forEach(o=>{o.off=!!o.s&&o.s[2]!==o.k;o.p=o.s?ntPot(o.s)*(o.off?.75:1):0});
  return {by,xi,on};
}
function ntXI(L,c){
  const lu=ntEd&&c===NT.me?[ntEd.f,ntEd.x]:NT.l&&Array.isArray(NT.l[c])&&NTF.includes(NT.l[c][0])?NT.l[c]:null,cnt=k=>L.filter(s=>s[2]===k).length,
    fit=f=>f.split('-').reduce((a,n,i)=>a+Math.min(+n,cnt(NTPO[i+1])),0),f=lu?lu[0]:['4-4-2','4-3-3','3-4-3','3-5-2','5-3-2','4-5-1'].reduce((a,f)=>fit(f)>fit(a)?f:a),cn=[1,...f.split('-').map(Number)],
    {by,xi,on}=ntFill(L,cn,lu&&lu[1]),av=(t,n)=>xi.filter(o=>t.includes(o.li)).reduce((a,o)=>a+o.p,0)/n;
  return {by,cn,f,xi,own:!!lu,rz:by.flat().filter(s=>!on.has(s[1])),A:av([3],cn[3]),M:av([2],cn[2]),D:av([0,1],cn[1]+1),S:av([0,1,2,3],11)};
}
// Zmiana składu przez selekcjonera: najpierw dotknięty gracz albo miejsce, potem drugie, z którym się zamienia
function ntMine(){return !!(NT&&NT.co&&!NT.pre&&NT.me)}
function ntMySq(){return (NT.s||[]).filter(s=>s[0]===NT.me)}
function ntEdit(){if(!ntMine())return;const X=ntXI(ntMySq(),NT.me);ntEd={f:X.f,x:X.xi.map(o=>o.s?o.s[1]:null),sel:null}}
function ntEdF(f){
  if(!ntEd||!NTF.includes(f))return;const L=ntMySq(),old=ntEd.x.filter(Boolean),cn=[1,...f.split('-').map(Number)],x=[];
  // po zmianie ustawienia zostają dotychczasowi gracze, każdy na swojej pozycji, a wolne miejsca zajmuje ławka
  NTPO.forEach((k,li)=>{const p=old.filter(n=>(L.find(s=>s[1]===n)||[])[2]===k);for(let j=0;j<cn[li];j++)x.push(p[j]||null)});
  ntEd={f,x:ntFill(L,cn,x).xi.map(o=>o.s?o.s[1]:null),sel:null};
}
function ntPick(id){
  if(!ntEd)return;const L=ntMySq(),bn=id[0]==='b',v=bn?L.filter(s=>!ntEd.x.includes(s[1])).map(s=>s[1]).find(n=>n===id.slice(1)):+id;if(bn?!v:!(v>=0&&v<11))return;
  const o=ntEd.sel;if(o==null||o===v){ntEd.sel=o===v?null:v;return}
  if(bn&&typeof o==='string'){ntEd.sel=v;return}
  if(!bn&&typeof o==='number'){const t=ntEd.x[o];ntEd.x[o]=ntEd.x[v];ntEd.x[v]=t}else{const s=bn?o:v,n=bn?v:o;ntEd.x[s]=n}
  ntEd.sel=null;
}
function ntSave(id){
  if(!ntEd)return;const a=id==='auto'?{auto:1}:{f:ntEd.f,x:ntEd.x.slice()};
  srv('api','ntline',a).then(ok=>{if(ok){ntEd=null;render()}});
}
// Tabela grupy z rozegranych meczów: [kraj, mecze, wygrane, remisy, porażki, gole, stracone, punkty]
function ntTable(L){
  const R={};L.forEach(t=>R[t[0]]=[t[0],0,0,0,0,0,0,0]);
  for(const m of NT.m||[]){if(m[1]>3||m[6]==null||!R[m[4]]||!R[m[5]])continue;[[m[4],m[6],m[7]],[m[5],m[7],m[6]]].forEach(([c,a,b])=>{const r=R[c];r[1]++;r[5]+=a;r[6]+=b;if(a>b){r[2]++;r[7]+=3}else if(a===b){r[3]++;r[7]++}else r[4]++})}
  return L.map(t=>R[t[0]]).sort((a,b)=>b[7]-a[7]||(b[5]-b[6])-(a[5]-a[6])||b[5]-a[5]);
}
// Nagrody Pucharu Świata: [stawki, -, talent, losowania, pewna karta]. Te same kwoty musi mieć serwer, gdy ruszą mecze
const NTPZ={in:[100,0,20,2],w:[60,0,6,0],d:[30,0,3,0],x:[15,0,0,0],r2:[200,0,25,1],b:[250,0,40,2],c:[120,0,15,1],r3:[300,0,40,2],f:[400,0,60,4],r4:[900,0,120,8,3],ind:[200,0,30,2]};
// Okno „Odkryj swoją kadrę”: raz, gdy gracz dostał kraj (albo wrócił i dostał inny). Kraj wybrał już serwer, tu tylko go pokazujemy
// Reprezentacja na profilu gracza: wejście do profilu kadry, a u selekcjonera podpis, że ją prowadzi
function ntNeed(){if(ntOn()&&(!NT||Date.now()-ntAt>300000)&&Date.now()-ntTry>15000&&!ntSpin){ntTry=Date.now();setTimeout(()=>srv('api','inv',{nt:1}),0)}}
function ntTag(n){
  if(!ntOn())return '';ntNeed();if(!NT)return '';const s=(NT.s||[]).find(s=>s[1]===n),c=s&&s[0];if(!NAT[c])return '';const co=NT.t.some(t=>t[0]===c&&t[3]===n);
  return `<button type="button" class="nttag${co?' co':''}" data-act="ntc" data-id="${c}" title="Profil reprezentacji">${flag(c)}<span><b>${NAT[c][0]}</b><small>${co?'Selekcjoner tej kadry':'Reprezentacja'}</small></span></button>`;
}
function ntPop(){
  if(!NT_OPEN||!S||!NAT[S.nat]||$('#xmw')||$('#pollw')||document.hidden||tutI>=0||tab==='nazywo'||tab==='mecz'||osrSel||navigator.webdriver)return;
  try{if(localStorage.getItem('jd-nt')===S.nat)return}catch(e){return}
  ntShow();
}
function ntShow(){
  const c=S.nat;if(!NAT[c]||$('#pollw'))return;try{localStorage.setItem('jd-nt',c)}catch(e){}
  const K=['PL','DE','FR','ES','BR','AR','EN','PT','IT','NL','HR','UY','MX','US','JP','SN'],w=document.createElement('div'),soft=matchMedia('(prefers-reduced-motion:reduce)').matches;w.id='pollw';w.className='pollw';
  w.innerHTML=`<div class="pollb ntpb" role="dialog" aria-modal="true" aria-labelledby="nt-h"><div class="ntsr" aria-hidden="true">${K.map(k=>flag(k)).join('')}</div><h2 id="nt-h">Puchar Świata</h2><div class="ntpr"><p>Masz już swoją reprezentację.</p><button class="tdb" type="button" data-nt="go">Odkryj swoją kadrę</button></div><button class="lnk" type="button" data-nt="x">Zamknij</button></div>`;
  if(!NT)srv('api','inv',{nt:1});
  let iv=0,i=0;const box=w.querySelector('.ntpr'),fl=k=>`<div class="ntfl">${flag(k)}<b>${NAT[k][0]}</b></div>`,close=()=>{clearInterval(iv);document.removeEventListener('keydown',key);w.remove()},key=e=>{if(e.key==='Escape')close()},
    end=()=>{clearInterval(iv);const t=NT&&NT.t.find(t=>t[0]===c),co=t&&t[3]===S.name,m=NT&&(NT.m||[]).find(m=>(m[4]===c||m[5]===c)&&m[6]==null);
      box.innerHTML=fl(c)+`<p>${co?'<b>Zostajesz selekcjonerem tej kadry!</b> Od teraz ustawiasz jej skład, a sam też grasz.':t&&t[3]?'Twoim selekcjonerem jest '+esc(t[3])+'.':'Grasz dla tego kraju przez cały turniej.'}</p>${m?`<p>Pierwszy mecz: ${LGD.format(m[3]*1000)}, ${LGT.format(m[3]*1000)}, rywal ${NAT[m[4]===c?m[5]:m[4]][0]}</p>`:''}<button class="tdb" type="button" data-nt="see">Zobacz kadrę</button>`;box.classList.add('on')};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-nt]');if(!b&&e.target!==w)return;const a=b&&b.dataset.nt;if(a==='go'){box.innerHTML=fl(K[0]);iv=setInterval(()=>{i=(i+1+Math.floor(Math.random()*(K.length-2)))%K.length;box.innerHTML=fl(K[i])},soft?600:110);setTimeout(end,soft?1200:2600)}else{close();if(a==='see'){ntSel=c;ntPt='i';if(tab==='kadra')render();else goTab('kadra')}}});
  document.addEventListener('keydown',key);document.body.appendChild(w);try{w.querySelector('.tdb').focus()}catch(e){}
}
function ntPrizes(){
  const P=NTPZ,W=wage(),all=[P.in,P.w,P.w,P.w,P.r2,P.r3,P.r4].reduce((a,z)=>a.map((v,i)=>v+(z[i]||0)),[0,0,0,0]),LS=['losowanie karty','losowania kart','losowań kart'],
    eu=z=>`<b class="num">${eurK(z[0]*W)}</b>`,li=z=>`${z[2]?`<li>talent +${z[2]}</li>`:''}${z[3]?`<li>${pl(z[3],LS)}</li>`:''}${z[4]?`<li>pewna karta ${RAR_N[z[4]]}</li>`:''}`,
    pod=(n,c,t,md,z,kto,x)=>`<div class="ntpd ${c}">${n===1?'<div class="ntcm"><img src="img/puchary/swiata.webp?v=1" alt="" loading="lazy"><img src="img/medale/n1.webp?v=1" alt="" loading="lazy"></div>':`<img class="md" src="img/medale/n${n}.webp?v=1" alt="" loading="lazy">`}<h3>${t}</h3><p>${md}</p>${eu(z)}<ul>${li(z)}${x?`<li>${x}</li>`:''}</ul><em>${kto}</em></div>`,
    st=(t,z)=>`<li><strong>${t}</strong>${eu(z)}<span>${z[2]?'talent +'+z[2]:''}</span><span>${z[3]?pl(z[3],LS):''}</span></li>`,
    aw=(t,s,z)=>`<div class="dcard"><h3>${t}</h3><div><p>${s}</p>${z?`${eu(z)}<ul>${li(z)}</ul>`:'<b>osobny puchar</b><ul><li>trafia do gabloty na stałe</li></ul>'}</div></div>`;
  return `<div class="ntpo">${pod(2,'ag','Wicemistrz','srebrny medal',P.f,'każdy gracz kadry, która przegra finał')}${pod(1,'au','Mistrz świata','złoty medal',P.r4,'każdy gracz zwycięskiej kadry','tytuł przy nazwie do następnego turnieju')}${pod(3,'cu','Trzecie miejsce','brązowy medal',P.b,'każdy gracz kadry, która wygra mecz o 3. miejsce')}</div>
  <section class="ntlu ntrd ntwho"><div class="ntlh"><b>Kto dostaje nagrody</b></div><ol><li><strong>Pierwsza jedenastka</strong><b class="num">100%</b><span>cała nagroda za każdy mecz, dla każdego z osobna</span></li><li><strong>Ławka rezerwowych</strong><b class="num">50%</b><span>połowa nagrody za mecz, medal i tytuł tak samo jak reszta</span></li><li><strong>Selekcjoner</strong><b class="num">100%</b><span>zawsze cała nagroda, a za mistrzostwo osobny puchar w gablocie</span></li></ol><p class="ntrz">Nagrody przychodzą same po meczu. Dostają je gracze, którzy byli w grze w ciągu ostatnich 3 dni.</p></section>
  <section class="ntlu ntrd"><div class="ntlh"><b>Droga do finału</b><strong>za każdy mecz i awans</strong></div><ol>${st('Udział w turnieju',P.in)}${st('Wygrana w grupie',P.w)}${st('Remis w grupie',P.d)}${st('Porażka w grupie',P.x)}${st('Awans do półfinału',P.r2)}${st('Awans do finału',P.r3)}${st('Czwarte miejsce',P.c)}</ol>
    <p class="ntse"><span>Komplet zwycięstw, razem</span><b>${eurK(all[0]*W)}, talent +${all[2]}, ${pl(all[3],LS)}</b></p></section>
  <div class="ntin3">${aw('Król strzelców','gracz z największą liczbą goli',P.ind)}${aw('Król asyst','gracz z największą liczbą asyst',P.ind)}${aw('Najlepszy bramkarz','gracz z największą liczbą czystych kont',P.ind)}${aw('Selekcjoner mistrzów','tylko selekcjoner zwycięskiej kadry')}</div>`;
}
function ntStats(T,SQ,who,nm){
  const pm=(NT.m||[]).filter(m=>m[6]!=null),gl=pm.reduce((a,m)=>a+m[6]+m[7],0),K=T.map(t=>[t,ntXI(SQ[t[0]],t[0]).S]).sort((a,b)=>b[1]-a[1]),G=(NT.s||[]).slice().sort((a,b)=>ntPot(b)-ntPot(a)).slice(0,16);
  return `<section class="trday"><div class="tdh"><b>Turniej w liczbach</b><span>${pm.length?'':'start 25 stycznia'}</span></div><div class="kst jobn dst">${clSt(pm.length+' z '+(NT.m||[]).length,'Rozegrane mecze')}${clSt(gl,'Gole')}${clSt(pm.length?(gl/pm.length).toFixed(1).replace('.',','):'–','Gole na mecz')}${clSt(pm.filter(m=>m[6]===0||m[7]===0).length,'Mecze bez straty gola')}</div></section>
  <div class="ntst"><div class="dcard"><h3>Najmocniejsze kadry<span>siła</span></h3><ol>${K.map(([t,s],i)=>`<li class="${t[0]===NT.me?'me':''}"><i class="num">${i+1}</i>${flag(t[0])}<span><button class="lnk" type="button" data-act="ntc" data-id="${t[0]}">${nm(t[0])}</button><small>${t[3]?esc(t[3]):'bez selekcjonera'}</small></span><strong class="num">${fmt(Math.round(s))}</strong></li>`).join('')}</ol></div>
  <div class="dcard"><h3>Najmocniejsi gracze<span>potencjał</span></h3><ol>${G.map((s,i)=>`<li class="${s[1]===S.name?'me':''}"><i class="num">${i+1}</i>${flag(s[0])}<span>${who(s[1])}<small>${POS[s[2]]?POS[s[2]].n:''}, ${nm(s[0])}</small></span><strong class="num">${fmt(ntPot(s))}</strong></li>`).join('')}</ol></div></div>
  <section class="trday"><p class="tdn"><b>Strzelcy, asysty i czyste konta</b> pojawią się tu po pierwszych meczach, 25 stycznia.</p></section>`;
}
function ntDraw(id){
  if(ntSpin||busy)return;const soft=matchMedia('(prefers-reduced-motion:reduce)').matches,K=NT?NT.t.map(t=>t[0]):[],t0=Date.now();ntSpin=1;render();
  const iv=setInterval(()=>{const e=$('#ntfl');if(!e||!K.length)return;ntFl=(ntFl+1+Math.floor(Math.random()*(K.length-2)))%K.length;e.innerHTML=flag(K[ntFl])+`<b>${NAT[K[ntFl]][0]}</b>`},soft?700:110);
  srv('api','ntdraw',id==='1'?{co:1}:{}).then(ok=>setTimeout(()=>{clearInterval(iv);ntSpin=0;if(NT&&NT.me&&NAT[NT.me])S.nat=NT.me;if(ok&&NT&&NT.me)showToast('Twoja kadra: '+NAT[NT.me][0]+(NT.co?'. Zostajesz selekcjonerem!':''));render()},Math.max(0,(soft?700:2200)-(Date.now()-t0))));
}
// Profil reprezentacji w układzie profilu klubu: informacje, kadra na boisku, rywale z grupy i mecze
function ntProfile(c,o){
  const {T,SQ,CO,me,nm,who,row,days}=o,L=SQ[c],PO=['BR','OBR','POM','NAP'],PN={BR:'Bramkarze',OBR:'Obrońcy',POM:'Pomocnicy',NAP:'Napastnicy'},PM={BR:'bramkarza',OBR:'obrońcy',POM:'pomocnika',NAP:'napastnika'},g=T.find(t=>t[0]===c)[1],G=T.filter(t=>t[1]===g),
    X=ntXI(L,c),rk=T.map(t=>[t[0],ntXI(SQ[t[0]],t[0]).S]).sort((a,b)=>b[1]-a[1]).findIndex(x=>x[0]===c)+1,best=L.slice().sort((a,b)=>ntPot(b)-ntPot(a))[0],need=PO.filter(k=>!L.some(s=>s[2]===k)),ms=(NT.m||[]).filter(m=>m[4]===c||m[5]===c),when=v=>LGD.format(v*1000)+', '+LGT.format(v*1000),r1=(a,b)=>`<div><span>${a}</span><b>${b}</b></div>`,btn=c=>`<button class="lnk" type="button" data-act="ntc" data-id="${c}">${nm(c)}</button>`;
  const tabs=`<div class="jobbar"><div class="seg span"><button class="btn ghost" type="button" data-act="ntc" data-id="">${CHL}Puchar Świata</button></div><nav class="toptabs ptt3p" aria-label="Profil reprezentacji">${[['i','Profil'],['k','Kadra'],['m','Mecze']].map(b=>`<button type="button" data-act="ntpt" data-id="${b[0]}" aria-pressed="${ntPt===b[0]}">${b[1]}</button>`).join('')}</nav></div>`;
  let body;
  if(ntPt==='k')body=L.length?`<section class="ntlu span"><div class="ntlh">${flag(c).replace('viewBox','preserveAspectRatio="xMidYMid slice" viewBox')}<b>Kadra</b><strong>${pl(L.length,['gracz','graczy','graczy'])}</strong></div><table class="ntkt"><thead><tr><th>Zawodnik</th><th class="kl">Klub</th><th>UM</th><th>Potencjał</th><th></th></tr></thead><tbody>${PO.map((k,i)=>`<tr class="gr"><th colspan="5">${PN[k]}</th></tr>${X.by[i].length?X.by[i].map(s=>`<tr class="${s[1]===S.name?'me':''}"><td><div class="ntkn">${plFace(s[1])}<span>${who(s[1])}<small>${CO[c]===s[1]?'selekcjoner':s[6]?'nie gra od 3 dni':POS[k].n}</small></span></div></td><td class="kl">${s[5]?esc(s[5]):'–'}</td><td class="num">${fmt(s[3])}</td><td class="num pt">${fmt(ntPot(s))}</td><td class="ac">${s[1]===S.name?'':s[6]&&NT.co&&me===c?`<button class="tdb" type="button" data-act="ntkick" data-id="${esc(s[1])}">Zwolnij miejsce</button>`:`<button class="tdb gh" type="button" data-act="mailto" data-id="${esc(s[1])}">Napisz</button>`}</td></tr>`).join(''):'<tr class="no"><td colspan="5">Wolne miejsce, czeka na losowanie</td></tr>'}`).join('')}</tbody></table></section>`:'<section class="trday span"><p class="tdn">Nikt jeszcze nie wylosował tego kraju.</p></section>';
  else if(ntPt==='m')body=`<section class="trday span"><div class="tdh"><b>Mecze</b><span>faza grupowa</span></div>${days(ms)}<p class="tdn">Dwa najlepsze kraje z grupy zagrają w ćwierćfinałach 27 stycznia.</p></section>`;
  else{
    // Plansza składu. Selekcjoner w trybie zmiany dotyka dwóch miejsc albo rezerwowego i miejsca, żeby je zamienić
    const cn=X.cn,xs=[8,30,55,81],ed=!!ntEd&&ntMine()&&c===me,sel=ed?ntEd.sel:null,RZ=X.rz,cnt=[0,0,0,0],
      XI=X.xi.map((o,i)=>{const j=cnt[o.li]++,n=cn[o.li];return {...o,i,no:i+1,x:xs[o.li],y:Math.round(1000*(n>3?.03+.94*(j+.5)/n:(j+1)/(n+1)))/10}}),sn=n=>n.length>13?n.split(' ').slice(-1)[0]:n,
      S1=n=>CO[c]===n?'<em title="selekcjoner">S</em>':'',nmB=(n,id)=>ed?`<button class="lnk" type="button" data-act="ntsl" data-id="${esc(id)}" aria-pressed="${sel===(id[0]==='b'?n:+id)}">${n?esc(n):'wolne miejsce'}</button>`:who(n),on=v=>ed&&sel===v?' sel':'',
      pos=o=>o.off?`<small class="off" title="Nie na swojej pozycji: trzy czwarte potencjału">${XPN[o.s[2]]} ${({BR:'na bramce',OBR:'w obronie',POM:'w pomocy',NAP:'w ataku'})[o.k]}</small>`:`<small>${XPN[o.k]}</small>`;
    const bar=!ntMine()||c!==me?'':ed?`<div class="nted"><div class="subtabs" role="group" aria-label="Ustawienie">${NTF.map(f=>`<button type="button" data-act="ntfm" data-id="${f}" aria-pressed="${ntEd.f===f}">${f}</button>`).join('')}</div><p>${sel==null?'Dotknij gracza, a potem miejsca, na które ma przejść.':typeof sel==='number'?(ntEd.x[sel]?'<b>'+esc(ntEd.x[sel])+'</b>: wybierz, z kim ma się zamienić.':'Wybierz, kto zajmie to miejsce.'):'<b>'+esc(sel)+'</b> wchodzi z ławki. Wybierz miejsce.'} Gracz nie na swojej pozycji daje trzy czwarte potencjału.</p><div class="ntbt"><button class="tdb" type="button" data-act="ntsv">Zapisz skład</button><button class="tdb gh" type="button" data-act="ntsv" data-id="auto">Niech układa się sam</button><button class="tdb gh" type="button" data-act="nted" data-id="0">Anuluj</button></div></div>`
      :`<div class="nted"><p>${X.own?'Skład ustawiony przez Ciebie. Wolne miejsca zajmą nowi gracze z tej pozycji.':'Skład układa się sam według potencjału. Możesz go zmienić, kiedy chcesz.'}</p><div class="ntbt"><button class="tdb" type="button" data-act="nted" data-id="1">Zmień skład</button></div></div>`;
    const lineup=`<section class="ntlu span${ed?' ed':''}" id="ntlu"><div class="ntlh">${flag(c).replace('viewBox','preserveAspectRatio="xMidYMid slice" viewBox')}<b>${nm(c)}</b><strong>${X.f}</strong></div>${bar}<div class="ntlb">
      <div class="ntll"><ol>${XI.map(o=>o.s?`<li class="${o.s[1]===S.name?'me':''}${on(o.i)}"><i class="num">${o.no}</i><span>${nmB(o.s[1],String(o.i))}${S1(o.s[1])}</span>${pos(o)}<b class="num">${fmt(o.p)}</b></li>`:`<li class="wol${on(o.i)}"><i class="num">${o.no}</i><span>${ed?nmB('',String(o.i)):'wolne miejsce'}</span><small>${XPN[o.k]}</small><b></b></li>`).join('')}</ol><p class="ntrz">Ławka rezerwowych</p><ol class="ntbn">${Array.from({length:Math.max(5,RZ.length)},(_,i)=>{const s=RZ[i];return s?`<li class="${s[1]===S.name?'me':''}${on(s[1])}"><i class="num">${12+i}</i><span>${nmB(s[1],'b'+s[1])}${S1(s[1])}</span><small>${XPN[s[2]]||''}</small><b class="num">${fmt(ntPot(s))}</b></li>`:`<li class="wol"><i class="num">${12+i}</i><span>wolne miejsce</span><small></small><b></b></li>`}).join('')}</ol><p class="ntse"><span>Selekcjoner</span><b>${CO[c]?who(CO[c]):'jeszcze brak'}</b></p></div>
      <div class="board xitb x4 ntb">${pitchLn()}${XI.map(o=>{const st=`left:${o.x}%;top:${o.y}%;--pc:${o.off?'#e08a4a':'#dcae45'}`,ac=ed?`data-act="ntsl" data-id="${o.i}" aria-pressed="${sel===o.i}"`:o.s?`data-act="gracz" data-id="${esc(o.s[1])}"`:'';return o.s?`<button type="button" class="xit${o.s[1]===S.name?' me':' real'}" ${ac} style="${st}" title="${esc(o.s[1])}, ${XPN[o.s[2]]}, potencjał ${fmt(o.p)}"><span class="xif"><i class="xia"></i><i class="xib">${plFace(o.s[1])}</i><em class="num">${o.no}</em></span><strong class="num">${plN(o.p)}</strong><b>${esc(sn(o.s[1]))}</b></button>`:ed?`<button type="button" class="xit wol" ${ac} style="${st}" title="Wolne miejsce, ${XPN[o.k]}"><span class="xif"><i class="xia"></i><i class="xib"></i><em class="num">${o.no}</em></span></button>`:`<span class="xit wol" style="${st}"><span class="xif"><i class="xia"></i><i class="xib"></i><em class="num">${o.no}</em></span></span>`}).join('')}</div></div></section>`;
    body=`<section class="panel jobm nthd"><div class="in"><div class="jobh"><i class="ntfb" aria-hidden="true">${flag(c)}</i><div><h2${nmL(nm(c))}>${nm(c)}</h2><p>Grupa ${g}${c===NT.host?' · gospodarz turnieju':''}${me===c?NT.co?' · jesteś selekcjonerem':' · Twoja kadra':''}</p></div></div>
      <div class="kst jobn dst">${clSt(fmt(Math.round(X.S)),'Siła kadry')}${clSt(X.A?fmt(Math.round(X.A)):'–','Atak')}${clSt(X.M?fmt(Math.round(X.M)):'–','Pomoc')}${clSt(X.D?fmt(Math.round(X.D)):'–','Obrona')}${clSt(L.length,'Gracze w kadrze')}${clSt(L.length?rk+'. z 16':'–','Miejsce według siły')}</div></div></section>
    <section class="panel jobx"><h2>O reprezentacji</h2><div class="in"><div class="cpr">${r1('Selekcjoner',CO[c]?who(CO[c]):'jeszcze brak')}${best?r1('Najmocniejszy',who(best[1])):''}${(r=>r[1]?r1('Bilans',r[2]+' W, '+r[3]+' R, '+r[4]+' P')+r1('Bramki',r[5]+':'+r[6]):'')(ntTable(G).find(r=>r[0]===c))}${r1('Brakuje',need.length?need.map(k=>PM[k]).join(', '):'komplet pozycji')}${ms[0]?r1('Pierwszy mecz',when(ms[0][3])):''}</div></div></section>
    ${lineup}
    <section class="panel cp2"><h2>Rywale w grupie ${g}</h2><div class="in"><div class="clnxs">${G.filter(t=>t[0]!==c).map(t=>`<div class="clnx">${flag(t[0])}<div><b>${btn(t[0])}</b><span>${t[3]?esc(t[3]):'bez selekcjonera'}</span></div><strong class="num">siła ${fmt(Math.round(ntXI(SQ[t[0]],t[0]).S))}</strong></div>`).join('')}</div></div></section>
    <section class="panel cp2"><h2>Mecze</h2><div class="in ntfx ko">${ms.map(m=>`<div class="ntfm"><p><b>${LGD.format(m[3]*1000)}</b><span>${m[10]?esc(m[10]):''}</span></p>${row(m)}</div>`).join('')}</div></section>`;
  }
  return `<div class="trv3 jobv cpf ntp">${tabs}<div class="cols">${body}</div></div>`;
}
function vNT(){
  const wrap=h=>`<div class="trv3 rzv ntv">${rzTabs('nt')}${h}</div>`;
  if(!ntOn())return wrap('<section class="trday"><p class="tdn">Puchar Świata ruszy wkrótce.</p></section>');
  if((!NT||Date.now()-ntAt>60000)&&Date.now()-ntTry>15000&&!ntSpin){ntTry=Date.now();setTimeout(()=>srv('api','inv',{nt:1}),0)}
  if(!NT)return wrap('<section class="trday"><p class="tdn">Wczytuję Puchar Świata.</p></section>');
  const T=NT.t.filter(t=>NAT[t[0]]),SQ={},CO={};T.forEach(t=>{SQ[t[0]]=[];CO[t[0]]=t[3]});(NT.s||[]).forEach(s=>SQ[s[0]]&&SQ[s[0]].push(s));
  const me=!ntSpin&&NT.me&&SQ[NT.me]?NT.me:'',nm=c=>NAT[c][0],GR=[...new Set(T.map(t=>t[1]))],myG=me?T.find(t=>t[0]===me)[1]:'',who=n=>`<button class="lnk" type="button" data-act="gracz" data-id="${esc(n)}">${esc(n)}</button>`;
  const btn=NT.pre?`<button class="tdb" type="button" data-act="ntdraw" data-id="1"${ntSpin?' disabled':''}>Losuj jako topka</button><button class="tdb gh" type="button" data-act="ntdraw" data-id="0"${ntSpin?' disabled':''}>Losuj jak zwykły gracz</button>${NT.me?'<button class="tdb gh" type="button" data-act="ntpop">Okno gracza</button>':''}`:'';
  const my=me?(NT.m||[]).filter(m=>(m[4]===me||m[5]===me)):[],nx=my.find(m=>m[6]==null&&m[3]*1000>now()-9e5);
  const groups=()=>`<div class="ntgr">${GR.map(g=>{const L=T.filter(t=>t[1]===g);return `<div class="dcard${g===myG?' me':''}"><h3>Grupa ${g}</h3><table class="ntgt"><thead><tr><th></th><th>Reprezentacja</th><th title="mecze">M</th><th class="w">W</th><th class="w">R</th><th class="w">P</th><th>Bramki</th><th>Pkt</th></tr></thead><tbody>${ntTable(L).map((r,i)=>`<tr class="${i<2?'aw':''}${r[0]===me?' me':''}"><td class="num">${i+1}</td><td><button type="button" data-act="ntc" data-id="${r[0]}" title="Profil reprezentacji">${flag(r[0])}<span><b>${nm(r[0])}${r[0]===NT.host?'<em>gospodarz</em>':''}</b><small>${CO[r[0]]?esc(CO[r[0]]):'bez selekcjonera'}</small></span></button></td><td class="num">${r[1]}</td><td class="num w">${r[2]}</td><td class="num w">${r[3]}</td><td class="num w">${r[4]}</td><td class="num">${r[5]}:${r[6]}</td><td class="num p">${r[7]}</td></tr>`).join('')}</tbody></table></div>`}).join('')}</div><p class="ntaw"><span><i></i>awans do ćwierćfinału</span></p>`;
  // zakładki terminarza: 7 to mecz o 3. miejsce (w bazie ten sam etap co finał, pary z przegranych półfinałów)
  const R=[1,2,3,4,5,7,6],rk=m=>/^L/.test(m[8]||'')?7:m[1],rn=ntRnd||(R.find(x=>(NT.m||[]).some(m=>rk(m)===x&&m[6]==null))||1),rm=(NT.m||[]).filter(m=>rk(m)===rn);
  const RL={4:'1/4',5:'1/2',6:'Finał',7:'<span class="lbf">3. miejsce</span><span class="lbs">3. m.</span>'},RT=['','Faza grupowa, kolejka 1','Faza grupowa, kolejka 2','Faza grupowa, kolejka 3','Ćwierćfinały','Półfinały','Finał','Mecz o 3. miejsce'],
    lb=k=>/^[A-D][12]$/.test(k||'')?k[1]+'. miejsce grupy '+k[0]:/^[WL]\d+$/.test(k||'')?(k[0]==='W'?'Zwycięzca ':'Przegrany ')+(+k.slice(1)<29?(+k.slice(1)-24)+'. ćwierćfinału':(+k.slice(1)-28)+'. półfinału'):'do ustalenia',
    sd=(c,k)=>NAT[c]?`<span class="ntsd">${flag(c).replace('viewBox','preserveAspectRatio="xMidYMid slice" viewBox')}<b>${nm(c)}</b></span>`:`<span class="ntsd no"><b>${lb(k)}</b></span>`,
    row=(m,big)=>`<div class="ntsb${big===1?' big':''}${me&&(m[4]===me||m[5]===me)?' me':''}">${sd(m[4],m[8])}<strong class="num${m[6]==null?' t':''}">${m[6]==null?LGT.format(m[3]*1000):m[6]+'<i>:</i>'+m[7]}</strong>${sd(m[5],m[9])}</div>`;
  const pick=ntSpin?`<section class="trday ntme"><div class="ntfl" id="ntfl">${flag(T[ntFl%T.length][0])}<b>${nm(T[ntFl%T.length][0])}</b></div><p class="tdn">Losuję Twoją kadrę…</p></section>`
   :me?`<section class="trday ntme"><div class="ntfl">${flag(me)}<b>${nm(me)}</b></div><div class="ntin"><p><b>${NT.co?'Jesteś selekcjonerem':'Grasz w tej kadrze'}</b> grupa ${myG}, ${pl(SQ[me].length,['gracz','graczy','graczy'])} w kadrze</p>${NT.co?'<p>Ustaw skład swojej kadry, możesz go zmieniać do woli. Taktykę włączymy przed turniejem.</p>':CO[me]?`<p>Selekcjoner: ${who(CO[me])}</p>`:'<p>Selekcjoner jeszcze niewylosowany.</p>'}</div><div class="ntbt"><button class="tdb" type="button" data-act="ntc" data-id="${me}">${ntMine()?'Ustaw skład':'Zobacz kadrę'}</button>${NT.pre?btn.replace('class="tdb"','class="tdb gh"'):''}</div>${nx?`<div class="ntnx"><div class="ntfm"><p><b>Najbliższy mecz ${LGD.format(nx[3]*1000)}</b><span>${nx[10]?esc(nx[10]):''}</span></p>${row(nx,1)}</div></div>`:''}</section>`
   :`<section class="trday ntme"><div class="ntin"><p><b>${now()>NT_END?'Kadry są już zamknięte':um()<100?'Brakuje Ci '+pl(Math.ceil(100-um()),['um','um','um'])+' do reprezentacji':'Twoja kadra jest w drodze'}</b></p><p>${now()>NT_END?'W tym turnieju możesz kibicować, a kadrę dostaniesz przy następnym Pucharze Świata.':um()<100?'Od 100 um, najwcześniej drugiego dnia gry, sam trafisz do jednej z 16 kadr.':'Kadry przydzielamy co kilka minut, od drugiego dnia gry. Nic nie musisz klikać, wystarczy, że wejdziesz do gry.'}</p></div>${btn?`<div class="ntbt">${btn}</div>`:''}</section>`;
  const DN=new Intl.DateTimeFormat('pl-PL',{...LGZ,weekday:'long',day:'numeric',month:'long'}),fx=m=>`<div class="ntfm"><p><b>${m[2]?'Grupa '+m[2]:RT[rk(m)].replace(/y$/,'')}</b><span>${m[10]?esc(m[10]):''}</span></p>${row(m,rk(m)>5?1:0)}</div>`,
    days=ms=>{const D=[];for(const m of ms){const k=DN.format(m[3]*1000);if(!D.length||D[D.length-1][0]!==k)D.push([k,[]]);D[D.length-1][1].push(m)}return D.map(([k,l])=>`<div class="ntdy"><h4><span>${k}</span></h4><div class="ntfx${l.length<2?' ko':''}">${l.map(fx).join('')}</div></div>`).join('')};
  const fix=()=>`<section class="trday"><div class="tdh"><b>${RT[rn]}</b><span>${rn===3?'mecze w grupie grają równocześnie':rn<3?'każdy mecz o innej godzinie':rn<6?'przegrany odpada':rn>6?'o brązowy medal':'o mistrzostwo świata'}</span></div><div class="subtabs" role="group" aria-label="Etap">${R.map(x=>`<button type="button" data-act="ntr" data-id="${x}" aria-pressed="${x===rn}">${RL[x]||`<span class="lbf">Kolejka ${x}</span><span class="lbs">Kol. ${x}</span>`}</button>`).join('')}</div>${rn>3?days(rm):''}</section>${rn<4?`<div class="ntfg"><h4><span>${rm.length?DN.format(rm[0][3]*1000):''}</span></h4>${GR.map(g=>`<div class="dcard${g===myG?' me':''}"><h3>Grupa ${g}</h3><div>${rm.filter(m=>m[2]===g).map(m=>`<div class="ntfm"><p><span>${m[10]?esc(m[10]):''}</span></p>${row(m)}</div>`).join('')}</div></div>`).join('')}</div>`:''}`;
  const m0=(NT.m||[]).reduce((a,m)=>Math.min(a,m[3]),1e12),dl=Math.ceil((m0*1000-now())/864e5);
  // „Kadra” w menu otwiera od razu profil własnej reprezentacji
  const sel=tab==='kadra'?me:ntSel;if(sel&&SQ[sel])return ntProfile(sel,{T,SQ,CO,me,nm,who,row,days});
  return wrap(`${NT.pre?'<section class="trday"><p class="tdn"><b>Podgląd tylko dla Ciebie.</b> Gracze tego nie widzą. Kadry są przykładowe, z obecnych graczy, a losować możesz ile razy chcesz.</p></section>':''}
  <section class="trday trhd">${trI('swiata')}<div class="tdh"><b>Puchar Świata</b><span>25–28 stycznia</span></div><div class="kst jobn dst">${clSt(T.length,'Reprezentacji')}${NAT[NT.host]?clSt(nm(NT.host),'Gospodarz'):''}${clSt((NT.s||[]).length,'Gracze w kadrach')}${dl>0?clSt(pl(dl,['dzień','dni','dni']),'Do pierwszego meczu'):clSt('trwa','Turniej')}</div></section>
  ${pick}
  <div class="trmin">${ntTab==='t'?fix():ntTab==='s'?ntStats(T,SQ,who,nm):ntTab==='p'?ntPrizes():groups()}</div>
  <div class="trmin">${clHow('Jak to działa',`<p class="note">Puchar Świata odbywa się co dwa sezony, w czterodniowej przerwie między sezonami ligi, i za każdym razem ma innego gospodarza. Pierwszy jest między sezonem 2 i 3, od 25 do 28 stycznia, następny między sezonem 4 i 5, a kadry na każdy turniej układają się od nowa.</p><p class="note">W poniedziałek i wtorek grają kolejki 1 i 2, każdy mecz o innej godzinie, od 18:00 do 21:30. W środę jest ostatnia kolejka, w której oba mecze grupy zaczynają się równocześnie, a po niej ćwierćfinały. Awansują dwa najlepsze kraje z grupy i od tej pory przegrany odpada. W czwartek są półfinały, o 20:15 mecz o 3. miejsce, a o 21:00 finał. Mecz otwarcia gra gospodarz, Polska.</p><p class="note">Kadrę dostajesz automatycznie, gdy masz 100 um i grasz co najmniej drugi dzień. Mocni gracze trafiają do najsłabszych kadr, a pozostali uzupełniają brakujące pozycje, więc siły są zbliżone. Kadry zamykają się 24 stycznia o 22:00. Selekcjonerami zostało 16 najlepszych graczy z rankingu um.</p><p class="note">Miejsce gracza, który nie gra od 3 dni, selekcjoner może zwolnić, a po 5 dniach zwalnia się samo i zajmuje je następny gracz. Selekcjoner, którego nie ma 4 dni, oddaje funkcję najlepszemu graczowi ze swojej kadry. Skład ustawia selekcjoner, a dopóki tego nie zrobi, układa się sam według potencjału. Gracz nie na swojej pozycji daje trzy czwarte potencjału. Siła kadry to potencjał jedenastki podzielony przez 11 miejsc. Z kadry nie da się odejść ani zmienić jej na inną. Mecze kadry nie zabierają formy ani energii.</p>`)}</div>`);
}
// Sparing: mecz towarzyski z drużyną AI, na żądanie. Trwający albo właśnie zakończony mecz pokazuje stary ekran meczu.
let sparShow=false;
// Klub: stadion, budynki i finanse. Koszty i wpływy liczą się w stawkach (płaca za punkt energii w najlepszej pracy), więc rosną razem z graczem.
// Rozbudowa klubu: wspólne klocki dla Stadionu, Budynków i Finansów
function durTxt(sec){const t=Math.round(sec/60),h=Math.floor(t/60),m=t%60;return h?h+' godz.'+(m?' '+m+' min':''):Math.max(1,m)+' min'}
// Trwająca budowa: jeden pasek nad treścią, taki sam w Stadionie, Budynkach i Materiałach
function buildBox(){
  const K=S.club,B=K.build;if(!B)return '';const isSt=B.k==='st',nm=isSt?'Stadion':BLD[B.k]?BLD[B.k].n:'Budynek',lv=(isSt?K.st:bld(B.k))+1,tot=buildSecs(B.k),left=Math.max(0,Math.round((B.end-now())/1000));
  return `<section class="trday span bnw" aria-label="Trwa budowa"><div class="tdh"><b>Budowa: ${nm}, poziom ${lv}</b><span id="bd-left">${left?'jeszcze '+durTxt(left):'kończy się'}</span></div><div class="bar"><i id="bd-bar" data-tot="${tot}" style="width:${Math.min(100,(1-left/tot)*100)}%"></i></div></section>`;
}
// Rysunki materiałów i budynków (własne, wektorowe), żeby rozbudowa nie była samą tabelą
// Ikony klubu: budynki i materiały budowlane (grafiki od właściciela, img/klub)
const kico=(f,sz)=>`<img src="img/klub/${f}.webp" alt="" width="${sz}" height="${sz}" loading="lazy" decoding="sync">`,MAT_ICO={},BLD_ICO={};
for(const t in MATS)MAT_ICO[t]=kico('m'+t,26);
for(const k of ['st','a','b','c','d','e','f','g'])BLD_ICO[k]=kico(k,64);
function matSum(){const M=S.club.mats||{};return Object.keys(MATS).reduce((a,t)=>a+(M[t]||0),0)}
function matChips(o,need){const M=S.club.mats||{};return `<span class="chips">${Object.keys(MATS).filter(t=>o[t]).map(t=>`<span class="chip ${need&&(M[t]||0)<o[t]?'no':''}" title="${MATS[t].n}${need?': masz '+fmt(M[t]||0)+', potrzeba '+fmt(o[t]):''}">${MAT_ICO[t]}${fmt(o[t])}</span>`).join('')}</span>`}
// Rozbudowa: przycisk z ceną albo powód, dla którego jeszcze nie można. Materiały pokazuje osobno upMat.
function upWhy(k){
  const K=S.club,M=K.mats||{},isSt=k==='st',lv=isSt?K.st:bld(k);if(lv>=(isSt?15:BLD_MAX))return 'max';
  const c=isSt?stCost():bldCost(k),need=matNeed(k),miss=Object.keys(need).filter(t=>(M[t]||0)<need[t]);
  return K.build?(K.build.k===k?'w budowie':'trwa inna budowa'):!isSt&&lv>=K.st?'najpierw stadion na poziom '+(lv+1):K.budget<c?'brakuje '+eurK(c-K.budget):miss.length?'brakuje materiałów':'';
}
function upBtn(k){
  const isSt=k==='st',why=upWhy(k);if(why==='max')return '<span class="dok">najwyższy poziom</span>';
  const c=isSt?stCost():bldCost(k);
  return why?`<span class="mkwhy">${why}</span><span>${eurK(c)}</span>`:`<button type="button" class="skbt" data-act="${isSt?'stUp':'bld'}"${isSt?'':` data-id="${k}"`}>Rozbuduj</button><span>${eurK(c)} · ${durTxt(buildSecs(k))}</span>`;
}
function matBar(){const M=S.club.mats||{};return `<div class="kst jobn dst gwn">${`<div><b class="num">${eurK(S.club.budget)}</b><span>Budżet klubu</span></div>`}<div class="clmt">${Object.keys(MATS).map(t=>`<span title="${MATS[t].n}">${MAT_ICO[t]}<b class="num">${fmt(M[t]||0)}</b></span>`).join('')}</div></div>`}
const clHow=(h,b)=>`<details class="hint trhow" ${trHow?'open':''}><summary>${h}</summary>${b}</details>`,clSt=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`,
  // to samo z ikoną po lewej (img/klub/<ikona>.webp), w nagłówku klubu
  clSi=(i,v,l)=>`<div class="ksi"><img src="img/klub/${i}.webp?v=1" alt="" width="40" height="40"><div><b class="num">${v}</b><span>${l}</span></div></div>`,
  // klikalna wersja: prowadzi do zakładki klubu
  clSg=(i,v,l,t)=>`<button type="button" class="ksi ksg" data-act="ctab" data-id="${t}"><img src="img/klub/${i}.webp?v=1" alt="" width="40" height="40"><span><b class="num">${v}</b><span>${l}</span></span></button>`,
  // długie słowo w nazwie klubu dostaje mniejszą czcionkę, żeby się nie łamało w środku
  nmL=n=>{const m=Math.max(...String(n).split(/\s+/).map(x=>x.length));return m>16?' class="nmd2"':m>11?' class="nmd1"':''};
function matView(){
  const K=S.club,M=K.mats||{},left=matLeft(),lim=matLimit(),g=bld('g'),spm=K.sponsor?+K.sponsor.mat||0:0;
  const use={c:'do prawie każdej budowy',m:'stadion, ośrodek, odnowa, loże',s:'stadion i loże',d:'sklep, akademia, marketing'};
  return `${buildBox()}<section class="trday span" aria-label="Zakupy dziś"><div class="kst jobn dst gwn">${clSt(eurK(K.budget),'Budżet klubu')}${clSt(left+' z '+lim,'Do kupienia dziś')}${clSt(g?'+'+6*g:'0','Ze składu dziennie')}${clSt(spm?'+'+spm:'0','Od sponsora po meczu')}</div></section>
  <div class="span trmin"><div class="dgrid clm4">${Object.keys(MATS).map(t=>`<div class="dcard clc${left?'':' off'}"><h3>${MATS[t].n}<span>${fmt(matPrice(t))} € za sztukę</span></h3><div class="mknf"><i class="jobic" aria-hidden="true">${MAT_ICO[t]}</i><div><b class="num">${fmt(M[t]||0)}</b><em>w klubie</em><span>${use[t]}</span></div></div><form class="matbuy dfoot" data-t="${t}"><input type="number" min="1" max="${Math.max(1,left)}" step="1" inputmode="numeric" placeholder="ile" aria-label="Ile kupić: ${MATS[t].n}" ${left?'':'disabled'}><button class="skbt" type="submit" ${left?'':'disabled'}>Kup</button></form></div>`).join('')}</div>
  ${clHow('Skąd biorą się materiały',`<p class="note"><b>Mecze ligi i pucharu:</b> wygrana 12 sztuk, remis 5, porażka 2. <b>Skład budowlany:</b> 6 sztuk dziennie za każdy poziom. <b>Sponsor Hurtownia Śruba:</b> materiały po każdym meczu. <b>Nowy etap klubu:</b> jednorazowo ${50*Math.min(4,clubStage()+1)} sztuk.</p><p class="note">Brakujące kupujesz z budżetu klubu. Limit zakupów jest wspólny dla wszystkich materiałów, odnawia się o północy i rośnie o 10 z każdym poziomem składu budowlanego.</p>`)}</div>`;
}
function stadView(){
  const K=S.club,cap=stCap(),att=Math.round(Math.min(cap,K.fans)),mx=K.st>=15,full=l=>Math.round(stCap(l)*.015*wage()/10)*10,why=mx?'':upWhy('st');
  return `${buildBox()}<section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic" aria-hidden="true">${BLD_ICO.st}</i><div><h2>Stadion</h2><p>poziom ${K.st} z 15</p></div></div>
    <div class="kst jobn">${clSt(fmt(cap),'Miejsc')}${clSt(fmt(att),'Widzów na meczu')}${clSt(fmt(K.fans),'Kibiców klubu')}${clSt(eurK(homeInc()),'Z meczu u siebie')}</div>
    <div class="bar"><i style="width:${Math.min(100,att/cap*100)}%"></i></div><p class="tdn">Trybuny zapełniają się w <b>${Math.round(att/cap*100)}%</b>.${att<cap?` Do kompletu brakuje ${fmt(cap-att)} kibiców.`:' Większy stadion od razu da więcej z biletów.'}</p></div></section>
  <section class="panel jobx"><h2>${mx?'Rozbudowa':'Rozbudowa do poziomu '+(K.st+1)}</h2><div class="in">${mx?'<p class="tdn">Stadion ma najwyższy poziom.</p>':`<div class="kst gwd">${clSt(fmt(stCap(K.st+1)),'Miejsc')}${clSt(eurK(full(K.st+1)),'Pełne trybuny dają')}${clSt('+'+50*(K.st+1),'Nowych kibiców od razu')}${clSt('poziom '+Math.min(10,K.st+1),'Odblokowane budynki')}</div><div class="clne">${matChips(matNeed('st'),1)}</div>${why?`<p class="tdn"><b>${why[0].toUpperCase()+why.slice(1)}.</b> Koszt ${eurK(stCost())}, budowa ${durTxt(buildSecs('st'))}.</p>`:`<div class="ptgo"><button class="btn" type="button" data-act="stUp">Rozbuduj za ${eurK(stCost())}</button><span>budowa ${durTxt(buildSecs('st'))}</span></div>`}<button class="lnk" type="button" data-act="ctab" data-id="mt">Materiały</button>`}</div></section>
  <div class="span trmin">${clHow('Wszystkie poziomy i zasady',`<table class="drk"><thead><tr><th>Poziom</th><th>Miejsca</th><th class="kdt">Czas budowy</th><th>Koszt</th><th>Pełne trybuny</th></tr></thead><tbody>${Array.from({length:15},(_,i)=>i+1).map(l=>`<tr class="${l===K.st?'me':''}"><td class="num">${l}</td><td class="num">${fmt(stCap(l))}</td><td class="num kdt">${l<=K.st?'':durTxt(7200*l)}</td><td class="num">${l<=K.st?'jest':eurK(Math.round(60*(l-1)*(l-1)*wage()/100)*100)}</td><td class="num">${eurK(full(l))}</td></tr>`).join('')}</tbody></table>
  <p class="note">Mecz u siebie masz raz dziennie, drugi tego dnia grasz na wyjeździe. Żaden budynek klubowy nie może mieć wyższego poziomu niż stadion.</p><p class="note">Kibiców przybywa po wygranych (3% i 40 osób) i remisach (1% i 10 osób), a ubywa 1% po porażkach. Każdy nowy poziom stadionu przyciąga od razu 50 kibiców razy numer poziomu. Może ich być najwyżej o 30% więcej niż miejsc. Kwoty zależą od ${BOSS?'stawki właściciela':'Twojej stawki'} w pracy.</p>`)}</div>`;
}
// Rozwój drużyny: skąd bierze się siła zawodników komputera w klubie gracza i jak ją podnieść
function devView(){
  const K=S.club,L=S.lg,P=aiParts(),sh=aiShare(),q=aiQ(),pc=x=>(Math.round(x*1000)/10).toLocaleString('pl-PL')+'%',w=sqtWait(),lv=sqt(),mx=.30+.12+.12+.06+SQT_STEP*SQT_MAX+SQX_STEP*SQX_MAX,camp=K.campS===L.season,cc=mgrCost(25000);
  const seg=[['base','Podstawa',P.base,'#5d6b59'],['x','Ogranie w meczach',P.x,'#e07b4a'],['t','Trening kadry',P.t,'#c48cf0'],['a','Ośrodek treningowy',P.a,'var(--accent)'],['d','Akademia młodzieży',P.d,'#4a9be0'],['q','Poziom kadry',P.q,'var(--gold)']];
  const bldGo='<button type="button" class="skx" data-act="ctab" data-id="bd">Budynki</button>';
  const card=(c,img,n,v,max,how,act)=>`<div class="dcard clc devrow" style="--k:${c}"><h3>${n}</h3><div class="mknf"><i class="jobic" aria-hidden="true">${img}</i><div><b class="num">+${v}</b><em>najwyżej ${max}</em><span>${how}</span></div></div><div class="dfoot">${act}</div></div>`,im=x=>`<img src="img/${x}.webp" alt="" loading="lazy">`;
  return `<section class="trday span aidev2" aria-label="Siła zawodników komputera"><div class="tdh"><b>Zawodnicy komputera</b><span>${BOSS?'rosną razem z właścicielem':'rosną razem z Tobą'}</span></div><div class="kst jobn dst gwn">${potential()*.30>=220?clSt(pc(sh),BOSS?'Potencjału właściciela':'Twojego potencjału'):clSt('+'+Math.round((sh/.30-1)*100)+'%','Rozwój ponad podstawę')}${clSt(fmt(q),'Siła każdego z nich')}${clSt(pc(mx),'Najwięcej, ile się da')}${clSt(eurK(K.budget),'Budżet klubu')}</div>
    <div class="devbar" role="img" aria-label="Z czego składa się ${pc(sh)}">${seg.filter(x=>x[2]>0).map(x=>`<i style="width:${x[2]/mx*100}%;background:${x[3]}" title="${x[1]}: ${pc(x[2])}"></i>`).join('')}</div></section>
  <div class="span trmin"><div class="dgrid">
  ${card('#c48cf0',im('trening/tal/zwykly'),'Trening kadry',pc(P.t),pc(SQT_STEP*SQT_MAX),'poziom '+lv+' z '+SQT_MAX+', raz na 20 godzin',lv>=SQT_MAX?'<span class="dok">najwyższy poziom</span>':w>0?`<span class="mkwhy">za ${wkDur(w)}</span>`:K.budget<sqtCost()?`<span class="mkwhy">brakuje ${eurK(sqtCost()-K.budget)}</span><span>${eurK(sqtCost())}</span>`:`<button type="button" class="skbt" data-act="sqtUp">Trenuj</button><span>${eurK(sqtCost())}</span>`)}
  ${card('#e07b4a',im('praca/08'),'Ogranie w meczach',pc(P.x),pc(SQX_STEP*SQX_MAX),'wygrana +'+SQX_WIN+', remis +'+SQX_DRAW+', masz '+sqx()+' z '+SQX_MAX+' pkt','<span class="mkwhy">rośnie samo po meczach</span>')}
  ${card('var(--gold)',im('trening/tal/oboz'),'Obóz szkoleniowy',pc(P.q),'6%','raz na sezon, forma wraca do 100%',camp?'<span class="mkwhy">wykorzystany w tym sezonie</span>':K.budget<cc?`<span class="mkwhy">brakuje ${eurK(cc-K.budget)}</span><span>${eurK(cc)}</span>`:`<button type="button" class="skbt" data-act="ccamp">Wyślij drużynę</button><span>${eurK(cc)}</span>`)}
  ${card('var(--accent)',BLD_ICO.a,'Ośrodek treningowy',pc(P.a),'12%','poziom '+bld('a')+' z '+BLD_MAX,bldGo)}
  ${card('#4a9be0',BLD_ICO.d,'Akademia młodzieży',pc(P.d),'12%','poziom '+bld('d')+' z '+BLD_MAX,bldGo)}
  <div class="dcard clc devrow" style="--k:#8a9985"><h3>${BOSS?'Potencjał właściciela':'Twój potencjał'}</h3><div class="mknf"><i class="jobic" aria-hidden="true">${im('trening/tal/talent')}</i><div><b class="num">${fmt(potential())}</b><em>bez limitu</em><span>${BOSS?'rośnie, gdy właściciel trenuje':'im więcej trenujesz, tym mocniejsi są wszyscy'}</span></div></div><div class="dfoot">${BOSS?'<span class="mkwhy">zależy od właściciela</span>':'<a class="skx" href="#trening">Trening</a>'}</div></div></div>
  ${clHow('Jak to się ma do ligi','<p class="note">Najmocniejsze kluby komputera gonią lidera wśród graczy w Twojej lidze: grają tak, jakby ich zawodnicy mieli 38% jego potencjału. Z nierozwiniętą drużyną (30%) jesteś w górnej połowie tabeli, ale żeby wyprzedzić czołówkę, musisz przekroczyć 38–40% i zadbać o zgranie. Potem możesz być najsilniejszy w lidze.</p><p class="note">Na początku, przy małym potencjale, każdy zawodnik komputera ma co najmniej 220 siły. Trening kadry i budynki podnoszą ją od pierwszego poziomu: każdy 1% rozwoju to około 3% więcej siły zawodników.</p><p class="note">Zawodnicy komputera mają też formę od 70% do 100%, która faluje w rytmie kilku dni. Skład automatyczny sam wystawia najmocniejszych w danej chwili. Zgranie rośnie tylko przez granie meczów.</p>'+(BOSS?'':'<p class="note"><button class="lnk" type="button" data-act="tutk">Pokaż samouczek właściciela klubu</button></p>'))}</div>`;
}
// ===== Ośrodek klubu: makieta z góry pod kątem. Każdy poziom stadionu i budynku ma własny obrazek (img/osrodek/<budynek><poziom>.webp) =====
// obrazki mają już cień i są w rozmiarze na mapie: [szerokość, wysokość, środek podstawy x, y]; działka: [x, y na mapie 2800×1700, pół szerokości i pół wysokości]
const OSRS={"a":[[147.5,128.8,64.8,87.1],[240.6,179.3,111.2,109.3],[272.0,192.7,129.1,111.8],[287.3,211.3,132.0,124.3],[292.0,190.7,136.5,94.7],[321.3,254.0,138.3,172.0],[326.0,243.3,144.0,160.6],[324.0,230.7,153.6,121.2],[333.3,237.3,159.4,142.1],[358.0,258.0,165.1,157.5]],"b":[[107.9,103.2,46.1,77.2],[176.4,147.0,76.4,103.7],[224.0,189.4,94.4,134.9],[279.0,234.0,117.7,165.9],[304.0,296.7,117.7,226.4],[334.0,360.0,117.0,291.2],[340.0,381.3,119.9,308.6],[328.7,392.7,117.0,325.5],[320.0,413.3,116.7,339.8],[303.3,418.0,110.0,380.3]],"c":[[140.2,119.0,59.2,88.1],[207.2,150.3,90.2,98.4],[260.1,184.0,108.9,130.7],[298.0,228.7,130.1,161.1],[313.3,227.3,133.6,158.5],[318.0,231.3,139.9,151.8],[324.7,251.3,141.7,170.3],[348.0,276.7,142.8,204.1],[349.3,280.0,148.1,199.9],[358.7,286.7,146.9,201.6]],"d":[[136.7,123.8,56.7,90.9],[161.3,142.1,67.2,98.8],[254.6,193.2,109.3,115.1],[305.3,220.0,133.7,147.9],[322.7,248.0,141.7,167.9],[339.3,278.7,145.1,192.0],[352.0,303.3,148.4,211.8],[356.0,293.3,147.2,206.8],[356.7,287.3,158.3,186.2],[374.7,288.7,160.1,199.5]],"e":[[113.6,90.4,50.5,62.9],[142.4,161.2,54.1,124.3],[183.4,184.8,72.4,140.2],[218.2,221.4,86.4,167.0],[256.8,257.4,106.0,191.6],[311.3,298.0,127.0,217.9],[322.7,309.3,125.2,233.9],[332.0,343.3,122.0,262.4],[337.3,352.7,125.5,272.1],[342.0,322.7,130.7,267.7]],"f":[[128.4,122.9,49.3,96.0],[200.7,152.6,86.7,107.9],[221.8,167.0,99.0,114.4],[274.2,210.0,117.9,143.0],[313.3,242.7,138.2,165.0],[320.0,239.3,141.4,159.4],[344.0,318.7,134.5,241.2],[347.3,326.7,134.1,247.7],[352.7,378.0,128.6,298.7],[346.7,369.3,129.9,285.8]],"g":[[132.7,91.3,62.7,53.5],[203.8,172.1,89.6,121.6],[247.0,201.8,106.4,140.5],[304.0,240.0,132.4,165.2],[315.3,236.7,142.5,152.0],[298.7,287.3,144.1,181.2],[340.0,290.0,147.9,191.3],[368.0,292.0,150.0,210.1],[350.7,295.3,153.3,192.6],[351.3,297.3,160.3,204.3]],"st":[[538.7,282.7,276.4,128.1],[558.7,329.3,286.2,160.1],[603.3,343.3,298.6,164.2],[586.7,400.7,305.5,196.5],[668.7,504.7,309.2,277.4],[653.3,438.7,314.7,235.9],[669.3,450.0,326.8,242.4],[662.7,396.7,337.4,191.5],[683.3,454.0,356.7,258.7],[725.3,464.0,339.2,280.8],[691.3,434.7,341.9,250.8],[698.7,448.0,345.5,263.5],[705.3,481.3,349.5,295.1],[767.3,502.0,379.8,301.3],[848.7,540.7,422.3,319.0]]},OSRB=[606.7,418.7,269.9,284.0];
const OSR={"st":[1400,850,566,283],"f":[1172,459,202,101],"c":[895,598,202,101],"b":[1778,479,252,126],"e":[2142,661,252,126],"g":[2182,964,202,101],"a":[1628,1241,202,101],"d":[1022,1221,252,126]},OSW=2800,OSH=1700;
// mały plac budowy dla budynków (stadion ma własny), rozmiar dla działki o połowie szerokości 202
const OSRP=[339.9,317.6,158.6,226.5];
let osrSel='',osrX=null,osrD=null;
const osrNm=k=>k==='st'?'Stadion':BLD[k].n,osrMax=k=>k==='st'?15:BLD_MAX,osrLv=k=>k==='st'?S.club.st:bld(k),osrImg=(k,l)=>`img/osrodek/${k}${l}.webp?v=6`,osrBu=k=>k==='st'?'img/osrodek/budowa.webp?v=4':'img/osrodek/plac.webp?v=2';
// co daje budynek na poziomie l: [opis, wartość]
function osrFx(k,l){
  const at=c=>Math.min(c,S.club.fans),pp='+'+(1.2*l).toLocaleString('pl-PL')+'%';
  return {st:()=>[['miejsc na trybunach',fmt(stCap(l))],['daje mecz przy pełnych trybunach',eurK(Math.round(stCap(l)*.015*wage()/10)*10)]],a:()=>[['rozwoju drużyny',pp],['siły zawodników komputera','+'+4*l+'%']],b:()=>[['kibiców po wygranej i remisie','+'+10*l+'%']],c:()=>[['1% formy wraca co',(90*(1-.05*l)).toLocaleString('pl-PL')+' min']],d:()=>[['rozwoju drużyny',pp],['siły zawodników komputera','+'+4*l+'%']],e:()=>[['po każdym meczu ligi i pucharu',eurK(Math.round(l*(2+.0005*at(stCap()))*wage()/10)*10)]],f:()=>[['do kwot od sponsora','+'+10*l+'%']],g:()=>[['materiałów dziennie','+'+6*l],['dzienny limit zakupu materiałów',String(MAT_BUY+10*l)]]}[k]();
}
const OSRD={st:'Więcej miejsc to więcej widzów i pieniędzy z każdego meczu u siebie. Poziom stadionu wyznacza też, jak wysoko możesz rozbudować inne budynki.',a:'Trenuje całą drużynę. Zawodnicy komputera w Twoim klubie grają mocniej.',b:'Reklamuje klub. Po dobrych meczach przybywa więcej kibiców.',c:'Sauny i baseny dla piłkarzy. Forma właściciela wraca szybciej po meczach i treningu.',d:'Wychowuje młode talenty. Zawodnicy komputera w Twoim klubie grają mocniej.',e:'Sprzedaje szaliki i koszulki. Zarabia po każdym meczu, tym więcej, im więcej widzów.',f:'Przyjmuje gości sponsora. Sponsor płaci więcej.',g:'Zbiera materiały na budowę i pozwala kupować ich więcej.'};
// auta krążą dookoła stadionu: pas zewnętrzny w jedną stronę, wewnętrzny w drugą. Miejsce wynika z zegara, więc odświeżenie widoku ich nie cofa
function osrAuta(){
  const t=Date.now()/1000,T=84;return '<div class="osau" aria-hidden="true">'+[[0,.02,0],[0,.21,5],[0,.3,1],[0,.55,2],[0,.78,3],[1,.1,4],[1,.27,2],[1,.46,0],[1,.6,5],[1,.86,1]].map(([w,f,k])=>`<i class="${w?'w':''}" style="--k:${k};animation-delay:-${((t+f*T)%T).toFixed(2)}s"><b style="animation-delay:-${((t+f*T)%T).toFixed(2)}s"></b></i>`).join('')+'</div>';
}
// stadion klubu w nagłówku przeglądu i profilu
const stPic=l=>{l=Math.max(1,Math.min(15,Math.round(+l)||1));return `<img class="stpic" src="${osrImg('st',l)}" alt="Stadion, poziom ${l}" width="${Math.round(OSRS.st[l-1][0])}" height="${Math.round(OSRS.st[l-1][1])}">`};
function osrScene(lv,own){
  const B=own&&S.club.build,ord=Object.keys(OSR).sort((x,y)=>OSR[x][1]-OSR[y][1]),p=(a,b)=>+(a/b*100).toFixed(3);
  return `<div class="osrv"><div class="osrw"><div class="osr${osrTer?' hd':''}">${osrAuta()}${ord.map(k=>{const [x,y,hw,hh]=OSR[k],l=lv(k),bu=B&&B.k===k,n=OSRS[k].length,z=bu?(k==='st'?OSRB:OSRP):l?OSRS[k][Math.min(l,n)-1]:null,sc=bu&&k!=='st'?hw/202:1,up=own&&!upWhy(k);
    // cudzy klub: puste działki zostają samym terenem, bez plusa i podpisu
    if(!own&&!l)return '';
    // pole kliknięcia: obrys budynku bez pustych rogów obrazka, żeby nie zasłaniało sąsiadów
    const hit=z?`<i class="osrq" aria-hidden="true" style="left:${p(hw-z[2]*sc,hw*2)}%;top:${p(hh-z[3]*sc,hh*2)}%;width:${p(z[0]*sc,hw*2)}%;height:${p(z[3]*sc+hh*.72,hh*2)}%"></i>`:'<i class="osrp" aria-hidden="true"></i>';
    return `<${own?`button type="button" data-act="osr" data-id="${k}"`:'div role="img"'} class="osrb${l||bu?'':' puste'}${up?' up':''}" aria-label="${osrNm(k)}, ${bu?'w budowie':l?'poziom '+l:'nie zbudowany'}" style="left:${p(x-hw,OSW)}%;top:${p(y-hh,OSH)}%;width:${p(hw*2,OSW)}%;height:${p(hh*2,OSH)}%">${z?`<img src="${osrSrc(bu?osrBu(k):osrImg(k,l))}" alt="" draggable="false" style="width:${p(z[0]*sc,hw*2)}%;left:${p(hw-z[2]*sc,hw*2)}%;top:${p(hh-z[3]*sc,hh*2)}%">`:''}${hit}<span class="osrl"><b>${osrNm(k)}</b><small class="num">${bu?'w budowie':l?'poziom '+l:'zbuduj'}</small></span></${own?'button':'div'}>`}).join('')}</div></div><div class="osrn"><button type="button" data-act="osrz" data-id="1" aria-label="Przybliż">+</button><button type="button" data-act="osrz" data-id="-1" aria-label="Oddal">−</button></div></div>`;
}
function osrPan(){
  const k=osrSel;if(!k||!OSR[k])return '';const K=S.club,l=osrLv(k),mx=osrMax(k),top=l>=mx,bu=K.build&&K.build.k===k,why=upWhy(k),cost=k==='st'?stCost():bldCost(k),fx0=l||k==='c'?osrFx(k,l):null,fx1=top?null:osrFx(k,l+1);
  const pic=(n,t)=>`<figure>${n?`<img src="${osrImg(k,n)}" alt="">`:'<i class="osrp" aria-hidden="true"></i>'}<figcaption>${t}</figcaption></figure>`;
  return `<div class="osrm" data-osrx="1"><div class="osrc" role="dialog" aria-modal="true" aria-label="${osrNm(k)}"><div class="tdh"><b>${osrNm(k)}</b><span class="num">${l?'poziom '+l+' z '+mx:'jeszcze nie zbudowany'}</span><button type="button" class="osrz" data-act="osr" data-id="" aria-label="Zamknij">×</button></div>
    <p class="tdn">${OSRD[k]}</p>
    <div class="osrf${top?' one':''}">${pic(l,l?'teraz, poziom '+l:'teraz: wolna działka')}${top?'':`<i class="osra" aria-hidden="true"></i>${pic(l+1,'po rozbudowie, poziom '+(l+1))}`}</div>
    <table class="drk osrt"><thead><tr><th>Co daje</th>${top?'':'<th>Teraz</th>'}<th>${top?'Teraz':'Po rozbudowie'}</th></tr></thead><tbody>${(fx1||fx0).map((f,i)=>`<tr><td>${f[0]}</td>${top?'':`<td class="num">${fx0?fx0[i][1]:'0'}</td>`}<td class="num"><b>${f[1]}</b></td></tr>`).join('')}</tbody></table>
    ${top?'<p class="tdn"><b>Najwyższy poziom. Więcej już się nie da.</b></p>':bu?`<p class="tdn"><b>Trwa budowa poziomu ${l+1}.</b> Zostało ${durTxt(Math.max(60,(K.build.end-now())/1000)).replace(/\.$/,'')}.</p>`:`<div class="osrk"><span>Materiały</span>${matChips(matNeed(k),1)}</div><div class="ptgo"><button class="btn" type="button" data-act="${k==='st'?'stUp':'bld'}" ${k==='st'?'':`data-id="${k}"`} ${why?'disabled':''}>${l?'Rozbuduj':'Zbuduj'} za ${eurK(cost)}</button><span>${why?`<b>${why[0].toUpperCase()+why.slice(1)}.</b> `:''}Budowa trwa ${durTxt(buildSecs(k)).replace(/\.$/,'')}.</span></div>${why==='brakuje materiałów'?'<button class="lnk" type="button" data-act="ctab" data-id="mt">Kup materiały</button>':''}`}
    <div class="osrs" role="img" aria-label="Wszystkie poziomy">${Array.from({length:mx},(_,n)=>`<span class="${n+1<=l?'ok':''}${n+1===l?' me':''}"><img src="${osrImg(k,n+1)}" alt="" loading="lazy"><small class="num">${n+1}</small></span>`).join('')}</div></div></div>`;
}
// dokładniejsze obrazki (dwa razy większe) dociągane dopiero przy przybliżeniu, tylko te na ekranie; gdy się nie wczytają, zostają zwykłe
const osrOk=new Set(),osrSrc=u=>{const h=u.replace('osrodek/','osrodek/hd/');return osrOk.has(h)?h:u};let osrTer=false,osrHT=0;
function osrHd(){
  clearTimeout(osrHT);const w=document.querySelector('.osrw');if(!w||!osrX||osrX.z*(window.devicePixelRatio||1)<=1.7||navigator.connection?.saveData)return;
  osrHT=setTimeout(()=>{if(!w.isConnected)return;const r=w.getBoundingClientRect();
    for(const i of w.querySelectorAll('.osrb>img')){const u=i.getAttribute('src'),h=u.replace('osrodek/','osrodek/hd/'),b=i.getBoundingClientRect();if(u.includes('/hd/')||b.right<r.left-80||b.left>r.right+80||b.bottom<r.top-80||b.top>r.bottom+80)continue;
      const n=new Image();n.src=h;n.decode().then(()=>{osrOk.add(h);if(i.isConnected)i.src=h}).catch(()=>{})}
    if(!osrTer&&matchMedia('(max-width:700px)').matches){const n=new Image();n.src='img/osrodek/teren.webp?v=4';n.decode().then(()=>{osrTer=true;document.querySelector('.osr')?.classList.add('hd')}).catch(()=>{})}
  },200)}
// widok mapy: osrX = {z: skala, x, y: środek widoku na scenie}. Zostaje po odświeżeniu; na wejściu widać stadion z budynkami dookoła
function osrView(z,ax,ay){
  const w=document.querySelector('.osrw');if(!w)return;const W=w.clientWidth,H=w.clientHeight,mn=Math.max(W/OSW,H/OSH);if(!W)return;
  if(!osrX)osrX={z:W<700?.48:W/2040,x:OSR.st[0],y:OSR.st[1]+(W<700?10:-10)};
  if(z){const n=Math.min(1.5,Math.max(mn,z)),r=1/osrX.z-1/n;osrX.x+=((ax??W/2)-W/2)*r;osrX.y+=((ay??H/2)-H/2)*r;osrX.z=n}
  const q=Math.max(mn,osrX.z);w.firstElementChild.style.width=OSW*q+'px';const au=w.querySelector('.osau');if(au)au.style.transform=`scale(${q})`;osrX.x=Math.min(OSW-W/2/q,Math.max(W/2/q,osrX.x));osrX.y=Math.min(OSH-H/2/q,Math.max(H/2/q,osrX.y));
  w.scrollLeft=osrX.x*q-W/2;w.scrollTop=osrX.y*q-H/2;const b=document.querySelectorAll('.osrn button');if(b[1]){b[0].disabled=q>=1.499;b[1].disabled=q<=mn+.001}osrHd()
}
function osrPos(){
  document.body.classList.toggle('osron',!!document.querySelector('.osrm'));const w=document.querySelector('.osrw');if(!w)return;osrView();
  w.addEventListener('scroll',()=>{if(!osrX||!w.isConnected||osrD?.p)return;const q=w.firstElementChild.offsetWidth/OSW;osrX.x=(w.scrollLeft+w.clientWidth/2)/q;osrX.y=(w.scrollTop+w.clientHeight/2)/q;osrHd()},{passive:true});
  // dwa palce: przybliżanie
  const ds=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  w.addEventListener('touchstart',e=>{if(e.touches.length===2)osrD={p:ds(e),z:osrX.z}},{passive:true});
  w.addEventListener('touchmove',e=>{if(e.touches.length!==2||!osrD?.p)return;e.preventDefault();const r=w.getBoundingClientRect();osrView(osrD.z*ds(e)/osrD.p,(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,(e.touches[0].clientY+e.touches[1].clientY)/2-r.top)},{passive:false});
  w.addEventListener('touchend',()=>{osrD=null},{passive:true});
  const s=document.querySelector('.osrs .me');if(s)s.parentNode.scrollLeft=s.offsetLeft-s.parentNode.clientWidth/2+s.clientWidth/2;
}
// myszką mapę się ciągnie; po przeciągnięciu kliknięcie nie otwiera budynku
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&e.target.closest('.osrw')&&osrX)osrD={x:e.clientX,y:e.clientY,ox:osrX.x,oy:osrX.y,m:false}});
document.addEventListener('pointermove',e=>{const d=osrD;if(!d||d.p||e.pointerType!=='mouse')return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.m&&Math.hypot(dx,dy)<6)return;d.m=true;document.querySelector('.osrw')?.classList.add('ciag');osrX.x=d.ox-dx/osrX.z;osrX.y=d.oy-dy/osrX.z;osrView()});
document.addEventListener('pointerup',()=>{const d=osrD;if(!d||d.p)return;document.querySelector('.osrw')?.classList.remove('ciag');if(d.m){const f=e=>{e.stopPropagation();e.preventDefault()};document.addEventListener('click',f,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',f,true),60)}osrD=null});
addEventListener('resize',()=>osrView());
function bldView(){
  const K=S.club;
  return `${buildBox()}<section class="trday span" aria-label="Budżet i materiały">${matBar()}</section>
  <section class="panel span osrh">${osrScene(osrLv,true)}</section>${osrPan()}
  <div class="span trmin">${clHow('Jak działa rozbudowa',`<p class="note">Każdy poziom kosztuje euro z budżetu klubu i materiały oraz wymaga czasu na budowę. Naraz trwa jedna budowa, a budynek nie może mieć wyższego poziomu niż stadion (teraz ${K.st}). Czerwona ramka przy materiale oznacza, że go brakuje.</p><p class="note">Koszt rośnie z kwadratem poziomu i ${BOSS?'ze stawką właściciela':'z Twoją stawką'} w pracy. Skład budowlany podnosi też dzienny limit zakupu materiałów o 10 za poziom.</p><p class="note"><button class="lnk" type="button" data-act="ctab" data-id="mt">Kup materiały</button></p>`)}</div>`;
}
// Finanse: etap rozwoju klubu, skąd i kiedy są pieniądze i materiały, co podnosi wpływy i kiedy kończy się umowa sponsora
const SP_LEN={'Piekarnia Złoty Kłos':14,'Auto-Serwis Tłok':20,'Hurtownia Śruba':30};
function finView(){
  if(!LG||Date.now()-lgAt>300000)lgFetch();if(!MAIL||Date.now()-mailAt>60000)mailFetch();
  const K=S.club,sp=K.sponsor,of=sponsorOffers(),w=wage(),cap=stCap(),att=Math.round(Math.min(cap,K.fans)),lim=Math.round(cap*1.3),b=bld('b'),e=bld('e'),f=bld('f'),g=bld('g');
  const tick=homeInc(),shop=shopInc(),spPay=sp?spNow(sp).pay:0,spWin=sp?spNow(sp).win:0,spMat=sp?+sp.mat||0:0,day0=tick+2*shop+2*spPay,pay=SQUAD.filter(q=>q.signed).reduce((a,q)=>a+(+q.salary||0),0),bal=day0-pay;
  const plm=n=>n===1?'mecz':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'mecze':'meczów',mx=x=>'×'+x.toFixed(2).replace('.',','),when=t=>LGD.format(t*1000)+', '+LGT.format(t*1000);
  const pts=clubPts(),ptsMax=14+Object.keys(BLD).length*BLD_MAX,si=clubStage(),nx=STAGES[si+1];
  const myId=LG&&LG.mine&&LG.mine.r==='o'?LG.mine.id:0,up=myId?(LG.m||[]).concat((LG.cup||[]).filter(x=>x[3]&&x[4])).filter(x=>(x[3]===myId||x[4]===myId)&&x[5]==null).map(x=>({t:x[2],home:x[3]===myId})).sort((a,c)=>a.t-c.t):[],nh=up.find(u=>u.home),spEnd=sp&&up.length>=sp.left?up[sp.left-1]:null;
  const fm=1+Math.min(2,K.fans/20000),lm=1+.1*f,sm=1+.1*si,gw=Math.round((.03*K.fans+40)*(1+.1*b)),gd=Math.round((.01*K.fans+10)*(1+.1*b)),gl=Math.round(.01*K.fans);
  const tr=(a,v,c,cls)=>`<tr class="${cls||''}"><td>${a}</td><td class="num">${v}</td><td>${c}</td></tr>`;
  const spTot=sp?SP_LEN[sp.n]||sp.left:0,spDzis=sp?of.find(o=>o.n===sp.n):null,TH=[1000,5000,10000,20000,40000],nextT=TH.find(t=>K.fans<t),needSt=t=>{for(let l=1;l<=15;l++)if(Math.round(stCap(l)*1.3)>=t)return l;return 15};
  const inc=(K.log||[]).filter(x=>typeof x.m==='string'&&x.m.indexOf('Budżet klubu +')>=0).slice(0,6),ext=o=>o.win?'+'+eurK(o.win)+' za wygraną':o.mat?'+'+fmt(o.mat)+' materiałów po meczu':'bez dodatków';
  return `${buildBox()}<section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic" aria-hidden="true"><img src="img/bank/bank.webp" alt=""></i><div><h2>Budżet klubu</h2><p>osobny od Twoich euro</p></div></div>
    <div class="kst jobn gwn">${clSt(eurK(K.budget),'W kasie')}${clSt((bal<0?'−':'+')+eurK(Math.abs(bal)),'Bilans dnia')}${clSt(eurK(K.lastInc||0),'Ostatni mecz dał')}${bal<0?clSt(Math.floor(K.budget/-bal)+' dni','Budżet wystarczy na'):pay?clSt('−'+eurK(pay),'Pensje dziennie'):clSt(eurK(tick),'Bilety z meczu u siebie')}</div>
    <form class="jobf" id="donform"><div class="jobe"><label for="f-don">Wpłać</label><input id="f-don" type="number" min="1" max="${Math.floor(S.eur)}" step="1" inputmode="numeric" placeholder="euro"><button class="btn" type="submit">Wpłać do klubu</button></div></form><p class="tdn">Masz ${fmt(S.eur)} €. Wpłaty nie da się cofnąć.</p></div></section>
  <section class="panel jobx"><h2>Sponsor</h2><div class="in">${sp?`<div class="jobh"><div><h3>${esc(sp.n)}</h3><p>${eurK(spPay)} po każdym meczu</p></div></div><div class="bar"><i style="width:${(spTot-sp.left)/spTot*100}%"></i></div><p class="tdn">${ext(sp)[0]==='+'?ext(sp)+'. ':''}Jeszcze <b>${sp.left} ${plm(sp.left)}</b>${spEnd?', do '+when(spEnd.t):''}.</p>${spDzis&&spDzis.pay>sp.pay?`<p class="tdn">Dziś ta firma dałaby ${eurK(spDzis.pay)} za mecz.</p>`:''}`:'<p class="tdn"><b>Brak umowy.</b> Wybierz jedną z trzech ofert.</p>'}<div class="kst gwd">${clSt(mx(fm*lm*sm),'Mnożnik ofert')}${clSt(nextT?fmt(nextT):'komplet','Następny próg kibiców')}</div></div></section>
  <div class="span trmin">${sp?'':`<div class="dgrid clm3">${of.map((o,i)=>`<div class="dcard clc"><h3>${esc(o.n)}<span>${o.left} meczów</span></h3><div class="mknf"><div><b class="num">${eurK(o.pay)}</b><em>po każdym meczu</em><span>${ext(o)}</span><span>razem co najmniej ${eurK(o.pay*o.left)}</span></div></div><div class="dfoot"><button type="button" class="skbt" data-act="signSp" data-id="${i}" aria-label="Podpisz: ${esc(o.n)}">Podpisz</button></div></div>`).join('')}</div>`}
  <section class="trday clg"><div class="tdh"><b>Rozwój klubu</b><span>etap ${si+1} z ${STAGES.length}, ${STAGE_N[si]}</span></div><div class="bar"><i style="width:${pts/ptsMax*100}%"></i></div><p class="tdn">${nx!=null?`Do kolejnego etapu brakuje <b>${nx-pts}</b> poziomów stadionu i budynków. Dostaniesz ${50*(si+1)} materiałów i o 10% wyższe oferty sponsorów.`:'Klub osiągnął najwyższy etap.'}</p></section>
  <section class="trday clg"><div class="tdh"><b>Wpływy i wydatki</b></div><table class="drk"><thead><tr><th>Skąd</th><th>Kiedy</th><th>Kwota</th></tr></thead><tbody>${[['Bilety','po meczu u siebie'+(nh?', najbliższy '+when(nh.t):''),eurK(tick)],['Sklep kibica','po każdym meczu ligi i pucharu',eurK(shop)],['Sponsor',sp?'po każdym meczu':'brak umowy',sp?eurK(spPay):'0 €'],...(spWin?[['Premia sponsora','po wygranej',eurK(spWin)]]:[]),...(pay?[['Pensje zawodników','raz dziennie','−'+eurK(pay)]]:[])].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td class="num"><b>${r[2]}</b></td></tr>`).join('')}</tbody></table></section>
  ${inc.length?`<section class="trday clg"><div class="tdh"><b>Ostatnie wpływy</b></div><table class="drk"><tbody>${inc.map(x=>`<tr><td class="num">${new Date(x.t).toLocaleString('pl-PL',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</td><td>${esc(x.m)}</td></tr>`).join('')}</tbody></table></section>`:''}
  ${clHow('Jak działają finanse',`<p class="note">Z budżetu opłacasz stadion, budynki, materiały, trening kadry i transfery. Pieniądze i materiały trafiają do klubu około 20 minut po rozpoczęciu meczu. Liga gra dwa mecze dziennie: jeden u siebie i jeden na wyjeździe.</p><p class="note">Oferty sponsorów rosną z kibicami (teraz ${mx(fm)}, najwięcej ×3,00 przy 40.000), lożami biznesowymi (${mx(lm)}, najwięcej ×2,00) i etapem klubu (${mx(sm)}, najwięcej ×1,40). Kwoty zapisują się w dniu podpisania. W trakcie umowy podnoszą je tylko loże, więc przy szybkim rozwoju lepiej brać krótsze.</p><p class="note"><b>Zadania od sponsora</b> to największy zarobek klubu: codziennie za dwa rozegrane mecze i za wygraną. Odbierasz je w Przeglądzie albo w Zarządzie, ale tylko z podpisaną umową.</p>`)}</div>`;
}
// Poczta: wiadomości od gry (kontrakty, pensje, wyniki) i od innych graczy. Treść wiadomości graczy zawsze przechodzi przez esc().
let CLUBX={},clubGo=false;const IMG_RE=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/;
// Herby wgrane przez graczy. Jedno źródło dla całej gry: baza co 2 minuty podaje listę ze skrótami, pobieramy tylko nowe i zmienione (club_crests).
// Każdy herb przechodzi przez crFit: usuwa jednolite tło, przycina puste brzegi i wpisuje w kwadrat, więc w każdym miejscu wygląda tak samo.
let CRS={},CRN={},crsAt=0,crsBusy=false;
function crsMap(){CRN={};for(const k in CRS)CRN[CRS[k].n]=CRS[k].u}
try{const o=JSON.parse(localStorage.getItem('jd-crs')||'null');if(o&&o.v===1&&o.m)for(const k in o.m){const x=o.m[k];if(x&&typeof x.n==='string'&&typeof x.h==='string'&&IMG_RE.test(x.u))CRS[k]=x}crsMap()}catch(e){}
function crBox(c){const x=c.getContext('2d',{willReadFrequently:true}),W=c.width,H=c.height,D=x.getImageData(0,0,W,H).data;let a=W,b=H,r=-1,d=-1;for(let y=0;y<H;y++)for(let i=0;i<W;i++)if(D[(y*W+i)*4+3]>24){if(i<a)a=i;if(i>r)r=i;if(y<b)b=y;if(y>d)d=y}return r<0?null:[a,b,r-a+1,d-b+1]}
// Tło: od krawędzi obrazka wchodzimy po pikselach o prawie tym samym kolorze co sąsiad. Wynik bierzemy tylko wtedy, gdy zostaje jeden wyraźny herb z dala od brzegów.
function crBg(c){
  const x=c.getContext('2d',{willReadFrequently:true}),W=c.width,H=c.height,I=x.getImageData(0,0,W,H),D=I.data,N=W*H,E=[];
  for(let i=0;i<W;i++)E.push(i,(H-1)*W+i);for(let y=1;y<H-1;y++)E.push(y*W,y*W+W-1);
  if(E.filter(q=>D[q*4+3]<40).length>E.length*.15)return;
  const grow=T=>{const G=new Uint8Array(N),Q=new Int32Array(N);let h=0,t=0;for(const q of E)if(!G[q]){G[q]=1;Q[t++]=q}
    while(h<t){const q=Q[h++],i=q%W,p=q*4;for(const n of [i?q-1:-1,i<W-1?q+1:-1,q-W,q+W]){if(n<0||n>=N||G[n])continue;const m=n*4;if(Math.abs(D[m]-D[p])<=T&&Math.abs(D[m+1]-D[p+1])<=T&&Math.abs(D[m+2]-D[p+2])<=T){G[n]=1;Q[t++]=n}}}
    // części, które zostały: największa to herb, drobne resztki tła odpadają
    const L=new Int32Array(N),A=[0];let k=0;for(let q0=0;q0<N;q0++){if(G[q0]||L[q0])continue;k++;let a=0;h=0;t=0;Q[t++]=q0;L[q0]=k;while(h<t){const q=Q[h++],i=q%W;a++;for(const n of [i?q-1:-1,i<W-1?q+1:-1,q-W,q+W])if(n>=0&&n<N&&!G[n]&&!L[n]){L[n]=k;Q[t++]=n}}A.push(a)}
    const mx=Math.max(0,...A);if(!k)return null;const keep=q=>L[q]&&A[L[q]]>=mx*.03;let on=0;for(let q=0;q<N;q++)if(keep(q))on++;
    return {f:1-on/N,mx:mx/N,rest:on-mx,keep}};
  for(const T of [7,11,16,22]){const g=grow(T);if(!g||g.f<.12||g.f>.88||g.mx<.1||g.rest>g.mx*N*.12)continue;
    for(let q=0;q<N;q++)if(!g.keep(q))D[q*4+3]=0;
    const O=new Uint8Array(N);for(let q=0;q<N;q++)O[q]=D[q*4+3]?1:0;for(let q=0;q<N;q++){if(!O[q])continue;const i=q%W;let z=0;if(!i||!O[q-1])z++;if(i===W-1||!O[q+1])z++;if(q<W||!O[q-W])z++;if(q>=N-W||!O[q+W])z++;if(z)D[q*4+3]=z>1?90:170}
    x.putImageData(I,0,0);return}
}
function crFit(im){
  const w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height;if(!w0||!h0)return null;const k0=Math.min(1,320/Math.max(w0,h0)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w0*k0));c.height=Math.max(1,Math.round(h0*k0));
  const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);crBg(c);
  const b=crBox(c)||[0,0,c.width,c.height],N=160,k=(N-2)/Math.max(b[2],b[3]),w=b[2]*k,h=b[3]*k,o=document.createElement('canvas');o.width=o.height=N;const y=o.getContext('2d');y.imageSmoothingQuality='high';
  y.drawImage(c,b[0],b[1],b[2],b[3],(N-w)/2,(N-h)/2,w,h);let d=o.toDataURL('image/webp',.9);if(!/^data:image\/webp/.test(d))d=o.toDataURL('image/png');return IMG_RE.test(d)?d:null;
}
function crLoad(u){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u})}
async function crsLoad(){
  if(crsBusy||!S||typeof sb==='undefined'||!sb||!sb.rpc)return;crsBusy=true;crsAt=Date.now();
  try{const have={};for(const k in CRS)have[k]=CRS[k].h;const r=await sb.rpc('club_crests',{p_have:have}),d=r&&!r.error&&r.data;if(!d||!Array.isArray(d.l))return;
    const M={};let ch=false;for(const x of d.l){const id=+x[0],n=String(x[1]),h=String(x[2]),o=CRS[id],raw=d.d&&d.d[id];
      if(typeof raw==='string'&&IMG_RE.test(raw)){const im=await crLoad(raw),u=im&&crFit(im);M[id]={h,n,u:u||raw};ch=true}else if(o){if(o.n!==n)ch=true;M[id]={...o,n}}}
    if(Object.keys(CRS).some(k=>!M[k]))ch=true;if(!ch)return;CRS=M;crsMap();
    try{const t=JSON.stringify({v:1,m:CRS});if(t.length<1500000)localStorage.setItem('jd-crs',t)}catch(e){}
    if(S&&!typing()&&!(tab==='mecz'&&S.match&&!S.match.done))render();
  }catch(e){}finally{crsBusy=false}
}
setInterval(()=>{if(S&&!document.hidden&&Date.now()-crsAt>120000)crsLoad()},4000);
// Wgrywanie: obraz z komputera od razu dopasowany tym samym automatem
function crestPick(){const i=document.createElement('input');i.type='file';i.accept='image/png,image/jpeg,image/webp';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;const l=URL.createObjectURL(f),im=await crLoad(l),d=im&&crFit(im);URL.revokeObjectURL(l);if(!d)return showToast('Nie udało się wczytać obrazu.');if(d.length>90000)return showToast('Ten obraz jest zbyt szczegółowy. Wybierz prostszy herb.');if(await srv('api','crest',{text:d,lg:lgSel}))crsLoad()};i.click()}
function clubCrest(c){const o=CRS[c.id];if(o)return crImg(o.u,1);const X=CLUBX[c.id];return X&&typeof X.crest==='string'&&IMG_RE.test(X.crest)?crImg(X.crest,1):crest(c.n,1)}
let SUS=null;
let PID=0,MAIL=null,ME=null,SQUAD=[],REPORTS=null,mailAt=0,mailTry=0,mailTo='',topSel='';
function mailSeen(){try{return +localStorage.getItem('jd-mail-seen')||0}catch(e){return 0}}
function mailUnread(){const s0=mailSeen();return (MAIL||[]).filter(m=>m.id>s0).length}
function mailFetch(){if(Date.now()-mailTry<15000)return;mailTry=Date.now();setTimeout(()=>srv('api','mail',{lg:lgSel}),0)}
// Klub, zakładka Zawodnicy: skład na boisku, kontrakty graczy z ofertą pensji i podania. Widełki oferty: od połowy um zawodnika do dwukrotności.
// Klub, zakładka Zarząd: wizytówka klubu, czyli opis i własny herb widoczne dla wszystkich w profilu klubu
// Zarząd klubu: u góry wizytówka i opis, pod nimi kafle spraw, których nie ma w innych zakładkach (odnowa, pauzy, zadania sponsora, nazwa, odejście).
// Prośby o dołączenie do mojego klubu i gracz, który już w nim gra: zakładka Klub, Prośby
function clMine(){const m=LG&&LG.mine;if(!m||(m.r!=='o'&&!m.a))return null;const D=LG.lg===m.lg?LG:(LGMEM[m.lg]||{}).d,c=D&&Array.isArray(D.clubs)?D.clubs.find(x=>x.id===m.id):null;return c?{c,lg:m.lg,ap:Array.isArray(c.ap)?c.ap:[]}:null}
function clApps(){const A=clMine();return A&&A.ap.length?A:null}
function clAppView(){
  if(!LG||Date.now()-lgAt>60000)lgFetch();const A=clMine();if(!A&&LGX)return '<section class="trday span"><p class="tdn">Klub poza ligą nie przyjmuje graczy.</p></section>';if(!A){ensureMyLg();return '<section class="trday span"><p class="tdn">Wczytuję prośby.</p></section>'}
  const c=A.c,as=isAsst(),mem=(c.pl||[]).filter(q=>!q.own),full=mem.length>=CLUB_GUESTS,b=(op,n,t,p)=>`<button class="tdb${p?'':' gh'}" type="button" data-act="clapp" data-id="${op}|${esc(n)}">${t}</button>`,
    row=(a,btn)=>`<div class="cpap"><div><b><button class="lnk" type="button" data-act="gracz" data-id="${esc(a.n)}">${esc(a.n)}</button></b><span>${POS[a.pos]?POS[a.pos].n:'pozycja nieznana'}, potencjał ${fmt(+a.pot||0)}</span></div>${btn}</div>`;
  return `<section class="panel span clapb"><div class="in"><div class="tdh"><b>Prośby o dołączenie</b><span class="num">${A.ap.length||''}</span></div>${A.ap.map(a=>row(a,(full?'<span class="mkwhy">brak miejsca</span>':b('accept',a.n,'Przyjmij',1))+b('reject',a.n,'Odrzuć'))).join('')}<p class="tdn">${!A.ap.length&&as&&full?'Nikt teraz nie czeka na decyzję. W klubie jest komplet, więc nowe prośby nie przychodzą.':!A.ap.length?'Nikt teraz nie czeka na decyzję. Gdy ktoś poprosi o dołączenie, dostaniesz powiadomienie, a prośba pojawi się tutaj.':full?'W klubie jest komplet: właściciel i dwóch graczy. Żeby przyjąć kogoś innego, najpierw trzeba kogoś zwolnić.':`${clFree(mem.length)===1?'Możesz przyjąć jeszcze jednego gracza':'Możesz przyjąć dwóch graczy'}. Każdy zajmie w kadrze miejsce zawodnika komputera ze swojej pozycji.`}</p></div></section>
  <section class="panel span clapb"><div class="in"><div class="tdh"><b>${as?'Gra w klubie':'Gra w Twoim klubie'}</b><span class="num">${mem.length} z ${CLUB_GUESTS}</span></div>${mem.map(a=>row(a,as&&a.n===S.name?'<span class="mkwhy">to Ty</span>':`<button class="tdb gh" type="button" data-act="mailto" data-id="${esc(a.n)}">Napisz</button>`+b('kick',a.n,'Zwolnij'))).join('')}${mem.length<CLUB_GUESTS?`<p class="tdn">Klub ma ${clFreeT(mem.length)}. Inni znajdą go na liście „Dołącz do klubu”.</p>`:''}</div></section>`}
// Asystent: rolę daje i odbiera właściciel. Dostaje ją tylko gracz, który gra w tym klubie, nigdy zawodnik komputera.
function asstBox(){
  const A=clMine();if(!A){ensureMyLg();return ''}const M=(A.c.pl||[]).filter(x=>!x.own),m=M[0],sq=x=>SQUAD.find(q=>!q.self&&q.n===x.n),cur=M.find(x=>{const q=sq(x);return q&&q.as});
  if(M.some(x=>!sq(x))&&Date.now()-mailAt>15000)mailFetch();
  return `<section class="panel span clapb"><div class="in"><div class="tdh"><b>Asystent</b><span>${cur?esc(cur.n):m?'nikt':''}</span></div>${M.map(x=>{const q=sq(x),on=x===cur;return `<div class="cpap"><div><b>${on?esc(x.n)+' jest Twoim asystentem':'Daj rolę graczowi '+esc(x.n)}</b><span>${on?'Zmiany i wydatki asystenta zobaczysz w wydarzeniach klubu, a o decyzjach w sprawie graczy dostaniesz powiadomienie.':cur?'Asystent jest jeden, więc '+esc(cur.n)+' straci tę rolę.':'Rolę odbierzesz w każdej chwili.'}</span></div>${q?`<button class="tdb${on||cur?' gh':''}" type="button" data-act="asst" data-id="${on?0:1}|${esc(x.n)}">${on?'Odbierz rolę':'Zrób asystentem'}</button>`:'<span class="mkwhy">wczytuję</span>'}</div>`}).join('')}
  <p class="tdn">Asystent ustawia skład i taktykę, robi zmiany w trakcie meczu, umawia sparingi, a także przyjmuje i zwalnia graczy. Może też rozbudowywać stadion i budynki, kupować materiały, trenować kadrę i wysłać ją na obóz, <b>za pieniądze z budżetu klubu</b>. Nie ma dostępu do sponsora, transferów, nazwy ani herbu.${m?'':' Asystentem może być tylko prawdziwy gracz, który gra w Twoim klubie. Najpierw przyjmij kogoś do drużyny.'}</p>${m?'':'<div class="ptgo"><button class="tdb gh" type="button" data-act="ctab" data-id="pr">Zobacz prośby</button></div>'}</div></section>`}
function mgrBoard(){
  ensureTrain();if(!LG||Date.now()-lgAt>300000)lgFetch();
  const K=S.club,c=xiClub(),T=c&&c.tm,B=(T&&T.ban)||[],done=S.day.spc||[],m=LG&&LG.mine&&LG.mine.r==='o'?LG.mine:null;
  if(m){const X=CLUBX[m.id];if((!X||Date.now()-X.at>120000)&&(!X||Date.now()-(X.ld||0)>15000)){CLUBX[m.id]={...(X||{}),ld:Date.now(),at:X?X.at:0};setTimeout(()=>srv('api','clubinfo',{club:m.id,lg:lgSel}),0)}}
  const X=m&&CLUBX[m.id],has=X&&typeof X.crest==='string'&&IMG_RE.test(X.crest),W=b=>b.w==='k'?'kontuzja, jeszcze '+(+b.l>1?(+b.l===2?'2 mecze':'3 mecze'):'1 mecz'):b.w==='r'?'czerwona kartka':'czwarta żółta kartka';
  const card=(o)=>`<div class="dcard clc${o.off?' off':''}"><h3>${o.t}${o.tag?`<span>${o.tag}</span>`:''}</h3><div class="mknf">${o.img?`<i class="jobic" aria-hidden="true"><img src="img/${o.img}.webp" alt="" loading="lazy"></i>`:''}<div>${o.v!=null?`<b class="num">${o.v}</b>`:''}${o.em?`<em>${o.em}</em>`:''}<span>${o.d}</span></div></div>${o.f||`<div class="dfoot">${o.act}</div>`}</div>`;
  const fl=Math.max(0,2-(S.day.fb||0)),fc=mgrCost(3000),rc=mgrCost(5000);
  return `<section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic clcr" aria-hidden="true">${m?clubCrest({id:m.id,n:K.name}):crest(K.name,1)}</i><div><h2${nmL(K.name)}>${esc(K.name)}</h2><p>${MYN?esc(LGN[MYN.lg]||'')+(MYN.place?' · '+MYN.place+'. miejsce':''):'właściciel: '+esc(S.name)}</p></div></div>
    <div class="kst jobn">${clSt(eurK(K.budget),'Budżet klubu')}${clSt(K.zg+'%','Zgranie drużyny')}${clSt(K.st,'Poziom stadionu')}${clSt(K.sponsor?K.sponsor.left:'brak',K.sponsor?'Mecze do końca umowy':'Sponsora')}</div>
    <div class="ptgo"><button class="tdb" type="button" data-act="crestpick">Wgraj herb</button>${has?'<button class="tdb gh" type="button" data-act="lgapi" data-id="crest||">Usuń herb</button>':''}${m?`<button class="tdb gh" type="button" data-act="lgclub" data-id="${m.id}">Zobacz profil klubu</button>`:''}</div>
    ${has?'':`<div class="clhu" role="group" aria-label="Kolor herbu"><span>Kolor herbu</span>${HUES.map(x=>`<button type="button" data-act="hue" data-id="${x}" aria-pressed="${K.hue===x}" aria-label="Kolor ${x}" style="background:hsl(${x} 55% 34%)"></button>`).join('')}</div>`}</div></section>
  <section class="panel jobx"><h2>Opis klubu</h2><div class="in">${m?`<form class="cldf" id="descform"><textarea id="f-desc" maxlength="500" rows="5" aria-label="Opis klubu, do 500 znaków" placeholder="Napisz, jakich zawodników szukasz i jakie macie cele.">${esc(X&&X.descr?X.descr:'')}</textarea><button class="tdb" type="submit">Zapisz opis</button></form><p class="tdn">Widzą go wszyscy w profilu klubu.</p>`:'<p class="tdn">Opis ustawisz, gdy klub wejdzie do ligi. Zwykle trwa to do kilku minut.</p>'}</div></section>
  ${m?asstBox():''}
  <div class="span trmin"><div class="dgrid">
  ${card({t:'Odnowa biologiczna',tag:'dziś '+fl+' z 2',img:'trening/um/kondycja',v:form()+'%',em:'Twoja forma',d:'odnowa daje +10%',off:!fl||form()>=100||K.budget<fc,act:!fl?'<span class="mkwhy">wykorzystana na dziś</span>':form()>=100?'<span class="mkwhy">masz pełną formę</span>':K.budget<fc?`<span class="mkwhy">brakuje ${eurK(fc-K.budget)}</span><span>${eurK(fc)}</span>`:`<button type="button" class="skbt" data-act="fboost">Zregeneruj</button><span>${eurK(fc)}</span>`})}
  ${SPT.map((q,i)=>{const ok=K.sponsor&&q.v()>=q.t,got=done.includes(q.id);return card({t:q.n,tag:'od sponsora',img:i?'praca/16':'praca/23',v:Math.min(q.t,q.v())+' z '+q.t,d:'liczą się mecze ligi i pucharu',off:!ok&&!got,act:got?'<span class="dok">odebrane</span>':ok?`<button type="button" class="skbt" data-act="spt" data-id="${q.id}">Odbierz</button><span>${eurK(mgrCost(q.x))}</span>`:`<span class="mkwhy">${K.sponsor?'nagroda dla klubu':'najpierw podpisz umowę'}</span><span>${eurK(mgrCost(q.x))}</span>`})}).join('')}
  ${card({t:'Kontuzje i pauzy',img:'praca/05',v:B.length||'0',em:B.length===1?'zawodnik pauzuje':'zawodników pauzuje',d:B.length?B.map(b=>esc(b.n||'gracz')+': '+W(b)).join(', '):'wszyscy mogą grać',act:'<button type="button" class="skx" data-act="ctab" data-id="sk">Skład</button>'})}
  ${card({t:'Nazwa klubu',tag:eurK(rc),d:'od 3 do 24 znaków, płaci budżet klubu',f:`<form class="dfoot clrn" id="renform"><input id="f-ren" maxlength="24" required aria-label="Nowa nazwa klubu" placeholder="${esc(K.name)}"><button class="skbt" type="submit">Zmień</button></form>`})}
  ${card({t:'Odejście z klubu',d:askLeave?'Na pewno? Oddajesz klub razem z budżetem. Przejmie go gracz z Twojej drużyny, który ostatnio grał, a gdy takiego nie ma, komputer.':'oddajesz klub razem z budżetem, potem możesz przejąć inny',act:askLeave?'<button type="button" class="skx" data-act="leaveNo">Zostaję</button><button type="button" class="skx cldg" data-act="leaveYes">Odchodzę</button>':'<button type="button" class="skx" data-act="mgrLeave">Odejdź z klubu</button>'})}</div>
  ${clHow('Jak działa zarząd','<p class="note">Zgranie rośnie tylko przez granie: o 1 po każdym meczu ligi, pucharu i po sparingu. Przy zerowym drużyna gra na 80% siły, przy pełnym na 100%.</p><p class="note">Kontuzja wyłącza zawodnika na 1–3 mecze ligowe, czerwona kartka i czwarta żółta na jeden. Zadania od sponsora są codziennie nowe. Własny herb wgrasz jako PNG, JPG albo WebP, gra zmniejszy go do 128 pikseli.</p>')}</div>`;
}
// Ilu graczy poza właścicielem mieści klub. Ten sam limit pilnuje baza (player_api, v_max).
// Miejsca dla graczy obok właściciela; ten sam limit ma baza (player_api, v_max)
const CLUB_GUESTS=2,clFree=n=>Math.max(0,CLUB_GUESTS-(+n||0)),clFreeT=n=>{const f=clFree(n);return f?(f===1?'1 wolne miejsce':f+' wolne miejsca')+' z '+CLUB_GUESTS:'brak wolnych miejsc'};
function klubN(n){return n+' '+(n===1?'klub':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'kluby':'klubów')}
// Poczta: foldery wiadomości między graczami (odebrane, wysłane, spam, kosz), tworzenie wiadomości i osobno powiadomienia z gry
let PM=null,mailBox='in',pmSeenAt=0;const pmFresh=new Set();
function vPoczta(){
  if(!MAIL||Date.now()-mailAt>60000)mailFetch();
  const un=PM?+PM.unread||0:0,sysNew=mailBox==='sys'?0:mailUnread(),cnt=k=>PM&&PM[k]?PM[k].length:0;
  if(mailBox==='sys'){const s0=mailSeen();if(MAIL&&MAIL.length&&MAIL[0].id>s0)try{localStorage.setItem('jd-mail-seen',MAIL[0].id)}catch(e){}}
  // otwarcie odebranych oznacza wiadomości jako przeczytane na serwerze; na ekranie zostają wyróżnione do wyjścia z folderu
  if(mailBox==='in'&&PM&&un>0){PM.in.forEach(m=>{if(!m[4])pmFresh.add(m[0])});if(Date.now()-pmSeenAt>8000){pmSeenAt=Date.now();setTimeout(()=>srv('api','del',{pm:'seen',lg:lgSel}),0)}}
  const F=[['in','Odebrane','Odebrane',un],['out','Wysłane','Wysłane',0],['sys','Powiadomienia','Info',sysNew],['spam','Spam','Spam',0],['trash','Kosz','Kosz',0]];
  const tabs=`<div class="jobbar pmbr"><div></div><nav class="toptabs ptt5" aria-label="Poczta">${F.map(f=>`<button type="button" data-act="mailbox" data-id="${f[0]}" aria-pressed="${mailBox===f[0]}"><span class="lbf">${f[1]}</span><span class="lbs">${f[2]}</span>${f[3]?'<i class="trdot" role="img" aria-label="nowe"></i>':''}</button>`).join('')}</nav><button class="tdb" type="button" data-act="mailbox" data-id="new" aria-pressed="${mailBox==='new'}">Napisz wiadomość</button></div>`;
  const act=(k,id,box,txt)=>`<button class="lnk" type="button" data-act="pmdo" data-id="${k}|${id}|${box||''}">${txt}</button>`,when=t=>`${LGD.format(t)}, ${LGT.format(t)}`;
  const row=(m,box)=>{const inb=m[5]==='i',nm=esc(m[1]),who=`<button class="lnk" type="button" data-act="gracz" data-id="${nm}"><b>${nm}</b></button>`,
    a=box==='in'?[`<button class="lnk" type="button" data-act="mailto" data-id="${nm}">Odpowiedz</button>`,act('move',m[0],'s','Do spamu'),act('move',m[0],'t','Do kosza'),act('report',m[0],'','Zgłoś')]
     :box==='spam'?[act('move',m[0],'i','To nie spam'),act('move',m[0],'t','Do kosza'),`<button class="lnk" type="button" data-act="lgapi" data-id="block||${nm}">Zablokuj nadawcę</button>`,act('report',m[0],'','Zgłoś')]
     :box==='out'?[`<button class="lnk" type="button" data-act="mailto" data-id="${nm}">Napisz ponownie</button>`,act('move',m[0],'t','Do kosza')]
     :[act('move',m[0],'i','Przywróć'),act('del',m[0],'','Usuń na zawsze')];
    return `<div class="pmr${box==='in'&&(!m[4]||pmFresh.has(m[0]))?' new':''}"><div class="pmh"><span>${inb?'Od':'Do'}: ${who}</span><time>${when(m[3])}</time></div><p>${esc(m[2])}</p><div class="pma">${a.join('')}</div></div>`};
  const list=(k,empty)=>!PM?'<p class="tdn">Wczytuję pocztę.</p>':PM[k]&&PM[k].length?`<div class="pml pml2">${PM[k].map(m=>row(m,k)).join('')}</div>`:`<p class="tdn">${empty}</p>`,box=(t,n,h)=>`<section class="trday"><div class="tdh"><b>${t}</b><span class="num">${n}</span></div>${h}</section>`;
  let body;
  if(mailBox==='new')body=box('Nowa wiadomość',PID?'Twoje ID: '+PID:'',`<form class="msgf" id="mailform"><label for="f-mto">Do kogo: nazwisko gracza albo ID</label><input id="f-mto" type="text" maxlength="24" value="${esc(mailTo)}" autocomplete="off" required><label for="f-mtx">Treść, do 300 znaków</label><textarea id="f-mtx" maxlength="300" rows="6" required></textarea><button class="tdb" type="submit">Wyślij</button></form><p class="tdn">Najwyżej 20 wiadomości na dobę, bez linków. Nie podawaj haseł ani danych osobowych.</p>`)
    +(PM&&PM.blocked&&PM.blocked.length?box('Zablokowani nadawcy',PM.blocked.length,`<div class="cpr">${PM.blocked.map(n=>`<div><b>${esc(n)}</b><button class="lnk" type="button" data-act="lgapi" data-id="unblock||${esc(n)}">Odblokuj</button></div>`).join('')}</div>`):'');
  else if(mailBox==='out')body=box('Wysłane',cnt('out')||'',list('out','Nie wysłałeś jeszcze żadnej wiadomości.'));
  else if(mailBox==='spam')body=box('Spam',cnt('spam')||'',list('spam','Spam jest pusty. Trafiają tu wiadomości, które oznaczysz jako spam albo zgłosisz.'));
  else if(mailBox==='trash')body=box('Kosz',cnt('trash')||'',list('trash','Kosz jest pusty.')+(cnt('trash')?'<div class="ptgo"><button class="tdb gh" type="button" data-act="pmdo" data-id="empty||">Opróżnij kosz</button></div><p class="tdn">Usunięta wiadomość znika u Ciebie na stałe. Druga strona ma nadal swoją kopię.</p>':''));
  else if(mailBox==='sys'){const s0=mailSeen(),ev=(MAIL||[]).filter(m=>m.k!=='msg').map(m=>`<li class="${m.k==='win'||m.k==='loss'?m.k:''}${m.id>s0?' new':''}"><time>${when(m.at)}</time><span>${esc(m.t||'')}</span><button class="lnk" type="button" data-act="lgapi" data-id="del|${m.id}|">Usuń</button></li>`).join('');
    body=box('Powiadomienia',MAIL&&MAIL.length?MAIL.length:'',!MAIL?'<p class="tdn">Wczytuję powiadomienia.</p>':ev?`<ul class="pmsy">${ev}</ul>`:'<p class="tdn">Nie ma powiadomień. Trafią tu wyniki meczów, nagrody i sprawy klubu.</p>')+(REPORTS?box('Zgłoszone wiadomości',REPORTS.length||'',REPORTS.length?`<ul class="pmsy">${REPORTS.map(x=>`<li><time>${when(x.at)}</time><span><b>${esc(x.from||'')}</b> do <b>${esc(x.to||'')}</b>: ${esc(x.t||'')}</span></li>`).join('')}</ul>`:'<p class="tdn">Nikt nie zgłosił żadnej wiadomości. Tę listę widzi tylko administrator.</p>'):'')}
  else body=box('Odebrane',cnt('in')||'',list('in','Nie masz wiadomości od graczy. Napiszesz do kogoś przyciskiem u góry albo w profilu zawodnika.'));
  return `<div class="trv3 jobv">${tabs}${body}</div>`;
}
// Czat ogólny. Wpisy czytamy prosto z bazy (co kilka sekund, gdy zakładka jest otwarta), wysyłamy przez serwer gry, który pilnuje minuty przerwy.
let CHAT=null,chatAt=0,chatSent=0;
// Zakładki czatu: każda pokazuje tylko swoje wpisy.
// Liczba przy zakładce i przy ikonie czatu to nowe wpisy innych graczy od ostatniej wizyty (numer ostatniego wpisu trzyma przeglądarka).
const CHROOM=[['o','Pogaduchy','Pogaduchy','Napisz do wszystkich','Pogaduchy','Rozmowy o wszystkim.'],['k','Szukam klubu','Kluby','Szukasz klubu, graczy albo sparingu? Napisz','Szukam klubu','Szukasz klubu, graczy do drużyny albo rywala na sparing? Napisz tutaj.'],['p','Pomoc','Pomoc','Zadaj pytanie o grę','Pomoc','Pytania o grę i zgłaszanie błędów.'],['z','Zasady','Zasady','','Zasady czatu','']],CHIDS=['o','k','p'];
let chRoom='o',CHTOP=[],chTopAt=0,chSeen=null;
try{const x=localStorage.getItem('jd-chr');if(CHROOM.some(c=>c[0]===x&&x!=='z'))chRoom=x;chSeen=JSON.parse(localStorage.getItem('jd-chs')||'null')}catch(e){}
function chMax(L,all){const v={...(chSeen||{})};for(const m of L)if(m.room&&(all||m.room===chRoom)&&!(v[m.room]>=+m.id))v[m.room]=+m.id;const t=JSON.stringify(v);if(chSeen&&t===JSON.stringify(chSeen))return;chSeen=v;try{localStorage.setItem('jd-chs',t)}catch(e){}}
function chSee(){if(tab==='czat'&&chRoom!=='z')chMax([...CHTOP,...(CHAT||[])])}
function chNew(r){return chSeen?CHTOP.filter(m=>!(PID&&+m.pid===+PID)&&+m.id>(+chSeen[m.room]||0)&&(r?m.room===r:CHIDS.includes(m.room))).length:0}
function chDots(){for(const b of document.querySelectorAll('.chrm button')){const n=chNew(b.dataset.id),t=b.querySelector('i');if(t){t.hidden=!n;t.textContent=n>9?'9+':n}}const c=$('#chatb');if(c){const n=chNew();c.hidden=!n;c.textContent=n>9?'9+':n;if(c.parentNode&&c.parentNode.classList)c.parentNode.classList.toggle('hasn',!!n)}}
function chTop(){if(typeof sb==='undefined'||!sb||!sb.from)return;chTopAt=Date.now();sb.from('chat').select('id,room,pid').order('id',{ascending:false}).limit(40).then(r=>{if(!r||r.error||!Array.isArray(r.data))return;CHTOP=r.data;if(!chSeen)chMax(CHTOP,1);chSee();chDots();},()=>{})}
setInterval(()=>{if(S&&PID&&!document.hidden&&Date.now()-chTopAt>120000)chTop()},5000);
// Ile sekund zostało do następnej wiadomości: liczone od własnego ostatniego wpisu na czacie albo od chwili wysłania
// Filtr czatu po stronie przeglądarki: ta sama lista rdzeni co w bazie (funkcja chat_bad). Ostrzega od razu przy pisaniu; rozstrzyga zawsze serwer.
const CHAT_BAD=/(kurw|kurew|kurv|qrw|kurla(?![a-z])|huj|jeb|pierd|pizd|cwel|kutas|fiut|(?<![a-z])cip(a|e|ie|y|o|ka|ki|ke|ek|sk)|dziwk|zdzir|(?<![a-z])suk(a|i|o|e|ami|om)(?![a-z])|szmato(?![a-z])|szmaciar|(?<![a-z])dup(a|e|y|ie|ek|ka|ki|sko|ska|cia|ku)(?![a-z])|gowno|gowna|gownie|gownem|gowien|gowniar|gownian|(?<![a-z])(za|wy|po|o|ob|na)?sra(c|m|sz|j|l|la|li|ny|na|cz|ka)(?![a-z])|(?<![a-z])(wy|po|za|prze|roz)?rucha(c|m|sz|l|la|li|ny|nie|j)(?![a-z])|lachociag|obciaga|porno|sperm|penis|debil|kretyn|idiot|imbecyl|(?<![a-z])pedal(y|e|a|em|ow|om|ami|ek|ki|sk[a-z]*)?(?![a-z])|(?<![a-z])ciot(a|y|o|e)(?![a-z])|czarnuch|ciapat|(?<![a-z])zyd|hitler|heil|(?<![a-z])jude|pedofil|gwalc|zabije cie|zabij sie|powies sie|zdychaj|zdechnij|fuck|(?<![a-z])shit|shit(?![a-z])|bitch|cunt|(?<![a-z])dick|ashole|asshole|motherf|whore|(?<![a-z])slut|bastard|fagot|faggot|retard|nigg|(?<![a-z])niga(?![a-z])|(?<![a-z])nigas(?![a-z])|pusy(?![a-z])|pussy|wank)/,CHAT_MASK=/(k[*#]+rw|ku[*#]+w|k[*#]{2,}a(?![a-z])|ch[*#]+j|(?<![a-z])h[*#]+j|j[*#]+b|p[*#]+zd|pi[*#]+d|p[*#]+erd|f[*#]+ck|fu[*#]+k|sh[*#]+t)/,CHAT_TR={'ą':'a','ć':'c','ę':'e','ł':'l','ń':'n','ó':'o','ś':'s','ź':'z','ż':'z','0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s','!':'i','|':'i'};
function chatBad(x){const t=String(x||'').toLowerCase().replace(/[ąćęłńóśźż0134578@$!|]/g,m=>CHAT_TR[m]);if(CHAT_MASK.test(t))return true;let c=t.replace(/(?<![a-z])([a-z])\s+(?=[a-z](?![a-z]))/g,'$1').replace(/([a-z])[._*+~^-]+(?=[a-z])/g,'$1');const d=c.replace(/([a-z])\1+/g,'$1');return CHAT_BAD.test(c)||CHAT_BAD.test(d)}
// Przerwa między wiadomościami jednego gracza na czacie, taka sama jak w bazie (player_api_chat)
const CHAT_GAP=15000;let chatDraft='';
// Pole czatu rośnie razem z tekstem, Enter wysyła. Ten sam limit znaków pilnuje baza (player_api_chat).
const CHAT_MAX=400;
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target&&e.target.id==='f-chat'){e.preventDefault();if(e.target.form)e.target.form.requestSubmit()}});
function chatUi(){const i=$('#f-chat');if(!i)return;i.style.height='auto';i.style.height=Math.min(150,i.scrollHeight+2)+'px';chatDraft=i.value;const bad=chatBad(chatDraft),w=$('#chatwarn'),c=$('#chatlen'),b=$('#chatsend');if(w)w.hidden=!bad;if(c)c.textContent=chatDraft.length+' / '+CHAT_MAX;if(b)b.disabled=chatOut||bad||chatWait()>0;i.classList.toggle('bad',bad)}
function chatWait(){let last=chatSent;for(const m of CHAT||[])if(PID&&m.pid===PID)last=Math.max(last,new Date(m.at).getTime()-clockFix);return Math.max(0,Math.ceil((last+CHAT_GAP-Date.now())/1000))}
function chatTick(){const b=document.getElementById('chatsend'),n=document.getElementById('chatwait');if(!b)return;const w=chatWait();b.disabled=chatOut||w>0||chatBad(chatDraft);const x=chatOut?'Wysyłam':w>0?'Za '+w+' s':'Wyślij';if(b.textContent!==x)b.textContent=x;if(n)n.textContent=w>0?'Następną wiadomość wyślesz za '+w+' s.':''}
setInterval(chatTick,1000);
const RULES=['Szanuj innych graczy. Bez obrażania, gróźb, nękania i mowy nienawiści.','Bez wulgaryzmów, treści erotycznych i brutalnych.','Bez spamu, reklam, linków i handlu kontami.','Nie podawaj haseł ani danych osobowych, swoich i cudzych.','Nie podszywaj się pod administratora ani innych graczy.','Te same zasady dotyczą wiadomości prywatnych, nazw, opisów i herbów klubów oraz avatarów.','Za złamanie zasad administrator może usunąć treść, wyciszyć gracza na czacie albo zablokować konto.'];
// Regulamin i polityka prywatności. Ta sama treść jest na stronie głównej (przed logowaniem) i w grze
// Wersja regulaminu i polityki prywatności. Zapisuje się przy koncie w chwili rejestracji, więc po KAŻDEJ zmianie treści któregoś z tych dokumentów
// trzeba ją podbić (data zmiany i kolejny numer). Treść każdej wersji jest w historii repozytorium.
const PRIV_VT='30.12.2026, wydanie 9',REG_V='2026-12-26-v7',REG_VT=(m=>m?m[3]+'.'+m[2]+'.'+m[1]+(m[4]?', wydanie '+m[4]:''):REG_V)(REG_V.match(/^(\d{4})-(\d\d)-(\d\d)(?:-v(\d+))?$/));
function adminLine(){return (ADMIN_NAME?esc(ADMIN_NAME):'właściciel gry Jedenastka')+(ADMIN_MAIL?', kontakt: <a class="lnk" href="mailto:'+esc(ADMIN_MAIL)+'">'+esc(ADMIN_MAIL)+'</a>':'')}
function regHtml(){
  const sec=(t,a)=>`<h3 class="sec">${t}</h3><ol class="reg">${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
  return `<section class="panel legal"><h2>Regulamin gry <span class="num">wersja beta z ${REG_VT}</span></h2><div class="in">
  <p class="lead">Jedenastka jest w wersji beta. Ten regulamin obowiązuje w czasie bety i może się zmieniać razem z grą. Zmiany z 26 grudnia 2026 (punkty 1 i 5–8) obowiązują graczy, którzy mieli konto wcześniej, od 2 stycznia 2027.</p>
  ${sec('1. Gra, konto i umowa',['Jedenastka to darmowa gra przeglądarkowa o karierze piłkarza. Usługodawcą i administratorem gry jest: '+adminLine()+'.','Do gry potrzebne jest konto założone na adres e-mail. Założenie konta i akceptacja regulaminu oznaczają zawarcie umowy o korzystanie z gry na czas nieokreślony. Umowę możesz rozwiązać w każdej chwili, usuwając konto.','Jako konsument możesz też odstąpić od umowy w ciągu 14 dni od założenia konta, bez podawania powodu i bez kosztów. Wystarczy usunąć konto albo napisać do administratora.','Grać mogą osoby, które ukończyły 16 lat. Osoby, które mają 16 lub 17 lat, potrzebują zgody rodzica lub opiekuna prawnego. Osoby młodsze nie mogą zakładać konta.','Jedna osoba prowadzi jedno konto. Konta nie wolno sprzedawać, pożyczać ani udostępniać.','Gracz odpowiada za swoje hasło. Administrator nigdy o nie nie prosi.','Nazwa piłkarza i klubu nie może być wulgarna, obraźliwa ani podszywać się pod inną osobę lub prawdziwy klub. Zalecamy pseudonim zamiast prawdziwego imienia i nazwiska.'])}
  ${sec('2. Wymagania techniczne',['Potrzebne są: urządzenie z dostępem do internetu (komputer, tablet albo telefon), aktualna przeglądarka z włączoną obsługą JavaScript i pamięci przeglądarki oraz działający adres e-mail.','Niczego nie trzeba instalować. Gra nie wymaga podawania danych innych niż adres e-mail.'])}
  ${sec('3. Bez opłat',['Gra jest darmowa. Nie ma w niej mikropłatności, płatnych przyspieszeń, płatnych kont ani reklam.','Euro, karty i inne dobra w grze są fikcyjne. Nie mają wartości pieniężnej i nie można ich kupić, sprzedać ani wymienić na prawdziwe pieniądze.'])}
  ${sec('4. Uczciwa gra',['Zabronione jest używanie botów, skryptów i błędów gry dla zysku. Znaleziony błąd zgłoś administratorowi.','Zabronione jest zakładanie dodatkowych kont, żeby pomagać kontu głównemu.','Wynik każdej akcji liczy serwer. Administrator może cofnąć korzyści zdobyte nieuczciwie.'])}
  ${sec('5. Czat, wiadomości i treści graczy',[...RULES,'Zabronione jest zamieszczanie treści bezprawnych, w szczególności nawołujących do nienawiści lub przemocy, naruszających dobra osobiste, prywatność albo prawa autorskie innych osób oraz treści pornograficznych.','Dodając avatar, herb, nazwę albo opis klubu, oświadczasz, że masz do nich prawo, i zgadzasz się na ich nieodpłatne wyświetlanie w grze innym osobom do czasu ich usunięcia.','Nazwy piłkarzy i klubów oraz avatary i herby graczy wybierają sami gracze. Nie są to stanowiska ani materiały administratora.'])}
  ${sec('6. Moderacja i kary',['Wpis na czacie i wiadomość zgłosisz przyciskiem „zgłoś”, a nazwę, herb, opis albo avatar linkiem „Zgłoś” w profilu gracza lub klubu. Możesz też napisać na adres kontaktowy, także bez konta. Podaj, gdzie jest ta treść i dlaczego uważasz ją za bezprawną albo niezgodną z regulaminem.','Zgłoszenia czyta i rozstrzyga administrator, nie automat. Automatyczny filtr działa tylko przy wysyłaniu: nie przepuszcza na czat linków i słów wulgarnych.','Za naruszenie regulaminu administrator może, zależnie od wagi i powtarzalności: usunąć treść, zmienić nazwę piłkarza albo klubu, wyciszyć gracza na czacie (zwykle na godzinę albo dobę, przy powtórkach dłużej), cofnąć nieuczciwie zdobyte korzyści albo zablokować konto.','O takiej decyzji i jej powodzie informujemy gracza wiadomością w grze, a o blokadzie konta na adres e-mail konta. Kto zgłosił treść z adresu e-mail, dostaje odpowiedź na ten adres.','Od każdej decyzji, także od odrzucenia zgłoszenia, możesz się odwołać w ciągu 14 dni, pisząc do administratora. Odpowiadamy w ciągu 14 dni. Odwołanie nie zamyka drogi do sądu.','Adres kontaktowy administratora jest też punktem kontaktowym dla graczy i dla organów państwa. Piszemy po polsku.'])}
  ${sec('7. Reklamacje',['Reklamację dotyczącą działania gry albo konta wyślij na adres kontaktowy administratora. Podaj nazwę piłkarza i opisz problem.','Odpowiadamy na adres e-mail konta w ciągu 14 dni.','Jeśli odpowiedź Cię nie zadowoli, możesz poprosić o bezpłatną pomoc miejskiego albo powiatowego rzecznika konsumentów, skorzystać z pozasądowego rozwiązania sporu albo pójść do sądu.'])}
  ${sec('8. Prawa autorskie',['Kod, grafika, teksty i nazwa gry należą do administratora albo są używane na podstawie licencji. Z gry możesz korzystać wyłącznie do własnej zabawy.','Nie wolno kopiować gry ani jej części, ani udostępniać ich jako własnych.','Gra nie jest powiązana z żadnym prawdziwym klubem, ligą, federacją ani piłkarzem i nie jest przez nich wspierana. Kluby i zawodnicy komputera, sponsorzy, statystyki i wyniki są wymyślone.','Jeśli uważasz, że coś w grze narusza Twoje prawa, napisz na adres kontaktowy. Sprawdzimy to i w razie potrzeby usuniemy albo zmienimy.'])}
  ${sec('9. Wersja beta i zakończenie działania gry',['W becie zasady, ceny i nagrody mogą się zmieniać. Zmiany opisujemy w aktualnościach.','Mogą zdarzać się błędy i przerwy w działaniu. Po poważnym błędzie administrator może wyrównać albo cofnąć jego skutki.','Postęp graczy może zostać wyzerowany przed startem pełnej wersji. Uprzedzimy o tym w aktualnościach.','Administrator może zakończyć działanie gry. Uprzedzi o tym w aktualnościach co najmniej 30 dni wcześniej. Po zamknięciu gry dane kont zostaną usunięte.'])}
  ${sec('10. Dane i zmiany regulaminu',['Jakie dane przechowuje gra i jakie masz prawa, opisuje polityka prywatności.','Konto usuniesz samodzielnie w Ustawieniach konta (kliknij avatar albo link pod nazwą piłkarza). Razem z kontem usuwamy piłkarza, wiadomości i wpisy na czacie. Tam też pobierzesz kopię swoich danych.','Zmiany regulaminu ogłaszamy w aktualnościach co najmniej 7 dni przed ich wejściem w życie. Jeśli ich nie akceptujesz, możesz usunąć konto.'])}
  </div></section>`;
}
function privHtml(){
  const sec=(t,h)=>`<h3 class="sec">${t}</h3>${h}`,ul=a=>`<ul class="reg">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  return `<section class="panel legal"><h2>Polityka prywatności <span class="num">wersja beta z ${PRIV_VT}</span></h2><div class="in">
  <p class="lead">Krótko: do gry potrzebujemy tylko adresu e-mail. Nie ma reklam, nie śledzimy Cię i nikomu nie sprzedajemy danych.</p>
  ${sec('1. Kto odpowiada za Twoje dane',`<p>Administratorem danych osobowych jest ${adminLine()}.</p>`)}
  ${sec('2. Jakie dane przechowujemy',ul(['Adres e-mail konta i hasło. Za logowanie odpowiada Supabase Auth. Hasła są przechowywane w postaci jednokierunkowych skrótów kryptograficznych, a administrator gry nie ma dostępu do haseł w postaci jawnej.',...(GOOGLE_LIVE?['Jeśli wybierzesz logowanie przez Google: adres e-mail, imię i nazwisko lub nazwę oraz adres zdjęcia profilowego, które przekazuje nam Google. Nie dostajemy hasła do konta Google ani dostępu do poczty, kontaktów czy plików. Imienia i zdjęcia z Google nie pokazujemy w grze.']:[]),'Datę i wersję regulaminu zaakceptowanego przy rejestracji.','Nazwę piłkarza, pozycję, reprezentację i cały stan gry: umiejętności, majątek, klub, wyniki meczów.','To, co sam dodasz: avatar, herb i opis klubu, wpisy na czacie, wiadomości do innych graczy, zgłoszenia, opinie o grze (czyta je tylko administrator).','Czas ostatniej aktywności w grze, potrzebny do licznika osób online w stopce. Licznik pokazuje samą liczbę, bez nazw graczy, a wpis znika po 15 minutach od ostatniej aktywności.','Zaproszenia: kto kogo zaprosił i w ilu dniach zaproszony gracz grał. U zapraszających i zaproszonych zapisujemy też skrót adresu IP z danego dnia, żeby wykryć konta zakładane dla nagród. Skrót to ciąg znaków, z którego w zwykłym użyciu nie odczytujemy adresu.','Dane techniczne potrzebne do działania serwera: adres IP, rodzaj przeglądarki i czas logowania oraz żądań, w bazie logowania i w dziennikach dostawców usług.']))}
  ${sec('3. Czy musisz podawać dane',`<p>Podanie adresu e-mail jest dobrowolne, ale niezbędne do założenia konta i korzystania z gry. Bez adresu e-mail nie da się zarejestrować. Dodanie avatara, herbu i opisu klubu jest dobrowolne.</p>`)}
  ${sec('4. Po co i na jakiej podstawie',ul(['Prowadzenie konta i gry: wykonanie umowy, którą jest regulamin (art. 6 ust. 1 lit. b RODO).','Tabele, rankingi i profile zawodników oraz klubów: rywalizacja między graczami jest istotą gry, więc pokazywanie nazwy piłkarza, klubu i wyników innym graczom jest częścią usługi opisanej w regulaminie (art. 6 ust. 1 lit. b RODO). Ranking najlepszych graczy jest widoczny także bez logowania, żeby dało się zobaczyć grę przed założeniem konta. Podstawą jest tu prawnie uzasadniony interes administratora, czyli prezentacja gry (art. 6 ust. 1 lit. f RODO).','Opinie o grze i głosy w ankietach: prawnie uzasadniony interes administratora, czyli ulepszanie gry (art. 6 ust. 1 lit. f RODO). Udział jest dobrowolny.','Bezpieczeństwo, moderacja czatu i zapobieganie nadużyciom, w tym sprawdzanie zaproszeń: prawnie uzasadniony interes administratora (art. 6 ust. 1 lit. f RODO).','Wiadomości systemowe na adres e-mail: potwierdzenie konta, link do nowego hasła i powiadomienie o zmianie hasła. Nie wysyłamy reklam ani newslettera.']))}
  ${sec('5. Co widzą inni',`<p>Nazwa piłkarza, nazwa klubu, liczba punktów umiejętności i miejsce w rankingu są widoczne publicznie, także dla osób bez konta. Zalogowani gracze widzą też statystyki, avatar, herb i opis klubu oraz to, co napiszesz na czacie. Dlatego zalecamy pseudonim zamiast prawdziwego imienia i nazwiska. Adres e-mail nie jest udostępniany innym graczom. Gdy założysz konto z linku znajomego, zobaczy on nazwę Twojego piłkarza i postępy, a Ty zobaczysz jego nazwę.</p><p>Wiadomości prywatne są dostępne dla nadawcy i odbiorcy. Administrator może uzyskać dostęp do ich treści tylko w zakresie niezbędnym do rozpatrzenia zgłoszenia naruszenia regulaminu, zapewnienia bezpieczeństwa albo wykonania obowiązku prawnego.</p>`)}
  ${sec('6. Komu powierzamy dane i gdzie one są',ul(['Supabase: baza danych i logowanie. Serwery bazy stoją w Londynie (Wielka Brytania). Komisja Europejska uznała, że Wielka Brytania zapewnia odpowiedni stopień ochrony danych osobowych. Supabase ma też spółki i podwykonawców w USA i Singapurze, którzy mogą mieć dostęp do danych przy obsłudze technicznej. Takie przekazanie odbywa się na podstawie standardowych klauzul umownych Komisji Europejskiej (decyzja 2021/914), które są częścią umowy powierzenia Supabase.','GitHub Pages (GitHub, Inc., USA): pliki strony gry. Przy każdym wejściu na stronę GitHub zapisuje adres IP w dziennikach bezpieczeństwa. GitHub uczestniczy w programie EU-U.S. Data Privacy Framework, który Komisja Europejska uznała za zapewniający odpowiedni stopień ochrony (decyzja z 10 lipca 2023 r.), a poza nim stosuje standardowe klauzule umowne.',...(CAP_KEY?['Cloudflare Turnstile (Cloudflare, Inc., USA): sprawdzenie przy logowaniu i rejestracji, czy formularz wypełnia człowiek. Cloudflare dostaje wtedy adres IP i dane techniczne przeglądarki. Cloudflare uczestniczy w programie EU-U.S. Data Privacy Framework, a jego umowa powierzenia zawiera też standardowe klauzule umowne.']:[]),...(GOOGLE_LIVE?['Google (Google Ireland Ltd.): tylko wtedy, gdy klikniesz „Kontynuuj przez Google”. Google dowiaduje się wtedy, że logujesz się do gry, i przetwarza te dane według własnej polityki prywatności.']:[]),'Resend (Resend, USA): wysyłka wiadomości systemowych z adresu w domenie gry, czyli potwierdzenia konta, linku do nowego hasła i powiadomienia o zmianie hasła. Resend dostaje adres e-mail odbiorcy i treść wiadomości. Wysyłka idzie przez serwery w Irlandii. Resend uczestniczy w programie EU-U.S. Data Privacy Framework, a jego umowa powierzenia zawiera też standardowe klauzule umowne.','Treść zabezpieczeń, czyli standardowych klauzul umownych, jest w publicznie dostępnych dokumentach dostawców: <a class="lnk" href="https://resend.com/legal/dpa" target="_blank" rel="noopener noreferrer">umowa powierzenia Resend</a>, <a class="lnk" href="https://supabase.com/legal/dpa" target="_blank" rel="noopener noreferrer">umowa powierzenia Supabase</a>, <a class="lnk" href="https://www.cloudflare.com/cloudflare-customer-dpa/" target="_blank" rel="noopener noreferrer">umowa powierzenia Cloudflare</a>, <a class="lnk" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">oświadczenie o prywatności GitHub</a>. Możesz też poprosić o nie administratora.','Facebook (Meta Platforms Ireland Ltd.): gra ma tam swoją stronę i bywa tam reklamowana. Na stronie gry nie ma kodu śledzącego Meta (tak zwanego piksela), więc Meta nie dostaje od nas informacji o tym, co robisz w grze. Gdy odwiedzasz stronę gry na Facebooku albo klikasz reklamę, Twoje dane przetwarza Meta według własnej polityki prywatności. Administrator widzi tylko zbiorcze statystyki, bez danych pojedynczych osób.','W grze nie ma reklam ani narzędzi analitycznych. Nie przekazujemy danych graczy sieciom reklamowym ani nikomu więcej, chyba że wymaga tego prawo.']))}
  ${sec('7. Jak długo',ul(['Dane konta i stan gry: do usunięcia konta. Usunięcie konta kasuje je od razu.','Wpisy na czacie: 30 dni.','Wiadomości prywatne: 180 dni.','Opinie o grze i głosy w ankietach: do usunięcia konta.','Ostrzeżenia o możliwych nadużyciach, z nazwą i numerem gracza: 60 dni.','Zaproszenia: do usunięcia konta jednej z osób. Skróty adresów IP: 60 dni.','Informacja o wyciszeniu na czacie: 12 miesięcy od końca kary.','Zgłoszenia naruszeń: zgłoszenie wpisu na czacie jest zapisane przy tym wpisie i znika razem z nim po 30 dniach. Zgłoszenia przesłane do administratora inną drogą, na przykład e-mailem: do 12 miesięcy od zamknięcia sprawy.','Kopie zapasowe: raz na dobę baza zapisuje kopię stanu gry i trzyma ją 7 dni. Kopia służy tylko do naprawy konta po błędzie. Usunięcie konta kasuje od razu także kopie tego konta.','Dzienniki techniczne dostawców: według ich zasad, zwykle od kilku dni do kilku tygodni.']))}
  ${sec('8. Twoje prawa',`<p>Masz prawo do wglądu w swoje dane, ich poprawienia, usunięcia, ograniczenia przetwarzania i przeniesienia. Kopię danych pobierzesz, a konto usuniesz samodzielnie w Ustawieniach konta (kliknij avatar albo link pod nazwą piłkarza). W pozostałych sprawach napisz do administratora. O blokadach i karach nie decyduje automat, tylko człowiek. Nagroda za zaproszenie może zostać automatycznie wstrzymana, gdy obie osoby grają z tego samego internetu. Na Twoją prośbę sprawdzi to człowiek. Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych.</p><p class="objr"><b>Prawo do sprzeciwu.</b> Tam, gdzie podstawą przetwarzania jest prawnie uzasadniony interes administratora (bezpieczeństwo, moderacja, zapobieganie nadużyciom, ulepszanie gry oraz prezentowanie publicznego rankingu zawodników), możesz w każdej chwili wnieść sprzeciw z przyczyn związanych z Twoją szczególną sytuacją. Wystarczy napisać do administratora.</p>`)}
  ${sec('9. Pliki cookie i pamięć przeglądarki',`<p>Gra nie używa plików cookie do reklam ani statystyk. W pamięci przeglądarki zapisuje tylko to, co potrzebne do działania: klucz logowania, dzięki któremu nie musisz logować się za każdym razem, i kilka ustawień, a po wejściu z linku znajomego także kod zaproszenia, przez 30 dni. Wylogowanie usuwa klucz logowania.${CAP_KEY?' Okienko weryfikacji Cloudflare może zapisać własny plik cookie potrzebny do sprawdzenia, czy formularz wypełnia człowiek.':''}</p>`)}
  ${sec('10. Zmiany',`<p>To wersja na czas bety. O zmianach polityki informujemy w aktualnościach.</p>`)}
  </div></section>`;
}
function vRegulamin(){return `<div class="legalwrap">${regHtml()}${privHtml()}</div>`}

// Administrator: konta, które mają więcej um, niż da się uczciwie zdobyć przy ich stażu (1,00 = granica)
function susPanel(){
  if(REPORTS===null)return '';
  return `<section class="trday"><div class="tdh"><b>Kontrola kont</b><span>widzi to tylko administrator</span></div><p class="tdn">Konta, których um zbliża się do granicy możliwej przy ich stażu albo ją przekracza. Wskaźnik 1,00 to granica gracza grającego na maksimum, z zapasem. Powyżej warto sprawdzić konto: to może być błąd w ekonomii albo oszustwo.</p>
  <div class="ptgo"><button class="tdb gh" type="button" data-act="admsus">${SUS?'Odśwież listę':'Sprawdź konta'}</button></div>
  ${SUS?(SUS.length?`<table class="drk"><thead><tr><th>ID</th><th>Zawodnik</th><th>UM</th><th class="kdt">Staż w dniach</th><th class="kdt">Granica um</th><th>Wskaźnik</th></tr></thead><tbody>${SUS.map(r=>`<tr class="${+r[5]>1?'me':''}"><td class="num">${+r[0]}</td><td><button class="lnk" type="button" data-act="gracz" data-id="${esc(r[1])}">${esc(r[1])}</button></td><td class="num">${fmt(+r[2])}</td><td class="num kdt">${f1(+r[3])}</td><td class="num kdt">${fmt(+r[4])}</td><td class="num"><b>${(+r[5]).toFixed(2).replace('.',',')}</b></td></tr>`).join('')}</tbody></table>`:'<p class="tdn">Żadne konto nie zbliża się do granicy.</p>'):''}</section>`;
}
// Lista wpisów jako pary [klucz, html]. chPut dokłada, podmienia i usuwa tylko to, co się zmieniło: nic nie miga, a przewinięcie zostaje na miejscu.
// Najnowsze wiadomości na górze, pod polem do pisania. Um i klub bierzemy z rankingu, gdy jest już wczytany.
function chatItems(){
  const adm=REPORTS!==null,A=[],T=new Map(((TOP&&TOP.rows)||[]).filter(x=>!x.x&&+x.pid).map(x=>[+x.pid,x])),D0=LGD.format(now()),D1=LGD.format(now()-864e5),um0=um()+itemSum();
  for(const m of [...(CHAT||[])].reverse()){
    const at=new Date(m.at),d=LGD.format(at.getTime()),own=PID&&+m.pid===+PID,q=T.get(+m.pid),um=own?um0:q?umS(q):0,cl=q&&q.club||'';
    A.push(['m'+m.id,`<div class="cwr${own?' me':''}">${chatAv(m,q)}<div class="cww"><button class="lnk" type="button" data-act="gracz" data-id="${esc(m.name)}">${esc(m.name)}</button><small>${um?`<b class="num">${fmt(um)}</b> um`:''}${cl?`<span>${esc(cl)}</span>`:''}</small></div><p class="cwt">${esc(m.body)}</p><div class="cwo"><time>${d===D0?'':d===D1?'wczoraj ':d+' '}${LGT.format(at)}</time><span>${own?'':`<button class="lnk" type="button" data-act="lgapi" data-id="chatrep|${m.id}|">zgłoś</button>`}${adm?`<button class="lnk" type="button" data-act="lgapi" data-id="chatdel|${m.id}|">usuń</button><button class="lnk" type="button" data-act="lgapi" data-id="chatmute|60|${m.pid}">wycisz 1 h</button><button class="lnk" type="button" data-act="lgapi" data-id="chatmute|1440|${m.pid}">wycisz 24 h</button>`:''}</span></div></div>`]);
  }
  return A.length?A:[['x',`<p class="tdn">${CHAT?'Nikt tu jeszcze nie napisał. Możesz być pierwszy.':chatErr?'Nie udało się wczytać czatu. Próbuję ponownie.':'Wczytuję czat.'}</p>`]];
}
function chPut(){
  const el=document.getElementById('chatlist');if(!el)return;
  const A=chatItems(),M=new Map(A),have=new Map();
  for(const n of [...el.children])if(n._k&&M.get(n._k)===n._h)have.set(n._k,n);else n.remove();
  let at=el.firstChild;
  for(const [k,h] of A){let n=have.get(k);if(!n){const t=document.createElement('template');t.innerHTML=h;n=t.content.firstElementChild;n._k=k;n._h=h}if(n===at)at=at.nextSibling;else el.insertBefore(n,at)}
}
// Czat przerysowuje się tylko wtedy, gdy zmieniła się zakładka albo coś obok listy. Inaczej zostaje pole z tekstem, klawiatura w telefonie i miejsce czytania.
let chKey='';
function chStay(){const k=chRoom+'|'+fsBar()+'|'+fbPanel()+susPanel(),ok=k===chKey&&chRoom!=='z'&&!!document.querySelector('#view #chatform');chKey=k;if(!ok)return false;if(!CHAT||Date.now()-chatAt>7000)chatLoad();chPut();chDots();chatTick();return true}
// Avatary na czacie: pobierane raz na gracza (paczkami po 12), własny bierzemy od razu ze stanu gry
const CHAV={};let chavBusy=false;
function chatAv(m,q){
  const own=PID&&+m.pid===+PID,u=own?(S&&S.avatar)||'':(CHAV[m.pid]&&CHAV[m.pid].u)||'',ok=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u);
  return `<img class="cwa" src="${ok?u:own||q?`img/postac/t${figOk(own?S.fig:q.fg)}.webp?v=2`:AV0}" alt="" width="44" height="44">`;
}
function chatAvLoad(){
  if(chavBusy||!CHAT||typeof sb==='undefined'||!sb||!sb.rpc)return;
  const now=Date.now(),need=[...new Set(CHAT.map(m=>+m.pid))].filter(p=>p&&p!==+PID&&(!CHAV[p]||now-CHAV[p].at>600000)).slice(0,12);if(!need.length)return;
  chavBusy=true;for(const p of need)CHAV[p]={u:CHAV[p]?CHAV[p].u:'',at:now};
  sb.rpc('chat_avatars',{p_pids:need}).then(r=>{chavBusy=false;if(!r||r.error||!Array.isArray(r.data))return;for(const p of need)CHAV[p]={u:'',at:Date.now()};for(const x of r.data)if(x&&typeof x.av==='string')CHAV[+x.pid]={u:x.av,at:Date.now()};
    chPut()},()=>{chavBusy=false});
}
let chatErr=false,chatSeq=0,chatDone=0;const CHATR={};
function chatLoad(){
  if(typeof sb==='undefined'||!sb||!sb.from)return;chatAt=Date.now();const rm=chRoom,n=++chatSeq;if(Date.now()-chTopAt>20000)chTop();if(rm==='z')return;
  const bad=()=>{if(rm===chRoom&&!CHAT){chatErr=true;chPut()}};
  // odpowiedzi potrafią wrócić w innej kolejności niż pytania: starszej nie bierzemy
  sb.from('chat').select('id,pid,name,body,at,room').eq('room',rm).order('id',{ascending:false}).limit(60).then(r=>{if(!r||r.error||!Array.isArray(r.data))return bad();if(n<chatDone)return;chatDone=n;const L=r.data.reverse();CHATR[rm]=L;if(rm!==chRoom)return;chatErr=false;CHAT=L;if(chSeen)chSee();chDots();chPut();chatTick();chatAvLoad()},bad);
}
setInterval(()=>{if(S&&tab==='czat'&&chRoom!=='z'&&!document.hidden&&Date.now()-chatAt>7000)chatLoad()},2000);
// Wysłanie: czekamy, aż gra skończy poprzedni zapis, i dopiero wtedy wysyłamy. Tekst znika z pola dopiero po potwierdzeniu.
let chatOut=false;
async function chatSend(t){
  if(chatOut)return;chatOut=true;chatTick();
  try{for(let i=0;i<60&&busy;i++)await new Promise(r=>setTimeout(r,150));
    const ok=await srv('api','chat',{text:t,room:chRoom,lg:lgSel});
    if(ok){chatSent=Date.now();if(chatDraft===t){chatDraft='';const i=$('#f-chat');if(i)i.value=''}chatLoad()}
  }finally{chatOut=false;chatUi();chatTick()}
}
function vCzat(){
  if(!TOP)topFetch();
  if(!CHAT||Date.now()-chatAt>7000)chatLoad();
  const R=CHROOM.find(c=>c[0]===chRoom)||CHROOM[0],tabs=`<div class="toptabs ptt4p chrm" role="group" aria-label="Zakładki czatu">${CHROOM.map(c=>{const n=c[0]==='z'?0:chNew(c[0]);return `<button type="button" data-act="chroom" data-id="${c[0]}" aria-pressed="${chRoom===c[0]}"><span class="lbf">${c[1]}</span><span class="lbs">${c[2]}</span>${c[0]==='z'?'':`<i class="chn num" aria-label="nowe wiadomości" ${n?'':'hidden'}>${n>9?'9+':n}</i>`}</button>`}).join('')}</div>`,adm=fbPanel()+susPanel();
  if(chRoom==='z')return `<div class="trv3 jobv">${tabs}<section class="trday"><div class="tdh"><b>${R[4]}</b></div><ol class="chru">${RULES.map(x=>`<li>${x}</li>`).join('')}</ol><p class="tdn">Między wiadomościami jest 15 sekund przerwy. Do ${CHAT_MAX} znaków, bez linków. <a class="lnk" href="#regulamin">Cały regulamin gry</a></p></section>${adm}</div>`;
  return `<div class="trv3 jobv">${tabs}<section class="trday chv2"><div class="tdh"><b>${R[4]}</b><span>${R[5]}</span></div>
  <form class="clrn" id="chatform"><textarea id="f-chat" rows="1" maxlength="${CHAT_MAX}" autocomplete="off" enterkeyhint="send" placeholder="${R[3]}" aria-label="Wiadomość na czat" aria-describedby="chatwarn" class="${chatBad(chatDraft)?'bad':''}">${esc(chatDraft)}</textarea><button class="tdb" type="submit" id="chatsend" ${chatWait()||chatBad(chatDraft)?'disabled':''}>${chatWait()?'Za '+chatWait()+' s':'Wyślij'}</button></form>
  <div class="chatmeta"><span id="chatwait">${chatWait()?'Następną wiadomość wyślesz za '+chatWait()+' s.':''}</span><span class="chatwarn" id="chatwarn" role="alert" ${chatBad(chatDraft)?'':'hidden'}>Wiadomość zawiera wulgarne albo zakazane słowo. Popraw ją, żeby wysłać.</span><span class="num" id="chatlen">${chatDraft.length} / ${CHAT_MAX}</span></div><div class="cwl" id="chatlist"></div></section>
  ${adm}</div>`;
}
// Wydarzenia klubu: zapis to jedno zdanie po drugim, tu rozkładamy go na plakietkę (wynik albo ikonę), tytuł, szczegóły i datę.
// Cały wiersz prowadzi do sprawy, której dotyczy: sparing do zakładki Sparing, liga do strony meczu, puchar do drabinki, prośba do Próśb.
const EVIC=[[/dołączyć|dołącza|odch[oó]dzi|odszedł|kontrakt|sparing/i,'zgranie'],[/sponsor|pensj|budżet|wpłaci|premia/i,'budzet'],[/stadion/i,'st'],[/Klub (przejęty|założony|zmienił)|sezonu/,'tytuly'],[/zgran/i,'zgranie'],[/trening kadry|kadra|obóz/i,'sila'],[/kart|typer/i,'sprzet']];
function evIcon(t){
  const mt=/^Kupiono materiały: (\S+)/.exec(t);if(mt){const k=Object.keys(MATS).find(x=>MATS[x].n.toLowerCase()===mt[1]);return 'm'+(k||'c')}
  const b=Object.keys(BLD).find(k=>t.includes(BLD[k].n));if(b)return b;const f=EVIC.find(x=>x[0].test(t));return f?f[1]:'kibice';
}
const evOld=e=>/^(Sparing umówiony|Rozpoczął się)/.test(e.m)&&now()-e.t>25*60000,evIsM=e=>e.k!=='info'&&!/^W budżecie/.test(e.m);
function evGo(t){
  if(/^(Rozpoczął się sparing|Sparing umówiony|Sparing:)/.test(t))return ['evspar','','Zobacz mecz'];
  const m=/^(?:Rozpoczął się mecz ligowy, kolejka|Liga, kolejka) (\d+)/.exec(t);if(m)return ['evlg',+m[1],'Zobacz mecz'];
  if(/chce dołączyć do Twojego klubu/.test(t))return ['ctabgo','pr','Zobacz prośbę'];
  if(/^(Rozpoczął się mecz pucharowy|Puchar kraju)/.test(t))return ['#rozgrywki','','Zobacz puchar'];
}
function evRow(e){
  const t=String(e.m||''),low=x=>x.charAt(0).toLowerCase()+x.slice(1);let ti,de=[],sc='',m;
  const cut=x=>x.split(/\.\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ])/).map(y=>y.trim().replace(/(\S)\.$/,(q,c)=>/godz\.$/.test(y.trim())?q:c)).filter(Boolean);
  if(m=/^([^:]+): (.+?) (\d{1,2}):(\d{1,2}) (.+)$/.exec(t)){const p=cut(m[5]);sc=m[3]+':'+m[4];ti=m[2]+' – '+p[0];de=[low(m[1]),...p.slice(1)]}
  else if(m=/^(.+?) z: (.+?) \((\d{1,2}):(\d{1,2})[^)]*\)\.?\s*(.*)$/.exec(t)){sc=m[3]+':'+m[4];ti=m[2];de=[low(m[1]),...cut(m[5])]}
  else{const p=cut(t);ti=p[0]||'';de=p.slice(1).filter(x=>!/^(Prośba czeka|Odpowiedz w zakładce)/.test(x))}
  de=de.filter(x=>x!=='Grałeś w tym meczu').map(x=>low(x.replace(/^Bilety ze sparingu: budżet klubu /,'Bilety ').replace(/^Grałeś w jedenastce: /,'')));
  const g=evGo(t),d=LGD.format(e.t),dn=d===LGD.format(now())?'dziś':d===LGD.format(now()-864e5)?'wczoraj':d,
    bd=sc?`<i class="evb ${['win','draw','loss'].includes(e.k)?e.k:''} num">${sc}</i>`:`<i class="evb ic"><img src="img/klub/${evIcon(t)}.webp" alt="" loading="lazy" decoding="sync"></i>`,
    body=`${bd}<span class="evx"><b>${esc(ti)}</b>${de.length?`<small>${de.map(x=>`<span>${esc(x)}</span>`).join('')}</small>`:''}</span><time class="num"><b>${LGT.format(e.t)}</b>${dn}</time>${g?'<i class="evar" aria-hidden="true"></i>':''}`;
  return `<li>${!g?`<div class="evr">${body}</div>`:g[0][0]==='#'?`<a class="evr go" href="${g[0]}" title="${g[2]}">${body}</a>`:`<button class="evr go" type="button" data-act="${g[0]}" data-id="${g[1]}" title="${g[2]}">${body}</button>`}</li>`;
}
let LV=null,lvAt=0,lvTry=0,lvSel=null,LVM=null,lvmAt=0;
function lvKey(o){return o?(o.k==='s'?'s|'+o.id:o.k+'|'+o.c+'|'+o.r+'|'+o.s):''}
let lvK='';
function lvFetch(){const K=lvKey(lvSel);if(K===lvK&&Date.now()-lvTry<8000)return;lvK=K;lvTry=Date.now();setTimeout(()=>srv('api',lvSel?'livematch':'live',lvSel?{...lvSel,lg:lgSel}:{lg:lgSel}),0)}
// Własny mecz z listy „Na żywo” otwiera się od razu w widoku klubu, bo tylko tam właściciel ma taktykę i zmiany
function lvOwn(id){const a=String(id).split('|');if(a[0]==='s'){const o=(LV||[]).find(o=>lvKey(o)===id);return o&&spLive()&&+o.ko===+SP.m[2]&&(o.hn===SP.n||o.an===SP.n)?'sp':''}const n=MYN&&MYN.next,x=n&&n.x,my=LG&&LG.mine;return x&&my&&my.lg===LG.lg&&x[5]==null&&(n.cup?'c':'l')===a[0]&&MYN.lg===a[1]&&x[0]===+a[2]&&x[1]===+a[3]&&mDet(x)?'lg':''}
function lvWhat(o){return o.k==='s'?'Sparing':o.k==='c'?(LGC[o.c]||'Puchar')+(o.r?', runda '+o.r:''):(LGN[o.c]||'Liga')+', kolejka '+o.r}
function vLive(){
  if(lvSel){
    if(LVM&&lvKey(LVM)===lvKey(lvSel)&&mDet(LVM.row)){if(LVM.row[5]==null&&Date.now()-lvmAt>20000)lvFetch();const m=LVM.row,C={};C[m[3]]={id:m[3],n:LVM.hn};C[m[4]]={id:m[4],n:LVM.an};return lgMatchPage(m,C,{watch:1,lg:LVM.c,label:lvWhat(LVM)})}
    lvFetch();return `<div class="trv3"><div class="seg span"><button class="btn ghost" type="button" data-act="${mFrom?'mback':'lvback'}">${CHL}${mFrom?'Profil klubu':'Na żywo'}</button></div><section class="trday"><p class="tdn">Wczytuję mecz.</p></section></div>`}
  if(!LV||Date.now()-lvAt>20000)lvFetch();
  const t=now(),L=(LV||[]).filter(o=>t-o.ko*1000<16*60000),cnt=k=>L.filter(o=>o.k===k).length;
  const nx=MYN&&MYN.next&&MYN.next.ko>t?MYN.next:null;
  return `<section class="trday"><div class="tdh"><b>Mecze na żywo</b><span>${LV?(L.length?'trwa '+L.length:'cisza na boiskach'):'wczytuję'}</span></div>${!LV?'<p class="tdn">Wczytuję listę meczów.</p>':L.length?`<div class="kst jobn dst lvk">${clSt(cnt('l'),'Liga')}${clSt(cnt('c'),'Puchar')}${clSt(cnt('s'),'Sparingi')}</div>`:`<p class="tdn">W tej chwili nikt nie gra. Mecze ligi zaczynają się o 12:00 i 18:00, kolejny co pół godziny.${nx?` Twój klub gra ${LGD.format(nx.ko)} o ${LGT.format(nx.ko)}: ${esc(nx.h)} – ${esc(nx.a)}.`:''}</p>`}</section>
  ${L.length?`<div class="trmin"><div class="dgrid clm3">${L.map(o=>{const gw=i=>Array.isArray(o.st)&&o.st[i]!=null?kstRow(o.st[i]):'',N=mN(o),mn=Math.max(0,Math.min(N,Math.floor((t-o.ko*1000)*N/900000)));return `<div class="dcard lvc"><h3>${esc(lvWhat(o))}<span>${mn<1?'początek':mn>=N?'końcówka':mLab(o,mn)+"'"}</span></h3><div class="mbx"><span>${gw(0)}${crest(o.hn,1)}<b>${esc(o.hn)}</b></span><strong class="num">${+o.sc[0]||0}:${+o.sc[1]||0}</strong><span>${gw(1)}${crest(o.an,1)}<b>${esc(o.an)}</b></span></div><div class="dfoot"><button class="skbt" type="button" data-act="lvopen" data-id="${esc(lvKey(o))}">Oglądaj</button></div></div>`}).join('')}</div></div>`:''}
  <div class="trmin">${clHow('Co tu widać','<p class="note">Wszystkie mecze, które trwają w tej chwili: ligowe ze wszystkich krajów, pucharowe i sparingi. Każdy możesz oglądać minuta po minucie. Lista odświeża się sama, a wynik pokazuje gole z zakończonych minut, żeby nie zdradzać akcji, która właśnie trwa.</p>')}</div>`;
}
function spFetch(){if(Date.now()-spTry<8000)return;spTry=Date.now();setTimeout(()=>srv('api','sparinfo',{lg:lgSel}),0)}
// Sparing: rywale dnia (łatwy, równy, trudny), pełna lista i historia. Poziom liczy też serwer przy pierwszym gwizdku
let sparT='r',sparAll=false;
const SPLV=['łatwy','równy','trudny'];
function spLvl(x){const my=SP&&+SP.s||0,q=my>0?x/my:1;return q>=1.1?2:q>=.9?1:0}
function sparGo(id,nw){return srv('api','spar',{i:+id,lg:lgSel,...(nw?{now:1}:{})}).then(ok=>{if(ok){spView=true;if(tab!=='mecz')goTab('mecz');else scrollTo(0,0)}})}
function spRwTxt(lv){const w=(SP.rw||[])[lv];if(!w)return '';return fmt(Math.round(w.w*wage()/100)*100)+' € · talent +'+w.pot+(w.los?' · '+pl(w.los,LOS)+(w.los===1?' karty':' kart'):'')}
// Trzech rywali na dziś: najbliżsi celu w swoim poziomie, najpierw kluby graczy. Wybór zostaje do północy, o ile rywal nie zmienił poziomu
function sparDay(){
  const my=+SP.s||1,O=SP.opps.filter(o=>!o[6]),aim=[.75,1,1.15],key=today()+'|'+SP.id;let sv={};try{sv=JSON.parse(localStorage.getItem('jd-sprd')||'{}')}catch(e){}
  const keep=sv.k===key&&Array.isArray(sv.i)?sv.i:[],h=[...key].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
  const out=aim.map((q,lv)=>{const P=O.filter(o=>spLvl(+o[2]||0)===lv),k=P.find(o=>+o[0]===keep[lv]);if(k)return k;const d=o=>Math.abs((+o[2]||0)/my-q)-(o[3]?.08:0);const top=P.sort((a,b)=>d(a)-d(b)).slice(0,4);return top.length?top[(h>>>(lv*3))%top.length]:null});
  try{localStorage.setItem('jd-sprd',JSON.stringify({k:key,i:out.map(o=>o?+o[0]:0)}))}catch(e){}
  return out;
}
function sparCard(o,big){
  const id=+o[0],x=+o[2]||0,lv=spLvl(x),can=SP.own&&SP.left>0&&!o[6],my=+SP.s||0,df=my>0?Math.round((x/my-1)*100):0;
  return `<div class="dcard clc spd l${lv}${can?'':' off'}"><h3>${esc(o[1])}<span>${SPLV[lv]}</span></h3><div class="mknf"><i class="jobic clcr" aria-hidden="true">${crest(o[1],1)}</i><div><b class="num">${f1(x)}</b><em>${Math.abs(df)<1?'tyle co Wy':'o '+Math.abs(df)+'% '+(df>0?'mocniejszy':'słabszy')}</em><span>${o[3]?'prowadzi '+esc(o[5]||'gracz'):'klub komputera'}${o[4]&&o[4]!==SP.lg?' · '+esc(LGN[o[4]]||''):''}</span></div></div>
    ${big?`<p class="sprw"><small>za wygraną dla Ciebie</small>${spRwTxt(lv)}</p>`:''}<div class="dfoot">${can?`<button class="skbt" type="button" data-act="spar" data-id="${id}" aria-label="Zagraj teraz: ${esc(o[1])}">Zagraj teraz</button><button class="skx" type="button" data-act="sparp" data-id="${id}" aria-label="Zagraj za 5 minut: ${esc(o[1])}">Za 5 minut</button>`:`<span class="mkwhy">${o[6]?'komplet sparingów na dziś':!SP.own?'umawia właściciel':'wróć jutro'}</span>`}</div></div>`;
}
function sparHist(){
  const H=Array.isArray(SP.hist)?SP.hist:[],res=h=>{const a=h[6]?+h[4]:+h[5],b=h[6]?+h[5]:+h[4];return a>b?'w':a<b?'l':'d'},RN={w:'wygrana',d:'remis',l:'porażka'};
  if(!H.length)return '<section class="trday span"><p class="tdn">Klub nie rozegrał jeszcze żadnego sparingu.</p></section>';
  return `<section class="trday span"><div class="tdh"><b>Rozegrane sparingi</b>${H.length>=30?'<span>ostatnie 30</span>':''}</div><table class="drk"><thead><tr><th>Kiedy</th><th>Mecz</th><th>Wynik</th><th></th></tr></thead><tbody>${H.map(h=>{const r=res(h),ko=h[1]*1000;return `<tr><td class="num">${LGD.format(ko)}, ${LGT.format(ko)}</td><td>${h[6]?'<b>'+esc(h[2])+'</b> – '+esc(h[3]):esc(h[2])+' – <b>'+esc(h[3])+'</b>'}${h[6]?'':' <small>wyzwali Was</small>'}</td><td class="num"><b class="${r==='w'?'dok':r==='l'?'dno':''}" title="${RN[r]}">${+h[4]}:${+h[5]}</b></td><td>${h[7]?`<button class="lnk" type="button" data-act="sparwatch" data-id="${+h[0]}">Zobacz</button>`:''}</td></tr>`}).join('')}</tbody></table></section>`;
}
function spLive(){return !!(SP&&SP.m&&SP.m[5]==null&&mDet(SP.m)&&SP.m[2]*1000<=now())}
// Przygotowanie do sparingu: po umówieniu meczu jest około 5 minut na skład i taktykę. Mecz liczy się z ustawień z chwili startu
let spKick=0;
function spPrep(){const p=SP&&SP.prep;return p&&p.ot&&p.ko*1000>now()?p:null}
const cdFmt=ms=>{const t=Math.max(0,Math.ceil(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function sparPrepPage(P){
  if(!LG||Date.now()-lgAt>60000)lgFetch();
  const c=xiClub(),T=c&&c.tm,home=P.home?SP.n:P.on,away=P.home?P.on:SP.n,ko=P.ko*1000;
  return `<div class="trv3 jobv"><section class="trday"><div class="spcu"><span>${crest(home,1)}<b>${esc(home)}</b></span><div><b class="num spcd" id="sp-cd" data-ko="${ko}">${cdFmt(ko-now())}</b><small>do pierwszego gwizdka, start o ${LGT.format(ko)}</small></div><span>${crest(away,1)}<b>${esc(away)}</b></span></div>
  <div class="tdcamp"><span>${SP.own?'<b>Ustaw taktykę pod tego rywala.</b> Liczy się to, co będzie ustawione w chwili startu.':'<b>Skład i taktykę ustawia właściciel albo asystent.</b> Mecz ruszy sam i potrwa 15 minut.'}</span>${SP.own?'<button class="tdb" type="button" data-act="spsk">Ustaw skład</button>':''}</div></section>
  <div class="cols">${SP.own?(T?tacLive():'<section class="trday span"><p class="tdn">Wczytuję skład…</p></section>'):''}</div></div>`;
}
function banNote(T){const B=(T&&T.ban)||[],W=b=>b.w==='k'?'kontuzja, jeszcze '+(+b.l>1?(+b.l===2?'dwa mecze ligowe':'trzy mecze ligowe'):'jeden mecz ligowy'):b.w==='r'?'czerwona kartka':'czwarta żółta kartka';return B.length?`<p class="note">Pauzują do najbliższego meczu ligowego (kontuzjowani dłużej): ${B.map(b=>esc(b.n||'gracz')+' ('+W(b)+')').join(', ')}.</p>`:''}
let sparWho='';
function vMecz(){
  if(!S.club&&!S.team)return '<div class="trv3"><section class="trday"><p class="tdn"><b>Sparingi gra klub.</b> Przejmij klub albo dołącz do innego gracza, a umówisz mecz towarzyski.</p><div><a class="tdb" href="#klub">Przejdź do Klubu</a></div></section></div>';
  if(!SP||Date.now()-spAt>60000)spFetch();
  if(!SP)return '<div class="trv3"><section class="trday"><p class="tdn">Wczytuję listę rywali…</p></section></div>';
  const PR=spPrep();if(PR)return sparPrepPage(PR);
  const m=SP.m,D=m&&mDet(m),live=spLive();
  if(D&&(live||spView)){const C={};C[m[3]]={id:m[3],n:SP.mh||SP.n};C[m[4]]={id:m[4],n:m[7]};return lgMatchPage(m,C,{spar:1,own:SP.own,myId:SP.id,tm:SP.tm,lg:SP.lg})}
  const H=Array.isArray(SP.hist)?SP.hist:[];let w=0,d=0,l=0,gf=0,ga=0;for(const h of H){const a=h[6]?+h[4]:+h[5],b=h[6]?+h[5]:+h[4];if(a>b)w++;else if(a<b)l++;else d++;gf+=a;ga+=b}
  const tabs=`<nav class="toptabs ptt2" aria-label="Sparing">${[['r','Rywale'],['h','Historia']].map(x=>`<button type="button" data-act="spart" data-id="${x[0]}" aria-pressed="${sparT===x[0]}">${x[1]}</button>`).join('')}</nav>`,
    head=`<section class="trday" aria-label="Sparingi"><div class="kst jobn dst gwn">${clSt(SP.left+' z '+(+SP.max||1),'Zostało na dziś')}${clSt(f1(+SP.s||0),'Siła Twojej drużyny')}${clSt(w+'-'+d+'-'+l,'Bilans W-R-P')}${clSt(gf+':'+ga,'Bramki')}</div>${D&&m[5]!=null?`<div class="tdcamp"><span><b>Ostatni sparing ${+m[5]}:${+m[6]}</b> ${esc(m[7])}${SP.left<1?' · następny jutro':''}</span><button class="tdb gh" type="button" data-act="sparshow">Zobacz mecz</button></div>`:!SP.own?'<p class="tdn">Sparing umawia właściciel klubu albo asystent. Gdy mecz trwa, obejrzysz go tutaj.</p>':''}${sparT==='h'?'':'<ul class="spin"><li><b>Bez utraty formy.</b> Drużyna nie męczy się w sparingu, a zgranie rośnie o 1.</li><li><b>Nagroda jest Twoja.</b> Taką samą dostaje każdy gracz Twojego klubu, który zagra. Do budżetu klubu wpadają bilety.</li></ul>'}</section>`;
  if(sparT==='h')return `<div class="trv3 jobv">${tabs}${head}${sparHist()}</div>`;
  const np=SP.opps.filter(o=>o[3]).length,both=np&&np<SP.opps.length;if(!both)sparWho='';
  const list=SP.opps.filter(o=>!sparWho||(sparWho==='g')===!!o[3]);
  return `<div class="trv3 jobv">${tabs}${head}
  <div class="trmin"><div class="dgrid sprd">${sparDay().filter(Boolean).map(o=>sparCard(o,1)).join('')}</div></div>
  <section class="trday"><div class="spft"><button class="tdb gh" type="button" data-act="sparall" aria-expanded="${sparAll}">${sparAll?'Schowaj listę':'Pokaż wszystkich rywali ('+SP.opps.length+')'}</button>${sparAll&&both?`<div class="subtabs" role="group" aria-label="Rywale">${[['','Wszyscy'],['g','Kluby graczy'],['k','Kluby komputera']].map(x=>`<button type="button" data-act="sparwho" data-id="${x[0]}" aria-pressed="${sparWho===x[0]}">${x[1]}</button>`).join('')}</div>`:''}</div></section>
  ${sparAll?`<div class="trmin"><div class="dgrid">${list.map(o=>sparCard(o)).join('')}</div></div>`:''}
  <div class="trmin">${clHow('Jak działa sparing','<p class="note">Sparing to dobry sposób, żeby sprawdzić skład i taktykę przed ligą: nic nie kosztuje, nie zabiera formy i nie liczy się do tabeli. Każdy podnosi zgranie o 1.</p><p class="note">Zagraj od razu albo za 5 minut, jeśli chcesz najpierw ustawić się pod rywala. Mecz trwa 15 minut.</p><p class="note">Nagroda zależy od poziomu rywala i trafia do właściciela oraz do graczy klubu, którzy zagrali. Remis z trudnym też daje talent. Poziom liczy się ze składów w chwili pierwszego gwizdka.</p><p class="note">Klub innego gracza wyzywasz bez czekania na zgodę, jego drużyna gra w swoim ustawieniu. Wyzwany nie traci formy ani swojego sparingu, a wynik dostaje w powiadomieniu.</p>')}</div></div>`;
}
function vLigaRoute(){return lgOld&&['c','p','f'].includes(clubTab)&&S.club&&S.lg?vKlub():vLiga()}
// Toplisty: ranking prawdziwych graczy z serwera. Menu kategorii z boku, w środku tabela.
let TOP=null,topAt=0,topTry=0,topPos='';
function topFetch(){if(Date.now()-topTry<15000)return;topTry=Date.now();setTimeout(()=>srv('topInfo'),0)}
// Um gracza razem ze sprzętem: tak samo w topkach, na profilu, w klubie i w czacie
const umS=x=>(+x.um||0)+(+x.ui||0);
const TOPCAT=[['um','Najlepsi gracze','wszystkie um','UM łącznie',umS],['pot','Potencjał','siła na boisku','Potencjał',x=>x.pot],['val','Wartość rynkowa','wycena zawodnika','Wartość',x=>x.val],['tal','Talent','mnoży każdy trening','Talent',x=>x.tal],['sl','Poziom sezonu','Droga do legendy','Poziom',x=>x.sl],['g','Najwięcej goli','cała kariera','Gole',x=>x.g],['a','Najwięcej asyst','cała kariera','Asysty',x=>x.a],['iv','Najwięcej odbiorów','cała kariera','Odbiory',x=>x.iv],['sv','Najwięcej obron','bramkarze','Obrony',x=>x.sv],['m','Najwięcej meczów','cała kariera','Mecze',x=>x.m]];
// Główna umiejętność na każdej pozycji (numer w wizytówce gracza: atak 0, obrona 1, podania 2, bronienie 3)
const skAt=(x,i,k)=>+(Array.isArray(x.sa)?x.sa[i]:Array.isArray(x.sk)?x.sk[i]:x.sk&&x.sk[k])||0;
const TOPKEY=[['kBR','Bronienie','bramkarze','Bronienie',x=>skAt(x,3,'bronienie'),'BR'],['kOBR','Obrona','obrońcy','Obrona',x=>skAt(x,1,'obrona'),'OBR'],['kPOM','Podania','pomocnicy','Podania',x=>skAt(x,2,'podania'),'POM'],['kNAP','Atak','napastnicy','Atak',x=>skAt(x,0,'atak'),'NAP']],TOPALL=TOPCAT.concat(TOPKEY);
let topKf='a',topY=0;
function wkRange(){const d=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Warsaw'})),k=(d.getDay()+6)%7,a=new Date(d),b=new Date(d);a.setDate(d.getDate()-k);b.setDate(d.getDate()-k+6);const f=x=>x.toLocaleDateString('pl-PL',{day:'numeric',month:'long'});const g=x=>x.getDate()+'.'+String(x.getMonth()+1).padStart(2,'0');/* tydzień na przełomie miesięcy: krótko, bo dwie pełne nazwy nie mieszczą się na telefonie */return {t:a.getMonth()===b.getMonth()?a.getDate()+'–'+f(b):g(a)+' – '+g(b),left:7-k}}
// Profil innego gracza: ten sam układ co własna Postać, w zakładkach statystyki, kariera i karty
let prTab='i';
function playerProfile(pr,rows){
  const num=v=>+v||0,back='<div class="seg span"><button class="btn ghost" type="button" data-act="gracz" data-id="">'+CHL+'Toplisty</button></div>';
  if(!pr)return `<div class="trv3 jobv">${back}<section class="trday"><p class="tdn">Nie ma takiego zawodnika.</p></section></div>`;
  const av=typeof pr.av==='string'&&IMG_RE.test(pr.av)?pr.av:AV0,sk=pr.sk&&typeof pr.sk==='object'?pr.sk:null,w=POS[pr.pos].w,gk=pr.pos==='BR',day=t=>typeof t==='number'&&t>0?new Date(t).toLocaleDateString('pl-PL'):'—';
  const place=f=>rows.slice().sort((a,b)=>num(f(b))-num(f(a))).findIndex(r=>r.n===pr.n)+1,st=(v,l)=>`<div><b class="num">${v}</b><span>${l}</span></div>`;
  const skp=skProf(pr);if(!['s','k','kt'].concat(skp?['w']:[]).includes(prTab))prTab='i';
  const tabs=`<div class="jobbar">${back}<nav class="toptabs ${skp?'ptt5':'ptt4'}" aria-label="Profil zawodnika">${[['i','Profil'],['s','Statystyki'],['k','Kariera'],['kt','Karty'],...(skp?[['w','Skiny']]:[])].map(t=>`<button type="button" data-act="prtab" data-id="${t[0]}" aria-pressed="${prTab===t[0]}">${t[1]}</button>`).join('')}</nav></div>`;
  // Sprzęt innego gracza: z serwera przychodzą tylko identyfikatory przedmiotów, a nazwy, wygląd i premie bierzemy z własnej listy przedmiotów
  const IT={},PT={},ISK=pr.isk&&typeof pr.isk==='object'?pr.isk:{};if(pr.it&&typeof pr.it==='object')for(const sl of SLOT){const id=pr.it[sl];if(typeof id==='string'&&ITEM[id]&&ITEM[id].slot===sl)IT[sl]=id}
  for(const q of Array.isArray(pr.pt)?pr.pt:[])if(Array.isArray(q)&&typeof q[0]==='string'&&Number.isInteger(q[1])&&ITEM['ko_'+q[1]])PT[q[0]]=q[1];
  const worn=SLOT.map(sl=>ITEM[IT[sl]]).filter(Boolean),skOf=it=>{const k=!it.x&&typeof ISK[it.id]==='string'&&(SK[ISK[it.id]]||ISK[it.id]==='key'||ISK[it.id]==='top')?ISK[it.id]:it.sk;return k==='key'?'kluczowe um':k==='top'?'najlepsza um':SK[k]||''},
    amt=it=>it.pu?'+'+it.pu+'%':'+'+fmt(it.b+(PT[it.id]!=null?ptB(PT[it.id]):0)),
    // Premia sprzętu do jednej umiejętności, liczona tak samo jak bonus() w rdzeniu
    tk0=Object.keys(w).sort((a,b)=>w[b]-w[a])[0],gb=k=>Math.round(worn.reduce((s,it)=>{const q=!it.x&&typeof ISK[it.id]==='string'&&(SK[ISK[it.id]]||ISK[it.id]==='key'||ISK[it.id]==='top')?ISK[it.id]:it.sk,h=q===k?1:q==='key'?w[k]||0:q==='top'&&k===tk0?1:0;return s+h*(it.pu?num(pr.um)*it.pu/100:it.b+(PT[it.id]!=null?ptB(PT[it.id]):0))},0));
  let body;
  if(prTab==='w')body=skp;
  else if(prTab==='s'){
    // forma z serwera to [wartość, chwila pomiaru, ile milisekund trwa powrót o 1%]; liczę, ile jest teraz
    const F=Array.isArray(pr.f)?pr.f:null,fnow=F?Math.max(0,Math.min(100,Math.round(num(F[0])+(num(F[2])>0?Math.floor(Math.max(0,now()-num(F[1]))/num(F[2])):0)))):null,M=num(pr.m),
      BW={k:'kontuzja',r:'czerwona kartka'},ban=pr.ban&&typeof pr.ban==='object'?'Pauzuje: '+(BW[pr.ban.w]||'czwarta żółta kartka')+(num(pr.ban.l)>1?', jeszcze '+num(pr.ban.l)+' mecze ligowe':', jeszcze 1 mecz ligowy'):'Może grać w następnym meczu';
    body=`<section class="trday"><div class="tdh"><b>Mecze</b><span>cała kariera</span></div><div class="kst prs">${st(fmt(M),'Mecze')}${st(fmt(num(pr.g)),'Gole')}${st(fmt(num(pr.a)),'Asysty')}${st(fmt(num(gk?pr.sv:pr.iv)),gk?'Obrony':'Odbiory')}${st(M?f2(num(pr.g)/M):'–','Gole na mecz')}${st(fnow!=null?fnow+'%':'–','Forma teraz')}</div><p class="tdn"><b>${ban}.</b> W tym sezonie żółte kartki: ${fmt(num(pr.yc))}, czerwone: ${fmt(num(pr.rc))}.</p></section>
    <section class="trday"><div class="tdh"><b>Miejsca w rankingach</b><span>z ${rows.length}</span></div><div class="kst kar1">${TOPCAT.map(c=>st(place(c[4])+'.',c[1])).join('')}</div></section>`}
  else if(prTab==='kt'){
    // Kolekcja kart innego gracza: z serwera przychodzą same numery posiadanych kart, a nazwy i wygląd bierzemy z własnej listy kart
    if(!Array.isArray(pr.cd))body='<section class="trday"><p class="tdn">Wczytuję kolekcję…</p></section>';
    else{const own=new Set(pr.cd.filter(x=>typeof x==='string')),have=CARDS.filter(c=>own.has(c.id)),sel=CARDS.find(c=>c.id===cardSel)||have[0]||CARDS[0];
    body=`<section class="trday"><div class="kst prk">${st(have.length+' z '+CARDS.length,'Wszystkie karty')}${RAR_N.map((nm,r)=>`<div><b class="num rart r${r}">${have.filter(c=>c.r===r).length} z ${CARDS.filter(c=>c.r===r).length}</b><span>${nm}</span></div>`).join('')}</div></section>
    <section class="trday">${kGallery(c=>own.has(c.id),()=>0,sel,(c,o)=>o?'W kolekcji tego zawodnika':'Tej karty nie ma w kolekcji')}</section>`}}
  else if(prTab==='k'){
    // Kariera innego gracza: kluby po kolei, od najnowszego. Z serwera przychodzą nazwy klubów, daty i liczby; wszystko jest tu czyszczone przed pokazaniem
    const H=(Array.isArray(pr.kar)?pr.kar:[]).filter(e=>e&&typeof e==='object'&&typeof e.c==='string'),sum=k=>H.reduce((a,e)=>a+num(e[k]),0);
    body=H.length?`<section class="trday"><div class="kst prs">${st(fmt(sum('m')),'Mecze')}${st(fmt(sum('g')),'Gole')}${st(fmt(sum('a')),'Asysty')}${st(sum('w')+'-'+sum('d')+'-'+sum('l'),'Bilans W-R-P')}${st(fmt(sum('sz')),'Sezony')}${st(H.length,'Kluby')}</div></section>
    ${trCase(pr.hon,pr.pos,pr.trt,pr.tpa)}
    <section class="trday"><div class="tdh"><b>Kluby</b><span>liga i puchar</span></div><table class="drk"><thead><tr><th>Od</th><th>Klub</th><th class="kdt">Bilans</th><th class="kdt">Bez straty</th><th>Mecze</th><th>Gole</th><th>Asysty</th></tr></thead><tbody>
    ${H.slice().reverse().map(e=>`<tr class="${e.t?'':'me'}"><td class="num">${day(e.f)}</td><td>${e.t?esc(e.c):`<button class="lnk" type="button" data-act="clubname" data-id="${esc(e.c)}">${esc(e.c)}</button>`}</td><td class="num kdt">${num(e.w)}-${num(e.d)}-${num(e.l)}</td><td class="num kdt">${fmt(num(e.cs))}</td><td class="num">${fmt(num(e.m))}</td><td class="num">${fmt(num(e.g))}</td><td class="num">${fmt(num(e.a))}</td></tr>`).join('')}</tbody></table></section>`
    :`<section class="trday"><p class="tdn">${pr.club?`Gra teraz w klubie <button class="lnk" type="button" data-act="clubname" data-id="${esc(pr.club)}">${esc(pr.club)}</button>.`:'Ten zawodnik nie grał jeszcze w żadnym klubie.'}</p></section>`}
  else{
    const ks=Object.keys(SK).sort((x,y)=>(w[y]||0)-(w[x]||0)),rk=place(umS),H=HOUSES[num(pr.hs)]?num(pr.hs):0,C=CARS[num(pr.cr)]?num(pr.cr):0,L=PLANES[num(pr.pn)]?num(pr.pn):0,on=pr.me||pr.onl===true;
    const own=(k,i,n,l)=>`<div class="${i||k==='h'?'':'nil'}"><span class="mjph" aria-hidden="true">${propPic(k,i||(k==='h'?0:1))}</span><p><b>${esc(n)}</b><span>${l}</span></p></div>`;
    body=`<div class="szg pog"><div class="poz">
    <section class="panel jobm"><div class="in"><div class="jobh"><span class="poav${Array.isArray(pr.sb)&&pr.sb.length?' srf':''}"><img src="${av}" alt="Avatar"></span><div><h2>${esc(pr.n)}</h2><p>${POS[pr.pos].n}${pr.age?' · '+num(pr.age)+' lat':''}${ntOn()||!NAT[pr.nat]?'':' · '+flag(pr.nat)+NAT[pr.nat][0]}</p><p class="pocl">${pr.club?`<button class="lnk" type="button" data-act="clubname" data-id="${esc(pr.club)}">${esc(pr.club)}</button>`:'Bez klubu'}${pr.sp?' · sponsor: '+esc(pr.sp):''}</p>${ntTag(pr.n)}${titNow(pr.tt).length?`<p class="ttpf">${titNow(pr.tt).map(x=>`<span>${mdI(x[0]+'1',x[1])}<b>${titN(x)}</b></span>`).join('')}</p>`:''}${num(pr.sl)>0||(Array.isArray(pr.sb)&&pr.sb.length)?`<p class="srpf">${num(pr.sl)>0?'<img src="img/sezon/xp.webp" alt="" width="34" height="31"><span>Droga do legendy, <b class="num">poziom '+num(pr.sl)+'</b></span>':''}${(Array.isArray(pr.sb)?pr.sb:[]).slice(-6).map(x=>`<em title="Wszystkie 30 poziomów w sezonie ${num(x)}">${srBdg(num(x))}<span>Sezon ${num(x)}</span></em>`).join('')}</p>`:''}</div>
      ${pr.me?'':`<button class="tdb gh prm" type="button" data-act="mailto" data-id="${esc(pr.n)}">Napisz</button><button class="lnk zgl" type="button" data-act="fbrep" data-id="gracz ${esc(pr.n)}">Zgłoś</button>`}</div>
      <div class="kst jobn ksn">${clSi('tytuly',rk?rk+'.':'–','Miejsce w rankingu')}${clSi('sila',fmt(umS(pr)),'UM łącznie')}${clSi('rozwoj',fmt(num(pr.pot)),'Potencjał')}${clSi('wartosc',short(num(pr.val))+' €','Wartość')}</div>${medRow(pr.hon,pr.trt,pr.dv,pr.tpa)}${tsProf(pr.ts)}
      <p class="tdn">${on?'<span class="pfon"><i></i>online</span>':pr.onl===false?'offline':''}${num(pr.since)>0?`${on||pr.onl===false?' · ':''}w grze od ${day(num(pr.since))}`:''}${pr.pid?' · ID '+num(pr.pid):''}${pr.me?' · to Twój profil, tak widzą go inni':''}</p></div></section>
    <section class="trday" aria-label="Umiejętności"><div class="tdh"><b>Umiejętności</b><span>${num(pr.ui)>0?'w tym +'+fmt(num(pr.ui))+' um ze sprzętu':''}</span></div>
      <div class="skm">${ks.map(k=>`<div class="${w[k]?'key':''}"><img src="img/trening/um/${k}.webp" alt="" width="44" height="44" loading="lazy"><p><b class="num">${sk&&sk[k]!=null?fmt(num(sk[k])+gb(k)):'…'}</b><span>${SK[k]}</span></p></div>`).join('')}<div><img src="img/trening/tal/talent.webp" alt="" width="44" height="44" loading="lazy"><p><b class="num">${fmt(num(pr.tal))}</b><span>Talent</span></p></div></div></section>
    ${pr.hs==null?'':`<section class="trday" aria-label="Majątek i wyzwania"><div class="prmj">${own('h',H,HOUSES[H].n,'Dom')}${own('c',C,C?CARS[C].n:'Bez pojazdu','Pojazd')}${own('p',L,L?PLANES[L].n:'Bez samolotu','Samolot')}</div>
      <div class="kst jobn dst">${st(num(pr.trn)+' z '+TRICKS.length,'Poznane triki')}${st(fmt(num(pr.dw)),'Wygrane pojedynki')}${st(num(pr.gw)+' z '+STARS_N,'Pokonane gwiazdy')}${st(fmt(num(pr.kg))+' z '+fmt(num(pr.kn)),'Trafione karne')}</div></section>`}</div>
    <section class="lock-scene szm gvon" aria-label="Sprzęt: ${worn.length} z ${SLOT.length} założone">${lockerBg()}${mannequin(IT,'Piłkarz '+pr.n+' w założonym sprzęcie',typeof pr.sn==='string'?pr.sn:'',pr.fg)}<ul class="gvs">${SLOT.map(sl=>{const it=ITEM[IT[sl]],e=it||ITEMS.find(x=>x.slot===sl);return `<li${it?'':' class="nil"'}><i aria-hidden="true">${itemIcon(e,1)}</i><p><strong>${it&&it.x?esc(it.n):sl}</strong>${it?`<b class="num">${amt(it)}</b><span>${skOf(it)}</span>`:'<span>puste</span>'}</p></li>`}).join('')}</ul></section></div>`}
  return `<div class="trv3 jobv posv">${tabs}${body}</div>`;
}
// Toplisty: trzy pierwsze miejsca jako kafle, niżej zwykła tabela. Awatary pierwszej trójki pobieramy tą samą drogą co na czacie.
function topAv(r){const ok=u=>typeof u==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u),u=r.me?S.avatar:ok(r.av)?r.av:(CHAV[r.pid]&&CHAV[r.pid].u)||'';return `<img class="bface" data-av="${+r.pid||0}" src="${ok(u)?u:`img/postac/t${figOk(r.me?S.fig:r.fg)}.webp?v=2`}" alt="" width="48" height="48">`}
function topAvLoad(L){
  if(typeof sb==='undefined'||!sb||!sb.rpc)return;const t=Date.now(),need=L.filter(r=>!r.me&&!r.av&&+r.pid&&!CHAV[r.pid]).map(r=>+r.pid).slice(0,60);if(!need.length)return;
  for(const p of need)CHAV[p]={u:'',at:t};
  sb.rpc('top_avatars',{p_pids:need}).then(q=>{if(!q||q.error||!Array.isArray(q.data))return;for(const x of q.data)if(x&&typeof x.av==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(x.av)){CHAV[+x.pid]={u:x.av,at:Date.now()};document.querySelectorAll(`#view img[data-av="${+x.pid}"]`).forEach(i=>{i.src=x.av})}},()=>{});
}
// Aktualne tytuły gracza: z tego i poprzedniego sezonu. Medal przy nazwie w rankingach, pełna nazwa w profilu
const TITK={PL:'Polski',EN:'Anglii',ES:'Hiszpanii',IT:'Włoch',DE:'Niemiec',FR:'Francji'};
function titNow(T){return (Array.isArray(T)?T:[]).filter(x=>Array.isArray(x)&&'lkem'.includes(x[0])&&+x[2]>=cardSeason()-1).slice(-4)}
function titN(x){return x[0]==='l'?'Mistrz '+(TITK[x[1]]||'kraju'):x[0]==='k'?'Puchar '+(TITK[x[1]]||'kraju'):x[0]==='e'?'Puchar Europejski':'Puchar Mistrzów'}
const titI=T=>{const L=titNow(T);return L.length?`<span class="ttw">${L.map(x=>`<span class="tti" title="${titN(x)}" role="img" aria-label="${titN(x)}">${mdI(x[0]+'1',x[1])}</span>`).join('')}</span>`:''}
// Gwiazdka przy klubie za każde mistrzostwo kraju
function clStar(n){const k=(LG&&Array.isArray(LG.hist)?LG.hist:[]).filter(h=>Array.isArray(h)&&h[0]==='L'&&+h[2]===1&&h[3]===n).length;return k?`<span class="clsr" title="Mistrzostwa: ${k}" role="img" aria-label="Mistrzostwa: ${k}">★${k>1?k:''}</span>`:''}
const topWho=r=>`<button class="lnk" type="button" data-act="gracz" data-id="${esc(r.n)}">${esc(r.n)}</button>${titI(r.tt)}`,topKl=r=>r.club?`<button class="lnk" type="button" data-act="clubname" data-id="${esc(r.club)}">${esc(r.club)}</button>`:'bez klubu';
// Wiersz topki: miejsce, twarz albo herb, nazwa z podpisem, klub, liczba pomocnicza i wynik z cienką kreską pokazującą, ile brakuje do lidera
function topRow(o){return `<li class="tkr${o.i<3?' tk'+(o.i+1):''}${o.me?' me':''}"><b class="tkn num">${o.i+1}</b><span class="tka${o.c?' cr':''}">${o.img}</span><div class="tkw"><b>${o.n}</b><small>${o.s}</small></div><div class="tkk">${o.cr||''}<div><b>${o.k}</b><small>${o.ks||''}</small></div></div><span class="tkx num">${o.x||''}</span><div class="tkv"><b class="num">${o.v}</b><i aria-hidden="true"><u style="width:${Math.max(2,Math.min(100,o.p||0)).toFixed(1)}%"></u></i></div></li>`}
const topHead=(a,b,c,d)=>`<div class="tkr tkh" aria-hidden="true"><span></span><span></span><span>${a}</span><span>${b}</span><span>${c}</span><span>${d}</span></div>`;
// Klub gracza po nazwie: herb i liga z rankingu klubów
const topCl=r=>{if(!r.club)return {cr:'<i class="tk0"></i>',k:'<span class="tkz">bez klubu</span>'};const q=(CRK||[]).find(x=>x[2]===r.club);return {cr:q?clubCrest({id:q[0],n:q[2]}):crest(r.club,1),k:topKl(r),ks:q?esc(LGN[q[1]]||''):''}};
function topClubs(){
  crkNeed();
  if(!CRK)return '<section class="trday"><p class="tdn">Wczytuję ranking.</p></section>';
  const cr=CRK.filter(r=>!r[6]),list=cr.filter(r=>topKf!=='g'||r[3]),my=LG&&LG.mine?LG.mine.id:0,mine=list.findIndex(r=>r[0]===my),nm=r=>`<button class="lnk" type="button" data-act="clubname" data-id="${esc(r[2])}">${esc(r[2])}</button>`,ow=r=>r[3]?`<button class="lnk" type="button" data-act="gracz" data-id="${esc(r[3])}">${esc(r[3])}</button>`:'komputer';
  if(!list.length)return '<section class="trday"><p class="tdn">Żaden gracz nie prowadzi jeszcze klubu. Swój przejmiesz w zakładce Klub.</p></section>';
  const mx=+list[0][4]||1;
  return `${tpPages(list.length,mine,i=>{const r=list[i];return topRow({i,c:1,me:r[0]===my,img:clubCrest({id:r[0],n:r[2]}),n:nm(r),s:esc(LGN[r[1]]||r[1]),k:ow(r),ks:r[3]?'właściciel':'',x:kstRow(r[4]),v:f1(+r[4]),p:100*r[4]/mx})},topHead('Klub','Właściciel','Gwiazdki','Siła'),`<div class="tdh"><b>Najsilniejsze kluby</b><span>${mine>=0?'Twój klub: '+(mine+1)+'. miejsce z '+list.length:list.length+' klubów'}</span></div>`,'tkc')}
  <div class="trmin">${clHow('Jak liczy się siła klubu','<p class="note">Siła drużyny liczy się z pierwszej jedenastki (potencjał i forma zawodników, ustawienie, zgranie), tak samo jak w meczu. Ranking odświeża się co kilka minut.</p>'+starScale())}</div>`;
}
// Nagrody tygodniowe: te same w Topie tygodnia i w Typerze (um_week_pay, tip_tick)
const WKP=[['talent +200','12 losowań kart'],['talent +120','8 losowań kart'],['talent +80','5 losowań kart'],['talent +40','2 losowania kart']];
function topWeek(rows,me){
  const num=v=>+v||0,W=wkRange(),all=rows.filter(r=>num(r.wu)>0).sort((a,b)=>num(b.wu)-num(a.wu)||umS(b)-umS(a)),mine=all.findIndex(r=>r.me),prev=rows.filter(r=>num(r.wp)>0).sort((a,b)=>num(b.wp)-num(a.wp)||num(b.um)-num(a.um)).slice(0,10);
  const PRZ=[['1. miejsce',...WKP[0]],['2. miejsce',...WKP[1]],['3. miejsce',...WKP[2]],['4–10. miejsce',...WKP[3]]];crkNeed();topAvLoad(all.slice(topPg*TP_N,(topPg+1)*TP_N));
  const mx=all.length?num(all[0].wu):1,row=(r,i)=>topRow({i,me:r.me,img:topAv(r),n:topWho(r),s:POS[r.pos].n,...topCl(r),x:fmt(umS(r))+' um',v:'+'+fmt(num(r.wu)),p:100*num(r.wu)/mx});
  const lst=tpPages(all.length,mine,i=>row(all[i],i),topHead('Zawodnik','Klub','Razem','W tym tygodniu'),`<div class="tdh"><b>Top tygodnia</b><span>${all.length?pl(all.length,['gracz','graczy','graczy']):''}</span></div>`);
  return `<section class="trday"><div class="kst jobn dst">${clSt(W.t,'Ten tydzień')}${clSt(W.left===1?'dziś':W.left+' dni',W.left===1?'Koniec o północy':'Do końca')}${clSt(me&&num(me.wu)>0?'+'+fmt(num(me.wu)):'0','Twoje um w tym tygodniu')}${clSt(mine>=0?mine+1+'.':'–','Twoje miejsce')}</div></section>
  <div class="tpg"><div>${all.length?'':'<section class="trday"><p class="tdn">W tym tygodniu nikt jeszcze nie zdobył nowych um. Pierwszy trening daje pierwsze miejsce.</p></section>'}${lst}</div>
  <div><section class="panel jobx"><h2>Nagrody</h2><div class="in"><div class="cpr">${PRZ.map(p=>`<div><span>${p[0]}</span><b>${p[1]}, ${p[2]}</b></div>`).join('')}</div><p class="tdn">Przychodzą same w poniedziałek tuż po północy.</p></div></section>
  ${prev.length?`<section class="panel jobx"><h2>Poprzedni tydzień</h2><div class="in"><div class="cpr">${prev.map((r,i)=>`<div><span>${i+1}. ${topWho(r)}</span><b class="num">+${fmt(num(r.wp))}</b></div>`).join('')}</div></div></section>`:''}</div></div>
  <div class="trmin">${clHow('Co się liczy','<p class="note">Zwykły trening z kolejki, trenerzy w ośrodku szkoleniowym, trening weekendowy, trening z legendą, nagroda za pełny dzień treningu oraz um z zadań i z wymiany kart. Nie liczą się bonusy ze sprzętu, talent ani potencjał.</p>')}</div>`;
}
// Ranking po 50 miejsc na stronę. Gra ma całą listę w pamięci, więc przewijanie stron nie pyta serwera.
const TP_N=50;let topPg=0;
function tpPages(n,mine,html,head,top,cls){
  const P=Math.ceil(n/TP_N);if(topPg>=P)topPg=0;const mp=mine>=0?Math.floor(mine/TP_N):-1;
  const b=(i,t,l,off)=>`<button type="button" data-act="toppg" data-id="${i}" ${l?`aria-label="${l}"`:''} ${off?'disabled':''} aria-pressed="${!l&&topPg===i}">${t}</button>`,sh=[...Array(P).keys()].filter(i=>P<=5||i===0||i===P-1||Math.abs(i-topPg)<=1);
  const nav=P>1?`<nav class="tppg" aria-label="Strony rankingu">${b(topPg-1,CHL,'Poprzednie miejsca',topPg===0)}${sh.map((i,k)=>(k&&i-sh[k-1]>1?'<i>…</i>':'')+b(i,(i*TP_N+1)+'–'+Math.min(n,(i+1)*TP_N))).join('')}${b(topPg+1,CHR,'Następne miejsca',topPg>=P-1)}${mine>=3?`<button type="button" class="tpme" data-act="toppg" data-id="${mp}m">Moje miejsce: ${mine+1}</button>`:''}</nav>`:'';
  const a=topPg*TP_N,rows=[];for(let i=a;i<Math.min(n,a+TP_N);i++)rows.push(html(i));
  return n?`<section class="trday tpls tkl${cls?' '+cls:''}">${top||''}${head}<ol start="${a+1}">${rows.join('')}</ol>${nav}</section>`:'';
}
function vToplisty(){
  if(!TOP||Date.now()-topAt>60000)topFetch();
  if(!TOPALL.some(c=>c[0]===topTab)&&topTab!=='klub'&&topTab!=='wk')topTab='um';
  const all=(TOP&&TOP.rows||[]).filter(r=>r&&POS[r.pos]),rows=all.filter(r=>!r.x),num=v=>+v||0,clubs=rows.filter(r=>r.club).sort((a,b)=>num(b.cs)-num(a.cs)),me=rows.find(r=>r.me);
  const place=c=>{const a=rows.filter(r=>!c[5]||r.pos===c[5]).sort((x,y)=>num(c[4](y))-num(c[4](x)));return a.findIndex(r=>r.me)+1},inPos=p=>rows.filter(r=>r.pos===p).length,myKey=me&&TOPKEY.find(c=>c[5]===me.pos);
  const mode=topTab==='klub'?'k':topTab==='wk'?'w':'r',key=TOPKEY.some(c=>c[0]===topTab),SH={um:'UM',pot:'Potencjał',val:'Wartość',tal:'Talent',sl:'Poziom',g:'Gole',a:'Asysty',iv:'Odbiory',sv:'Obrony',m:'Mecze'};
  const wrap=h=>`<div class="trv3 tpv">${rolTabs('Toplisty',[{a:'toptab',id:'um',n:'Gracze',on:mode==='r',sub:TOPCAT.map(c=>({id:c[0],n:SH[c[0]]||c[1],on:topTab===c[0]})).concat([{id:myKey?myKey[0]:TOPKEY[0][0],n:'Atut pozycji',on:key}])},{a:'toptab',id:'klub',n:'Kluby',on:mode==='k',...(CRK?{sub:[['a','Wszystkie'],['g','Kluby graczy']].map(t=>({a:'topkk',id:t[0],n:t[1],on:mode==='k'&&topKf===t[0]}))}:{})},{a:'toptab',id:'wk',n:'Top tygodnia',s:'Tydzień',on:mode==='w'}],'tpkt')}${h}</div>`;
  const pr=topSel&&all.find(r=>r.n===topSel);if(pr&&!pr.avl){pr.avl=1;setTimeout(()=>srv('api','find',{name:pr.n,lg:lgSel}),0)}
  if(topSel&&TOP)return playerProfile(pr,rows);
  if(mode==='k')return wrap(topClubs());
  if(!TOP)return wrap('<section class="trday"><p class="tdn">Wczytuję ranking.</p></section>');
  if(mode==='w')return wrap(topWeek(rows,me));
  const c=TOPALL.find(x=>x[0]===topTab),val=r=>num(c[4](r)),need=['g','m','a','iv','sv','sl'],L=rows.filter(r=>c[5]?r.pos===c[5]:!topPos||r.pos===topPos).filter(r=>!need.includes(topTab)||val(r)>0).sort((a,b)=>val(b)-val(a)||umS(b)-umS(a)),mine=L.findIndex(r=>r.me),show=v=>topTab==='val'?short(v)+' €':fmt(v),um0=topTab==='um',mx=L.length?val(L[0])||1:1;crkNeed();topAvLoad(L.slice(topPg*TP_N,(topPg+1)*TP_N));
  const PN=[['BR','Bramkarze'],['OBR','Obrońcy'],['POM','Pomocnicy'],['NAP','Napastnicy']],pos=c[5]?PN.map(p=>`<button type="button" data-act="toptab" data-id="k${p[0]}" aria-pressed="${c[5]===p[0]}">${p[1]}</button>`):[['','Wszyscy']].concat(PN).map(p=>`<button type="button" data-act="toppos" data-id="${p[0]}" aria-pressed="${topPos===p[0]}">${p[1]}</button>`);
  const row=(r,i)=>topRow({i,me:r.me,img:topAv(r),n:topWho(r),s:POS[r.pos].n,...topCl(r),x:um0?(num(r.wu)>0?'+'+fmt(num(r.wu)):'–'):fmt(umS(r))+' um',v:show(val(r)),p:100*val(r)/mx}),
    top=`<div class="tdh"><b>${c[5]?c[1]+': '+c[2]:c[1]}</b><div class="subtabs" role="group" aria-label="Pozycja">${pos.join('')}</div></div>`;
  const lst=tpPages(L.length,mine,i=>row(L[i],i),topHead('Zawodnik','Klub',um0?'W tym tygodniu':'UM',um0?'UM':c[3]),top);
  return wrap(`<div class="tpg"><div>${L.length?'':`<section class="trday">${top}<p class="tdn">${topTab==='g'?'Nikt jeszcze nie strzelił gola w meczu.':topTab==='m'?'Nikt jeszcze nie rozegrał meczu.':need.includes(topTab)?'Ranking ruszy po pierwszych meczach.':'Na tej pozycji nie ma jeszcze żadnego gracza.'}</p></section>`}${lst}</div>
  <div><section class="panel jobx"><h2>Twoje miejsca</h2><div class="in">${me?`<div class="cpr">${TOPCAT.map(k=>`<div><span>${SH[k[0]]||k[1]}</span><b class="num">${need.includes(k[0])&&!num(k[4](me))?'–':place(k)+'. z '+rows.length}</b></div>`).join('')}${myKey?`<div><span>${myKey[1]}, ${myKey[2]}</span><b class="num">${place(myKey)}. z ${inPos(me.pos)}</b></div>`:''}</div>`:'<p class="tdn">Twoje miejsce pojawi się po pierwszej akcji w grze.</p>'}</div></section>
  <section class="panel jobx"><h2>Szukaj zawodnika</h2><div class="in"><form class="clrn" id="pidform"><input id="f-pid" type="text" maxlength="24" autocomplete="off" aria-label="ID gracza albo imię i nazwisko" placeholder="nazwisko albo ID"><button class="tdb" type="submit">Szukaj</button></form>${me&&me.pid?`<p class="tdn">Twoje ID: ${me.pid}</p>`:''}</div></section>
  <section class="panel jobx"><h2>Inne rankingi</h2><div class="in"><div class="ptgo toprk">${[['ty','Typer'],['kd','Karty'],['pv','Triki']].map(x=>`<button type="button" class="tdb gh" data-act="toprk" data-id="${x[0]}">${x[1]}</button>`).join('')}</div></div></section></div></div>
  ${c[5]?`<div class="trmin">${clHow('Co to jest atut pozycji','<p class="note">To najważniejsza umiejętność na danej pozycji. Liczy się razem z bonusem ze sprzętu, czyli tak, jak działa w meczu.</p>')}</div>`:''}`);
}
// Wpłata do klubu dla gracza, który w nim gra, ale go nie prowadzi. Właściciel ma swoje pole w Finansach
function donBox(){
  const t=ME&&+ME.since,from=t?t+DON_DAYS*864e5:0,left=donLeft(),mx=Math.min(left,Math.floor(S.eur)),wait=from>now();
  return `<section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic" aria-hidden="true"><img src="img/bank/bank.webp" alt=""></i><div><h2>Wesprzyj klub</h2><p>Twoje euro trafią do budżetu klubu</p></div></div>
    ${!t?'<p class="tdn">Wczytuję…</p>':wait?`<p class="tdn">Wpłacisz po ${DON_DAYS} dniach w klubie: od <b>${LGD.format(from)}, ${LGT.format(from)}</b>.</p>`:left<DON_MIN?'<p class="tdn">Dzisiejszy limit wpłat jest wykorzystany. Wróć jutro.</p>':mx<DON_MIN?`<p class="tdn">Najmniejsza wpłata to ${fmt(DON_MIN)} €, a masz ${fmt(S.eur)} €.</p>`:`<form class="jobf" id="giveform"><div class="jobe"><label for="f-kldon">Wpłać</label><input id="f-kldon" type="number" min="${DON_MIN}" max="${mx}" step="1" required inputmode="numeric" placeholder="euro"><button class="btn" type="submit">Wpłać do klubu</button></div></form><p class="tdn">Masz ${fmt(S.eur)} €, dziś możesz wpłacić jeszcze ${fmt(left)} €. Wpłaty nie da się cofnąć, a właściciel zobaczy ją w wydarzeniach klubu.</p>`}</div></section>`}
function vKlub(){
  if(!S.club&&S.team){
    if(!LG||Date.now()-lgAt>300000)lgFetch();const m=LG&&LG.mine;if(!ME&&Date.now()-mailAt>60000)mailFetch();
    const n=MYN&&MYN.next,lv=ME&&ME.leave?new Date(ME.leave):null,as=isAsst();if(as)asLoad();
    // te same trzy grupy co u właściciela, bez zakładek, do których asystent nie ma dostępu
    const AG=[['Klub','Klub',[['g','Przegląd','Przegląd'],['pr','Prośby','Prośby']]],['Drużyna','Drużyna',[['sk','Skład i taktyka','Skład'],['rz','Rozwój drużyny','Rozwój']]],['Rozbudowa','Rozbudowa',[['s','Stadion','Stadion'],['bd','Budynki','Budynki'],['mt','Materiały','Materiały']]]],
      at=AG.some(g=>g[2].some(t=>t[0]===clubTab))?clubTab:'g',ag=AG.findIndex(g=>g[2].some(t=>t[0]===at));
    const nav=as?rolTabs('Klub',AG.map((g,x)=>({a:'ctab',id:g[2][0][0],n:g[0],s:g[1],on:x===ag,sub:g[2].map(t=>({id:t[0],n:t[1],on:t[0]===at}))})),'clkt'):'';
    if(as&&AS_V[at])return `<div class="trv3 jobv">${nav}<div class="cols">${AS&&AS.k?asBoss(AS_V[at]):'<section class="trday span"><p class="tdn">Wczytuję dane klubu…</p></section>'}</div></div>`;
    if(as&&clubTab==='sk')return `<div class="trv3 jobv">${nav}<div class="cols">${skSwitch()+(skTab==='t'?(xiClub()&&xiClub().tm?tacLive()+squadBoard():'<section class="trday span"><p class="tdn">Wczytuję skład…</p></section>'):squadBoard()+xiPanel())}</div></div>`;
    if(as&&clubTab==='pr')return `<div class="trv3 jobv">${nav}<div class="cols">${clAppView()}</div></div>`;
    return `<div class="trv3 jobv">${nav}${as?'<section class="trday"><div class="tdcamp"><span><b>Jesteś asystentem.</b> Ustawiasz skład i taktykę, robisz zmiany w trakcie meczu, umawiasz sparingi, rozbudowujesz klub i decydujesz o prośbach graczy.</span><button class="tdb" type="button" data-act="ctab" data-id="sk">Ustaw skład</button></div></section>':''}<div class="cols"><section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic clcr" aria-hidden="true">${m?clubCrest({id:m.id,n:S.team.n}):crest(S.team.n,1)}</i><div><h2>${esc(S.team.n)}</h2><p>${LGN[S.team.lg]||'liga'} · ${as?'asystent właściciela':'grasz w kadrze'}</p></div></div>
    <div class="kst jobn">${clSt(MYN?MYN.place+'.':'–','Miejsce w lidze')}${clSt(n?LGD.format(n.ko):'–',n?'Następny mecz, '+LGT.format(n.ko):'Następny mecz')}${clSt(form()+'%','Twoja forma')}${clSt(fmt(potential()),'Twój potencjał')}</div>
    <div class="ptgo">${m?`<button class="tdb" type="button" data-act="lgclub" data-id="${m.id}">Profil i kadra klubu</button>`:''}${ME&&!lv?'<button class="tdb gh" type="button" data-act="lgapi" data-id="quit||">Odejdź z klubu</button>':''}</div>${lv?`<p class="tdn">Odchodzisz z klubu: wypadniesz z kadry o ${LGT.format(lv)}.</p>`:''}</div></section>
    <section class="panel jobx"><h2>Najbliższy mecz</h2><div class="in">${n?`<div class="clvs"><span>${crest(n.h,1)}<b>${esc(n.h)}</b></span><span>${crest(n.a,1)}<b>${esc(n.a)}</b></span></div><p class="tdn">${n.cup?LGC[MYN.lg]:LGN[MYN.lg]}. Obejrzysz go na żywo w Rozgrywkach.</p>`:'<p class="tdn">Twój klub nie ma teraz wyznaczonego meczu.</p>'}</div></section>
    ${donBox()}
    <div class="span trmin">${clHow('Jak gra się w cudzym klubie',`<p class="note">Za każdy mecz ligi i pucharu dostajesz te same nagrody co właściciel, a Twój potencjał podnosi siłę drużyny. ${as?'Za rozbudowę i trening kadry płaci budżet klubu, nie Ty. Sponsorem, transferami, nazwą i herbem zarządza właściciel. Rolę asystenta może odebrać w każdej chwili.':'Składem, budżetem i stadionem zarządza właściciel. Możesz wesprzeć klub własnymi euro. Może też dać Ci rolę asystenta: wtedy ustawiasz skład i taktykę, umawiasz sparingi i rozbudowujesz klub.'}</p><p class="note">Odejście trwa 3 godziny, żeby nikt nie znikał tuż przed meczem. Własny klub przejmiesz dopiero po odejściu z tego.</p>`)}</div></div></div>`;
  }
  if(!S.club){
    // Gracz bez klubu: trzy zakładki, wolne kluby i kluby graczy jako kafle
    const U=um(),okU=U>=CLUB_UM;crkNeed();
    const menu=`<nav class="toptabs ptt3p" aria-label="Klub">${[['z','Przejmij klub','Przejmij'],['s','Dołącz do klubu gracza','Dołącz'],['i','Co daje klub','Co daje']].map(t=>`<button type="button" data-act="nktab" data-id="${t[0]}" aria-pressed="${nkTab===t[0]}"><span class="lbf">${t[1]}</span><span class="lbs">${t[2]}</span></button>`).join('')}</nav>`;
    const wait='<section class="trday"><p class="tdn">Wczytuję kluby…</p></section>';
    const card=(r,act,off,line)=>`<div class="dcard clc${off?' off':''}"><h3><button class="lnk" type="button" data-act="clubname" data-id="${esc(r[2])}">${esc(r[2])}</button></h3><div class="mknf"><i class="jobic clcr" aria-hidden="true">${clubCrest({id:r[0],n:r[2]})}</i><div><b class="num">${f1(+r[4])}</b><em>siła</em><span>${line}</span></div></div><div class="dfoot">${act}</div></div>`;
    let body;
    if(nkTab==='s'){
      // Szukaj klubu: kluby prowadzone przez graczy (te same dane co ranking klubów), z wyszukiwaniem po nazwie, właścicielu albo lidze
      if(!CRK)body=wait;else{
      const q=nkQ.trim().toLowerCase(),has=x=>String(x||'').toLowerCase().includes(q),full=r=>(+r[7]||0)>=CLUB_GUESTS,all=CRK.filter(r=>r[3]&&!r[6]&&+r[8]!==1),rows=all.filter(r=>!q||has(r[2])||has(r[3])||has(LGN[r[1]])).sort((a,b)=>full(a)-full(b)||b[4]-a[4]),nfree=all.filter(r=>!full(r)).length;
      body=`<section class="trday"><div class="tdcamp"><span><b>Wolnych miejsc: ${all.reduce((a,r)=>a+clFree(r[7]),0)}</b> w ${nfree} z ${all.length} klubów, poproś, a właściciel zdecyduje</span>${all.length>8||q?`<form class="clrn clfi" id="nkform"><input id="f-nk" maxlength="30" value="${esc(nkQ)}" aria-label="Nazwa klubu, właściciel albo liga" placeholder="klub, właściciel albo liga"><button class="tdb" type="submit">Szukaj</button></form>`:''}</div></section>
      <div class="trmin">${rows.length?`<div class="dgrid">${rows.map(r=>card(r,full(r)?`<span class="mkwhy">komplet graczy</span>`:`<button type="button" class="skbt" data-act="clubname" data-id="${esc(r[2])}">Zobacz i poproś</button>`,full(r),`${esc(LGN[r[1]]||r[1])} · <button class="lnk" type="button" data-act="gracz" data-id="${esc(r[3])}">${esc(r[3])}</button><br><b class="clfr${full(r)?' no':''}">${clFreeT(r[7])}</b>`)).join('')}</div>`:`<section class="trday"><p class="tdn">${all.length?'Żaden klub nie pasuje do wyszukiwania. Wpisz inną nazwę.':'Żaden gracz nie prowadzi jeszcze klubu. Przejmij klub komputera i bądź pierwszy.'}</p></section>`}
      ${clHow('Jak działa dołączanie',`<p class="note">W profilu klubu klikasz „Poproś o dołączenie”. W jednym klubie gra właściciel i najwyżej dwóch graczy, a wolne miejsca widać przy każdym klubie. Nie potrzebujesz do tego ${fmt(CLUB_UM)} um.</p><p class="note">Zajmiesz w kadrze miejsce zawodnika komputera ze swojej pozycji i dostaniesz za mecze te same nagrody co właściciel.</p>`)}</div>`}
    }else if(nkTab==='i')body=`<div class="dgrid clm3">${[['praca/24','Gra w lidze','Jedna z sześciu lig po 16 drużyn: 30 kolejek w 15 dni, po dwa mecze dziennie, do tego puchar kraju.'],['praca/08','Ty ustawiasz drużynę','Wybierasz skład i taktykę, prowadzisz mecze na żywo, rozbudowujesz stadion i podpisujesz sponsora.'],['praca/19','Nagrody za mecze','Premie w euro i talent po każdym meczu, a Twoje gole i noty trafiają do toplist ligi.']].map(x=>`<div class="dcard clc cltx"><h3>${x[1]}</h3><div class="mknf"><i class="jobic" aria-hidden="true"><img src="img/${x[0]}.webp" alt="" loading="lazy"></i><div><p>${x[2]}</p></div></div></div>`).join('')}</div>
      <section class="trday"><div class="tdcamp"><span><b>Przejmij klub bez właściciela</b> od ${CLUB_UM} um, bez opłaty, z miejscem w tabeli i kadrą</span><button class="tdb" type="button" data-act="nktab" data-id="z">Przejmij klub</button></div><div class="tdcamp"><span><b>Albo dołącz do innego gracza</b> prosisz w profilu klubu, właściciel decyduje</span><button class="tdb gh" type="button" data-act="nktab" data-id="s">Dołącz do klubu</button></div></section>`;
    else{
      // Przejmij klub: jedyna droga do własnego klubu. Od 100 um, bez opłaty. Lista wolnych klubów w wybranej lidze, od najsłabszego.
      const free=CRK?CRK.filter(r=>!r[3]||+r[8]===1):[],lgs=Object.keys(LGN).filter(l=>free.some(r=>r[1]===l));if(!lgs.includes(nkLg))nkLg=lgs.includes('PL')?'PL':lgs[0]||'PL';const rows=free.filter(r=>r[1]===nkLg).sort((a,b)=>(+a[5]||0)-(+b[5]||0)||a[4]-b[4]);
      body=!CRK?wait:`<section class="trday">${okU?`<p class="tdn"><b>Wybierz klub i przejmij go za darmo.</b> Dostajesz jego miejsce w tabeli, terminarz i kadrę.</p>`:`<div class="tdcamp"><span><b>Brakuje Ci ${fmt(CLUB_UM-U)} um</b> klub przejmiesz od ${fmt(CLUB_UM)} um z treningu</span><a class="tdb" href="#trening">Idź na trening</a></div><div class="bar"><i style="width:${Math.min(100,U/CLUB_UM*100)}%"></i></div>`}
      ${lgs.length>1?`<div class="subtabs qstc" role="group" aria-label="Liga">${lgs.map(l=>`<button type="button" data-act="nklg" data-id="${l}" aria-pressed="${nkLg===l}">${esc(LGN[l])} <small class="num">${free.filter(r=>r[1]===l&&(!okU||!clubWhy(r[5]))).length}</small></button>`).join('')}</div>`:''}</section>
      <div class="trmin">${free.length?`<div class="dgrid">${rows.map(r=>{const no=clubWhy(r[5]);return card(r,no?`<span class="mkwhy">${no}</span>`:`<button class="skbt" type="button" data-act="lgJoin" data-id="${r[0]}" aria-label="Przejmij: ${esc(r[2])}">Przejmij</button>`,!!no,esc(LGN[r[1]]||r[1])+(+r[8]?' · właściciela nie ma od 4 dni':r[5]?' · czołówka, ze stadionem':''))}).join('')}</div>`:'<section class="trday"><p class="tdn">Wszystkie kluby mają już właścicieli. Nowe ligi dojdą, gdy zabraknie wolnych klubów.</p></section>'}
      ${clHow('Jak działa przejęcie klubu','<p class="note">Siła na kaflu to dzisiejszy poziom klubu. Po przejęciu drużyna będzie tak mocna, jak Ty i Twój rozwój klubu, więc wybierz ligę i nazwę, które Ci się podobają. Nazwę, opis i herb zmienisz później w Zarządzie.</p><p class="note">Czołówka ligi, czyli cztery najmocniejsze kluby, jest dla bardziej rozwiniętych graczy: od 1.000, 2.000, 3.500 i 5.000 um. Taki klub przechodzi do Ciebie z gotowym stadionem 3. lub 4. poziomu i z kibicami, od 1.500 do 3.000. Kto w tym sezonie odszedł już z jakiegoś klubu, przejmie klub czołówki dopiero od nowego sezonu.</p><p class="note">Klub gracza, którego nie było w grze 4 dni, też można przejąć, razem ze stadionem, budynkami, kadrą i budżetem. Poprzedni właściciel zachowuje zawodnika i może wziąć inny klub. Jeśli wróci, zanim ktoś go zastąpi, nic nie traci. Pierwszeństwo ma zawodnik, który gra w tym klubie.</p>')}</div>`;
    }
    return `<div class="trv3">${menu}${body}</div>`;
  }
  ensureClub();
  const L=S.lg,K=S.club;L.t[0].s=strength();
  const G=CLUBNAV[tab]||CLUBNAV.klub;if(!G.t.some(x=>x[0]===clubTab)&&!(G.x||[]).includes(clubTab))clubTab=G.t[0][0];
  const vm=(list,lab)=>`<nav class="vmenu" aria-label="${lab}">${list.map(t=>`<button type="button" data-act="ctab" data-id="${t[0]}" aria-pressed="${clubTab===t[0]}"><span>${t[1]}</span>${t[2]?`<small>${t[2]}</small>`:''}</button>`).join('')}</nav>`;
  // menu klubu w jednym panelu, podzielone na cztery krótkie grupy zamiast jednej długiej listy
  const NAVL={l:'Tabela ligi',t:'Terminarz',r:'Puchar kraju',eu:'Puchary europejskie',rk:'Ranking klubów'};for(const t of CLUBNAV.klub.t)NAVL[t[0]]=t[1];
  // Menu klubu: trzy grupy jako zakładki u góry, pod nimi krótki rząd podzakładek wybranej grupy. Treść ma całą szerokość.
  const apN=tab==='klub'&&clApps()?clApps().ap.length:0,grp=[['Klub','Klub',['g','hi','pm','pr','kk']],['Drużyna','Drużyna',['sk','rz','rt']],['Stadion i finanse','Stadion',['s','bd','mt','fi']]];
  let gi=grp.findIndex(g=>g[2].includes(clubTab));if(gi<0)gi=klGrp;else klGrp=gi;
  const own=tab==='klub',tabs=own?rolTabs('Klub',grp.map((g,i)=>({a:'ctab',id:g[2][0],n:g[0],s:g[1],on:i===gi,dot:i===0&&apN,sub:g[2].map(id=>({id,n:NAVL[id],on:clubTab===id,b:id==='pr'&&apN?apN:0}))})),'clkt')
    :G.t.length>1?`<section class="panel"><h2>${{liga:'Liga',rozgrywki:'Puchary'}[tab]||'Menu'}</h2>${vm(G.t,'Sekcje')}</section>`:'';
  const NR=L.t.length-1,ZK=zoneK(),opp=L.t[1+(L.round%NR)],kv=(a,b)=>`<div class="kv"><span>${a}</span><b class="num">${b}</b></div>`;
  let body;
  if(clubTab==='rz'){body=devView();}else if(clubTab==='s'){body=stadView();}else if(clubTab==='bd'){body=bldView();}else if(clubTab==='mt'){body=matView();}else if(clubTab==='fi'){body=finView();}else if(clubTab==='sk'){body=skSwitch()+(skTab==='t'?(xiClub()&&xiClub().tm?tacLive()+squadBoard():`<div class="span">${tacPanel()}</div>`):squadBoard()+xiPanel());}else if(clubTab==='rt'){body=rynekPanel(1);}else if(clubTab==='pir'){body=pirView();}else if(clubTab==='eu'){body=euView();}else if(clubTab==='pm'){body=mgrBoard();}else if(clubTab==='hi'){body=clHistV();}else if(clubTab==='pr'){body=clAppView();}else if(clubTab==='kt'){clubTab='sk';body=squadBoard()+xiPanel();}else if(clubTab==='kk'){body=kkView();}else if(clubTab==='m'){
    const M=S.match;
    if(!M)body=`<section class="panel span"><h2>Mecz</h2><div class="in"><p class="note">Nie rozegrano jeszcze meczu. Zacznij go przyciskiem „Zagraj mecz” w zakładce Klub.</p></div></section>`;
    else body=`<section class="panel span"><h2>${M.done?'Ostatni mecz':'Mecz na żywo'} <span class="sub">${M.type==='gw'?'mecz z drużyną gwiazd':M.type==='spar'?'sparing':M.type==='eu'?(ECUP[M.eid]||ECUP.e).n+', '+(CUP[M.cr]||CUP[0]).n:M.type==='cup'?'Puchar Krajowy, '+(CUP[M.cr]||CUP[0]).n:'liga, kolejka '+(M.r+1)}</span></h2><div class="in"><div id="mlive">${matchInner()}</div>
    ${M.done?'':'<p class="note">Mecz trwa 15 minut. Możesz w tym czasie robić inne rzeczy w grze, wynik zapisze się sam.</p>'}</div></section>${M.done||!S.club?'':skSplit()}
    ${M.done?`<section class="panel"><h2>Twój występ <span class="num">${f1(M.my.note)}</span></h2><div class="in"><div class="kvs">${kv('Gole',M.my.g)}${kv('Asysty',M.my.a)}${kv('Udane akcje',M.my.ok)}${kv('Nieudane akcje',M.my.bad)}</div><p class="note">Nota za występ w skali 3–10. Podnoszą ją gole, asysty, udane podania, odbiory i obrony, a obniżają straty, niecelne strzały i stracone bramki.</p></div></section>
    <section class="panel"><h2>Statystyki meczu</h2><div class="in"><div class="kvs">${kv('Posiadanie piłki',M.st.pos+'% – '+(100-M.st.pos)+'%')}${kv('Strzały',M.st.sh[0]+' – '+M.st.sh[1])}${kv('Strzały celne',M.st.on[0]+' – '+M.st.on[1])}</div></div></section>`:''}`;
  }else if(clubTab==='r'){
    const C=ensureCup(),live=S.match&&!S.match.done,a=lgAvg(),sl=(S.day.spar||0),sp=sparList();
    body=`<section class="panel"><h2>Puchar Krajowy <span>${C.won?'zdobyty':C.out?'odpadłeś':CUP[C.r].n}</span></h2><div class="in">
    <p class="note">Cztery rundy bez rewanżów. Przy remisie decydują rzuty karne. Każdy kolejny rywal jest mocniejszy, a porażka kończy puchar do następnego sezonu ligowego.</p>
    <div>${CUP.map((rd,i)=>`<div class="row"><div class="grow"><b>${rd.n}</b><div class="note">${rd.club} · siła ${f1(a*rd.f)} · premia ${fmt(Math.round(3000*prizeMult()*(i+1)/100)*100)} €</div></div><span class="tag ${i<C.r?'on':''}">${i<C.r?'awans':i===C.r&&!C.out&&!C.won?'następny mecz':C.out&&i===C.r?'porażka':'przed Tobą'}</span></div>`).join('')}</div>
    <div class="row"><div class="grow"><span class="note">Mecz pucharowy kosztuje 20 energii. Zdobytych pucharów: ${S.trophies||0}.</span></div><button class="btn" data-act="cup" ${C.out||C.won||live?'disabled':''}>${live?'Mecz trwa':'Zagraj mecz pucharowy'}</button></div></div></section>
    <section class="panel"><h2>Mecze sparingowe <span class="num">${SPAR_MAX-sl} z ${SPAR_MAX}</span></h2><div class="in">
    <p class="note">Sparing kosztuje 10 energii i nie liczy się do tabeli ani Kariery. Daje małą premię, trochę talentu i +1% zgrania. Dobre miejsce, żeby sprawdzić taktykę.</p>
    <div>${sp.map((o,i)=>`<div class="row"><div class="grow"><b>${esc(o.n)}</b><div class="note">siła ${f1(o.s)}</div></div><button class="btn ghost" data-act="spar" data-id="${i}" ${sl>=SPAR_MAX||live?'disabled':''}>Zagraj sparing</button></div>`).join('')}</div></div></section>
    ${(()=>{const T=ensureTyp(),lock=live&&!S.match.type,ro=roundOthers();return `<section class="panel span"><h2>Typer ligowy <span class="num">${f2(T.pts)} pkt</span></h2><div class="in">
    <p class="note">Wytypuj wyniki pozostałych meczów najbliższej kolejki: 1 to wygrana pierwszej drużyny, X remis, 2 wygrana drugiej. Typowanie nic nie kosztuje. Za trafiony typ dostajesz tyle punktów, ile wynosi kurs. Trafione w tym sezonie: ${T.hit} z ${T.n}. Na koniec sezonu za 40, 70 i 100 punktów czeka 1, 3 albo 6 losowań kart.</p>
    <div class="bets">${ro.map(([x,y])=>{const o=odds(x,y),pk=T.picks[x+'-'+y],bt=(k,l,c)=>`<button class="btn bet ${c}" data-act="typ" data-id="${x}:${y}:${k}" aria-pressed="${pk===k}" ${lock?'disabled':''}>${l}: <span class="num">${f2(o[k])}</span></button>`;return `<div class="betrow"><div class="bt">${crest(L.t[x].n,1)}<b>${esc(L.t[x].n)}</b></div><div class="bm"><span class="note">liga, kolejka ${L.round+1}</span><div class="seg">${bt('1','Gosp.','h')}${bt('X','Remis','d')}${bt('2','Gość','a')}</div></div><div class="bt">${crest(L.t[y].n,1)}<b>${esc(L.t[y].n)}</b></div></div>`}).join('')}</div>
    ${lock?'<p class="note">Kolejka trwa, typy są zamknięte do końca Twojego meczu.</p>':''}
    ${T.last.length?`<div><p class="note">Twoje typy z ostatniej kolejki</p>${T.last.map(x=>`<div class="row"><div class="grow">${esc(x.a)} – ${esc(x.b)} <span class="note">wynik ${x.res}, Twój typ: ${x.pk}</span></div><span class="tag ${x.ok?'on':''}">${x.ok?'+'+f2(x.od)+' pkt':'pudło'}</span></div>`).join('')}</div>`:''}
    <p class="note">Ranking typerów dojdzie w wersji online.</p></div></section>`})()}`;
  }else if(clubTab==='k'){
    const tb=sorted(),list=L.t.map((t,i)=>({t,i,place:tb.findIndex(x=>x.i===i)+1,stars:i?Math.max(1,Math.ceil(5*L.t.slice(1).filter(x=>x.s<=t.s).length/NR)):Math.max(1,Math.min(5,Math.ceil(5*L.t.slice(1).filter(x=>x.s<=t.s).length/NR)))})).sort((a,b)=>a.t.n.localeCompare(b.t.n,'pl'));
    body=`<section class="panel span"><h2>Lista klubów <span class="sub">${L.level}. liga, ${L.t.length} klubów</span></h2><div class="in"><div class="tbl"><table class="t1"><thead><tr><th>Klub</th><th>Właściciel</th><th>Zawodników</th><th>Klasa</th><th>Siła</th><th>Miejsce</th><th>Punkty</th></tr></thead><tbody>
    ${list.map(x=>`<tr class="${x.i?'':'me'}"><td>${crest(x.t.n,1)}${x.i?`<button class="lnk" data-act="club" data-id="${x.i}">${esc(x.t.n)}</button>`:esc(x.t.n)}</td><td class="num">${x.i?'AI':esc(S.name)}</td><td class="num">11</td><td class="num" style="color:var(--gold)">${'★'.repeat(x.stars)}<span style="color:var(--line)">${'★'.repeat(5-x.stars)}</span></td><td class="num">${f1(x.t.s)}</td><td class="num">${x.place}</td><td class="num">${x.t.p}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Kliknij klub, żeby zobaczyć jego stronę, skład i zaproponować sparing. Lista obejmuje kluby Twojej ligi. Kluby innych lig i kluby graczy dojdą w wersji online.</p></div></section>`;
  }else if(clubTab==='f'){
    const q=findQ.trim().toLowerCase(),res=[];
    if(q)for(let ci=0;ci<L.t.length&&res.length<60;ci++)squad(ci).forEach((pl,i)=>{if(res.length<60&&(pl.n.toLowerCase().includes(q)||L.t[ci].n.toLowerCase().includes(q)))res.push({ci,i,pl})});
    body=`<section class="panel span"><h2>Szukaj zawodnika</h2><div class="in"><form class="form" id="findform"><label class="field">Podaj imię, nazwisko albo klub<input id="f-find" maxlength="30" value="${esc(findQ)}" placeholder="np. Kowal albo Huragan"></label><button class="btn" type="submit">Szukaj</button></form>
    ${q?(res.length?`<div class="tbl"><table class="t1"><thead><tr><th>Zawodnik</th><th>Klub</th><th>Pozycja</th><th>Umiejętności</th><th>Potencjał</th></tr></thead><tbody>${res.map(x=>{const me=!!x.pl.me;return `<tr class="${me?'me':''}"><td>${plink(x.ci,x.i,x.pl.n,me)}</td><td class="num">${x.ci?`<button class="lnk" data-act="club" data-id="${x.ci}">${esc(L.t[x.ci].n)}</button>`:esc(L.t[0].n)}</td><td class="num">${POS[x.pl.pos].n}</td><td class="num">${fmt(me?um():profData(x.ci,x.i).um)}</td><td class="num">${fmt(me?potential():profData(x.ci,x.i).pot)}</td></tr>`}).join('')}</tbody></table></div>${res.length>=60?'<p class="note">Pokazuję pierwsze 60 wyników. Zawęź wyszukiwanie.</p>':''}`:'<p class="note">Nikogo takiego nie ma w Twojej lidze.</p>'):`<p class="note">Wyszukiwarka obejmuje ${L.t.length*11} zawodników z ${L.t.length} klubów Twojej ligi. W wersji online obejmie wszystkich graczy.</p>`}</div></section>`;
  }else if(clubTab==='p'&&profSel&&squad(profSel.c)[profSel.i]){
    // profil zawodnika: z boku kim jest i jego drużyna, w środku informacje główne i umiejętności
    const d=profData(profSel.c,profSel.i),w=POS[d.p.pos].w,sq=squad(profSel.c),tier=TIERS.reduce((b,r,t)=>d.um>=r?t:b,0),ini=d.p.n.split(/\s+/).map(x=>x[0]||'').join('').slice(0,2).toUpperCase(),r1=(a,b)=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`,myP=potential(),myU=um();
    const cmp=(a,mine,his)=>`<div class="kv"><span>${a}</span><b class="num">${fmt(his)} <i class="${his>mine?'up':his<mine?'dn':''}">${his>mine?'więcej niż Ty':his<mine?'mniej niż Ty':'tyle co Ty'} (${fmt(mine)})</i></b></div>`;
    const side=`<section class="panel"><h2>O zawodniku</h2><div class="in pside"><div class="kvl">${r1('Nick',esc(d.p.n))}${r1('Ranga','zawodnik AI')}${r1('Potencjał',fmt(d.pot)+' pkt')}${r1('Gole w sezonie',d.goals)}</div><div class="psp"><span class="note">Sponsor</span>${d.sp>=0?spLogo(PSP[d.sp]):'<b>brak</b>'}</div></div>
    <nav class="vmenu" aria-label="Profil"><button type="button" data-act="ctab" data-id="${profBack}"><span>${CHL}Wróć</span></button>${d.ci?`<button type="button" data-act="club" data-id="${d.ci}"><span>Klub zawodnika</span><small>${esc(d.club)}</small></button>`:''}<button type="button" data-act="ctab" data-id="l"><span>Tabela ligi</span></button></nav></section>
    <section class="panel"><h2>Drużyna <span>${esc(d.club)}</span></h2><nav class="vmenu sqm" aria-label="Zawodnicy drużyny">${sq.map((q,i)=>q.me?`<button type="button" disabled><span><i class="pd" style="--cc:${PCOL[q.pos]}"></i>${esc(q.n)}</span><small>to Ty</small></button>`:`<button type="button" data-act="prof" data-id="${profSel.c}:${i}" aria-pressed="${i===profSel.i}"><span><i class="pd" style="--cc:${PCOL[q.pos]}"></i>${esc(q.n)}</span><small>${fmt(q.r)}</small></button>`).join('')}</nav></section>`;
    body=`<section class="panel span"><h2>Informacje główne <span>${POS[d.p.pos].n} · ${esc(d.club)}</span></h2><div class="in"><div class="idc pidc">
    <div class="idc-av"><div class="bigav pav" style="border-color:${PCOL[d.p.pos]}">${ini}</div><b>${esc(d.p.n)}</b><span class="note">Zawodnik klasy ${TNAME[tier]}</span></div>
    <div class="kvl prow">${r1('Imię',esc(d.p.n))}${r1('Pozycja',POS[d.p.pos].n)}${r1('Narodowość',flag(d.nat)+NAT[d.nat][0])}${r1('Klub',d.ci?`<button class="lnk" data-act="club" data-id="${d.ci}">${esc(d.club)}</button>`:esc(d.club))}${r1('Wiek zawodnika',pl(d.age,['rok','lata','lat']))}${r1('Wartość',fmt(d.val)+' €')}${r1('Potencjał',fmt(d.pot)+' pkt')}${r1('Gole w sezonie',d.goals)}${r1('Sponsor',d.sp>=0?esc(PSP[d.sp].n):'brak')}</div></div>
    <h3 class="sec">Umiejętności: <b class="num">${fmt(d.um)}</b> <span>potencjał ${fmt(d.pot)} · kluczowe na jego pozycji są podświetlone</span></h3>
    <div class="skg">${Object.keys(d.sk).map(k=>`<div class="kv ${w[k]?'key':''}"><span>${SK[k]}</span><b class="num">${fmt(d.sk[k])}</b></div>`).join('')}</div>
    <h3 class="sec">Porównanie z Tobą</h3>
    <div class="rewg pcmp">${cmp('Potencjał',myP,d.pot)}${cmp('Umiejętności łącznie',myU,d.um)}${cmp('Wartość w euro',value(),d.val)}</div>
    <p class="note">To zawodnik AI: jego umiejętności są dobrane do siły, z jaką gra w meczu. Profile prawdziwych graczy dojdą, gdy w lidze pojawią się kluby innych graczy.</p></div></section>`;
    return `<div class="trn"><div class="trside">${side}</div><div class="cols">${body}</div></div>`;
  }else if(clubTab==='c'&&clubSel>0&&L.t[clubSel]){
    const c=L.t[clubSel],place=sorted().findIndex(t=>t.i===clubSel)+1,rank=L.t.slice(1).filter(t=>t.s<=c.s).length,stars=Math.max(1,Math.ceil(5*rank/NR)),live=S.match&&!S.match.done,sl=S.day.spar||0;
    body=`<div class="seg span"><button class="btn ghost" data-act="ctab" data-id="l">${CHL}Tabela</button></div>
    <section class="panel span"><h2>${esc(c.n)} <span aria-label="Klasa klubu: ${stars} na 5">${'★'.repeat(stars)}<span style="color:var(--line)">${'★'.repeat(5-stars)}</span></span></h2><div class="in"><div class="clubhead">${crest(c.n)}<div class="kvs">${kv('Właściciel','klub AI')}${kv('Zawodników','11 / 11')}${kv('Liga',L.level+'. liga')}${kv('Miejsce w tabeli',place)}${kv('Punkty',c.p)}${kv('Bilans W-R-P',c.w+'-'+c.d+'-'+c.l)}${kv('Bramki',c.gf+':'+c.ga)}${kv('Siła drużyny',f1(c.s))}</div></div>
    <div class="row"><div class="grow"><span class="note">Sparing kosztuje 10 energii. Dziś zostało: ${SPAR_MAX-sl} z ${SPAR_MAX}.</span></div><button class="btn" data-act="spar" data-id="${clubSel-1}" ${sl>=SPAR_MAX||live?'disabled':''}>Zaproponuj sparing</button></div></div></section>
    <section class="panel span"><h2>Zawodnicy <span class="num">11 / 11</span></h2><div class="in"><div class="tbl"><table class="t1"><thead><tr><th>Zawodnik</th><th>Pozycja</th><th>Umiejętności</th><th>Potencjał</th><th>Gole w sezonie</th></tr></thead><tbody>
    ${squad(clubSel).map((t,i)=>`<tr><td>${plink(clubSel,i,t.n)}</td><td>${POS[t.pos].n}</td><td class="num">${fmt(profData(clubSel,i).um)}</td><td class="num">${fmt(profData(clubSel,i).pot)}</td><td class="num">${(L.sc||{})[clubSel+':'+t.n]||0}</td></tr>`).join('')}</tbody></table></div></div></section>`;
  }else if(clubTab==='z'){
    const pn={BR:'Bramkarz',OBR:'Obrońca',POM:'Pomocnik',NAP:'Napastnik'};
    body=`<section class="panel span"><h2>Zawodnicy <span class="num">11 / 11</span></h2><div class="in"><div class="tbl"><table class="t1"><thead><tr><th>Zawodnik</th><th>Pozycja</th><th>Umiejętności</th><th>Potencjał</th></tr></thead><tbody>
    ${teammates().map((t,i)=>`<tr class="${t.me?'me':''}"><td>${plink(0,i,t.n,t.me)}${t.me?' <span class="tag on">Ty</span>':''}</td><td>${pn[t.pos]}</td><td class="num">${fmt(t.me?um():profData(0,i).um)}</td><td class="num">${fmt(t.me?potential():profData(0,i).pot)}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Kliknij nazwisko, żeby zobaczyć profil zawodnika. Poza Tobą zawodnicy to AI, a ich potencjał wyznacza poziom kadry klubu i decyduje o sile składu w meczu.</p></div></section>`;
  }else if(clubTab==='s'){
    const att=Math.min(stCap(),K.fans),sp=K.sponsor;
    body=`<section class="panel"><h2>Stadion <span>poziom ${K.st}</span></h2><div class="in"><div class="kvs">${kv('Pojemność',fmt(stCap())+' miejsc')}${kv('Kibice',fmt(K.fans))}${kv('Cena biletu',fmt(ticketPrice())+' €')}${kv('Wpływ z meczu',fmt(att*ticketPrice())+' €')}</div>
    <div class="bar"><i style="width:${Math.min(100,K.fans/stCap()*100)}%"></i></div>
    <p class="note">Na mecz przychodzi tylu kibiców, ilu zmieści stadion. Kibiców przybywa po wygranych i awansach, ubywa po porażkach. Cena biletu rośnie z poziomem ligi.</p>
    ${K.st<15?`<div class="row"><div class="grow"><b>Rozbudowa do poziomu ${K.st+1}</b><div class="note">${fmt(stCap(K.st+1))} miejsc</div></div><button class="btn" data-act="stUp">Rozbuduj za ${fmt(stCost())} €</button></div>`:''}</div></section>
    <section class="panel"><h2>Sponsor <span>${sp?pl(sp.left,['mecz','mecze','meczów']):'szukam'}</span></h2><div class="in">${sp?`<div class="kvs">${kv('Sponsor',sp.n)}${kv('Za każdy mecz',fmt(sp.pay)+' €')}${kv('Premia za wygraną',fmt(sp.win)+' €')}</div><p class="note">Nowego sponsora wybierzesz po zakończeniu tej umowy.</p>`
    :`<p class="note">Wybierz jedną z ofert. Krótka umowa płaci najwięcej za mecz, długa daje wysoką premię za wygrane. Stawki zależą od ligi i liczby kibiców w chwili podpisania.</p><div>${sponsorOffers().map((o,i)=>`<div class="row"><div class="grow"><b>${o.n}</b><div class="note">${o.left} meczów · ${fmt(o.pay)} € za mecz${o.win?' · '+fmt(o.win)+' € za wygraną':''}</div></div><button class="btn" data-act="signSp" data-id="${i}">Podpisz</button></div>`).join('')}</div>`}</div></section>`;
  }else if(clubTab==='t'){
    body=`<section class="panel span"><h2>Terminarz <span>sezon ${L.season}</span></h2><div class="in"><div class="tbl"><table><thead><tr><th>Kolejka</th><th>Rywal</th><th>Siła rywala</th><th>Wynik</th></tr></thead><tbody>
    ${Array.from({length:NR},(_,r)=>r).map(r=>{const o=L.t[1+(r%NR)],x=L.res.find(y=>y.r===r);return `<tr class="${r===L.round?'me':''}"><td class="num">${r+1}</td><td>${esc(o.n)}</td><td class="num">${f1(o.s)}</td><td class="num">${x?x.ga+':'+x.gb:r===L.round?'następny mecz':''}</td></tr>`}).join('')}</tbody></table></div></div></section>`;
  }else if(clubTab==='l'){
    body=`<section class="panel span"><h2>Tabela ${L.level}. ligi <span class="sub">miejsca 1–${ZK} awans, ${NR+2-ZK}–${NR+1} spadek</span></h2><div class="in"><div class="tbl"><table><thead><tr><th>#</th><th>Klub</th><th>Siła</th><th>M</th><th>W</th><th>R</th><th>P</th><th>Bramki</th><th>Pkt</th></tr></thead><tbody>${sorted().map((t,n)=>`<tr class="${t.i===0?'me':''} ${n<ZK&&L.level>1?'zup':n>NR-ZK&&L.level<8?'zdn':''}"><td class="num">${n+1}</td><td><button class="lnk" data-act="club" data-id="${t.i}">${esc(t.n)}</button></td><td class="num">${f1(t.s)}</td><td class="num">${t.w+t.d+t.l}</td><td class="num">${t.w}</td><td class="num">${t.d}</td><td class="num">${t.l}</td><td class="num">${t.gf}:${t.ga}</td><td class="num"><b>${t.p}</b></td></tr>`).join('')}</tbody></table></div><p class="note">Zielone tło to strefa awansu, czerwone strefa spadku. Kliknij klub, żeby zobaczyć jego skład i profile zawodników.</p></div></section>
    ${(()=>{const top=Object.entries(L.sc||{}).map(([k,g])=>{const j=k.indexOf(':');return {ci:+k.slice(0,j),n:k.slice(j+1),g}}).sort((a,b)=>b.g-a.g).slice(0,10);return top.length?`<section class="panel span"><h2>Najlepsi strzelcy <span class="sub">sezon ${L.season}</span></h2><div class="in"><div class="tbl"><table><thead><tr><th>#</th><th>Zawodnik</th><th>Klub</th><th>Gole</th></tr></thead><tbody>${top.map((x,n)=>{const sq=squad(x.ci),i=sq.findIndex(q=>q.n===x.n),me=x.ci===0&&x.n===S.name;return `<tr class="${me?'me':''}"><td class="num">${n+1}</td><td>${i<0?esc(x.n):plink(x.ci,i,x.n,me)}</td><td class="num">${esc(L.t[x.ci].n)}</td><td class="num"><b>${x.g}</b></td></tr>`}).join('')}</tbody></table></div></div></section>`:''})()}
    ${(L.done||[]).length?`<section class="panel span"><h2>Zakończone mecze <span class="sub">sezon ${L.season}</span></h2><div class="in"><div class="mlog">${L.done.map(d=>`<p class="note" style="margin-top:8px">Kolejka ${d.r+1}</p><div class="rows">${d.m.map(m=>`<div class="row"><div class="grow">${esc(m.a)} – ${esc(m.b)}</div><div class="v num">${m.ga}:${m.gb}</div></div>`).join('')}</div>`).join('')}</div></div></section>`:L.last.length?`<section class="panel span"><h2>Ostatnia kolejka</h2><div class="in"><div class="rows">${L.last.map(m=>`<div class="row"><div class="grow">${esc(m.a)} – ${esc(m.b)}</div><div class="v num">${m.ga}:${m.gb}</div></div>`).join('')}</div></div></section>`:''}
    ${(S.lgHist||[]).length?`<section class="panel span"><h2>Historia ligi</h2><div class="in"><div class="tbl"><table><thead><tr><th>Sezon</th><th>Twój klub</th><th>Liga</th><th>Mistrz ligi</th><th>Twoje miejsce</th></tr></thead><tbody>${S.lgHist.map(x=>`<tr class="${x.place===1?'me':''}"><td class="num">${x.no}</td><td>${esc(x.club)}</td><td class="num">${x.level}. liga</td><td class="num">${esc(x.champ)}</td><td class="num">${x.place} z ${x.n}</td></tr>`).join('')}</tbody></table></div></div></section>`:''}`;
  }else{
    const evs=K.log.filter(e=>!evOld(e)&&(!evF||(evF==='m')===evIsM(e))),pages=Math.max(1,Math.ceil(evs.length/EV_PER)),pg=Math.max(0,Math.min(pages-1,evPg)),stars=Math.max(1,Math.ceil((9-L.level)*5/8));
    const live=S.match&&!S.match.done,place=sorted().findIndex(t=>t.i===0)+1,last=L.res.slice(-5),c2=(a,b)=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`;
    // Przegląd: klub, najbliższe mecze, wydarzenia i kawałek tabeli, ten sam układ co w pozostałych zakładkach klubu
    // prawa kolumna (mecze i tabela) dostaje tyle wierszy, żeby zrównać się z wydarzeniami po lewej
    const evn=Math.min(EV_PER,evs.length),nT=Math.max(5,Math.round(evn*1.46-2+(pages>1?1.4:0)));
    const sv=+(MYN&&MYN.s)||0,m=LG&&LG.mine,cr=m?clubCrest({id:m.id,n:K.name}):crest();
    body=`${klTodo()}<section class="panel jobm clov"><div class="in"><div class="jobh"><i class="jobic clcr" aria-hidden="true">${cr}</i><div><h2${nmL(K.name)}>${esc(K.name)}${clStar(K.name)}</h2><p>${MYN?LGN[MYN.lg]+' · '+MYN.place+'. miejsce':'poza ligą'}</p></div>${stPic(K.st)}${m?'<button class="tdb gh prm" type="button" data-act="myclub">Profil klubu</button>':''}</div>
    <div class="kst jobn ksn">${clSg('sila',myStr(),'Siła drużyny','sk')}${clSg('zgranie',K.zg+'%','Zgranie','rz')}${clSg('budzet',eurK(K.budget),'Budżet klubu','fi')}${clSg('kibice',fmt(K.fans),'Kibice, miejsc '+fmt(stCap()),'s')}</div>
    ${starLine(sv)}
    ${klForm()}</div></section>
    <div class="clrt"><section class="panel jobx clrn"><h2>Najbliższe mecze</h2><div class="in">${myNext3(evn<5?3:5)}${xiOut()?'<p class="tdn xiout"><b>Nie ma Cię w jedenastce.</b> <button class="lnk" type="button" data-act="ctab" data-id="sk">Popraw skład</button></p>':''}</div></section>${myTable5(nT)}</div>
    <section class="panel jobm clev"><div class="in"><div class="tdh"><b>Wydarzenia</b><div class="subtabs" role="group" aria-label="Rodzaj wydarzeń">${[['','Wszystkie'],['m','Mecze'],['i','Klub']].map(f=>`<button type="button" data-act="evf" data-id="${f[0]}" aria-pressed="${evF===f[0]}">${f[1]}</button>`).join('')}</div></div>
    ${evs.length?`<ul>${evs.slice(pg*EV_PER,pg*EV_PER+EV_PER).map(evRow).join('')}</ul>`:`<p class="tdn">${K.log.length?'Brak wydarzeń tego rodzaju.':'Nic się jeszcze nie wydarzyło.'}</p>`}
    ${pages>1?`<div class="clpg"><button class="tdb gh" type="button" data-act="evpg" data-id="-1" ${pg>0?'':'disabled'}>Nowsze</button><span class="num">${pg+1} z ${pages}</span><button class="tdb gh" type="button" data-act="evpg" data-id="1" ${pg<pages-1?'':'disabled'}>Starsze</button></div>`:''}</div></section>`;
  }
  return own?`<div class="trv3 jobv klv">${tabs}<div class="cols">${body}</div></div>`:tabs?`<div class="trn"><div class="trside">${tabs}</div><div class="cols">${body}</div></div>`:`<div class="cols">${body}</div>`;
}
const CLUBNAV={klub:{t:[['g','Przegląd'],['hi','Historia'],['s','Stadion'],['bd','Budynki klubowe'],['mt','Materiały'],['fi','Finanse i sponsor'],['sk','Skład i taktyka'],['rz','Rozwój drużyny'],['rt','Rynek transferowy'],['pm','Zarząd'],['pr','Prośby'],['kk','Karty klubowe']]},
  mecz:{t:[['m','Mecz']]},
  liga:{t:[['l','Tabela'],['t','Terminarz'],['pir','Ligi polskie'],['k','Kluby'],['f','Szukaj zawodnika']],x:['c','p']},
  rozgrywki:{t:[['r','Puchar Krajowy i sparingi'],['eu','Puchary europejskie']]}};
document.addEventListener('click',e=>{if(e.target&&e.target.dataset&&e.target.dataset.osrx){osrSel='';render()}});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&osrSel){osrSel='';render()}});
function goClub(id){osrSel='';for(const g in CLUBNAV)if(CLUBNAV[g].t.some(x=>x[0]===id)||(CLUBNAV[g].x||[]).includes(id)){if(g==='liga'){lgOld=['c','p','f'].includes(id);if(tab!=='liga')viaClub=true;if(id==='l')lgTab='t';if(id==='t')lgTab='m'}if(id==='r')cupTab='k';if(id==='eu')cupTab='lm';clubTab=id;goTab(id==='eu'?'europa':g);return}}
function tidyNotes(){
  if(!document.querySelectorAll)return;
  document.querySelectorAll('#view .in>p.note').forEach(p=>{if(p.textContent.length<150)return;const pv=p.previousElementSibling;if(pv&&pv.tagName==='DETAILS'&&pv.dataset.tidy){pv.appendChild(p);return}const d=document.createElement('details'),s=document.createElement('summary');d.className='hint';d.dataset.tidy='1';s.textContent='Jak to działa';p.parentNode.insertBefore(d,p);d.appendChild(s);d.appendChild(p)});
}
function clubHero(){
  const K=S.club,L=S.lg,NR=L.t.length-1,opp=L.t[1+(L.round%NR)],live=S.match&&!S.match.done,place=sorted().findIndex(t=>t.i===0)+1,me=strength(),last=L.res.slice(-5);
  const tile=(i,v,n)=>`<div><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${i}</svg><b class="num">${v}</b><span>${n}</span></div>`;
  return `<section class="panel span"><div class="hero-in"><div class="hero-club">${crest()}<div><h2 class="hero-n">${esc(K.name)}</h2><div class="chips"><span class="tag on">${MYN?LGN[MYN.lg]:'poza ligą'}</span>${MYN?`<span class="tag">${MYN.place}. miejsce</span><span class="tag">sezon ${MYN.season}</span>`:''}</div>
  <div class="formrow" role="img" aria-label="Forma w ostatnich meczach ligowych">${last.length?last.map(x=>`<i class="fd ${x.ga>x.gb?'w':x.ga<x.gb?'l':''}" title="${esc(x.opp)} ${x.ga}:${x.gb}">${x.ga>x.gb?'W':x.ga<x.gb?'P':'R'}</i>`).join(''):'<span class="note">Sezon jeszcze bez meczu</span>'}</div></div></div>
  ${lgNextHtml()}</div>
  <div class="tiles">${tile(ICON.bank,short(K.budget)+' €','budżet klubu')}${tile(ICON.stadion,fmt(Math.min(stCap(),K.fans))+' / '+fmt(stCap()),'kibice na stadionie')}${tile(ICON.ranking,K.zg+'%','zgranie')}${tile(ICON.gwiazdy,fmt(K.q),'potencjał kadry')}${tile(ICON.praca,K.sponsor?esc(K.sponsor.n):'brak','sponsor')}${tile(ICON.fabryka,fmt(K.lastInc||0)+' €','ostatni mecz')}</div></section>`;
}
const PCOL={BR:'#e0a11b',OBR:'#3b8bd9',POM:'#2fa565',NAP:'#d9523f'};
let xiSel=null,dragB=null;
let xiPick=null;
// Skład bierze się z danych mojej ligi. Jeśli akurat wczytana jest inna liga (po przeglądaniu tabel innych krajów),
// wracam do swojej: z pamięci od razu, a w tle odświeżam z serwera.
let xiTry=0,xiWait=null;
function ensureMyLg(){const m=LG&&LG.mine;if(!m||!m.lg||LG.lg===m.lg)return;lgSel=m.lg;lgMine=false;lgDay=-1;if(lgTab==='c')lgTab='t';const c=LGMEM[m.lg];if(c){const at=c.at;lgTake(c.d);lgAt=at;LGMEM[m.lg].at=at}lgTry=0;lgFetch()}
// Asystent: jeden z graczy w klubie, któremu właściciel dał tę rolę. Taktyka klubu leży w stanie właściciela, więc asystent dostaje jej kopię z serwera (AS),
// a zmiany idą akcją asst. Widoki składu i taktyki są te same co u właściciela.
let AS=null,asAt=0;
function isAsst(){return !!(S&&!S.club&&S.team&&LG&&LG.mine&&LG.mine.a)}
function clK(){return S.club||AS||{}}
// Ekrany stadionu, budynków, materiałów i rozwoju są te same co u właściciela: na czas rysowania podstawiam klub, który asystent dostał z serwera
function asBoss(fn){const me=S;BOSS={w:AS.w,p:AS.p};S={...me,club:{...AS.k,name:me.team.n},lg:{season:AS.se,res:[],t:[]}};try{return fn()}finally{S=me;BOSS=null}}
const AS_ACT=new Set(['tx','lineup','stUp','bld','sqtUp','ccamp','matBuy']),AS_V={s:()=>stadView(),bd:()=>bldView(),mt:()=>matView(),rz:()=>devView()};
function asLoad(){if(isAsst()&&Date.now()-asAt>45000){asAt=Date.now();setTimeout(()=>srv('asst','get'),0)}}
function xiClub(){if(LGX){if(!SP||Date.now()-spAt>45000)spFetch();return SP&&SP.own&&SP.tm&&SP.id===LGX.id?{id:SP.id,n:SP.n,o:S.name,tm:SP.tm,s:SP.s,pl:[]}:null}ensureMyLg();return LG&&LG.mine&&(LG.mine.r==='o'||LG.mine.a)&&LG.lg===LG.mine.lg?LG.clubs.find(x=>x.id===LG.mine.id):null}
const AIC=999999000;let sqSel=null;
function lineOf(cn,i){return i===0?'BR':i<=cn[0]?'OBR':i<=cn[0]+cn[1]?'POM':'NAP'}
// Numery zawodników komputera: 0-10 jedenastka (na ławce o 30 wyższe), 20-26 ławka, 50-53 kupieni na rynku
function aiId(p,slot){return p.q==null?slot:(p.q>=30&&p.q<=40?p.q-30:p.q)}
// Atak, obrona i pomoc z pierwszej jedenastki: ten sam wzór co na serwerze, żeby po zamianie od razu było widać nową siłę
function teamLines(xi,cn,zg){let gk=0,df=0,md=0,fw=0;xi.forEach((p,i)=>{const r=+(p&&p.r)||0,L=lineOf(cn,i);if(L==='BR')gk+=r;else if(L==='OBR')df+=r;else if(L==='POM')md+=r;else fw+=r});
  const all=(gk+df+md+fw)/11,zk=(.8+.002*(+zg||0))/2,r1=v=>Math.round(v*10)/10;return {A:r1(((fw+.25*md)/3.75+all)*zk),D:r1(((df+.25*md+1.2*gk)/5.95+all)*zk),M:r1(((md+.2*(df+fw))/4.4+all)*zk)}}
// Zamiana w składzie: dwa kliknięcia, zawodnik z boiska i rezerwowy albo dwóch z boiska. Nie na swojej pozycji zawodnik gra z 65% siły (OFFP, na serwerze off_pos), bramkarza zastępuje tylko bramkarz.
// Na serwer idzie 11 numerów: gracz ma swój, zawodnik komputera 999999000 + własny. Wystawiony na inną linię (1 obrona, 2 pomoc, 3 atak) dostaje ją w numerze: tak samo czyta to club_team_try
const OFFP=.65,XLN=['BR','OBR','POM','NAP'];
function natOf(p,L){return p&&p.p||L}
function xiFull(p){return p.x?Math.round((+p.r||0)/OFFP):+p.r||0}
function xiCode(p,i,cn){p=p||{};const L=lineOf(cn,i),r=natOf(p,L)===L?0:XLN.indexOf(L);return p.n?+p.i+(r?9e8+r*1e7:0):AIC+r*100+aiId(p,i)}
function xiPut(p,from,to,cn){const nat=natOf(p,from==null?null:lineOf(cn,from)),full=xiFull(p),q={...p,p:nat};delete q.x;if(!p.n){const id=aiId(p,from==null?0:from);if(id===to)delete q.q;else q.q=id<=10?30+id:id}
  q.r=full;if(to!=null&&nat!==lineOf(cn,to)){q.x=1;q.r=Math.round(full*OFFP)}return q}
// czy zawodnik o swojej pozycji nat może stanąć w linii L: w bramce tylko bramkarz, bramkarz tylko w bramce
function xiMay(nat,L){return (nat==='BR')===(L==='BR')}
function sqSwap(id){
  const c=xiClub(),T=c&&c.tm;if(!T||!Array.isArray(T.xi))return;
  if(!sqSel){sqSel=id;return}
  if(sqSel===id){sqSel=null;return}
  const a=sqSel.split(':'),b=id.split(':'),cn=T.c||[4,4,2];if(a[0]==='b'&&b[0]==='b'){sqSel=id;return}
  const two=a[0]===b[0],i=+(a[0]==='x'?a[1]:b[1]),k=+(two?b[1]:a[0]==='b'?a[1]:b[1]),P=T.xi[i],Q=two?T.xi[k]:(T.bench||[])[k];
  if(!P||!Q){sqSel=null;return}
  const L=lineOf(cn,i),L2=two?lineOf(cn,k):null;
  if(!xiMay(natOf(Q,L2),L)||two&&!xiMay(natOf(P,L),L2)){showToast('W bramce może stać tylko bramkarz, a bramkarz nie gra w polu.');return}
  T.xi[i]=xiPut(Q,two?k:null,i,cn);if(two)T.xi[k]=xiPut(P,i,k,cn);else{const o=xiPut(P,i,null,cn);if(!o.n)o.b=1;T.bench[k]=o}
  T.man=true;Object.assign(T,teamLines(T.xi,cn,T.zg));c.s=Math.round((T.A+T.D+T.M)/3*10)/10;
  if(MYN){MYN.s=c.s;MYN.adm=[T.A,T.M,T.D]}
  sqSel=null;xiPick=null;lgAt=Date.now()-278000;srv('lineup',T.xi.map((p,n)=>xiCode(p,n,cn)));
}
// Zaznaczenie w składzie: kogo można teraz kliknąć (may), kto po zamianie zagra na swojej pozycji (ok) i jaką będzie miał siłę (r)
function xiHint(T,cn,id){
  if(!sqSel||sqSel===id)return null;const s=sqSel.split(':'),q=id.split(':'),get=z=>z[0]==='x'?T.xi[+z[1]]||{}:(T.bench||[])[+z[1]]||{},lin=z=>z[0]==='x'?lineOf(cn,+z[1]):null,A=get(s),B=get(q),la=lin(s),lb=lin(q),na=natOf(A,la),nb=natOf(B,lb);
  if(s[0]==='b'&&q[0]==='b')return {may:0,ok:0,r:null};
  const may=(!la||xiMay(nb,la))&&(!lb||xiMay(na,lb)),okA=!lb||na===lb,okB=!la||nb===la;return {may:may?1:0,ok:may&&(okA&&okB||la===lb)?1:0,r:may&&la&&!okB?Math.round(xiFull(B)*OFFP):null}}
function xiReal(T){return T.xi.map((p,i)=>p&&p.n?{...p,slot:i,inXi:1}:null).filter(Boolean).concat((T.bench||[]).filter(p=>p&&p.n).map(p=>({...p,inXi:0})))}
function xiPanel(){
  if(!LG||Date.now()-lgAt>300000)lgFetch();
  const c=xiClub(),T=c&&c.tm;
  if(T)xiTry=0;else if((!LG||(LG.mine&&LG.mine.r==='o'))&&xiTry<6&&!xiWait){xiTry++;xiWait=setTimeout(()=>{xiWait=null;if(tab==='klub'&&clubTab==='sk'){lgTry=0;lgFetch()}},3500)}
  if(!T)return `<section class="trday span"><p class="tdn">${!LG||LGX||(LG.mine&&(LG.lg!==LG.mine.lg||LG.mine.r==='o'))?'Wczytuję skład z serwera.':'Skład pojawi się, gdy Twój klub będzie w lidze.'}</p></section>`;
  const cn=T.c||[4,4,2],posOf=i=>POS[lineOf(cn,i)].n.toLowerCase(),sel=sqSel?sqSel.split(':'):null;
  const rowOf=(p,inXi,idx)=>{p=p||{};const re=!!p.n,id=(inXi?'x:':'b:')+idx,me=sqSel===id,pos=inXi?lineOf(cn,idx):p.p,H=xiHint(T,cn,id),can=!!(H&&H.may),P={n:p.n,bot:!re,pot:p.r,pos,k:p.k},pn=POS[p.p]?POS[p.p].n+(inXi&&p.x?', gra jako '+posOf(idx):''):POS[pos]?POS[pos].n:'';
    return `<tr class="${me||re&&!sel?'me':''}${inXi?'':' bn'}"><td><button class="skx${can?H.ok?' can':' can np':''}" type="button" data-act="sqsel" data-id="${id}" aria-pressed="${me}">${me?'wybrany':can?(inXi?(sel[0]==='x'?'zamień':'zdejmij'):'wstaw'):inXi?'gra':'ławka'}</button></td><td><span class="bfn">${re?plFace(p.n):bFc(LG.lg,c,p,idx)}<span class="skn2"><b>${re?esc(p.n):aiLink(c,p.q!=null?p.q:idx,bNm(LG.lg,c,p,idx))}</b><small>${pn}${p.sg?' · '+(MKC[p.cl]||'transfer'):''}</small></span></span></td>${upCells(c,P).replace('<td class="num">','<td class="num kdt">')}<td class="num">${p.f!=null?p.f+'%':'–'}</td>${skAll?kCells(c,P):''}</tr>`};
  const nc=skAll?14:5,grp=t=>`<tr class="skg2"><th colspan="${nc}">${t}</th></tr>`;
  return `<section class="trday span"><div class="tdh"><b>Zawodnicy</b><button class="lnk" type="button" data-act="skall">${skAll?'Ukryj umiejętności':'Pokaż umiejętności'}</button></div>
  <div class="tbl"><table class="drk skz${skAll?' all':''}"><thead><tr><th></th><th>Zawodnik</th><th class="kdt">UM</th><th>Potencjał</th><th>Forma</th>${skAll?kHead():''}</tr></thead><tbody>${grp('Jedenastka')}${T.xi.map((p,i)=>rowOf(p,1,i)).join('')}${grp('Ławka')}${(T.bench||[]).map((p,i)=>rowOf(p,0,i)).join('')}</tbody></table></div></section>
  <div class="span trmin">${clHow('Jak działa skład',`<p class="note">Skład automatyczny wystawia najmocniejszych na każdej pozycji po uwzględnieniu formy. Po Twojej zamianie grają ci, których wybrałeś, dopóki nie wrócisz do składu automatycznego. Każdego zawodnika z pola możesz wystawić w obronie, pomocy albo ataku, ale nie na swojej pozycji gra z 65% siły. W bramce stoi tylko bramkarz. Przestawienie w tej samej linii, na przykład z boku na środek, siły nie zmienia.</p><p class="note">Siła drużyny liczy się z pierwszej jedenastki. Kadra ma zawsze 18 zawodników, a zawodnicy komputera mają ${S.club?Math.round(aiShare()*100)+'% Twojego potencjału':'część potencjału właściciela'}. Wchodzą z ławki sami około 58., 67. i 76. minuty.</p><p class="note">Twoja forma spada o 8% po każdym meczu i wraca z czasem. Forma zawodników komputera zmienia się dwa razy na dobę, około 4:00 i 16:00.</p>${skAll?`<p class="note">${KNOTE}</p>`:''}`)}</div>`;
}
let skAll=innerWidth>=1240; // na szerokim ekranie jest miejsce, więc umiejętności widać od razu
// Kadra klubu z serwera: jedenastka na boisku i ławka. To ten sam skład, który wyjdzie na mecz ligi, pucharu i sparing
// Liczba na plakietce pod koszulką: pełna do miliona, potem w milionach, żeby zawsze była czytelna
function plN(n){n=+n||0;return n>=1e6?(n/1e6).toFixed(n>=1e7?1:2).replace('.',',')+' mln':fmt(n)}
// właściciel ustawił skład bez siebie: łatwo to przeoczyć, a wtedy mecz mija bez goli i statystyk
function xiOut(){const c=xiClub(),T=c&&c.tm;return !!(T&&T.man&&c.o===S.name&&Array.isArray(T.xi)&&!T.xi.some(p=>p&&p.n===S.name)&&(T.bench||[]).some(p=>p.n===S.name))}
function squadBoard(){
  const c=xiClub(),T=c&&c.tm;if(!T||!Array.isArray(T.xi))return '';
  const cn=T.c||[4,4,2],PN=XPN,sn=n=>esc(String(n).split(' ').slice(-1)[0]),lines=[[0],[],[],[]];
  for(let i=1;i<11;i++)lines[i<=cn[0]?1:i<=cn[0]+cn[1]?2:3].push(i);
  const sel=sqSel?sqSel.split(':'):null,selPos=sel?(sel[0]==='x'?natOf(T.xi[+sel[1]],lineOf(cn,+sel[1])):((T.bench||[])[+sel[1]]||{}).p):null,potOf=p=>{const q=p.n&&plOf(c,p.n);return q&&q.pot!=null?+q.pot:xiFull(p)};
  // Zawodnik w tarczy: ta sama grafika co w profilu klubu, z zaznaczaniem do zamiany
  const ball=(p,pos,nm,st,id)=>{const inXi=id[0]==='x',k=+id.slice(2),me=sqSel===id,H=xiHint(T,cn,id),can=H&&H.may,low=can&&sel[0]==='x'?H.r!=null:inXi&&!!p.x,pv=low?Math.round(potOf(p)*OFFP):potOf(p),f=p.f!=null?Math.max(0,Math.min(100,Math.round(+p.f))):null;return `<button type="button" class="xit${p.n?(p.n===S.name?' me':' real'):''}${can&&H.ok?' ok':''}${low?' np':''}${sel&&!can&&!me?' dim':''}" data-act="sqsel" data-id="${id}" aria-pressed="${me}" style="${st}--pc:${PCOL[natOf(p,pos)]}" title="${esc(nm)}, ${PN[natOf(p,pos)]}${p.x&&inXi?', gra jako '+PN[pos]+', więc słabiej':''}, potencjał ${fmt(potOf(p))}${(p.n?', gracz':', zawodnik komputera')+(f!=null?', forma '+f+'%':'')}"><span class="xif"><i class="xia"></i><i class="xib">${p.n?plFace(p.n):bFc(LG.lg,c,p,k,1)}</i><em class="num">${inXi?k+1:12+k}</em></span><strong class="num">${plN(pv)}</strong>${f!=null?`<i class="xiw${f<80?' lo':''}"><i style="width:${f}%"></i></i>`:''}<b>${sn(nm)}</b></button>`};
  let balls='';lines.forEach((ix,li)=>ix.forEach((i,j)=>{const p=T.xi[i]||{},pos=['BR','OBR','POM','NAP'][li];balls+=ball(p,pos,p.n||bNm(LG.lg,c,p,i),`left:${XPX[li]}%;top:${Math.round(1000*(ix.length>3?.03+.94*(j+.5)/ix.length:(j+1)/(ix.length+1)))/10}%;`,'x:'+i)}));
  const B=T.bench||[],bots=T.xi.map((p,i)=>[p||{},i]),fresh=T.man?B.filter(b=>b&&T.xi.some((p,i)=>p&&!p.x&&lineOf(cn,i)===b.p&&(+p.r||0)<(+b.r||0))).length:0;
  let tk=0;bots.forEach(([p,i])=>{if(((p.k||{}).d||0)>(((T.xi[tk]||{}).k||{}).d||0))tk=i});const fk=T.xi[tk]||{};
  return `<section class="panel jobm skb"><div class="in"><div class="tdh"><b>Wyjściowa jedenastka</b><span class="xil">${Object.keys(XPN).map(k=>`<i style="--pc:${PCOL[k]}">${XPN[k]}</i>`).join('')}</span></div><div class="board xitb${Math.max(...cn)<5?' x4':''}">${pitchLn()}${balls}</div></div></section>
  <section class="panel jobx"><h2>Ławka rezerwowych</h2><div class="in"><div class="xitn">${B.length?B.map((p,bi)=>ball(p,p.p,p.n||bNm(LG.lg,c,p,p.q),'','b:'+bi)).join(''):'<p class="tdn">Ławka jest pusta.</p>'}</div>
    <p class="tdn">${sqSel?'<b>Wybrany: '+(POS[selPos]?POS[selPos].n.toLowerCase():'')+'.</b> Kliknij teraz '+(sel[0]==='x'?'rezerwowego albo kogoś z boiska':'zawodnika na boisku')+'. Podświetleni zostają na swoich pozycjach, w pozostałych zamianach ktoś zagra słabiej.':'<b>Zamiana:</b> kliknij zawodnika na boisku, a potem rezerwowego albo kogoś innego z boiska. Kto gra nie na swojej pozycji, ma pomarańczową plakietkę i 65% siły.'}</p>${xiOut()?'<p class="tdn xiout"><b>Nie ma Cię w jedenastce.</b> Siedzisz na ławce, bo skład jest ustawiony ręcznie. Zamień się z kimś miejscem albo ustaw skład automatycznie.</p>':''}${fresh?`<p class="tdn"><b>Na ławce ${fresh===1?'siedzi ktoś mocniejszy':'siedzą mocniejsi'} od kogoś z jedenastki.</b></p>`:''}${banNote(T).replace('class="note"','class="tdn"')}
    <p class="tdn">Stałe fragmenty: ${esc(fk.n||bNm(LG.lg,c,fk,tk))}.</p><div>${T.man?'<button class="tdb gh" type="button" data-act="xiauto">Ustaw skład automatycznie</button>':'<span class="dok">Skład ustawia się sam</span>'}</div></div></section>`;
}
// Skład i taktyka: dwa widoki w jednej zakładce. Skład = kto gra, Taktyka = jak gramy z najbliższym rywalem.
let skTab='s';
function skSwitch(){const c=xiClub(),T=c&&c.tm,K=clK();
  return `<section class="trday span" aria-label="Drużyna"><div class="subtabs sksw" role="group" aria-label="Widok zakładki">${[['s','Skład'],['t','Taktyka']].map(b=>`<button type="button" data-act="sktab" data-id="${b[0]}" aria-pressed="${skTab===b[0]}">${b[1]}</button>`).join('')}</div>${T&&T.A!=null?`<div class="kst jobn skst gwn">${clSt(f1(+c.s||avg3(T)),'Siła drużyny')}${clSt(fmt(Math.round(T.A)),'Atak')}${clSt(fmt(Math.round(T.M)),'Pomoc')}${clSt(fmt(Math.round(T.D)),'Obrona')}${clSt(fmt(T.zg)+'%','Zgranie')}${clSt(esc(K.fm||T.fm||'4-4-2'),'Ustawienie')}</div>`:''}</section>`}
// Wynik i minuta trwającego meczu z zapisu silnika; gol z bieżącej minuty liczy się dopiero pod jej koniec, tak jak w relacji
function liveSc(x){const D=x&&mDet(x);if(!D)return null;const N=mN(D),TK=900000/N,mn=mMin(x),full=now()-x[2]*1000-mn*TK>=.7*TK,g=[0,0];for(const e of D.tl||[])if(e[2]==='g'&&(e[0]<mn||(e[0]===mn&&full)))g[e[1]]++;return {g,mn,txt:now()-x[2]*1000>=900000?'koniec':mn<1?'start':mLab(D,mn)+"'"}}
// Karta „Najbliższy mecz” w menu bocznym: mecz na żywo z wynikiem i minutą, sparing w przygotowaniu albo termin kolejnego meczu
function nextCard(){
  const card=(ttl,h,a,mid,foot,act,live)=>`<button type="button" class="nmb${live?' live':''}" data-nm="${act}"><p>${live?'<i class="lvd" aria-hidden="true"></i>':''}${ttl}</p><div class="nm"><div>${crest(h,1)}${esc(h)}</div>${mid}<div>${crest(a,1)}${esc(a)}</div></div><span class="note">${foot}</span>${live?`<span class="nmgo">${(act==='sp'?SP&&SP.own:LG&&LG.mine&&LG.mine.r==='o')?'Prowadź mecz':'Zobacz mecz'}</span>`:''}</button>`,
    scMid=sc=>sc?`<b class="nmsc num">${sc.g[0]}:${sc.g[1]}</b>`:'<i>vs</i>',t=now(),n=MYN&&MYN.next,me=S.club.name;
  if(n&&n.x&&n.x[5]==null&&n.ko<=t&&t-n.ko<16*60000){const sc=liveSc(n.x),w=n.cup?'puchar':LGN[MYN.lg].toLowerCase();if(LG&&LG.lg===MYN.lg&&Date.now()-lgAt>30000)lgFetch();
    return card('Na żywo',n.h,n.a,scMid(sc),sc?`${sc.txt} · ${w}`:`trwa · ${w}`,'lg',1)}
  if(spLive()){const m=SP.m,sc=liveSc(m);return card('Na żywo',SP.mh||SP.n||me,m[7],scMid(sc),sc?`${sc.txt} · sparing`:'trwa · sparing','sp',1)}
  const PR=spPrep();if(PR){const mine=SP.n||me;return card('Najbliższy mecz',PR.home?mine:PR.on,PR.home?PR.on:mine,'<i>vs</i>',`sparing · start za ${cdFmt(PR.ko*1000-t)}`,'sp',0)}
  return n?card('Najbliższy mecz',n.h,n.a,'<i>vs</i>',`${LGD.format(n.ko)}, ${LGT.format(n.ko)} · ${n.cup?'puchar':LGN[MYN.lg].toLowerCase()}`,'nx',0):'';
}
function nextGo(k){
  if(k==='sp'){LOCAL.evspar();return render()}
  const n=MYN&&MYN.next,my=LG&&LG.mine;lgOld=false;
  if(k==='lg'&&n&&n.x&&my&&my.lg===LG.lg&&mDet(n.x)){lgMx={k:n.cup?'c':'l',r:n.x[0],s:n.x[1]};lgTab='x'}
  else if(my&&my.lg!==LG.lg){lgSel=my.lg;lgTry=0;lgTab='m'}
  else if(k==='lg')lgTab='m';
  if(tab!=='liga')goTab('liga');else{scrollTo(0,0);render()}
}
// Najbliższy mecz mojego klubu z danych ligi: rywal, kto jest gospodarzem, termin
function myNextOpp(){const PR=spPrep();if(PR)return {opp:{id:PR.oid,n:PR.on,o:PR.oo||null,tm:PR.ot},home:!!PR.home,ko:PR.ko*1000,spar:1};const my=LG&&LG.mine;if(!my||my.lg!==LG.lg)return null;const C={};LG.clubs.forEach(c=>C[c.id]=c);const mine=x=>x[5]==null&&x[3]&&x[4]&&(x[3]===my.id||x[4]===my.id);
  const n=(LG.m||[]).filter(mine).map(x=>({x,cup:0})).concat((LG.cup||[]).filter(mine).map(x=>({x,cup:1}))).sort((a,b)=>a.x[2]-b.x[2])[0];if(!n)return null;const home=n.x[3]===my.id,opp=C[home?n.x[4]:n.x[3]];return opp&&opp.tm?{opp,home,ko:n.x[2]*1000,cup:n.cup}:null}
// Te same mnożniki co w silniku meczu na serwerze (match_sim): nastawienie, pressing, kierunek ataków, gospodarz +8%.
// tx to pięć liter: nastawienie n/o/d, pressing n/s/w, tempo w/n/s, kierunek s/m/c, pułapka 0/1. oc = [obrońcy, pomocnicy] rywala
function txLines(T,tx,home,oc){const A=+T.A||0,M=+T.M||0,D=+T.D||0,t=tx[0],p=tx[1],w=tx[3];
  return {a:A*(t==='o'?1.15:t==='d'?.85:1)*(home?1.08:1)*(w==='s'?1+.03*(4-oc[0]):w==='c'?1+.03*(4-oc[1]):1),d:D*(t==='o'?.87:t==='d'?1.18:1)*(p==='w'?.93:p==='n'?1.06:1),m:M*(p==='w'?1.1:p==='n'?.92:1)*(home?1.08:1)}}
// Klub komputera ustawia się pod rywala tuż przed meczem: słabszy gra defensywnie i wolno, mocniejszy ofensywnie i szybko, a atakuje tam, gdzie rywal ma mniej ludzi
const AIST=['zrównoważony','wysoki pressing','gra z kontry','gra na posiadanie piłki','gra skrzydłami'];
function aiStyle(id){id=+id;return Number.isInteger(id)&&id>0?(id*7+3)%5:0}
function aiTx(aiT,meT,meC,id){const sm=o=>(+o.A||0)+(+o.D||0)+(+o.M||0),x=sm(aiT)/Math.max(1,sm(meT)),st=aiStyle(id),la=(+aiT.A||0)/Math.max(1,+meT.D||0),ld=(+aiT.D||0)/Math.max(1,+meT.A||0),lm=(+aiT.M||0)/Math.max(1,+meT.M||0);
  return (x<.9?'d':x>1.4?'n':x>1.1?(ld>=.97?'o':'n'):ld<.92&&la<1.05?'d':la>1.08&&ld>=.97?'o':'n')+(st===2?'n':st===1&&x>=.9?'w':x<.9?'n':x>1.1?(ld>=1?'w':'s'):ld<.9?'n':lm>=1&&ld>=1?'w':'s')+(st===2?'s':st===3?'w':x<.9?'w':x>1.4?'n':x>1.1?(ld>=1.05?'s':'n'):'n')+(st===3&&meC[1]<5?'c':st===4&&meC[0]<5?'s':meC[0]<=3?'s':meC[1]<=3?'c':'m')+((+aiT.D||0)>1.15*(+meT.A||0)?'1':'0')}
const avg3=o=>((+o.A||0)+(+o.M||0)+(+o.D||0))/3;
function myTx(){const K=clK();return (TAC[K.tac]?K.tac:'n')+(['n','s','w'].includes(K.tp)?K.tp:'s')+(['w','n','s'].includes(K.tt)?K.tt:'n')+(['s','m','c'].includes(K.tw)?K.tw:'m')+(K.to?1:0)}
function tacLive(){
  if(isAsst()){asLoad();if(!AS)return '<section class="trday span"><p class="tdn">Wczytuję taktykę klubu…</p></section>'}
  const c=xiClub(),T=c.tm,K=clK(),N=myNextOpp(),tx=myTx(),fmK=FORMS.includes(K.fm)?K.fm:'4-4-2',cn=fmK.split('-').map(Number),wait=T.fm!==fmK,pc=v=>(v>0?'+':v<0?'−':'')+Math.abs(Math.round(v*100))+'%';
  const box=(t,k,cur,o,fx,img)=>`<div class="dcard clc txc"><h3>${t}</h3><p>${fx[cur]||'bez zmian w sile linii'}${TXH[k]&&TXH[k][cur]&&!TXH[k][cur].startsWith('bez')&&k!=='w'?'<br><b>'+cap1(TXH[k][cur])+'</b>':''}</p><div class="subtabs" role="group" aria-label="${t}">${o.map(x=>`<button type="button" data-act="tx" data-id="${k}:${x[0]}" aria-pressed="${cur===x[0]}">${x[1]}</button>`).join('')}</div></div>`;
  let head='',duels='',oc=[4,4],fmHint='';
  if(N){const O=N.opp,OT=O.tm,ai=!O.o;oc=Array.isArray(OT.c)?OT.c:[4,4,2];const otx=ai?aiTx(OT,T,cn,N.spar&&O.id<0?0:O.id):'nsnm0',me=txLines(T,tx,N.home,oc),op=txLines(OT,otx,!N.home,cn),pos=Math.round(100*Math.pow(Math.max(1,me.m),.6)/(Math.pow(Math.max(1,me.m),.6)+Math.pow(Math.max(1,op.m),.6)));
    const AT={o:'ofensywnie',d:'defensywnie',n:'normalnie'},AP={w:'wysokim pressingiem',n:'niskim pressingiem',s:'średnim pressingiem'},AS={s:'szybko',w:'wolno',n:'w normalnym tempie'},AD={s:'skrzydłami',c:'środkiem',m:'raz skrzydłami, raz środkiem'};
    const duel=(l,r,x,y)=>{const p=Math.round(100*x/Math.max(1,x+y));return `<div class="duel"><span>${l} <b class="num">${fmt(Math.round(x))}</b></span><div class="bar" role="img" aria-label="${l}: ${p}% przewagi w tym pojedynku"><i style="width:${p}%"></i></div><span><b class="num">${fmt(Math.round(y))}</b> ${r}</span></div>`};
    head=`<section class="panel jobm"><div class="in"><div class="jobh"><i class="jobic clcr" aria-hidden="true">${N.spar?crest(O.n,1):clubCrest(O)}</i><div><h2>${N.spar?esc(O.n):`<button class="lnk" type="button" data-act="lgclub" data-id="${O.id}">${esc(O.n)}</button>`}</h2><p>${N.spar?'sparing':N.cup?esc(LGC[LG.lg]||'puchar'):'liga'} · ${LGD.format(N.ko)}, ${LGT.format(N.ko)} · ${N.home?'u siebie':'na wyjeździe'}</p></div></div>
      <div class="kst jobn">${clSt(f1(avg3(T)),'Twoja siła')}${clSt(f1(avg3(OT)),'Siła rywala')}${clSt(esc(OT.fm||'–'),'Ustawienie rywala')}${clSt(pos+'%','Twoje posiadanie')}</div>
      <div class="duels">${duel('Twój atak','ich obrona',me.a,op.d)}${duel('Twoja pomoc','ich pomoc',me.m,op.m)}${duel('Twoja obrona','ich atak',me.d,op.a)}</div></div></section>`;
    duels=`<section class="panel jobx"><h2>Czego się spodziewać</h2><div class="in"><p class="tdn">${ai?`Zagra <b>${AT[otx[0]]}</b>, <b>${AP[otx[1]]}</b> i <b>${AS[otx[2]]}</b>, a atakować będzie <b>${AD[otx[3]]}</b>${otx[4]==='1'?', z pułapką ofsajdową':''}.`:`Klub prowadzi ${esc(O.o)}. Taktykę może zmienić do samego meczu.`}</p>${ai?`<p class="tdn">Jego styl to ${AIST[aiStyle(N.spar&&O.id<0?0:O.id)]}. Trener ustawia się pod rywala i reaguje na wynik w trakcie meczu.</p>`:''}<p class="tdn">${N.home?'Grasz u siebie: atak i pomoc +8%.':'Grasz na wyjeździe: rywal ma atak i pomoc +8%.'}</p>${wait?'<p class="tdn"><b>Zmieniłeś ustawienie.</b> Paski przeliczą się w ciągu pół minuty.</p>':''}</div></section>`;
    if(ai)fmHint=otx[3]==='s'&&cn[0]<=3?', a ten rywal pójdzie skrzydłami':otx[3]==='c'&&cn[1]<=3?', a ten rywal pójdzie środkiem':'';
  }else head='<section class="trday span"><p class="tdn">Nie ma jeszcze wyznaczonego meczu. Taktyka zapisuje się od razu i zagra w najbliższym.</p></section>';
  const ds=pc(.03*(4-oc[0])),dc=pc(.03*(4-oc[1]));
  return `${head}${duels}<div class="span trmin"><div class="dgrid">
  ${box('Ustawienie','f',fmK,FORMS.map(f=>[f,f]),{[fmK]:cn[0]+' w obronie, '+cn[1]+' w pomocy, '+(cn[2]||0)+' w ataku'+fmHint})}
  ${box('Nastawienie','a',tx[0],[['d','Defensywne'],['n','Normalne'],['o','Ofensywne']],{d:'atak −15%, obrona +18%',o:'atak +15%, obrona −13%'})}
  ${box('Pressing','p',tx[1],[['n','Niski'],['s','Średni'],['w','Wysoki']],{n:'pomoc −8%, obrona +6%, mniej fauli',w:'pomoc +10%, obrona −7%, więcej fauli'})}
  ${box('Tempo gry','t',tx[2],[['w','Wolne'],['n','Normalne'],['s','Szybkie']],{w:'o 9% mniej akcji, dobre dla słabszego',n:'zwykła liczba akcji',s:'o 9% więcej akcji, dobre dla mocniejszego'})}
  ${box('Kierunek ataków','w',tx[3],[['s','Skrzydłami'],['m','Mieszane'],['c','Środkiem']],N?{s:'z tym rywalem atak '+ds,c:'z tym rywalem atak '+dc,m:'skrzydłami byłoby '+ds+', środkiem '+dc}:{s:'lepsze, gdy rywal ma mało obrońców',c:'lepsze, gdy rywal ma mało pomocników',m:'bez zmian'})}
  ${box('Pułapka ofsajdowa','o',tx[4],[['0','Wyłączona'],['1','Włączona']],{0:'bez ryzyka',1:'łapie co dziesiątą akcję, ale strzał po wyrwaniu groźniejszy o 30%'})}</div>
  ${clHow('Jak działa taktyka','<p class="note">Każda zmiana zapisuje się od razu i działa w lidze, pucharze i sparingu. Paski pokazują, kto wygrywa pojedynek linii: zielone to Ty, niebieskie rywal. W trakcie meczu taktykę i zawodników zmieniasz na stronie meczu, najwyżej trzy razy.</p><p class="note">Więcej zawodników w linii to mocniejsza linia. Skrzydłami dostajesz +3% ataku za każdego obrońcę, którego rywalowi brakuje do czterech, a −3% za każdego ponad czterech; środkiem tak samo liczą się pomocnicy.</p><p class="note">Przy wyrównanych drużynach decyduje odpowiedź na taktykę rywala. Trafna daje groźniejsze sytuacje Tobie i odbiera je rywalowi, zła działa odwrotnie. Im większa różnica sił, tym mniej to znaczy.</p><p class="note">Ze słabszym składem gra defensywna i wolna zmniejsza rozmiar porażki, a z mocniejszym ofensywna i szybka daje więcej goli. Pułapka opłaca się na rywala ze słabym atakiem.</p>')}</div>`;
}
// Linie boiska: pola karne i koło trzymają proporcje do wysokości (68 m), więc nie spłaszczają się na szerokim ekranie
function pitchLn(){
  const half='<path d="M0 138.500H165V541.500H0M0 248.500H55V431.500H0M165 266.900A91.500 91.500 0 0 1 165 413.100M0 10A10 10 0 0 0 10 0M0 670A10 10 0 0 1 10 680"/><path class="gl" d="M0 303.400H-18V376.600H0"/><circle class="dt" cx="110" cy="340" r="3.500"/>';
  return `<svg class="pln" aria-hidden="true"><rect width="100%" height="100%"/><line x1="50%" x2="50%" y1="0" y2="100%"/>
    <svg width="50%" height="100%" viewBox="0 0 300 680" preserveAspectRatio="xMinYMid meet">${half}</svg>
    <svg x="50%" width="50%" height="100%" viewBox="0 0 300 680" preserveAspectRatio="xMaxYMid meet"><g transform="matrix(-1 0 0 1 300 0)">${half}</g></svg>
    <svg width="100%" height="100%" viewBox="0 0 200 680"><circle cx="100" cy="340" r="91.500"/><circle class="dt" cx="100" cy="340" r="3.500"/></svg></svg>`;
}
function skSplit(){return `<div class="split span"><div>${boardPanel()}</div><div>${tacPanel()}</div></div>`}
function clubHue(){if(!S||!S.club)return null;if(S.club.hue!=null)return S.club.hue;let x=0;for(const ch of S.club.name)x=(x*31+ch.charCodeAt(0))>>>0;return x%360}

function boardPanel(){
  const K=S.club,M=S.match,live=M&&!M.done,T=matchTeam(live?M:null),B=bench(),on=benchOn(live?M:null),zg=1+(K.zg||0)/400,L=lineIdx(T,fmOf(K.fm)),sn=n=>esc(String(n).split(' ').slice(-1)[0]),X=[7,28,53,79],PN={BR:'bramkarz',OBR:'obrońca',POM:'pomocnik',NAP:'napastnik'};
  if(xiSel!=null&&(!B[xiSel]||on.has(xiSel)))xiSel=null;
  let balls='';[[L[0]],L[1],L[2],L[3]].forEach((ix,li)=>ix.forEach((i,j)=>{const q=T[i],ok=xiSel!=null&&!q.me&&B[xiSel].pos===q.pos;
    balls+=`<button type="button" class="ball${q.pos==='BR'?' gk':''}${q.me?' me':''}${ok?' ok':''}" style="left:${X[li]}%;top:${Math.round(1000*(j+1)/(ix.length+1))/10}%;--pc:${PCOL[q.pos]}" data-act="bput" data-id="${i}" data-s="${i}" data-pos="${q.me?'':q.pos}" aria-label="${esc(q.n)}, ${PN[q.pos]}, potencjał ${fmt(q.r/zg)}${q.me?', to Ty':''}"><i class="num">${fmt(q.r/zg)}</i><span>${sn(q.n)}</span></button>`}));
  const bn=B.map((b,bi)=>{const used=on.has(bi),slot=Object.keys(K.xi||{}).find(k=>K.xi[k]===bi);
    return `<button type="button" class="ball${b.pos==='BR'?' gk':''}${used?' used':''}" style="--pc:${PCOL[b.pos]}" ${used?(live||slot==null?'disabled':`data-act="xi" data-id="${slot}:-1"`):`data-act="bsel" data-id="${bi}" data-b="${bi}" data-pos="${b.pos}" aria-pressed="${xiSel===bi}"`} aria-label="${esc(b.n)}, ${PN[b.pos]}, potencjał ${fmt(b.r/zg)}${used?', gra w pierwszym składzie':''}"><i class="num">${fmt(b.r/zg)}</i><span>${sn(b.n)}</span></button>`}).join('');
  return `<section class="panel span"><h2>${live?'Zmiany zawodników':'Pierwsza jedenastka'} <span>${live?'zmiany: '+(M.subs||[]).length+' z 3':'ustawienie '+(K.fm||'4-4-2')}</span></h2><div class="in">
  <div class="board" id="board">${pitchLn()}${balls}</div>
  <p class="note">Liczba na koszulce to potencjał.</p>
  <p class="zh">Ławka rezerwowych</p><div class="benchrow">${bn}</div>
  <p class="note">${live?'Przeciągnij rezerwowego na zawodnika z tej samej pozycji, żeby zrobić zmianę.':'Przeciągnij rezerwowego na zawodnika z tej samej pozycji. Wyblakła koszulka na ławce cofa zamianę.'}</p></div></section>`;
}
function boardDown(e){const el=e.target.closest&&e.target.closest('.ball[data-b]');if(el&&S&&!(e.button>0))dragB={el,bi:+el.dataset.b,pos:el.dataset.pos,x:e.clientX,y:e.clientY,on:false}}
function boardMove(e){
  const d=dragB;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.on){if(Math.hypot(dx,dy)<7)return;d.on=true;d.el.classList.add('drag');document.querySelectorAll('#board .ball').forEach(b=>b.classList.toggle('ok',b.dataset.pos===d.pos))}
  d.el.style.transform='translate('+dx+'px,'+dy+'px)';
}

const PLA=['Orkan','Sparta','Wicher','Jedność','Gwardia','Błękit','Naprzód','Zorza','Legion','Hetman','Bałtyk','Tatry','Mazur','Sokół','Promień','Huragan'],PLB=['Brzezina','Lipowo','Kamienna','Zarzecze','Sosnowa','Jaworze','Olszyna','Borowa','Wierzbica','Kalinów','Rudna','Stawki','Modrzew','Żurawie','Topolno','Dębina'];
let pirLv=0,pirC=null;
function genLeague(lv){
  const L=S.lg,key=L.season+':'+lv+':'+L.round;if(pirC&&pirC.key===key)return pirC.t;
  const N=PLA.length,t=PLA.map((a,i)=>({n:a+' '+PLB[(i*5+lv*3)%N],s:(18+i*1.6)*PU*Math.pow(3.2,8-lv),p:0,w:0,d:0,l:0,gf:0,ga:0})),cl=x=>Math.max(.15,Math.min(6,x));
  for(let r=0;r<L.round;r++){
    const rn=rnd(hsh(L.season*100+lv,r)),po=l=>{const e=Math.exp(-l);let k=0,p=1;do{k++;p*=rn()}while(p>e);return k-1},o=[0].concat(Array.from({length:N-1},(_,i)=>1+((i+r)%(N-1))));
    for(let i=0;i<N/2;i++){const A=t[o[i]],B=t[o[N-1-i]],q=Math.pow(A.s/B.s,.9),ga=po(cl(1.35*q)),gb=po(cl(1.35/q));A.gf+=ga;A.ga+=gb;B.gf+=gb;B.ga+=ga;if(ga>gb){A.w++;A.p+=3;B.l++}else if(ga<gb){B.w++;B.p+=3;A.l++}else{A.d++;B.d++;A.p++;B.p++}}
  }
  t.sort((a,b)=>b.p-a.p||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);pirC={key,t};return t;
}
function pirView(){
  const L=S.lg,lv=pirLv||L.level,own=lv===L.level,rows=own?sorted().map(t=>({...t,me:t.i===0})):genLeague(lv),ZK=zoneK(),N=rows.length;
  return `<section class="panel"><h2>Ligi polskie <span>${flag('PL')}Polska</span></h2><div class="in">
  <div class="pyr" role="group" aria-label="Szczebel ligi">${[1,2,3,4,5,6,7,8].map(l=>`<button type="button" data-act="pir" data-id="${l}" aria-pressed="${l===lv}" style="width:${30+l*8.75}%"><b>${l}. liga</b><em>${l===L.level?'Twoja liga':'16 klubów'}</em></button>`).join('')}</div>
  <p class="note">Wybierz szczebel, żeby zobaczyć jego tabelę. Z każdej ligi awansują ${ZK} kluby, ${ZK} spadają.</p>
  <div class="seg">${['Anglia','Hiszpania','Niemcy','Włochy'].map(c=>`<button class="btn ghost" disabled>${c} · wkrótce</button>`).join('')}</div></div></section>
  <section class="panel"><h2>Tabela ${lv}. ligi <span class="sub">sezon ${L.season} · po ${L.round} kolejkach</span></h2><div class="in"><div class="tbl"><table><thead><tr><th>#</th><th>Klub</th><th>M</th><th>W</th><th>R</th><th>P</th><th>Bramki</th><th>Pkt</th></tr></thead><tbody>
  ${rows.map((t,n)=>`<tr class="${t.me?'me':''} ${n<ZK&&lv>1?'zup':n>=N-ZK&&lv<8?'zdn':''}"><td class="num">${n+1}</td><td>${crest(t.n,1)}${esc(t.n)}</td><td class="num">${t.w+t.d+t.l}</td><td class="num">${t.w}</td><td class="num">${t.d}</td><td class="num">${t.l}</td><td class="num">${t.gf}:${t.ga}</td><td class="num"><b>${t.p}</b></td></tr>`).join('')}</tbody></table></div></div></section>`;
}
function trophy(c){return `<svg viewBox="0 0 84 104" aria-hidden="true"><path d="M22 8h40v26a20 20 0 0 1-40 0z" fill="${c}"/><path d="M22 14H8q0 22 18 26M62 14h14q0 22-18 26" fill="none" stroke="${c}" stroke-width="6"/><path d="M37 52h10v18H37zM24 70h36v10H24z" fill="${c}"/><rect x="16" y="80" width="52" height="14" rx="3" style="fill:var(--dim)"/><path d="M30 14v20a12 12 0 0 0 6 10" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4"/></svg>`}
function euView(){
  const E=S.eu,live=S.match&&!S.match.done,a=lgAvg();
  return Object.keys(ECUP).map(id=>{const D=ECUP[id],me=!!E&&E.id===id,open=me&&!E.out&&!E.won;
    return `<section class="panel"><h2>${id==='m'?'Puchar Mistrzów':'Puchar Europejski'} <span>${me?(E.won?'zdobyty':E.out?'odpadłeś':CUP[E.r].n):'bez kwalifikacji'}</span></h2><div class="in"><div class="cupc">${trophy(D.c)}<div class="grow"><div class="rounds">${CUP.map((rd,i)=>`<span class="${me?(i<E.r?'ok':i>E.r?'':E.out?'out':'now'):''}">${rd.n}</span>`).join('')}</div>
    <p class="note" style="margin-top:10px">${open?'Rywal: '+esc(euRival(id,E.r))+' · siła '+fmt(a*D.f[E.r])+' · premia za awans '+fmt(euPrize(D,E.r))+' €':'Kwalifikacja: '+D.q+'.'}</p><p class="note">Zdobyte: ${(S.euT||{})[id]||0}</p></div></div>
    <button class="btn" data-act="eu" ${open&&!live?'':'disabled'}>${open?(live?'Mecz trwa':'Zagraj: '+CUP[E.r].n):'Niedostępny w tym sezonie'}</button></div></section>`}).join('')+`<section class="panel span"><div class="in"><p class="note">Oba puchary mają cztery rundy bez rewanżów, a przy remisie decydują rzuty karne. Mecz kosztuje 20 energii. Rywale to zmyślone kluby z kart klubowych i są mocniejsi niż w Pucharze Krajowym. Kwalifikację zdobywasz wynikiem poprzedniego sezonu i obowiązuje ona przez jeden sezon.</p></div></section>`;
}
// ===== Typer: darmowe typowanie meczów ligowych. Zestaw 6 meczów na dzień, punkty i ranking liczy baza (tip_info, tip_save). Bez stawek i bez euro =====
let TP=null,tpAt=0,tpTry=0,tpErr=false,tpDay='d',tpQ={},tpT=0,tpSt='';
const TP_HIT=10,tpDays=()=>TP&&TP.days&&typeof TP.days==='object'?TP.days:{},tpList=k=>Array.isArray(tpDays()[k])?tpDays()[k]:[],tpOpen=m=>!m[8]&&+m[4]*1000>now(),tpPts=m=>+m[m[11]==='1'?5:m[11]==='x'?6:7]||0;
const tpYest=()=>{const d=new Date((TP?TP.d:today())+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)};
// Ile dzisiejszych meczów czeka jeszcze na typ. Bez danych z serwera wystarcza notatka w przeglądarce, żeby znaczek w menu nie kosztował zapytania.
function tpLeft(){if(!S||um()<100)return 0;if(TP&&TP.d===today())return tpList(TP.d).filter(m=>tpOpen(m)&&!m[11]).length;let v='';try{v=localStorage.getItem('jd-tip')||''}catch(e){}return v===today()||new Date(now()).toLocaleString('en-GB',{timeZone:'Europe/Warsaw',hour:'2-digit',hour12:false})>='21'?0:1}
function tpMark(){if(TP&&TP.d===today()&&!tpList(TP.d).some(m=>tpOpen(m)&&!m[11]))try{localStorage.setItem('jd-tip',today())}catch(e){}}
function tpFetch(){
  if(!sb||!sb.rpc||Date.now()-tpTry<15000)return;tpTry=Date.now();
  const bad=()=>{if(!TP){tpErr=true;if(tab==='typer')repaint()}};
  sb.rpc('tip_info').then(r=>{const d=r&&!r.error&&r.data;if(!d||typeof d!=='object')return bad();
    for(const n in tpQ){const m=(d.days&&d.days[d.d]||[]).find(x=>x[0]===+n);if(m)m[11]=tpQ[n]}
    TP=d;tpAt=Date.now();tpErr=false;tpMark();if(['typer','kariera','statystyki'].includes(tab)&&!typing())repaint()},bad)}
function tpSend(){
  clearTimeout(tpT);tpT=0;const q=tpQ,n=Object.keys(q).length;if(!n||!TP||!sb||!sb.rpc)return;tpQ={};
  const bad=()=>{tpSt='';showToast('Nie wszystkie typy się zapisały. Mecz mógł się już zacząć.');tpTry=0;tpFetch()};
  sb.rpc('tip_save',{p_day:TP.d,p:q}).then(r=>{if(!r||r.error||r.data!==n)return bad();tpSt=Object.keys(tpQ).length?'zapisuję':'zapisane';tpMark();if(tab==='typer')repaint()},bad)}
function tpPick(id){const [n,v]=id.split('|'),m=TP&&tpList(TP.d).find(x=>x[0]===+n);if(!m||!tpOpen(m)||!['1','x','2'].includes(v)||m[11]===v)return;m[11]=v;tpQ[n]=v;tpSt='zapisuję';clearTimeout(tpT);tpT=setTimeout(tpSend,600)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&tpT)tpSend()});
function tpCard(m){
  const op=tpOpen(m),res=m[8],my=m[11],b=(v,ic,n,p)=>{const w=res===v,me=my===v;return `<button type="button" class="tyb${w?' win':''}${res&&me&&!w?' bad':''}" data-act="tpick" data-id="${m[0]}|${v}" aria-pressed="${me}" ${op?'':'disabled'}>${ic}<b>${n}</b><span class="num">${+p} pkt</span></button>`};
  const st=res?(my?(my===res?`<em class="ok">trafione, +${tpPts(m)} pkt</em>`:'<em>nietrafione</em>'):'<em>bez typu</em>'):op?(my?'<em class="ok">typ oddany</em>':''):`<em>mecz trwa</em>`;
  return `<div class="tym${res||!op?' cl':''}"><div class="tyh"><span>${flag(m[1])}${esc(LGN[m[1]]||m[1])}</span>${st}${m[12]!=null&&!op?`<button class="lnk" type="button" data-act="tplm" data-id="${esc(`l|${m[1]}|${+m[12]}|${+m[13]}`)}">${res?'Przebieg':'Oglądaj'}</button>`:''}<strong class="num">${res?`${+m[9]}:${+m[10]}`:LGT.format(m[4]*1000)}</strong></div><div class="tyr">${b('1',crest(m[2],1),esc(m[2]),m[5])}${b('x','<i class="tyx" aria-hidden="true">X</i>','Remis',m[6])}${b('2',crest(m[3],1),esc(m[3]),m[7])}</div></div>`;
}
// Najtrudniejsze trafione typy tego tygodnia; najwyższy wygrywa Strzał tygodnia
function tpBest(who){
  const B=Array.isArray(TP.bt)?TP.bt:[],top=B.length?+B[0][7]:0;
  return `<section class="trday"><div class="tdh"><b>Najlepsze trafienia</b><span>ten tydzień</span></div>${B.length?`<div class="tybl">${B.map(b=>{const v=b[6]==='1'?esc(b[2]):b[6]==='2'?esc(b[3]):'remis';return `<div${+b[7]===top?' class="tp1"':''}><div><b>${who(b[0])}</b><span>typ: ${v}</span></div><div>${flag(b[1])}<span>${esc(b[2])} – ${esc(b[3])} <b class="num">${+b[4]}:${+b[5]}</b></span></div><strong class="num">${+b[7]} pkt</strong><button class="lnk" type="button" data-act="tplm" data-id="${esc(`l|${b[1]}|${+b[8]}|${+b[9]}`)}">Zobacz mecz</button></div>`}).join('')}</div><p class="tdn">Najtrudniejszy trafiony typ w tygodniu daje odznakę Strzał tygodnia i 3 losowania kart.</p>`:'<p class="tdn">Nikt jeszcze nie trafił w tym tygodniu. Lista zapełni się po dzisiejszych meczach.</p>'}</section>`}
function vTyper(){
  if(!TP||TP.d!==today()||Date.now()-tpAt>60000)tpFetch();
  const top=`${rolTabs('Typer',[['d','Dziś'],['w','Wczoraj'],['b','Najlepsze trafienia','Najlepsze']].map(t=>({a:'tpday',id:t[0],n:t[1],s:t[2],on:tpDay===t[0]})))}`;
  if(!TP)return `<div class="trv3 tpv">${top}<section class="trday"><p class="tdn">${tpErr?'Nie udało się wczytać typera. Spróbuj za chwilę.':'Wczytuję mecze.'}</p></section></div>`;
  const W=wkRange(),me=Array.isArray(TP.me)?TP.me:[0,0,0,null],L=tpList(tpDay==='d'?TP.d:tpYest()),left=L.filter(m=>tpOpen(m)&&!m[11]).length,R=Array.isArray(TP.rk)?TP.rk:[],P=Array.isArray(TP.pw)?TP.pw:[],who=n=>`<button class="lnk" type="button" data-act="gracz" data-id="${esc(n)}">${esc(n)}</button>`,need=TP_HIT-(+me[1]||0);
  const PRZ=[['1. miejsce',WKP[0].join(', '),0],['2. miejsce',WKP[1].join(', '),1],['3. miejsce',WKP[2].join(', '),2],['4–10. miejsce',WKP[3].join(', '),-1],['Strzał tygodnia','3 losowania kart',3]];
  const info=tpDay==='w'?(L.length?'Wyniki wczorajszych meczów i Twoje typy.':'Wczoraj nie było meczów do typowania.'):!L.length?'Dziś nie ma meczów do typowania. Nowy zestaw pojawia się tuż po północy.':left?`Wybierz, kto wygra, albo remis. Im trudniejszy typ, tym więcej punktów. Każdy typ zmienisz do pierwszego gwizdka.`:'Na dziś masz wszystko. Nowy zestaw pojawi się tuż po północy.';
  return `<div class="trv3 tpv tyv">${top}<section class="trday"><div class="kst jobn dst">${clSt(fmt(+me[0]||0),'Punkty w tygodniu')}${clSt((+me[1]||0)+' z '+(+me[2]||0),'Trafione')}${clSt(me[3]?me[3]+'.':'–','Miejsce')}${clSt(W.left===1?'dziś':W.left+' dni',W.left===1?'Koniec o północy':'Do końca')}</div></section>
  <div class="tpg"><div>${tpDay==='b'?tpBest(who):`<section class="trday"><div class="tdh"><b>${tpDay==='d'?'Mecze na dziś':'Wczorajsze mecze'}</b><span aria-live="polite">${tpDay==='d'?(tpSt||(left?'bez typu: '+left:'')):''}</span></div><p class="tdn">${info}</p>${L.length?`<div class="tyl">${L.map(tpCard).join('')}</div>`:''}</section>`}</div>
  <div><section class="panel jobx"><h2>Ranking tygodnia</h2><div class="in">${R.length?`<div class="cpr">${R.map(r=>`<div${r[5]?' class="me"':''}><span>${+r[4]}. ${who(r[0])}</span><b class="num">${fmt(+r[1]||0)}<small> pkt, trafione ${+r[2]||0}</small></b></div>`).join('')}</div>`:'<p class="tdn">Nikt nie ma jeszcze punktów. Pierwsze pojawią się po dzisiejszych meczach.</p>'}</div></section>
  <section class="panel jobx"><h2>Nagrody</h2><div class="in"><div class="cpr typz">${PRZ.map(p=>`<div>${p[2]<0?'<i class="tpo0"></i>':tpoI(p[2])}<span>${p[0]}</span><b>${p[1]}</b></div>`).join('')}</div><p class="tdn">Nagrody i odznaki do profilu przychodzą same w poniedziałek po północy. ${need>0?`Do nagród za miejsce potrzebujesz jeszcze ${need} ${need===1?'trafienia':'trafień'}.`:'Masz już dość trafień, żeby walczyć o miejsca.'} Przy równych punktach wyżej jest ten, kto typował wcześniej.</p></div></section>
  ${P.length?`<section class="panel jobx"><h2>Poprzedni tydzień</h2><div class="in"><div class="cpr">${P.slice(0,8).map(a=>`<div>${tpoI(+a[0]?+a[0]-1:3)}<span>${+a[0]?+a[0]+'. ':''}${who(a[1])}</span><b class="num">${+a[0]?'':'Strzał, '}${fmt(+a[2]||0)} pkt</b></div>`).join('')}</div></div></section>`:''}</div></div>
  <div class="trmin">${clHow('Zasady typera',`<p class="note">Typer jest darmowy: nic nie stawiasz i nic nie tracisz. Codziennie dostajesz ${6} meczów, po jednym z każdej ligi, i wszyscy mają ten sam zestaw. Punkty zależą od szans, które liczy ten sam silnik co mecze: faworyt daje mało, niespodzianka dużo.</p><p class="note">Meczu własnego klubu nie da się typować. Jeśli trafi do zestawu, dostajesz w jego miejsce inny. Do nagród za miejsce trzeba w tygodniu co najmniej ${TP_HIT} trafień. Strzał tygodnia dostaje każdy, kto trafił najtrudniejszy typ tygodnia. Przy równej liczbie punktów wyżej jest ten, kto ma więcej trafień.</p>`)}</div></div>`;
}
// Zaproszenia: własny link, nagrody za postępy znajomych i lista zaproszonych. Progi i nagrody liczy baza (invite_tick).
let IV=null,ivAt=0,ivTry=0;
const IV_UM=[300,1000,5000],IV_D=[3,4,7],IV_T=['40 talentu i 3 losowania kart','100 talentu i 5 losowań kart','200 talentu i pewna karta epicka'],IV_F=['','5 losowań kart',''];
const ivUrl=()=>'https://www.mojajedenastka.pl/?z='+(IV?IV.c:'');
async function ivCopy(){
  if(!IV)return;const i=$('#ivl');let ok=false;try{await navigator.clipboard.writeText(ivUrl());ok=true}catch(e){if(i){i.focus();i.select();try{ok=document.execCommand('copy')}catch(e2){}}}
  showToast(ok?'Link skopiowany':'Zaznacz link i skopiuj go ręcznie.');
}
function ivShare(){if(IV&&navigator.share)navigator.share({title:'Jedenastka',text:'Gram w Jedenastkę, darmową grę piłkarską w przeglądarce. Dołącz z mojego linku:',url:ivUrl()}).catch(()=>{})}
function vZapros(){
  if((!IV||Date.now()-ivAt>60000)&&Date.now()-ivTry>15000){ivTry=Date.now();setTimeout(()=>srv('api','inv',{}),0)}
  const L=IV&&Array.isArray(IV.l)?IV.l:[],dn=n=>n===1?'1 dzień':n+' dni',
  row=r=>{const um=+r[1]||0,d=+r[2]||0,lv=Math.min(3,+r[3]||0),full=lv<3&&!lv&&IV.n>=IV.max,q=IV_UM[lv],a=q-um,b=IV_D[lv]-d;
    const st=lv>2?'Komplet nagród':r[4]?'Nagroda wstrzymana':full?'Limit w tym sezonie':a>0||b>0?'Do nagrody: '+[a>0?fmt(Math.ceil(a))+' um':'',b>0?dn(b)+' gry':''].filter(Boolean).join(' i '):'Nagroda w drodze';
    return `<div class="ivr"><div><button class="lnk" type="button" data-act="gracz" data-id="${esc(r[0])}"><b>${esc(r[0])}</b></button><span class="num">${fmt(um)} um</span></div><div class="ivp" role="img" aria-label="odebrane progi: ${lv} z 3">${IV_UM.map((x,i)=>`<i class="${i<lv?'on':''}">${fmt(x)}</i>`).join('')}</div><span class="ivs${r[4]&&lv<3?' wt':''}">${st}</span></div>`};
  return `<div class="trv3 tpv ivv"><section class="trday"><div class="tdh"><b>Twój link</b></div><p class="tdn">Wyślij go znajomemu. Gdy założy konto z tego linku i zacznie grać, oboje dostaniecie nagrody.</p>
    <div class="ivlk"><input id="ivl" type="text" readonly aria-label="Twój link z zaproszeniem" value="${IV?esc(ivUrl()):'Wczytuję link…'}"><button class="tdb" type="button" data-act="ivcopy"${IV?'':' disabled'}>Kopiuj link</button>${navigator.share?`<button class="tdb gh" type="button" data-act="ivshare"${IV?'':' disabled'}>Udostępnij</button>`:''}</div></section>
  <div class="tpg"><div><section class="trday"><div class="tdh"><b>Zaproszeni</b><span>${IV?`nagradzani w tym sezonie: ${+IV.n||0} z ${+IV.max||10}`:''}</span></div>${L.length?`<div class="ivl">${L.map(row).join('')}</div>`:`<p class="tdn">${IV?'Nikt jeszcze nie dołączył z Twojego linku. Zaproszeni gracze pojawią się tutaj razem z postępami.':'Wczytuję listę.'}</p>`}</section></div>
  <div><section class="panel jobx"><h2>Nagrody za postępy znajomego</h2><div class="in"><div class="ivt">${[['100 um','i własny klub','','50 energii i 3 losowania kart'],...IV_UM.map((x,i)=>[fmt(x)+' um','i '+dn(IV_D[i])+' gry',IV_T[i],IV_F[i]])].map(a=>`<div><p><b class="num">${a[0]}</b> ${a[1]}</p>${a[2]?`<div class="ivg"><em>Ty</em><span>${a[2]}</span></div>`:''}${a[3]?`<div class="ivg"><em>Znajomy</em><span>${a[3]}</span></div>`:''}</div>`).join('')}</div><p class="tdn">Nagrody przychodzą same, zwykle w ciągu kilkunastu minut od spełnienia warunków.</p></div></section></div></div>
  <div class="trmin">${clHow('Zasady zaproszeń',`<p class="note">Zaproszenie działa tylko dla nowego konta, założonego z linku. Samo założenie konta nic nie daje. Dzień gry liczy się wtedy, gdy znajomy ukończy tego dnia trening. W jednym sezonie nagrody przynosi najwyżej 10 znajomych.</p><p class="note">Nagród nie ma za konta, które prowadzi ta sama osoba, a zakładanie ich jest wbrew regulaminowi. Gdy znajomy gra zwykle z tego samego internetu co Ty, nagroda dla Ciebie jest wstrzymana. Jeśli to na przykład ktoś z rodziny, napisz do administratora${ADMIN_MAIL?': '+esc(ADMIN_MAIL):''}. Sprawdzi to i odblokuje nagrodę.</p>`)}</div></div>`;
}
const VIEWS={zapros:vZapros,typer:vTyper,konto:vKonto,regulamin:vRegulamin,czat:vCzat,poczta:vPoczta,osiagniecia:vOsiagniecia,kalendarz:vKalendarz,toplisty:vToplisty,szatnia:vSzatnia,statystyki:vStatystyki,kariera:vKariera,trening:vTrening,miasto:vMiasto,klub:vKlub,mecz:vMecz,nazywo:()=>rzWrap('nz',vLive()),liga:vLigaRoute,rozgrywki:vPuchar,europa:vPuchar,reprezentacje:vNT,kadra:vNT},ALIAS={swieta:'kalendarz',ranking:'toplisty',pilkarz:'statystyki',praca:'miasto',sklep:'miasto'};
function nextPaint(){
  const nm=$('#nextm');if(nm){if(S.club&&(!LG||Date.now()-lgAt>300000))lgFetch();const hh=S.club?nextCard():'';if(hh){nm.hidden=false;if(nm._h!==hh){nm._h=hh;nm.innerHTML=hh}}else if(!S.club||(LG&&LG.mine&&LG.my&&Date.now()-lgAt<60000)||!nm._h)nm.hidden=true}
}
function sideInfo(){
  const b=$('#p-ini');if(!b)return;const ini=S.name.split(/\s+/).map(x=>x[0]||'').join('').slice(0,2).toUpperCase(),ok=typeof S.avatar==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(S.avatar);
  b.textContent='';if(document.createElement){const im=document.createElement('img');im.src=ok?S.avatar:AV0;im.alt='';b.appendChild(im)}else b.textContent=ini;
  // telefon: avatar, nazwa i poziom w drugim rzędzie górnego paska
  {const h=$('#hme');if(h){const src=ok?S.avatar:AV0,im=h.querySelector('img'),n=h.querySelector('b'),x=$('#stnx');h.hidden=false;if(x)x.hidden=false;if(im.getAttribute('src')!==src)im.src=src;if(n.textContent!==S.name)n.textContent=S.name}}
  const s=$('#av-set'),d=$('#av-del');if(s)s.textContent=ok?'Zmień avatar':'Dodaj avatar';if(d)d.hidden=!ok;
  if(S&&(!MAIL||Date.now()-mailAt>300000))mailFetch();const mb=$('#mailb');if(mb){const u=(tab==='poczta'?0:mailUnread())+(tab==='poczta'&&mailBox==='in'?0:PM?+PM.unread||0:0);mb.hidden=!u;mb.textContent=u;if(mb.parentNode&&mb.parentNode.classList)mb.parentNode.classList.toggle('hasn',!!u)}
  nextPaint();
  const pf=$('#p-form'),pb=$('#p-formbar');if(pf){pf.textContent=form()+'%';if(pb&&pb.style)pb.style.width=form()+'%'}
  ensureTrain();const set=(id,n)=>{const e=$('#nb-'+id);if(e){e.hidden=!n;e.textContent=n||'';if(e.parentNode&&e.parentNode.classList)e.parentNode.classList.toggle('hasn',!!n)}};set('osiagniecia',QUESTS.filter(q=>questState(q).ok).length+(S.sr?srInfo().rdy.length:0));srBar();set('kalendarz',(loginState().last===today()?0:1));set('swieta',xmLeft());set('typer',tpLeft());set('mecz',SP&&SP.own&&SP.left>0&&!spPrep()&&!spLive()?1:0);{const n=klWait();set('klub',n);const d=$('#tb-klub');if(d)d.hidden=!n}{const p=pspCan()?1:0;set('statystyki',p);const d=$('#tb-statystyki');if(d)d.hidden=!p}set('miasto',S.draws||0);{const d=$('#tb-miasto');if(d)d.hidden=!(S.draws>0)}
}
// ===== Samouczek: mały dymek, który przechodzi po kilku miejscach gry. Da się go pominąć w każdej chwili, a wrócić do niego można w Ustawieniach konta =====
const TUT=[
  {t:'Krótki samouczek',b:n=>'Cześć, '+n+'! Pokażę Ci krótko, od czego zacząć. Zajmie to około minuty.'},
  {t:'Twoje liczby',a:'#status',b:()=>'Um to suma umiejętności, a potencjał to Twoja siła w meczu. Energia odnawia się sama. Wydajesz ją na trening i pracę.'},
  {t:'Trening',go:'trening',a:'#view [data-act=train]',b:()=>'Kliknij „Trenuj” przy umiejętności. Trening kosztuje energię i euro, tym więcej, im wyższa umiejętność. W kolejce czeka do '+Q_MAX+' treningów, także wtedy, gdy nie grasz, a dziennie wytrenujesz do '+DAY_CAP+' energii. Zacznij od umiejętności z oznaczeniem „polecane”.'},
  {t:'Miasto',go:'miasto',a:'#view [data-act=city]',b:()=>'Praca zamienia energię na euro. W mieście są też dom, sklep, fabryka, karty legend, pojedynki i codzienne rzuty karne.'},
  {t:'Karty legend',go:'miasto',city:'karty',kt:'l',a:'#view [data-act=draw]',b:()=>'Na start masz '+pl(S.draws||0,LOS)+'. Kliknij „Losuj”, a karta od razu pokaże się na ekranie. Karty zbierasz w zestawy i wymieniasz na nagrody, płacisz nimi za sprzęt w Sklepie, a raz dziennie jedną zużyjesz na Trening z legendą. Kolejne losowania dostajesz za trening i zadania.'},
  {t:'Zadania',go:'osiagniecia',a:'#view .trday',b:()=>'Zadania podpowiadają kolejne cele i dają nagrody. Zajrzyj tu, gdy nie wiesz, co robić dalej.'},
  {t:'Liga',go:'liga',a:'#view .lgleg',b:()=>'Sześć lig krajowych po 16 klubów. Sezon to 30 kolejek, po dwie dziennie. Miejsca 1–4 dają awans do Pucharu Mistrzów, miejsca 5–8 do Pucharu Europejskiego. Jest też puchar kraju.'},
  {t:'Twój klub',go:'liga',a:'#view .rol .rog',b:()=>'Od 100 um przejmiesz klub bez właściciela: za darmo, tutaj. Rozwiń listę Liga i wybierz Kluby. Możesz też poprosić o dołączenie do klubu innego gracza. Grasz w nim Ty i dziesięciu zawodników komputera, których rozwijasz, a na rynku transferowym dokupisz lepszych. Kluby czołówki zostają dla komputera.'},
  {t:'Mecze na żywo',go:'nazywo',a:'#view .trday',b:()=>'Każdy mecz trwa 15 minut i wszyscy oglądają go w tym samym czasie, minuta po minucie. Mecz swojego klubu prowadzisz sam: masz trzy zmiany taktyki i trzy zmiany zawodników. Każda zmiana przelicza dalszy ciąg meczu.'},
  {t:'To wszystko',b:()=>'Zacznij od pierwszego treningu. Samouczek włączysz ponownie w Ustawieniach konta.'}];
// Start nowego gracza: trzy krótkie dymki, a dalej prowadzi pasek „Pierwsze kroki”. Pełny przewodnik po zakładkach włącza się w Ustawieniach konta.
const TUTN=[
  {t:'Witaj w grze',b:n=>'Cześć, '+n+'! Zaczynasz od 10 um. Pierwszy cel to 100 um i własny klub. Do tego czasu trenujesz cztery razy szybciej, więc zajmie to kilka minut.'},
  {t:'Pierwsze kroki',go:'trening',a:'#fs',b:()=>'Ten pasek zawsze pokazuje, co zrobić dalej, i daje nagrody. Jeden przycisk wystarczy, żeby zacząć.'},
  {t:'Twoje liczby',a:'#status',b:()=>'Um to suma umiejętności, a potencjał to Twoja siła w meczu. Trening kosztuje energię, a energia wraca sama.'}];
// Samouczek właściciela klubu: osobna, krótka lista kroków. Startuje sam przy pierwszym wejściu właściciela do zakładki Klub.
const TUTK=[
  {t:'Twój klub',go:'klub',ct:'g',a:'#view .clov',b:n=>n+', to Twój klub. Gra w nim Ty i dziesięciu zawodników komputera. Im więcej trenujesz, tym mocniejsza jest cała drużyna.'},
  {t:'Co teraz zrobić',go:'klub',ct:'g',a:'#view .kltd',b:()=>$('#view .kltd')?'Tu zawsze widzisz najważniejsze sprawy w klubie. Zacznij od sponsora: płaci po każdym meczu i daje codzienne zadania.':'Gdy w klubie coś na Ciebie czeka, na przykład sponsor, trening kadry albo budowa, zobaczysz to na górze tej strony.'},
  {t:'Najbliższy mecz',go:'klub',ct:'g',a:'#view .klb',b:()=>'Tu widzisz rywala i swoje szanse. Skład ustawia się sam, a zmienisz go przyciskiem „Ustaw skład”. Mecz odbędzie się także bez Ciebie.'}];
let tutI=-1,tutNew=false,tutChk=false,tutScroll=false,tutL=TUT,tutKey='jd-tut',tutCity=null;
function tutSave(v){try{localStorage.setItem(tutKey,v)}catch(e){}}
function tutClub(){if(!S||!S.club||!S.lg)return;tutHide();tutL=TUTK;tutKey='jd-tutk';tutGo(0)}
function tutHide(){tutI=-1;['#tut','#tutring'].forEach(q=>{const e=$(q);if(e)e.remove()})}
function tutEnd(){tutHide();tutSave('x');tutL=TUT;tutKey='jd-tut';skTab='s'}
function tutGo(i){
  if(!S)return;if(i>=tutL.length)return tutEnd();tutI=Math.max(0,i);tutSave(String(tutI));const st=tutL[tutI],last=tutI===tutL.length-1,club=tutL===TUTK;
  let el=$('#tut'),ring=$('#tutring');
  if(!el){el=document.createElement('div');el.id='tut';el.className='tut';el.setAttribute('role','dialog');el.setAttribute('aria-label','Samouczek');el.setAttribute('aria-live','polite');document.body.appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const k=b.dataset.t;if(k==='skip')tutEnd();else if(k==='prev')tutGo(tutI-1);else if(tutI===tutL.length-1){const k=tutL===TUTK;tutEnd();if(!k&&tab!=='trening')location.hash='trening'}else tutGo(tutI+1)})}
  if(!ring){ring=document.createElement('div');ring.id='tutring';ring.className='tutring';ring.hidden=true;document.body.appendChild(ring)}
  el.innerHTML=`<i class="tutarr"></i><div class="tuth"><b>${st.t}</b><span>${tutI+1}/${tutL.length}</span></div><div class="tutbar"><i style="width:${Math.round((tutI+1)/tutL.length*100)}%"></i></div><p>${esc(st.b(S.name.split(/\s+/)[0]))}</p><div class="tutf">${last?'':'<button type="button" class="lnk" data-t="skip">Pomiń samouczek</button>'}<span></span>${tutI>0?'<button type="button" class="btn ghost" data-t="prev">Wstecz</button>':''}<button type="button" class="btn" data-t="next">${last?(club?'Rozumiem':'Zaczynam trening'):tutI?'Dalej':'Zaczynamy'}</button></div>`;
  tutScroll=true;navClose();const ctc=(st.ct&&clubTab!==st.ct)||(st.sk&&skTab!==st.sk);if(st.ct)clubTab=st.ct;if(st.sk)skTab=st.sk;tutCity=st.city?st:null;
  if(st.go&&tab!==st.go)location.hash=st.go;else if(st.city||(st.go==='miasto'&&cityTab)){tutCityGo(st);render()}else if(ctc)render();else tutPlace();
}
// Ustawia dymek przy wskazanym elemencie: pod nim, a gdy brak miejsca, nad nim. Bez elementu dymek staje na środku
function tutPlace(){
  const el=$('#tut'),ring=$('#tutring');if(!el||tutI<0)return;const st=tutL[tutI],tb=$('#tabbar'),vw=innerWidth,vh=innerHeight-(tb&&!tb.hidden&&tb.offsetHeight?tb.offsetHeight:0),bw=el.offsetWidth,bh=el.offsetHeight;
  let a=st.a&&(!st.go||tab===st.go)?document.querySelector(st.a):null,r=a?a.getBoundingClientRect():null;if(r&&(!r.width||!r.height)){a=null;r=null}
  if(a&&tutScroll){tutScroll=false;if(r.top<70||r.bottom>vh-bh-24){a.scrollIntoView({block:'center'});r=a.getBoundingClientRect()}}
  if(!a){if(ring)ring.hidden=true;el.dataset.side='c';el.style.left=Math.max(12,(vw-bw)/2)+'px';el.style.top=Math.max(12,(vh-bh)/2)+'px';return}
  if(ring){ring.hidden=false;ring.style.left=r.left-4+'px';ring.style.top=r.top-4+'px';ring.style.width=r.width+8+'px';ring.style.height=r.height+8+'px'}
  const below=r.bottom+14+bh<=vh,above=r.top-14-bh>=8,left=Math.min(Math.max(12,r.left+Math.min(r.width,bw)/2-bw/2),vw-bw-12);
  el.dataset.side=below?'b':above?'t':'c';el.style.left=left+'px';el.style.top=(below?r.bottom+14:above?r.top-14-bh:Math.max(12,vh-bh-12))+'px';
  const ar=el.querySelector('.tutarr');if(ar)ar.style.left=Math.min(Math.max(16,r.left+Math.min(r.width,bw)/2-left-7),bw-30)+'px';
}
// Po każdym odświeżeniu widoku: start dla nowego piłkarza, wznowienie przerwanego samouczka i ponowne ustawienie dymka
function tutCityGo(st){tutCity=null;cityTab=st.city||null;if(st.kt)karTab=st.kt}
function tutAfter(){
  if(tutI>=0&&tutCity&&tutL[tutI]===tutCity&&tab===tutCity.go&&cityTab!==tutCity.city){tutCityGo(tutCity);return render()}
  if(tutNew){tutNew=false;tutChk=true;tutL=TUTN;tutKey='jd-tutn';return tutGo(0)}
  if(!tutChk){tutChk=true;let v=null;try{v=localStorage.getItem('jd-tut')}catch(e){}if(v!==null&&/^\d$/.test(v)&&+v>0){return tutGo(+v)}try{v=localStorage.getItem('jd-tutn')}catch(e){}if(v!==null&&/^\d$/.test(v)&&+v>0){tutL=TUTN;tutKey='jd-tutn';return tutGo(+v)}}
  if(tutI<0&&tab==='klub'&&S&&S.club&&S.lg){let k=null;try{k=localStorage.getItem('jd-tutk')}catch(e){}if(k===null)return tutClub()}
  if(tutI>=0)requestAnimationFrame(tutPlace);
}
addEventListener('resize',()=>{if(tutI>=0)tutPlace()});addEventListener('scroll',()=>{if(tutI>=0)tutPlace()},{passive:true});
document.addEventListener('keydown',e=>{if(tutI>=0&&e.key==='Escape')tutEnd()});
// Pierwsze kroki: pasek nad każdą zakładką, dopóki nowy gracz nie przejdzie listy. Pokazuje jeden cel, postęp i jeden przycisk, który prowadzi dalej.
let fsKey='';
function fsBar(){
  const i=fsCur();if(i<0||tab==='konto'||tab==='regulamin')return '';const F=FS[i],v=Math.min(F.t,F.v()),ok=fsDone(),um1=F.id==='t1'||F.id[0]==='u',noEn=(um1||F.id==='kol')&&!ok&&!S.q.length&&energy()<T_EN;let act,sub=F.d;
  if(ok)act='<button type="button" class="tdb" data-act="fsClaim">Odbierz '+fsText(F.r)+'</button>';
  else if(noEn){const m=Math.max(1,Math.ceil((T_EN-energy())*1.5)),full=Math.round((enMax()-energy())*90);sub='Energia się skończyła, ale wraca sama: 1 punkt co 90 sekund. Następny trening za '+m+' min, a pełny zapas o '+LGT.format(now()+full*1000)+'.';act=loginState().last===today()?'':'<button type="button" class="tdb gh" data-act="gotab" data-id="kalendarz">Odbierz nagrodę dnia</button>'}
  else if(F.id==='karne'){const on=tab==='miasto'&&cityTab==='karne';act=on?'<span class="fsw">wybierz miejsce w bramce</span>':'<button type="button" class="tdb" data-act="fsgo">Strzelaj</button>'+(S.q.length<Q_MAX&&energy()>=T_EN?`<button type="button" class="tdb gh" data-act="${fillPlan().L.length>1?'trfill':'train'}" data-id="${bestKey()}">Trenuj dalej</button>`:'')}
  else if(F.id==='klub')act='<button type="button" class="tdb" data-act="fsgo">Wybierz klub</button>';
  else if(F.id==='sponsor')act='<button type="button" class="tdb" data-act="fsgo">Wybierz sponsora</button>';
  else if(F.id==='kadra')act='<button type="button" class="tdb" data-act="fsgo">Trenuj kadrę</button>';
  else if(F.id==='sklad')act=tab==='klub'&&clubTab==='sk'?'<span class="fsw">zmień ustawienie, taktykę albo zawodnika</span>':'<button type="button" class="tdb" data-act="fsgo">Ustaw skład</button>';
  else if(F.id==='jutro')act=S.q.length<Q_MAX&&fillPlan().L.length>1?'<button type="button" class="tdb gh" data-act="trfill">Zapełnij kolejkę treningu</button>':'<span class="fsw">do jutra</span>';
  else if(S.q.length>=Q_MAX)act='<span class="fsw">kolejka jest pełna</span>';
  else if(F.id!=='t1'&&fillPlan().L.length>1)act='<button type="button" class="tdb" data-act="trfill">Zapełnij kolejkę treningu</button>';
  else act='<button type="button" class="tdb" data-act="train" data-id="'+bestKey()+'">Trenuj: '+SK[bestKey()]+'</button>';
  if(um1&&!ok&&S.q.length)sub='W kolejce: '+S.q.length+' z '+Q_MAX+'. '+(S.q.length<Q_MAX&&energy()>=T_EN?'Dodaj kolejny trening, wykonają się po kolei.':'Treningi wykonują się same, także gdy zamkniesz grę.');
  return `<section class="fsb${ok?' ok':''}" id="fs" aria-label="Pierwsze kroki"><div class="fst"><small>Pierwsze kroki, ${i+1} z ${FS.length}</small><b>${ok?'Gotowe: '+F.n.toLowerCase():F.n}</b><span>${ok?'Odbierz nagrodę i zobacz następny cel.':sub}</span></div><div class="fsp">${F.t===1?'':`<i role="img" aria-label="Postęp: ${fmt(v)} z ${fmt(F.t)}"><u style="width:${Math.round(v/F.t*100)}%"></u></i>`}${um1?`<b class="num">${fmt(v)} / ${fmt(F.t)} um</b>`:F.id==='karne'||F.id==='kol'?`<b class="num">${v} / ${F.t}</b>`:''}</div><div class="fsa">${act}${ok?'':`<span class="fsr">nagroda: ${fsText(F.r)}</span>`}</div></section>`;
}
// Okno wyboru klubu dla gracza od 100 um bez klubu: trzy wolne kluby z godziną najbliższego meczu, dołączenie do klubu gracza i pełna lista.
// Samo pokazuje się po dojściu do 100 um; „Później” chowa je na sześć godzin. Dane: club_pick w bazie
let cpkBusy=false;
// Klub czołówki (cztery najmocniejsze w lidze): próg um przychodzi z bazy (club_need: 1000, 2000, 3500, 5000). Kto w tym sezonie odszedł już z klubu, czeka do nowego.
// Zwraca pusty tekst, gdy klub można przejąć, a w innym razie powód
function clubWhy(need){need=+need||0;const U=um(),st=KSEZ0+(cardSeason()-1)*KSEZ_DAYS*864e5-36e5;return U<Math.max(CLUB_UM,need)?'od '+fmt(Math.max(CLUB_UM,need))+' um':need&&(S.career||[]).some(e=>e.to&&e.to>=st)?'od nowego sezonu':''}
function cpkCan(){return !!S&&!S.club&&!S.team&&um()>=CLUB_UM&&!(LG&&LG.mine)&&!LGX}
function cpkList(k){nkTab=k||'z';tab==='klub'?render():goTab('klub')}
function cpkCheck(){
  if(!cpkCan()||cpkBusy||$('#pollw')||$('#xmw')||document.hidden||tutI>=0||tab==='nazywo'||tab==='mecz'||tab==='klub'||osrSel||cityTab||typing()||!sb||!sb.rpc||navigator.webdriver)return;
  try{if(Date.now()-(+localStorage.getItem('jd-cpk')||0)<216e5)return}catch(e){return}
  cpkShow(1)}
function cpkWhen(ko){const d=LGD.format(ko),t=LGT.format(ko);return d===LGD.format(now())?'dziś o '+t:d===LGD.format(now()+864e5)?'jutro o '+t:d+' o '+t}
function cpkShow(auto){
  if(cpkBusy||$('#pollw'))return;const later=()=>{try{localStorage.setItem('jd-cpk',String(Date.now()))}catch(e){}};
  if(!sb||!sb.rpc)return auto?0:cpkList();cpkBusy=true;
  sb.rpc('club_pick').then(q=>{cpkBusy=false;const P=q&&!q.error&&q.data;if(!P||!cpkCan()||$('#pollw')||$('#xmw'))return !auto&&cpkCan()&&!$('#pollw')?cpkList():0;
    if(auto&&P.ap)return later();const L=Array.isArray(P.c)?P.c:[],jn=+P.join||0;if(!L.length)return auto?later():cpkList(jn?'s':'z');
    const w=document.createElement('div');w.id='pollw';w.className='pollw';
    w.innerHTML=`<div class="pollb cpkb" role="dialog" aria-modal="true" aria-labelledby="cpk-h"><h2 id="cpk-h">Wybierz swój klub</h2><p class="pollq">Masz ${fmt(CLUB_UM)} um, więc możesz przejąć klub za darmo i od razu grać w lidze.</p>
    <ul class="cpkl">${L.map(c=>`<li>${crest(String(c[2]),1)}<div><b>${esc(c[2])}</b><span>${flag(c[1])}${esc(LGN[c[1]]||c[1])}</span><em>gra ${cpkWhen(c[3]*1000)}</em></div><button class="btn" type="button" data-cpk="${+c[0]}" aria-label="Przejmij klub ${esc(c[2])}">Przejmij</button></li>`).join('')}</ul>
    ${jn?`<div class="cpkj"><p><b>${+P.natfree?'Wolisz grać z kimś?':'Wolisz '+(LGN[P.nat]?LGN[P.nat].replace(/^Liga (.+)a$/,'ligę $1ą'):'swoją ligę')+'?'}</b> Dołącz do klubu innego gracza. Miejsce ma tam ${jn} ${jn===1?'klub':jn%10>1&&jn%10<5&&(jn%100<10||jn%100>20)?'kluby':'klubów'}, decyduje właściciel.</p><button class="btn ghost" type="button" data-cpk="s">Dołącz do gracza</button></div>`:''}
    <div class="cpkf"><button class="lnk" type="button" data-cpk="z">Wszystkie wolne kluby (${+P.free||L.length})</button><button class="lnk" type="button" data-cpk="x">Później</button></div></div>`;
    const close=()=>{document.removeEventListener('keydown',key);later();w.remove()},key=e=>{if(e.key==='Escape')close()};
    w.addEventListener('click',e=>{const b=e.target.closest('[data-cpk]');if(!b){if(e.target===w)close();return}const k=b.dataset.cpk;close();if(k==='s'||k==='z'){if(k==='s')nkQ=LGN[P.nat]||'';cpkList(k)}else if(k!=='x')srv('lgJoin',+k).then(()=>{if(S&&S.club&&tab!=='klub')goTab('klub')})});
    document.addEventListener('keydown',key);document.body.appendChild(w);try{w.querySelector('.btn').focus({preventScroll:true})}catch(e){}
  },()=>{cpkBusy=false;if(!auto)cpkList()})}
// „Co czeka jutro”: nowy gracz widzi to raz, gdy kończy pierwsze kroki albo gdy pierwszy raz skończy mu się energia, czyli wtedy, kiedy zwykle wychodzi z gry.
// Czy to konto z ostatniej doby i czy okna jeszcze nie było, pamięta baza (seen_first, klucz jutro)
let jtBusy=false;
function jtFlag(set){try{if(!set)return !!localStorage.getItem('jd-jt');localStorage.setItem('jd-jt','1')}catch(e){}return false}
function jtDue(){return !!S&&Number.isInteger(S.fs)&&(S.fs>=FS_OLD||(S.fs>=3&&energy()<T_EN))}
function jtCheck(){
  if(!jtDue()||jtBusy||jtFlag()||$('#pollw')||$('#xmw')||document.hidden||tutI>=0||tab==='nazywo'||tab==='mecz'||osrSel||cityTab||typing()||cpkCan()||!sb||!sb.rpc||navigator.webdriver)return;
  jtBusy=true;const wait=()=>{jtBusy=true;setTimeout(()=>{jtBusy=false},600000)};
  sb.rpc('seen_first',{p_k:'jutro'}).then(q=>{jtBusy=false;const v=q&&!q.error?q.data:null;if(v===1){jtFlag(1);if(!$('#pollw'))jtShow()}else if(v===0)jtFlag(1);else wait()},wait)}
// Okienko „Skąd wziąć energię”: otwiera je kliknięcie w energię u góry. Same istniejące źródła, z tym, ile zostało na dziś.
function enBox(){
  if($('#pollw')||!S)return;ensureTrain();const w=document.createElement('div');w.id='pollw';w.className='pollw';
  const draw=()=>{
    const e=energy(),mx=enMax(),L=loginState(),got=L.last===today(),li=L.streak,rl=Math.max(0,REST_MAX-(S.day.rest||0)),rc=restCost(),re=Math.round(house().rest*(evToday('rest')?1.5:1)),dn=S.day.done||0,gf=(S.day.gift||[]).includes(150),cx=Math.max(0,CX_MAX-(S.day.cx||0)),
      row=(im,h,d,k,t,off)=>`<li class="${off?'off':''}"><img src="img/${im}.webp" alt="" width="46" height="46"><p><b>${h}</b><span>${d}</span></p>${off?`<em>${off}</em>`:`<button class="tdb" type="button" data-eb="${k}">${t}</button>`}</li>`;
    w.innerHTML=`<div class="pollb jtb enb" role="dialog" aria-modal="true" aria-labelledby="eb-h"><h2 id="eb-h">Skąd wziąć energię</h2><p class="pollq">Masz <b>${e} z ${mx}</b>. ${e>=mx?'Zapas jest pełny, więc teraz nic nie przybywa.':'Sama wraca 1 co 90 sekund, pełna będzie '+cpkWhen(now()+(mx-e)*EN_MS)+'.'}</p><ul class="jtl">
      ${row('maj/h'+(S.house||0),'Odpoczynek w domu',`+${re} energii za ${fmt(rc)} €, dziś zostało ${rl} z ${REST_MAX}`,'rest','Odpocznij',!rl?'na dziś koniec':e>=mx?'masz pełną':S.eur<rc?'brakuje euro':'')}
      ${row('trening/tal/dzienny-cel','Nagroda za obecność',got?'jutro: '+loginText(li%7):'dzisiaj: '+loginText(li%7),'cal','Odbierz',got?'odebrana':'')}
      ${row('trening/um/kondycja','Prezent za trening',dn>=DAY_CAP?'+60 energii, jeśli wybierzesz ją po pełnych '+DAY_CAP+' treningu':gf?'po pełnych '+DAY_CAP+' treningu możesz wybrać +60, masz '+dn:'+25 energii po 150 treningu, masz '+Math.min(150,dn),'tr',dn>=150&&!gf||dn>=DAY_CAP&&!S.day.bonus?'Odbierz':'Trenuj',dn>=DAY_CAP&&S.day.bonus?'odebrany':'')}
      ${(()=>{const p=pspOn(),b=PSP.filter(o=>um()>=o.req).sort((x,y)=>y.req-x.req)[0];return row('praca/18','Sponsor',p&&PSP[p.i]?`${p.n} daje +${PSP[p.i].en} energii dziennie, wpada sama`:b?`${b.n} da +${b.en} energii od razu i codziennie`:'codzienna energia za podpisany kontrakt','sp','Wybierz',p?'odebrana':b?'':'od '+fmt(Math.min(...PSP.map(o=>o.req)))+' um')})()}
      ${row('trening/tal/pojedynek','Wygrane pojedynki','nagrodą bywa +30 energii w kartach i +20 w trikach','kd','Zagraj','')}
      ${row('trening/tal/karty','Wymiana karty',`zwykła karta daje +${cxAmt(null,'en')} energii, rzadsze więcej`,'cx','Wymień',!cx?'na dziś koniec':!CARDS.some(c=>S.cards[c.id]>0)?'nie masz kart':'')}
    </ul><p class="pollq">Większy zapas da Ci Kondycja: każde 15 punktów to +1 do maksimum. Lepszy dom daje więcej przy odpoczynku.</p><button class="btn" type="button" data-eb="x">Zamknij</button></div>`};
  draw();const close=()=>{document.removeEventListener('keydown',key);w.remove()},key=e=>{if(e.key==='Escape')close()};
  w.addEventListener('click',e=>{if(e.target===w)return close();const b=e.target.closest('[data-eb]');if(!b)return;const k=b.dataset.eb;
    if(k==='rest'){b.disabled=true;srv('rest').then(()=>{if(w.isConnected)draw()});return}
    close();if(k==='sp'){statTab='p';goTab('statystyki');statTab='p'}else if(k==='cal'){calTab='n';goTab('kalendarz')}else if(k==='tr')goTab('trening');else if(k==='kd'||k==='cx'){karTab=k==='kd'?'d':'w';if(tab==='miasto')cityTab='karty';else{cityNext='karty';goTab('miasto');return}}if(k!=='x')render()});
  document.addEventListener('keydown',key);document.body.appendChild(w);try{w.querySelector('.btn').focus({preventScroll:true})}catch(e){}}
{const f=e=>{const b=e.target.closest&&e.target.closest('#enst');if(!b||!S)return;if(e.type==='keydown'){if(e.key!=='Enter'&&e.key!==' ')return;e.preventDefault()}enBox()};document.addEventListener('click',f);document.addEventListener('keydown',f)}
// Okienko „Czym płacisz”: sklep i fabryka pokazują, które karty znikną, zanim gracz kupi. Kliknięcie karty zamienia ją z wcześniej zaznaczoną.
function payBox(o){
  if($('#pollw')||!S)return;ensureTrain();const w=document.createElement('div'),c=o.c;let P=payPlan(c.col,c.n),sent=false;if(P.length<c.n)return;w.id='pollw';w.className='pollw';
  const D=kdMine().map(k=>k[0]),deck=id=>Array.isArray(S.deck)&&S.deck.includes(id)&&D.includes(id),cnt=id=>P.filter(x=>x===id).length;
  const draw=()=>{
    const own=CARDS.filter(x=>x.col===c.col&&S.cards[x.id]>0).sort((a,b)=>a.r-b.r||S.cards[b.id]-S.cards[a.id]||a.no-b.no),last=own.filter(x=>cnt(x.id)&&cnt(x.id)>=S.cards[x.id]),ok=P.length===c.n,st=(w.querySelector('.payb')||{}).scrollTop||0;
    w.innerHTML=`<div class="pollb payb" role="dialog" aria-modal="true" aria-labelledby="py-h"><h2 id="py-h">Którą kartę oddajesz?</h2><p class="pollq">${o.t} kosztuje <b>${c.n===1?'1 kartę':pl(c.n,KARTN)}</b> z kolekcji ${COLS[c.col].n}${o.x||''}. ${c.n>1?'Wybrane: '+P.length+' z '+c.n+'.':'Kliknij inną, żeby zamienić.'}</p>
    <div class="paygr">${own.map(x=>{const n=cnt(x.id),h=S.cards[x.id];return `<button type="button" class="payc${n?' on':''}" data-py="${x.id}" aria-pressed="${!!n}" aria-label="${esc(x.n)}, ${RAR_N[x.r]}, masz ${h}${n?', oddajesz '+n:''}">${kCard(x,true,{pic:1,n:h})}<span>${n?(n>1||h>1?`oddajesz ${n} z ${h}`:'oddajesz'):deck(x.id)?'w talii':h>1?'masz '+h:'jedyna sztuka'}</span></button>`}).join('')}</div>
    ${last.length?`<p class="payw"><b>${last.length===1?'To Twoja ostatnia sztuka:':'To Twoje ostatnie sztuki:'}</b> ${last.map(x=>esc(x.n)+(deck(x.id)?' (w talii)':'')).join(', ')}. ${last.length===1?'Karta zniknie':'Karty znikną'} z kolekcji.</p>`:''}
    <div class="payf"><button class="btn" type="button" data-py="!ok" ${ok&&!sent?'':'disabled'}>${ok?o.b:'Wybierz jeszcze '+(c.n-P.length)}</button><button class="btn ghost" type="button" data-py="!x">Anuluj</button></div></div>`;const bx=w.querySelector('.payb');if(bx)bx.scrollTop=st};
  draw();const close=()=>{document.removeEventListener('keydown',key);w.remove()},key=e=>{if(e.key==='Escape')close()};
  w.addEventListener('click',e=>{if(e.target===w)return close();const b=e.target.closest('[data-py]');if(!b)return;const id=b.dataset.py;
    if(id==='!x')return close();if(id==='!ok'){if(P.length===c.n&&!sent){sent=true;close();o.go(P)}return}
    // klik dokłada sztukę; gdy wszystkie są już zaznaczone, odznacza kartę. Komplet: nowa karta wypycha najdawniej zaznaczoną
    const n=cnt(id);if(n&&(n>=S.cards[id]||P.length>=c.n)){if(c.n>1)P=P.filter(x=>x!==id)}else{if(P.length>=c.n)P.shift();P.push(id)}
    draw();const f=w.querySelector(`[data-py="${id}"]`);if(f)f.focus({preventScroll:true})});
  document.addEventListener('keydown',key);document.body.appendChild(w);try{w.querySelector('.btn').focus({preventScroll:true})}catch(e){}}
function jtShow(){
  if($('#pollw')||!S)return;const L=loginState(),k=L.last===today()?L.streak:L.streak+1,n=MYN&&MYN.next,I=S.sr?srInfo():null,e=energy(),mx=enMax(),row=(im,h,d)=>`<li><img src="img/${im}.webp" alt="" width="46" height="46"><p><b>${h}</b><span>${d}</span></p></li>`,w=document.createElement('div');w.id='pollw';w.className='pollw';
  const R=[row('trening/tal/dzienny-cel','Nagroda za jutrzejsze wejście',loginText(k%7)+', a siódmego dnia z rzędu '+loginText(6)),
    n?row('klub/tytuly','Mecz: '+esc(n.h)+' – '+esc(n.a),cpkWhen(n.ko)+', obejrzysz go na żywo'):S.club||S.team?row('klub/tytuly','Mecze Twojego klubu','codziennie od 12:00 i od 18:00'):row('klub/tytuly','Własny klub od '+CLUB_UM+' um','za darmo, a liga gra codziennie od 12:00 i od 18:00')];
  if(e<mx)R.push(row('trening/um/kondycja','Pełna energia',cpkWhen(now()+(mx-e)*EN_MS)+', wraca sama'));
  if(I&&I.l<SR_LV)R.push(row('sezon/odznaka','Droga do legendy, poziom '+(I.l+1),'brakuje '+(SR_XP-I.in)+' XP, nagroda: '+srTxt(SR_RW[I.l])));
  w.innerHTML=`<div class="pollb jtb" role="dialog" aria-modal="true" aria-labelledby="jt-h"><h2 id="jt-h">Dobry początek!</h2><p class="pollq">Możesz teraz spokojnie zamknąć grę. Trening w kolejce i mecze toczą się dalej. Oto co na Ciebie czeka:</p><ul class="jtl">${R.join('')}</ul><button class="btn" type="button" data-jt="1">Gram dalej</button></div>`;
  const close=()=>{document.removeEventListener('keydown',key);w.remove()},key=e=>{if(e.key==='Escape')close()};
  w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-jt]'))close()});document.addEventListener('keydown',key);document.body.appendChild(w);try{w.querySelector('.btn').focus({preventScroll:true})}catch(e){}}
// Ogłoszenie w prawym górnym rogu, gdy ktoś zdobędzie kartę legendarną. Zapisuje je baza (feat_cards), gra pyta o nowe co 20 sekund.
// Pokazują się po kolei, każde przez 9 sekund. Numer ostatniego widzianego pamięta przeglądarka, więc odświeżenie strony ich nie powtarza.
let ftAt=0,ftBusy=false,ftQ=[],ftT=0;
function ftGet(){try{return +localStorage.getItem('jd-ft')||0}catch(e){return 0}}
function ftCheck(){
  if(!S||document.hidden||ftBusy||!sb||!sb.rpc||Date.now()-ftAt<20000)return;ftAt=Date.now();ftBusy=true;
  sb.rpc('feats_new',{p_after:ftGet()}).then(r=>{ftBusy=false;const d=r&&!r.error&&r.data;if(!d)return;try{localStorage.setItem('jd-ft',String(+d.id||0))}catch(e){}
    for(const x of Array.isArray(d.l)?d.l:[])if(CARDS.some(c=>c.id===x[2]))ftQ.push(x);ftNext()},()=>{ftBusy=false})}
function ftNext(){
  if($('#feat')||!ftQ.length)return;const x=ftQ.shift(),c=CARDS.find(q=>q.id===x[2]),w=document.createElement('div');w.id='feat';w.className='feat';w.setAttribute('role','status');
  w.innerHTML=`<span class="ftc" aria-hidden="true">${kdCard([c.id,0])}</span><div><small>Karta legendarna!</small>${x[3]?'<b>To Ty!</b>':`<button type="button" class="lnk" data-ft="g"><b>${esc(x[1])}</b></button>`}<span>${x[3]?'Masz kartę':'ma kartę'}: ${esc(c.n)}</span></div><button type="button" class="ftx" data-ft="x" aria-label="Zamknij">×</button>`;
  const end=()=>{clearTimeout(ftT);w.classList.add('out');setTimeout(()=>{w.remove();setTimeout(ftNext,400)},250)};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-ft]');if(!b)return;if(b.dataset.ft==='g'&&LOCAL.gracz)LOCAL.gracz(x[1]);end()});
  document.body.appendChild(w);ftT=setTimeout(end,9000)}
// Samouczek pojedynków na karty: każdy gracz widzi go sam z siebie raz (pamięta to baza, seen_first), potem otwiera go przycisk w zakładce Pojedynki.
const KT_UM=200,KT_C=['k1','k20','k31'],KT_S=2,KT_OP='k14';
let ktBusy=false;
function ktFlag(set){try{if(!set)return !!localStorage.getItem('jd-kt');localStorage.setItem('jd-kt','1')}catch(e){}return false}
function ktCheck(){
  if(!S||um()<KT_UM||ktBusy||ktFlag()||$('#pollw')||$('#xmw')||document.hidden||tutI>=0||tab==='nazywo'||tab==='mecz'||osrSel||(cityTab&&cityTab!=='karty')||typing()||!sb||!sb.rpc||navigator.webdriver)return;
  ktBusy=true;sb.rpc('seen_first',{p_k:'kd'}).then(r=>{ktBusy=false;const v=r&&!r.error?r.data:null;if(v===1){ktFlag(1);if(!$('#pollw'))ktShow()}else if(v===0)ktFlag(1);else{ktBusy=true;setTimeout(()=>{ktBusy=false},600000)}},()=>{ktBusy=true;setTimeout(()=>{ktBusy=false},600000)})}
// Jednorazowe okno „Co nowego w grze”: raz na konto (pamięta to baza, seen_first, klucz NW_K). Nowe konta go nie widzą.
// Przy następnym oknie: zmienić NW_K i NW_L tutaj oraz dozwolony klucz w seen_first.
const NW_K='n1230',NW_END=Date.UTC(2027,0,7,23),NW_L=[
  ['nowosci/xi','Drużyna sezonu','Za mecze ligowe zbierasz punkty. 9 stycznia jedenastu najlepszych graczy dostanie bordowego skina.',()=>LOCAL.xigo()],
  ['nag/p-tal','Drużyna dnia','Codziennie po ostatnim meczu jedenastu graczy dostaje talent +15 i losowanie karty.',()=>{LOCAL.xigo();lgTab='jd'}],
  ['nowosci/pionier','Skin Pionier','Zrób trzy zadania do 9 stycznia. Później już go nie zdobędziesz.',()=>{goTab('statystyki');statTab='w'}],
  ['postac/t3','Wygląd zawodnika','Wybierz w Szatni jedną z pięciu postaci. Za darmo.',()=>goTab('szatnia')],
  ['puchary/swiata-m','Puchar Świata','Gramy od 25 do 28 stycznia. Swoją reprezentację zobaczysz w pozycji Kadra.',()=>goTab('reprezentacje')],
  ['klub/ustawienie','Nowe sparingi','Trzech rywali dziennie i lepsze nagrody. Sparing nie zabiera już formy.',()=>goTab('mecz')],
  ['klub/zgranie','Zaproś znajomych','Wyślij swój link. Nagrody dostajesz Ty i znajomy.',()=>goTab('zapros')]];
let nwBusy=false;
function nwFlag(set){try{if(!set)return localStorage.getItem('jd-nw')===NW_K;localStorage.setItem('jd-nw',NW_K)}catch(e){}return false}
const nwDue=()=>!!S&&now()<NW_END&&!nwFlag();
function nwCheck(){
  if(!nwDue()||nwBusy||$('#pollw')||$('#xmw')||document.hidden||tutI>=0||tab==='nazywo'||tab==='mecz'||osrSel||cityTab||typing()||!sb||!sb.rpc||navigator.webdriver)return;
  nwBusy=true;const wait=()=>{nwBusy=true;setTimeout(()=>{nwBusy=false},600000)};
  sb.rpc('seen_first',{p_k:NW_K}).then(r=>{nwBusy=false;const v=r&&!r.error?r.data:null;if(v===1){nwFlag(1);if(!$('#pollw'))nwShow()}else if(v===0)nwFlag(1);else wait()},wait)}
// Po kliknięciu w nowość gracz ląduje w grze, a pasek na dole pozwala wrócić do reszty listy. Obejrzane pozycje pamięta karta przeglądarki.
let nwSeen=null;
function nwGet(){if(nwSeen)return nwSeen;try{const v=JSON.parse(sessionStorage.getItem('jd-nwl')||'null');nwSeen=Array.isArray(v)?v.filter(Number.isInteger):[]}catch(e){nwSeen=[]}return nwSeen}
function nwPut(a){nwSeen=a;try{a.length?sessionStorage.setItem('jd-nwl',JSON.stringify(a)):sessionStorage.removeItem('jd-nwl')}catch(e){}}
function nwBar(){
  const o=$('#nwbar'),V=nwGet(),n=NW_L.length-V.length;if(!S||!V.length||n<1||$('#pollw')){if(o)o.remove();return}
  if(o){o.querySelector('b').textContent=n;return}
  const w=document.createElement('div');w.id='nwbar';w.innerHTML=`<button type="button" data-nwb="1">Wróć do nowości, zostało <b class="num">${n}</b></button><button type="button" data-nwb="x" aria-label="Zamknij">×</button>`;
  w.addEventListener('click',e=>{const b=e.target.closest('[data-nwb]');if(!b)return;if(b.dataset.nwb==='x')nwPut([]);w.remove();if(b.dataset.nwb==='1')nwShow()});document.body.appendChild(w)}
function nwShow(){
  if($('#pollw')||!S)return;const V=nwGet();{const o=$('#nwbar');if(o)o.remove()}const w=document.createElement('div');w.id='pollw';w.className='pollw';
  w.innerHTML=`<div class="pollb nwb" role="dialog" aria-modal="true" aria-labelledby="nw-h"><div class="nwi"><img src="img/nowosci/${NW_K}.webp?v=2" alt="Koszulki ze skinów Pionier i Drużyna sezonu w gablotach" width="1120" height="520"></div><div class="nwc"><h2 id="nw-h">Co nowego w grze</h2><p class="pollq">Dodaliśmy to od wczoraj. Kliknij i zobacz, potem wrócisz do listy.</p><ul class="jtl nwl">${NW_L.map((x,i)=>`<li${V.includes(i)?' class="ok"':''}><button type="button" data-nw="${i}"><img src="img/${x[0]}.webp${x[0]==='nowosci/pionier'?'?v=2':''}" alt="" width="52" height="52"><span><b>${x[1]}</b><small>${x[2]}</small></span></button></li>`).join('')}</ul><p class="nwx">W trakcie meczu zmienisz teraz też ustawienie, a wszystkie nagrody za zadania odbierzesz jednym przyciskiem.</p></div><div class="nwf"><button class="btn" type="button" data-nw="x">Gram dalej</button><button class="lnk" type="button" data-nw="a">Wszystkie aktualności</button></div></div>`;
  const close=()=>{document.removeEventListener('keydown',key);w.remove()},key=e=>{if(e.key==='Escape'){close();nwPut([])}};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-nw]');if(e.target===w){close();return nwPut([])}if(!b)return;const k=b.dataset.nw;if(k==='a'){window.open('/aktualnosci/','_blank','noopener');return}close();if(NW_L[+k]){nwPut([...new Set([...nwGet(),+k])]);NW_L[+k][3]();render();scrollTo(0,0);nwBar()}else nwPut([])});
  document.addEventListener('keydown',key);document.body.appendChild(w);try{w.querySelector('.btn').focus({preventScroll:true})}catch(e){}}
// Jednorazowa informacja o Discordzie: każdy gracz od 100 um widzi ją raz (pamięta to baza, seen_first, klucz dc)
let dcBusy=false;
function dcFlag(set){try{if(!set)return !!localStorage.getItem('jd-dc');localStorage.setItem('jd-dc','1')}catch(e){}return false}
function dcCheck(){
  if(!S||um()<100||nwDue()||dcBusy||dcFlag()||$('#pollw')||$('#xmw')||document.hidden||tutI>=0||tab==='nazywo'||tab==='mecz'||osrSel||cityTab||typing()||!sb||!sb.rpc||navigator.webdriver)return;
  dcBusy=true;const wait=()=>{dcBusy=true;setTimeout(()=>{dcBusy=false},600000)};
  sb.rpc('seen_first',{p_k:'dc'}).then(r=>{dcBusy=false;const v=r&&!r.error?r.data:null;if(v===1){dcFlag(1);if(!$('#pollw'))dcShow()}else if(v===0)dcFlag(1);else wait()},wait)}
function dcShow(){
  const u=(SOCIAL.find(x=>x[0]==='dc')||[])[2];if($('#pollw')||!u)return;const w=document.createElement('div');w.id='pollw';w.className='pollw';
  w.innerHTML=`<div class="pollb dcb" role="dialog" aria-modal="true" aria-labelledby="dc-h"><img src="img/start/b-wspolny-klub.webp" alt="" width="800" height="420"><h2 id="dc-h">Nasz Discord wystartował</h2><p class="pollq">Pogadasz tam z innymi graczami, zadasz pytanie, zgłosisz błąd i poszukasz klubu.</p><a class="btn" href="${esc(u)}" target="_blank" rel="noopener" data-dc>Wejdź na Discorda</a><button class="lnk" type="button" data-dc>Zamknij</button><small>Link znajdziesz też na dole strony.</small></div>`;
  const close=()=>{document.removeEventListener('keydown',key);w.remove()},key=e=>{if(e.key==='Escape')close()};
  w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-dc]'))setTimeout(close,0)});
  document.addEventListener('keydown',key);document.body.appendChild(w);try{w.querySelector('.btn').focus({preventScroll:true})}catch(e){}}
function ktShow(){
  if($('#pollw')||!S)return;let n=0,pk=-1;const w=document.createElement('div');w.id='pollw';w.className='pollw';
  const v=(id,q)=>kdStats(id,0)[q],best=KT_C.reduce((b,id,i)=>v(id,KT_S)>v(KT_C[b],KT_S)?i:b,0),none=!CARDS.some(c=>S.cards[c.id]>0)&&(S.draws||0)>0;
  const P=[
    ()=>[now()<Date.UTC(2027,0,10)?'Nowość: pojedynki na karty':'Pojedynki na karty',`<div class="ktr">${['k10','k25','k45'].map(id=>kdCard([id,0])).join('')}</div>`,`Wystawiasz pięć swoich kart przeciw talii innego gracza. Kto pierwszy wygra trzy rundy, wygrywa pojedynek.`],
    ()=>{const id=KT_C[pk],ok=pk===best;return ['Spróbuj: jedna runda',`<p class="ktq">W tej rundzie liczy się <b>${KD_SN[KD_ST[KT_S]]}</b>. Którą kartę zagrasz?</p><div class="ktr">${KT_C.map((c,i)=>`<button type="button" class="ktc${i===pk?(ok?' ok':' no'):''}" data-kt="${i}" aria-label="${esc(kdInf(c).n)}, ${KD_SN[KD_ST[KT_S]]} ${v(c,KT_S)}">${kdCard([c,0],{st:KT_S})}</button>`).join('')}</div>`,pk<0?'Kliknij kartę, która ma najwyższą liczbę w żółtym polu.':ok?`<b class="ktok">Dobrze.</b> ${v(id,KT_S)} to najwięcej, choć to zwykła karta. Do tego dochodzi forma dnia, od 0 do ${KD_LUCK} punktów, więc każda runda jest trochę niepewna.`:`Ta karta ma ${v(id,KT_S)}. Poszukaj wyższej liczby.`]},
    ()=>['Planuj całą kolejność',`<ol class="kdq">${[0,1,3,2,0].map((q,i)=>`<li class="${i?'':'now'}"><small>${i+1}. runda</small><b>${KD_SN[KD_ST[q]]}</b></li>`).join('')}</ol>`,`Od początku widzisz, co liczy się w każdej rundzie, i widzisz karty rywala. Każda karta gra tylko raz, więc kartę najlepszą w obronie trzymaj na rundę obrony.`],
    ()=>['Co wygrywasz',lot()+`<div class="ktd">${KDV.map((d,i)=>`<div>${dvBadge(i,1)}<span>${d[0]}</span></div>`).join('')}</div>`,`Każda wygrana to jedna losowa nagroda od razu. Punkty prowadzą też przez pięć dywizji, a na koniec sezonu dostajesz nagrodę za swoją. Masz ${KD_DAY} pojedynków dziennie.${none?' <b>Najpierw wylosuj karty, masz '+pl(S.draws,LOS)+'.</b>':''}`]];
  const draw=()=>{const [t,b,x]=P[n](),L=n===P.length-1;w.innerHTML=`<div class="pollb ktb" role="dialog" aria-modal="true" aria-labelledby="kt-h" tabindex="-1"><h2 id="kt-h">${t}</h2>${b}<p class="ktx" aria-live="polite">${x}</p><div class="ktn"><button class="btn ghost" type="button" data-kt="b" ${n?'':'hidden'}>Wstecz</button><span class="num">${n+1} z ${P.length}</span><button class="btn" type="button" data-kt="n">${L?(none?'Losuj karty':'Zagraj pojedynek'):'Dalej'}</button></div><button class="lnk" type="button" data-kt="x">Zamknij</button></div>`};
  const close=()=>{document.removeEventListener('keydown',key);w.remove()},key=e=>{if(e.key==='Escape')close()};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-kt]');if(!b)return;e.stopPropagation();const k=b.dataset.kt;
    if(k==='x')return close();if(k==='b')n--;else if(k==='n'){if(n===P.length-1){close();LOCAL.kdgo();if(none&&!S.kd)karTab='l';return render()}n++}else pk=+k;
    draw();try{w.querySelector(k==='b'||k==='n'?'[data-kt=n]':'.ktc[data-kt="'+k+'"]').focus({preventScroll:true})}catch(e){}});
  draw();document.addEventListener('keydown',key);document.body.appendChild(w);try{w.querySelector('[data-kt=n]').focus({preventScroll:true})}catch(e){}}
function fsGo(){const i=fsCur();if(i<0)return;const id=FS[i].id;if(id==='karne'){if(tab==='miasto'){cityTab='karne';render()}else{cityNext='karne';goTab('miasto')}}else if(id==='klub')cpkShow();else if(id==='sponsor'){clubTab='fi';tab==='klub'?render():goTab('klub')}else if(id==='kadra'||id==='sklad'){clubTab=id==='kadra'?'rz':'sk';tab==='klub'?render():goTab('klub')}else goTab('trening')}
// Podzakładki: po wyjściu z zakładki wraca ona do głównego widoku, więc następne wejście (z menu albo z przycisku) nie zostaje na poprzedniej podzakładce.
// Zerujemy zawsze zakładkę, z której gracz wychodzi, dlatego skróty prosto do podzakładki (ustawione przed goTab) działają dalej.
// Wstecz w przeglądarce przywraca to, co było otwarte: SUBM pamięta ostatni stan, a brak kliknięcia tuż przed zmianą znaczy, że to Wstecz.
const SUBR={statystyki:[()=>[statTab],v=>{[statTab]=v},['s']],szatnia:[()=>[szTab,szFilter],v=>{[szTab,szFilter]=v},['s','']],trening:[()=>[trainTab],v=>{[trainTab]=v},['z']],
  osiagniecia:[()=>[achTab,achCat],v=>{[achTab,achCat]=v},['s','']],kalendarz:[()=>[calTab,calOff,calSel],v=>{[calTab,calOff,calSel]=v},['m',0,null]],toplisty:[()=>[topTab,topSel,topPg,topPos,prTab],v=>{[topTab,topSel,topPg,topPos,prTab]=v},['um','',0,'','i']],
  klub:[()=>[clubTab,clubSel,profSel,nkTab],v=>{[clubTab,clubSel,profSel,nkTab]=v},['g',0,null,'z']],liga:[()=>[lgTab,lgClubSel,cpTab,lgDay,lgMine,ntTab,ntSel,ntPt,xiP],v=>{[lgTab,lgClubSel,cpTab,lgDay,lgMine,ntTab,ntSel,ntPt,xiP]=v},['t',0,'i',-1,false,'g','','i','']],
  typer:[()=>[tpDay],v=>{[tpDay]=v},['d']],mecz:[()=>[sparT],v=>{[sparT]=v},['r']],poczta:[()=>[mailBox],v=>{[mailBox]=v},['in']],'miasto/karty':[()=>[karTab,kkTab,kdTab],v=>{[karTab,kkTab,kdTab]=v},['m','n','g']],'miasto/fabryka':[()=>[fabTab],v=>{[fabTab]=v},['a']],
  'miasto/rynek':[()=>[mkTab],v=>{[mkTab]=v},['l']],'miasto/praca':[()=>[workTab],v=>{[workTab]=v},['p']],'miasto/dom':[()=>[propTab],v=>{[propTab]=v},['m']],'miasto/pojedynek':[()=>[pvpTab],v=>{[pvpTab]=v},['g']],'miasto/gwiazdy':[()=>[starTab],v=>{[starTab]=v},['d']]},SUBM={};
let subK='',subClk=0,subSig='';
const subKey=(t,c)=>t==='kariera'?'statystyki':t==='swieta'?'kalendarz':['rozgrywki','europa','reprezentacje','nazywo'].includes(t)?'liga':t==='miasto'?'miasto/'+(c||''):t;
function subRst(k){const q=SUBR[k];if(!q||(k==='poczta'&&mailBox==='new'))return;q[1](q[2].slice())}
function subGo(){
  const k=subKey(tab,cityTab);if(k===subK)return;const o=subK;subK=k;if(!o)return;
  if(SUBR[o]){SUBM[o]=SUBR[o][0]();subRst(o)}
  if(Date.now()-subClk>700&&SUBM[k]&&SUBR[k])SUBR[k][1](SUBM[k])}
addEventListener('click',()=>{subClk=Date.now()},true);
addEventListener('keydown',()=>{subClk=Date.now()},true);
// Dane, na które czekałby cały ekran, pobieramy już przy najechaniu albo dotknięciu odnośnika
for(const ev of ['pointerover','pointerdown'])addEventListener(ev,e=>{const a=S&&e.target&&e.target.closest?e.target.closest('a[href="#toplisty"],a[href="#zapros"]'):null;if(!a)return;if(a.hash==='#toplisty'){if(!TOP||Date.now()-topAt>60000)topFetch()}else if((!IV||Date.now()-ivAt>60000)&&Date.now()-ivTry>15000){ivTry=Date.now();srv('api','inv',{})}},{passive:true});
function render(){
  if(S){const o=document.getElementById('onl');if(o&&o.hidden)onlShow()}
  if(!S)return;
  subGo();if(subBack)subKeep();
  // Nowy ekran albo podzakładka: obrazki znowu czekają na siebie, także przy szybkim przeklikiwaniu
  {const q=SUBR[subK],g=tab+subK+(q?JSON.stringify(q[0]()):'');if(g!==subSig){subSig=g;imEnd=0}}
  document.body.classList.add('playing');$('#status').hidden=false;$('#side').hidden=false;{const fg=$('#foot-game'),fc=$('#fclock');if(fg)fg.hidden=false;if(fc&&fc.hidden){fc.hidden=false;clockTick()}}
  sideInfo();
  $('#p-flag').innerHTML=flag(S.nat);$('#p-name').textContent=S.name;$('#p-meta').textContent=POS[S.pos].n+' · '+S.age+' lat'+(S.club?' · '+S.club.name:'');
  {const cur=tab==='kariera'?'statystyki':tab==='rozgrywki'||tab==='europa'||tab==='reprezentacje'||(NAV2&&NAV2_MQ.matches&&tab==='nazywo')?'liga':tab==='kalendarz'&&calTab==='s'?'swieta':tab;xmNav();document.querySelectorAll('#nav a,#tabbar a,#hico a').forEach(a=>a.getAttribute('href')==='#'+cur?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}{const tb=$('#tabbar'),hb=document.querySelector('.hbd');if(tb){tb.hidden=false;if(hb)hb.hidden=![...document.querySelectorAll('#nav a em,#nav a .mb')].some(e=>!e.hidden&&!tb.querySelector('a[href="'+e.parentNode.getAttribute('href')+'"]'))}}
  {const hu=clubHue();document.documentElement.style.setProperty('--club',hu==null?'#3d9e5a':'hsl('+hu+' 58% 48%)')}
  const rl=$('.rzlist'),rk=rl&&tab==='liga'?lgSel+'|'+lgDay+'|'+lgMine+'|'+rl.scrollTop:'';
  const oldP=document.querySelector('#view .mpitch'),oldC=document.querySelector('#view .mpct'),oldS=[...document.querySelectorAll('#view .lock-scene')];if(tab!=='czat'||!chStay()){$('#view').innerHTML=fsBar()+VIEWS[tab]();if(tab==='czat')chPut(1)}mpKeep(oldP);mctKeep(oldC);szWarm();szScene(oldS);heroMark();imWait();kfWarm();imWarm();if(tab==='szatnia')itWarm(1);mSrc();osrPos();if(rk){const nl=$('.rzlist'),q=rk.split('|');if(nl&&+q[3]&&rlKey===q.slice(0,3).join('|'))nl.scrollTop=+q[3]}rlKey=lgSel+'|'+lgDay+'|'+lgMine;tidyNotes();drawSky();tick();tutAfter();{const V=$('#view'),s=tab==='miasto'?cityTab:tab==='klub'?clubTab:tab==='kalendarz'?calTab:tab==='liga'?(lgOld?'':lgTab):tab==='europa'?cupTab:'';if(V.dataset.t!==tab)V.dataset.t=tab;if((V.dataset.s||'')!==(s||''))V.dataset.s=s||'';const k=LG&&(tab==='rozgrywki'||(tab==='liga'&&!lgOld&&['t','m','s','n','k'].includes(lgTab)))?lgSel||LG.lg:'';if(k){if(V.dataset.k!==k)V.dataset.k=k}else if(V.dataset.k)delete V.dataset.k}
}
let rlKey='';let subBack=false;function subKeep(){try{sessionStorage.setItem('jd-sub',JSON.stringify({t:tab,c:cityTab,k:clubTab}))}catch(e){}}
function goTab(t){if(tab===t)return;subClk=Date.now();tab=t;try{location.hash=t}catch(e){}}
// Numer przejścia między zakładkami. Odpowiedź serwera, która miała coś otworzyć, robi to tylko wtedy, gdy gracz nie poszedł już gdzie indziej.
let navN=0,srvN0=null;
function route(){navN++;clubGo=false;accAsk=false;if(!S){if(pubOn&&!recovering){const o=pubTab;pubFromHash(true);if(pubTab!==o){renderAuth();scrollTo(0,0)}}return}askLeave=askReset=false;cityTab=cityNext;cityNext=null;casRes=null;penRes=null;lastDraw=[];fGive=fWant='';const h=location.hash.slice(1);if(h==='swieta')calTab='s';else if(h==='kalendarz'&&calTab==='s')calTab='m';if(h==='kadra')ntPt='i';ntEd=null;if(h==='ranking'){topTab='klub';topSel=''}tab=VIEWS[h]?h:ALIAS[h]||'statystyki';if(!subBack){subBack=true;try{const o=JSON.parse(sessionStorage.getItem('jd-sub')||'null');if(o&&o.t===tab){if(tab==='miasto'&&typeof o.c==='string'&&CITY.some(c=>c[0]===o.c&&!c[2])&&o.c!=='skaut')cityTab=o.c;if(tab==='klub'&&typeof o.k==='string'&&/^[a-z]{1,3}$/.test(o.k))clubTab=o.k}}catch(e){}}sparShow=false;try{window.scrollTo(0,0)}catch(e){}if(tab==='liga'&&!viaClub)lgOld=false;viaClub=false;if(tab==='mecz'&&S&&S.match&&!S.match.done)forceSync=true;render()}
// ===== Konto gracza i połączenie z serwerem =====
// Adres projektu i klucz publiczny. Ten klucz jest przeznaczony do przeglądarki: sam nie daje dostępu do niczyich danych
const SB_URL='https://cigvdsnchpjxofxmbxim.supabase.co',SB_KEY='sb_publishable_8Eqv3hAAV1NBo_TkF_xFOQ_QUhcVe90',FN_URL=SB_URL+'/functions/v1/game?forceFunctionRegion=eu-west-2',HOME=location.origin+location.pathname;
let sb=null,busy=false,pending=[],syncAt=0,syncWait=2500,forceSync=false,authTab=(()=>{try{return localStorage.getItem('jd-was')?'in':'up'}catch(e){return 'in'}})(),authMsg='',authMail='',authBusy=false,userMail='',recovering=false;
// Menu na telefonie: ten sam boczny pasek co na komputerze, wysuwany z lewej przyciskiem u góry
function navSet(on){document.body.classList.toggle('railopen',on);{const m=$('#navbtn');if(m){m.setAttribute('aria-expanded',on);m.setAttribute('aria-label',on?'Zamknij menu':'Menu gry')}}if(on){const s=$('#side');if(s)s.scrollTop=0}}
function navClose(){navSet(false)}
function shell(on){if(on){if(INV){INV=null;try{localStorage.removeItem('jd-inv')}catch(e){}}const c=$('#ck');if(c)c.remove()}document.body.classList.toggle('playing',on);if(on)authOpen=false;if(!on){navClose();tutHide();tutChk=false;const tb=$('#tabbar');if(tb)tb.hidden=true}$('#status').hidden=!on;if(!on&&$('#srb')){$('#srb').hidden=true;srX=srLv=-1}$('#side').hidden=!on;if(!on)for(const q of ['#hme','#hum'])if($(q))$(q).hidden=true;if($('#stnx'))$('#stnx').hidden=!on;pubOn=false;const n=$('#pubnav'),f=$('#foot-links'),fg=$('#foot-game'),fc=$('#fclock');if(n)n.hidden=true;if(f)f.hidden=true;if(fg)fg.hidden=!on;if(fc){fc.hidden=!on;if(on)clockTick()}}
function box(title,inner){return `<section class="panel auth"><h2>${title}</h2><div class="in">${inner}</div></section>`}
// Jedno żądanie do serwera gry. Wysyła nazwę akcji i jej dane, dostaje nowy stan gry
async function api(act,args){
  const {data:{session}}=await sb.auth.getSession();
  if(!session)return {ok:false,auth:true,err:'Zaloguj się ponownie.'};
  const t0=Date.now(),res=await fetch(FN_URL,{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_KEY,Authorization:'Bearer '+session.access_token},body:JSON.stringify({a:act,p:args})});
  let r=null;try{r=await res.json()}catch(e){}
  if(!r||typeof r!=='object'||typeof r.ok!=='boolean')r={ok:false,err:'Serwer gry nie odpowiada. Spróbuj ponownie za chwilę.'};
  if(res.status===401)r.auth=true;
  if(typeof r.now==='number')clockFix=Math.round(r.now-(t0+Date.now())/2);
  return r;
}
// Wykonuje akcję na serwerze. Gdy poprzednie żądanie jeszcze trwa, zapamiętuje ostatnie kliknięcie i wykona je zaraz po nim
async function srv(act,...args){
  if(!sb)return false;const n0=srvN0==null?navN:srvN0;srvN0=null;if(AS_ACT.has(act)&&isAsst()){args=[act,args];act='asst'}
  if(busy){if(act!=='sync'){const k=JSON.stringify([act,args]);if(act==='lgInfo')pending=pending.filter(p=>p.a[0]!=='lgInfo');if(pending.length<8&&!pending.some(p=>p.k===k))pending.push({k,a:[act,...args],n:n0})}return false}
  const bg=act==='lgInfo'&&!!lgBg&&args[0]===lgBg;busy=true;if(!bg)document.body.classList.add('busy');let r;
  try{r=await api(act,args)}catch(e){r={ok:false,err:'Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.'}}
  busy=false;document.body.classList.remove('busy');r.moved=n0!==navN;
  if(r.auth){pending=[];S=null;try{await sb.auth.signOut({scope:'local'})}catch(e){}showAuth('Sesja wygasła. Zaloguj się ponownie.');return false}
  if(!r.ok){if(act!=='sync')showToast(r.err||'Nie udało się wykonać akcji.');if(act==='lgInfo'&&lgLoad()&&lgSel===args[0]){lgSel=LG.lg;if(!typing())render()}}
  else if(r.data&&r.data.gone){pending=[];accAsk=false;try{await sb.auth.signOut({scope:'local'})}catch(e){}authTab='up';showAuth('Konto zostało usunięte razem z piłkarzem i wszystkimi danymi.');return true}
  else if(r.as){AS=r.as;asAt=Date.now();if(r.msg)showToast(r.msg);if(args[0]!=='get')lgAt=Math.min(lgAt,Date.now()-278000);if(args[0]==='matBuy'&&document.activeElement)document.activeElement.blur();if(!typing())render()}
  else if(!recovering){
    // liga pobrana w tle: gdy stan gry się nie zmienił, tylko ją zapamiętuję i nie przerysowuję ekranu
    if(bg&&r.lg&&S&&lgSel!==r.lg.lg&&!(r.toasts&&r.toasts.length)&&JSON.stringify(r.state)===JSON.stringify(S))LGMEM[r.lg.lg]={d:r.lg,at:Date.now()};
    else applyState(r,act==='sync'||bg)}
  while(pending.length){const p=pending.shift(),m=p.a[0]==='lgInfo'&&LGMEM[p.a[1]];if(m&&Date.now()-m.at<5000&&!lgLoad())continue;srvN0=p.n;srv(...p.a);break}
  return !!r.ok;
}
function typing(){const a=document.activeElement;return !!(a&&a.closest&&a.closest('#view')&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))}
function applyState(r,quiet){
  const had=!!S,wasLive=had&&S.match&&!S.match.done;S=r.state||null;
  if(!S)return showCreate();
  const fx=r.fx||{};if(r.pvp){PVP=r.pvp;pvpAt=Date.now()}if(r.kd){KD=r.kd;kdAt=Date.now()}if(r.top){TOP=r.top;topAt=Date.now()}if(r.lg)lgGot(r.lg);if(r.data&&r.data.spar){SP=r.data;spAt=Date.now()}if(r.data&&Array.isArray(r.data.clubrank)){CRK=r.data.clubrank;crkAt=Date.now()}if(r.data&&r.data.mk){MK=r.data.mk;mkAt=Date.now()}if(r.data&&Array.isArray(r.data.live)){LV=r.data.live;lvAt=Date.now()}if(r.data&&r.data.lm){const m=r.data.lm;LVM=m;lvmAt=Date.now();if(LG&&m.k!=='s'&&m.row&&m.row[5]!=null&&mDet(m.row)){MDC[mdKey(m.c,m.k,m.r,m.s)]=mDet(m.row);if(LG.lg===m.c)mdFill(LG)}}if(r.data&&r.data.club){const c=r.data.club;CLUBX[c.id]={...c,at:Date.now(),ld:Date.now()};if(!!c.crest!==!!CRS[c.id]&&Date.now()-crsAt>3000)setTimeout(crsLoad,0);if(clubGo===true||clubGo===c.id){clubGo=false;if((!LG||LG.lg!==c.lg)&&LGMEM[c.lg]){const at=LGMEM[c.lg].at;lgTake(LGMEM[c.lg].d);lgAt=at;LGMEM[c.lg].at=at}lgSel=c.lg;lgClubSel=c.id;lgTab='c';lgOld=false;lgTry=0;if(tab!=='liga')goTab('liga')}}
  if(r.data&&r.data.found){const f=r.data.found;if(POS[f.pos]){if(!TOP)TOP={rows:[]};f.avl=1;const o=TOP.rows.find(x=>x.n===f.n);if(o){if(Array.isArray(o.sk))o.sa=o.sk;Object.assign(o,f)}else{f.x=1;TOP.rows.push(f)}if(!r.moved){topSel=f.n;if(tab!=='toplisty')goTab('toplisty')}}}
  if(r.data&&r.data.mydata){try{const bl=new Blob([JSON.stringify(r.data.mydata,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='jedenastka-moje-dane.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);showToast('Plik z Twoimi danymi został pobrany.')}catch(e){showToast('Nie udało się zapisać pliku z danymi.')}}
  if(r.data&&Array.isArray(r.data.sus)){SUS=r.data.sus}
  if(r.data&&r.data.pm&&Array.isArray(r.data.pm.in))PM=r.data.pm;
  if(r.data&&r.data.nt&&Array.isArray(r.data.nt.t)){NT=r.data.nt;ntAt=Date.now();if(NT.me&&NAT[NT.me]&&!ntSpin)S.nat=NT.me}
  if(r.data&&r.data.inv&&r.data.inv.c){IV=r.data.inv;ivAt=Date.now()}
  if(r.data&&r.data.mail){PID=+r.data.pid||PID;MAIL=r.data.mail;ME=r.data.me||null;SQUAD=r.data.squad||[];REPORTS=r.data.reports||null;mailAt=Date.now()}
  if(fx.ld)lastDraw=fx.ld.map(x=>({c:CARDS.find(c=>c.id===x.c),isNew:!!x.n,rr:x.r?1:0,up:x.u?1:0})).filter(x=>x.c);
  if(fx.cardSel)cardSel=fx.cardSel;if(fx.casRes)casRes=fx.casRes;if(fx.akRes)akGo(fx.akRes);if(fx.penRes){penRes=fx.penRes;penAt=Date.now();setTimeout(()=>{if(S&&tab==='miasto'&&cityTab==='karne'&&!typing())render()},PEN_SHOW+60)}
  if(fx.kLast){kLast=fx.kLast.map(x=>({c:KCARDS.find(c=>c.no===x.c),isNew:!!x.n})).filter(x=>x.c);kSel=fx.kSel}
  ensureTrain();ensureClub();
  if(quiet)syncWait=due()?Math.min(30000,syncWait*2):2500;else syncWait=2500;
  if(r.nav&&!r.moved)goClub(r.nav);
  // Odświeżenie w tle nie przerysowuje ekranu, gdy gracz coś wpisuje albo ogląda mecz na żywo
  if(!had)route();else if(quiet&&(typing()||(tab==='mecz'&&wasLive&&S.match&&!S.match.done)))tick();else render();
  if(r.toasts&&r.toasts.length){const m=r.toasts[r.toasts.length-1].replace(/: (\d+) losowa(nie|nia|ń)$/,(m,n)=>': '+losK(+n)),w=r.fx&&r.fx.penRes?PKT.k+PKT.f+60:r.fx&&r.fx.akRes?AKT[0]:0;w?setTimeout(showToast,w,m):showToast(m)}
  snapSoon();
}
// Kiedy trzeba zapytać serwer bez kliknięcia gracza: skończył się trening, nauka triku albo mecz, czeka osiągnięcie, mecz na żywo potrzebuje kolejnych minut
function due(){
  if(!S)return false;const t=now(),M=S.match;
  if(M&&!M.done){if(matchMin()>90)return true;if(tab==='mecz'&&M.cut!=null&&M.cut<90&&matchMin()+1>=M.cut)return true}
  if(S.q.length&&t>=S.qAt+tMs())return true;
  if(S.shift&&t>=S.shift.end)return true;
  if(S.tr.cur&&t>=S.tr.cur.end)return true;
  if(S.pt&&S.pt.cur&&t>=S.pt.cur.end)return true;
  if(S.club&&S.club.build&&t>=S.club.build.end)return true;
  return achDue();
}
// W trakcie meczu podmieniamy tylko te kafle, w których coś się zmieniło. Rysowanie całej strony przycinało ruch na boisku
const mSecs=r=>[...r.querySelectorAll('.mhd,.mp2>*')],mName2=e=>e.className;
function mSrc(){const g=document.querySelector('#view .mpg');if(g)for(const e of mSecs(g))if(!e.classList.contains('mpitch'))e._src=e.outerHTML}
function mPatch(){
  const g=document.querySelector('#view .mpg[data-mlive]');if(!g||!VIEWS[tab])return false;const t=document.createElement('template');t.innerHTML=fsBar()+VIEWS[tab]();const w=t.content.querySelector('.mpg[data-mlive]');if(!w||w.dataset.mlive!==g.dataset.mlive)return false;
  const A=mSecs(g),B=mSecs(w);if(A.length!==B.length||A.some((e,i)=>mName2(e)!==mName2(B[i])||(e.classList.contains('mpitch')&&e.dataset.k!==B[i].dataset.k)||(!e.classList.contains('mpitch')&&e._src==null)))return false;
  A.forEach((e,i)=>{if(e.classList.contains('mpitch'))return;const h=B[i].outerHTML;if(h===e._src)return;const m=e.querySelector('.mrel'),y=m?m.scrollTop:0,n=B[i];n._src=h;if(n.classList.contains('mpct'))n._h=n.innerHTML;e.replaceWith(n);if(y){const q=n.querySelector('.mrel');if(q)q.scrollTop=y}});
  for(const k in w.dataset)g.dataset[k]=w.dataset[k];return true}
function repaint(){if(mPatch())return;const a=$('.mrel'),y=a?a.scrollTop:0;render();const b=$('.mrel');if(b&&y)b.scrollTop=y}
function tick(){
  if(!S)return;ensureTrain();nextPaint();
  {const e=$('#sp-cd');if(e)e.textContent=cdFmt(+e.dataset.ko-now());const p=SP&&SP.prep;if(p&&now()>=p.ko*1000+800&&spKick!==p.ko&&!busy){spKick=p.ko;spTry=0;spView=true;spFetch();if(tab==='mecz')repaint()}}
  if(!busy&&(forceSync||(due()&&Date.now()-syncAt>syncWait))){forceSync=false;syncAt=Date.now();srv('sync')}
  {const ml=$('[data-mlive]');if(ml&&!typing()){const el=now()-(+ml.dataset.mlive)*1000,N=+ml.dataset.nt||90,TK=900000/N,mn=Math.max(0,Math.min(N,Math.floor(el/TK))),of=el-mn*TK;if(mn*3+(mn>=1?(of<.35*TK?1:of<.7*TK?2:3):0)!==+ml.dataset.key||(ml.dataset.pt&&Math.max(0,Math.min(+ml.dataset.pm,Math.floor((now()-ml.dataset.pt*1000)/8000)))!==+ml.dataset.pn)){lgPaint=Date.now();repaint()}}}
  if(tab==='nazywo'&&!busy&&!typing()){if(lvSel?(!LVM||lvKey(LVM)!==lvKey(lvSel)||(LVM.row[5]==null&&Date.now()-lvmAt>20000)):Date.now()-lvAt>20000)lvFetch();if(!lvSel&&Date.now()-lgPaint>10000){lgPaint=Date.now();render()}}
  if(S&&S.club&&!busy&&Date.now()-Math.max(spAt,spTry)>300000)spFetch();
  if(SP&&SP.m&&SP.m[5]==null){const over=now()-SP.m[2]*1000>903000;if(tab==='mecz'||over){if(!busy&&Date.now()-spAt>(over?6000:20000))spFetch();if(tab==='mecz'&&Date.now()-lgPaint>5000&&!typing()){lgPaint=Date.now();repaint()}}spWas=true}else if(spWas&&!busy){spWas=false;srv('lgInfo',lgSel)}
  if((tab==='liga'||tab==='rozgrywki')&&lgLiveAny()){if(!busy&&Date.now()-lgAt>20000)lgFetch();if(Date.now()-lgPaint>5000&&!typing()){lgPaint=Date.now();repaint()}}
  const pb=$('#pt-bar');
  if(pb&&S.pt&&S.pt.cur){const left=Math.max(0,S.pt.cur.end-now()),tot=+pb.dataset.ms||1,pl2=$('#pt-left');pb.style.width=Math.min(100,(1-left/tot)*100)+'%';if(pl2)pl2.textContent=left?'zostało '+(left>=3600000?Math.floor(left/3600000)+' godz. ':'')+Math.floor(left%3600000/60000)+' min '+Math.floor(left%60000/1000)+' s':'gotowa, zaraz trafi do „Moje łatki”'}
  {const AB=!S.club&&AS&&AS.k&&isAsst()?AS.k.build:null;if(AB&&tab==='klub'&&Date.now()>=AB.end+1500&&Date.now()-asAt>8000){asAt=0;asLoad()}const bl=$('#bd-left'),B=S.club?S.club.build:AB;if(bl&&B){const left=Math.max(0,Math.round((B.end-now())/1000)),bb=$('#bd-bar');bl.textContent=left?'jeszcze '+(left<3600?Math.floor(left/60)+' min '+left%60+' s':durTxt(left)):'kończy się';if(bb)bb.style.width=Math.min(100,(1-left/(+bb.dataset.tot||1))*100)+'%'}}
  const tl=$('#tr-left');
  if(tl&&S.tr.cur){const left=Math.max(0,S.tr.cur.end-now()),tot=trTime(trLvl(S.tr.cur.id));tl.textContent='zostało '+Math.floor(left/60000)+' min '+Math.floor(left%60000/1000)+' s';const tb=$('#tr-bar');if(tb)tb.style.width=Math.min(100,(1-left/tot)*100)+'%'}
  const e=energy(),mx=enMax(),ql=$('#q-left');
  {const we=$('#wk-end');if(we&&S.shift){we.textContent=wkLeftTxt();const wb=$('#wk-bar');if(wb)wb.style.width=wkPct()+'%'}}
  if(ql&&S.q.length){const left=Math.max(0,S.qAt+tMs()-now());ql.textContent='zostało '+Math.ceil(left/1000)+' s';const qb=$('#q-bar');if(qb)qb.style.width=Math.min(100,(1-left/tMs())*100)+'%'}
  // Górny pasek: krótkie podpisy, szczegóły w dymku po najechaniu; na wąskim ekranie miliony w skrócie
  const nar=innerWidth<=700,big=n=>n>=(nar?1e6:innerWidth<1280?1e7:1e10)?eurK(n).replace(' €',''):fmt(n),tip=(id,t)=>{const x=$(id);if(x&&x.parentNode.title!==t)x.parentNode.title=t},ib=itemSum(),fo=form(),full=e>=mx,wait=Math.max(1,Math.ceil((EN_MS-(now()-S.enAt))/1000));
  $('#s-um').textContent=big(um()+ib);$('#s-umn').textContent='UM';{const h=$('#hum');if(h){const x=h.firstElementChild,v=$('#s-um').textContent;h.hidden=false;if(x.textContent!==v)x.textContent=v}}tip('#s-um','Suma umiejętności'+(ib?', w tym ze sprzętu '+fmt(ib):''));
  $('#s-pot').textContent=big(potential());$('#s-mult').textContent='Potencjał';tip('#s-pot','Siła w meczu. Idealny rozwój: '+Math.round(devPct()*100)+'%');
  $('#s-en').textContent=nar?String(e):e+' / '+mx;$('#s-enbar').style.width=Math.min(100,e/mx*100)+'%';$('#s-next').innerHTML='Energia'+(full?'':'<i> · '+wait+' s</i>');tip('#s-en',full?'Energia jest pełna':'Energia '+e+' z '+mx+', kolejna co '+Math.round(EN_MS/1000)+' s');
  $('#s-form').textContent=fo+'%';$('#s-formbar').style.width=fo+'%';$('#s-formn').textContent='Forma';tip('#s-form',fo>=100?'Forma jest pełna':'Forma rośnie o 1% co '+Math.round(formMs()/60000)+' min');
  $('#s-eur').textContent=big(S.eur)+(nar?'':' €');$('#s-ovr').textContent=big(S.pot);$('#s-tal').textContent='Talent';tip('#s-ovr','Talent mnoży um z każdego treningu, teraz ×'+f2(potMult()));
}
// ===== Ekrany konta =====
function authErr(e){
  const c=(e&&(e.code||''))+' '+(e&&(e.message||''));
  if(/invalid_credentials|Invalid login/i.test(c))return 'Nieprawidłowy e-mail lub hasło.';
  if(/email_not_confirmed|not confirmed/i.test(c))return 'Najpierw potwierdź adres e-mail. Kliknij link z wiadomości wysłanej przy rejestracji (zajrzyj też do Spamu). Jeśli jej nie masz, użyj odnośnika „Nie dostałem wiadomości z potwierdzeniem” pod formularzem.';
  if(/user_already_exists|already registered/i.test(c))return 'Konto z tym adresem już istnieje. Zaloguj się.';
  if(/weak_password|at least/i.test(c))return 'Hasło jest za słabe. Użyj co najmniej 8 znaków.';
  if(/same_password/i.test(c))return 'Nowe hasło musi być inne niż poprzednie.';
  if(/rate_limit|rate limit/i.test(c)||(e&&e.status===429))return 'Za dużo prób w krótkim czasie. Odczekaj chwilę i spróbuj ponownie.';
  if(/email_address_invalid|validation_failed|invalid format/i.test(c))return 'Podaj poprawny adres e-mail.';
  if(/signup_disabled/i.test(c))return 'Rejestracja nowych kont jest teraz wyłączona.';
  if(/fetch|network/i.test(c))return 'Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.';
  return 'Nie udało się. Spróbuj ponownie.';
}
function showAuth(msg){snapDrop();setTimeout(onlShow,0);{const n0=$('#nextm');if(n0){n0._h='';n0.hidden=true}}S=null;MAIL=null;PM=null;ME=null;AS=null;asAt=0;mailTry=0;KD=null;kdTry=0;TOP=null;topTry=0;LG=null;LGX=null;lgTry=0;lgSel='';MYN=null;shell(false);if(msg!=null)authMsg=msg;pubFromHash();renderAuth()}
// Strona główna przed zalogowaniem: hasło, logowanie, aktualności, galeria, publiczne liczby i ranking, strony O grze i Poradnik
// Gra nie działa wstawiona w ramkę na cudzej stronie: ktoś mógłby podłożyć niewidoczne przyciski
try{if(self!==top){document.documentElement.style.display='none';top.location.href=location.href}}catch(e){document.documentElement.style.display='none'}
let pubTab='home',PUB=null,NEWS=null,srvOk=null,galI=-1,pubLoaded=0,pubOn=false;
// Liczby i ranking na stronę główną: jeden wiersz z tabeli, którą baza odświeża co 2 minuty. Nie zużywa puli wywołań funkcji serwera
const PUB_URL=SB_URL+'/rest/v1/public_stats_cache?select=body&id=eq.1',PUB_MIN=20,VER='1.0';
// Dane administratora do regulaminu i polityki prywatności. Gdy ADMIN_NAME jest puste, strona pokazuje „właściciel gry Jedenastka”
const ADMIN_NAME='',ADMIN_MAIL='kontakt@mojajedenastka.pl';
// Weryfikacja „nie jestem botem” przy logowaniu, rejestracji i przypominaniu hasła (Cloudflare Turnstile).
// CAP_KEY to klucz publiczny widżetu. Na komputerze programisty (localhost) weryfikacja jest wyłączona.
const CAP_KEY=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'':'0x4AAAAAAG7Be2u461oY66O0';let capTok='',capId=null,capLoad=0;
// Anonimowy licznik kroków rejestracji (okno, Google, wysłany formularz, weryfikacja): baza dostaje tylko rodzaj przeglądarki i nazwę kroku, raz na otwarcie strony
const SU_SRC=(()=>{const u=navigator.userAgent,i=/iPhone|iPad|iPod/i.test(u),a=/Android/i.test(u);return i||a?(/Instagram/i.test(u)?'ig-':/FBAN|FBAV|FB_IAB|FBIOS|Messenger/i.test(u)?'fb-':'tel-')+(i?'i':'a'):'pc'})(),SU_ON={};
function suStep(k){if(SU_ON[k]||navigator.webdriver||!sb||!sb.rpc)return;SU_ON[k]=1;try{sb.rpc('su_step',{p_src:SU_SRC,p_step:k}).then(()=>{},()=>{})}catch(e){}}
// capNeed: pole weryfikacji stoi w formularzu od razu, tak jak od 21 grudnia (decyzja właściciela: ma być zawsze widoczne)
let capAsk=false,capNeed=!!CAP_KEY;
// Logowanie przez Google. GOOGLE_LIVE włącza przycisk dla wszystkich i zapis w polityce prywatności; po wyłączeniu widać go tylko pod adresem z ?google=1
// Google odrzuca logowanie w przeglądarkach wbudowanych w aplikacje (Facebook, Instagram, Messenger, TikTok), więc na Androidzie
// przycisk otwiera grę w Chrome (adres z ?wejdz=google), a na iPhonie, gdzie tak się nie da, przycisku nie ma.
const GOOGLE_LIVE=true,G_APP=/FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|musical_ly|BytedanceWebview|TikTok|Snapchat|Pinterest\/|LinkedInApp|; wv\)/i.test(navigator.userAgent),G_ON=!G_APP&&(GOOGLE_LIVE||/[?&]google=1\b/.test(location.search)),G_OUT=G_APP&&GOOGLE_LIVE&&/Android/i.test(navigator.userAgent);
const gBtn=()=>G_ON||G_OUT?'<button class="gbtn" type="button" data-auth="google"><img src="img/google-g.svg" alt="" width="20" height="20">Kontynuuj przez Google</button>'+(G_OUT?'<p class="lgo">Otworzy się przeglądarka Chrome.</p>':'')+'<p class="lor"><span>lub</span></p>':'';
const G_HINT='Nie udało się otworzyć przeglądarki. Dotknij trzech kropek u góry ekranu, wybierz „Otwórz w przeglądarce” i tam kliknij „Kontynuuj przez Google”. Możesz też założyć konto na e-mail i hasło.';
let goUrl=u=>{location.href=u};
function googleOut(){
  const q='?wejdz=google'+(INV&&INV.c?'&z='+INV.c:''),b=$('.gbtn');if(b)b.classList.add('wait');
  goUrl('intent://'+location.host+location.pathname+q+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(location.origin+location.pathname+q)+';end');
  setTimeout(()=>{const b=$('.gbtn');if(b)b.classList.remove('wait');if(document.visibilityState==='visible'&&document.hasFocus()&&!S&&authOpen){const m=$('#f-mail');if(m)authMail=m.value.trim();authMsg=G_HINT;suStep('google-nie');renderAuth()}},3500);
}
async function googleGo(){
  suStep('google');
  if(G_OUT)return googleOut();
  if(authBusy||!sb)return;authBusy=true;const b=$('.gbtn');if(b)b.classList.add('wait');try{sessionStorage.setItem('jd-g','1')}catch(e){}
  let bad=null;try{bad=(await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:HOME,queryParams:{prompt:'select_account'}}})).error}catch(e){bad=e}
  authBusy=false;setTimeout(()=>{const b=$('.gbtn');if(b)b.classList.remove('wait')},4000);
  if(bad){suStep('google-nie');try{sessionStorage.removeItem('jd-g')}catch(e){}authMsg='Nie udało się połączyć z Google. Spróbuj ponownie albo użyj adresu e-mail.';renderAuth()}
}
// Konto założone przez Google nie przeszło przez formularz rejestracji, więc zgody zbieramy przy pierwszym wejściu
const needOk=u=>!!(u&&u.app_metadata&&u.app_metadata.provider==='google'&&!(u.user_metadata&&u.user_metadata.reg_v));
function capBox(){return CAP_KEY?'<div class="capbox" id="capbox"></div>':''}
function capMount(){
  const el=$('#capbox');if(!CAP_KEY||!el||!capNeed)return;capTok='';capId=null;capAsk=false;
  const go=()=>{const e=$('#capbox');if(!e||!self.turnstile||e.dataset.on)return;e.dataset.on='1';try{capId=self.turnstile.render(e,{sitekey:CAP_KEY,theme:'dark',language:'pl',size:($('#authform')||e).clientWidth>=300?'flexible':'compact',callback:t=>{capTok=t;capAsk=false;capCue(0)},'before-interactive-callback':()=>{capAsk=true;if(authTab==='up')suStep('cf-pole')},'expired-callback':()=>{capTok=''},'error-callback':()=>{capTok='';if(authTab==='up')suStep('cf-blad')}})}catch(x){}};
  if(self.turnstile)return go();
  if(!capLoad){capLoad=1;const sc=document.createElement('script');sc.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';sc.async=true;sc.onload=go;sc.onerror=()=>{capLoad=0};document.head.appendChild(sc)}else setTimeout(go,600);
}
// Gdy Cloudflare każe zaznaczyć pole, a gracz już kliknął przycisk: podświetlamy pole i mówimy, co zrobić. Po zaznaczeniu formularz idzie dalej sam
function capCue(on){const e=$('#capbox'),b=$('#authform button[type=submit]');if(e){e.classList.toggle('cue',!!on);if(on)try{e.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}}if(b&&b.classList.contains('loading'))b.textContent=on?'Zaznacz pole powyżej':authTab==='up'?'Zakładam konto…':authTab==='in'?'Loguję…':'Chwileczkę…'}
function capReset(){capTok='';try{if(self.turnstile&&capId!=null)self.turnstile.reset(capId)}catch(x){}}
const GAL=[['mecz','Mecz na żywo'],['droga','Droga do legendy'],['pojedynek','Pojedynek na karty'],['akcja','Rozegraj akcję'],['karne','Rzuty karne'],['lab','Laboratorium formy'],['trening','Trening'],['statystyki','Twój zawodnik'],['liga','Tabela ligowa'],['miasto','Miasto'],['szatnia','Szatnia i sprzęt'],['triki','Triki'],['klub','Twój klub'],['makieta','Miasto wokół stadionu'],['majatek','Dom, pojazd i samolot'],['rozwoj','Rozwój drużyny'],['karty','Karty legend'],['gwiazdy','Pojedynki z gwiazdami'],['rynek','Rynek transferowy']];
// Pokaz gry na stronie głównej: ten sam ekran na komputerze i na telefonie, z krótkim opisem
const SHOW=[['mecz','Mecz','Mecz na żywo','Relacja minuta po minucie, boisko z piłką i Twoje decyzje: taktyka i zmiany w trakcie gry.'],['klub','Klub','Prowadzisz własny klub','Skład, taktyka, finanse, stadion i rynek transferowy. Od 100 um jest Twój.'],['liga','Liga','Sześć lig, 96 klubów','30 kolejek w 15 dni, puchar kraju, a dla najlepszych puchary międzynarodowe. Na koniec sezonu medale dla najlepszych na każdej pozycji.'],['trening','Trening','Dziesięć umiejętności','Każda pozycja ma swoje kluczowe umiejętności. Do tego trenerzy, triki i trening z legendą.'],['statystyki','Postać','Twój zawodnik','Potencjał, forma, wartość rynkowa, sponsor i cała kariera w liczbach.'],['pojedynek','Karty','Pojedynek na karty','Pięć Twoich kart przeciw pięciu kartom innego gracza. Wygrywa, kto pierwszy ma trzy rundy.'],['makieta','Stadion','Miasto wokół Twojego stadionu','Stadion w 15 poziomach i siedem budynków. Każdy poziom wygląda inaczej, a mapę przesuwasz i przybliżasz.'],['miasto','Miasto','Życie poza boiskiem','Dwanaście miejsc: praca, bank, sklep, fabryka, dom, karty, pojedynki i codzienne wyzwania.']];
let showI=0;
function showHtml(){const x=SHOW[showI],gi=GAL.findIndex(g=>g[0]===x[0]);return `<div class="lcap"><h3>${x[2]}</h3><p>${x[3]}</p></div><div class="lscr"><button class="lpc" type="button" data-gal="o${gi}" aria-label="Powiększ: ${x[2]}"><img src="img/gra/${x[0]}.webp?v=13" alt="Jedenastka na komputerze: ${x[2]}" width="1440" height="900" loading="lazy"></button><div class="lph"><img src="img/gra/t-${x[0]}.webp?v=13" alt="Jedenastka na telefonie: ${x[2]}" width="540" height="1169" loading="lazy"></div></div>`}
function showGo(v){if(v==='go'){const p=$('#pokaz');if(p)p.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}showI=Math.max(0,Math.min(SHOW.length-1,+v||0));const e=$('#lstage');if(e)e.innerHTML=showHtml();document.querySelectorAll('[data-show]').forEach(b=>{if(b.dataset.show!=='go')b.setAttribute('aria-pressed',+b.dataset.show===showI)})}
// Odliczanie do pierwszego meczu sezonu 1 (26 grudnia 2026, 12:00 czasu polskiego)
function seasonLeft(){const m=Math.max(0,Math.ceil((Date.UTC(2026,11,26,11,0)-Date.now())/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return (d?d+(d===1?' dzień ':' dni '):'')+h+' godz. '+(d?'':m%60+' min')}
setInterval(()=>{const e=$('#lcd');if(e)e.textContent=seasonLeft()},30000);
const CHV=d=>'<svg class="chv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>',CHL=CHV('M15.5 5l-7 7 7 7'),CHR=CHV('M8.5 5l7 7-7 7');
const PI={eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',users:'<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM1 21q0-7 8-7t8 7zM17 11a3.500 3.500 0 1 0-1-6.800M17 14q6 0 6 7h-3"/>',shield:'<path d="M12 2 20 5v6c0 6-3.500 9-8 11-4.500-2-8-5-8-11V5z"/>',ball:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7l4.500 3.300-1.700 5.200H9.200L7.500 10.300z"/>'};
// Licznik osób online w stopce. Zalogowana gra co 2 minuty zgłasza obecność, a liczbę (bez nazw) baza podaje w tym samym wierszu co liczby na stronę główną
let onlN=null,onlAt=0,onlPing=0;
// Ostatnia znana liczba graczy online jest pamiętana w przeglądarce, żeby po odświeżeniu strony licznik był widoczny od razu
try{const o=JSON.parse(localStorage.getItem('jd-onl')||'null');if(o&&Date.now()-o.t<900000&&+o.n>0)onlN=+o.n}catch(e){}
function onlSet(n){onlN=+n||0;try{localStorage.setItem('jd-onl',JSON.stringify({n:onlN,t:Date.now()}))}catch(e){}}
// Zegar w stopce: czas serwera w strefie polskiej, odświeżany co sekundę, tylko gdy gracz jest w grze
const FCT=new Intl.DateTimeFormat('pl-PL',{timeZone:'Europe/Warsaw',hour:'2-digit',minute:'2-digit',second:'2-digit'}),FCD=new Intl.DateTimeFormat('pl-PL',{timeZone:'Europe/Warsaw',day:'2-digit',month:'2-digit',year:'numeric'});
function clockTick(){const e=$('#fclock');if(!e||e.hidden)return;const d=new Date(Date.now()+(typeof clockFix==='number'?clockFix:0)),t=FCT.format(d);if(e._t===t)return;e._t=t;e.innerHTML=t+' <i>'+FCD.format(d)+'</i>';e.dateTime=d.toISOString()}
setInterval(clockTick,1000);
// Nowa wersja gry: otwarta strona co 4 minuty (i po powrocie do karty) sprawdza wersja.json. Gdy jest nowsza, odświeża się sama, jeśli gracz
// właśnie wrócił albo od minuty niczego nie klika; w innym razie pokazuje pasek z przyciskiem. Jedna wersja odświeża się sama najwyżej raz na 10 minut.
const UIV=(()=>{const e=document.querySelector('script[src*="ui.js"]'),m=e&&/v=(\d+)/.exec(e.src);return m?+m[1]:0})();
let verNew=0,verAt=0,verAct=Date.now();
for(const e of ['pointerdown','keydown','touchstart','wheel'])addEventListener(e,()=>{verAct=Date.now()},{passive:true});
function verTried(){try{const o=JSON.parse(sessionStorage.getItem('jd-nv')||'null');return !!o&&o.v===verNew&&Date.now()-o.t<600000}catch(e){return false}}
function verReload(){try{sessionStorage.setItem('jd-nv',JSON.stringify({v:verNew,t:Date.now()}))}catch(e){}location.reload()}
function verFree(){return !busy&&!typing()&&!(authOpen&&!S)&&!$('#pollw')&&!$('#xmw')&&tutI<0&&!cityTab&&tab!=='nazywo'&&tab!=='mecz'&&!(tab==='liga'&&lgTab==='x')&&!(document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))}
function verBar(){
  const b=$('#nver');if(!verNew||verTried()){if(b)b.remove();return}if(b||!S)return;
  const w=document.createElement('div');w.id='nver';w.className='nver';w.setAttribute('role','status');w.innerHTML='<span>Jest nowa wersja gry.</span><button class="btn" type="button">Odśwież</button>';w.querySelector('button').addEventListener('click',verReload);document.body.appendChild(w)}
function verCheck(back){
  if(!UIV||document.hidden)return;
  if(verNew){if(!verTried()&&verFree()&&(back||Date.now()-verAct>60000))verReload();else verBar();return}
  if(Date.now()-verAt<(back?30000:240000))return;verAt=Date.now();
  fetch('wersja.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{const v=d&&+d.ui||0;if(v>UIV){verNew=v;verCheck(back)}}).catch(()=>{})}
setInterval(verCheck,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)verCheck(true)});
// Opinia o grze: otwiera ją link „Opinia” w stopce. Samo okno nie wyskakuje (wyłączone 26 grudnia, 6 ocen, średnia 4,5). Zapisuje serwer (najwyżej 3 na dobę), czyta tylko administrator.
const FB_W=['','słabo','tak sobie','w porządku','dobrze','świetnie'];
function fbFlag(k,v){try{const st=k==='later'?sessionStorage:localStorage,key='jd-op'+(k==='later'?'-later':'');if(v===undefined)return !!st.getItem(key);st.setItem(key,'1')}catch(e){}return false}
function fbShow(auto,rep){
  if($('#pollw')||!S||!sb||!sb.rpc)return;
  const w=document.createElement('div');w.id='pollw';w.className='pollw';let sc=0;
  w.innerHTML=`<form class="pollb opb" role="dialog" aria-modal="true" aria-labelledby="poll-h"><h2 id="poll-h">${rep?'Zgłoś treść':'Jak podoba Ci się gra?'}</h2>${rep?`<p class="pollq">${esc(rep)}</p>`:`<div class="opst" role="radiogroup" aria-label="Ocena od 1 do 5">${[1,2,3,4,5].map(n=>`<button type="button" role="radio" aria-checked="false" aria-label="${n} z 5, ${FB_W[n]}" data-op="${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.200l3 6.300 6.900.900-5 4.800 1.300 6.900L12 17.700l-6.200 3.400 1.300-6.900-5-4.800 6.900-.900z"/></svg></button>`).join('')}</div><p class="opw" aria-live="polite">Wybierz ocenę</p>`}
  <label class="field opt">${rep?'Co jest nie tak?':'Co dodać albo poprawić?'}<textarea id="f-op" rows="4" maxlength="${rep?400:500}" placeholder="${rep?'Na przykład: obraźliwa nazwa, cudzy herb, zdjęcie bez zgody':'Twój pomysł, sugestia albo błąd'}"></textarea></label><button class="btn big" type="submit" disabled>${rep?'Wyślij zgłoszenie':'Wyślij opinię'}</button><p class="note">${rep?'Zgłoszenie czyta tylko administrator gry. Zgłoszony gracz nie zobaczy, kto je wysłał.':'Opinię czyta tylko administrator gry.'}</p>${auto?'<button class="lnk" type="button" data-op="x">Zapytaj mnie później</button>':'<button class="lnk" type="button" data-op="x">Zamknij</button>'}</form>`;
  const ta=w.querySelector('textarea'),go=w.querySelector('[type=submit]'),ok=()=>{go.disabled=!(sc||ta.value.trim())},close=()=>{document.removeEventListener('keydown',key);w.remove()},later=()=>{if(auto)fbFlag('later',1);close()},key=e=>{if(e.key==='Escape')later()};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(!b){if(e.target===w&&!ta.value.trim())later();return}
    if(b.dataset.op==='x')return later();sc=+b.dataset.op;w.querySelectorAll('.opst button').forEach(x=>{const n=+x.dataset.op;x.classList.toggle('on',n<=sc);x.setAttribute('aria-checked',n===sc)});w.querySelector('.opw').textContent=sc+' z 5, '+FB_W[sc];ok()});
  ta.addEventListener('input',ok);
  w.firstChild.addEventListener('submit',e=>{e.preventDefault();if(go.disabled)return;go.disabled=true;
    const bad=t=>{go.disabled=false;showToast(t)};
    sb.rpc('feedback_send',{p_score:sc||null,p_txt:(rep?'Zgłoszenie: '+rep+'. ':'')+ta.value.trim()}).then(r=>{const v=r&&!r.error?r.data:null;if(v===1){if(!rep)fbFlag('done',1);close();showToast(rep?'Zgłoszenie wysłane. Administrator je sprawdzi.':'Dziękujemy za opinię.')}else if(v===-1)bad('Dziś wysłałeś już trzy wiadomości do administratora. Kolejną możesz wysłać jutro.');else bad('Nie udało się wysłać opinii. Spróbuj ponownie.')},()=>bad('Nie udało się wysłać opinii. Spróbuj ponownie.'))});
  document.addEventListener('keydown',key);document.body.appendChild(w);w.firstChild.tabIndex=-1;try{w.firstChild.focus({preventScroll:true})}catch(e){}
}
// Ankieta: jedno pytanie i propozycja gracza. Okno wyskakuje raz (od 200 um, po minucie gry), potem jest link w stopce, dopóki gracz nie zagłosuje.
// Pilnuje tego baza (poll_state, poll_send), wyniki czyta tylko administrator (poll_list). Koniec ankiety: POLL=null
const POLL='tryby',PL_T0=Date.now();let plBusy=false,plSt=null;
function plFlag(k,v){try{const st=k==='later'?sessionStorage:localStorage,key='jd-pl-'+POLL+(k==='later'?'-later':'');if(v===undefined)return !!st.getItem(key);st.setItem(key,'1')}catch(e){}return false}
// Informacja o ciasteczkach: tylko na stronie głównej (w grze znika, decyzja właściciela), raz na przeglądarkę, pasek na dole ekranu, niczego nie blokuje. To nie jest prośba o zgodę,
// bo gra zapisuje tylko rzeczy niezbędne. Gdyby kiedyś doszły statystyki albo reklamy, potrzebna będzie prawdziwa zgoda z wyborem.
function ckShow(){
  try{if(localStorage.getItem('jd-ck'))return}catch(e){}
  if(S||!pubOn||$('#ck')||(navigator.webdriver&&!self.CKT))return;
  const w=document.createElement('div');w.id='ck';w.className='ckb';w.setAttribute('role','region');w.setAttribute('aria-label','Informacja o ciasteczkach');
  w.innerHTML='<div class="ckt"><h2>Pliki cookie i podobne technologie</h2><p>Jedenastka zapisuje w Twojej przeglądarce tylko to, co jest potrzebne do działania: klucz logowania, żeby nie logować się za każdym razem, zabezpieczenie formularza przed botami i kilka ustawień gry.<span> Nie używamy plików cookie do reklam ani statystyk, nie śledzimy Cię i nikomu nie przekazujemy danych do celów reklamowych. Dlatego nie ma tu nic do włączania ani odrzucania.</span></p></div><div class="ckg"><button class="btn" type="button" data-ck="x">Rozumiem</button><button class="btn ghost" type="button" data-ck="i">Polityka prywatności</button></div>';
  w.addEventListener('click',e=>{const b=e.target.closest('[data-ck]');if(!b)return;if(b.dataset.ck==='x'){try{localStorage.setItem('jd-ck','1')}catch(_){}w.remove()}else{const q=document.querySelector('[data-pub=priv]');if(q)q.click()}});
  document.body.appendChild(w);
}
// na telefonie, na stronie głównej, dopiero po przewinięciu: inaczej zasłania przycisk „Zagraj za darmo”
setTimeout(()=>{if(innerWidth>700||scrollY>60)ckShow();else addEventListener('scroll',ckShow,{once:true,passive:true})},1200);
function plFoot(){const b=$('[data-ankieta]');if(b)b.hidden=!(POLL&&S&&plSt===0)}
function plCheck(){
  plFoot();if(!POLL||!S||um()<200||plBusy||plFlag('done')||!sb||!sb.rpc||navigator.webdriver||document.hidden)return;
  if(plSt===null){plBusy=true;sb.rpc('poll_state',{p_poll:POLL}).then(q=>{const v=q&&!q.error?q.data:null;if(v===1)plFlag('done',1);if(v===0||v===1){plSt=v;plBusy=false;plFoot()}else setTimeout(()=>{plBusy=false},600000)},()=>setTimeout(()=>{plBusy=false},600000));return}
  if(plSt||plFlag('later')||Date.now()-PL_T0<60000||$('#pollw')||$('#xmw')||tutI>=0||tab==='nazywo'||tab==='mecz'||osrSel||cityTab||typing()||cpkCan())return;
  plShow()}
function plShow(){
  if($('#pollw')||!S||!sb||!sb.rpc)return;
  const w=document.createElement('div');w.id='pollw';w.className='pollw';let v=null;
  w.innerHTML=`<form class="pollb opb plb" role="dialog" aria-modal="true" aria-labelledby="poll-h"><h2 id="poll-h">Czy trybów gry jest dość?</h2><p class="pollq">Trening, praca, sparingi, pojedynki na karty i triki, rzuty karne, gwiazdy, fabryka… Wystarczy, czy przydałby się jeszcze jeden, w którym można regularnie zdobywać nagrody?</p>
  <div class="plv" role="radiogroup" aria-label="Twoja odpowiedź"><button type="button" role="radio" aria-checked="false" data-pl="1">Wystarczy</button><button type="button" role="radio" aria-checked="false" data-pl="0">Chcę kolejny tryb</button></div>
  <label class="field opt">Twoja propozycja (nieobowiązkowo)<textarea id="f-pl" rows="4" maxlength="500" placeholder="Jaki to byłby tryb? Co się w nim robi i co można zdobyć?"></textarea></label><button class="btn big" type="submit" disabled>Wyślij</button><p class="note">Odpowiedzi czyta tylko administrator gry. Głosujesz raz.</p><button class="lnk" type="button" data-pl="x">Zapytaj mnie później</button></form>`;
  const ta=w.querySelector('textarea'),go=w.querySelector('[type=submit]'),close=()=>{document.removeEventListener('keydown',key);w.remove()},later=()=>{plFlag('later',1);close()},key=e=>{if(e.key==='Escape')later()};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-pl]');if(!b){if(e.target===w&&v===null&&!ta.value.trim())later();return}
    if(b.dataset.pl==='x')return later();v=b.dataset.pl==='1';w.querySelectorAll('.plv button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});go.disabled=false});
  w.firstChild.addEventListener('submit',e=>{e.preventDefault();if(go.disabled||v===null)return;go.disabled=true;
    const bad=()=>{go.disabled=false;showToast('Nie udało się wysłać odpowiedzi. Spróbuj ponownie.')};
    sb.rpc('poll_send',{p_poll:POLL,p_v:v,p_txt:ta.value.trim()}).then(q=>{const x=q&&!q.error?q.data:0;if(x!==1&&x!==2)return bad();plFlag('done',1);plSt=1;plFoot();close();showToast(x===1?'Dziękujemy za głos.':'Twój głos był już zapisany wcześniej.')},bad)});
  document.addEventListener('keydown',key);document.body.appendChild(w);w.firstChild.tabIndex=-1;try{w.firstChild.focus({preventScroll:true})}catch(e){}
}
// Wyniki ankiety w panelu administratora (Czat), pobierane razem z opiniami
let PLR=null;
function plPanel(){
  if(REPORTS===null||!PLR)return '';const t=+PLR.t||0,n=+PLR.n||0,all=t+n,row=(l,x)=>`<div><span>${l}</span><i><u style="width:${all?Math.round(100*x/all):0}%"></u></i><b class="num">${x}</b></div>`;
  return `<section class="trday"><div class="tdh"><b>Ankieta: tryby gry</b><span>${pl(all,['głos','głosy','głosów'])}</span></div><div class="opd plr">${row('Wystarczy',t)}${row('Chcę kolejny tryb',n)}</div>${(PLR.l||[]).map(x=>`<div class="ev info opi"><time>${LGD.format(new Date(x[0]))}</time><span><button class="lnk" type="button" data-act="gracz" data-id="${esc(x[1])}"><b>${esc(x[1])}</b></button> <em>${x[2]?'wystarczy':'chce kolejny tryb'}</em><br>${esc(x[3])}</span></div>`).join('')}</section>`}
// Opinie graczy w panelu administratora (Czat)
let FBL=null;
function fbLoad(){if(!sb||!sb.rpc)return;if(POLL)sb.rpc('poll_list',{p_poll:POLL}).then(r=>{if(r&&!r.error&&r.data){PLR=r.data;render()}},()=>{});sb.rpc('feedback_list').then(r=>{if(r&&!r.error&&r.data){FBL=r.data;render()}else showToast('Nie udało się pobrać opinii.')},()=>showToast('Nie udało się pobrać opinii.'))}
function fbPanel(){
  if(REPORTS===null)return '';const F=FBL,D=F&&F.d||[],mx=Math.max(1,...D.map(Number));
  return `<section class="trday"><div class="tdh"><b>Opinie graczy</b><span>widzi to tylko administrator</span></div>${F?(+F.n||(F.l||[]).length?`<div class="opl"><div class="opa"><b class="num">${F.avg==null?'–':String(+F.avg).replace('.',',')}</b><span>${pl(+F.n||0,['ocena','oceny','ocen'])}</span></div><div class="opd">${[5,4,3,2,1].map(n=>`<div><span>${n}</span><i><u style="width:${Math.round(100*(+D[n-1]||0)/mx)}%"></u></i><b class="num">${+D[n-1]||0}</b></div>`).join('')}</div></div>${(F.l||[]).map(x=>`<div class="ev info opi"><time>${LGD.format(new Date(x[0]))}</time><span><button class="lnk" type="button" data-act="gracz" data-id="${esc(x[1])}"><b>${esc(x[1])}</b></button> <em>${fmt(+x[2]||0)} um${x[3]?', ocena '+(+x[3]):''}</em><br>${esc(x[4])}</span></div>`).join('')}`:'<p class="tdn">Nikt jeszcze nie wysłał opinii.</p>'):''}<div class="ptgo"><button class="tdb gh" type="button" data-act="fbl">${F?'Odśwież opinie':'Pokaż opinie i ankietę'}</button></div></section>${plPanel()}`;
}
function onlShow(){const e=$('#onl');if(!e)return;const n=Math.max(S?1:0,onlN||0);e.hidden=!S||n<1;if(!S||n<1)return;const b=e.querySelector('b');if(b)b.textContent=fmt(n);e.title='Graczy online: '+fmt(n)}
onlShow();
function onlTick(){
  if(document.hidden)return;const t=Date.now();
  // strona główna przed logowaniem: ranking i aktualności odświeżają się same co pół minuty
  if(!S&&pubOn){loadPublic();return}
  if(S&&sb&&sb.rpc&&t-onlPing>110000){onlPing=t;try{sb.rpc('presence_ping').then(()=>{},()=>{})}catch(e){}}
  if(t-onlAt>110000){onlAt=t;fetch(PUB_URL,{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY}}).then(r=>r.json()).then(a=>{const d=Array.isArray(a)&&a[0]?a[0].body:null;if(d&&d.ok)onlSet(d.online)}).catch(()=>{}).then(onlShow)}
  else onlShow();
}
function loadPublic(){
  if(Date.now()-pubLoaded<30000)return;pubLoaded=Date.now();
  fetch(PUB_URL,{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY}}).then(r=>r.json()).then(a=>{const d=Array.isArray(a)&&a[0]?a[0].body:null;srvOk=!!(d&&d.ok);if(srvOk){PUB=d;onlSet(d.online);onlAt=Date.now();onlShow()}}).catch(()=>{srvOk=false}).then(()=>fillPublic());
  if(!NEWS)fetch('news.json?v='+VER+'-'+Math.floor(Date.now()/3600000)).then(r=>r.json()).then(d=>{NEWS=Array.isArray(d)?d:[]}).catch(()=>{NEWS=[]}).then(()=>fillPublic());
}
// Obrazek do wpisu: ten podany w news.json albo dobrany po słowach z tytułu, z grafik, które gra już ma
const NPIC=[[/laborator/i,'kafle/lab'],[/rozegraj akcj/i,'mecz/akcja'],[/rzuty karne/i,'mecz/karne'],[/świąt|święta|paczk/i,'swieta/legenda'],[/kart/i,'start/il-karty-legend'],[/trofe|medal|nagrod|puchar|sezon|\blig[aięy]|kolejk|rozgryw|zwycięzc|rankin|toplist/i,'start/b-rozgrywki-ligowe'],[/rynek|transfer|kupieni/i,'start/il-transfer'],[/prac[aęy]|ekonomi|kasyno|finans|miast|gospodark/i,'start/il-miasto'],[/dom i|majątk/i,'kafle/dom'],[/fabryk/i,'kafle/fabryka'],[/trik|pojedyn/i,'kafle/pojedynek'],[/gwiazd/i,'kafle/gwiazdy'],[/szatni|sprzęt|sklep/i,'kafle/sklep'],[/karne/i,'kafle/karne'],[/taktyk|skład/i,'start/il-taktyka'],[/mecz|silnik|goli|wynik|spar|zmęcz/i,'start/il-mecz-na-zywo'],[/trening|kondycj|umiejętn/i,'start/il-trening'],[/stadion|budynk|ośrod|rozbudow|cegł/i,'start/il-klub-i-stadion'],[/klub|dołącz|czat|poczt|gracz/i,'start/b-wspolny-klub'],[/menu|wygląd|zakładk|samouczek|pasek|wersj/i,'start/b-nowe-menu']];
function newsPic(n){return ['nowe-menu','rozgrywki-ligowe','wspolny-klub'].includes(n.img)?'start/b-'+n.img:(NPIC.find(p=>p[0].test(n.t||''))||[0,'start/b-ogolny'])[1]}
const newsImg=n=>{const p=newsPic(n);return `<span class="npic${p[0]==='k'?' k':p[0]==='s'&&p[1]==='w'?' c':''}"><img src="img/${p}.webp" alt="" loading="lazy" decoding="sync"></span>`};
// Lista zmian: najnowszy wpis duży, reszta pogrupowana po dniach; starsze dni po kliknięciu
let newsN=9;
function newsList(){
  if(!NEWS)return '<p class="note">Wczytuję…</p>';if(!NEWS.length)return '<p class="note">Brak wpisów.</p>';
  const f=NEWS[0],G=[];NEWS.slice(1,newsN).forEach(n=>{const g=G[G.length-1];if(g&&g[0]===n.d)g[1].push(n);else G.push([n.d,[n]])});
  return `<article class="nbig">${newsImg(f)}<div><time>${esc(f.d||'')}</time><h3>${esc(f.t||'')}</h3><p>${esc(f.x||'')}</p></div></article>${G.map(([d,L])=>`<h3 class="nday">${esc(d||'')}</h3><div class="ngrid">${L.map(n=>`<article class="nit">${newsImg(n)}<div><b>${esc(n.t||'')}</b><p>${esc(n.x||'')}</p></div></article>`).join('')}</div>`).join('')}${newsN<NEWS.length?`<p class="lmore"><button class="btn ghost" type="button" data-pubx="more">Pokaż starsze (${NEWS.length-newsN})</button></p>`:''}`;
}
// Ranking dla niezalogowanych: zawodnicy, strzelcy ligi i czołówka tabel (PUB.lig liczy baza)
let rkTab='z',pubKey='';
const podium=(L)=>`<ol class="pod">${L.slice(0,3).map((x,i)=>`<li class="p${i+1}"><img src="img/medale/l${i+1}.webp?v=2" alt="${i+1}. miejsce" width="164" height="200"><b>${esc(x[0])}</b><span>${x[1]}</span><strong class="num">${x[2]}</strong></li>`).join('')}</ol>`,
  rkRows=(L,h)=>L.length>3?`<table class="drk ptop"><thead><tr><th></th><th>Zawodnik</th><th class="kdt">Klub</th><th>${h}</th></tr></thead><tbody>${L.slice(3).map((x,i)=>`<tr><td class="num">${i+4}</td><td><b>${esc(x[0])}</b></td><td class="kdt">${x[1]}</td><td class="num"><b>${x[2]}</b></td></tr>`).join('')}</tbody></table>`:'';
function lastRes(n){const L=PUB&&PUB.lig&&Array.isArray(PUB.lig.last)?PUB.lig.last.slice(0,n):[];return L.length?`<ul class="lres">${L.map(x=>`<li>${flag(x[0])}<span class="${x[3]>x[4]?'w':''}">${esc(x[1])}</span><b class="num">${+x[3]}:${+x[4]}</b><span class="${x[4]>x[3]?'w':''}">${esc(x[2])}</span></li>`).join('')}</ul>`:''}
function rankPub(){
  const none=`<p class="empty">${PUB?'Ranking pojawi się, gdy w grze będzie więcej zawodników. Dołącz i bądź jednym z pierwszych.':srvOk===false?'Nie udało się wczytać rankingu.':'Wczytuję ranking…'}</p>`,LI=PUB&&PUB.lig||{},cl=(c,l)=>(l&&NAT[l]?flag(l)+' ':'')+(c?esc(c):'bez klubu');
  const z=(PUB&&PUB.top||[]).slice(0,20).map(p=>[p.n,cl(p.club),fmt(p.um)+(rkTab==='z'?'':'')]),g=(Array.isArray(LI.sc)?LI.sc:[]).map(x=>[x[0],cl(x[2],x[3]),fmt(+x[1]||0)]),tb=LI.tb&&typeof LI.tb==='object'?LI.tb:{},lg=['PL','EN','ES','IT','DE','FR'].filter(k=>Array.isArray(tb[k])&&tb[k].length);
  const body=rkTab==='g'?(g.length?podium(g)+rkRows(g,'Gole')+'<p class="note">Gole graczy w meczach ligowych tego sezonu.</p>':'<p class="empty">Pierwsi strzelcy pojawią się po meczach ligowych.</p>')
    :rkTab==='l'?(lg.length?`<div class="ltbs">${lg.map(k=>`<section><h3>${flag(k)}${LGN[k]}</h3><table class="drk"><thead><tr><th></th><th>Klub</th><th>M</th><th>Bramki</th><th>Pkt</th></tr></thead><tbody>${tb[k].map((c,i)=>`<tr><td class="num">${i+1}</td><td><b>${esc(c[0])}</b>${c[4]?`<small>${esc(c[4])}</small>`:''}</td><td class="num">${+c[2]}</td><td class="num">${+c[3]>0?'+':''}${+c[3]}</td><td class="num"><b>${+c[1]}</b></td></tr>`).join('')}</tbody></table></section>`).join('')}</div><p class="note">Pod klubem widać gracza, który go prowadzi. Kluby bez podpisu prowadzi komputer i można je przejąć.</p>`:'<p class="empty">Tabele pojawią się po pierwszych meczach.</p>')
    :z.length?podium(z)+rkRows(z,'UM')+'<p class="note">Um to suma umiejętności zdobytych treningiem.</p>':none;
  return `<div class="subtabs" role="group" aria-label="Ranking">${[['z','Zawodnicy'],['g','Strzelcy'],['l','Ligi']].map(t=>`<button type="button" data-pubx="rk${t[0]}" aria-pressed="${rkTab===t[0]}">${t[1]}</button>`).join('')}</div>${body}`;
}
function pubX(k){if(k==='more')newsN+=16;else if(k.slice(0,2)==='rk')rkTab=k[2];renderAuth()}
function fillPublic(inRender){
  if(!pubOn)return;const set=(id,h)=>{const e=$('#'+id);if(e)e.innerHTML=h};
  set('pub-srv',srvOk===false?'<i class="dot2 bad"></i>Serwer gry nie odpowiada. Spróbuj za chwilę.':'');
  if(pubTab!=='home'){const k=pubTab==='news'?String(NEWS&&NEWS.length):pubTab==='rank'?JSON.stringify([PUB&&PUB.top,PUB&&PUB.lig,srvOk]):'';if(inRender)pubKey=k;else if((pubTab==='news'||pubTab==='rank')&&k!==pubKey)renderAuth();return}
  const big=PUB&&PUB.players>=PUB_MIN;
  const ncard=n=>`<button type="button" class="ncard" data-pub="news">${newsImg(n)}<time>${esc(n.d||'')}</time><b>${esc(n.t||'')}</b></button>`;
  set('pub-news',NEWS?(NEWS.length?NEWS.slice(0,3).map(ncard).join(''):'<p class="note">Brak wpisów.</p>'):'<p class="note">Wczytuję…</p>');
  const lr=lastRes(6),tp=big?PUB.top.slice(0,6):[];
  set('pub-live',lr||tp.length?`<section class="hps hpa"><h2 class="hph">Teraz w grze</h2><div class="hplv">${tp.length?`<div><h3>Najlepsi zawodnicy</h3><ol class="hprk">${tp.map((p,i)=>`<li><i class="num">${i+1}</i><span><b>${esc(p.n)}</b><small>${p.club?esc(p.club):'bez klubu'}</small></span><strong class="num">${fmt(p.um)} um</strong></li>`).join('')}</ol><button class="btn ghost" type="button" data-pub="rank">Cały ranking</button></div>`:''}${lr?`<div><h3>Ostatnie mecze ligi</h3>${lr}<button class="btn ghost" type="button" data-pubx="rkl" data-pub="rank">Tabele lig</button></div>`:''}</div></section>`:'');
}
function pwScore(p){let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(/[a-ząćęłńóśźż]/.test(p)&&/[A-ZĄĆĘŁŃÓŚŹŻ]/.test(p))s++;if(/\d/.test(p))s++;if(/[^A-Za-z0-9ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(p))s++;return p.length<8?0:s}
function pwMeter(){const m=$('#pwm'),p=$('#f-pass');if(!m||!p)return;const s=pwScore(p.value),L=['za krótkie','słabe','średnie','dobre','mocne','bardzo mocne'];m.dataset.s=s;m.firstElementChild.style.width=(p.value?Math.max(8,s*20):0)+'%';const n=$('#pwn');if(n)n.textContent=p.value?'Siła hasła: '+L[s]+'. Wymagane co najmniej 8 znaków.':'Co najmniej 8 znaków. Dłuższe hasło z cyfrą i znakiem specjalnym jest mocniejsze.'}
function galHtml(){if(galI<0)return '';const g=GAL[galI];return `<div class="gal" role="dialog" aria-modal="true" aria-label="Zrzuty z gry"><button class="galx" type="button" data-gal="x" aria-label="Zamknij">${CHV('M6 6l12 12M18 6L6 18')}</button><button class="galn" type="button" data-gal="-1" aria-label="Poprzedni">${CHL}</button><figure><img src="img/gra/${g[0]}.webp?v=13" alt="${g[1]}" width="1440" height="900"><figcaption><b>${g[1]}</b><span>${galI+1} z ${GAL.length}</span></figcaption></figure><button class="galn" type="button" data-gal="1" aria-label="Następny">${CHR}</button></div>`}
function galGo(k){if(k==='x')galI=-1;else if(k==='open')galI=0;else if(k[0]==='o')galI=+k.slice(1)||0;else galI=(galI+ +k+GAL.length)%GAL.length;let g=$('#galbox');if(!g){g=document.createElement('div');g.id='galbox';document.body.appendChild(g)}g.innerHTML=galHtml()}
// Strony publiczne mają własne adresy (na przykład #regulamin), żeby dało się podać bezpośredni link
const PUBHASH={reg:'regulamin',priv:'prywatnosc',o:'o-grze',guide:'poradnik',news:'aktualnosci',rank:'ranking-graczy'};
function pubFromHash(reset){const h=location.hash.slice(1),id=Object.keys(PUBHASH).find(k=>PUBHASH[k]===h);if(id)pubTab=id;else if(reset&&!/[=&]/.test(h))pubTab='home'}
function pubGo(id){const m=$('#f-mail');if(m)authMail=m.value.trim();pubTab=id;authMsg='';authOpen=false;try{history.replaceState(null,'',PUBHASH[id]?'#'+PUBHASH[id]:location.pathname+location.search)}catch(e){}renderAuth();scrollTo(0,0)}
function authPanel(){
  const t=authTab,mail=`<label class="field fmail">E-mail<input id="f-mail" type="email" autocomplete="username" required maxlength="120" value="${esc(authMail)}"></label>`,pass=(l,ac)=>`<label class="field fpass">${l}<span class="pwrap"><input id="f-pass" type="password" autocomplete="${ac}" minlength="${ac==='new-password'?8:1}" maxlength="72" required><button type="button" class="eye" data-eye aria-label="Pokaż hasło" aria-pressed="false">${PI.eye}</button></span></label>`,meter='<div class="pwm" id="pwm" data-s="0"><i></i></div><p class="note" id="pwn">Co najmniej 8 znaków.</p>';
  const msg=authMsg?`<p class="amsg" role="alert">${esc(authMsg)}</p>`:'',back='<p class="lalt"><button class="lnk" type="button" data-auth="in">Wróć do logowania</button></p>',srv='<p class="srv" id="pub-srv"></p>';
  const zg=`<label class="chk"><input type="checkbox" id="f-ok" required><span>Akceptuję <button class="lnk" type="button" data-pub="reg">regulamin gry</button> i zapoznałem się z <button class="lnk" type="button" data-pub="priv">polityką prywatności</button>.</span></label><label class="chk"><input type="checkbox" id="f-age" required><span>Mam ukończone 16 lat, a jeżeli nie mam jeszcze 18 lat, mam zgodę rodzica lub opiekuna prawnego.</span></label>`;
  let body;
  if(t==='zgoda')body=`<p class="lsub">Konto Google połączone${userMail?' ('+esc(userMail)+')':''}. Jeszcze dwie zgody i zaczynasz.</p>${invBar()}${msg}<form class="form" id="authform">${zg}<button class="btn big" type="submit">Rozpocznij karierę</button></form><p class="lalt sm"><button class="lnk" type="button" data-auth="logout">Wyloguj i wybierz inne konto</button></p>`;
  else if(t==='newpass')body=`${msg}<form class="form" id="authform">${pass('Nowe hasło','new-password')}${meter}<button class="btn" type="submit">Zapisz hasło</button></form>`;
  else if(t==='reset')body=`<p class="lsub">Podaj adres e-mail konta. Wyślemy na niego link do ustawienia nowego hasła.</p>${msg}<form class="form" id="authform">${mail}${capBox()}<button class="btn big" type="submit">Wyślij link</button></form>${back}`;
  else if(t==='again')body=`<p class="lsub">Podaj adres użyty przy rejestracji, a wyślemy link jeszcze raz. Najpierw zajrzyj do folderu Spam, a w Gmailu także do zakładki Oferty.</p>${msg}<form class="form" id="authform">${mail}${capBox()}<button class="btn big" type="submit">Wyślij ponownie</button></form>${back}`;
  else if(t==='up')body=`<p class="lsub">Gra jest darmowa i bez mikropłatności.</p>${invBar()}${msg}${gBtn()}<form class="form" id="authform">${mail}${pass('Hasło','new-password')}${meter}${zg}${capBox()}<button class="btn big" type="submit">Rozpocznij karierę</button></form>${srv}<p class="lalt">Masz już konto? <button class="lnk" type="button" data-auth="in">Zaloguj się</button></p>`;
  else body=`${msg}${gBtn()}<form class="form" id="authform">${mail}<div class="lpw">${pass('Hasło','current-password')}<button class="lnk" type="button" data-auth="reset">Nie pamiętam hasła</button></div>${capBox()}<button class="btn big" type="submit">Zaloguj się</button></form>${srv}<p class="lalt">Nie masz jeszcze konta? <button class="lnk" type="button" data-auth="up">Załóż za darmo</button></p><p class="lalt sm"><button class="lnk" type="button" data-auth="again">Nie dostałem wiadomości z potwierdzeniem</button></p>${G_APP&&GOOGLE_LIVE&&!G_OUT?'<p class="lalt sm">Masz konto przez Google? Otwórz mojajedenastka.pl w Chrome albo Safari.</p>':''}`;
  return `<section class="auth lau"><img src="img/logo.webp?v=3" alt="" width="52" height="60"><h2>${t==='newpass'?'Nowe hasło':t==='again'?'Link potwierdzający':t==='reset'?'Odzyskaj hasło':t==='up'?'Załóż konto':t==='zgoda'?'Prawie gotowe':'Zaloguj się'}</h2>${body}</section>`;
}
function renderAuth(){
  if(INV)setTimeout(invName,0);
  pubOn=true;const nav=$('#pubnav'),fl=$('#foot-links');if(nav){nav.hidden=recovering;nav.querySelectorAll('[data-pub]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pub===pubTab))}if(fl)fl.hidden=false;
  if(authTab==='newpass')pubTab='home';
  if(authMsg||authTab==='newpass'||authTab==='zgoda')authOpen=true;
  const cta=`<div class="pcta"><button class="btn big" type="button" data-auth="${authTab==='in'?'in':'up'}" data-go="1">Zaloguj się albo rozpocznij karierę</button></div>`;let html;
  if(pubTab==='reg')html=`<div class="pubpage">${regHtml()}${cta}</div>`;
  else if(pubTab==='priv')html=`<div class="pubpage">${privHtml()}${cta}</div>`;
  else if(pubTab==='o'){
    // kafel: obrazek, dwa zdania i rozwinięcie ze szczegółami
    const c=(im,h,p,m)=>`<article class="ogc"><div class="ogi">${im}</div><div class="ogt"><h3>${h}</h3><p>${p}</p>${m?`<details class="hint"><summary>Czytaj więcej</summary><p>${m}</p></details>`:''}</div></article>`,im=(f,k)=>`<img${k?` class="${k}"`:''} src="img/${f}.webp" alt="" loading="lazy" decoding="sync">`,md=['g','a','i','c'].map((k,i)=>`<img src="img/medale/${k}1-${['PL','EN','ES','IT'][i]}.webp?v=2" alt="" loading="lazy">`).join('');
    html=`<div class="pubpage wide"><section class="ogh"><p class="hk">O grze</p><h2>Jeden piłkarz. Twoja kariera.</h2><p>Jedenastka to przeglądarkowa gra o karierze piłkarza. Tworzysz jednego zawodnika i prowadzisz go od podwórka do światowej czołówki, razem z innymi graczami.</p>
    <ul class="ogf"><li><b class="num">0 €</b><span>bez mikropłatności i reklam</span></li><li><b class="num">6</b><span>lig po 16 klubów</span></li><li><b class="num">2</b><span>mecze ligowe dziennie</span></li><li><b class="num">15 min</b><span>trwa mecz na żywo</span></li></ul></section>
    <div class="ogg">
    ${c(im('start/tlo')+im('start/zielony','og1'),'Twój zawodnik','Wybierasz pozycję, a potem rozwijasz dziesięć umiejętności. To od nich zależy siła na boisku.',`Wybierasz pozycję, a potem trenujesz dziesięć umiejętności. Każda pozycja ma swoje kluczowe umiejętności i to od nich zależy potencjał, czyli siła na boisku. Talent mnoży każdy trening, więc rozwój z czasem przyspiesza. Milion um to cel na około pół roku dla najbardziej wytrwałych.`)}
    ${c(im('start/il-trening'),'Trening i triki','Zwykły trening idzie w kolejce, także gdy nie grasz. Do tego trenerzy, triki i trening z legendą.',`Zwykły trening idzie w kolejce, także gdy nie grasz. Są też trenerzy w ośrodku szkoleniowym, trening z legendą z karty i triki, których uczysz się, zgadując szyfr poziom po poziomie.`)}
    ${c(im('start/il-klub-i-stadion'),'Klub i liga','Od 100 um przejmujesz wolny klub w jednej z sześciu lig. Ustawiasz skład, rozbudowujesz stadion i walczysz o puchary.',`Od 100 um możesz przejąć klub w jednej z sześciu lig krajowych: polskiej, angielskiej, hiszpańskiej, włoskiej, niemieckiej albo francuskiej. Każda ma 16 klubów, a sezon trwa 15 dni. Osiem najlepszych klubów każdej ligi awansuje do pucharów: miejsca 1–4 do Pucharu Mistrzów, miejsca 5–8 do Pucharu Europejskiego. Oba zaczynają się od fazy grupowej i ruszą po pierwszym sezonie. Ustawiasz kadrę 18 zawodników i taktykę, rozbudowujesz stadion i budynki, podpisujesz sponsora. Każdy gracz prowadzi własny klub: Ty grasz jako jeden z jedenastu, a pozostałych zawodników gra komputer i rozwijają się razem z Tobą. Wzmacniasz ich wygranymi meczami, treningiem kadry i budynkami. Na rynku transferowym kupisz do drużyny gotowych zawodników, od Rezerwowego po Legendę: płaci budżet klubu, lista ligi zmienia się codziennie, a skaut klubu proponuje wzmocnienia na Twoją najsłabszą pozycję. Zawodnicy komputera, u Ciebie i u rywali, mają formę od 70% do 100%, która zmienia ich siłę w meczu. Kluby komputera też się zmieniają: po każdym sezonie jedne rosną, inne słabną, zależnie od tego, jak im poszło.`)}
    ${c(im('start/il-mecz-na-zywo'),'Mecze na żywo','Oglądasz mecz minuta po minucie i w jego trakcie zmieniasz taktykę albo wpuszczasz zawodników z ławki.',`Liga gra dwa razy dziennie, do tego puchar kraju i sparingi. Każdy mecz trwa 15 minut i ma relację minuta po minucie: kto ma piłkę, kto podaje, strzały, kartki, rzuty karne, kontuzje i zmiany. Sędzia dolicza czas do obu połów. W trakcie meczu właściciel może zmienić taktykę i wpuścić graczy z ławki.`)}
    ${c(im('start/il-miasto','ogm'),'Miasto','Pracujesz, kupujesz dom i samolot, prowadzisz fabrykę, strzelasz karne i co dzień układasz plan w laboratorium formy.',`W mieście pracujesz, kupujesz dom, pojazd i samolot, prowadzisz fabrykę, zbierasz karty legend w czterech rzadkościach i wymieniasz je na sprzęt, który dodaje umiejętności. Są też pojedynki ze stu gwiazdami, sparingi uliczne na triki i codzienny konkurs rzutów karnych.`)}
    ${c(im('start/il-pojedynek'),'Karty legend i pojedynki','50 kart w czterech rzadkościach. Losujesz je za trening i zadania, ulepszasz i grasz nimi z innymi graczami.','Pięć kart tworzy talię. W każdej rundzie liczy się inna statystyka, a wygrywa, kto pierwszy ma trzy rundy. Za wygraną dostajesz losową nagrodę i punkty do dywizji, a na koniec sezonu nagrodę za dywizję. Całe zestawy kart wymieniasz też na nagrody i sprzęt.')}
    ${c(`<span class="ogrd">${srBdg(30)}</span>`,'Droga do legendy','30 poziomów z nagrodami w każdym sezonie. XP dostajesz za zwykłą grę, a wszystko jest za darmo.','XP wpada za wejście do gry, trening, mecze ligowe, pojedynki, rzuty karne, akcje i pracę. Do tego jest dziesięć zadań na sezon. Na 10. poziomie czeka pewna karta rzadka, na 20. epicka, a na 30. legendarna i odznaka sezonu w profilu.')}
    ${c(im('start/b-rozgrywki-ligowe')+`<span class="ogmd">${md}</span>`,'Nagrody i medale','Za miejsce w lidze i w pucharze dostajesz euro, talent, karty i medal w barwach kraju do swojej gabloty.',`Za miejsce w lidze i w pucharze dostajesz euro, talent, losowania kart i medal do gabloty. Na koniec sezonu osobne medale czekają na najlepszych w każdej lidze: napastników za gole, pomocników za asysty, obrońców za odbiory i bramkarzy za czyste konta.`)}
    ${c(im('start/b-wspolny-klub'),'Inni gracze','Grasz z ludźmi: w lidze, w pojedynkach na karty i na triki oraz w rankingach. Możesz też dołączyć do klubu innego gracza.',`Każdy ma swoje konto, a wynik każdej akcji liczy serwer. Z innymi mierzysz się w lidze, w pojedynkach na karty i na triki, w rankingach zawodników i klubów. Jest czat i poczta.`)}</div>
    <div class="ogn"><section class="panel"><h2>Ile to kosztuje</h2><div class="in"><p>Nic. Gra jest darmowa, bez mikropłatności, płatnych przyspieszeń i reklam. Przewagi nie da się kupić.</p></div></section><section class="panel"><h2>Gra stale się rozwija</h2><div class="in"><p>Zasady i ceny mogą się zmieniać, a czasem zdarzy się błąd. O każdej zmianie piszemy w aktualnościach. Gdyby postęp miał kiedyś zostać wyzerowany, uprzedzimy o tym wcześniej.</p></div></section></div>${cta}</div>`}
  else if(pubTab==='guide')html=`<div class="pubpage wide"><section class="ogh"><p class="hk">Poradnik</p><h2>Pierwszy dzień w grze</h2><p>Te kroki wystarczą, żeby dobrze zacząć. Szczegóły znajdziesz w poradnikach niżej.</p></section>
    <ol class="stp"><li><b>Stwórz piłkarza</b><span>Wybierz pozycję, na której chcesz grać. Od niej zależy, które umiejętności są kluczowe.</span></li><li><b>Trenuj to, co zielone</b><span>W Treningu kluczowe umiejętności mają zielony pasek. Trener podpowiada, co teraz da najwięcej.</span></li><li><b>Wykorzystaj dzienny limit</b><span>Zwykły trening ma limit 400 energii dziennie. Resztę energii przeznacz na pracę w Mieście.</span></li><li><b>Odbieraj nagrody</b><span>Codziennie czeka nagroda za obecność w Kalendarzu, a w Zadaniach nagrody za postępy i poziomy Drogi do legendy.</span></li><li><b>Przejmij klub</b><span>Od 100 um w zakładce Klub albo w Rozgrywkach (Liga, Kluby) możesz przejąć klub bez właściciela i zacząć grać w lidze.</span></li><li><b>Ustaw skład</b><span>W zakładce Klub, Skład i taktyka zamienisz zawodników dwoma kliknięciami. Siła drużyny liczy się z pierwszej jedenastki. Patrz na formę: zmęczonego zawodnika lepiej zamienić na wypoczętego z ławki.</span></li></ol>
    <details class="hint stpm"><summary>Co dalej: kolejne sześć kroków</summary><ol class="stp" start="7"><li><b>Rozwijaj drużynę</b><span>W zakładce Klub, Rozwój drużyny zobaczysz, co wzmacnia zawodników komputera w Twoim klubie: mecze, trening kadry i budynki.</span></li><li><b>Wzmocnij skład transferem</b><span>W zakładce Klub, Rynek transferowy (albo w Mieście) kupisz zawodnika, który zastąpi najsłabszego na swojej pozycji. Płaci budżet klubu, więc najpierw wpłać do niego euro w Finansach albo uzbieraj z meczów. Przy każdej ofercie widać, o ile nowy zawodnik jest mocniejszy.</span></li><li><b>Oglądaj mecze</b><span>Zakładka Na żywo pokazuje wszystkie trwające mecze. Swój mecz możesz prowadzić: zmieniać taktykę i robić zmiany. Zmiana zaczyna działać po około pół minuty i przelicza resztę meczu.</span></li><li><b>Zbieraj karty</b><span>Losowania kart dostajesz za trening i zadania. Kartami płacisz za sprzęt w Szatni, a sprzęt dodaje umiejętności.</span></li><li><b>Ucz się trików</b><span>Triki dają um i są Twoją bronią w pojedynkach z innymi graczami.</span></li><li><b>Podpisz sponsora</b><span>Od 250 um w Statystykach czeka pierwszy kontrakt, a kolejni sponsorzy odblokowują się razem z um.</span></li></ol></details>
    <h2 class="lh ogl">Poradniki</h2><div class="gdg"><a class="gdc" href="/poradnik/trening-pilkarza/"><span class="gdi "><img src="img/start/il-trening.webp" alt="" loading="lazy" decoding="sync"></span><b>Trening piłkarza</b><small>energia, talent, dzienny limit</small></a><a class="gdc" href="/poradnik/pozycje-i-umiejetnosci/"><span class="gdi gp"><img src="img/start/bialy.webp" alt="" loading="lazy" decoding="sync"></span><b>Pozycje i umiejętności</b><small>co trenować na każdej pozycji</small></a><a class="gdc" href="/poradnik/jak-prowadzic-klub/"><span class="gdi "><img src="img/start/il-klub-i-stadion.webp" alt="" loading="lazy" decoding="sync"></span><b>Jak prowadzić klub</b><small>drużyna, stadion, budynki, budżet</small></a><a class="gdc" href="/poradnik/sklad-i-taktyka/"><span class="gdi "><img src="img/start/il-taktyka.webp" alt="" loading="lazy" decoding="sync"></span><b>Skład i taktyka</b><small>ustawienia z liczbami</small></a><a class="gdc" href="/poradnik/rynek-transferowy/"><span class="gdi"><img src="img/start/il-transfer.webp" alt="" loading="lazy" decoding="sync"></span><b>Rynek transferowy</b><small>klasy, ceny, skaut</small></a><a class="gdc" href="/poradnik/mecz-na-zywo/"><span class="gdi "><img src="img/start/il-mecz-na-zywo.webp" alt="" loading="lazy" decoding="sync"></span><b>Mecz na żywo</b><small>zmiany, kartki, kontuzje</small></a><a class="gdc" href="/poradnik/liga-i-puchary/"><span class="gdi "><img src="img/start/b-rozgrywki-ligowe.webp" alt="" loading="lazy" decoding="sync"></span><b>Liga i puchary</b><small>sezon, nagrody, awans</small></a><a class="gdc" href="/poradnik/miasto-i-pieniadze/"><span class="gdi "><img src="img/start/il-miasto.webp" alt="" loading="lazy" decoding="sync"></span><b>Miasto i pieniądze</b><small>praca, dom, karty, sprzęt</small></a></div>
    <p class="note">W grze przy dłuższych opisach jest odnośnik „Jak to działa”, który rozwija szczegóły danej zakładki. <a class="lnk" href="/poradnik/">Wszystkie poradniki na jednej stronie</a></p>${cta}</div>`;
  else if(pubTab==='news')html=`<div class="pubpage wide"><section class="ogh"><p class="hk">Aktualności</p><h2>Co nowego w grze</h2><p>Grę rozwijamy codziennie. Tu znajdziesz każdą ważną zmianę.</p></section>${newsList()}${cta}</div>`;
  else if(pubTab==='rank'){const lr=lastRes(6);html=`<div class="pubpage wide"><section class="ogh"><p class="hk">Ranking</p><h2>Kto jest na szczycie</h2></section><div class="rkg"><section class="panel"><div class="in">${rankPub()}</div></section>${lr?`<section class="panel"><h2>Ostatnie mecze ligi</h2><div class="in">${lr}<p class="note">Liga gra codziennie od 12:00 do 15:45 i od 18:00 do 21:45.</p></div></section>`:''}</div>${cta}</div>`}
  else{
    const soon=Date.now()<Date.UTC(2026,11,26,11,0);
    // Strona główna: ekran powitalny z piłkarzami i jednym przyciskiem, formularz konta w okienku, niżej sekcje z ilustracjami.
    const card=(im,h,p)=>`<article class="hpc"><div class="hpi">${im}</div><h3>${h}</h3><p>${p}</p></article>`,il=k=>`<img src="img/start/il-${k}.webp" alt="" width="900" height="600" loading="lazy">`,cta0=t=>`<button class="btn big" type="button" data-auth="up" data-go="1">${t}</button>`;
    html=`<div class="land2"><section class="lhero"><div class="lhi"><div class="lht"><p class="hk">Darmowa gra piłkarska online</p><h2>Od amatora do legendy</h2><p class="hl">Stwórz własnego piłkarza, trenuj go codziennie i przejmij klub jak w menedżerze piłkarskim. W lidze grasz z innymi graczami, a mecze oglądasz na żywo w przeglądarce.</p>
    <ul class="lchk"><li>Za darmo, bez mikropłatności i reklam</li><li>Każdy mecz trwa 15 minut, z relacją na żywo</li><li>6 lig po 16 klubów, wolny klub przejmujesz za darmo</li></ul>
    ${invBar()}<div class="hbtn"><button class="btn big" type="button" data-auth="up" data-go="1">Zagraj za darmo</button><button class="btn ghost big" type="button" data-auth="in" data-go="1">Mam już konto</button></div>
    <div class="lsoon">${soon?`<p><b class="num" id="lcd">${seasonLeft()}</b><span>do startu pierwszego sezonu, 26 grudnia o 12:00</span></p>`:Date.now()<Date.UTC(2027,0,9,20,30)?'<p><b>Sezon 1 trwa</b><span>liga gra codziennie od 12:00 i od 18:00</span></p>':''}${socHtml(true)}</div></div>
    <div class="lhp" aria-hidden="true"><img class="p2" src="img/start/bialy.webp" alt="" width="978" height="1100"><img class="p1" src="img/start/zielony.webp" alt="" width="978" height="1100"></div></div></section>
    ${xmDay()<0?'':`<section class="lxm"><div><h2>Święta w Jedenastce</h2><p>Do 6 stycznia codziennie czeka paczka. Wystarczą trzy krótkie zadania, a uzbierane gwiazdki otwierają pięć prezentów: karty, euro, talent i energię.</p></div><button class="btn" type="button" data-auth="up" data-go="1">Odbierz pierwszą paczkę</button></section>`}
    <div class="lauth${authOpen?' on':''}" id="lauth" role="dialog" aria-modal="true" aria-label="Konto gracza"><div class="lauthb"><button class="lax" type="button" data-authx aria-label="Zamknij okno">×</button>${authPanel()}</div></div>
    <section class="hps hpa hpsh" id="pokaz"><h2 class="hph">Zobacz grę</h2><div class="subtabs" role="group" aria-label="Ekran z gry">${SHOW.map((x,i)=>`<button type="button" data-show="${i}" aria-pressed="${i===showI}">${x[1]}</button>`).join('')}</div><div id="lstage">${showHtml()}</div><button class="btn ghost" type="button" data-gal="open">Wszystkie zrzuty</button></section>
    <section class="hps hpb"><h2 class="hph">Co robisz w grze</h2><div class="hpg">
    ${card(il('trening'),'Trenujesz','Ćwiczysz to, co liczy się na Twojej pozycji. Trening idzie w kolejce także wtedy, gdy nie grasz.')}
    ${card(il('klub-i-stadion'),'Prowadzisz klub','Od 100 um przejmujesz wolny klub za darmo. Ustawiasz skład, kupujesz zawodników i rozbudowujesz stadion.')}
    ${card(il('mecz-na-zywo'),'Grasz mecze na żywo','Mecz trwa 15 minut. Widać, kto ma piłkę i kto strzela, a Ty w trakcie zmieniasz taktykę i zawodników.')}
    ${card(il('karty-legend'),'Zbierasz karty legend','50 kart w czterech rzadkościach. Grasz nimi z innymi graczami albo wymieniasz zestawy na nagrody.')}
    ${card(il('karne'),'Podejmujesz wyzwania','Codziennie czekają rzuty karne, akcje do rozegrania, laboratorium formy i pojedynki na triki.')}
    ${card(`<span class="ogrd">${srBdg(30)}</span>`,'Idziesz Drogą do legendy','30 poziomów z nagrodami w każdym sezonie. XP dostajesz za zwykłą grę, a wszystko jest za darmo.')}
    </div>${cta0('Zagraj za darmo')}
    <ul class="hpw"><li><b>Przewagi nie da się kupić</b>Bez mikropłatności, płatnych przyspieszeń i reklam.</li><li><b>Każdy zaczyna od zera</b>Taki sam piłkarz i ta sama szansa na klub.</li><li><b>Gra toczy się bez Ciebie</b>Wchodzisz, kiedy masz czas.</li><li><b>Grasz z ludźmi</b>W tych samych ligach i na żywo.</li></ul></section>
    <div id="pub-live"></div>
    <section class="hps hpb"><h2 class="hph">Aktualności</h2><div class="lnews" id="pub-news"></div><button class="btn ghost" type="button" data-pub="news">Wszystkie aktualności</button></section>
    <section class="hps hpe"><h2 class="hph">Zagraj dziś</h2><ol class="lst3"><li><b>Załóż konto</b>${G_ON||G_OUT?'Przez Google albo mailem.':'Wystarczy e-mail i hasło.'}</li><li><b>Stwórz piłkarza</b>Nazwa i pozycja.</li><li><b>Zrób pierwszy trening</b>Od 100 um przejmiesz klub.</li></ol>${cta0('Załóż darmowe konto')}<p class="note">Działa w przeglądarce na komputerze, tablecie i telefonie. Niczego nie instalujesz.</p></section>
    <section class="hps hpm"><nav aria-label="Dowiedz się więcej">${[['/o-grze/','O grze'],['/poradnik/','Poradnik'],['/menedzer-pilkarski-online/','Menedżer piłkarski online'],['/gra-o-karierze-pilkarza/','Gra o karierze piłkarza'],['/gra-pilkarska-przegladarkowa/','Piłka nożna online'],['/poradnik/pozycje-na-boisku/','Pozycje na boisku'],['/aktualnosci/','Historia zmian']].map(x=>`<a href="${x[0]}">${x[1]}</a>`).join('')}</nav><p>Gra stale się rozwija, więc zasady i ceny mogą się zmieniać. O każdej zmianie piszemy w aktualnościach. Gdyby postęp miał kiedyś zostać wyzerowany, uprzedzimy o tym wcześniej.</p></section></div>`;
  }
  $('#view').innerHTML=html;capMount();fillPublic(true);loadPublic();
}
// Najczęstsze literówki w adresie: zła końcówka znanej poczty albo przestawione litery. Zwraca poprawiony adres albo pusty tekst.
function mailTypo(mail){
  const m=/^([^@\s]+)@([^@\s]+)$/.exec(String(mail||'').trim().toLowerCase());if(!m)return '';
  const KNOWN=['gmail.com','wp.pl','o2.pl','onet.pl','interia.pl','go2.pl','tlen.pl','op.pl','poczta.fm','outlook.com','hotmail.com','icloud.com','yahoo.com','proton.me'],d=m[2];if(KNOWN.includes(d))return '';
  const SWAP={'gmial.com':'gmail.com','gamil.com':'gmail.com','gmai.com':'gmail.com','gmal.com':'gmail.com','gnail.com':'gmail.com','gmail.pl':'gmail.com','gmail.co':'gmail.com','gmail.con':'gmail.com','gmail.cm':'gmail.com','wp.com':'wp.pl','o2.com':'o2.pl','onet.com':'onet.pl','interia.com':'interia.pl'};
  if(SWAP[d])return m[1]+'@'+SWAP[d];
  // znana poczta z dopisanym albo zgubionym znakiem na końcu, np. gmail.comd, wp.p
  const hit=KNOWN.find(k=>(d.startsWith(k)&&d.length<=k.length+2)||(k.startsWith(d)&&d.length>=k.length-1&&d.includes('.')));
  return hit?m[1]+'@'+hit:'';
}
async function authSubmit(){
  if(authBusy||!sb)return;const m=$('#f-mail'),p=$('#f-pass'),mail=m?m.value.trim():authMail,pw=p?p.value:'';authMail=mail;authBusy=true;const tab0=authTab,on0={'#f-ok':!!($('#f-ok')||{}).checked,'#f-age':!!($('#f-age')||{}).checked};const sb0=$('#authform button[type=submit]');if(sb0){sb0.disabled=true;sb0.classList.add('loading');sb0.dataset.t=sb0.textContent;sb0.textContent=authTab==='in'?'Loguję…':authTab==='up'?'Zakładam konto…':'Chwileczkę…'}
  const fail=e=>{authMsg=e&&e.message==='cf'?'Nie udało się potwierdzić, że nie jesteś botem. Odśwież stronę i spróbuj ponownie'+(G_ON||G_OUT?' albo wejdź przez Google.':'.'):authErr(e);renderAuth()},cap={};
  try{
    // zgody i literówka w adresie przed weryfikacją, żeby gracz nie czekał na nią na próżno
    if(authTab==='up'){suStep('wyslij');const okb=$('#f-ok'),agb=$('#f-age');if((okb&&!okb.checked)||(agb&&!agb.checked)){authMsg='Zaznacz obie zgody pod hasłem, żeby założyć konto.';return renderAuth()}{const fix=mailTypo(mail);if(fix){authMsg='Sprawdź adres e-mail: wygląda na literówkę. Czy chodziło o '+fix+'? Na błędny adres wiadomość z potwierdzeniem nie dojdzie.';return renderAuth()}}}
    // Weryfikacja Cloudflare: czekamy na wynik, a gdy trzeba coś zaznaczyć, podświetlamy pole. Gdy serwer odrzuci zapytanie bez niej, pytamy jeszcze raz
    const capWait=async()=>{
      capNeed=true;if(!$('#capbox > *'))capMount();
      for(let i=0,c=0;!capTok&&(capAsk?i<480:i<60);i++){if(capAsk&&!c){c=1;capCue(1)}await new Promise(r=>setTimeout(r,250))}
      capCue(0);if(capTok){cap.captchaToken=capTok;return true}if(authTab==='up')suStep('cf-brak');return false},
      CF={message:'cf'},ask=async f=>{if(capNeed&&!await capWait())return {error:CF};let r=await f();if(r&&r.error&&CAP_KEY&&!cap.captchaToken&&(r.error.code==='captcha_failed'||/captcha/i.test(r.error.message||''))){if(!await capWait())return {error:CF};r=await f()}return r};
    if(authTab==='in'){const {error}=await ask(()=>sb.auth.signInWithPassword({email:mail,password:pw,options:cap}));if(error)return fail(error);authMsg='';loginFresh=true;await enter()}
    else if(authTab==='up'){const {data,error}=await ask(()=>sb.auth.signUp({email:mail,password:pw,options:{emailRedirectTo:HOME,data:{reg_v:REG_V,reg_at:new Date().toISOString(),age_ok:true,...(INV?{inv:INV.c}:{})},...cap}}));if(error){suStep('blad');return fail(error)}suStep('mail-ok');
      if(data&&data.session){authMsg='';loginFresh=true;await enter()}else{authTab='in';authMsg='Wysłaliśmy wiadomość na adres '+mail+'. Kliknij w niej link, żeby potwierdzić konto, a potem zaloguj się tutaj. Nie widzisz jej po minucie? Zajrzyj do folderu Spam, a w Gmailu także do zakładki Oferty.';renderAuth()}}
    else if(authTab==='reset'){const {error}=await ask(()=>sb.auth.resetPasswordForEmail(mail,{redirectTo:HOME,...cap}));if(error)return fail(error);authTab='in';authMsg='Jeśli konto z tym adresem istnieje, wysłaliśmy na nie link do ustawienia nowego hasła.';renderAuth()}
    else if(authTab==='again'){const {error}=await ask(()=>sb.auth.resend({type:'signup',email:mail,options:{emailRedirectTo:HOME,...cap}}));if(error)return fail(error);authTab='in';authMsg='Jeśli to konto czeka na potwierdzenie, wysłaliśmy link jeszcze raz na adres '+mail+'. Zajrzyj też do folderu Spam i do zakładki Oferty w Gmailu.';renderAuth()}
    else if(authTab==='zgoda'){if(!$('#f-ok').checked||!$('#f-age').checked){authMsg='Zaznacz obie zgody, żeby zacząć grę.';return renderAuth()}
      const {error}=await sb.auth.updateUser({data:{reg_v:REG_V,reg_at:new Date().toISOString(),age_ok:true,...(INV?{inv:INV.c}:{})}});if(error)return fail(error);authTab='in';authMsg='';loginFresh=true;await enter()}
    else{const {error}=await sb.auth.updateUser({password:pw});if(error)return fail(error);recovering=false;authTab='in';authMsg='';loginFresh=true;await enter();showToast('Hasło zmienione')}
  }catch(e){fail(e)}finally{authBusy=false;capReset();
    // po błędzie hasło i zgody zostają w formularzu
    if(tab0===authTab&&!S){const p1=$('#f-pass');if(p1&&!p1.value&&pw){p1.value=pw;pwMeter()}for(const k of ['#f-ok','#f-age']){const c=$(k);if(c&&on0[k])c.checked=true}}
    const b1=$('#authform button[type=submit]');if(b1&&b1.classList.contains('loading')){b1.disabled=false;b1.classList.remove('loading');b1.textContent=b1.dataset.t||b1.textContent}}
}
// Okienko konta na stronie głównej. Formularz jest zawsze w dokumencie, okienko tylko go pokazuje albo chowa.
let authOpen=false;
function authShut(){authOpen=false;const b=$('#lauth');if(b)b.classList.remove('on')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&authOpen&&!S)authShut()});
function authClick(k){
  if(k==='retry')return enter();
  if(k==='logout')return logout();
  if(k==='google')return googleGo();
  if(k==='in'||k==='up'||k==='reset'||k==='again'){const m=$('#f-mail');if(m)authMail=m.value.trim();authTab=k;authMsg='';pubTab='home';authOpen=true;if(k==='up')suStep('okno');renderAuth()}
}
async function logout(){pending=[];S=null;try{await sb.auth.signOut()}catch(e){}authTab='in';showAuth('Wylogowano.')}
// Ekran tworzenia piłkarza: formularz po lewej, po prawej podgląd zawodnika, boisko z jego strefą i umiejętności, które liczą się na wybranej pozycji
const MKPOS={NAP:['Kończy akcje i strzela gole.',[30,104]],POM:['Rozgrywa piłkę i łączy obronę z atakiem.',[104,178]],OBR:['Odbiera piłkę i zatrzymuje ataki rywala.',[178,232]],BR:['Broni strzały. W jedenastce gra jeden.',[232,266]]};
function mkPitch(){
  let z='';for(const k of ['NAP','POM','OBR','BR']){const [y0,y1]=MKPOS[k][1];z+=`<g class="mkz" data-pos="${k}"><rect x="12" y="${y0}" width="176" height="${y1-y0}"/><text x="100" y="${(y0+y1)/2+5}" text-anchor="middle">${POS[k].n}</text></g>`}
  return `<svg class="mkpitch" viewBox="0 0 200 280" role="img" aria-label="Boisko ze strefą wybranej pozycji"><image href="img/murawa-pion.webp" width="200" height="280" preserveAspectRatio="none"/>
  <g class="ln"><rect x="12" y="14" width="176" height="252"/><path d="M12 140H188"/><circle cx="100" cy="140" r="24"/><rect x="52" y="14" width="96" height="40"/><rect x="76" y="14" width="48" height="16"/><rect x="52" y="226" width="96" height="40"/><rect x="76" y="250" width="48" height="16"/><path d="M82 54a20 20 0 0 0 36 0M82 226a20 20 0 0 1 36 0"/></g>${z}<text class="mkdir" x="100" y="10" text-anchor="middle">bramka rywala</text><text class="mkdir" x="100" y="277" text-anchor="middle">Twoja bramka</text></svg>`;
}
function showCreate(){
  shell(false);
  $('#view').innerHTML=`<div class="mk"><section class="panel mkf"><h2>Stwórz piłkarza</h2><div class="in">
    <p class="lead">Masz jednego zawodnika na konto. Zdecyduj, kim jest, i poprowadź go od amatora do legendy.</p>
    <form id="create" class="mkform">
      <label class="field">Imię i nazwisko<input id="f-name" maxlength="24" required placeholder="np. Adam Nowy" autocomplete="off"></label>
      <p class="note">Tak zobaczą Cię inni gracze: w tabelach, w relacji z meczu i na czacie.</p>
      <fieldset class="mkpos"><legend>Pozycja</legend>${['NAP','POM','OBR','BR'].map((k,i)=>`<label class="mkp"><input type="radio" name="pos" value="${k}"${i?'':' checked'}><span><b>${POS[k].n}</b><small>${MKPOS[k][0]}</small><i>${Object.keys(POS[k].w).slice(0,3).map(x=>SK[x]).join(', ')}</i></span></label>`).join('')}</fieldset>
      <p class="note">Pozycję możesz później zmienić w grze, raz dziennie i za opłatą.</p>
      <fieldset class="mkpos mkfg"><legend>Wygląd</legend>${figPick(0)}</fieldset>
      <p class="note">Wygląd zmienisz w każdej chwili w Szatni, za darmo.</p>
      <input type="hidden" id="f-pos" value="NAP"><button class="btn big" type="submit">Zacznij karierę</button>
    </form></div></section>
  <aside class="panel mkv"><h2>Twój zawodnik</h2><div class="in">
    <div class="mkcard"><span class="badge big" id="mk-ini"></span><div><b id="mk-name"></b><span id="mk-meta"></span></div></div>
    <div class="mkrow">${mkPitch()}<div class="mkskill"><h3>Co liczy się na tej pozycji</h3><div id="mk-w"></div><p class="note">Z tych umiejętności liczy się potencjał, czyli Twoja siła w meczu. Trenować możesz wszystkie.</p></div></div>
    <h3 class="mkh">Na start dostajesz</h3>
    <div class="mkstart"><div><b>10 um</b><span>po 1 w każdej umiejętności</span></div><div><b>100</b><span>energii na pierwszy trening</span></div><div><b>3 000 €</b><span>na początek</span></div><div><b>3</b><span>losowania kart legend</span></div></div>
    <p class="note">Talent jest losowy, od 80 do 160 punktów. Im wyższy, tym więcej um daje każdy trening, a w grze da się go podnosić.</p></div></aside></div>
  <p class="note mkout"><button type="button" class="lnk" data-auth="logout">Wyloguj</button></p>`;
  const f=$('#create'),sync=()=>{const pos=(f.querySelector('input[name=pos]:checked')||{}).value||'NAP',nm=$('#f-name').value.trim(),w=POS[pos].w;
    $('#f-pos').value=pos;$('#mk-name').textContent=nm||'Twój piłkarz';{const mi=$('#mk-ini');if(mi&&!mi.firstChild){const im=document.createElement('img');im.src=AV0;im.alt='';mi.appendChild(im)}}
    $('#mk-meta').textContent=POS[pos].n+' · 17 lat';
    $('#mk-w').innerHTML=Object.keys(w).sort((x,y)=>w[y]-w[x]).map(k=>`<div class="mkwr"><span>${SK[k]}</span><i><b style="width:${Math.round(w[k]/.6*100)}%"></b></i><em>${Math.round(w[k]*100)}%</em></div>`).join('');
    document.querySelectorAll('.mkz').forEach(g=>g.classList.toggle('on',g.dataset.pos===pos))};
  f.addEventListener('input',sync);f.addEventListener('change',sync);
  document.querySelectorAll('.mkz').forEach(g=>g.addEventListener('click',()=>{const r=f.querySelector('input[name=pos][value='+g.dataset.pos+']');if(r){r.checked=true;sync()}}));sync();
}
// Po zalogowaniu: pobiera stan gry z serwera. Konto bez piłkarza trafia na ekran tworzenia
// Migawka ostatniego ekranu. Po odświeżeniu strony gra pokazuje od razu to, co było na ekranie ostatnio (stan gracza, jego ligę, ranking klubów),
// a świeże dane z serwera podmieniają je chwilę później. Migawka jest przypisana do konta i znika przy wylogowaniu.
const SNAP_KEY='jd-snap';let snapUid='',snapAt=0,snapT=null;
function snapSave(){
  snapT=null;if(!S||!snapUid)return;snapAt=Date.now();
  try{const my=LG&&LG.mine,lg=LG&&(!my||LG.lg===my.lg)?LG:my&&LGMEM[my.lg]?LGMEM[my.lg].d:null,cx=my&&CLUBX[my.id]&&CLUBX[my.id].at?CLUBX[my.id]:null;
    const o={u:snapUid,v:CORE_V,at:snapAt,cf:clockFix,S,LG:lg,lgAt:lg?(lg===LG?lgAt:(LGMEM[lg.lg]||{}).at||0):0,CRK,crkAt,CX:cx,MK,mkDay:MK&&MK.day};
    let t=JSON.stringify(o);if(t.length>1500000){o.LG=null;t=JSON.stringify(o)}localStorage.setItem(SNAP_KEY,t)}
  catch(e){try{localStorage.removeItem(SNAP_KEY)}catch(_){}}
  // Toplisty, zaproszenia, Puchar Świata i Typer: po powrocie do gry widać od razu ostatni stan, a świeży dochodzi po chwili. Bez avatarów, bo dużo ważą
  try{const T=TOP&&Array.isArray(TOP.rows)?{...TOP,rows:TOP.rows.filter(x=>!x.x).map(({av,avl,...x})=>x)}:null;localStorage.setItem(SNAP_KEY+'2',JSON.stringify({u:snapUid,at:snapAt,T,topAt,IV,ivAt,NT,ntAt,TP,tpAt}))}
  catch(e){try{localStorage.removeItem(SNAP_KEY+'2')}catch(_){}}
}
function snapSoon(){if(!snapT)snapT=setTimeout(snapSave,Date.now()-snapAt>20000?1500:20000)}
function snapDrop(){snapUid='';if(snapT){clearTimeout(snapT);snapT=null}try{localStorage.removeItem(SNAP_KEY);localStorage.removeItem(SNAP_KEY+'2')}catch(e){}}
function snapLoad2(uid){
  try{const o=JSON.parse(localStorage.getItem(SNAP_KEY+'2')||'null');if(!o||o.u!==uid||Date.now()-o.at>6*36e5)return;const ob=x=>x&&typeof x==='object'&&!Array.isArray(x);
    if(!TOP&&ob(o.T)&&Array.isArray(o.T.rows)){TOP=o.T;topAt=0}if(!IV&&ob(o.IV)&&o.IV.c){IV=o.IV;ivAt=0}if(!NT&&ob(o.NT)){NT=o.NT;ntAt=0}if(!TP&&ob(o.TP)&&o.TP.d===today()){TP=o.TP;tpAt=0}}
  catch(e){try{localStorage.removeItem(SNAP_KEY+'2')}catch(_){}}}
function snapLoad(uid){
  try{const o=JSON.parse(localStorage.getItem(SNAP_KEY)||'null');
    if(!o||o.u!==uid||o.v!==CORE_V||!o.S||typeof o.S!=='object'||!o.S.name||Date.now()-o.at>6*36e5)return false;
    S=o.S;if(typeof o.cf==='number'&&Math.abs(o.cf)<864e5)clockFix=o.cf;
    if(o.LG&&Array.isArray(o.LG.clubs)&&Array.isArray(o.LG.m)){lgTake(o.LG);lgAt=+o.lgAt||0;LGMEM[o.LG.lg].at=lgAt}
    if(Array.isArray(o.CRK)){CRK=o.CRK;crkAt=+o.crkAt||0}
    if(o.MK&&typeof o.MK==='object'&&Array.isArray(o.MK.list)){MK=o.MK;mkAt=0}
    if(o.CX&&o.CX.id)CLUBX[o.CX.id]=o.CX;
    ensureTrain();ensureClub();snapLoad2(uid);route();return !!S}
  catch(e){S=null;LG=null;MYN=null;CRK=null;lgAt=0;try{localStorage.removeItem(SNAP_KEY)}catch(_){}return false}
}
// Po zalogowaniu z formularza gra zawsze otwiera się na zakładce Postać. Samo odświeżenie strony zostawia gracza tam, gdzie był.
let loginFresh=false;
async function enter(){
  const {data:{session}}=await sb.auth.getSession();if(!session)return showAuth();
  if(needOk(session.user)){userMail=session.user.email||'';authTab='zgoda';authOpen=true;pubTab='home';return showAuth()}
  if(loginFresh){loginFresh=false;statTab='s';try{history.replaceState(null,'',HOME+'#statystyki')}catch(e){}tab='statystyki'}
  userMail=(session.user&&session.user.email)||'';try{localStorage.setItem('jd-was','1')}catch(e){}S=null;shell(false);
  snapUid=(session.user&&session.user.id)||'';
  // najpierw to, co było na ekranie ostatnio; jedno zapytanie przynosi potem świeży stan gracza razem z jego ligą
  if(!snapLoad(snapUid)){S=null;shell(false);$('#view').innerHTML=box('Jedenastka','<p class="note">Wczytuję grę…</p>')}
  const ok=await srv('lgInfo');
  if(!ok&&!S&&sb&&$('#view').querySelector('.auth')&&!$('#authform'))$('#view').innerHTML=box('Jedenastka','<p class="amsg" role="status">Nie udało się połączyć z serwerem gry.</p><div class="seg"><button class="btn" type="button" data-auth="retry">Spróbuj ponownie</button><button class="btn ghost" type="button" data-auth="logout">Wyloguj</button></div>');
}
// ===== Kliknięcia i formularze =====
// Akcje, które tylko przełączają coś na ekranie
const LOCAL={xigo:()=>{goTab('liga');lgTab='j'},xip:id=>{xiP=XI_N[id]?id:''},ntg:id=>{ntTab=['t','s','p'].includes(id)?id:'g'},ntr:id=>{ntRnd=+id||0},ntc:id=>{ntSel=id||'';ntPt='i';ntEd=null;if(tab!=='reprezentacje')goTab('reprezentacje');setTimeout(()=>window.scrollTo(0,0),0)},ntpt:id=>{ntPt=['k','m'].includes(id)?id:'i'},ntdraw:ntDraw,ntkick:id=>srv('api','ntkick',{n:id}),nted:id=>{if(id==='1')ntEdit();else ntEd=null},ntfm:ntEdF,ntsl:ntPick,ntsv:ntSave,ntpop:()=>ntShow(),tsask:id=>{tsAsk=id==='1'},pio:()=>{statTab='w';if(tab!=='statystyki')goTab('statystyki');statTab='w'},toprk:id=>{if(id==='ty')return goTab('typer');if(id==='kd'){karTab='d';kdTab='r';cityNext='karty'}else{pvpTab='r';cityNext='pojedynek'}goTab('miasto')},ivcopy:()=>{ivCopy()},ivshare:ivShare,tpick:tpPick,tpday:id=>{tpDay=['w','b'].includes(id)?id:'d'},tplm:id=>{LOCAL.lvopen(id);if(tab==='typer')goTab('nazywo')},szask:id=>{szAsk=id||''},mkvl:id=>{if(has(LGN,id)&&id!==mkLg){mkLg=id;mkTry=0}},asst:id=>{const on=id[0]==='1',nm=id.slice(2);srv('api','asst',{ok:on?'1':'0',name:nm,lg:lgSel}).then(ok=>{if(ok){for(const q of SQUAD)if(!q.self)q.as=on&&q.n===nm;mailAt=0;mailTry=0;render()}})},mdre:()=>{for(const k in MDW)if(MDW[k].fail)delete MDW[k]},fbl:()=>fbLoad(),fbrep:id=>fbShow(0,id),wksk:id=>{wkK=id},labadd:id=>labTap(+id),labrm:id=>{labP.splice(+id,1)},labup:id=>{const i=+id;if(i>0)labP.splice(i-1,0,labP.splice(i,1)[0])},labclr:()=>{labP=[]},labex:id=>labExGo(id==null?null:+id),labsk:id=>{labK=id},kalos:()=>{karTab='l';cityNext='karty';goTab('miasto')},klall:()=>{const n=Math.min(KDRAW_MAX,kcLeft());kkTab='n';goClub('kk');if(n>0)setTimeout(()=>srv('kdraw',n),60)},kaall:()=>{const n=S.draws||0;karTab='l';if(tab==='miasto')cityTab='karty';else{cityNext='karty';goTab('miasto')}if(n>0)setTimeout(()=>srv('draw',n),60)},xmgo:()=>{location.hash='swieta'},xmto:id=>{const[t,c]=id.split(':');if(t==='trening')trainTab='z';if(tab===t){cityTab=c||null;render()}else{cityNext=c||null;goTab(t)}},kklg:id=>{kkLg=+id},kkset:id=>{kkSet=id},fsgo:()=>fsGo(),cpk:()=>cpkShow(),postac:id=>{statTab=id==='p'||id==='w'?id:'s';goTab('statystyki')},rewtog:()=>{rewOpen=!rewOpen},coachsel:id=>{coachSel=id},sparwatch:id=>{lvSel={k:'s',id:+id};LVM=null;lvTry=0;if(tab!=='nazywo')goTab('nazywo');else scrollTo(0,0)},spsk:()=>{skTab='s';goClub('sk')},skall:()=>{skAll=!skAll},sktab:id=>{skTab=id==='t'?'t':'s';sqSel=null},tutk:()=>{try{localStorage.removeItem('jd-tutk')}catch(e){}setTimeout(tutClub,0)},sqsel:id=>sqSwap(id),mlsel:id=>{if(!mlSel)return;const a=String(id).split(':'),v=+a[1],f=a[0]==='x'?'x':'b';mlSel[f]=mlSel[f]===v?null:v},mlsub:()=>{const m=mlSel;if(!m||m.x==null||m.b==null)return;srv('api','mlive',{t:'sub',out:m.x,in:m.b,lg:lgSel}).then(ok=>{if(ok)m.x=m.b=null;spAt=0;lgAt=0;render()})},mtip:()=>{setTimeout(()=>{const e=document.querySelector('#view .mpct');if(e)e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},30)},lvopen:id=>{mFrom=null;const ow=lvOwn(id);if(ow){if(ow==='sp')return LOCAL.evspar();return nextGo('lg')}const a=String(id).split('|');lvSel=a[0]==='s'?{k:'s',id:+a[1]}:{k:a[0],c:a[1],r:+a[2],s:+a[3]};LVM=null;lvTry=0;scrollTo(0,0)},lvback:()=>{mFrom=null;lvSel=null;LVM=null;lvAt=0;lvTry=0},evspar:()=>{spView=true;spAt=0;if(tab!=='mecz')goTab('mecz');else scrollTo(0,0)},evlg:id=>{mFrom=null;const r=+id,my=LG&&LG.mine;lgOld=false;if(my&&my.lg!==LG.lg){lgSel=my.lg;lgTry=0;lgTab='m'}else{const x=my&&(LG.m||[]).find(x=>x[0]===r&&(x[3]===my.id||x[4]===my.id));if(x&&mHas(x)){lgMx={k:'l',r:x[0],s:x[1]};lgTab='x'}else lgTab='m'}if(tab!=='liga')goTab('liga');else scrollTo(0,0)},spar:id=>sparGo(id,1),sparp:id=>sparGo(id,0),spart:id=>{sparT=id==='h'?'h':'r'},sparall:()=>{sparAll=!sparAll},accask:()=>{accAsk=!accAsk},avdel:()=>{if(S)srv('avatarDel')},acclogout:()=>{logout()},tutgo:()=>{tutGo(0)},nkf:id=>{nkF=id},nkrank:()=>{topTab='klub';topSel='';goTab('toplisty')},admsus:()=>{srv('api','admsus',{lg:lgSel})},sparshow:()=>{spView=true},sparwho:id=>{sparWho=id},sparback:()=>{spView=false},avpick:()=>{$('#f-avatar').click()},ttab:id=>{trainTab=id},trsel:id=>{trSel=id;trPick=[]},trback:()=>{trSel=null;trPick=[]},coachall:()=>{coachAll=!coachAll},worktab:id=>{workTab=id},bkq:id=>{const q=id.split(':'),n=Math.floor(bankCan(+q[0])*q[1]/100)||'';if(+q[0])bkOut=n;else bkIn=n},wkn:id=>{const e=Math.min(energy(),workLeft());workN=id==='all'?e:Math.min(e,+id)},startab:id=>{starTab=id},szbuy:id=>{szTab='k';shopCat=id;shopPg=null;scrollTo(0,0)},mktab:id=>{mkTab=id;mkAsk=''},stk:id=>{const mn=casMin(),mx=Math.min(casMax(),Math.max(mn,Math.floor(S.eur))),c=Math.floor(casStake)||mn;casStake=Math.max(mn,Math.min(mx,id==='min'?mn:id==='max'?mx:id==='half'?Math.round(c/2/100)*100:c*2))},caltab:id=>{calTab=id},proptab:id=>{propTab=id},pvptab:id=>{pvpTab=id;pvpHist=-1},pvphist:id=>{pvpHist=pvpHist===+id?-1:+id},gotrik:()=>{trainTab='t';goTab('trening')},evpg:id=>{evPg=Math.max(0,evPg+ +id)},evf:id=>{evF=id||'';evPg=0},stattab:id=>{statTab=id},gotab:id=>goTab(id),fabtab:id=>{fabTab=id},faball:()=>{fabAll=!fabAll},nktab:id=>{nkTab=id},nklg:id=>{nkLg=id},city:id=>{cityTab=id},cityBack:()=>{cityTab=null},card:id=>{const e=$('#f-stark');if(e)starSk=e.value;cardSel=id;karTab='m'},kartab:id=>{karTab=id;kdPick=null},kdtab:id=>{kdTab=id;kdPick=null},kdrk:id=>{kdRk=id},ktgo:()=>{setTimeout(ktShow,0)},kdundo:()=>{kdPick=null},kdpick:id=>{const c=(kdPick||kdMine().filter(k=>k[0][0]==='k').map(k=>k[0])).slice(),i=c.indexOf(id);if(i>=0)c.splice(i,1);else if(c.length>=5)return toast('Talia ma pięć kart. Najpierw odznacz jedną.');else c.push(id);kdPick=c},kdgo:()=>{karTab='d';kdTab='g';if(tab==='miasto'){cityTab='karty';render()}else{cityNext='karty';goTab('miasto')}},castab:id=>{casTab=id},rbet:id=>{casBet=id},ctab:id=>{if(id==='rk')goTab('ranking');else goClub(id)},bsel:id=>{xiSel=xiSel===+id?null:+id},pir:id=>{pirLv=+id},sztab:id=>{szTab=id},szf:id=>{szFilter=id||''},shopall:()=>{shopAll=!shopAll},shopcat:id=>{shopCat=id;shopPg=null},shoppg:id=>{shopPg=+id},
  prof:id=>{const q=id.split(':');if(clubTab!=='p')profBack=clubTab;profSel={c:+q[0],i:+q[1]};goClub('p')},club:id=>{clubSel=+id;goClub(clubSel?'c':'z')},toptab:id=>{topPg=0;topTab=id;topSel=''},chroom:id=>{if(id===chRoom||!CHROOM.some(c=>c[0]===id))return;chRoom=id;CHAT=CHATR[id]||null;chatErr=false;chatAt=0;chTopAt=0;try{localStorage.setItem('jd-chr',id)}catch(e){}},lgtab:id=>{clubGo=false;lgTab=id;lgOld=false},aipf:id=>{const q=String(id).split('|');lgAi={c:+q[0],q:+q[1]};lgTab='ai';lgOld=false;if(tab!=='liga')goTab('liga');else scrollTo(0,0)},mkask:id=>{mkAsk=id||''},ctabgo:id=>{goClub(id)},lgsel:id=>{clubGo=false;lgSel=id;lgTry=0;lgDay=-1;lgMine=false;if(lgTab==='c')lgTab='t';const c=LGMEM[id];if(c&&Date.now()-c.at<1800000){const at=c.at;lgTake(c.d);lgAt=at;LGMEM[id].at=at}},myclub:()=>{const m=LG&&LG.mine;if(!m)return;if(lgSel!==m.lg)LOCAL.lgsel(m.lg);LOCAL.lgclub(m.id)},lgclub:id=>{cpTab='i';const go=()=>{clubGo=false;lgClubSel=+id;lgTab='c';lgOld=false;if(tab!=='liga')goTab('liga');else render()};if(CLUBX[+id]&&CLUBX[+id].at)go();else{clubGo=+id;srv('api','clubinfo',{club:+id,lg:lgSel}).then(()=>{if(clubGo===+id)go()})}},mlf:id=>{if(mlDr&&FORMS.includes(id))mlDr.f=id},mlt:id=>{if(!mlDr)return;const c=String(id).split(':'),i='aptwo'.indexOf(c[0]);if(i>=0)mlDr.d=mlDr.d.slice(0,i)+c[1]+mlDr.d.slice(i+1)},osrz:id=>osrView(osrX.z*(+id>0?1.3:1/1.3)),osr:id=>{osrSel=OSR[id]?id:''},clapp:id=>{const A=clMine();if(!A)return;const i=String(id).indexOf('|'),op=id.slice(0,i),nm=id.slice(i+1);if(!['accept','reject','kick'].includes(op))return;srv('api',op,{club:A.c.id,name:nm,lg:A.lg}).then(()=>{mailTry=0;mailAt=0;lgAt=0;delete LGMEM[A.lg];render()})},mltx:async()=>{const m=mlDr;if(!m||(m.d===m.cur&&m.f===m.f0)||m.busy)return;m.busy=1;const want=m.d,nf=m.f!==m.f0?m.f:null;try{if(isAsst()&&!AS&&!(await srv('asst','get')))return;for(let i=0;i<5;i++)if(myTx()[i]!==want[i]&&!(await srv('tx','aptwo'[i]+':'+want[i])))return;if(await srv('api','mlive',{t:'tx',lg:lgSel,...(nf?{fm:nf}:{})})){spAt=0;lgAt=0}}finally{m.busy=0;render()}},xipick:id=>{const c=xiClub(),T=c&&c.tm;if(!T)return;if(!xiPick)xiPick=xiReal(T).filter(p=>p.inXi).map(p=>p.i);const i=xiPick.indexOf(+id);if(i>=0)xiPick.splice(i,1);else if(xiPick.length<11)xiPick.push(+id);else showToast('W jedenastce jest już 11 graczy.')},mback:()=>{const f=mFrom;mFrom=null;lvSel=null;LVM=null;if(!f)return;lgClubSel=f.c;cpTab=f.cp;lgTab='c';if(tab!=='liga')goTab('liga');else scrollTo(0,0)},spopen:id=>{mRem();lvSel={k:'s',id:+id};LVM=null;lvTry=0;if(tab!=='nazywo')goTab('nazywo');else scrollTo(0,0)},lgmatch:id=>{mRem();const a=id.split('|');lgMx={k:a[0],r:+a[1],s:+a[2]};lgTab='x';if(tab!=='liga')goTab('liga');else scrollTo(0,0)},cptab:id=>{cpTab=id},cuptab:id=>{cupTab=id},crestpick:()=>{crestPick()},mailto:id=>{mailTo=id;mailBox='new';if(tab!=='poczta')goTab('poczta')},mailbox:id=>{mailBox=id;if(id!=='in')pmFresh.clear();if(id!=='new')mailTo=''},gracz:id=>{prTab='i';const y=id?0:topY;if(id&&!topSel)topY=tab==='toplisty'?window.scrollY||0:0;const up=()=>{try{window.scrollTo(0,y);requestAnimationFrame(()=>window.scrollTo(0,y));setTimeout(()=>window.scrollTo(0,y),60)}catch(e){}},go=()=>{topSel=id;if(tab!=='toplisty')goTab('toplisty');else{render();up()}},pr=TOP&&TOP.rows.find(r=>r.n===id);if(!id||(pr&&pr.avl))go();else{const n0=navN;srv('api','find',{name:id,lg:lgSel}).then(ok=>{if(navN!==n0&&topSel!==id)return;if(!ok||topSel!==id)go();else if(tab==='toplisty')up()})}},prtab:id=>{prTab=id},sparlast:()=>{sparShow=true},lgday:id=>{lgDay=Math.max(0,lgDay+(+id));lgMine=false;rzAll=false},lgdayset:id=>{lgDay=Math.max(0,+id||0);lgMine=false;rzAll=false},lgtoday:()=>{lgDay=-1;lgMine=false;rzAll=false},rzall:()=>{rzAll=!rzAll},kflt:id=>{kFlt=id},bkr:id=>{bkR=+id||0},rzs:id=>{const q=String(id).split('|');if(q[0]==='l'){clubGo=false;lgTab=q[1];lgOld=false;goTab('liga')}else{ntSel='';ntTab=q[1];goTab('reprezentacje')}},rz:id=>{if(id==='l'){if(lgTab==='c'||lgTab==='ai'||lgTab==='x')lgTab='t';goTab('liga')}else if(id==='k')goTab('rozgrywki');else if(id==='nz')goTab('nazywo');else if(id==='nt'){ntSel='';goTab('reprezentacje')}else{cupTab=id==='le'?'le':'lm';goTab('europa')}},lgmine:()=>{lgMine=!lgMine},toppos:id=>{topPg=0;topPos=id},toppg:id=>{topPg=Math.max(0,parseInt(id)||0);const m=/m$/.test(id);setTimeout(()=>{const e=m?$('#view .tkr.me'):$('#view .tpls');if(e)e.scrollIntoView({block:m?'center':'start'})},0)},topkf:id=>{topKf=id},topkk:id=>{topKf=id;topPg=0;topTab='klub';topSel=''},kflt:id=>{kFlt=id},kgrp:id=>{kGrp=id},achtab:id=>{achTab=id;achCat=''},achcat:id=>{achTab='n';achCat=id},calnav:id=>{calOff=id==='0'?0:Math.max(-24,Math.min(24,calOff+ +id));calSel=null},calday:id=>{calSel=id},kktab:id=>{kkTab=id},kcard:id=>{kSel=+id},starpg:id=>{starPg=+id},job:id=>{jobSel=+id;jobManual=true;workTab='p'},
  leaveAsk:()=>{askLeave=true},leaveNo:()=>{askLeave=false},mgrLeave:()=>{askLeave=true}};
// Akcje gry: każda zwraca nazwę akcji serwera i jej dane
const jobNow=()=>jobManual&&jobSel>=0&&um()>=JOBS[jobSel].req?jobSel:bestJob(),stake=()=>Math.floor(casStake)||0,pair=id=>id.split(':').map(Number);
function swapAct(si,bi){xiSel=null;return [S.match&&!S.match.done?'sub':'xi',si,bi]}
const REMOTE={fig:id=>{S.fig=+id;render();return ['fig',+id]},skin:id=>{if(id&&!skHas(id))return;S.skin=id||null;render();return ['skin',id||'']},trfill:()=>['trfill'],srClaim:id=>['srClaim',+id],fsClaim:()=>['fsClaim'],train:id=>['train',id],coach:id=>['coach',...id.split(':')],cancel:id=>['cancel',+id],claim:id=>['claim',id],express:id=>['express',id],unlearn:()=>['unlearn'],bankAll:()=>['bankAll'],bankOut:()=>['bankOut',null],fabCollect:()=>['fabCollect'],fabUp:()=>['fabUp'],
  duel:id=>{pvpTab='s';return ['duel',+id]},reroll:()=>['reroll'],draw:id=>['draw',+id],trade:id=>['trade',+id],buyDraw:id=>['buyDraw',+id],exchange:id=>['exchange',id],
  spin:()=>casBet?['spin',casBet,stake()]:(showToast('Najpierw wybierz pole na stole.'),null),dice:()=>['dice',stake()],coin:id=>['coin',id,stake()],
  bput:id=>xiSel!=null?swapAct(+id,xiSel):null,xi:id=>['xi',...pair(id)],sub:id=>['sub',...pair(id)],tx:id=>{if(String(id)[0]==='f')lgAt=Date.now()-278000;return ['tx',id]},fm:id=>['tx','f:'+id],tac:id=>['tx','a:'+id],mspd:()=>['mspd'],
  match:()=>['match'],mskip:()=>['mskip'],xisave:()=>{const q=xiPick;xiPick=null;lgAt=Date.now()-280000;return q&&q.length?['lineup',q.slice(0,11)]:['lineup',null]},xiauto:()=>{xiPick=null;lgAt=Date.now()-280000;return ['lineup',null]},cup:()=>['cup'],eu:()=>['eu'],stars:id=>['stars',+id],typ:id=>{const q=id.split(':');return ['typ',+q[0],+q[1],q[2]]},
  kdStart:()=>['kdStart'],kdPlay:id=>['kdPlay',+id],kdSet:()=>{if(!kdPick)return null;const a=['kdSet',kdPick];kdPick=null;return a},kdUp:id=>['kdUp',id],wear:id=>['wear',id],unwear:id=>['unwear',id],gearOut:id=>{szAsk='';return id?['gearOut',id]:['gearOut']},kit0:()=>['kit0'],buy:id=>{const it=ITEM[id];if(it&&!itemCost(it).n)return ['buy',id,shopSk()];if(it)payBox({c:itemCost(it),t:esc(it.n),b:'Kup',go:P=>srv('buy',id,shopSk(),P)});return null},ptSew:id=>{const c=ptCost(+id);payBox({c,t:'Łatka klasy '+TNAME[+id],x:`, ${fmt(c.nici)} nici i ${fmt(c.eur)} €`,b:'Szyj',go:P=>srv('ptSew',+id,P)});return null},ptScrap:id=>['ptScrap',+id],ptMerge:id=>['ptMerge',+id],cardUp:id=>['cardUp',+id],pvp:()=>{pvpTab='g';return ['pvp']},tfPlay:id=>['trPlay',+id],pen:id=>['pen',+id],ak:id=>{if(akBusy())return null;const [o,j]=id.split(':');akPrev=S.akA?JSON.parse(JSON.stringify(S.akA)):null;if(o==='n')akAn=null;return ['ak',o,j==null?null:+j]},lab:()=>labP.length===LAB_N?['lab',labP.slice(),labSk(),today()]:null,lgJoin:id=>['lgJoin',+id],clubname:id=>{clubGo=true;return ['api','clubfind',{name:id,lg:lgSel}]},pmdo:id=>{const q=String(id).split('|');return ['api','del',{pm:q[0],id:+q[1]||0,box:q[2]||'',lg:lgSel}]},kooffer:id=>{const el=[...document.querySelectorAll('[data-ko]')].find(x=>x.dataset.ko===id);mailTry=0;mailAt=0;return ['api','offer',{name:id,club:Math.floor(+(el&&el.value)||0),lg:lgSel}]},lgapi:id=>{const q=id.split('|');mailTry=0;mailAt=0;return ['api',q[0],{club:+q[1]||0,name:q[2]||'',lg:lgSel}]},mkbuy:id=>{mkAsk='';return ['api','mkbuy',{id:+id,lg:lgSel}]},mksell:id=>{mkAsk='';return ['api','mksell',{id:+id,lg:lgSel}]},pvpClaim:()=>['pvpClaim'],pspSign:id=>['pspSign',+id],ptOff:id=>['ptOff',+id],ptOn:id=>{const el=$('#f-pt-'+id);return el&&el.value?['ptOn',+id,el.value]:null},buyNici:()=>['buyNici'],house:id=>['house',+id],car:id=>['car',+id],plane:id=>['plane',+id],rest:()=>['rest'],workAll:()=>['workAll',jobNow()],camp:()=>['camp'],
  signSp:id=>['signSp',+id],stUp:()=>['stUp'],zgTrain:()=>['zgTrain'],squad:()=>['squad'],bld:id=>['bld',id],hue:id=>['hue',+id],fboost:()=>['fboost'],ccamp:()=>['ccamp'],sqtUp:()=>['sqtUp'],spt:id=>['spt',id],
  tcbuy:id=>['tcbuy',id],tcon:id=>['tcon',id],kdraw:id=>['kdraw',+id],kbuy:id=>['kbuy',+id],ksx:id=>['ksx',id],kcrec:id=>['kcrec',id==='all'?'all':+id],
  gift:id=>['gift',+id],stard:id=>['stard',+id],quest:id=>['quest',id],questall:()=>['questall'],login:()=>['login'],xmt:id=>['xmt',+id],xmg:id=>['xmg',+id],star:id=>['star',id,($('#f-stark')||{}).value||''],wk:id=>['wk',+id,wkSkl()],
  leaveYes:()=>{askLeave=false;return ['leave']},tsadd:id=>['tsAdd',+id],tsreset:()=>{tsAsk=false;return ['tsReset']}};
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
document.addEventListener('click',e=>{
  if(e.target.closest('[data-opinia]')&&S)return fbShow();if(e.target.closest('[data-ankieta]')&&S)return plShow();
  const sw=e.target.closest('[data-show]');if(sw)return showGo(sw.dataset.show);const g=e.target.closest('[data-gal]');if(g)return galGo(g.dataset.gal);if(e.target.classList&&e.target.classList.contains('gal'))return galGo('x');
  const px=e.target.closest('[data-pubx]');if(px&&pubOn){if(px.dataset.pub){rkTab='l';return pubGo(px.dataset.pub)}return pubX(px.dataset.pubx)}const p=e.target.closest('[data-pub]');if(p&&pubOn)return pubGo(p.dataset.pub);
  {const pa=e.target.closest('#pubnav [data-auth]');if(pa&&pubOn){authClick(pa.dataset.auth);const m=$('#f-mail');if(m)m.focus({preventScroll:true});return}}
  const y=e.target.closest('[data-eye]');if(y){const w=y.closest('.pwrap'),i=w&&w.querySelector('input');if(!i)return;const on=i.type==='password';i.type=on?'text':'password';y.setAttribute('aria-pressed',on);y.setAttribute('aria-label',on?'Ukryj hasło':'Pokaż hasło');i.focus();return}
});
document.addEventListener('keydown',e=>{if(galI<0)return;if(e.key==='Escape')galGo('x');else if(e.key==='ArrowRight')galGo('1');else if(e.key==='ArrowLeft')galGo('-1')});
{const nm0=$('#nextm');if(nm0)nm0.addEventListener('click',e=>{const b=e.target.closest('[data-nm]');if(b&&S)nextGo(b.dataset.nm)})}
$('#view').addEventListener('click',e=>{
  const a=e.target.closest('[data-auth]');if(a){authClick(a.dataset.auth);if(a.dataset.go){const m=$('#f-mail');if(m)m.focus({preventScroll:true})}return}
  if(e.target.closest('[data-authx]')||e.target.id==='lauth'){authShut();return}
  const b=e.target.closest('[data-act]');if(!b||!S)return;const id=b.dataset.id,k=b.dataset.act;
  if(has(LOCAL,k)){LOCAL[k](id);return render()}
  if(has(REMOTE,k)){const q=REMOTE[k](id);if(q)srv(...q);else render()}
});
document.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target,val=id=>(($('#'+id)||{}).value||'');
  if(f.id==='authform')return authSubmit();
  if(f.id==='create'){const n=val('f-name').trim();if(n){tutNew=true;srv('create',n,val('f-pos'),+((f.querySelector('input[name=fig]:checked')||{}).value||0))}return}
  if(!S)return;

  else if(f.id==='passform')passChange();
  else if(f.id==='delform')srv('api','delacc',{name:val('f-del'),lg:lgSel});
  else if(f.id==='donform')srv('donate',+val('f-don')||0);
  else if(f.id==='giveform')srv('give',Math.floor(+val('f-kldon'))||0).then(ok=>{if(ok)asAt=0});
  else if(f.id==='subform')srv('api','mlive',{t:'sub',out:+val('f-subout'),in:+val('f-subin'),lg:lgSel}).then(()=>{spAt=0});
  else if(f.classList.contains('matbuy')){const n=Math.floor(+f.querySelector('input').value||0);if(n>0)srv('matBuy',f.dataset.t,n)}
  else if(f.id==='pidform')srv('api','find',{name:val('f-pid'),lg:lgSel});
  else if(f.id==='descform')srv('api','descr',{text:val('f-desc'),lg:lgSel});
  else if(f.id==='chatform'){const t=val('f-chat');chatDraft=t;if(chatBad(t)){chatUi();showToast('Wiadomość zawiera wulgarne albo zakazane słowo. Popraw ją i wyślij jeszcze raz.')}else if(t.trim()&&!chatWait()){chatSend(t)}}
  else if(f.id==='mailform'){mailTo=val('f-mto');srv('api','msg',{name:val('f-mto'),text:val('f-mtx'),lg:lgSel}).then(ok=>{if(ok){mailTo='';mailBox='out';render()}})}
  else if(f.id==='posform')srv('pos',val('f-newpos'));
  else if(f.id==='cxform')srv('cx',val('f-cxc'),val('f-cxr'));
  else if(f.id==='findform'){findQ=val('f-find');render();const el=$('#f-find');if(el)el.focus()}
  else if(f.id==='nkform'){nkQ=val('f-nk');render();const el=$('#f-nk');if(el)el.focus()}
  else if(f.id==='workform'){const n=Math.floor(+val('f-work')||0);workN=0;srv('work',jobNow(),n)}
  else if(f.id==='boutform'){const n=+val('f-bout')||0;bkOut='';srv('bankOut',n&&n>=bankBal()?null:n)}
  else if(f.id==='bankform'){const n=+val('f-bank')||0;bkIn='';srv('bankIn',n)}
  else if(f.id==='renform')srv('ren',val('f-ren'));
  else if(f.id==='dsetform'){const ids=[...new Set([0,1,2].map(i=>val('f-ds-'+i)).filter(Boolean))];if(!ids.length)return showToast('Wybierz przynajmniej jeden trik.');srv('dset',ids)}

  else if(f.id==='trform'){const seq=((S.trN&&S.trN[trSel])||[]).concat(+trPick[0]);
    if(seq.some(x=>!(Number.isInteger(x)&&x>=1&&x<=10)))return showToast('Zaznacz liczbę od 1 do 10.');
    srv('learn',trSel,seq).then(ok=>{if(ok&&S&&S.tr.cur){trPick=[];render()}})}
});
$('#view').addEventListener('input',e=>{if(e.target.id==='f-pass')pwMeter();if(e.target.id==='f-bank'){bkIn=e.target.value;const x=$('#bk-prev');if(x)x.textContent=bankPrev()}if(e.target.id==='f-bout')bkOut=e.target.value;if(e.target.id==='f-chat')chatUi();if(e.target.id==='f-stake')casStake=+e.target.value||0;if(e.target.id==='f-work'){const en=Math.min(energy(),workLeft());workN=Math.max(0,Math.min(en,Math.floor(+e.target.value||0)));const J=JOBS[jobNow()],q=(i,t)=>{const x=$('#'+i);if(x)x.textContent=t};q('wk-pay',fmt(workPay(J,workN))+' €');q('wk-time',workN?wkDur(workN*WORK_MS):'0 min');q('wk-prod','+'+fmt(Math.floor(workN/2)));q('wk-left',energy()-workN)}if(e.target.dataset&&e.target.dataset.trk!=null)trPick[+e.target.dataset.trk]=+e.target.value||undefined});
$('#view').addEventListener('change',e=>{const t=e.target.id;if(/^f-ds-\d$/.test(t)){const im=e.target.parentNode.querySelector('img');if(im)im.src=trPic(e.target.value);return}if(t==='f-shopsk'){shopSkBy[shopCat]=e.target.value;return render()}if(e.target.dataset&&e.target.dataset.pt){ptPick[e.target.dataset.pt]=e.target.value;return}if(t!=='f-give'&&t!=='f-want')return;if(t==='f-give')fGive=e.target.value;else fWant=e.target.value;render();const el=document.getElementById(t);if(el)el.focus()});
// Skład: przeciąganie rezerwowego na zawodnika z tej samej pozycji
function boardUp(e){
  const d=dragB;dragB=null;if(!d||!d.on)return;
  const t=document.elementFromPoint(e.clientX,e.clientY),b=t&&t.closest&&t.closest('#board .ball');
  if(b&&b.dataset.pos===d.pos)return srv(...swapAct(+b.dataset.s,d.bi));
  if(b)showToast('Zamiana jest możliwa tylko na tej samej pozycji.');render();
}
$('#view').addEventListener('pointerdown',boardDown);document.addEventListener('pointermove',boardMove);document.addEventListener('pointerup',boardUp);document.addEventListener('pointercancel',()=>{const d=dragB;dragB=null;if(d&&d.on)render()});
// Avatar: zdjęcie jest zmniejszane w przeglądarce do 160 pikseli i dopiero wtedy wysyłane
function setAvatar(file){
  if(!S||!file)return;if(!/^image\//.test(file.type))return showToast('Wybierz plik graficzny, na przykład JPG albo PNG.');
  const r=new FileReader();r.onerror=()=>showToast('Nie udało się wczytać tego pliku.');
  r.onload=()=>{const im=new Image();im.onerror=()=>showToast('Nie udało się wczytać tego obrazu.');im.onload=()=>{try{const c=document.createElement('canvas'),z=160,s=Math.min(im.width,im.height);c.width=c.height=z;c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,z,z);srv('avatar',c.toDataURL('image/jpeg',.85))}catch(e){showToast('Nie udało się wczytać tego obrazu.')}};im.src=r.result};
  r.readAsDataURL(file);
}
{const fa=$('#f-avatar');fa.addEventListener('change',()=>{setAvatar(fa.files&&fa.files[0]);fa.value=''});$('#logout').addEventListener('click',logout)}
addEventListener('hashchange',route);addEventListener('hashchange',navClose);
// Tabela szersza niż ekran dostaje podpowiedź, że da się ją przesunąć w bok
{let tq=0;const mark=()=>{tq=0;document.querySelectorAll('#view .tbl').forEach(t=>t.classList.toggle('ovf',t.scrollWidth>t.clientWidth+4));
  // paski przewijane w bok (zakładki na telefonie, liczby u góry): wybrana pozycja ma być widoczna, a prawa krawędź gaśnie, gdy dalej coś jest
  document.querySelectorAll('#view .vmenu,#status').forEach(n=>{if(!n._hs){n._hs=1;n.addEventListener('scroll',ask,{passive:true});const c=n.querySelector('[aria-pressed=true]');if(c&&n.scrollWidth>n.clientWidth+4){const l=c.offsetLeft-n.offsetLeft;if(l<n.scrollLeft||l+c.offsetWidth>n.scrollLeft+n.clientWidth)n.scrollLeft=Math.max(0,l-24)}}n.classList.toggle('hmore',n.scrollWidth-n.clientWidth-n.scrollLeft>6)})},ask=()=>{if(!tq)tq=requestAnimationFrame(mark)};addEventListener('DOMContentLoaded',()=>{const v=$('#view');if(v&&self.MutationObserver)new MutationObserver(ask).observe(v,{childList:true,subtree:true})});addEventListener('resize',ask)}
document.addEventListener('click',e=>{const c=q=>e.target.closest&&e.target.closest(q),op=document.body.classList.contains('railopen');if(c('#navbtn')){navSet(!op);return}if(op){const inS=c('#side');if(!inS||c('#side a,#side button'))navClose();if(!inS&&!c('#tabbar,.head')){e.preventDefault();e.stopPropagation()}}},true);addEventListener('keydown',e=>{if(e.key==='Escape')navClose()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S)forceSync=true;if(!document.hidden)onlTick()});
async function start(){
  if(!self.supabase||!self.supabase.createClient){$('#view').innerHTML=box('Jedenastka','<p class="amsg" role="status">Nie udało się wczytać gry. Odśwież stronę.</p>');return}
  const h=location.hash;
  let gg=false;try{gg=!!sessionStorage.getItem('jd-g');sessionStorage.removeItem('jd-g')}catch(e){}if(gg)loginFresh=true;
  if(gg&&/[#?&]error(_code)?=/.test(h+location.search)){authTab='in';authMsg='Logowanie przez Google nie doszło do skutku. Spróbuj ponownie albo użyj adresu e-mail.';loginFresh=false;try{history.replaceState(null,'',HOME)}catch(e){}}
  else if(/error_code=|error=/.test(h)){authMsg=/otp_expired|access_denied/.test(h)?'Link z wiadomości wygasł albo został już użyty. Zaloguj się albo poproś o nowy.':'Nie udało się potwierdzić linku z wiadomości.';try{history.replaceState(null,'',HOME)}catch(e){}}
  // wejście z aplikacji Facebook lub podobnej: w Chrome od razu wybór konta Google, a gdy strona wróciła do aplikacji, podpowiedź
  let gw=false;try{const q=new URLSearchParams(location.search);if(q.get('wejdz')==='google'){gw=true;q.delete('wejdz');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}}catch(e){}
  sb=self.supabase.createClient(SB_URL,SB_KEY);
  sb.auth.onAuthStateChange(ev=>{
    if(ev==='PASSWORD_RECOVERY'){recovering=true;setTimeout(()=>{authTab='newpass';showAuth('Ustaw nowe hasło do swojego konta.')},0)}
    else if(ev==='SIGNED_OUT'&&S)setTimeout(()=>{if(S)showAuth('Sesja wygasła. Zaloguj się ponownie.')},0);
  });
  nav2Place();try{NAV2_MQ.addEventListener('change',()=>{nav2Place();if(S)render()})}catch(e){}
  addEventListener('pagehide',snapSave);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')snapSave()});
  setInterval(tick,1000);setInterval(onlTick,10000);setTimeout(onlTick,2500);setInterval(ktCheck,6000);setInterval(plCheck,9000);setInterval(jtCheck,7000);setInterval(dcCheck,8000);setInterval(nwCheck,5000);setTimeout(nwBar,3000);{const e=$('#srb');if(e)e.addEventListener('click',()=>{if(!S)return;achTab='s';if(tab==='osiagniecia')render();else goTab('osiagniecia');scrollTo(0,0)})}setInterval(ftCheck,4000);setInterval(cpkCheck,5000);setInterval(xmPop,3000);setInterval(ntPop,2500);
  let lastMin=-1;setInterval(()=>{if(!S||tab!=='mecz'||!S.match||S.match.done)return;const m=matchMin();if(m===lastMin||m>90)return;lastMin=m;matchTick()},200);
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(frame);
  let session=null;try{session=(await sb.auth.getSession()).data.session}catch(e){}
  if(recovering)return;
  if(session)return enter();
  if(gw){authTab='up';authOpen=true;if(G_APP)authMsg=G_HINT}
  showAuth();if(gw&&G_ON)googleGo();
}
start();
// Wszystkie kroje pisma od razu po wczytaniu strony: nagłówki nie zmieniają szerokości, gdy pierwszy raz się pojawią
addEventListener('load',()=>setTimeout(()=>{try{document.fonts.forEach(f=>{f.load().catch(()=>{})})}catch(e){}},300));
// Menu po lewej zawsze prowadzi na główny ekran sekcji. Kliknięcie „Klub” z dowolnej podstrony klubu wraca do Przeglądu,
// także wtedy, gdy adres strony się nie zmienia.
document.addEventListener('click',e=>{
  const a=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a||!S||a.closest('#view'))return;
  const h=a.getAttribute('href').slice(1);if(!VIEWS[h])return;
  subRst(subKey(h,null));if(h==='swieta')calTab='s';
  if(h==='klub')clubTab='g';else if(h==='poczta'){mailBox='in';mailTo=''}else if(h==='liga'){lgTab='t';lgOld=false}else if(h==='rozgrywki')cupTab='k';else if(h==='europa')cupTab='lm';else if(h==='toplisty'){topSel='';topTab='um'}else if(h==='typer')tpDay='d';else if(h==='miasto')cityTab=null;else if(h==='mecz'){sparShow=false;spView=false}else if(h==='nazywo'){lvSel=null;LVM=null}
  if(location.hash.slice(1)===h){e.preventDefault();render();window.scrollTo(0,0)}
});
// Zmiana podstrony w bocznym menu sekcji (na przykład Przegląd, Stadion, Zarząd), wejście w kafel Miasta i powrót z niego też wracają na górę ekranu
document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('.vmenu button,[data-act=city],[data-act=cityBack]'))setTimeout(()=>{try{window.scrollTo(0,0)}catch(x){}},0)});
// Społeczność gry: odnośniki pokazują się w stopce i na stronie głównej dopiero wtedy, gdy mają wpisany adres.
// Adres musi zaczynać się od https://. Pusty adres = ikona się nie wyświetla.
const SOCIAL=[['fb','Facebook','','<path d="M13.600 21v-7.200h2.500l.400-3h-2.900V8.900c0-.900.300-1.500 1.500-1.500H16.600V4.700c-.300 0-1.200-.100-2.200-.100-2.200 0-3.700 1.300-3.700 3.800v2.400H8.200v3h2.500V21z"/>'],
  ['dc','Discord','https://discord.gg/dga5RGKfxY','<path d="M18.600 6.200A15 15 0 0 0 15 5l-.500 1a13 13 0 0 0-5 0L9 5a15 15 0 0 0-3.600 1.200C3.200 9.500 2.600 12.700 2.900 15.900a15 15 0 0 0 4.500 2.300l1-1.600-1.500-.700.400-.300a10.500 10.500 0 0 0 9.400 0l.400.300-1.500.700 1 1.600a15 15 0 0 0 4.500-2.300c.400-3.700-.600-6.900-2.500-9.700zM9.400 14c-.900 0-1.600-.800-1.600-1.800s.700-1.800 1.600-1.800 1.600.800 1.600 1.800-.700 1.800-1.600 1.800zm5.200 0c-.900 0-1.600-.800-1.600-1.800s.700-1.800 1.600-1.800 1.600.800 1.600 1.800-.700 1.800-1.600 1.800z"/>']];
function socHtml(lab){return SOCIAL.filter(x=>/^https:\/\//.test(x[2])).map(x=>`<a class="soc-a soc-${x[0]}" href="${esc(x[2])}" target="_blank" rel="noopener" title="${x[1]}: społeczność gry" aria-label="${x[1]}: społeczność gry, otwiera się w nowej karcie"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${x[3]}</svg>${lab?`<span>${x[1]}</span>`:''}</a>`).join('')}
function socMount(){const el=$('#soc');if(!el)return;const h=socHtml(false);el.innerHTML=h?'<span class="soc-l">Społeczność</span>'+h:'';el.hidden=!h}
try{socMount()}catch(e){}
// Nick administratora gry jest czerwony wszędzie, gdzie stoi sam: ranking, czat, profil, tabele, kulka na boisku.
// Licznik graczy tylko dla administratora: liczbę podaje baza i nikomu innemu jej nie zwraca. Odświeża się tylko po kliknięciu, „–” zwija do małej zakładki
let pcN=null,pcBusy=false;
const pcMin=v=>{try{if(v!=null)localStorage.setItem('jd-pc',v?'1':'');return localStorage.getItem('jd-pc')==='1'}catch(e){return false}};
function pcDraw(){
  let e=$('#pcnt');if(!S||S.name!=='ADMIN'||pcN==null){if(e)e.remove();return}
  if(!e){e=document.createElement('div');e.id='pcnt';e.addEventListener('click',x=>{const b=x.target.closest('button');if(!b)return;if(b.dataset.k==='m'){pcMin(!pcMin());pcDraw()}else pcGet(1)});document.body.appendChild(e)}
  const m=pcMin();e.className=m?'min':'';
  e.innerHTML=m?'<button type="button" data-k="m" aria-label="Pokaż liczbę graczy" title="Pokaż liczbę graczy">‹</button>':`<button type="button" data-k="r" class="num" aria-label="Graczy: ${pcN}. Odśwież" title="Zarejestrowani gracze. Kliknij, żeby odświeżyć">${fmt(pcN)}</button><button type="button" data-k="m" aria-label="Zwiń" title="Zwiń">–</button>`;
}
function pcGet(man){
  if(!S||S.name!=='ADMIN'||!sb||!sb.rpc||pcBusy||(!man&&document.hidden))return pcDraw();pcBusy=true;const e=$('#pcnt');if(e&&man)e.classList.add('load');
  sb.rpc('players_count').then(r=>{pcBusy=false;const n=r&&!r.error?r.data:null;if(Number.isInteger(n))pcN=n;pcDraw()},()=>{pcBusy=false;pcDraw()});
}
// liczba wczytuje się raz, przy wejściu do gry; potem zmienia się tylko po kliknięciu
setInterval(()=>{if(pcN==null)pcGet();else if(!S)pcDraw()},4000);
// Nazwa ADMIN (i podobne) jest zastrzeżona na serwerze, więc żaden inny gracz jej nie dostanie.
function admMark(){
  document.querySelectorAll('.admn').forEach(e=>{if(e.textContent.trim()!=='ADMIN')e.classList.remove('admn')});
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.trim()==='ADMIN'&&n.parentElement&&!n.parentElement.closest('script,style,textarea,select,option,.admn')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}),L=[];
  while(w.nextNode())L.push(w.currentNode);
  for(const n of L){const p=n.parentElement;if(p.childNodes.length===1)p.classList.add('admn');else{const sp=document.createElement('span');sp.className='admn';sp.textContent=n.nodeValue;p.replaceChild(sp,n)}}
}
// Małe ikony przy nagrodach. Zamiast zmieniać kilkadziesiąt miejsc, które piszą nagrodę słowami, po każdej zmianie ekranu ikonę dostaje sam tekst.
// RW_A: zapisy, które wszędzie oznaczają nagrodę (z plusem). RW_B: kwoty bez plusa i um, tylko w miejscach z listy RW_IN, żeby ikona nie trafiła przy cenach.
const RW_K=[['en','\\+\\d[\\d.]* energii'],['pot','talent(?:u)? \\+\\d+|\\+\\d+ talentu'],['los','\\+?\\d+ losowa(?:nie|nia|ń)(?: kart[ya]?)?'],['eur','\\+\\d[\\d.,]*(?: (?:tys\\.|mln|mld))? €'],['k','(?:pewna )?karta (?:zwykła|rzadka|epicka|legendarna)'],['um','\\+\\d[\\d.]* um\\b'],['gw','gwiazdka(?=,)|Gwiazdka(?= i )'],['gw','\\d+ gwiazd(?:ka|ki|ek)',1],['form','\\+\\d+% formy'],['trik','podpowiedź do triku|dobra liczba do triku'],['nici','\\+?\\d+ nici'],['eur','\\d[\\d.,]*(?: (?:tys\\.|mln|mld))? €',1],['um','\\+?\\d[\\d.]* um\\b',1]],
  RW_RE=[0,1].map(b=>new RegExp(RW_K.filter(x=>b||!x[2]).map(x=>'('+x[1]+')').join('|'),'g')),RW_KS=[RW_K.filter(x=>!x[2]),RW_K],
  RW_IN='.kdlt,.kdrw,.dvl,.rkp em,.rkz,.tfd,.pnres,.xmk,.xmg,.xmp,.fsr,.ksrw,.rkw,.dfoot,.rwd,.pzt td.num>b,.pzt td.num:not(.pzz),.pzz small',RW_NO='.mkhf,.rwx,.jtl,.srg,.srh,.srb,.lrds,.note,.hint,.tdn:not(.xmp),button,select,label,input,textarea,.cldy:not(.xmg),.toptabs,.chl,.chat,.news,.guide,.legal,.ev time,#pub,.kst';
function rwMark(){
  for(const root of [$('#view'),$('#toast'),$('#pollw'),$('#xmw')]){if(!root)continue;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];
    while(w.nextNode()){const n=w.currentNode,v=n.nodeValue;if(v.length>4&&/\d|karta |triku/.test(v)&&/energii|talent|losowa|€|karta |formy|triku|nici| um|gwiazd/.test(v))L.push(n)}
    for(const n of L){const p=n.parentElement;if(!p||p.closest(RW_NO))continue;const b=p.closest(RW_IN)||(root.id==='toast'&&/agroda|ygran/.test(root.textContent))||/nagroda:|talentu? ·|talentu, |losowa.* ·/.test(n.nodeValue)?1:0,re=RW_RE[b],v=n.nodeValue;re.lastIndex=0;let m,at=0,box=null;
      while((m=re.exec(v))){const i=m.slice(1).findIndex(x=>x!=null);let k=RW_KS[b][i][0];if(k==='k')k='k'+Math.max(0,RAR_N.findIndex(r=>m[0].endsWith(r)));if(!box){box=document.createElement('span');box.className='rwx'}
        if(m.index>at)box.append(v.slice(at,m.index));const e=document.createElement('span'),im=document.createElement('img');e.className='rwi';im.src='img/nag/p-'+(k==='pot'?'tal':k)+'.webp';im.alt='';im.width=im.height=20;e.append(im,m[0]);box.append(e);at=m.index+m[0].length}
      if(box){if(at<v.length)box.append(v.slice(at));n.replaceWith(box)}}}}
try{new MutationObserver(()=>{try{rwMark()}catch(e){}}).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}
let admT=0;
try{new MutationObserver(()=>{if(!admT)admT=requestAnimationFrame(()=>{admT=0;try{admMark()}catch(e){}})}).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}
document.addEventListener('toggle',e=>{if(e.target&&e.target.classList){if(e.target.classList.contains('trhow'))trHow=e.target.open;if(e.target.classList.contains('tdw'))trRew=e.target.open}},true);
