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
  let seen=false;try{seen=localStorage.getItem('rs_drop_seen');localStorage.setItem('rs_drop_seen','1');}catch(e){}
  if(!seen&&items[0])items[0].b.classList.add('hint');
}
