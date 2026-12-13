/* v633 — Calendario 1 mes continuo.
   v642: se inicia manteniendo pulsado un día (EV_CONT_HOLD ms, con vibración); después, arrastrar
   en vertical desplaza las semanas y deja ver las del mes anterior (hacia abajo) o siguiente
   (hacia arriba). Cualquier gesto que se mueva antes de la pulsación larga queda para el
   navegador: scroll, refresco y cambio de mes en horizontal. Al soltar, si el desplazamiento pasa
   de la mitad del camino al mes vecino, la vista pasa a ese mes; si no, vuelve al de partida.
   Mientras se ven dos meses, el título los nombra a los dos («Agosto – Septiembre») y una línea en
   escalón con la etiqueta del mes marca la frontera (v634).
   Rendimiento (v642): las medidas se toman una vez al empezar; el movimiento se aplica una vez
   por fotograma con translate3d, y la frontera vive en una capa propia (.ev-month-edges) cuya
   opacidad no obliga a recalcular las casillas.
   Los tramos vecinos se pintan con _renderEvCalMonth({continuous}) y el gesto no escribe estado
   hasta soltar: cancelar devuelve el mismo nodo que había, con sus listeners. */
var EV_CONT_HOLD=450;      // ms de pulsación para entrar en el modo continuo
var EV_CONT_SLOP=10;       // px que puede moverse el dedo durante la pulsación
var EV_CONT_SNAP_MS=200;
var EV_CONT_EDGE_FADE=90;  // px de arrastre hasta que la frontera se ve entera (v635)
/* v636: con el dedo pegado a un borde lateral (EV_CONT_SIDE px) durante EV_CONT_SIDE_HOLD ms,
   la etiqueta del mes salta una casilla cada EV_CONT_SIDE_STEP ms hacia ese lado, siguiendo la
   línea en escalón, hasta que el dedo vuelve al centro o se suelta. */
var EV_CONT_SIDE=48,EV_CONT_SIDE_HOLD=1000,EV_CONT_SIDE_STEP=350;

