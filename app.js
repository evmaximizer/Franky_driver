(function(){
'use strict';
var T=window.TESTI,CITTA=window.LUOGHI.citta,POSTI=window.LUOGHI.posti,LINGUE=['en','it','es'];
var $=function(i){return document.getElementById(i)},tutti=function(s,f){Array.prototype.forEach.call(document.querySelectorAll(s),f)};
var par=new URLSearchParams(location.search),anteprima=par.has('anteprima')&&window.parent!==window; /* il riquadro «Anteprima» di Francesco: non salva niente */
function memoria(k,v){if(v!==undefined&&anteprima)return null;try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function scorda(k){try{localStorage.removeItem(k)}catch(e){}}

/* ---------- lingua: link con ?l=, poi scelta fatta, poi lingua del telefono ---------- */
var L=0;
(function(){
  var l=par.get('l');
  if(LINGUE.indexOf(l)>=0)memoria('lingua',l);
  else{
    l=memoria('lingua');
    if(LINGUE.indexOf(l)<0)l=par.get('app');
    if(LINGUE.indexOf(l)<0){
      l=null;(navigator.languages||[navigator.language||'en']).some(function(x){x=String(x).slice(0,2).toLowerCase();if(LINGUE.indexOf(x)>=0){l=x;return true}});
    }
  }
  L=Math.max(0,LINGUE.indexOf(l));
})();
function t(k){return T[k][L]}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}

function wa(k){return 'https://wa.me/393917984633?text='+encodeURIComponent(t(k))}

function scritte(){
  document.documentElement.lang=LINGUE[L];
  tutti('[data-t]',function(e){e.textContent=t(e.dataset.t)});
  tutti('[data-ta]',function(e){e.setAttribute('aria-label',t(e.dataset.ta))});
  tutti('[data-lingua]',function(b){b.setAttribute('aria-pressed',b.dataset.lingua===LINGUE[L])});
  tutti('[data-wa]',function(a){a.href=wa(a.dataset.wa||'wa')});
  $('manifest').href='manifest-'+LINGUE[L]+'.webmanifest';
  stato();griglia();mancia();giornata();
}

/* ---------- disegni per i luoghi senza foto ---------- */
var DIS={
tortura:'M56 50H104V86H56ZM66 50V36a14 14 0 0 1 28 0V50M76 64a4 4 0 1 1 8 0a4 4 0 0 1-2 3.500L84 77H76L78 67.500A4 4 0 0 1 76 64M56 68C46 68 46 78 36 78M30 73a6 5 0 1 0 12 0a6 5 0 1 0-12 0M18 79a6 5 0 1 0 12 0a6 5 0 1 0-12 0M104 68C114 68 114 78 124 78M118 73a6 5 0 1 0 12 0a6 5 0 1 0-12 0M130 79a6 5 0 1 0 12 0a6 5 0 1 0-12 0',
gelato:'M62 50L80 94L98 50M60 50H100M68 64L88 50M74 79L98 52M92 64L72 50M86 79L62 52M60 50a14 14 0 0 1 8-25a15 15 0 0 1 26 2a13 13 0 0 1 6 23M68 25C70 34 78 38 86 34',
illusioni:'M109.7 79.7L50.3 79.7L50.3 20.3L109.7 20.3ZM101.6 79.7L50.3 71.6L58.4 20.3L109.7 28.4ZM94.6 78.6L51.4 64.6L65.4 21.4L108.6 35.4ZM88.7 76.7L53.3 58.7L71.3 23.3L106.7 41.3ZM83.8 74.2L55.8 53.8L76.2 25.8L104.2 46.2ZM80.0 71.4L58.6 50.0L80.0 28.6L101.4 50.0ZM77.1 68.5L61.5 47.1L82.9 31.5L98.5 52.9ZM74.9 65.6L64.4 44.9L85.1 34.4L95.6 55.1ZM73.5 62.7L67.3 43.5L86.5 37.3L92.7 56.5ZM72.7 60.1L69.9 42.7L87.3 39.9L90.1 57.3ZM72.3 57.7L72.3 42.3L87.7 42.3L87.7 57.7Z',
tordelli:'M38 52A18 18 0 0 1 74 52ZM39.4 45.1L43.1 46.6M43.3 39.3L46.1 42.1M49.1 35.4L50.6 39.1M56.0 34.0L56.0 38.0M62.9 35.4L61.4 39.1M68.7 39.3L65.9 42.1M72.6 45.1L68.9 46.6M47.9 49a8.1 7.56 0 0 1 16.2 0M82 48A18 18 0 0 1 118 48ZM83.4 41.1L87.1 42.6M87.3 35.3L90.1 38.1M93.1 31.4L94.6 35.1M100.0 30.0L100.0 34.0M106.9 31.4L105.4 35.1M112.7 35.3L109.9 38.1M116.6 41.1L112.9 42.6M91.9 45a8.1 7.56 0 0 1 16.2 0M60 72A18 18 0 0 1 96 72ZM61.4 65.1L65.1 66.6M65.3 59.3L68.1 62.1M71.1 55.4L72.6 59.1M78.0 54.0L78.0 58.0M84.9 55.4L83.4 59.1M90.7 59.3L87.9 62.1M94.6 65.1L90.9 66.6M69.9 69a8.1 7.56 0 0 1 16.2 0M16 66C22 84 50 92 80 92S138 84 144 66M30 60C22 62 16 64 16 66M130 60C138 62 144 64 144 66M52 96H108'
};
function disegno(k){return DIS[k]?'<svg viewBox="0 0 160 100" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+DIS[k]+'"/></svg>':'<svg viewBox="0 0 160 100" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M80 78S60 63 60 46a20 20 0 0 1 40 0c0 17-20 32-20 32z"/><circle cx="80" cy="46" r="7"/></svg>'}
function immagine(k,alt){var f=POSTI[k].f;return disegno(k)+(f?'<img src="'+indirizzo(k)+'" alt="'+esc(alt||'')+'"'+(f.pos?' style="object-position:'+f.pos+'"':'')+(alt?'':' loading="lazy"')+' decoding="async">':'')}
function indirizzo(k){return 'foto/'+k+'.webp?v='+window.FOTO_V[k]}
document.addEventListener('error',function(e){if(e.target.tagName==='IMG'&&e.target.closest('.dis'))e.target.remove()},true);

/* ---------- luoghi ---------- */
var citta=0;
function cittaDi(k){for(var i=0;i<CITTA.length;i++)if(CITTA[i].posti.indexOf(k)>=0)return i;return 0}
function griglia(){
  $('citta').innerHTML=CITTA.map(function(c,i){return '<button type="button" data-citta="'+i+'" aria-pressed="'+(i===citta)+'">'+c.n[L]+'</button>'}).join('');
  $('griglia').innerHTML=CITTA[citta].posti.map(function(k,i){
    var p=POSTI[k];
    return '<a class="luogo'+(i?'':' prima')+'" href="#luoghi/'+k+'" data-luogo="'+k+'"><span class="dis">'+immagine(k)+'</span><span class="cap"><strong>'+esc(p.n[L])+'</strong><small>'+(p.g?t('cibo'):CITTA[citta].n[L])+'</small>'+(i?'':'<span class="anteprima">'+esc(p.t[L])+'</span>')+'</span></a>'
  }).join('')+'<div class="vino"><svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-vino"/></svg><div><strong>'+t('vino')+'</strong><p>'+t('vino2')+'</p><a class="pill" target="_blank" rel="noopener" href="'+wa('wa_vino')+'">'+t('chiedi')+'</a></div></div>';
  centra();
}
function centra(){var c=$('citta'),b=c.querySelector('[aria-pressed=true]');if(b&&c.clientWidth)c.scrollLeft=b.offsetLeft-(c.clientWidth-b.offsetWidth)/2}
function scheda(k){
  var p=POSTI[k],f=p.f,c=CITTA[cittaDi(k)];
  $('s-dis').innerHTML=immagine(k,f?p.n[L]:'');
  $('s-dove').textContent=c.n[L]+(p.g?' · '+t('cibo'):'');
  $('s-nome').textContent=p.n[L];
  var pieno=Array.isArray(p.p)?p.p[L]:p.p;$('s-pieno').textContent=pieno&&pieno!==p.n[L]?pieno:'';$('s-pieno').hidden=!$('s-pieno').textContent;
  $('s-testo').textContent=p.t[L];$('s-cosa').textContent=t(p.q?'dasapere':'sapevate');$('s-curio').textContent=p.c[L];
  $('s-vai').href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(p.m);
  $('s-sito').hidden=!p.l;if(p.l){$('s-sito').href=p.l[0];$('s-sito').textContent=t('l_'+p.l[1])}
  $('s-cred').innerHTML=f&&f.a?t('foto')+': <a href="'+esc(f.pg)+'" target="_blank" rel="noopener">'+esc(f.a)+'</a>, '+(f.lic?'<a href="'+esc(f.lu)+'" target="_blank" rel="noopener">'+esc(f.lic)+'</a>, '+t('ridotta'):t('pubblico')):'';
  var d=$('scheda');if(!d.open)d.showModal();d.querySelector('.foglio').scrollTop=0;
}

function sposta(h){try{history.replaceState(null,'',h)}catch(e){location.hash=h}}
/* ---------- il programma della giornata ----------
   Arriva dal link di Francesco (#p=…) e resta solo su questo telefono, finché la giornata non è finita.
   #g=… è il link di fine giornata: porta solo la data. Le regole (ore, controlli del link) sono in programma.js.
   Quello che c'è scritto nel link si mostra solo con textContent, mai con innerHTML. */
var P=window.PROGRAMMA,mappa={},chiusa=null,scelta='',attivo=null,tiene=true,primo=true,fatto={};
function carica(){
  if(anteprima||!tiene)return;
  var m=null,c=null;
  try{m=JSON.parse(memoria('programmi'))}catch(e){}
  try{c=JSON.parse(memoria('chiusa'))}catch(e){}
  mappa=m&&typeof m==='object'&&!Array.isArray(m)?m:{};
  chiusa=c&&P.buona(String(c.data))&&isFinite(c.quando)?c:null;
}
function salva(){
  if(anteprima)return;
  var s=JSON.stringify(mappa);
  if(s==='{}'){scorda('programmi')}else memoria('programmi',s);
  if(chiusa)memoria('chiusa',JSON.stringify(chiusa));
  tiene=s==='{}'||memoria('programmi')===s; /* se il telefono non salva, il programma resta almeno nell'indirizzo */
}
function oggi(){return P.roma(Date.now()).data}
/* toglie i programmi finiti e sceglie quello da mostrare: quello del link appena aperto, o il più vicino */
function rivedi(){
  carica();
  var ora=Date.now(),vivi=[],via=false;
  Object.keys(mappa).forEach(function(d){
    var p=P.leggi(mappa[d]),f=p&&p.data===d?P.fase(p,ora):'rotto';
    if((f==='prima'||f==='giornata')&&!(chiusa&&chiusa.data===d&&p.agg<=chiusa.quando)){vivi.push(p);return}
    delete mappa[d];via=true;
    if((f==='grazie'||f==='passata')&&(!chiusa||chiusa.data<d))chiusa={data:d,quando:P.fine(p)};
  });
  if(via)salva();
  vivi.sort(function(a,b){return a.data<b.data?-1:1});
  attivo=vivi.filter(function(p){return p.data===scelta})[0]||vivi[0]||null;
}
/* riceve quello che c'è dopo il # e dice quale vista aprire; un link rotto apre la pagina normale */
function accogli(h){
  var m=/^([pg])=([A-Za-z0-9_-]*)/.exec(h),p,v,g;if(!m)return h;
  carica();
  if(m[1]==='g'){
    g=P.leggiGrazie(m[2]);
    if(g){
      if(!chiusa||chiusa.data<g.data||(chiusa.data===g.data&&chiusa.quando<g.quando))chiusa=g;
      Object.keys(mappa).forEach(function(d){if(d<g.data)delete mappa[d]});
      salva();
    }
    h=g?'grazie':'';sposta(h?'#'+h:location.pathname+location.search);return h;
  }
  p=P.leggi(m[2]);h='';
  if(p){
    v=mappa[p.data]&&P.leggi(mappa[p.data]);if(!v||v.agg<=p.agg)mappa[p.data]=m[2]; /* un link vecchio non copre quello corretto */
    scelta=p.data;salva();rivedi();
    h=attivo&&attivo.data===p.data?'giornata':chiusa&&chiusa.data===oggi()?'grazie':'';
  }
  if(tiene||h!=='giornata')sposta(h?'#'+h:location.pathname+location.search);
  return h;
}
function el(n,c,x){var e=document.createElement(n);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
function icona(i,n){
  var N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),u=document.createElementNS(N,'use');
  s.setAttribute('width',n);s.setAttribute('height',n);s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');u.setAttribute('href','#i-'+i);s.appendChild(u);return s;
}
function quando(m,tag){
  var o=P.ora(m,L),e=el(tag||'time','',o.t);if(o.s)e.appendChild(el('small','ap',' '+o.s));
  e.setAttribute('datetime',('0'+Math.floor(m/60)%24).slice(-2)+':'+('0'+m%60).slice(-2));return e;
}
/* il rientro è l'ora in cui si parte: lo dicono il nome, la freccia «Firenze → Porto di Livorno» e una riga sotto */
function nomeRientro(r){return t(P.porto(r)?'g_rientro_p':P.aero(r)?'g_rientro_a':'g_rientro')}
function notaRientro(r){return t(P.porto(r)?'g_parto_p':P.aero(r)?'g_parto_a':'g_parto')}
function freccia(p){var da=P.daDove(p,L),a=P.cosa(p.tappe[p.tappe.length-1],L);return da?da+' \u2192 '+a:a}
function aggiornato(p,o){
  var a=P.roma(p.agg),q=P.giorni(a.data,o);
  return t('g_agg')+' '+(q<=0?'':q===1?t('g_ieri')+' ':t('g_il')+' '+P.giornoMese(a.data,L)+' ')+(L===2&&Math.floor(a.min/60)===1?'a la':t('g_alle'))+' '+P.oraT(a.min,L);
}
function riquadro(p,ora,o){
  var n=p.tappe.length-1,q=P.giorni(o,p.data),u=P.punto(p,ora),i=0,s,b='',x,g,r;
  if(q>0){s=q===1?t('g_ci_domani'):q<7?t('g_ci')+' '+P.giornoSett(p.data,L):t('g_ci')+(L===1?' il ':' ')+P.giornoMese(p.data,L);b=t('g_ora')}
  else{
    i=u.prossima<0?n:u.prossima;
    s=i===0?t(P.porto(p.tappe[0])?'g_ci_porto':'g_ci_oggi'):i===n?nomeRientro(p.tappe[n]):t('g_prossima');
    b=u.prossima<0?t('g_ora'):P.durata(Math.max(1,Math.ceil((P.istante(p.data,p.tappe[i].o)-ora)/6e4)),L);
  }
  if(gia('riquadro',[p.agg,p.data,L,s,b,i]))return;
  x=$('g-ora');x.textContent='';
  g=el('div','s');g.appendChild(el('span','',s));g.appendChild(el('b','',b));x.appendChild(g);
  g=el('div','g');g.appendChild(quando(p.tappe[i].o));r=el('span');r.appendChild(el('strong','',P.cosa(p.tappe[i],L)));
  s=i===0?p.tappe[0].d.slice(1):i===n?notaRientro(p.tappe[n]):P.sotto(p.tappe[i],L);if(s)r.appendChild(el('small','',s));g.appendChild(r);x.appendChild(g);
  if(i!==n){
    r=el('div','r');r.appendChild(icona(P.porto(p.tappe[n])?'nave':'auto',24));g=el('span','',nomeRientro(p.tappe[n]));
    g.appendChild(el('small','',freccia(p)));
    r.appendChild(g);r.appendChild(quando(p.tappe[n].o,'b'));x.appendChild(r);
  }
}
function linea(p,ora,o){
  var n=p.tappe.length-1,u=o<p.data?-1:P.punto(p,ora).qui,x=$('g-linea');
  if(gia('linea',[p.agg,p.data,L,u]))return;
  x.textContent='';
  p.tappe.forEach(function(a,i){
    var li=el('li',(i<u?'fatta ':'')+(i===u&&i<n?'qui ':'')+(i===n?'arrivo':'')),k=i>0&&i<n?P.luogo(a):'',r=el(k?'a':'div','tp'),s=el('span'),d,f;
    r.appendChild(quando(a.o));r.appendChild(el('i','pt'));
    s.appendChild(el('strong','',i===n?nomeRientro(a):P.cosa(a,L)));
    if(i>0&&i<n&&P.cosaFa(a,L))s.appendChild(el('small','fa',P.cosaFa(a,L)));
    d=i===0?t('g_partenza')+(a.d?', '+a.d.slice(1):''):i===n?freccia(p)+' · '+t('g_ora'):P.dove(a,L)+(k?' · '+t('g_storia'):'');
    if(d)s.appendChild(el('small',k?'st':'',d));
    if(i===n)s.appendChild(el('small','nota',notaRientro(a)));
    r.appendChild(s);
    if(k){ /* k è per forza un luogo di luoghi.js: la foto è nostra, non viene dal link */
      r.href='#giornata/'+k;r.dataset.luogo=k;f=el('span','ft');d=el('span','dis');d.innerHTML=immagine(k);f.appendChild(d);f.appendChild(icona('fr',15));r.appendChild(f);
    }
    if(i===u&&i<n)li.setAttribute('aria-current','step');
    li.appendChild(r);x.appendChild(li);
  });
}
function gia(k,a){a=JSON.stringify(a);if(fatto[k]===a)return true;fatto[k]=a;return false} /* si riscrive solo quello che è cambiato */
function giornata(){
  var ora=Date.now(),o=P.roma(ora).data,p=attivo,g;
  tutti('[data-vista=giornata]',function(a){a.hidden=!p});tutti('[data-vista=grazie]',function(a){a.hidden=!!p});
  $('tornate-casa').hidden=!!p||!chiusa||chiusa.data>=o;
  $('tieni').hidden=app||messa||(iphone&&!!p); /* su iPhone l'icona non vede il programma: l'invito torna a giornata finita */
  $('grazie-normale').hidden=!!chiusa;$('sera').hidden=!chiusa;$('v-grazie').setAttribute('aria-labelledby',chiusa?'h-sera':'h-grazie');
  if(chiusa){
    $('h-sera').textContent=t(chiusa.data===o?'f_oggi':'f_dopo');
    $('sera-rec').href='https://www.tripadvisor.'+['com','it','es'][L]+'/UserReviewEdit-g187897-d7757047';
    $('tieni-sera').hidden=app||messa||memoria('tenuta')==='1';
  }
  if(!p)return;
  var q=P.giorni(o,p.data);g=P.giro(p,L);
  $('h-giornata').textContent=q===0?t('g_oggi')+', '+P.dataLunga(p.data,L):q===1?t('g_domani')+', '+P.dataLunga(p.data,L):P.maiusc(P.dataLunga(p.data,L));
  $('g-sotto').textContent=(g?g+' · ':'')+(g?aggiornato(p,o):P.maiusc(aggiornato(p,o)));
  riquadro(p,ora,o);linea(p,ora,o);
}
/* la pagina aperta va avanti da sola: «Domani» diventa «Oggi», poi arriva «Grazie» */
function batti(){
  rivedi();
  if(vista==='giornata'&&!attivo)vai();else giornata();
}
setInterval(batti,15000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)batti()});
window.addEventListener('pageshow',batti);window.addEventListener('storage',batti);

/* ---------- dove siamo: #, #luoghi, #luoghi/pisa, #luoghi/torre, #grazie, #giornata, #giornata/torre ---------- */
var vista='',dentro=false,quote={};
function vai(){
  var g=location.hash.slice(1);try{g=decodeURIComponent(g)}catch(e){g=''}
  g=accogli(g);rivedi();
  if(primo&&!g){g=attivo?'giornata':chiusa&&chiusa.data===oggi()?'grazie':'';if(g)sposta('#'+g)} /* aperta senza dire dove: si va al programma, o a «Grazie» la sera stessa */
  if(/^giornata/.test(g)&&!attivo){g=chiusa&&chiusa.data===oggi()?'grazie':'';sposta(g?'#'+g:location.pathname+location.search)}
  primo=false;
  var h=g.split(/[\/&?]/),v=h[0]==='luoghi'||h[0]==='grazie'||h[0]==='giornata'?h[0]:'casa',k=h[1],luogo=null,i;
  if(v==='giornata'&&k&&Object.prototype.hasOwnProperty.call(POSTI,k))luogo=k;
  giornata();
  if(v==='luoghi'&&k){
    for(i=0;i<CITTA.length;i++)if(CITTA[i].id===k&&citta!==i){citta=i;griglia()}
    if(Object.prototype.hasOwnProperty.call(POSTI,k)&&!CITTA.some(function(c){return c.id===k})){luogo=k;i=cittaDi(k);if(i!==citta){citta=i;griglia()}}
  }
  if(v!==vista){
    var prima=vista;if(prima)quote[prima]=window.scrollY;
    vista=v;['casa','giornata','luoghi','grazie'].forEach(function(x){$('v-'+x).hidden=x!==v});
    tutti('[data-vista]',function(a){if(a.dataset.vista===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    window.scrollTo(0,(v==='luoghi'||v==='giornata')&&quote[v]||0);
    if(prima&&!luogo)$(v==='grazie'&&chiusa?'h-sera':'h-'+v).focus({preventScroll:true});
    if(v==='luoghi')centra();
  }
  document.title=luogo?POSTI[luogo].n[L]+' · Francesco Urbani':v==='casa'?t('titolo'):t(v==='luoghi'?'r_luoghi':v==='giornata'?'b_giornata':'grazie')+' · Francesco Urbani';
  if(luogo)scheda(luogo);else if($('scheda').open)$('scheda').close();
}
function chiudi(d){
  if(d.id!=='scheda'){d.close();return}
  if(dentro){dentro=false;history.back()}else{sposta(vista==='giornata'?'#giornata':'#luoghi/'+CITTA[citta].id);vai()}
}
window.addEventListener('hashchange',vai);
window.addEventListener('popstate',function(){if(location.hash.indexOf('/')<0)dentro=false});
tutti('dialog',function(d){
  d.addEventListener('cancel',function(e){e.preventDefault();chiudi(d)});
  d.addEventListener('click',function(e){if(e.target===d)chiudi(d)});
});

/* ---------- codici da inquadrare ---------- */
var QR={"pagina":[37,"M0 0h7v1h-7zM10 0h1v1h-1zM13 0h6v1h-6zM21 0h1v1h-1zM23 0h2v1h-2zM30 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h1v1h-1zM11 1h2v1h-2zM14 1h2v1h-2zM19 1h1v1h-1zM21 1h1v1h-1zM24 1h1v1h-1zM28 1h1v1h-1zM30 1h1v1h-1zM36 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h2v1h-2zM12 2h1v1h-1zM20 2h4v1h-4zM25 2h3v1h-3zM30 2h1v1h-1zM32 2h3v1h-3zM36 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h1v1h-1zM10 3h1v1h-1zM12 3h2v1h-2zM15 3h5v1h-5zM24 3h3v1h-3zM28 3h1v1h-1zM30 3h1v1h-1zM32 3h3v1h-3zM36 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h3v1h-3zM14 4h3v1h-3zM18 4h2v1h-2zM23 4h1v1h-1zM26 4h1v1h-1zM30 4h1v1h-1zM32 4h3v1h-3zM36 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM10 5h2v1h-2zM14 5h2v1h-2zM18 5h2v1h-2zM22 5h5v1h-5zM30 5h1v1h-1zM36 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM30 6h7v1h-7zM11 7h1v1h-1zM13 7h1v1h-1zM18 7h1v1h-1zM20 7h1v1h-1zM23 7h6v1h-6zM3 8h2v1h-2zM6 8h2v1h-2zM10 8h1v1h-1zM14 8h1v1h-1zM16 8h2v1h-2zM20 8h2v1h-2zM23 8h1v1h-1zM26 8h1v1h-1zM33 8h2v1h-2zM0 9h2v1h-2zM3 9h1v1h-1zM8 9h1v1h-1zM10 9h4v1h-4zM15 9h1v1h-1zM17 9h1v1h-1zM20 9h2v1h-2zM23 9h1v1h-1zM25 9h3v1h-3zM31 9h3v1h-3zM35 9h1v1h-1zM0 10h5v1h-5zM6 10h5v1h-5zM12 10h1v1h-1zM18 10h1v1h-1zM20 10h2v1h-2zM23 10h3v1h-3zM27 10h5v1h-5zM33 10h2v1h-2zM36 10h1v1h-1zM1 11h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM10 11h1v1h-1zM13 11h2v1h-2zM16 11h1v1h-1zM18 11h1v1h-1zM22 11h1v1h-1zM24 11h1v1h-1zM26 11h1v1h-1zM28 11h7v1h-7zM36 11h1v1h-1zM0 12h1v1h-1zM2 12h1v1h-1zM4 12h1v1h-1zM6 12h1v1h-1zM8 12h3v1h-3zM12 12h3v1h-3zM16 12h1v1h-1zM19 12h2v1h-2zM28 12h1v1h-1zM30 12h2v1h-2zM33 12h1v1h-1zM35 12h1v1h-1zM1 13h2v1h-2zM8 13h4v1h-4zM13 13h4v1h-4zM18 13h2v1h-2zM21 13h9v1h-9zM32 13h1v1h-1zM34 13h1v1h-1zM1 14h1v1h-1zM3 14h1v1h-1zM5 14h3v1h-3zM11 14h1v1h-1zM13 14h2v1h-2zM16 14h3v1h-3zM21 14h1v1h-1zM23 14h1v1h-1zM27 14h1v1h-1zM29 14h1v1h-1zM33 14h4v1h-4zM2 15h2v1h-2zM7 15h2v1h-2zM10 15h1v1h-1zM13 15h3v1h-3zM17 15h4v1h-4zM26 15h1v1h-1zM28 15h9v1h-9zM4 16h3v1h-3zM12 16h1v1h-1zM14 16h3v1h-3zM18 16h1v1h-1zM20 16h2v1h-2zM23 16h1v1h-1zM25 16h2v1h-2zM30 16h1v1h-1zM34 16h1v1h-1zM0 17h1v1h-1zM2 17h1v1h-1zM5 17h1v1h-1zM7 17h4v1h-4zM12 17h1v1h-1zM16 17h5v1h-5zM22 17h4v1h-4zM27 17h1v1h-1zM29 17h1v1h-1zM31 17h1v1h-1zM34 17h2v1h-2zM6 18h1v1h-1zM8 18h2v1h-2zM11 18h2v1h-2zM15 18h1v1h-1zM18 18h5v1h-5zM27 18h4v1h-4zM32 18h1v1h-1zM34 18h1v1h-1zM36 18h1v1h-1zM1 19h4v1h-4zM8 19h5v1h-5zM14 19h2v1h-2zM19 19h3v1h-3zM23 19h1v1h-1zM25 19h1v1h-1zM27 19h1v1h-1zM31 19h1v1h-1zM33 19h1v1h-1zM36 19h1v1h-1zM0 20h1v1h-1zM2 20h2v1h-2zM5 20h6v1h-6zM13 20h1v1h-1zM16 20h1v1h-1zM20 20h2v1h-2zM23 20h4v1h-4zM28 20h1v1h-1zM30 20h1v1h-1zM32 20h1v1h-1zM35 20h1v1h-1zM1 21h1v1h-1zM3 21h1v1h-1zM5 21h1v1h-1zM7 21h2v1h-2zM10 21h1v1h-1zM12 21h2v1h-2zM15 21h3v1h-3zM19 21h1v1h-1zM21 21h4v1h-4zM26 21h3v1h-3zM31 21h4v1h-4zM1 22h2v1h-2zM4 22h1v1h-1zM6 22h1v1h-1zM10 22h1v1h-1zM12 22h3v1h-3zM20 22h2v1h-2zM24 22h1v1h-1zM27 22h1v1h-1zM30 22h1v1h-1zM32 22h2v1h-2zM36 22h1v1h-1zM0 23h1v1h-1zM3 23h3v1h-3zM7 23h1v1h-1zM11 23h1v1h-1zM13 23h1v1h-1zM15 23h7v1h-7zM24 23h1v1h-1zM26 23h6v1h-6zM33 23h2v1h-2zM36 23h1v1h-1zM0 24h3v1h-3zM6 24h2v1h-2zM13 24h1v1h-1zM15 24h3v1h-3zM19 24h3v1h-3zM23 24h2v1h-2zM28 24h1v1h-1zM30 24h1v1h-1zM32 24h2v1h-2zM35 24h2v1h-2zM0 25h1v1h-1zM2 25h1v1h-1zM4 25h1v1h-1zM11 25h2v1h-2zM15 25h1v1h-1zM20 25h1v1h-1zM22 25h1v1h-1zM24 25h2v1h-2zM27 25h3v1h-3zM32 25h1v1h-1zM34 25h1v1h-1zM0 26h2v1h-2zM4 26h4v1h-4zM9 26h2v1h-2zM17 26h2v1h-2zM20 26h2v1h-2zM25 26h4v1h-4zM30 26h1v1h-1zM35 26h2v1h-2zM0 27h1v1h-1zM2 27h4v1h-4zM9 27h6v1h-6zM19 27h5v1h-5zM27 27h3v1h-3zM33 27h3v1h-3zM0 28h1v1h-1zM5 28h3v1h-3zM9 28h2v1h-2zM12 28h1v1h-1zM19 28h3v1h-3zM24 28h2v1h-2zM27 28h6v1h-6zM34 28h1v1h-1zM36 28h1v1h-1zM8 29h1v1h-1zM10 29h1v1h-1zM12 29h3v1h-3zM17 29h1v1h-1zM25 29h2v1h-2zM28 29h1v1h-1zM32 29h4v1h-4zM0 30h7v1h-7zM8 30h2v1h-2zM11 30h4v1h-4zM18 30h1v1h-1zM20 30h1v1h-1zM23 30h2v1h-2zM28 30h1v1h-1zM30 30h1v1h-1zM32 30h3v1h-3zM36 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM10 31h1v1h-1zM15 31h6v1h-6zM23 31h6v1h-6zM32 31h2v1h-2zM0 32h1v1h-1zM2 32h3v1h-3zM6 32h1v1h-1zM8 32h1v1h-1zM10 32h4v1h-4zM15 32h1v1h-1zM19 32h1v1h-1zM21 32h2v1h-2zM24 32h1v1h-1zM26 32h7v1h-7zM35 32h2v1h-2zM0 33h1v1h-1zM2 33h3v1h-3zM6 33h1v1h-1zM8 33h1v1h-1zM10 33h3v1h-3zM15 33h1v1h-1zM17 33h4v1h-4zM23 33h2v1h-2zM26 33h1v1h-1zM30 33h2v1h-2zM0 34h1v1h-1zM2 34h3v1h-3zM6 34h1v1h-1zM10 34h1v1h-1zM12 34h2v1h-2zM17 34h1v1h-1zM23 34h3v1h-3zM28 34h1v1h-1zM31 34h3v1h-3zM35 34h2v1h-2zM0 35h1v1h-1zM6 35h1v1h-1zM9 35h1v1h-1zM12 35h3v1h-3zM18 35h1v1h-1zM21 35h1v1h-1zM24 35h1v1h-1zM27 35h1v1h-1zM29 35h1v1h-1zM33 35h4v1h-4zM0 36h7v1h-7zM9 36h1v1h-1zM11 36h3v1h-3zM15 36h1v1h-1zM17 36h2v1h-2zM20 36h1v1h-1zM22 36h2v1h-2zM28 36h1v1h-1zM30 36h2v1h-2zM33 36h1v1h-1zM36 36h1v1h-1z"],"maisons":[41,"M0 0h7v1h-7zM9 0h1v1h-1zM13 0h1v1h-1zM22 0h1v1h-1zM25 0h3v1h-3zM29 0h1v1h-1zM34 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h2v1h-2zM11 1h1v1h-1zM13 1h1v1h-1zM15 1h3v1h-3zM19 1h8v1h-8zM29 1h1v1h-1zM31 1h2v1h-2zM34 1h1v1h-1zM40 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h3v1h-3zM14 2h2v1h-2zM17 2h2v1h-2zM20 2h1v1h-1zM26 2h1v1h-1zM28 2h1v1h-1zM32 2h1v1h-1zM34 2h1v1h-1zM36 2h3v1h-3zM40 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM12 3h2v1h-2zM15 3h1v1h-1zM17 3h2v1h-2zM21 3h2v1h-2zM27 3h4v1h-4zM34 3h1v1h-1zM36 3h3v1h-3zM40 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h3v1h-3zM14 4h2v1h-2zM18 4h1v1h-1zM21 4h2v1h-2zM27 4h2v1h-2zM30 4h1v1h-1zM34 4h1v1h-1zM36 4h3v1h-3zM40 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h3v1h-3zM13 5h1v1h-1zM17 5h1v1h-1zM19 5h2v1h-2zM25 5h1v1h-1zM28 5h1v1h-1zM31 5h2v1h-2zM34 5h1v1h-1zM40 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM30 6h1v1h-1zM32 6h1v1h-1zM34 6h7v1h-7zM8 7h2v1h-2zM14 7h1v1h-1zM25 7h1v1h-1zM27 7h4v1h-4zM32 7h1v1h-1zM4 8h4v1h-4zM9 8h6v1h-6zM16 8h2v1h-2zM19 8h1v1h-1zM21 8h3v1h-3zM25 8h1v1h-1zM27 8h1v1h-1zM29 8h1v1h-1zM31 8h2v1h-2zM34 8h2v1h-2zM39 8h1v1h-1zM1 9h3v1h-3zM5 9h1v1h-1zM7 9h1v1h-1zM11 9h2v1h-2zM14 9h1v1h-1zM17 9h1v1h-1zM19 9h1v1h-1zM21 9h4v1h-4zM27 9h3v1h-3zM34 9h4v1h-4zM40 9h1v1h-1zM0 10h4v1h-4zM5 10h8v1h-8zM14 10h1v1h-1zM16 10h2v1h-2zM19 10h1v1h-1zM21 10h2v1h-2zM24 10h1v1h-1zM27 10h3v1h-3zM32 10h1v1h-1zM35 10h2v1h-2zM40 10h1v1h-1zM0 11h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM11 11h1v1h-1zM13 11h2v1h-2zM20 11h2v1h-2zM24 11h1v1h-1zM27 11h3v1h-3zM31 11h2v1h-2zM36 11h2v1h-2zM40 11h1v1h-1zM0 12h1v1h-1zM4 12h1v1h-1zM6 12h2v1h-2zM9 12h2v1h-2zM15 12h1v1h-1zM17 12h1v1h-1zM23 12h1v1h-1zM26 12h2v1h-2zM29 12h1v1h-1zM32 12h2v1h-2zM39 12h2v1h-2zM1 13h1v1h-1zM5 13h1v1h-1zM9 13h1v1h-1zM11 13h1v1h-1zM13 13h1v1h-1zM15 13h1v1h-1zM17 13h2v1h-2zM20 13h1v1h-1zM22 13h1v1h-1zM24 13h1v1h-1zM28 13h1v1h-1zM31 13h2v1h-2zM34 13h1v1h-1zM36 13h2v1h-2zM0 14h1v1h-1zM2 14h2v1h-2zM5 14h2v1h-2zM10 14h3v1h-3zM15 14h1v1h-1zM17 14h2v1h-2zM21 14h1v1h-1zM25 14h1v1h-1zM28 14h1v1h-1zM32 14h6v1h-6zM40 14h1v1h-1zM1 15h1v1h-1zM4 15h1v1h-1zM12 15h2v1h-2zM16 15h5v1h-5zM23 15h2v1h-2zM26 15h1v1h-1zM29 15h1v1h-1zM31 15h2v1h-2zM35 15h1v1h-1zM37 15h1v1h-1zM0 16h1v1h-1zM2 16h3v1h-3zM6 16h1v1h-1zM9 16h1v1h-1zM11 16h1v1h-1zM13 16h1v1h-1zM15 16h1v1h-1zM17 16h1v1h-1zM24 16h1v1h-1zM26 16h4v1h-4zM32 16h1v1h-1zM35 16h1v1h-1zM39 16h2v1h-2zM1 17h1v1h-1zM3 17h3v1h-3zM7 17h1v1h-1zM9 17h1v1h-1zM11 17h5v1h-5zM19 17h5v1h-5zM27 17h2v1h-2zM30 17h1v1h-1zM33 17h4v1h-4zM38 17h1v1h-1zM40 17h1v1h-1zM0 18h1v1h-1zM4 18h3v1h-3zM8 18h2v1h-2zM11 18h1v1h-1zM14 18h3v1h-3zM18 18h2v1h-2zM21 18h1v1h-1zM23 18h3v1h-3zM27 18h1v1h-1zM29 18h1v1h-1zM32 18h1v1h-1zM35 18h1v1h-1zM38 18h1v1h-1zM40 18h1v1h-1zM0 19h1v1h-1zM2 19h4v1h-4zM7 19h4v1h-4zM12 19h1v1h-1zM17 19h2v1h-2zM22 19h1v1h-1zM25 19h3v1h-3zM29 19h5v1h-5zM35 19h1v1h-1zM37 19h1v1h-1zM40 19h1v1h-1zM0 20h1v1h-1zM5 20h3v1h-3zM9 20h1v1h-1zM12 20h1v1h-1zM15 20h3v1h-3zM22 20h3v1h-3zM30 20h1v1h-1zM33 20h1v1h-1zM39 20h2v1h-2zM0 21h1v1h-1zM2 21h1v1h-1zM4 21h2v1h-2zM7 21h1v1h-1zM10 21h1v1h-1zM13 21h1v1h-1zM16 21h1v1h-1zM19 21h2v1h-2zM22 21h1v1h-1zM24 21h1v1h-1zM27 21h2v1h-2zM34 21h5v1h-5zM40 21h1v1h-1zM0 22h4v1h-4zM5 22h3v1h-3zM9 22h2v1h-2zM14 22h7v1h-7zM22 22h7v1h-7zM30 22h1v1h-1zM32 22h2v1h-2zM36 22h2v1h-2zM40 22h1v1h-1zM3 23h3v1h-3zM7 23h4v1h-4zM14 23h2v1h-2zM17 23h1v1h-1zM22 23h5v1h-5zM29 23h1v1h-1zM35 23h1v1h-1zM37 23h1v1h-1zM39 23h2v1h-2zM0 24h1v1h-1zM2 24h2v1h-2zM5 24h3v1h-3zM9 24h1v1h-1zM11 24h1v1h-1zM14 24h1v1h-1zM16 24h1v1h-1zM18 24h1v1h-1zM20 24h4v1h-4zM27 24h3v1h-3zM32 24h2v1h-2zM37 24h1v1h-1zM39 24h1v1h-1zM4 25h2v1h-2zM7 25h1v1h-1zM10 25h1v1h-1zM13 25h2v1h-2zM19 25h1v1h-1zM23 25h1v1h-1zM27 25h2v1h-2zM30 25h1v1h-1zM32 25h5v1h-5zM38 25h1v1h-1zM40 25h1v1h-1zM0 26h1v1h-1zM4 26h5v1h-5zM10 26h1v1h-1zM12 26h1v1h-1zM14 26h1v1h-1zM16 26h3v1h-3zM21 26h2v1h-2zM26 26h2v1h-2zM29 26h2v1h-2zM32 26h1v1h-1zM40 26h1v1h-1zM0 27h1v1h-1zM2 27h1v1h-1zM4 27h1v1h-1zM8 27h3v1h-3zM13 27h2v1h-2zM16 27h2v1h-2zM19 27h1v1h-1zM21 27h1v1h-1zM25 27h1v1h-1zM27 27h7v1h-7zM35 27h1v1h-1zM37 27h1v1h-1zM1 28h1v1h-1zM3 28h2v1h-2zM6 28h4v1h-4zM12 28h1v1h-1zM14 28h2v1h-2zM17 28h6v1h-6zM24 28h1v1h-1zM26 28h1v1h-1zM28 28h2v1h-2zM32 28h2v1h-2zM35 28h1v1h-1zM39 28h2v1h-2zM0 29h1v1h-1zM2 29h2v1h-2zM8 29h3v1h-3zM14 29h2v1h-2zM18 29h1v1h-1zM20 29h2v1h-2zM23 29h4v1h-4zM29 29h2v1h-2zM32 29h6v1h-6zM40 29h1v1h-1zM2 30h1v1h-1zM6 30h1v1h-1zM8 30h1v1h-1zM11 30h4v1h-4zM16 30h1v1h-1zM20 30h2v1h-2zM24 30h1v1h-1zM26 30h2v1h-2zM29 30h1v1h-1zM32 30h2v1h-2zM38 30h3v1h-3zM3 31h3v1h-3zM7 31h2v1h-2zM10 31h3v1h-3zM16 31h4v1h-4zM21 31h1v1h-1zM23 31h1v1h-1zM25 31h1v1h-1zM27 31h5v1h-5zM33 31h1v1h-1zM37 31h1v1h-1zM0 32h2v1h-2zM3 32h2v1h-2zM6 32h2v1h-2zM10 32h1v1h-1zM12 32h4v1h-4zM20 32h2v1h-2zM23 32h4v1h-4zM29 32h1v1h-1zM31 32h7v1h-7zM39 32h2v1h-2zM8 33h2v1h-2zM11 33h1v1h-1zM13 33h2v1h-2zM17 33h1v1h-1zM19 33h1v1h-1zM21 33h1v1h-1zM23 33h2v1h-2zM26 33h4v1h-4zM32 33h1v1h-1zM36 33h3v1h-3zM40 33h1v1h-1zM0 34h7v1h-7zM8 34h1v1h-1zM11 34h1v1h-1zM13 34h4v1h-4zM19 34h4v1h-4zM24 34h1v1h-1zM26 34h3v1h-3zM30 34h1v1h-1zM32 34h1v1h-1zM34 34h1v1h-1zM36 34h1v1h-1zM38 34h1v1h-1zM40 34h1v1h-1zM0 35h1v1h-1zM6 35h1v1h-1zM8 35h7v1h-7zM16 35h1v1h-1zM19 35h3v1h-3zM31 35h2v1h-2zM36 35h2v1h-2zM40 35h1v1h-1zM0 36h1v1h-1zM2 36h3v1h-3zM6 36h1v1h-1zM8 36h1v1h-1zM14 36h1v1h-1zM17 36h5v1h-5zM23 36h1v1h-1zM25 36h2v1h-2zM31 36h7v1h-7zM40 36h1v1h-1zM0 37h1v1h-1zM2 37h3v1h-3zM6 37h1v1h-1zM9 37h1v1h-1zM12 37h1v1h-1zM22 37h2v1h-2zM27 37h1v1h-1zM29 37h2v1h-2zM32 37h1v1h-1zM35 37h1v1h-1zM37 37h1v1h-1zM39 37h2v1h-2zM0 38h1v1h-1zM2 38h3v1h-3zM6 38h1v1h-1zM9 38h1v1h-1zM11 38h1v1h-1zM14 38h1v1h-1zM16 38h2v1h-2zM19 38h1v1h-1zM23 38h3v1h-3zM27 38h4v1h-4zM32 38h2v1h-2zM37 38h1v1h-1zM39 38h2v1h-2zM0 39h1v1h-1zM6 39h1v1h-1zM9 39h4v1h-4zM15 39h2v1h-2zM18 39h1v1h-1zM21 39h2v1h-2zM24 39h1v1h-1zM26 39h1v1h-1zM28 39h3v1h-3zM32 39h1v1h-1zM34 39h2v1h-2zM37 39h1v1h-1zM39 39h2v1h-2zM0 40h7v1h-7zM9 40h2v1h-2zM14 40h6v1h-6zM21 40h2v1h-2zM24 40h3v1h-3zM29 40h1v1h-1zM32 40h5v1h-5zM39 40h1v1h-1z"]};
function codice(k){var q=QR[k];$('c-tit').textContent=t(k==='pagina'?'c_pagina':'c_mais');$('c-qr').innerHTML='<svg viewBox="0 0 '+q[0]+' '+q[0]+'" shape-rendering="crispEdges" role="img" aria-label="QR"><path fill="#1b150f" d="'+q[1]+'"/></svg>';$('codice').showModal()}
function manda(){
  var u='https://evmaximizer.github.io/Franky_driver/?l='+LINGUE[L];
  if(navigator.share)navigator.share({title:'Francesco Urbani',url:u}).catch(function(){});
  else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){var b=$('manda');b.textContent=t('c_copiato');setTimeout(function(){b.textContent=t('c_manda')},2500)},function(){});
}

/* ---------- mancia: importo scelto qui, pagamento sulla pagina di PayPal (anche con carta) ---------- */
var PAYPAL='FJZMK4HLHZACA',euro=0;
function centesimi(){
  var s=$('m-euro').value.trim().replace(/\s|€/g,'').replace(',','.');
  if(!s)return euro?euro*100:0;
  return /^\d{1,4}(\.\d{1,2})?$/.test(s)?Math.round(parseFloat(s)*100):-1;
}
function cifra(c){return new Intl.NumberFormat(LINGUE[L]==='en'?'en-GB':LINGUE[L],{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2}).format(c/100)+' €'}
function mancia(){
  var c=centesimi(),buono=c>=100&&c<=100000,scritto=!!$('m-euro').value.trim(),a=$('m-paga'),qui='https://evmaximizer.github.io/Franky_driver/?l='+LINGUE[L]+'#grazie';
  tutti('[data-euro]',function(b){b.setAttribute('aria-pressed',!scritto&&+b.dataset.euro===euro)});
  $('m-avviso').textContent=scritto&&!buono?t('m_limite'):'';
  a.textContent=buono?t('m_paga')+' '+cifra(c):t('m_scegli');a.setAttribute('aria-disabled',!buono);
  if(buono)a.href='https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&charset=utf-8&business='+PAYPAL+'&item_name='+encodeURIComponent(t('m_nome'))+'&amount='+(c/100).toFixed(2)+'&currency_code=EUR&no_shipping=1&no_note=1&lc='+['US','IT','ES'][L]+'&return='+encodeURIComponent(qui)+'&cancel_return='+encodeURIComponent(qui);
  else a.removeAttribute('href');
}
$('m-euro').addEventListener('input',mancia);
$('m-euro').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();if($('m-paga').href)$('m-paga').click()}});

