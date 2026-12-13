/* v633 — Calendario 1 mes continuo.
   Se inicia subiendo un poco el dedo y bajándolo (v638: un arrastre que empieza hacia abajo
   queda para el refresco del navegador). Luego, arrastrar en vertical desplaza las semanas y deja ver las del mes anterior
   (hacia abajo) o siguiente (hacia arriba). Al soltar, si el mes vecino ocupa más de la mitad
   del calendario, la vista pasa a ese mes; si no, vuelve al de partida. Mientras se ven dos
   meses, el título los nombra a los dos («Agosto – Septiembre») y una línea en escalón con la
   etiqueta del mes marca la frontera (v634).
   Los tramos vecinos se pintan con _renderEvCalMonth({continuous}) y el gesto no escribe
   estado hasta soltar: cancelar devuelve el mismo nodo que había, con sus listeners. */
var EV_CONT_AXIS=10;     // px antes de decidir si el gesto es vertical
var EV_CONT_SNAP_MS=200;
var EV_CONT_EDGE_FADE=90; // px de arrastre hasta que la frontera se ve entera (v635)
/* v636: con el dedo pegado a un borde lateral (EV_CONT_SIDE px) durante EV_CONT_SIDE_HOLD ms,
   la etiqueta del mes salta una casilla cada EV_CONT_SIDE_STEP ms hacia ese lado, siguiendo la
   línea en escalón, hasta que el dedo vuelve al centro o se suelta. */
var EV_CONT_SIDE=48,EV_CONT_SIDE_HOLD=1000,EV_CONT_SIDE_STEP=350;

function _evContReduced(){return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
function _evContShift(y,m,d){var x=new Date(y,m+d,1);return {year:x.getFullYear(),month:x.getMonth()};}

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
  _evContMarkMonths(strip);
  var hdr=wrap.querySelector('.ev-week-hdr'),weeks=wrap.querySelectorAll('.ev-week-outer');
  var top=weeks[0].offsetTop,height=weeks[weeks.length-1].offsetTop+weeks[weeks.length-1].offsetHeight-top;
  var clone=wrap.cloneNode(false);clone.classList.add('ev-month-continuous');
  if(hdr)clone.appendChild(hdr.cloneNode(true));
  var view=document.createElement('div');view.className='ev-month-view';view.style.height=height+'px';
  view.appendChild(strip);clone.appendChild(view);
  /* El original se oculta, no se retira: el dedo sigue apuntando a una de sus casillas y,
     fuera del documento, el navegador dejaría de entregar el resto del gesto. */
  wrap.parentNode.insertBefore(clone,wrap.nextSibling);wrap.style.display='none';
  var curWeeks=strip.querySelectorAll('.ev-week-outer[data-part="cur"]');
  var base=curWeeks[0].offsetTop;
  return {wrap:clone,original:wrap,strip:strip,view:view,height:height,base:base,dy:0};
}

/* Frontera entre meses (opción A + B de Ángel, 13/12/2026): una línea en escalón sigue el
   borde exacto entre el último día de un mes y el primero del siguiente, y el día 1 lleva una
   etiqueta con el nombre del mes (con el año si cambia). Solo existe mientras dura el gesto. */
function _evContMarkMonths(strip){
  var cells=Array.from(strip.querySelectorAll('.ev-cell[data-ds]')),by={};
  cells.forEach(function(c){by[c.dataset.ds]=c;});
  cells.forEach(function(c){
    var d=new Date(c.dataset.ds+'T00:00:00'),m=c.dataset.ds.slice(0,7);
    var up=new Date(d.getFullYear(),d.getMonth(),d.getDate()-7),left=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1);
    var u=by[evDk(up)],l=d.getDay()!==1?by[evDk(left)]:null;
    if(u&&u.dataset.ds.slice(0,7)!==m)c.classList.add('ev-month-edge-top');
    if(l&&l.dataset.ds.slice(0,7)!==m)c.classList.add('ev-month-edge-left');
    if(d.getDate()===1){
      var label=MN[d.getMonth()]+(d.getMonth()===0?' '+d.getFullYear():'');
      c.classList.add('ev-month-tag-host');
      c.insertAdjacentHTML('beforeend','<span class="ev-month-tag'+((d.getDay()+6)%7>=5?' ev-month-tag-end':'')+'" data-first="'+c.dataset.ds+'" aria-hidden="true">'+label+'</span>');
    }
  });
}

