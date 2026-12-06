/* Gegnerbericht – Darstellung. Daten: data.js, Texte: i18n.js */
{
const D=window.REPORT_DATA, L=window.I18N;
const LANGS=['en','de','ko','es','nl','pt','ar'];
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
if($('#lockbtn'))$('#lockbtn').onclick=()=>{try{localStorage.removeItem('kvk-pw');sessionStorage.removeItem('kvk-pw')}catch(e){}location.reload()};
function setLang(l){
 lang=LANGS.includes(l)?l:'en';T=L[lang];
 try{localStorage.setItem('kvk-lang',lang)}catch(e){}
 try{const u=new URL(location.href);if(lang==='en')u.searchParams.delete('lang');else u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch(e){}
 render();
}

/* ---------- static texts ---------- */
function statics(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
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
if($('#strip'))new ResizeObserver(strip).observe($('#strip'));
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

/* ---------- battle plan ---------- */
const PL=D.plan;
const FC=['#8c2f39','#b5543c','#c08a2e','#5f7a3a','#3d6f78'];
const PI=Object.fromEntries(P.map(p=>[p.name,p]));
const hm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const t0=PL?(+PL.start.slice(0,2))*60+(+PL.start.slice(3,5)):0;
function loc(m){const d=new Date();d.setUTCHours(Math.floor(m/60)%24,m%60,0,0);return d.toLocaleTimeString(T._loc,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}
function planCalc(){
 const att=PL.participants.map(n=>PI[n]||{name:n,kraft:0,allianz:'?',stufe:''}).sort((a,b)=>b.kraft-a.kraft);
 return PL.targets.map((t,wi)=>{
  const cities=t.members.slice().sort((a,b)=>b.power-a.power);
  const need=c=>c.power>=20?3:c.power>=8?2:1;
  const slots=[];for(let r=1;r<=3;r++)cities.forEach(c=>{if(need(c)>=r)slots.push(c)});
  for(let i=0;slots.length<att.length&&i<cities.length*4;i++)slots.push(cities[i%cities.length]); // alle sind dabei: Rest verstärkt die stärksten Städte
  const load=new Map(att.map(a=>[a.name,0])),asg=new Map(cities.map(c=>[c.name,[]]));
  let k=0;
  for(const c of slots){let tries=0;
   while(tries<att.length&&load.get(att[k%att.length].name)>=PL.marches){k++;tries++}
   if(tries>=att.length)break;
   const a=att[k%att.length];asg.get(c.name).push(a);load.set(a.name,load.get(a.name)+1);k++;
  }
  const used=[...load.values()].filter(v=>v>0).length;
  return {i:wi,t,from:t0+wi*PL.minutes,to:t0+(wi+1)*PL.minutes,cities,asg,used,open:cities.filter(c=>!asg.get(c.name).length),
   power:cities.reduce((s,c)=>s+c.power,0),color:FC[wi%FC.length]};
 });
}
let W=[];
function gantt(){
 const svg=$('#gantt');if(!svg||!PL)return;const Wd=svg.clientWidth,H=svg.clientHeight;if(!Wd)return;
 const a=t0-PL.prep,b=t0+PL.targets.length*PL.minutes+5,Lm=24,R=24,x=m=>Lm+(Wd-Lm-R)*(m-a)/(b-a),y0=30,bh=Math.min(56,H-70);
 let h='';
 for(let m=a;m<=b;m+=5){const big=(m-t0)%10===0||Wd>=560;h+=`<line x1="${x(m)}" x2="${x(m)}" y1="${y0-6}" y2="${y0+bh+6}" stroke="var(--line)"/>`+(big?`<text x="${x(m)}" y="${y0+bh+24}" font-size="12" text-anchor="middle" fill="var(--mut)">${hm(m)}</text>`:'')}
 h+=`<rect x="${x(a)}" y="${y0}" width="${x(t0)-x(a)}" height="${bh}" fill="var(--field)" stroke="var(--line)"/><text x="${(x(a)+x(t0))/2}" y="${y0+bh/2+5}" font-size="13" text-anchor="middle" fill="var(--mut)">${esc(T.bp_prep)}</text>`;
 W.forEach(w=>{const x1=x(w.from),x2=x(w.to);h+=`<rect x="${x1+1}" y="${y0}" width="${x2-x1-2}" height="${bh}" rx="4" fill="${w.color}"/>`;
  if(x2-x1>34)h+=`<text x="${(x1+x2)/2}" y="${y0+bh/2+6}" font-size="${x2-x1>60?16:13}" font-weight="700" text-anchor="middle" fill="#fff">${esc(w.t.tag)}</text>`});
 h+=`<text x="${x(t0)}" y="${y0-12}" font-size="12" font-weight="700" text-anchor="middle" fill="var(--red)">${hm(t0)} UTC</text>`;
 svg.innerHTML=h;
}
if($('#gantt'))new ResizeObserver(gantt).observe($('#gantt'));
function plan(){
 if(!PL||!$('#plan')){const a=$('#nav a[href="#plan"]');if(a)a.hidden=true;return}
 W=planCalc();
 const end=t0+PL.targets.length*PL.minutes,n=PL.participants.length,nc=W.reduce((s,w)=>s+w.cities.length,0);
 $('#bplead').textContent=T.bp_lead(PL.start,PL.minutes,n);
 $('#bpex').hidden=!PL.example;
 const kp=[[hm(t0),T.bp_k_start+' (UTC)',T.bp_k_local(loc(t0))],[hm(end),T.bp_k_end+' (UTC)',T.bp_k_local(loc(end))],[String(n),T.bp_k_part,PL.example?T.bp_k_part_ex:T.bp_k_part_poll],[String(nc),T.bp_k_cities,T.bp_k_cities_sub(W.length)]];
 $('#bpk').innerHTML=kp.map(([v,l,s])=>`<div class="kpi"><b>${esc(v)}</b><span>${esc(l)}<br>${esc(s)}</span></div>`).join('');
 $('#gantt').setAttribute('aria-label',T.bp_gantt_aria);
 const tm=m=>`<div class="tm"><b>${hm(m)}</b><span>${esc(T.bp_k_local(loc(m)))}</span></div>`;
 let h=`<li class="wave soft">${tm(t0-PL.prep)}<div><h4>${esc(T.bp_prep)}</h4><p>${esc(T.bp_prep_t)}</p></div></li>`;
 h+=W.map(w=>`<li class="wave" style="--wc:${w.color}">${tm(w.from)}<div><h4>${esc(T.bp_wave(w.i+1))} · ${esc(w.t.tag)}${w.t.name?' '+esc(w.t.name):''}</h4><p>${esc(T.bp_wave_sub(w.cities.length,fM(w.power),w.used))}</p>
  <details><summary>${esc(T.bp_show)}</summary><div class="tw"><table><thead><tr><th>${esc(T.bp_th[0])}</th><th class="n">${esc(T.bp_th[1])}</th><th>${esc(T.bp_th[2])}</th><th>${esc(T.bp_th[3])}</th></tr></thead><tbody>
  ${w.cities.map(c=>`<tr><td>${esc(c.name)}</td><td class="n">${esc(fM(c.power))}</td><td>${esc(c.level)}</td><td class="at">${w.asg.get(c.name).map(a=>esc(a.name)).join(', ')||'–'}</td></tr>`).join('')}</tbody></table></div></details>
  ${w.open.length?`<p class="open">${esc(T.bp_open(w.open.length))}</p>`:''}</div></li>`).join('');
 h+=`<li class="wave soft">${tm(end)}<div><h4>${esc(T.bp_done)}</h4></div></li>`;
 $('#waves').innerHTML=h;
 let me='';try{me=localStorage.getItem('kvk-me')||''}catch(e){}
 const names=PL.participants.slice().sort((a,b)=>a.localeCompare(b,T._loc));
 $('#mesel').innerHTML=`<option value="">${esc(T.bp_me_pick)}</option>`+names.map(nm=>`<option value="${esc(nm)}">${esc(nm)}</option>`).join('');
 $('#mesel').value=names.includes(me)?me:'';
 orders();
 const by={};PL.participants.forEach(nm=>{const a=(PI[nm]||{}).allianz||'?';(by[a]=by[a]||[]).push(nm)});
 $('#parth').textContent=T.bp_part_h3(n);
 $('#parts').innerHTML=Object.keys(by).sort((a,b)=>by[b].length-by[a].length).map(a=>`<li><b style="color:${acol(a)}">${esc(a)}</b>${by[a].map(esc).join(', ')}</li>`).join('');
 $('#bphow').innerHTML=T.bp_how.map(t=>`<li>${esc(t)}</li>`).join('');
 gantt();
}
function orders(){
 if(!$('#mesel'))return;const nm=$('#mesel').value,out=$('#meout');
 if(!nm){out.innerHTML='';return}
 const rows=W.map(w=>{const mine=w.cities.filter(c=>w.asg.get(c.name).some(a=>a.name===nm)).map(c=>c.name);return `<tr><td class="n">${hm(w.from)}</td><td class="n">${esc(loc(w.from))}</td><td><b style="color:${w.color}">${esc(w.t.tag)}</b></td><td>${mine.length?mine.map(esc).join(' + '):'–'}</td></tr>`});
 out.innerHTML=`<table><thead><tr>${T.bp_me_th.map((t,i)=>`<th${i<2?' class="n"':''}>${esc(t)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
}
if($('#mesel'))$('#mesel').onchange=()=>{try{localStorage.setItem('kvk-me',$('#mesel').value)}catch(e){}orders()};

/* ---------- render + tabs ---------- */
function render(){statics();overview();plan();alliances();filters();plist();ptab();targets();data()}
const secs=[...document.querySelectorAll('main>section')];
function show(id){
 if(!secs.some(s=>s.id===id))id='overview';
 secs.forEach(s=>s.hidden=s.id!==id);
 document.querySelectorAll('#nav a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+id?'page':'false'));
 if(id==='alliances')strip();
 if(id==='plan')gantt();
}
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
window.addEventListener('beforeprint',()=>{secs.forEach(s=>s.hidden=false);document.querySelectorAll('details').forEach(d=>d.open=true);strip();gantt()});
window.addEventListener('afterprint',()=>{show(location.hash.slice(1));strip()});
render();
show(location.hash.slice(1));
}
