/* Il motore del programma della giornata, usato dalla pagina dei clienti e da quella di Francesco.
   Qui dentro: ora italiana, voci pronte, link di andata e ritorno, testi dei tre messaggi.
   Lingue sempre nell'ordine inglese, italiano, spagnolo.

   Una giornata: {data:'2027-06-12', agg:<istante in cui è stata mandata>, nome:'Emma', tappe:[...]}
   La prima tappa è la partenza, l'ultima il rientro. Ogni tappa è {o:minuti da mezzanotte, c:cosa, d:dove, v:cosa si fa lì}
   (dopo mezzanotte si va avanti: le 0:30 della notte sono 1470):
     c  '@miracoli' un luogo di luoghi.js · '!pranzo' una voce pronta · '=testo' scritta da Francesco
     d  '#lucca' una città di luoghi.js · '=testo' scritta da Francesco · '' niente
     v  facoltativa, solo nelle tappe in mezzo: voci pronte in più, per esempio ['foto','shopping'].
        Lo shopping col nome del negozio è c:'=Il negozio', v:['shopping'].
   Il rientro è l'ora in cui si parte dall'ultima tappa per il porto, l'aeroporto o l'albergo.
   Quello che arriva dal link è testo di chiunque: si controlla tutto qui e si mostra solo come testo. */
(function(W){
'use strict';
var LINGUE=['en','it','es'];
var VOCI={
  pranzo:['Lunch break','Pausa pranzo','Pausa para comer'],
  cantina:['Winery','Cantina','Bodega'],
  libero:['Free time','Tempo libero','Tiempo libre'],
  foto:['Photo stop','Sosta foto','Parada para fotos'],
  shopping:['Shopping','Shopping','Compras']
};
var PARTENZE={
  livorno:{porto:1,n:['Port of Livorno','Porto di Livorno','Puerto de Livorno']},
  spezia:{porto:1,n:['Port of La Spezia','Porto di La Spezia','Puerto de La Spezia']},
  apisa:{aero:1,n:['Pisa Airport','Aeroporto di Pisa','Aeropuerto de Pisa']},
  afirenze:{aero:1,n:['Florence Airport','Aeroporto di Firenze','Aeropuerto de Florencia']}
};
var LIMITI={nome:30,testo:60,dove:60,tappe:14,voci:5,link:4000};
function ha(o,k){return Object.prototype.hasOwnProperty.call(o,k)}

/* ---------- ora italiana: mai quella del telefono ---------- */
var ROMA=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function roma(ms){
  var p={};ROMA.formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value});
  return {data:p.year+'-'+p.month+'-'+p.day,min:(+p.hour%24)*60+ +p.minute};
}
function utc(d,m){return Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8),0,m||0)}
/* l'istante in cui a Firenze sono le m minuti dopo mezzanotte del giorno d (regge il cambio dell'ora) */
function istante(d,m){
  var voluto=utc(d,m),u=voluto,i,r,scarto;
  for(i=0;i<3;i++){r=roma(u);scarto=voluto-utc(r.data,r.min);if(!scarto)break;u+=scarto}
  return u;
}
function iso(ms){return new Date(ms).toISOString().slice(0,10)}
function piu(d,n){return iso(utc(d)+n*864e5)}
function giorni(da,a){return Math.round((utc(a)-utc(da))/864e5)}
function buona(d){return /^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(utc(d))&&iso(utc(d))===d}

/* ---------- date, ore e durate, scritte ---------- */
var LOC=['en-GB','it-IT','es-ES'];
function pezzo(d,L,o){o.timeZone='UTC';return new Intl.DateTimeFormat(LOC[L],o).format(new Date(utc(d)))}
function giornoSett(d,L){return pezzo(d,L,{weekday:'long'})}
function giornoMese(d,L){return +d.slice(8)+(L===2?' de ':' ')+pezzo(d,L,{month:'long'})}
function dataLunga(d,L){return giornoSett(d,L)+' '+giornoMese(d,L)}
/* in inglese 4:30 pm: chi torna alla nave non deve sbagliarsi */
function ora(m,L){
  m%=1440;var h=Math.floor(m/60),mm=('0'+m%60).slice(-2);
  return L===0?{t:(h%12||12)+':'+mm,s:h<12?'am':'pm'}:{t:h+':'+mm,s:''};
}
function oraT(m,L){var o=ora(m,L);return o.t+(o.s?' '+o.s:'')}
function durata(min,L){
  var h=Math.floor(min/60),m=min%60,a=[];
  if(h)a.push(h+' '+[['hour','hours'],['ora','ore'],['hora','horas']][L][h===1?0:1]);
  if(m||!h)a.push(m+' '+[['minute','minutes'],['minuto','minuti'],['minuto','minutos']][L][m===1?0:1]);
  return ['in ','fra ','en '][L]+a.join([' and ',' e ',' y '][L]);
}
function maiusc(s){return s.charAt(0).toUpperCase()+s.slice(1)}