/* Casilla que sostiene la etiqueta en la columna col: la línea en escalón pasa por encima de
   la fila del día 1 desde su columna y por encima de la fila siguiente antes de ella. */
function _evContTagCell(strip,first,col){
  var c1=(first.getDay()+6)%7,off=col>=c1?col-c1:7-c1+col;
  return strip.querySelector('.ev-cell[data-ds="'+evDk(new Date(first.getFullYear(),first.getMonth(),first.getDate()+off))+'"]');
}
function _evContShiftTags(st,dir){
  var next=Math.max(-6,Math.min(6,(st.tagShift||0)+dir)),moved=false;
  st.strip.querySelectorAll('.ev-month-tag').forEach(function(tag){
    var first=new Date(tag.dataset.first+'T00:00:00'),c1=(first.getDay()+6)%7;
    var col=Math.max(0,Math.min(6,c1+next)),cell=_evContTagCell(st.strip,first,col);
    if(!cell||cell===tag.parentNode)return;
    var host=tag.parentNode;host.removeChild(tag);if(!host.querySelector('.ev-month-tag'))host.classList.remove('ev-month-tag-host');
    cell.classList.add('ev-month-tag-host');cell.appendChild(tag);
    tag.classList.toggle('ev-month-tag-end',col>=5);moved=true;
  });
  if(moved)st.tagShift=next;
  return moved;
}

/* Posición (dy) en la que el calendario muestra el mes vecino tal y como lo pinta su vista:
   empezando por la semana que contiene su día 1. */
function _evContTarget(st,dir){
  var t=_evContShift(EV_YEAR,EV_MONTH,dir),key=evDk(new Date(t.year,t.month,1));
  var weeks=Array.from(st.strip.querySelectorAll('.ev-week-outer'));
  var w=weeks.find(function(x){var s=new Date(x.dataset.week+'T00:00:00'),e=new Date(s);e.setDate(e.getDate()+6);return evDk(s)<=key&&evDk(e)>=key;});
  return w?st.base-w.offsetTop:0;
}

function _evContPlace(st,dy){
  st.dy=dy;st.strip.style.transform='translateY('+(dy-st.base)+'px)';
  /* La línea y la etiqueta aparecen poco a poco con el desplazamiento, no de golpe. */
  st.wrap.style.setProperty('--month-edge-o',String(Math.min(1,Math.abs(dy)/EV_CONT_EDGE_FADE)));
  _evContTitle(st);
}

/* Meses con al menos una semana de días visibles (más de la mitad de cada fila a la vista). */
function _evContVisibleMonths(st){
  var count={},order=[];
  st.strip.querySelectorAll('.ev-week-outer').forEach(function(w){
    var top=w.offsetTop-st.base+st.dy,bottom=top+w.offsetHeight,seen=Math.min(bottom,st.height)-Math.max(top,0);
    if(seen<w.offsetHeight/2)return;
    var s=new Date(w.dataset.week+'T00:00:00');
    for(var i=0;i<7;i++){var d=new Date(s.getFullYear(),s.getMonth(),s.getDate()+i),k=d.getFullYear()*12+d.getMonth();if(!count[k]){count[k]=0;order.push(k);}count[k]++;}
  });
  return order.filter(function(k){return count[k]>=7;}).sort(function(a,b){return a-b;});
}
function _evContTitle(st){
  var title=document.querySelector('#eventsOverlay .sy-year-2line');if(!title)return;
  if(st.titleHtml==null)st.titleHtml=title.innerHTML;
  var ms=_evContVisibleMonths(st);
  if(ms.length<2){title.innerHTML=st.titleHtml;title.classList.remove('ev-title-two');return;}
  var a=ms[0],b=ms[ms.length-1],ya=Math.floor(a/12),yb=Math.floor(b/12);
  title.innerHTML=MN[a%12]+' – '+MN[b%12]+'<span class="sy-year-sub">'+(ya===yb?ya:ya+' – '+yb)+'</span>';
  title.classList.add('ev-title-two');
}

