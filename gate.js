/* Passwortsperre: entschlüsselt data.enc.js im Browser (AES-256-GCM, PBKDF2-SHA256) und startet danach app.js. */
(function(){
 var G={
  en:{t:'Protected report',p:'Password',o:'Open',r:'Remember on this device',w:'Wrong password.',c:'Checking…',l:'Language',s:'Show',h:'Hide',x:'This browser cannot open the report. Please use a current browser.'},
  de:{t:'Geschützter Bericht',p:'Passwort',o:'Öffnen',r:'Auf diesem Gerät merken',w:'Falsches Passwort.',c:'Wird geprüft …',l:'Sprache',s:'Zeigen',h:'Verbergen',x:'Dieser Browser kann den Bericht nicht öffnen. Bitte einen aktuellen Browser verwenden.'},
  ko:{t:'보호된 보고서',p:'비밀번호',o:'열기',r:'이 기기에서 기억하기',w:'비밀번호가 틀렸습니다.',c:'확인 중…',l:'언어',s:'보기',h:'숨기기',x:'이 브라우저에서는 보고서를 열 수 없습니다. 최신 브라우저를 사용하세요.'},
  es:{t:'Informe protegido',p:'Contraseña',o:'Abrir',r:'Recordar en este dispositivo',w:'Contraseña incorrecta.',c:'Comprobando…',l:'Idioma',s:'Mostrar',h:'Ocultar',x:'Este navegador no puede abrir el informe. Usa un navegador actualizado.'},
  nl:{t:'Beveiligd rapport',p:'Wachtwoord',o:'Openen',r:'Onthouden op dit apparaat',w:'Onjuist wachtwoord.',c:'Controleren…',l:'Taal',s:'Tonen',h:'Verbergen',x:'Deze browser kan het rapport niet openen. Gebruik een actuele browser.'},
  ar:{t:'تقرير محمي',p:'كلمة المرور',o:'فتح',r:'تذكرني على هذا الجهاز',w:'كلمة المرور غير صحيحة.',c:'جارٍ التحقق…',l:'اللغة',s:'إظهار',h:'إخفاء',x:'لا يمكن لهذا المتصفح فتح التقرير. يُرجى استخدام متصفح حديث.'},
  pt:{t:'Relatório protegido',p:'Senha',o:'Abrir',r:'Lembrar neste dispositivo',w:'Senha incorreta.',c:'Verificando…',l:'Idioma',s:'Mostrar',h:'Ocultar',x:'Este navegador não consegue abrir o relatório. Use um navegador atualizado.'}
 };
 var NAMES={en:'English',de:'Deutsch',ko:'한국어',es:'Español',nl:'Nederlands',pt:'Português',ar:'العربية'};
 var KEY='kvk-pw';
 var V='';try{V=new URL(document.currentScript.src).searchParams.get('v')||''}catch(e){}
 function $(id){return document.getElementById(id)}
 function store(k,v,local){try{(local?localStorage:sessionStorage).setItem(k,v)}catch(e){}}
 function read(k){try{return sessionStorage.getItem(k)||localStorage.getItem(k)}catch(e){return null}}
 function forget(){try{sessionStorage.removeItem(KEY);localStorage.removeItem(KEY)}catch(e){}}

 var lang='en';
 try{var q=new URLSearchParams(location.search).get('lang');if(G[q])lang=q;else{var s=localStorage.getItem('kvk-lang');if(G[s])lang=s}}catch(e){}
 var shown=false;
 function texts(){
  var g=G[lang];document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title=g.t;
  $('g_t').textContent=g.t;$('g_p').textContent=g.p;$('gopen').textContent=g.o;$('g_r').textContent=g.r;$('g_l').textContent=g.l;
  $('gshow').textContent=shown?g.h:g.s;$('glang').value=lang;
 }
 $('glang').innerHTML=Object.keys(NAMES).map(function(l){return '<option value="'+l+'">'+NAMES[l]+'</option>'}).join('');
 $('glang').onchange=function(){
  lang=this.value;try{localStorage.setItem('kvk-lang',lang)}catch(e){}
  try{var u=new URL(location.href);if(lang==='en')u.searchParams.delete('lang');else u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch(e){}
  texts();
 };
 $('gshow').onclick=function(){shown=!shown;$('gpw').type=shown?'text':'password';texts();$('gpw').focus()};
 texts();

 function b64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
 async function decrypt(pw){
  var E=window.ENC,enc=new TextEncoder();
  var base=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']);
  var key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(E.salt),iterations:E.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
  var pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(E.iv)},key,b64(E.ct));
  return new TextDecoder().decode(pt);
 }
 function start(src){
  var s=document.createElement('script');s.textContent=src;document.head.appendChild(s);
  var a=document.createElement('script');a.src='app.js'+(V?'?v='+V:'');
  a.onload=function(){document.body.classList.remove('locked');var g=$('gate');if(g)g.remove();window.scrollTo(0,0)};
  document.body.appendChild(a);
 }
 async function tryOpen(pw,remember,silent){
  var msg=$('gmsg'),btn=$('gopen');
  if(!window.crypto||!crypto.subtle){msg.textContent=G[lang].x;return}
  btn.disabled=true;msg.className='gmsg wait';msg.textContent=G[lang].c;
  try{
   var src=await decrypt(pw);
   forget();store(KEY,pw,remember);
   start(src);
  }catch(e){
   forget();btn.disabled=false;
   msg.className='gmsg';msg.textContent=silent?'':G[lang].w;
   if(!silent){$('gpw').select()}
  }
 }
 $('gform').onsubmit=function(e){e.preventDefault();var pw=$('gpw').value;if(pw)tryOpen(pw,$('grem').checked,false)};
 var saved=read(KEY);
 if(saved){try{$('grem').checked=!!localStorage.getItem(KEY)}catch(e){}tryOpen(saved,$('grem').checked,true)}
 else $('gpw').focus();
})();