/* ---------- tenere la pagina sul telefono ---------- */
var invito=null,iphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
var messa=false;if(app)memoria('tenuta','1'); /* messa fra le app adesso */
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();invito=e});
window.addEventListener('appinstalled',function(){messa=true;memoria('tenuta','1');giornata()});
function aggiungi(){
  if(invito){
    var i=invito;invito=null;
    try{Promise.resolve(i.prompt()).catch(guida)}catch(e){guida()}
    return;
  }
  guida();
}
function guida(){
  var p=iphone?'i_':'a_';$('g-passi').innerHTML=[1,2,3].map(function(n){return '<li>'+esc(t(p+n))+'</li>'}).join('');$('guida').showModal();
}

/* ---------- uso senza rete ---------- */
var salvate=memoria('salvate')===window.VERSIONE_FOTO?1:0; /* 0 non ancora, 1 tutte sul telefono, 2 sto salvando */
function stato(){
  $('senza').innerHTML=salvate===1?'<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-ok"/></svg>'+t('salvati'):t(salvate===2?'salvo':'tocca');
}
if(!anteprima&&/^http/.test(location.protocol)&&window.isSecureContext&&'serviceWorker' in navigator){
  navigator.serviceWorker.addEventListener('message',function(e){
    var d=e.data||{};if(d.tipo!=='foto')return;
    salvate=d.fatte===d.tutte?1:d.finito?0:2;memoria('salvate',salvate===1?window.VERSIONE_FOTO:'');stato();
  });
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(r){
      var risparmio=navigator.connection&&navigator.connection.saveData;
      if(!risparmio)r.active.postMessage({tipo:'salva-foto'});
      if(app&&navigator.storage&&navigator.storage.persist)navigator.storage.persist();
    }).catch(function(){});
  });
}else salvate=0;

