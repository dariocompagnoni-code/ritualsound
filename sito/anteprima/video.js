/* I video YouTube si aprono in una finestra sopra la pagina. Il lettore viene caricato solo al tocco: prima di allora YouTube e Facebook non ricevono nulla.
   I link restano validi: senza script, o con data-fuori (incorporamento non permesso dal canale), si va su YouTube come prima. */
{
  const idDi=u=>(u.match(/(?:youtu\.be\/|shorts\/|embed\/|[?&]v=)([\w-]{11})/)||[])[1];
  const nostro=u=>/\.mp4(?:[?#]|$)/.test(u);   // video tenuto nel sito, non su YouTube
  const diFb=u=>/facebook\.com\/\d+\/videos\/\d+/.test(u);
  const nota=u=>idDi(u)||nostro(u)||diFb(u);
  let finestra,zitti=[],tornaA;
  const crea=()=>{
    const d=document.createElement('dialog');d.className='cinema';
    d.innerHTML='<div class="cinema-box"><div class="cinema-video"></div><div class="cinema-piede"><p class="cinema-nome" id="cinema-nome"></p><a class="cinema-fuori">Apri su YouTube</a><button type="button" class="cinema-chiudi">Chiudi</button></div></div>';
    d.setAttribute('aria-labelledby','cinema-nome');document.body.append(d);
    d.querySelector('.cinema-chiudi').addEventListener('click',()=>d.close());
    d.addEventListener('click',e=>{if(!e.target.closest('.cinema-video,.cinema-piede'))d.close();});
    d.addEventListener('close',()=>{
      d.querySelector('.cinema-video').replaceChildren();document.documentElement.classList.remove('cinema-aperto');
      zitti.forEach(m=>{m.muted=false;});zitti=[];if(tornaA)tornaA.focus({preventScroll:true});
    });
    return d;
  };
  const apri=a=>{
    const d=finestra=finestra||crea(),id=idDi(a.href),da=(a.href.match(/[?&]t=(\d+)/)||[])[1],v=a.parentElement.querySelector('.vcap'),nome=a.dataset.video||(v?v.firstChild.textContent.trim():'Video');
    const fb=diFb(a.href),f=document.createElement(id||fb?'iframe':'video'),fuori=d.querySelector('.cinema-fuori');
    if(!id&&!fb){f.src=a.href;f.controls=f.autoplay=f.playsInline=true;f.setAttribute('aria-label',nome);}
    else{if(id)f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0&hl=it'+(da?'&start='+da:'');
    f.title=nome;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';}
    d.classList.toggle('verticale',/\/shorts\//.test(a.href));
    d.querySelector('.cinema-video').replaceChildren(f);d.querySelector('.cinema-nome').textContent=nome;fuori.href=a.href;fuori.hidden=!id&&!fb;fuori.textContent=fb?'Apri su Facebook':'Apri su YouTube';
    /* l'audio della pagina tace mentre guardi il video */
    zitti=[...document.querySelectorAll('video,audio')].filter(m=>!m.muted&&m!==f);zitti.forEach(m=>{m.muted=true;});
    tornaA=a;document.documentElement.classList.add('cinema-aperto');d.showModal();
    /* il lettore di Facebook vuole la larghezza in pixel, che si conosce solo a finestra aperta */
    if(fb){const r=f.getBoundingClientRect();f.src='https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(a.href)+'&show_text=false&autoplay=true&mute=0&width='+Math.round(r.width)+'&height='+Math.round(r.height);}
  };
  if(window.HTMLDialogElement)document.querySelectorAll('a.yt:not([data-fuori])').forEach(a=>{
    if(!nota(a.href))return;
    a.setAttribute('aria-label',(a.getAttribute('aria-label')||'').replace(/Guarda su (YouTube|Facebook)/,'Guarda il video'));a.setAttribute('aria-haspopup','dialog');
  });
  /* vale anche per i pulsanti creati dopo, come quelli dell'archivio (a[data-video]="titolo") */
  if(window.HTMLDialogElement)document.addEventListener('click',e=>{
    const a=e.target.closest('a.yt:not([data-fuori]),a[data-video]');
    if(!a||!nota(a.href)||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
    if(diFb(a.href)&&matchMedia('(pointer:coarse)').matches)return;   // sui telefoni il lettore di Facebook resta nero: si va su Facebook
    e.preventDefault();apri(a);
  });
}