function _evContReduced(){return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
function _evContShift(y,m,d){var x=new Date(y,m+d,1);return {year:x.getFullYear(),month:x.getMonth()};}
function _evContDate(ds){return new Date(ds+'T00:00:00');}

/* Tramos del mes anterior, actual y siguiente sin repetir semanas compartidas. */
function _evContWeeksHtml(){
  var p=_evContShift(EV_YEAR,EV_MONTH,-1),n=_evContShift(EV_YEAR,EV_MONTH,1);
  return {
    prev:renderEvCalMonth({year:p.year,month:p.month,continuous:true,noHeader:true,skipTail:true}),
    cur:renderEvCalMonth({continuous:true,noHeader:true}),
    next:renderEvCalMonth({year:n.year,month:n.month,continuous:true,noHeader:true,skipLead:true})
  };
}

function _evContBuild(wrap){
  var parts=_evContWeeksHtml(),tmp=document.createElement('div');
  var strip=document.createElement('div');strip.className='ev-month-strip';
  ['prev','cur','next'].forEach(function(k){
    tmp.innerHTML=parts[k];
    Array.from(tmp.firstElementChild.children).forEach(function(w){w.dataset.part=k;strip.appendChild(w);});
  });
  var hdr=wrap.querySelector('.ev-week-hdr'),weeks=wrap.querySelectorAll('.ev-week-outer');
  var top=weeks[0].offsetTop,height=weeks[weeks.length-1].offsetTop+weeks[weeks.length-1].offsetHeight-top;
  var clone=wrap.cloneNode(false);clone.classList.add('ev-month-continuous');
  if(hdr)clone.appendChild(hdr.cloneNode(true));
  var view=document.createElement('div');view.className='ev-month-view';view.style.height=height+'px';
  view.appendChild(strip);clone.appendChild(view);
  /* Días que en la vista normal salían en gris: pasan a su color con un fundido corto. */
  var m=EV_YEAR+'-'+String(EV_MONTH+1).padStart(2,'0');
  strip.querySelectorAll('.ev-week-outer[data-part="cur"] .ev-cell[data-ds]').forEach(function(c){if(c.dataset.ds.slice(0,7)!==m)c.classList.add('ev-cont-unout');});
  /* El original se oculta, no se retira: el dedo sigue apuntando a una de sus casillas y,
     fuera del documento, el navegador dejaría de entregar el resto del gesto. */
  wrap.parentNode.insertBefore(clone,wrap.nextSibling);wrap.style.display='none';
  var st={wrap:clone,original:wrap,strip:strip,view:view,height:height,dy:0,frame:0,label:null,titleHtml:null};
  /* Medidas, una sola vez. */
  st.weeks=Array.from(strip.querySelectorAll('.ev-week-outer')).map(function(w){return {el:w,top:w.offsetTop,h:w.offsetHeight,start:_evContDate(w.dataset.week),part:w.dataset.part};});
  st.base=st.weeks.find(function(w){return w.part==='cur';}).top;
  _evContEdges(st);
  /* Colocada en el mismo instante: si esperase al siguiente fotograma, se vería el mes anterior. */
  _evContPaint(st);
  return st;
}

/* Frontera entre meses (opción A + B de Ángel, 13/12/2026): una línea en escalón sigue el
   borde exacto entre el último día de un mes y el primero del siguiente, y el día 1 lleva una
   etiqueta con el nombre del mes (con el año en enero). Se dibuja en una capa propia, con las
   posiciones de las casillas medidas al empezar. */
function _evContEdges(st){
  var strip=st.strip,sr=strip.getBoundingClientRect(),by={},rect={};
  strip.querySelectorAll('.ev-cell[data-ds]').forEach(function(c){by[c.dataset.ds]=c;});
  function r(ds){if(!rect[ds]){var b=by[ds].getBoundingClientRect();rect[ds]={l:b.left-sr.left,t:b.top-sr.top,w:b.width,h:b.height};}return rect[ds];}
  var layer=document.createElement('div');layer.className='ev-month-edges';layer.setAttribute('aria-hidden','true');
  var html='';st.tags=[];
  Object.keys(by).forEach(function(ds){
    var d=_evContDate(ds),mk=ds.slice(0,7);
    var up=evDk(new Date(d.getFullYear(),d.getMonth(),d.getDate()-7)),left=evDk(new Date(d.getFullYear(),d.getMonth(),d.getDate()-1));
    var c=r(ds);
    if(by[up]&&up.slice(0,7)!==mk)html+='<i class="ev-month-edge-h" style="left:'+(c.l-2)+'px;top:'+(c.t-3)+'px;width:'+(c.w+4)+'px"></i>';
    if(d.getDay()!==1&&by[left]&&left.slice(0,7)!==mk)html+='<i class="ev-month-edge-v" style="left:'+(c.l-3)+'px;top:'+(c.t-3)+'px;height:'+(c.h+5)+'px"></i>';
    if(d.getDate()===1){
      var spots=[];
      for(var col=0;col<7;col++){var cell=_evContTagCell(by,d,col);spots.push(cell?r(cell.dataset.ds):null);}
      st.tags.push({first:d,c1:(d.getDay()+6)%7,spots:spots,label:MN[d.getMonth()]+(d.getMonth()===0?' '+d.getFullYear():'')});
    }
  });
  layer.innerHTML=html+st.tags.map(function(t){return '<span class="ev-month-tag">'+t.label+'</span>';}).join('');
  strip.appendChild(layer);
  var els=layer.querySelectorAll('.ev-month-tag');
  st.tags.forEach(function(t,i){t.el=els[i];t.w=t.el.offsetWidth;_evContPutTag(t,t.c1);});
  st.layer=layer;st.tagShift=0;
}
/* Casilla que sostiene la etiqueta en la columna col: la línea en escalón pasa por encima de
   la fila del día 1 desde su columna y por encima de la fila siguiente antes de ella. */
function _evContTagCell(by,first,col){
  var c1=(first.getDay()+6)%7,off=col>=c1?col-c1:7-c1+col;
  return by[evDk(new Date(first.getFullYear(),first.getMonth(),first.getDate()+off))]||null;
}
function _evContPutTag(t,col){
  var s=t.spots[col];if(!s)return false;
  /* En las dos últimas columnas la etiqueta se alinea a la derecha para no salirse. */
  t.el.style.left=(col>=5?s.l+s.w-2-t.w:s.l+2)+'px';t.el.style.top=(s.t-10)+'px';t.col=col;return true;
}
function _evContShiftTags(st,dir){
  var next=Math.max(-6,Math.min(6,(st.tagShift||0)+dir)),moved=false;
  st.tags.forEach(function(t){var col=Math.max(0,Math.min(6,t.c1+next));if(col!==t.col&&_evContPutTag(t,col))moved=true;});
  if(moved)st.tagShift=next;
  return moved;
}

/* Posición (dy) en la que el calendario muestra el mes vecino tal y como lo pinta su vista:
   empezando por la semana que contiene su día 1. */
function _evContTarget(st,dir){
  var t=_evContShift(EV_YEAR,EV_MONTH,dir),first=new Date(t.year,t.month,1);
  var w=st.weeks.find(function(x){var e=new Date(x.start);e.setDate(e.getDate()+6);return x.start<=first&&e>=first;});
  return w?st.base-w.top:0;
}

/* El movimiento se acumula y se pinta una vez por fotograma. */
function _evContPlace(st,dy){
  st.dy=dy;
  if(st.frame)return;
  st.frame=requestAnimationFrame(function(){st.frame=0;_evContPaint(st);});
}
function _evContPaint(st){
  st.strip.style.transform='translate3d(0,'+(st.dy-st.base)+'px,0)';
  /* La línea y la etiqueta aparecen poco a poco con el desplazamiento, no de golpe. */
  st.layer.style.opacity=String(Math.min(1,Math.abs(st.dy)/EV_CONT_EDGE_FADE));
  _evContTitle(st);
}

/* Meses con al menos una semana de días visibles (más de la mitad de cada fila a la vista). */
function _evContVisibleMonths(st){
  var count={},order=[];
  st.weeks.forEach(function(w){
    var top=w.top-st.base+st.dy,seen=Math.min(top+w.h,st.height)-Math.max(top,0);
    if(seen<w.h/2)return;
    for(var i=0;i<7;i++){var d=new Date(w.start.getFullYear(),w.start.getMonth(),w.start.getDate()+i),k=d.getFullYear()*12+d.getMonth();if(!count[k]){count[k]=0;order.push(k);}count[k]++;}
  });
  return order.filter(function(k){return count[k]>=7;}).sort(function(a,b){return a-b;});
}
function _evContTitle(st){
  var title=document.querySelector('#eventsOverlay .sy-year-2line');if(!title)return;
  if(st.titleHtml==null)st.titleHtml=title.innerHTML;
  var ms=_evContVisibleMonths(st),own=EV_YEAR*12+EV_MONTH;
  var label=!ms.length||(ms.length===1&&ms[0]===own)?'':ms[0]+'-'+ms[ms.length-1];
  if(label===st.label)return;
  st.label=label;
  if(!label){title.innerHTML=st.titleHtml;title.classList.remove('ev-title-two');return;}
  /* Un solo mes a la vista que no es el de partida (p. ej. mientras encaja en el siguiente). */
  if(ms.length===1){title.innerHTML=MN[ms[0]%12]+'<span class="sy-year-sub">'+Math.floor(ms[0]/12)+'</span>';title.classList.remove('ev-title-two');return;}
  var a=ms[0],b=ms[ms.length-1],ya=Math.floor(a/12),yb=Math.floor(b/12);
  title.innerHTML=MN[a%12]+' – '+MN[b%12]+'<span class="sy-year-sub">'+(ya===yb?ya:ya+' – '+yb)+'</span>';
  title.classList.add('ev-title-two');
}

function _evContRestore(st){
  if(st.frame){cancelAnimationFrame(st.frame);st.frame=0;}
  var title=document.querySelector('#eventsOverlay .sy-year-2line');
  if(title&&st.titleHtml!=null){title.innerHTML=st.titleHtml;title.classList.remove('ev-title-two');}
  if(st.wrap.parentNode)st.wrap.parentNode.removeChild(st.wrap);
  st.original.style.display='';
}

function _evContRelease(st){
  if(st.frame){cancelAnimationFrame(st.frame);st.frame=0;_evContPaint(st);}
  var dir=st.dy<0?1:-1,target=_evContTarget(st,dir);
  var commit=target!==0&&Math.abs(st.dy)>Math.abs(target)/2;
  var to=commit?target:0;
  function done(){
    if(!commit){_evContRestore(st);return;}
    var t=_evContShift(EV_YEAR,EV_MONTH,dir);EV_YEAR=t.year;EV_MONTH=t.month;
    refreshEvents();
    /* Los días del otro mes vuelven a su gris con un fundido, no de golpe. */
    var wrap=document.querySelector('#eventsOverlay .sy-body .ev-month-wrap');
    if(wrap&&!_evContReduced()){wrap.classList.add('ev-month-arrive');setTimeout(function(){wrap.classList.remove('ev-month-arrive');},400);}
  }
  if(_evContReduced()||!st.strip.animate){st.dy=to;_evContPaint(st);done();return;}
  var from=st.dy;st.dy=to;_evContTitle(st);
  st.layer.classList.add('ev-month-edges-out');st.layer.style.opacity='0';
  var anim=st.strip.animate([{transform:'translate3d(0,'+(from-st.base)+'px,0)'},{transform:'translate3d(0,'+(to-st.base)+'px,0)'}],{duration:EV_CONT_SNAP_MS,easing:'cubic-bezier(.2,.8,.2,1)'});
  st.strip.style.transform='translate3d(0,'+(to-st.base)+'px,0)';
  anim.onfinish=done;anim.oncancel=done;
}

function _bindEvContinuous(ov){
  if(!ov||ov._evContAdded)return;
  ov._evContAdded=true;
  var sx=0,sy=0,lastX=0,lastY=0,mode=null,st=null,hold=null,holdWrap=null,side=0,sideTimer=null,muteClickUntil=0;
  function stopSide(){clearTimeout(sideTimer);clearInterval(sideTimer);sideTimer=null;side=0;}
  function watchSide(x){
    var zone=x>=window.innerWidth-EV_CONT_SIDE?1:x<=EV_CONT_SIDE?-1:0;
    if(zone===side)return;
    stopSide();side=zone;if(!zone)return;
    sideTimer=setTimeout(function(){
      if(!st||!_evContShiftTags(st,zone))return;
      sideTimer=setInterval(function(){if(!st||!_evContShiftTags(st,zone))stopSide();},EV_CONT_SIDE_STEP);
    },EV_CONT_SIDE_HOLD);
  }
  function wrapFor(target){
    if(EV_VIEW!=='cal'||!target.closest)return null;
    if(target.closest('.ev-detail-overlay,.ev-form-overlay,.ev-alarm-overlay,.bd-alarm-overlay,.dp-overlay,[data-swipe-lock]'))return null;
    /* Cualquier punto de las semanas: casillas, barras de eventos y marcadores. */
    if(!target.closest('.ev-week-outer'))return null;
    var wrap=target.closest('#eventsOverlay .sy-body .ev-month-wrap');
    return wrap&&!wrap.classList.contains('ev-month-continuous')&&wrap.style.display!=='none'?wrap:null;
  }
  function cancelHold(){clearTimeout(hold);hold=null;holdWrap=null;}
  function abort(){stopSide();cancelHold();if(st){_evContRestore(st);st=null;}mode=null;}
  ov.addEventListener('touchstart',function(e){
    if(e.touches.length!==1){abort();mode='skip';return;}
    var wrap=wrapFor(e.target);
    if(!wrap){mode='skip';return;}
    mode='wait';sx=lastX=e.touches[0].clientX;sy=lastY=e.touches[0].clientY;holdWrap=wrap;
    hold=setTimeout(function(){
      hold=null;if(mode!=='wait'||!holdWrap)return;
      if(navigator.vibrate)try{navigator.vibrate(15);}catch(err){}
      mode='armed';st=_evContBuild(holdWrap);holdWrap=null;sx=lastX;sy=lastY;muteClickUntil=Infinity;
    },EV_CONT_HOLD);
  },{passive:true});
  ov.addEventListener('touchmove',function(e){
    if(mode==='skip'||!mode)return;
    if(e.touches.length!==1){abort();mode='skip';return;}
    var x=e.touches[0].clientX,y=e.touches[0].clientY;lastX=x;lastY=y;
    if(mode==='wait'){
      /* Moverse antes de la pulsación larga es un gesto normal: scroll, refresco o cambio de mes. */
      if(Math.abs(x-sx)>EV_CONT_SLOP||Math.abs(y-sy)>EV_CONT_SLOP){cancelHold();mode='skip';}
      return;
    }
    if(mode==='armed'){
      if(Math.abs(x-sx)<EV_CONT_SLOP&&Math.abs(y-sy)<EV_CONT_SLOP){if(e.cancelable)e.preventDefault();return;}
      /* Tras la pulsación, un primer movimiento horizontal sigue siendo el cambio de mes por
         deslizamiento (con su previsualización): el modo continuo se retira. */
      if(Math.abs(x-sx)>Math.abs(y-sy)){_evContRestore(st);st=null;mode='skip';muteClickUntil=0;return;}
      mode='drag';sy=y;
    }
    if(e.cancelable)e.preventDefault();
    _evContPlace(st,y-sy);
    watchSide(x);
  },{passive:false});
  function end(){
    stopSide();cancelHold();
    if((mode==='drag'||mode==='armed')&&st){
      var s=st;st=null;muteClickUntil=Date.now()+500;
      if(Math.abs(s.dy)<4)_evContRestore(s);else _evContRelease(s);
    }
    mode=null;
  }
  ov.addEventListener('touchend',end,{passive:true});
  ov.addEventListener('touchcancel',function(){var active=!!st;abort();muteClickUntil=active?Date.now()+500:0;},{passive:true});
  /* Tras la pulsación larga, el toque no abre el día ni el menú del navegador. */
  ov.addEventListener('click',function(e){if(Date.now()<muteClickUntil){e.preventDefault();e.stopImmediatePropagation();muteClickUntil=0;}},true);
  ov.addEventListener('contextmenu',function(e){if(EV_VIEW==='cal'&&e.target.closest&&e.target.closest('#eventsOverlay .ev-month-wrap .ev-week-outer'))e.preventDefault();});
}
