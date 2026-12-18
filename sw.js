/* Fa aprire la pagina anche senza rete. Scritto da strumenti/prepara.py: si modifica sw-modello.js, non sw.js. */
const GUSCIO='guscio-5cc63434',FOTO='foto-luoghi';
const LISTA=["./", "app.css?v=f293da44", "testi.js?v=cef6302a", "luoghi.js?v=52da761c", "programma.js?v=67a0d146", "versioni.js?v=e70f706d", "app.js?v=bfc6e6de", "font/cormorant-corsivo.woff2", "font/cormorant.woff2", "font/jost.woff2", "assets/francesco-portrait.jpg", "icone/icona-180.png", "icone/icona-192.png", "icone/icona-512.png", "maisons/", "vip/", "aquaflor/", "places/", "manifest-en.webmanifest", "manifest-it.webmanifest", "manifest-es.webmanifest"];
const ELENCO=["foto/agostino.webp?v=7c2bc482", "foto/anfiteatro.webp?v=c0043d67", "foto/boboli.webp?v=75b85ff3", "foto/buccellato.webp?v=24338e6f", "foto/buchetta.webp?v=5db40fdc", "foto/campo.webp?v=40bd1e38", "foto/cattedrale.webp?v=1b1b9181", "foto/cisterna.webp?v=ea03e316", "foto/collegiata.webp?v=191625b4", "foto/croce.webp?v=8fdede80", "foto/david.webp?v=5889e890", "foto/duomo.webp?v=583bf402", "foto/duomosiena.webp?v=5160fc4b", "foto/fillungo.webp?v=31799d3a", "foto/galileo.webp?v=d9b916a3", "foto/grossa.webp?v=b1440159", "foto/guinigi.webp?v=50c4b846", "foto/mangia.webp?v=b16350e9", "foto/martino.webp?v=617a6976", "foto/mercato.webp?v=b4b49771", "foto/michele.webp?v=31d14f51", "foto/miracoli.webp?v=7ef3bfe8", "foto/modello.webp?v=0a2b0fdf", "foto/mura.webp?v=b2bb0508", "foto/novella.webp?v=8934f725", "foto/palazzo.webp?v=21656346", "foto/piazzale.webp?v=fc4fab1a", "foto/pitti.webp?v=6c197e54", "foto/ponte.webp?v=8c806729", "foto/puccini.webp?v=56f2cfaf", "foto/repubblica.webp?v=83c7365d", "foto/rocca.webp?v=cd59ef47", "foto/signoria.webp?v=35940202", "foto/torre.webp?v=2715be4d", "foto/torri.webp?v=95698fff", "foto/uffizi.webp?v=b013ed58", "foto/vernaccia.webp?v=fec7818f", "foto/vinaio.webp?v=1445fc40"];
const pieno=u=>new URL(u,self.registration.scope).href;

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(GUSCIO).then(c=>c.addAll(LISTA.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const n of await caches.keys())if(n.startsWith('guscio-')&&n!==GUSCIO)await caches.delete(n);
    const c=await caches.open(FOTO),buone=new Set(ELENCO.map(pieno));
    for(const r of await c.keys())if(!buone.has(r.url))await c.delete(r);
    await self.clients.claim();
  })());
});

/* le foto si salvano dopo, una alla volta: se la rete cade si riprende alla prossima apertura */
self.addEventListener('message',e=>{if(e.data&&e.data.tipo==='salva-foto')e.waitUntil(salva(e.source))});
async function salva(chi){
  const c=await caches.open(FOTO),mancano=[];let fatte=0;
  for(const u of ELENCO){if(await c.match(u))fatte++;else mancano.push(u)}
  const di=finito=>chi&&chi.postMessage({tipo:'foto',fatte,tutte:ELENCO.length,finito});
  di(!mancano.length);
  const uno=async()=>{let u;while((u=mancano.shift())){try{const r=await fetch(u);if(r.ok){await c.put(u,r);fatte++;di(false)}}catch(x){}}};
  await Promise.all([uno(),uno(),uno()]);
  di(true);
}

self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  if(r.mode==='navigate'){e.respondWith(pagina(r,u));return}
  e.respondWith((async()=>{
    const trovato=await caches.match(r,{ignoreVary:true});if(trovato)return trovato;
    const ris=await fetch(r);
    if(ris.ok&&ELENCO.some(x=>pieno(x)===r.url)){const copia=ris.clone();e.waitUntil(caches.open(FOTO).then(c=>c.put(r.url,copia)))}
    return ris;
  })());
});
/* le pagine: prima la rete, e se non risponde entro 3 secondi quella salvata */
async function pagina(r,u){
  const c=await caches.open(GUSCIO);
  const salvata=async()=>(await c.match(u.origin+u.pathname.replace(/index\.html$/,''),{ignoreVary:true}))||c.match('./');
  const rete=fetch(new Request(r,{cache:'no-cache'}));rete.catch(()=>{}); /* chiede sempre se c'è una versione nuova */
  try{
    const ris=await Promise.race([rete,new Promise((_,no)=>setTimeout(()=>no(new Error('lenta')),3000))]);
    if(ris.status<500)return ris;
  }catch(x){}
  return (await salvata())||rete;
}