/* ---------- nomi di tappe e città ---------- */
function cittaDi(k){var c=W.LUOGHI.citta,i;for(i=0;i<c.length;i++)if(c[i].posti.indexOf(k)>=0)return c[i].id;return ''}
function nomeCitta(id,L){var c=W.LUOGHI.citta,i;for(i=0;i<c.length;i++)if(c[i].id===id)return c[i].n[L];return ''}
function luogo(t){var k=t.c.slice(1);return t.c.charAt(0)==='@'&&ha(W.LUOGHI.posti,k)?k:''}
function porto(t){var k=t.c.slice(1);return t.c.charAt(0)==='!'&&ha(PARTENZE,k)&&!!PARTENZE[k].porto}
function aero(t){var k=t.c.slice(1);return t.c.charAt(0)==='!'&&ha(PARTENZE,k)&&!!PARTENZE[k].aero}
function cosa(t,L){
  var tipo=t.c.charAt(0),k=t.c.slice(1);
  if(tipo==='=')return k;
  if(tipo==='@'&&ha(W.LUOGHI.posti,k))return W.LUOGHI.posti[k].n[L];
  if(tipo==='!'&&ha(VOCI,k))return VOCI[k][L];
  if(tipo==='!'&&ha(PARTENZE,k))return PARTENZE[k].n[L];
  return maiusc(k.replace(/-/g,' ')); /* un luogo che questa copia della pagina non conosce ancora */
}
function dove(t,L){
  var k=luogo(t);if(k)return nomeCitta(cittaDi(k),L);
  return t.d.charAt(0)==='#'?nomeCitta(t.d.slice(1),L)||maiusc(t.d.slice(1).replace(/-/g,' ')):t.d.slice(1);
}
/* cosa si fa lì, oltre a c: «Sosta foto · Shopping» */
function voci(t){
  var v=Array.isArray(t.v)?t.v:[],a=[],k=t.c.charAt(0)==='!'?t.c.slice(1):'';
  v.forEach(function(x){x=String(x);if(/^[a-z]{1,12}$/.test(x)&&x!==k&&a.indexOf(x)<0&&a.length<LIMITI.voci)a.push(x)});
  return a;
}
function cosaFa(t,L){return voci(t).map(function(k){return ha(VOCI,k)?VOCI[k][L]:maiusc(k)}).join(' · ')}
/* la riga sotto il nome: città e cosa si fa */
function sotto(t,L){return [dove(t,L),cosaFa(t,L)].filter(Boolean).join(' · ')}
/* da dove si parte per il rientro: il posto dell'ultima tappa che lo dice («Lucca», «Vicino a Lucca») */
function daDove(p,L){var i,n;for(i=p.tappe.length-2;i>0;i--){n=dove(p.tappe[i],L);if(n)return n}return ''}
/* «Pisa e Lucca», nell'ordine del giro */
function giro(p,L){
  var a=[];
  p.tappe.slice(1,-1).forEach(function(t){
    var k=luogo(t),id=k?cittaDi(k):t.d.charAt(0)==='#'?t.d.slice(1):'',n=id&&nomeCitta(id,L);
    if(n&&a.indexOf(n)<0)a.push(n);
  });
  return a.length<2?a.join(''):a.slice(0,-1).join(', ')+[' and ',' e ',' y '][L]+a[a.length-1];
}