/* ---------- tocchi ---------- */
document.addEventListener('click',function(e){
  var b=e.target.closest('button,a');if(!b)return;var d=b.dataset;
  if(d.lingua){L=LINGUE.indexOf(d.lingua);memoria('lingua',d.lingua);scritte();vai()}
  else if(d.citta){citta=+d.citta;sposta('#luoghi/'+CITTA[citta].id);griglia();var y=$('citta').offsetTop;if(window.scrollY>y)window.scrollTo(0,y);var n=$('citta').querySelector('[data-citta="'+citta+'"]');n.focus({preventScroll:true})}
  else if(d.luogo)dentro=true;
  else if('mancia' in d){e.preventDefault();euro=0;$('m-euro').value='';mancia();$('mancia').showModal()}
  else if('contatti' in d){e.preventDefault();$('contatti').showModal()}
  else if(d.euro){euro=+d.euro;$('m-euro').value='';mancia()}
  else if(b.id==='m-paga'){if(!b.href)e.preventDefault();else if(navigator.onLine===false){e.preventDefault();$('m-avviso').textContent=t('m_rete')}}
  else if(d.codice)codice(d.codice);
  else if('chiudi' in d)chiudi(b.closest('dialog'));
  else if(b.id==='manda')manda();
  else if(b.id==='aggiungi'||'aggiungi' in d)aggiungi();
});
scritte();vai();
if(anteprima){
  window.addEventListener('message',function(e){
    var s=e.source===window.parent&&e.data&&e.data.programma,p=typeof s==='string'?P.leggi(s):null;
    if(!p)return;
    mappa={};mappa[p.data]=s;scelta=p.data;rivedi();sposta('#giornata');vai();
  });
  window.parent.postMessage({anteprima:'pronta'},'*'); /* la Driver App sta a un altro indirizzo. Qui non c'è niente di riservato, e quello che arriva si controlla come un link */
}
})();
