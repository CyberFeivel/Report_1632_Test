/* Gegnerbericht – Darstellung. Daten: data.js, Texte: i18n.js */
{
const D=window.REPORT_DATA, L=window.I18N;
const LANGS=['en','de','ko','es','nl','pt'];
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S=D.summary, P=D.players, A=Object.fromEntries(D.alliances.map(a=>[a.tag,a]));
const KO=['UEP','ATA','SHP','RiP','300'];
const AC={UEP:'var(--UEP)',ATA:'var(--ATA)',SHP:'var(--SHP)',RiP:'var(--RiP)','300':'var(--300)'};
const acol=t=>AC[t]||'var(--oth)';
const TC={S:'var(--tS)',A:'var(--tA)',B:'var(--tB)',C:'var(--tC)',D:'var(--tD)',E:'var(--tE)'};

/* ---------- language ---------- */
function pickLang(){
 let l=null;
 try{l=new URLSearchParams(location.search).get('lang')}catch(e){}
 if(!LANGS.includes(l)){try{l=localStorage.getItem('kvk-lang')}catch(e){}}
 return LANGS.includes(l)?l:'en';
}
let lang=pickLang(), T=L[lang];
const nf=d=>new Intl.NumberFormat(T._loc,{minimumFractionDigits:d,maximumFractionDigits:d});
const fM=m=>m>=1000?nf(2).format(m/1000)+T._B:m<1?nf(2).format(m)+T._M:nf(1).format(m)+T._M;
const fB=n=>nf(2).format(n/1e9)+T._B;
const fX=n=>new Intl.NumberFormat(T._loc).format(n);
const pct=x=>T._pct(nf(1).format(x));
const dd=s=>String(s).replace(/(Mio|Mrd)\.\./g,'$1.');
const sec=s=>s==='@leader'?T.sec_leader:s==='@noal'?T.sec_noal:s;
const notes=p=>p.notes.map(c=>c.startsWith('incl:')?T.n_incl(c.slice(5)):T['n_'+c]).join('; ');
const tagTxt=t=>t==='—'?'–':t;

$('#lang').innerHTML=LANGS.map(l=>`<option value="${l}">${esc(L[l]._name)}</option>`).join('');
$('#lang').onchange=e=>setLang(e.target.value);
$('#lockbtn').onclick=()=>{try{localStorage.removeItem('kvk-pw');sessionStorage.removeItem('kvk-pw')}catch(e){}location.reload()};
function setLang(l){
 lang=LANGS.includes(l)?l:'en';T=L[lang];
 try{localStorage.setItem('kvk-lang',lang)}catch(e){}
 try{const u=new URL(location.href);if(lang==='en')u.searchParams.delete('lang');else u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch(e){}
 render();
}

/* ---------- static texts ---------- */
function statics(){
 document.documentElement.lang=lang;
 document.title=T.doc_title;
 document.querySelectorAll('[data-t]').forEach(el=>{const v=T[el.dataset.t];if(typeof v==='string')el.textContent=v});
 $('#lang').value=lang;$('#lang').setAttribute('aria-label',T.lang);
 $('#q').placeholder=T.search;$('#q').setAttribute('aria-label',T.search);
 const so=$('#sort').value||'k';
 $('#sort').innerHTML=`<option value="k">${esc(T.sort_k)}</option><option value="t">${esc(T.sort_t)}</option><option value="n">${esc(T.sort_n)}</option>`;
 $('#sort').value=so;
 $('#ovmap').setAttribute('aria-label',T.map_aria);$('#strip').setAttribute('aria-label',T.strip_aria);
}

/* ---------- header + overview ---------- */
const top2=P.slice(0,2);
function overview(){
 $('#title').textContent=T.h1(pct(S.anteil_koalition),S.koenigreich);
 $('#subtitle').textContent=T.sub(S.koenigreich,S.koenig_allianz,S.koenig,S.spieler_erfasst,S.screenshots,T.date);
 $('#lead').textContent=dd(T.ov_lead(fB(S.kraft_koalition),top2[0].name,top2[0].allianz,fM(top2[0].kraft),top2[1].name,top2[1].allianz,fM(top2[1].kraft)));
 const kp=[[fB(S.kraft_top8),T.kpi_top8],[fB(S.kraft_koalition),T.kpi_koa(pct(S.anteil_koalition))],[fM(S.top1),T.kpi_top1(S.top1_name)],
  [String(S.anzahl_S),T.kpi_s],[String(S.tg5_gesamt),T.kpi_tg5],[fM(S.top100_schwelle),T.kpi_100]];
 $('#kpis').innerHTML=kp.map(([v,l])=>`<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
 const a300=A['300'],uep=A.UEP;
 const f=[['var(--red)',T.f1_t,T.f1(S.koenig)],
  ['var(--tS)',T.f2_t,T.f2(top2[0].name,top2[0].allianz,fM(top2[0].kraft),top2[1].name,top2[1].allianz,fM(top2[1].kraft),S.anzahl_S-2)],
  ['var(--UEP)',T.f3_t,T.f3(uep.top100,uep.top20,fM(uep.schnitt))],
  ['var(--300)',T.f4_t,T.f4(fM(a300.schnitt),a300.anfuehrer,fM(a300.kraft_anfuehrer))],
  ['var(--ATA)',T.f5_t(S.inaktiv_anzahl),T.f5(S.inaktiv_anzahl,fM(S.inaktiv_summe),fM(S.inaktiv_schnitt),S.inaktiv_fremd)],
  ['var(--oth)',T.f6_t,T.f6]];
 $('#finds').innerHTML=f.map(([c,h,t])=>`<li><span class="dot" style="background:${c}"></span><b>${esc(h)}</b><p>${esc(dd(t))}</p></li>`).join('');
 const mx=D.alliances[0].kraft;
 $('#albars').innerHTML=D.alliances.map(a=>`<div class="bar"><span><b>${esc(a.tag)}</b> <span class="muted">${esc(a.name)}</span></span><div class="tr"><div style="width:${(a.kraft/mx*100).toFixed(1)}%;background:${a.koalition?acol(a.tag):'var(--oth)'}"></div></div><span class="v num">${esc(fB(a.kraft))}</span></div>`).join('');
 ovmap();
}
function ovmap(){
 const svg=$('#ovmap');
 svg.setAttribute('viewBox','-12 -12 604 468');
 const dia='290,0 580,222 290,444 0,222';
 let h=`<defs><clipPath id="dclip"><polygon points="${dia}"/></clipPath></defs><polygon points="${dia}" fill="var(--field)"/><g clip-path="url(#dclip)">`;
 for(let k=-580;k<=580;k+=48)h+=`<line x1="${k}" y1="0" x2="${k+580}" y2="444" stroke="var(--line)" stroke-width="1"/><line x1="${k+580}" y1="0" x2="${k}" y2="444" stroke="var(--line)" stroke-width="1"/>`;
 h+=`</g><polygon points="${dia}" fill="none" stroke="var(--olive)" stroke-width="2"/>`;
 h+=`<text x="290" y="404" font-size="22" font-weight="600" text-anchor="middle" fill="var(--mut)">#${esc(S.koenigreich)}</text>`;
 const tx=(x,y,t,size,anc)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="${anc}" fill="var(--ink)" paint-order="stroke" stroke="var(--field)" stroke-width="6" stroke-linejoin="round" pointer-events="none">${esc(t)}</text>`;
 const ln=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--ink)" stroke-width="1.5" pointer-events="none"/>`;
 const c0=D.castle;
 const call={RiP:[208,112,'end'],UEP:[372,120,'start'],SHP:[432,196,'start'],ATA:[404,304,'start']};
 h+=ln(c0.x,c0.y,212,292)+tx(206,300,T.map_castle,22,'end');
 D.clusters.forEach(c=>{const [x,y,an]=call[c.tag];h+=ln(c.x,c.y,an==='end'?x+4:x-4,y-8)+tx(x,y,c.tag,28,an)});
 h+=`<g data-i="b" style="cursor:pointer"><circle cx="${c0.x}" cy="${c0.y}" r="24" fill="transparent"/><rect x="${c0.x-13}" y="${c0.y-13}" width="26" height="26" transform="rotate(45 ${c0.x} ${c0.y})" fill="var(--ink)"/><path d="M${c0.x-8} ${c0.y+5}h16v-10l-4 3-4-4.5-4 4.5-4-3z" fill="var(--bg)"/></g>`;
 D.clusters.forEach((c,i)=>{h+=`<g data-i="${i}" style="cursor:pointer"><circle cx="${c.x}" cy="${c.y}" r="20" fill="transparent"/><circle cx="${c.x}" cy="${c.y}" r="11" fill="${acol(c.tag)}" stroke="var(--panel)" stroke-width="3"/></g>`});
 svg.innerHTML=h;
 const info=$('#ovinfo');info.textContent=T.map_tap;
 svg.onclick=e=>{const g=e.target.closest('[data-i]');if(!g)return;
  if(g.dataset.i==='b'){info.textContent=T.map_castle_info(S.koenig);return}
  const c=D.clusters[+g.dataset.i],a=A[c.tag];info.textContent=dd(T.map_cl_info(c.tag,a.name,a.mitglieder,fB(a.kraft),c.eigene))};
 $('#mleg').innerHTML=D.clusters.map(c=>{const a=A[c.tag];return `<li><i style="background:${acol(c.tag)}"></i><span><b>${esc(c.tag)}</b> ${esc(a.name)}<br><span>${esc(fB(a.kraft))} · ${esc(T.map_members(a.mitglieder))}</span></span></li>`}).join('');
}

/* ---------- alliances ---------- */
function strip(){
 const svg=$('#strip'),W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
 const Lm=W<520?44:64,R=16,Tp=24,B=30,rh=(H-Tp-B)/KO.length,mx=760;
 const x=v=>Lm+(W-Lm-R)*Math.min(v,mx)/mx;
 let h='';
 (W<520?[0,200,400,600]:[0,100,200,300,400,500,600,700]).forEach(t=>{h+=`<line x1="${x(t)}" x2="${x(t)}" y1="${Tp}" y2="${H-B}" stroke="var(--line)"/><text x="${x(t)}" y="${H-B+17}" font-size="12" text-anchor="middle" fill="var(--mut)">${t}</text>`});
 h+=`<text x="${W-R}" y="${Tp-8}" font-size="12" text-anchor="end" fill="var(--mut)">${esc(T.axis)}</text>`;
 KO.forEach((t,ri)=>{const cy=Tp+rh*ri+rh/2;
  h+=`<text x="4" y="${cy+5}" font-size="15" font-weight="700" fill="${acol(t)}">${t}</text>`;
  P.filter(p=>p.allianz===t).forEach((p,i)=>{const j=((i*37)%13)/12-.5;h+=`<circle cx="${x(p.kraft).toFixed(1)}" cy="${(cy+j*rh*.62).toFixed(1)}" r="${W<520?3:3.6}" fill="${TC[p.bedrohung]}" fill-opacity=".85"/>`});
  const md=A[t].median;h+=`<line x1="${x(md)}" x2="${x(md)}" y1="${cy-rh*.42}" y2="${cy+rh*.42}" stroke="var(--ink)" stroke-width="2"/>`;
 });
 svg.innerHTML=h;
}
new ResizeObserver(strip).observe($('#strip'));
function alliances(){
 const a300=A['300'],uep=A.UEP;
 $('#allead').textContent=dd(T.al_lead(fM(a300.schnitt),fM(uep.schnitt)));
 $('#tierleg').innerHTML=Object.keys(TC).map(t=>`<span><i style="background:${TC[t]}"></i>${t} · ${esc(T.tier[t])}</span>`).join('');
 const lv=[['tg5','TG5','#3d4a35'],['tg4','TG4','#5d7050'],['tg3','TG3','#86996f'],['tg2','TG2','#b0bd94'],['tg1','TG1','#d3d9bf'],['tc30',T.lv_tc30,'#c9a27a'],['tc_unter30',T.lv_below30,'#9b6a4a'],['stufe_unbekannt',T.lv_unknown,'#888']];
 $('#dossiers').innerHTML=KO.map(t=>{const a=A[t],secs=D.sections.filter(s=>s.allianz===t),tot=lv.reduce((s,[k])=>s+(a[k]||0),0);
  return `<article class="card"><h3><span class="chip" style="background:${acol(t)}">${esc(t)}</span>${esc(a.name)}<span class="muted" style="font-size:16px">${esc(T.d_rank(a.rang))}</span></h3>
  <div class="mini"><div><b>${esc(fB(a.kraft))}</b>${esc(T.d_power)}</div><div><b>${a.mitglieder}/100</b>${esc(T.d_members)}</div><div><b>${esc(fM(a.schnitt))}</b>${esc(T.d_avg)}</div><div><b>${esc(fM(a.median))}</b>${esc(T.d_median)}</div><div><b>${a.top100}</b>${esc(T.d_top100)}</div><div><b>${a.ab300}</b>${esc(T.d_300)}</div></div>
  <p><b>${esc(T.d_leader)}</b> ${esc(a.anfuehrer)} (${esc(fM(a.kraft_anfuehrer))}) · <b>${esc(T.d_strongest)}</b> ${esc(a.staerkster)} (${esc(fM(a.staerkster_kraft))})</p>
  <p class="muted" style="margin-top:10px">${esc(T.d_badges)}</p>
  <div class="stack">${lv.map(([k,,c])=>a[k]?`<div style="width:${(a[k]/tot*100).toFixed(1)}%;background:${c}"></div>`:'').join('')}</div>
  <div class="sl">${lv.filter(([k])=>a[k]).map(([k,l,c])=>`<span><i style="background:${c}"></i>${esc(l)}: ${a[k]}</span>`).join('')}</div>
  <table style="margin-top:12px"><thead><tr><th>${esc(T.d_th[0])}</th><th>${esc(T.d_th[1])}</th><th class="n">${esc(T.d_th[2])}</th><th class="n">${esc(T.d_th[3])}</th></tr></thead><tbody>
  ${secs.map(s=>`<tr><td>${esc(s.r)}</td><td>${esc(sec(s.sektion))}</td><td class="n">${s.anzahl}</td><td class="n">${esc(fM(s.schnitt))}</td></tr>`).join('')}</tbody></table>
  <p><b>${esc(T.d_assess)}</b> ${esc(T.assess[t])}</p>
  <p class="muted">${esc(T.desc[t])} ${esc(T.d_join)} ${esc(T.join[t])}</p></article>`}).join('');
 $('#others').innerHTML=D.alliances.filter(a=>!a.koalition).map(a=>`<li><b>${esc(a.tag)}</b> ${esc(a.name)} <span class="muted">· ${esc(T.d_rank(a.rang))} · ${esc(fB(a.kraft))}</span><br><span class="muted">${esc(T.assess[a.tag])} ${esc(T.desc._other)}</span></li>`).join('');
 strip();
}

/* ---------- players ---------- */
let fA='all',fT=new Set(),open=null;
function filters(){
 $('#fal').innerHTML=['all',...KO,'—'].map(t=>`<button type="button" data-a="${esc(t)}" aria-pressed="${t===fA}">${esc(t==='all'?T.all:t==='—'?T.noal_f:t)}</button>`).join('');
 $('#ftier').innerHTML=Object.keys(TC).map(t=>`<button type="button" data-t="${t}" aria-pressed="${fT.has(t)}"><span class="tb" style="background:${TC[t]};width:20px;height:20px;font-size:13px;margin-right:6px">${t}</span>${esc(T.tier[t])}</button>`).join('');
}
function pdet(p){
 const rows=[[T.pd_power,p.kraft_exakt?fX(p.kraft_exakt):fM(p.kraft)+' '+T.pd_card],[T.pd_top100,p.top100?T.pd_rank(p.top100):T.pd_not100],
  [T.pd_alliance,p.allianz==='—'?T.pd_noal:`${p.allianz} ${A[p.allianz]?A[p.allianz].name:''}`],[T.pd_rs,`${p.r} · ${sec(p.sektion)}`],[T.pd_level,p.stufe||T.pd_unknown],
  [T.pd_map,p.cluster?T.pd_cluster(p.cluster):T.pd_notloc],[T.pd_notes,notes(p)||'–'],[T.pd_source,p.quelle]];
 return `<div class="pd"><dl>${rows.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>`;
}
function plist(){
 const q=$('#q').value.trim().toLowerCase(),so=$('#sort').value;
 let r=P.filter(p=>(fA==='all'||p.allianz===fA)&&(!fT.size||fT.has(p.bedrohung))&&(!q||p.name.toLowerCase().includes(q)));
 if(so==='t')r=r.slice().sort((a,b)=>b.stufe_sort-a.stufe_sort||b.kraft-a.kraft);
 if(so==='n')r=r.slice().sort((a,b)=>a.name.localeCompare(b.name,T._loc));
 $('#count').textContent=T.count(r.length,P.length);
 $('#plist').innerHTML=r.map(p=>{const i=P.indexOf(p);return `<button type="button" class="pr" data-i="${i}" aria-expanded="${open===i}"><span class="p">${p.pos}</span><span class="nm"><small style="color:${acol(p.allianz)}">${esc(tagTxt(p.allianz))}</small>${esc(p.name)}</span><span class="k num">${esc(fM(p.kraft))}</span><span class="s">${esc(p.stufe||'–')}</span><span class="tb" style="background:${TC[p.bedrohung]}">${p.bedrohung}</span></button>${open===i?pdet(p):''}`}).join('')||`<p style="padding:14px">${esc(T.none)}</p>`;
}
$('#fal').onclick=e=>{const b=e.target.closest('button');if(!b)return;fA=b.dataset.a;open=null;filters();plist()};
$('#ftier').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;fT.has(t)?fT.delete(t):fT.add(t);open=null;filters();plist()};
$('#q').oninput=()=>{open=null;plist()};$('#sort').onchange=plist;
$('#plist').onclick=e=>{const b=e.target.closest('.pr');if(!b)return;const i=+b.dataset.i;open=open===i?null:i;plist()};

function ptab(){
 $('#ptab').innerHTML=`<caption style="text-align:left;color:var(--mut);padding-bottom:6px">${esc(T.pr_count(P.length))}</caption><thead><tr>${T.pr_th.map((t,i)=>`<th${i===0||i===3?' class="n"':''}>${esc(t)}</th>`).join('')}</tr></thead><tbody>${P.map(p=>`<tr><td class="n">${p.pos}</td><td>${esc(p.name)}</td><td>${esc(tagTxt(p.allianz))}</td><td class="n">${esc(fM(p.kraft))}</td><td>${esc(p.stufe||'–')}</td><td>${esc(p.r)}</td><td>${p.bedrohung}</td></tr>`).join('')}</tbody>`;
}

/* ---------- targets ---------- */
function targets(){
 const a300=A['300'],farms=P.filter(p=>p.kraft<25),noal=P.filter(p=>p.allianz==='—'),inact=P.filter(p=>p.allianz==='ATA'&&p.sektion==='Inactive');
 const oth=D.alliances.filter(a=>!a.koalition),t300=P.filter(p=>p.allianz==='300').slice(0,3),sT=P.filter(p=>p.bedrohung==='S');
 const weak=[
  ['300 SPARTANS',T.w1_f(fM(a300.schnitt)),T.w1(a300.unter50,a300.tc30+a300.tc_unter30,a300.anfuehrer,fM(a300.kraft_anfuehrer),t300.map(p=>p.name+' '+fM(p.kraft)).join(', '))],
  [T.w2_t,fM(S.inaktiv_summe),T.w2(S.inaktiv_anzahl,fM(S.inaktiv_schnitt),inact.map(p=>p.name).join(', '),S.inaktiv_fremd)],
  [T.w3_t,String(noal.length),T.w3(noal.map(p=>T.w3_item(p.name,fM(p.kraft),p.top100)).join(T.and))],
  [T.w4_t,fB(oth.reduce((s,a)=>s+a.kraft,0)),T.w4(oth.map(a=>a.tag+' '+fB(a.kraft)).join(', '))],
  [T.w5_t,String(farms.length),T.w5(farms.map(p=>p.name+' ('+p.allianz+')').join(', '))]];
 $('#weak').innerHTML=weak.map(([h,f,t])=>`<div class="z"><h3>${esc(h)}</h3><div class="f">${esc(f)}</div><p>${esc(dd(t))}</p></div>`).join('');
 const king=P.find(p=>p.name===S.koenig);
 const danger=[
  [T.d1_t,String(sT.length),T.d1(sT.map(p=>`${p.name} (${p.allianz}, ${fM(p.kraft)})`).join(', '))],
  [T.d2_t,fB(P.filter(p=>p.allianz==='UEP'&&p.r==='R4').reduce((s,p)=>s+p.kraft,0)*1e6),T.d2],
  [T.d3_t,`[${S.koenig_allianz}] ${S.koenig}`,T.d3(S.koenig,fM(king.kraft))]];
 $('#danger').innerHTML=danger.map(([h,f,t])=>`<div class="z warn"><h3>${esc(h)}</h3><div class="f">${esc(f)}</div><p>${esc(dd(t))}</p></div>`).join('');
}

/* ---------- data ---------- */
function data(){
 $('#dlead').textContent=T.da_lead(S.spieler_erfasst,S.spieler_karte);
 const li=a=>a.map(t=>`<li>${esc(t)}</li>`).join('');
 $('#din').innerHTML=li(T.da_in);$('#dgap').innerHTML=li(T.da_gap(S.spieler_erfasst-S.spieler_karte));$('#dneed').innerHTML=li(T.da_need);
 $('#terms').innerHTML=T.terms_l.map(([b,t])=>`<li><b>${esc(b)}</b>: ${esc(t)}</li>`).join('');
}

/* ---------- render + tabs ---------- */
function render(){statics();overview();alliances();filters();plist();ptab();targets();data()}
const secs=[...document.querySelectorAll('main>section')];
function show(id){
 if(!secs.some(s=>s.id===id))id='overview';
 secs.forEach(s=>s.hidden=s.id!==id);
 document.querySelectorAll('#nav a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+id?'page':'false'));
 if(id==='alliances')strip();
}
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
window.addEventListener('beforeprint',()=>{secs.forEach(s=>s.hidden=false);document.querySelectorAll('details').forEach(d=>d.open=true);strip()});
window.addEventListener('afterprint',()=>{show(location.hash.slice(1));strip()});
render();
show(location.hash.slice(1));
}