/* ---------- il link ---------- */
/* via gli a capo, i caratteri invisibili e quelli che rovesciano la scrittura */
function pulisci(s){return String(s).replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g,' ').replace(/\s+/g,' ').trim()}
var T0=Date.UTC(2026,0,1);
function timbro(ms){return Math.max(0,Math.floor((ms-T0)/1000)).toString(36)}
function daTimbro(s){return T0+parseInt(s,36)*1000}
/* quattro lettere di controllo in fondo: un link tagliato o cambiato si riconosce subito */
function impronta(s){
  var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
  return ('000'+(h>>>0).toString(36)).slice(-4);
}
function b64(s){
  var u=new TextEncoder().encode(s),b='',i;for(i=0;i<u.length;i++)b+=String.fromCharCode(u[i]);
  return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function da64(s){
  var b=atob(s.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  return new TextDecoder('utf-8',{fatal:true}).decode(u);
}
function hhmm(m){return ('0'+Math.floor(m/60)).slice(-2)+('0'+m%60).slice(-2)}
function scrivi(p){
  var r=[[p.data.slice(2).replace(/-/g,''),timbro(p.agg),pulisci(p.nome||'')].join('\t')];
  p.tappe.forEach(function(t,i){
    var a=[hhmm(t.o),t.c.charAt(0)+pulisci(t.c.slice(1)),t.d?t.d.charAt(0)+pulisci(t.d.slice(1)):''],v=i&&i<p.tappe.length-1?voci(t):[];
    if(v.length)a.push(v.join(',')); /* senza voci la riga resta di tre colonne, come prima */
    r.push(a.join('\t'));
  });
  var s='1'+b64(r.join('\n'));return s+impronta(s);
}
/* torna la giornata, oppure null: qualunque cosa non torni, la pagina si apre normale */
function leggi(s){
  try{
    s=String(s);if(s.length>LIMITI.link||!/^1[A-Za-z0-9_-]+$/.test(s))return null;
    var corpo=s.slice(0,-4);if(impronta(corpo)!==s.slice(-4))return null;
    var r=da64(corpo.slice(1)).split('\n'),a=r[0].split('\t'),d,p,prima=-1,i,t,m,v;
    if(a.length!==3||!/^\d{6}$/.test(a[0])||!/^[0-9a-z]{1,7}$/.test(a[1])||a[2].length>LIMITI.nome||pulisci(a[2])!==a[2])return null;
    d='20'+a[0].slice(0,2)+'-'+a[0].slice(2,4)+'-'+a[0].slice(4);if(!buona(d))return null;
    if(r.length<3||r.length>LIMITI.tappe+3)return null;
    p={data:d,agg:daTimbro(a[1]),nome:a[2],tappe:[]};
    for(i=1;i<r.length;i++){
      t=r[i].split('\t');m=/^([0-2]\d)([0-5]\d)$/.exec(t[0]);
      if((t.length!==3&&t.length!==4)||!m||pulisci(t[1])!==t[1]||pulisci(t[2])!==t[2])return null;
      if(!/^(=.+|[@!][a-z0-9-]{1,30})$/.test(t[1])||!/^(=.+|#[a-z0-9-]{1,30})?$/.test(t[2]))return null;
      if(t[1].length>LIMITI.testo+1||t[2].length>LIMITI.dove+1)return null;
      m=m[1]*60+ +m[2];if(m<prima)return null;prima=m;
      if(t.length===4){
        if(i===1||i===r.length-1||!/^[a-z]{1,12}(,[a-z]{1,12})*$/.test(t[3]))return null;
        v=t[3].split(',');if(voci({c:t[1],v:v}).join(',')!==t[3])return null; /* doppioni, troppe, o la stessa di c */
        p.tappe.push({o:m,c:t[1],d:t[2],v:v});
      }else p.tappe.push({o:m,c:t[1],d:t[2]});
    }
    return p.tappe[0].o<prima&&p.tappe[0].o<1440?p:null;
  }catch(e){return null}
}
function linkProgramma(base,p,L){return base+'?l='+LINGUE[L]+'#p='+scrivi(p)}
/* il link di fine giornata porta solo la data e l'ora in cui è stato mandato */
function linkGrazie(base,d,ms,L){return base+'?l='+LINGUE[L]+'#g='+d.slice(2).replace(/-/g,'')+timbro(ms)}
function leggiGrazie(s){
  var m=/^(\d{6})([0-9a-z]{5,7})$/.exec(String(s));if(!m)return null;
  var d='20'+m[1].slice(0,2)+'-'+m[1].slice(2,4)+'-'+m[1].slice(4);
  return buona(d)?{data:d,quando:daTimbro(m[2])}:null;
}

/* ---------- a che punto è la giornata ---------- */
var DOPO=60; /* minuti dopo il rientro: poi il programma lascia il posto a «Grazie» */
function fine(p){return istante(p.data,p.tappe[p.tappe.length-1].o)+DOPO*6e4}
function fase(p,ora){
  var oggi=roma(ora).data;
  if(ora>=fine(p))return oggi===p.data?'grazie':'passata';
  return oggi<p.data?'prima':'giornata';
}
/* quale tappa è la prossima e quale è in corso (-1 nessuna) */
function punto(p,ora){
  var i,qui=-1,n=p.tappe.length;for(i=0;i<n;i++)if(istante(p.data,p.tappe[i].o)<=ora)qui=i;
  return {qui:qui,prossima:qui+1<n?qui+1:-1};
}

/* ---------- i tre messaggi ---------- */
function saluto(ora,L){
  var h=roma(ora).min/60;
  if(L===0)return h<5?'Good evening':h<12?'Good morning':h<18?'Good afternoon':'Good evening';
  if(L===1)return h>=5&&h<17?'Buongiorno':'Buonasera';
  return h<5?'Buenas noches':h<12?'Buenos días':h<20?'Buenas tardes':'Buenas noches';
}
function messaggio(n,p,L,ora,base){
  var s=saluto(ora,L),nome=pulisci(p.nome||''),q=giorni(roma(ora).data,p.data),parte=p.tappe[0],punto=parte.d.slice(1),link,g,b,luogo;
  if(n===1){
    var m={data:p.data,agg:ora,nome:nome,tappe:p.tappe};link=linkProgramma(base,m,L);
    if(L===0){
      g=q===0?'today':q===1?'tomorrow':dataLunga(p.data,0);b=q===0?'See you soon!':q===1?'See you tomorrow!':q<7?'See you on '+giornoSett(p.data,0)+'!':'See you soon!';
      return s+(nome?' '+nome:'')+', this is Francesco, your driver for '+g+'. Here is the plan for our tour together, with the times and the stories of the places we will see:\n'+link+'\n'+b;
    }
    if(L===1){
      g=q===0?'oggi':q===1?'domani':dataLunga(p.data,1);b=q===0?'A tra poco!':q===1?'A domani!':q<7?'A '+giornoSett(p.data,1)+'!':'A presto!';
      return s+(nome?' '+nome:'')+', sono Francesco, il vostro autista di '+g+'. Qui trovate il programma del nostro tour insieme, con gli orari e le storie dei luoghi che vedremo:\n'+link+'\n'+b;
    }
    g=q===0?'de hoy':q===1?'de mañana':'del '+dataLunga(p.data,2);b=q===0?'¡Hasta luego!':q===1?'¡Hasta mañana!':q<7?'¡Hasta el '+giornoSett(p.data,2)+'!':'¡Hasta pronto!';
    return s+(nome?', '+nome:'')+'. Soy Francesco, su conductor '+g+'. Aquí tienen el programa de nuestro tour juntos, con los horarios y las historias de los lugares que veremos:\n'+link+'\n'+b;
  }
  if(n===2){
    if(porto(parte))b=[' I have arrived at the port and I am waiting for you',' Sono arrivato in porto e vi aspetto',' Ya he llegado al puerto y los espero'][L]+(punto?': '+punto:'');
    else{luogo=cosa(parte,L)+(punto?', '+punto:'');b=[' I have arrived and I am waiting for you: ',' Sono arrivato e vi aspetto: ',' Ya he llegado y los espero: '][L]+luogo}
    return (L===2?'¡'+s+(nome?', '+nome:''):s+(nome?' '+nome:''))+'!'+b+(/[.!?]$/.test(b)?' ':'. ')+['See you soon, Francesco','A tra poco, Francesco','Nos vemos en un momento, Francesco'][L];
  }
  link=linkGrazie(base,p.data,ora,L);
  if(L===0)return 'It was lovely spending the day with you, thank you! If you would like to share how it went, you can leave a review here:\n'+link+'\nEnjoy the rest of your trip, Francesco';
  if(L===1)return 'È stato bello stare con voi'+(q===0?' oggi':'')+', grazie della compagnia! Se vi va di raccontare com\'è andata, qui potete lasciare una recensione:\n'+link+'\nBuon proseguimento di viaggio, Francesco';
  return 'Ha sido un placer pasar el día con ustedes, ¡muchas gracias! Si quieren contar qué tal fue, aquí pueden dejar una reseña:\n'+link+'\nBuen viaje, Francesco';
}

W.PROGRAMMA={LINGUE:LINGUE,VOCI:VOCI,PARTENZE:PARTENZE,LIMITI:LIMITI,DOPO:DOPO,
  roma:roma,istante:istante,piu:piu,giorni:giorni,buona:buona,maiusc:maiusc,pulisci:pulisci,
  giornoSett:giornoSett,giornoMese:giornoMese,dataLunga:dataLunga,ora:ora,oraT:oraT,durata:durata,
  luogo:luogo,porto:porto,aero:aero,cosa:cosa,dove:dove,voci:voci,cosaFa:cosaFa,sotto:sotto,daDove:daDove,giro:giro,cittaDi:cittaDi,nomeCitta:nomeCitta,
  scrivi:scrivi,leggi:leggi,linkProgramma:linkProgramma,linkGrazie:linkGrazie,leggiGrazie:leggiGrazie,
  fine:fine,fase:fase,punto:punto,saluto:saluto,messaggio:messaggio};
})(window);