function _evContRestore(st){
  var title=document.querySelector('#eventsOverlay .sy-year-2line');
  if(title&&st.titleHtml!=null){title.innerHTML=st.titleHtml;title.classList.remove('ev-title-two');}
  if(st.wrap.parentNode)st.wrap.parentNode.removeChild(st.wrap);
  st.original.style.display='';
}

function _evContRelease(st){
  var dir=st.dy<0?1:-1,target=_evContTarget(st,dir);
  var commit=target!==0&&Math.abs(st.dy)>Math.abs(target)/2;
  var to=commit?target:0;
  function done(){
    if(!commit){_evContRestore(st);return;}
    var t=_evContShift(EV_YEAR,EV_MONTH,dir);EV_YEAR=t.year;EV_MONTH=t.month;
    refreshEvents();
  }
  if(_evContReduced()||!st.strip.animate){_evContPlace(st,to);done();return;}
  var from=st.dy;st.dy=to;_evContTitle(st);
  st.wrap.classList.add('ev-month-settling');st.wrap.style.setProperty('--month-edge-o','0');
  var anim=st.strip.animate([{transform:'translateY('+(from-st.base)+'px)'},{transform:'translateY('+(to-st.base)+'px)'}],{duration:EV_CONT_SNAP_MS,easing:'cubic-bezier(.2,.8,.2,1)'});
  st.strip.style.transform='translateY('+(to-st.base)+'px)';
  anim.onfinish=done;anim.oncancel=done;
}

function _bindEvContinuous(ov){
  if(!ov||ov._evContAdded)return;
  ov._evContAdded=true;
  var sx=0,sy=0,low=0,mode=null,st=null,body=null,side=0,sideTimer=null;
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
    var wrap=target.closest('#eventsOverlay .sy-body .ev-month-wrap');
    return wrap&&!wrap.classList.contains('ev-month-continuous')&&wrap.style.display!=='none'?wrap:null;
  }
  ov.addEventListener('touchstart',function(e){
    mode=null;
    if(e.touches.length!==1||!wrapFor(e.target)){mode='skip';if(st){_evContPlace(st,0);_evContRestore(st);st=null;}return;}
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;body=ov.querySelector('.sy-body');
  },{passive:true});
  ov.addEventListener('touchmove',function(e){
    if(mode==='skip')return;
    if(e.touches.length!==1){if(st){_evContPlace(st,0);_evContRestore(st);st=null;}mode='skip';return;}
    var dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
    /* v638: el gesto empieza subiendo un poco el dedo y luego bajándolo. Cualquier arrastre que
       empiece hacia abajo queda libre para el refresco del navegador. Mientras el dedo sube no se
       intercepta nada (sin preventDefault). */
    if(!mode){
      if(Math.abs(dx)<EV_CONT_AXIS&&Math.abs(dy)<EV_CONT_AXIS)return;
      if(Math.abs(dx)>=Math.abs(dy)||dy>0){mode='skip';return;}
      /* Si la vista tiene scroll por debajo, subir el dedo es scroll, no el inicio del gesto. */
      if(body&&body.scrollTop+body.clientHeight<body.scrollHeight-1){mode='skip';return;}
      if(!wrapFor(e.target)){mode='skip';return;}
      mode='prime';low=dy;
    }
    if(mode==='prime'){
      low=Math.min(low,dy);
      if(Math.abs(dx)>Math.max(2*EV_CONT_AXIS,-low)){mode='skip';return;}
      if(dy-low<EV_CONT_AXIS)return;
      mode='drag';st=_evContBuild(wrapFor(e.target)||ov.querySelector('#eventsOverlay .sy-body .ev-month-wrap'));sy=e.touches[0].clientY;dy=0;
    }
    if(mode!=='drag')return;
    if(e.cancelable)e.preventDefault();
    _evContPlace(st,dy);
    watchSide(e.touches[0].clientX);
  },{passive:false});
  function end(){
    stopSide();
    if(mode==='drag'&&st){var s=st;st=null;_evContRelease(s);}
    mode=null;
  }
  ov.addEventListener('touchend',end,{passive:true});
  ov.addEventListener('touchcancel',function(){stopSide();if(st){_evContPlace(st,0);_evContRestore(st);st=null;}mode=null;},{passive:true});
}
