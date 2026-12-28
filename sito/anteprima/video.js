/* I video YouTube si aprono in una finestra sopra la pagina. Il lettore viene caricato solo al tocco: prima di allora YouTube non riceve nulla.
   I link restano validi: senza script, o con data-fuori (incorporamento non permesso dal canale), si va su YouTube come prima. */
{
  const idDi=u=>(u.match(/(?:youtu\.be\/|shorts\/|embed\/|[?&]v=)([\w-]{11})/)||[])[1];
  const nostro=u=>/\.mp4(?:[?#]|$)/.test(u);   // video tenuto nel sito, non su YouTube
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
    const f=document.createElement(id?'iframe':'video');
    if(!id){f.src=a.href;f.controls=f.autoplay=f.playsInline=true;f.setAttribute('aria-label',nome);}
    else{f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0&hl=it'+(da?'&start='+da:'');
    f.title=nome;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';}
    d.classList.toggle('verticale',/\/shorts\//.test(a.href));
    d.querySelector('.cinema-video').replaceChildren(f);d.querySelector('.cinema-nome').textContent=nome;d.querySelector('.cinema-fuori').href=a.href;d.querySelector('.cinema-fuori').hidden=!id;
    /* l'audio della pagina tace mentre guardi il video */
    zitti=[...document.querySelectorAll('video,audio')].filter(m=>!m.muted&&m!==f);zitti.forEach(m=>{m.muted=true;});
    tornaA=a;document.documentElement.classList.add('cinema-aperto');d.showModal();
  };
  if(window.HTMLDialogElement)document.querySelectorAll('a.yt:not([data-fuori])').forEach(a=>{
    if(!idDi(a.href)&&!nostro(a.href))return;
    a.setAttribute('aria-label',(a.getAttribute('aria-label')||'').replace('Guarda su YouTube','Guarda il video'));a.setAttribute('aria-haspopup','dialog');
  });
  /* vale anche per i pulsanti creati dopo, come quelli dell'archivio (a[data-video]="titolo") */
  if(window.HTMLDialogElement)document.addEventListener('click',e=>{
    const a=e.target.closest('a.yt:not([data-fuori]),a[data-video]');
    if(!a||!(idDi(a.href)||nostro(a.href))||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
    e.preventDefault();apri(a);
  });
}
