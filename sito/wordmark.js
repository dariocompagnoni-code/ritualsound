/* Scritta "Ritual Sound" con gli effetti standard presi da Photopea:
   - colore base giallo oro caldo #f2b62a (nel biglietto: rosso #d03a3a)
   - sovrapposizione sfumatura: normale 35%, nero->bianco inverso, 90° (scuro in alto, chiaro in basso)
   - smussatura e rilievo: smusso interno, arrotonda, 100%, 5px su 158px di corpo, angolo 114°, altitudine 30°,
     luci bianche "scolora" 75%, ombre nere "moltiplica" 75%
   - contorno: 1px esterno, nero, 100%
   Gli effetti sono proporzionati al corpo del testo, così restano uguali a ogni dimensione. */
(function(){
  var NS='http://www.w3.org/2000/svg', n=0;
  var STD={color:'#f2b62a',overlay:.35,bevel:5/158.6,stroke:1/158.6,angle:114,hi:.75,sh:.75,sy:1,syTel:1.18,grow:2.2};
  /* sy: allungamento in verticale delle lettere (syTel: su telefono); grow: quanto può crescere per riempire la larghezza disponibile.
     Valori scelti per Almendra Bold: con un altro font vanno ritarati */

  function mix(hex,to,t){
    var c=parseInt(hex.slice(1),16),r=c>>16,g=c>>8&255,b=c&255;
    r=Math.round(r+(to-r)*t);g=Math.round(g+(to-g)*t);b=Math.round(b+(to-b)*t);
    return 'rgb('+r+','+g+','+b+')';
  }
  function el(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}

  function render(host,o){
    o=Object.assign({},STD,o||{});
    var text=host.getAttribute('data-text')||host.textContent.trim();
    host.setAttribute('data-text',text);
    var cs=getComputedStyle(host),fs=parseFloat(cs.fontSize),fam=cs.fontFamily;
    var id='rsw'+(++n);
    var d=Math.max(1.1,fs*o.bevel), blur=Math.max(.6,d*.55), sw=Math.max(1,fs*o.stroke*1.6);
    var a=o.angle*Math.PI/180, ox=(-Math.cos(a)*d).toFixed(2), oy=(Math.sin(a)*d).toFixed(2);
    host.textContent='';
    var svg=el('svg',{'aria-hidden':'true',overflow:'visible'},host);
    svg.style.display='block';svg.style.overflow='visible';
    var defs=el('defs',{},svg);
    var g=el('linearGradient',{id:id+'g',x1:0,y1:0,x2:0,y2:1},defs);
    el('stop',{offset:'-0.18','stop-color':mix(o.color,0,o.overlay)},g);
    el('stop',{offset:'1.18','stop-color':mix(o.color,255,o.overlay)},g);
    var f=el('filter',{id:id+'f',x:'-10%',y:'-30%',width:'120%',height:'160%','color-interpolation-filters':'sRGB'},defs);
    el('feGaussianBlur',{in:'SourceAlpha',stdDeviation:blur,result:'a'},f);
    el('feOffset',{in:'a',dx:ox,dy:oy,result:'o1'},f);
    el('feComposite',{in:'SourceAlpha',in2:'o1',operator:'arithmetic',k2:1,k3:-1,result:'hA'},f);
    el('feGaussianBlur',{in:'hA',stdDeviation:blur*.5,result:'hB'},f);
    el('feFlood',{'flood-color':'#fff','flood-opacity':o.hi},f);
    el('feComposite',{in2:'hB',operator:'in',result:'hl'},f);
    el('feOffset',{in:'a',dx:-ox,dy:-oy,result:'o2'},f);
    el('feComposite',{in:'SourceAlpha',in2:'o2',operator:'arithmetic',k2:1,k3:-1,result:'sA'},f);
    el('feGaussianBlur',{in:'sA',stdDeviation:blur*.5,result:'sB'},f);
    el('feFlood',{'flood-color':'#000','flood-opacity':o.sh},f);
    el('feComposite',{in2:'sB',operator:'in',result:'sh'},f);
    el('feBlend',{in:'hl',in2:'SourceGraphic',mode:'screen',result:'t1'},f);
    el('feBlend',{in:'sh',in2:'t1',mode:'multiply',result:'t2'},f);
    el('feComposite',{in:'t2',in2:'SourceAlpha',operator:'in',result:'body'},f);
    el('feMorphology',{in:'SourceAlpha',operator:'dilate',radius:sw,result:'st'},f);
    el('feFlood',{'flood-color':'#000'},f);
    el('feComposite',{in2:'st',operator:'in',result:'stroke'},f);
    var m=el('feMerge',{},f);el('feMergeNode',{in:'stroke'},m);el('feMergeNode',{in:'body'},m);
    var t=el('text',{x:sw+1,'font-size':fs,fill:'url(#'+id+'g)',filter:'url(#'+id+'f)'},svg);
    t.style.fontFamily=fam;t.style.fontWeight=cs.fontWeight;t.style.letterSpacing=cs.letterSpacing;
    t.textContent=text;
    var bb=t.getBBox();
    var pad=sw+2, sy=o.sy||1;
    t.setAttribute('transform','scale(1,'+sy+')');
    var cx=document.createElement('canvas').getContext('2d');cx.font=cs.fontWeight+' '+fs+'px '+fam;
    var ink=cx.measureText(text), top=ink.actualBoundingBoxAscent, bot=Math.max(0,ink.actualBoundingBoxDescent);
    t.setAttribute('y',(top+pad/sy).toFixed(2));
    var W=Math.ceil(bb.width+pad*2+1), H=Math.ceil((top+bot)*sy+pad*2);
    svg.rHeight=cx.measureText('R').actualBoundingBoxAscent*sy+sw*2; /* altezza visibile della R, contorno compreso */
    svg.rBottom=pad-sw+bot*sy;                                       /* distanza tra il piede della R e il fondo del riquadro */
    svg.setAttribute('width',W);
    svg.setAttribute('height',H);
    svg.setAttribute('viewBox','0 0 '+W+' '+H);
    return svg;
  }

  function fitAll(){
    var tel=window.matchMedia('(max-width:600px)').matches, o={sy:tel?STD.syTel:STD.sy};
    document.querySelectorAll('[data-wordmark]').forEach(function(h){
      h.style.fontSize='';
      var svg=render(h,o);
      var box=h.closest('[data-wordmark-box]')||h.parentElement;
      var img=box.querySelector('img');if(img&&img.closest('.brand')!==h.closest('.brand'))img=null;
      if(img){img.style.width=img.style.height=img.style.marginBottom='';}
      var base=parseFloat(getComputedStyle(h).fontSize), full=box.getBoundingClientRect().width;
      /* sottopagine da computer: la larghezza è quella data dal CSS, uguale alla pagina principale */
      var br=h.closest('.brand');if(br&&getComputedStyle(br).getPropertyValue('--come-home').trim())full=br.getBoundingClientRect().width;
      var need=svg.getBoundingClientRect().width, iw=0;
      /* su computer il logo è alto come la R e cresce con lei; su telefono ha la misura del CSS */
      if(img)iw=tel?img.getBoundingClientRect().width:svg.rHeight;
      var gap=img?14:2, k=tel?(full-iw-gap)/need:(full-gap)/(need+iw);
      if(full>0){k=Math.min(k,STD.grow);if(Math.abs(k-1)>.005){h.style.fontSize=(Math.floor(base*k*10)/10)+'px';svg=render(h,o);}}
      if(img&&!tel){var s=Math.round(svg.rHeight);img.style.width=img.style.height=s+'px';img.style.marginBottom=Math.round(svg.rBottom)+'px';}
    });
  }
  window.RitualWordmark={render:render,fitAll:fitAll,STD:STD};
  fitAll();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitAll);
  var tm;window.addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(fitAll,120);});
})();
