/* Statistiche senza cookie: conta visite e tocchi su GoatCounter (dati solo sommati, nessun profilo).
   Conta solo su ritualsound.it: mai nell'anteprima e mai in prova. Dal browser arrivano: pagina, sito di provenienza, tipo di schermo (tre misure tonde), tocchi.
   Chi non vuole essere contato lo dice dalla pagina Privacy (o con ritualsound.it/#non-contarmi). Nomi degli eventi: "tipo | dettaglio | pagina". */
{
  const CODICE='ritualsound',NO='rs_non_contare';
  const mem=(v)=>{try{if(v===undefined)return localStorage.getItem(NO);v?localStorage.setItem(NO,'1'):localStorage.removeItem(NO);}catch(e){}return null;};
  if(location.hash==='#non-contarmi')mem(true);
  if(location.hash==='#contami')mem(false);
  const pagina=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'')||'index';
  const vero=/^(www\.)?ritualsound\.it$/.test(location.hostname)&&!/^\/anteprima/.test(location.pathname);
  const conta=()=>vero&&!mem()&&!navigator.globalPrivacyControl&&!navigator.webdriver;
  const larghezza=innerWidth<700?390:innerWidth<1100?820:1440;
  const invia=(p,t,evento,r)=>{
    if(!conta())return;
    const q=new URLSearchParams({p,t,s:larghezza,rnd:Math.random().toString(36).slice(2,7)});
    if(evento)q.set('e','true');if(r)q.set('r',r);
    const u='https://'+CODICE+'.goatcounter.com/count?'+q;
    if(!(navigator.sendBeacon&&navigator.sendBeacon(u)))fetch(u,{method:'POST',mode:'no-cors',keepalive:true}).catch(()=>{});
  };
  const fatto=(tipo,cosa)=>{const n=[tipo,(cosa||'').replace(/\s+/g,' ').trim().slice(0,90),pagina].join(' | ');invia(n,n,true);};

  /* visita: solo il nome del sito di provenienza, senza l'indirizzo completo. ?da=biglietto (o volantino, ecc.) distingue da dove si arriva */
  const visita=()=>{
    const da=(new URLSearchParams(location.search).get('da')||'').replace(/[^\w-]/g,'').slice(0,30);
    let r='';try{const h=new URL(document.referrer).hostname;if(!/(^|\.)ritualsound\.it$/.test(h))r=h;}catch(e){}
    invia('/'+(pagina==='index'?'':pagina),document.title,false,da||r&&'https://'+r+'/');
  };
  if(document.visibilityState==='visible')visita();
  else document.addEventListener('visibilitychange',function f(){if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',f);visita();}});

  /* tocchi */
  const link=a=>{
    const u=a.href;let h='';try{h=new URL(u).hostname.replace(/^www\./,'');}catch(e){}
    if(h==='wa.me'){const t=new URL(u).searchParams.get('text')||'';return ['whatsapp',t.replace(/^Ciao Dario, vorrei /,'').replace(/\s*Mi chiamo\s*$/,'').replace(/\.$/,'')||'chat'];}
    if(h==='t.me')return ['telegram','chat'];
    if(u.startsWith('mailto:'))return ['email',u.slice(7).split('?')[0]];
    if(a.matches('.yt,[data-video]')){const v=a.parentElement.querySelector('.vcap');return ['video',a.dataset.video||(v?v.firstChild.textContent:a.getAttribute('aria-label')||a.textContent)];}
    if(/^https?:/.test(u)&&!/(^|\.)ritualsound\.it$/.test(h)&&h!==location.hostname)return ['link',h+(/youtube|instagram|facebook/.test(h)?' '+(new URL(u).pathname.split('/')[1]||''):'')];
  };
  addEventListener('click',e=>{
    const t=e.target;if(!t.closest)return;
    const a=t.closest('a[href]');if(a){const x=link(a);if(x)fatto(...x);return;}
    const s=t.closest('.ins[data-id],[data-suona]');
    if(s){if(s.getAttribute('aria-pressed')!=='true')fatto('suono',s.dataset.id||s.dataset.suona);return;}   // si conta quando parte, non quando si spegne
    if(t.closest('#sound')){if(t.closest('#sound').getAttribute('aria-pressed')!=='true')fatto('suono','video di apertura');return;}
    if(t.closest('#avvisiBtn')){if(t.closest('#avvisiBtn').getAttribute('aria-expanded')!=='true')fatto('apre','liste WhatsApp');return;}
    if(t.closest('.thumb'))return fatto('apre','locandina '+t.closest('.thumb').getAttribute('aria-label').replace(/^Apri la locandina del /,''));
    if(t.closest('#more'))return fatto('apre','tutte le date');
    const c=t.closest('.card[aria-label^="Apri la scheda"]');if(c)return fatto('scheda',c.getAttribute('aria-label').replace(/^Apri la scheda: /,''));
    const d=t.closest('[data-apri]');if(d)return fatto('apre',d.dataset.apri==='plan'?'stage plan':'tech rider');
    const q=t.closest('summary');if(q&&!q.parentElement.open)fatto('domanda',q.textContent);
  },true);

  /* fin dove si legge: metà pagina e fondo, una volta sola */
  const visti={};
  const segna=()=>{const d=document.documentElement,x=(scrollY+innerHeight)/d.scrollHeight;
    if(scrollY<80)return;
    if(x>=.5&&!visti.m){visti.m=1;fatto('lettura','metà pagina');}
    if(x>=.93&&!visti.f){visti.f=1;fatto('lettura','fondo pagina');removeEventListener('scroll',scorri);}};
  let att=0;const scorri=()=>{if(!att){att=1;setTimeout(()=>{att=0;segna();},400);}};
  addEventListener('scroll',scorri,{passive:true});

  /* interruttore nella pagina Privacy */
  const b=document.getElementById('nonContarmi');
  if(b){const scrivi=()=>{const no=!!mem();b.setAttribute('aria-pressed',String(no));b.textContent=no?'Le tue visite non vengono contate. Tocca per contarle di nuovo':'Non contare le mie visite';};
    b.hidden=false;scrivi();b.addEventListener('click',()=>{mem(!mem());scrivi();});}
}
