/* menu a tendina: vale per ogni voce .navitem (Bagni sonori, Live set). Per aggiungere un progetto live basta una riga nel suo .drop */
{
  const items=[...document.querySelectorAll('.navitem')].map(n=>({a:n.querySelector(':scope > a'),b:n.querySelector('.dropbtn'),d:n.querySelector('.drop')}));
  /* la tendina si apre sotto la sua voce; vicino al bordo dello schermo si sposta quanto basta per restare intera */
  const place=i=>{
    i.d.style.left='0px';
    const zero=i.d.getBoundingClientRect(),max=document.documentElement.clientWidth-20-zero.width;
    i.d.style.left=Math.round(Math.max(20,Math.min(i.a.getBoundingClientRect().left-13,max))-zero.left)+'px';
  };
  const set=(i,o)=>{i.b.setAttribute('aria-expanded',String(o));i.d.hidden=!o;if(o)place(i);};
  addEventListener('resize',()=>items.forEach(i=>{if(!i.d.hidden)place(i);}));
  const close=x=>items.forEach(i=>{if(i!==x)set(i,false);});
  items.forEach(i=>{
    const flip=e=>{e.preventDefault();e.stopPropagation();close(i);set(i,i.d.hidden);};
    i.b.addEventListener('click',flip);i.a.addEventListener('click',flip);
  });
  document.addEventListener('click',e=>{if(!e.target.closest('.drop'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  /* a destra di ogni voce di Bagni sonori: il logo per la pagina principale, il ritratto per "Chi conduce", per le altre gli stessi simboli dei riquadri in fondo alla pagina principale */
  const segni={
    index:'<img src="../media/logo-160.png" alt="" width="48" height="48">',
    chi:'<img src="../media/dario-menu.jpg" alt="" width="48" height="48">',
    sessioni:'<svg viewBox="5 4 29 29"><path d="M20 20c0-2 3-2 3 1 0 4-7 4-7-1 0-7 11-7 11 1 0 9-15 9-15-1C12 9 31 9 31 21c0 14-23 14-23-1C8 11 13 6 20 6"/></svg>',
    onde:'<svg viewBox="0 0 64 36"><path d="M2 18q7.5-20 15 0t15 0 15 0 15 0"/></svg>',
    ruota:'<svg viewBox="0 0 64 36"><path d="M2 18h9M19 18h9M36 18h9M53 18h9"/><circle cx="15" cy="18" r="4" fill="currentColor"/><circle cx="32" cy="18" r="4"/><circle cx="49" cy="18" r="4" fill="currentColor"/></svg>',
    strumenti:'<svg viewBox="0 0 64 36"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="5"/><circle cx="50" cy="18" r="12"/><circle cx="50" cy="18" r="4"/></svg>',
    archivio:'<svg viewBox="0 0 64 36"><rect x="2" y="3" width="21" height="30" rx="1.5"/><circle cx="12.5" cy="14" r="5.5"/><path d="M6 27h13"/><rect x="29" y="7" width="33" height="22" rx="1.5"/><path d="M31 26l8-9 5 5 4-4 11 8"/><circle cx="54" cy="13" r="2"/></svg>'
  };
  document.querySelectorAll('#drop a').forEach(a=>{
    const s=segni[a.classList.contains('droptop')?'index':a.getAttribute('href').replace(/\.html.*$/,'')];if(!s)return;
    const i=document.createElement('i');i.className='segno';i.setAttribute('aria-hidden','true');i.innerHTML=s;a.append(i);
  });
  let seen=false;try{seen=localStorage.getItem('rs_drop_seen');localStorage.setItem('rs_drop_seen','1');}catch(e){}
  if(!seen&&items[0])items[0].b.classList.add('hint');
}
