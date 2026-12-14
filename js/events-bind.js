/* ============================================================
   EVENTS BIND - Apertura de la ventana y enganche de listeners.
   Se carga el ULTIMO: usa funciones de todos los demas.
   ============================================================ */

/* La PWA puede seguir viva durante varios días: Hoy depende del reloj, no del arranque. */
var EV_RENDER_DAY=evDk(new Date());
function refreshCalendarDate(){
  var day=evDk(new Date());if(day===EV_RENDER_DAY)return;
  EV_RENDER_DAY=day;
  var ov=document.getElementById('eventsOverlay');
  if(ov&&ov.classList.contains('open')&&['cal','annual','quad','week'].indexOf(EV_VIEW)>=0)refreshEvents();
}
function initCalendarDateRefresh(){
  var timer;
  function resume(){
    clearTimeout(timer);
    if(document.hidden)return;
    refreshCalendarDate();
    var now=new Date(),next=new Date(now);next.setHours(24,0,0,50);
    timer=setTimeout(resume,next-now);
  }
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',resume);
  window.addEventListener('focus',resume);
  resume();
}
function _switchEvView(newView){
  if(typeof tasksDock==='function')tasksDock();
  EV_SCROLL_RESET=true;   /* el proximo refresh empieza arriba */
  /* Guardar el estado de la vista que dejamos */
  if(EV_VIEW==='cal'||EV_VIEW==='week')EV_VIEW_STATE[EV_VIEW]={year:EV_YEAR,month:EV_MONTH};
  else if(EV_VIEW==='annual')EV_VIEW_STATE[EV_VIEW]={year:EV_YEAR};
  EV_VIEW=newView;
  EV_EDIT_MODE=false;
  /* Cargar el estado de la vista a la que entramos */
  if(EV_VIEW_STATE[newView]){
    if(EV_VIEW_STATE[newView].year!=null)EV_YEAR=EV_VIEW_STATE[newView].year;
    if(EV_VIEW_STATE[newView].month!=null)EV_MONTH=EV_VIEW_STATE[newView].month;
  }
  /* La nueva pestaña siempre empieza arriba (no heredar el scroll de la anterior) */
  var _sb=document.querySelector('#eventsOverlay .sy-body');
  if(_sb)_sb.scrollTop=0;
}

function openEvents(){
  NAV_BACK=null;
  loadEvAlarms();
  var now=new Date();EV_YEAR=now.getFullYear();EV_MONTH=now.getMonth();EV_VIEW='cal';
  var ov=document.getElementById('eventsOverlay');
  document.getElementById('eventsContent').innerHTML=renderEvContent();
  ov.style.display='flex';
  requestAnimationFrame(function(){requestAnimationFrame(function(){ov.classList.add('open');bindEvEvents();});});
}

function closeEvents(){
  var ov=document.getElementById('eventsOverlay');
  ov.classList.remove('open');
  setTimeout(function(){ov.style.display='none';},320);
}

/* Abre la ventana de eventos sin resetear EV_YEAR/EV_MONTH/EV_VIEW (para navegación desde summary) */
function openEventsAt(){
  var ov=document.getElementById('eventsOverlay');
  document.getElementById('eventsContent').innerHTML=renderEvContent();
  ov.style.display='flex';
  requestAnimationFrame(function(){requestAnimationFrame(function(){ov.classList.add('open');bindEvEvents();});});
}

function refreshEvents(keepScroll){
  /* El re-render recrea .sy-body y con el se pierde el scroll: la vista
     saltaba cada vez que se tocaba cualquier control. Por defecto se conserva
     la posicion; pasar false para volver arriba a proposito (cambio de vista). */
  var _old=document.querySelector('#eventsOverlay .sy-body');
  var _reset=(keepScroll===false)||EV_SCROLL_RESET;
  EV_SCROLL_RESET=false;
  var _top=(_reset||!_old)?null:_old.scrollTop;
  document.getElementById('eventsContent').innerHTML=renderEvContent();
  bindEvEvents();
  if(_top){
    var _new=document.querySelector('#eventsOverlay .sy-body');
    if(_new)_new.scrollTop=_top;
  }
}

/* bindEvEvents estaba en 414 lineas y era la funcion mas grande del proyecto.
   Se parte por lo que uno busca cuando algo "no responde": si falla un boton de
   la cabecera se mira _bindEvNav, si falla un dia del calendario _bindEvCal, si
   falla una tarjeta _bindEvListas. Los cuatro trozos son independientes: ninguna
   variable cruza de uno a otro. */
function bindEvYearHeader(){
  var stats=EV_VIEW==='stats';
  if(!stats&&EV_VIEW!=='months')return;
  var scope=stats?'stats':'list',total=document.getElementById(stats?'evStatsTotal':'evListTotal');
  /* Todos y Estadísticas comparten el año (o Total): al cambiar de subpestaña se conserva. */
  function setYear(year,last){
    EV_STATS_YEAR=EV_LIST_YEAR=year;EV_STATS_LAST_YEAR=EV_LIST_LAST_YEAR=last;
    refreshEvents(false);
  }
  document.querySelectorAll('[data-'+scope+'-year]').forEach(function(button){button.onclick=function(){
    var current=stats?EV_STATS_YEAR:EV_LIST_YEAR;if(current==='all')return;
    var year=Math.max(1900,Math.min(2200,+current + +button.getAttribute('data-'+scope+'-year')));
    setYear(year,year);
  };});
  total.onclick=function(){var year=stats?EV_STATS_YEAR:EV_LIST_YEAR,last=stats?EV_STATS_LAST_YEAR:EV_LIST_LAST_YEAR;setYear(year==='all'?last:'all',year==='all'?last:year);};
}

function bindEvEvents(){
  _bindEvNav();
  _bindEvCal();
  _bindEvMonthDayTitles();
  _bindEvListas();
  _bindEvGestos();
}

/* Cabecera, pestanas y navegacion en el tiempo (flechas, Hoy, subpestanas,
   desplegable del anual). Nada de esto depende de que vista este pintada. */
function _bindEvNav(){
  var order=document.getElementById('evUpcomingOrder');if(order)order.onclick=openEvPlanOrder;
  var back=document.getElementById('evBack');if(back)back.addEventListener('click',function(){
    if(EV_VIEW==='cal'&&(EV_PREV_VIEW==='annual'||EV_PREV_VIEW==='quad')){
      EV_VIEW=EV_PREV_VIEW;EV_PREV_VIEW=null;refreshEvents();
    }else if(NAV_BACK){var fn=NAV_BACK;NAV_BACK=null;fn();}
    else{closeEvents();}
  });
  bindNavBar('events',closeEvents);
  function _scrollWeekToMonth(y,m){
    setTimeout(function(){
      var key=y+'-'+String(m+1).padStart(2,'0');
      var el=document.getElementById('ev-wk-month-'+key);
      var body=document.querySelector('#eventsOverlay .sy-body');
      if(el&&body)body.scrollTop=body.scrollTop+el.getBoundingClientRect().top-body.getBoundingClientRect().top-(body.querySelector('.econ-sub-tabs')?.offsetHeight||0);
    },30);
  }
  var prevBtn=document.getElementById('evPrev');
  if(prevBtn)prevBtn.addEventListener('click',function(){
    if(EV_VIEW==='annual'||EV_VIEW==='puentes'||EV_VIEW==='time-off'){EV_YEAR--;}
    else if(EV_VIEW==='quad'){EV_QUAD_MONTH--;if(EV_QUAD_MONTH<0){EV_QUAD_MONTH=11;EV_QUAD_YEAR--;}}
    else if(EV_VIEW==='week'){EV_MONTH--;if(EV_MONTH<0){EV_MONTH=11;EV_YEAR--;}refreshEvents();_scrollWeekToMonth(EV_YEAR,EV_MONTH);return;}
    else{EV_MONTH--;if(EV_MONTH<0){EV_MONTH=11;EV_YEAR--;}}
    refreshEvents();
  });
  var nextBtn=document.getElementById('evNext');
  if(nextBtn)nextBtn.addEventListener('click',function(){
    if(EV_VIEW==='annual'||EV_VIEW==='puentes'||EV_VIEW==='time-off'){EV_YEAR++;}
    else if(EV_VIEW==='quad'){EV_QUAD_MONTH++;if(EV_QUAD_MONTH>11){EV_QUAD_MONTH=0;EV_QUAD_YEAR++;}}
    else if(EV_VIEW==='week'){EV_MONTH++;if(EV_MONTH>11){EV_MONTH=0;EV_YEAR++;}refreshEvents();_scrollWeekToMonth(EV_YEAR,EV_MONTH);return;}
    else{EV_MONTH++;if(EV_MONTH>11){EV_MONTH=0;EV_YEAR++;}}
    refreshEvents();
  });
  var qPrev2Btn=document.getElementById('evQuadPrev2');
  if(qPrev2Btn)qPrev2Btn.addEventListener('click',function(){
    var qi=EV_QUAD_MONTH<4?0:EV_QUAD_MONTH<8?1:2;
    qi--;if(qi<0){qi=2;EV_QUAD_YEAR--;}
    EV_QUAD_MONTH=[0,4,8][qi];refreshEvents();
  });
  var qNext2Btn=document.getElementById('evQuadNext2');
  if(qNext2Btn)qNext2Btn.addEventListener('click',function(){
    var qi=EV_QUAD_MONTH<4?0:EV_QUAD_MONTH<8?1:2;
    qi++;if(qi>2){qi=0;EV_QUAD_YEAR++;}
    EV_QUAD_MONTH=[0,4,8][qi];refreshEvents();
  });
  /* Posicionamiento del día Hoy en Agenda Semanal — refactor v218:
     Causa raíz del bug "funciona hoy pero no mañana": la lógica anterior
     dependía de que la id="ev-wk-today-row" estuviese en el DOM al medir
     coordenadas. Si EV_VIEW_STATE.week tenía un mes ≠ today (porque el
     usuario navegó a otro mes en sesión previa y el JS sigue cargado de
     ayer), el today row NO se renderizaba en el viewport actual al
     entrar — y el scroll nunca encontraba el elemento.
     Solución: SIEMPRE forzar EV_MONTH=today antes de medir, y usar la
     API moderna scrollIntoView (con CSS scroll-margin-top:48px declarado
     en #ev-wk-today-row), que es independiente de position:static y
     posiciona el elemento exactamente debajo del separador sticky. */
  function _scrollWeekToToday(){
    /* Forzar el estado a HOY antes de medir (re-evalúa Date() en cada
       llamada para evitar valores cacheados al cargar el JS) */
    var now=new Date();
    var todayY=now.getFullYear(),todayM=now.getMonth();
    if(EV_YEAR!==todayY||EV_MONTH!==todayM){
      EV_YEAR=todayY;EV_MONTH=todayM;
      EV_VIEW_STATE.week={year:todayY,month:todayM};
      refreshEvents();
    }
    function doScroll(){
      var r=document.getElementById('ev-wk-today-row');
      if(!r)return false;
      try{r.scrollIntoView({block:'start',behavior:'auto'});}catch(e){
        /* Fallback antiguo si scrollIntoView falla (browsers raros) */
        var b=document.querySelector('.sy-body');
        if(!b)return false;
        var rRect=r.getBoundingClientRect(),bRect=b.getBoundingClientRect();
        b.scrollTop=Math.max(0,b.scrollTop+rRect.top-bRect.top-34);
      }
      return true;
    }
    /* Múltiples attempts: el primer scroll puede ocurrir antes de que el
       layout esté pintado tras refreshEvents. Reintentos agresivos. */
    doScroll();
    requestAnimationFrame(function(){
      doScroll();
      setTimeout(doScroll,80);
      setTimeout(doScroll,250);
      setTimeout(doScroll,600);
    });
  }
  var todayBtn=document.getElementById('evToday');
  if(todayBtn)todayBtn.addEventListener('click',function(){
    /* Re-evalúa Date() FRESCO en cada click — clave para que funcione
       el día siguiente sin importar cuándo se cargó el JS originalmente */
    var n=new Date();
    if(EV_VIEW==='quad'){
      EV_QUAD_YEAR=n.getFullYear();EV_QUAD_MONTH=n.getMonth();
      refreshEvents();
    } else if(EV_VIEW==='week'){
      /* Para week, _scrollWeekToToday se encarga de actualizar el estado
         y refresh; así nos aseguramos de que la id today-row exista */
      _scrollWeekToToday();
    } else {
      EV_YEAR=n.getFullYear();EV_MONTH=n.getMonth();
      if(EV_VIEW==='cal')EV_VIEW_STATE[EV_VIEW]={year:EV_YEAR,month:EV_MONTH};
      else if(EV_VIEW==='annual')EV_VIEW_STATE[EV_VIEW]={year:EV_YEAR};
      refreshEvents();
    }
  });
  var weekViewBtn=document.getElementById('evSubAgenda');
  if(weekViewBtn)weekViewBtn.addEventListener('click',function(){
    /* Cambiar a Agenda Semanal preservando el último mes en el que estuvo */
    _switchEvView('week');refreshEvents();
    /* Solo scrollear a hoy si la vista cargada coincide con el mes actual */
    var n=new Date();
    if(EV_YEAR===n.getFullYear()&&EV_MONTH===n.getMonth())_scrollWeekToToday();
  });
  var brightBtn=document.getElementById('evBright');
  if(brightBtn)brightBtn.addEventListener('click',function(){
    EV_BRIGHT_PAST=!EV_BRIGHT_PAST;refreshEvents();
  });
  document.getElementById('evViewUpcoming').addEventListener('click',function(){
    _switchEvView(['months','birthdays','week','stats'].indexOf(EV_VIEW)>=0?EV_VIEW:'upcoming');refreshEvents();
  });
  document.getElementById('evViewCal').addEventListener('click',function(){_switchEvView('cal');EV_PREV_VIEW=null;refreshEvents();});
  document.getElementById('evViewQuad').addEventListener('click',function(){_switchEvView('quad');refreshEvents();});
  document.getElementById('evViewAnnual').addEventListener('click',function(){_switchEvView('annual');refreshEvents();});
  document.getElementById('evViewBday').addEventListener('click',function(){_switchEvView('bday');refreshEvents(false);});
  if(EV_VIEW==='bday')bindBdayEvents();
  var _rutBtn=document.getElementById('evViewRutinas');
  if(_rutBtn)_rutBtn.addEventListener('click',function(){_switchEvView('rutinas');refreshEvents();});
  var _upR=document.getElementById('evUpShowRut');
  if(_upR)_upR.addEventListener('change',function(){EV_UP_SHOW_RUT=this.checked;refreshEvents();});
  var _upB=document.getElementById('evUpShowBoda');
  if(_upB)_upB.addEventListener('change',function(){EV_UP_SHOW_BODA=this.checked;refreshEvents();});
  var _subUp=document.getElementById('evSubUpcoming');
  if(_subUp)_subUp.addEventListener('click',function(){_switchEvView('upcoming');refreshEvents(false);});
  var _subBd=document.getElementById('evUpBirthdays');
  if(_subBd)_subBd.addEventListener('click',function(){_switchEvView(EV_VIEW==='birthdays'?'upcoming':'birthdays');refreshEvents(false);});
  var stats=document.getElementById('evSubStats');if(stats)stats.onclick=function(){_switchEvView('stats');refreshEvents(false);};
  bindEvYearHeader();
  if(EV_VIEW==='stats')bindEventStatistics();
  if(EV_VIEW==='birthdays'){
    bindBdayUpcoming(document.getElementById('eventsContent'));
    document.getElementById('evBdayAdd').addEventListener('click',function(){openBdayForm(null);});
  }
  var _subTd=document.getElementById('evSubTodos');
  if(_subTd)_subTd.addEventListener('click',function(){_switchEvView('months');refreshEvents(false);});
  if(EV_VIEW==='rutinas'&&typeof bindRutinasEvents==='function')bindRutinasEvents();
  var _bodasBtn=document.getElementById('evViewBodas');
  if(_bodasBtn)_bodasBtn.addEventListener('click',function(){_switchEvView('bodas');refreshEvents();});
  document.getElementById('evViewTimeOff').addEventListener('click',function(){
    /* La pestana recuerda en cual de sus dos subpestanas estabas */
    _switchEvView(EV_TO_SUBTAB==='time-off'?'time-off':'puentes');refreshEvents();
  });
  var _subP=document.getElementById('evSubPuentes');
  if(_subP)_subP.addEventListener('click',function(){EV_TO_SUBTAB='puentes';_switchEvView('puentes');refreshEvents();});
  var _subT=document.getElementById('evSubTimeOff');
  if(_subT)_subT.addEventListener('click',function(){EV_TO_SUBTAB='time-off';_switchEvView('time-off');refreshEvents();});
  if(EV_VIEW==='bodas'&&typeof bindBodasEvents==='function')bindBodasEvents();
  // Dropdown de vista anual (reemplaza los dos botones anteriores)
  var _vdBtn=document.getElementById('evAnnVdBtn');
  var _vdMenu=document.getElementById('evAnnVdMenu');
  if(_vdBtn&&_vdMenu){
    _vdBtn.addEventListener('click',function(e){e.stopPropagation();_vdMenu.classList.toggle('open');});
    /* Un solo listener global (bindEvEvents se ejecuta en cada re-render; sin el
       flag se acumularían listeners en document con referencias a menús muertos) */
    if(!document._evVdCloser){
      document._evVdCloser=true;
      document.addEventListener('click',function(){
        var m=document.getElementById('evAnnVdMenu');
        if(m)m.classList.remove('open');
      });
    }
    _vdMenu.querySelectorAll('.ev-ann-vd-opt[data-view]').forEach(function(opt){
      opt.addEventListener('click',function(e){
        e.stopPropagation();
        EV_ANNUAL_VIEW=opt.dataset.view;
        _vdMenu.classList.remove('open');
        refreshEvents();
      });
    });
  }
  document.querySelectorAll('.ev-filter-chip[data-filter-type]').forEach(function(chip){
    chip.addEventListener('click',function(){
      EV_FILTER_CYCLE=0;EV_FILTER_SAVED=null;
      var type=chip.dataset.filterType;
      var idx=EV_ANNUAL_FILTER_HIDDEN.indexOf(type);
      if(idx!==-1)EV_ANNUAL_FILTER_HIDDEN.splice(idx,1);
      else EV_ANNUAL_FILTER_HIDDEN.push(type);
      refreshEvents();
    });
  });
  var cycleFilters=document.getElementById('evCycleFilters');
  if(cycleFilters)cycleFilters.addEventListener('click',function(){evCycleFilters();refreshEvents();});
  var _evAddBtn=document.getElementById('evAdd');
  if(_evAddBtn)_evAddBtn.addEventListener('click',function(){
    if(EV_VIEW==='annual'||EV_VIEW==='quad'){EV_EDIT_MODE=!EV_EDIT_MODE;refreshEvents();}
    else{openEvForm(null);}
  });
}

/* Los calendarios: marcas y barras del anual y de 4 meses, celdas del mes,
   estrellas VIP, sesiones de rutina y los cuerpos de Puentes/Vacaciones. */
function _bindEvCal(){
  // Bind puentes/time-off summary body events
  if(EV_VIEW==='puentes')bindSummaryPuentesBodyEvents(refreshEvents,'eventsOverlay');
  else if(EV_VIEW==='time-off')bindSummaryTimeOffBodyEvents(refreshEvents);
  // PDF button for puentes/time-off
  var _evSyPdfBtn=document.getElementById('evSyPdf');
  if(_evSyPdfBtn)_evSyPdfBtn.addEventListener('click',function(){document.body.classList.add('print-summary');window.print();document.body.classList.remove('print-summary');});
  // Pencil edit button in annual/quad
  var _editBtn=document.getElementById('evAnnEditBtn');
  if(_editBtn){
    _editBtn.addEventListener('click',function(){
      EV_EDIT_MODE=!EV_EDIT_MODE;refreshEvents();
    });
  }
  // Click en barras/marcas de eventos en annual/quad (edit mode)
  document.querySelectorAll('.ev-annual-mbar[data-id],.ev-annual-x[data-id],.ev-annual-dot[data-id],.ev-annual-marker[data-id],.ev-annual-vip-star[data-id],.ev-annual-vip-star-svg[data-id],.ev-annual-vip-dot[data-id]').forEach(function(el){
    el.addEventListener('click',function(e){
      if(!EV_EDIT_MODE)return;
      e.stopPropagation();
      var id=el.dataset.id;var ev=null;
      for(var i=0;i<EVENTS.length;i++){if(EVENTS[i].id===id){ev=EVENTS[i];break;}}
      EV_EDIT_DS=el.dataset.ds||null;
      if(ev){openEvDetail(ev,null,null,EV_EDIT_DS);return;}
      var _rs2=(typeof rutEventFromId==='function')?rutEventFromId(id):null;
      if(_rs2)openRutSesion(_rs2.rutina,_rs2.ds,_rs2.key);
    });
  });
  // Click en mes del calendario anual/quad: navegar o seleccionar día (modo añadir)
  document.querySelectorAll('.ev-annual-month[data-month]').forEach(function(card){
    card.addEventListener('click',function(e){
      // In edit mode, check for event click first (handled above), then day click
      if(EV_EDIT_MODE&&e.target.dataset.ds){
        openEvForm(null,e.target.dataset.ds);
      } else if(!EV_EDIT_MODE){
        var _navMonth=parseInt(card.dataset.month);
        var _navYear=card.dataset.year?parseInt(card.dataset.year):EV_YEAR;
        EV_PREV_VIEW=EV_VIEW==='quad'?'quad':'annual';
        _switchEvView('cal');
        EV_YEAR=_navYear;EV_MONTH=_navMonth;
        EV_VIEW_STATE.cal={year:_navYear,month:_navMonth};
        refreshEvents();
      }
    });
  });
  /* Estrellas VIP y "+" del 1-mes: abren el carrusel del dia */
  document.querySelectorAll('.ev-cell .ev-day-vips[data-ds], .ev-cell .ev-day-more[data-ds]').forEach(function(el){
    el.addEventListener('click',function(e){
      e.stopPropagation();
      var star=e.target.closest?e.target.closest('.ev-annual-vip-star-svg'):null;
      openEvDayCarousel(el.dataset.ds,star?star.dataset.id:null);
    });
  });
  /* Sesion de rutina en el 1-mes */
  document.querySelectorAll('.ev-cell .ev-rut-mark[data-id]').forEach(function(el){
    el.addEventListener('click',function(e){
      e.stopPropagation();
      var _c=el.closest('[data-ds]');
      openEvDayCarousel(el.dataset.ds||(_c?_c.dataset.ds:null),el.dataset.id);
    });
  });
  // Click en badges/markers del calendario 1-mes → detail (no edit)
  document.querySelectorAll('.ev-badge[data-id], .ev-cell .ev-annual-marker[data-id], .ev-cell .ev-annual-vip-star-svg[data-id]').forEach(function(badge){
    badge.addEventListener('click',function(e){
      /* Las estrellas de la columna izquierda las lleva el carrusel: hay que
         dejar que el click siga subiendo hasta .ev-day-vips */
      if(badge.closest('.ev-day-vips'))return;
      e.stopPropagation();
      var id=badge.dataset.id;
      var _cell=badge.closest('[data-ds]');
      var _ds=badge.dataset.ds||(_cell?_cell.dataset.ds:null);
      EV_EDIT_DS=_ds;
      /* Se abre el carrusel del dia posicionado en el evento pulsado, para
         poder pasar al resto de eventos de ese dia deslizando. */
      if(_ds){openEvDayCarousel(_ds,id);return;}
      var ev=null;
      for(var i=0;i<EVENTS.length;i++){if(EVENTS[i].id===id){ev=EVENTS[i];break;}}
      if(ev)openEvDetail(ev);
    });
  });
  // Click en celda vacía → crear evento con fecha
  document.querySelectorAll('.ev-cell[data-ds]').forEach(function(cell){
    cell.addEventListener('click',function(e){
      if(e.target.classList.contains('ev-badge'))return;
      if(e.target.closest && e.target.closest('.ev-annual-marker,.ev-annual-vip-star-svg,.ev-rut-mark,.ev-day-more,.ev-day-vips'))return;
      openEvForm(null,cell.dataset.ds);
    });
  });
}

/* Las listas: Proximos, Todos, la agenda semanal, la busqueda y el orden, y el
   borrado por pulsacion larga. */
/* Reutiliza el fondo real de la fila bajo cada titulo sticky. Una lectura por
   frame de scroll; sin modificar datos ni repintar el calendario. */
function evLayoutWeekTitles(body){
    if(!body.isConnected)return;
    var bounds=body.getBoundingClientRect();
    body.querySelectorAll('.ev-wk-mgrid').forEach(function(month){
      var titles=Array.from(month.querySelectorAll('.ev-wk-sticky-title')).map(function(el){return {el:el,rect:el.getBoundingClientRect()};}).filter(function(t){return t.rect.bottom>bounds.top&&t.rect.top<bounds.bottom;});
      if(!titles.length)return;
      var days=Array.from(month.querySelectorAll('.ev-wk-day-bg')).map(function(el){return {el:el,rect:el.getBoundingClientRect()};});
      titles.forEach(function(t){
        var bar=Array.from(month.querySelectorAll('.ev-wk-multi')).find(function(el){return el.dataset.id===t.el.dataset.id;});
        if(!bar)return;
        var tint=getComputedStyle(bar).backgroundColor.match(/[\d.]+/g).map(Number);
        var alpha=tint.length>3?tint[3]:1,stops=[];
        days.filter(function(d){return d.rect.bottom>t.rect.top&&d.rect.top<t.rect.bottom;}).forEach(function(row){
          var base=getComputedStyle(row.el).backgroundColor.match(/[\d.]+/g).map(Number);
          var color='rgb('+base.slice(0,3).map(function(c,i){return Math.round(tint[i]*alpha+c*(1-alpha));}).join(',')+')';
          var from=Math.max(0,row.rect.top-t.rect.top),to=Math.min(t.rect.height,row.rect.bottom-t.rect.top);
          stops.push(color+' '+from+'px',color+' '+to+'px');
        });
        if(stops.length)t.el.style.background='linear-gradient(to bottom,'+stops.join(',')+')';
      });
    });
}
/* Solo los títulos de un día con barra alta: dos líneas de texto, y una
   tercera con la elipsis si hay contenido recortado. Sin tocar los eventos. */
function evLayoutMonthDayTitles(root){
  var copies=Array.from(root.querySelectorAll('.ev-month-day-copy'));
  copies.forEach(function(copy){copy.classList.remove('is-overflowing');});
  var overflow=copies.map(function(copy){
    var text=copy.querySelector('.ev-month-title-text');
    return {copy:copy,text:text,mark:copy.querySelector('.ev-month-title-overflow'),clipped:text.scrollHeight>text.clientHeight+1};
  });
  overflow.forEach(function(item){item.copy.classList.toggle('is-overflowing',item.clipped);});
  // Reservar la tercera línea dentro de la barra, también en el tamaño mediano.
  overflow.forEach(function(item){item.clipped=item.text.scrollHeight>item.text.clientHeight+1;});
  overflow.forEach(function(item){item.mark.hidden=!item.clipped;});
}
var EV_MONTH_TITLE_OBSERVER=null;
function _bindEvMonthDayTitles(){
  if(EV_MONTH_TITLE_OBSERVER)EV_MONTH_TITLE_OBSERVER.disconnect();
  var root=document.querySelector('#eventsOverlay .sy-body');
  if(!root||!root.querySelector('.ev-month-day-copy'))return;
  function layout(){if(root.isConnected)evLayoutMonthDayTitles(root);}
  layout();
  if(typeof ResizeObserver!=='undefined'){
    EV_MONTH_TITLE_OBSERVER=new ResizeObserver(layout);
    root.querySelectorAll('.ev-title-day.ev-title-short .ev-month-title-label').forEach(function(label){EV_MONTH_TITLE_OBSERVER.observe(label);});
  }
  if(document.fonts&&document.fonts.status==='loading')document.fonts.ready.then(layout);
}
function _bindEvWeekTitleBackground(){
  var body=document.querySelector('#eventsOverlay .sy-body');
  if(!body)return;
  var tabs=body.querySelector('.econ-sub-tabs');if(tabs)body.style.setProperty('--ev-subtab-h',tabs.offsetHeight+'px');
  if(!body.querySelector('.ev-wk-sticky-title'))return;
  var pending=false;
  function update(){pending=false;evLayoutWeekTitles(body);}
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
  body.addEventListener('scroll',schedule,{passive:true});
  schedule();
}

function evFilterCategories(){
  return [
    {id:'management',title:'Recordatorio Gestiones',kind:'puntual',color:'#328a70',types:['Rec. Gestiones'].concat(Object.keys(EV_MANAGEMENT_SUBTYPES))},
    {id:'plans',title:'Planes y Quedadas',kind:'puntual',color:'#c47631',types:EV_KINDS.puntual.types.filter(evIsPlan)},
    {id:'rehearsals',title:'Ensayos',kind:'puntual',color:'#8c68ad',types:['Ensayos boda']},
    {id:'other',title:'Otros',kind:'puntual',color:'#849a30',types:['Otros']},
    {id:'large',title:'Eventos Grandes',kind:'grande',color:'#3286ac',types:EV_KINDS.grande.types}
  ];
}
function evFilterCategoryFor(value){return evFilterCategories().find(function(g){return g.types.some(function(t){return value===g.kind+'|'+t;});});}
function evListFilterLabel(value){
  if(Array.isArray(value))return value.length?value.map(evListFilterLabel).join(' · '):'Todos';
  if(value==='all')return 'Todos';
  if(value.indexOf('group:')===0){var group=evFilterCategories().find(function(g){return value==='group:'+g.id;});return group?group.title:'Todos';}
  var parts=value.split('|');if(parts.length===1)return menuTitle(value);
  if(parts[1]==='*')return parts[0]==='grande'?'Grandes':'Puntuales';
  return menuTitle(parts[1]==='Rec. Gestiones'?'Recordatorio Gestiones':parts[1])+(parts[1]==='Otros'?' · '+(parts[0]==='grande'?'Grande':'Puntual'):'');
}
function evListFilterMatches(ev,value){
  if(Array.isArray(value))return !value.length||value.some(function(v){return evListFilterMatches(ev,v);});
  if(value==='all')return true;
  if(value.indexOf('group:')===0){var group=evFilterCategories().find(function(g){return value==='group:'+g.id;});return !!group&&getEvKind(ev)===group.kind&&group.types.indexOf(getEvType(ev))>=0;}
  var parts=value.split('|');return parts.length===1?getEvType(ev)===value:getEvKind(ev)===parts[0]&&(parts[1]==='*'||getEvType(ev)===parts[1]);
}
function evToggleListFilter(selected,value){
  if(value==='all')return [];
  var whole=value.indexOf('group:')===0,broad=value.endsWith('|*'),group=evFilterCategoryFor(value);
  var compatible=selected.filter(function(v){
    if(whole)return v.indexOf('group:')===0;
    if(broad)return false;
    var other=evFilterCategoryFor(v);return group&&other&&group.id===other.id;
  });
  // Un tipo global vuelve a Todos al pulsarlo de nuevo.
  if(broad)return selected.length===1&&selected[0]===value?[]:[value];
  var index=compatible.indexOf(value);if(index>=0)compatible.splice(index,1);else compatible.push(value);return compatible;
}
function openEvTypeFilter(){
  var selected=Array.isArray(EV_TYPES_FILTER)?EV_TYPES_FILTER.slice():EV_TYPES_FILTER==='all'?[]:[EV_TYPES_FILTER];
  function isSelected(value){return value==='all'?!selected.length:selected.indexOf(value)>=0;}
  function option(value,label,color){return '<button class="ev-type-option'+(isSelected(value)?' selected':'')+'" style="--event-tone:'+color+'" data-type="'+escHtml(value)+'" aria-pressed="'+isSelected(value)+'">'+escHtml(menuTitle(label))+'</button>';}
  var h='<div class="ev-form-overlay" id="evTypeFilterOv"><div class="ev-form-sheet ev-filter-picker" role="dialog" aria-modal="true" aria-labelledby="evTypeFilterTitle"><div class="ev-filter-header"><button class="sy-back" id="evTypeFilterClose" aria-label="Volver">←</button><h2 id="evTypeFilterTitle">Filtrar Eventos</h2></div>';
  h+='<div class="ev-filter-kind">'+option('all','Todos','#526477')+option('puntual|*','Puntuales','#328a70')+option('grande|*','Grandes','#3286ac')+'</div><div class="ev-filter-groups">';
  evFilterCategories().forEach(function(group){
    var active=group.types.some(function(type){return isSelected(group.kind+'|'+type);});
    h+='<details class="ev-filter-category-group" style="--event-tone:'+group.color+'"'+(active?' open':'')+'><summary aria-label="Desplegar '+group.title+'"><button type="button" class="ev-filter-category-select" data-type="group:'+group.id+'" aria-pressed="'+isSelected('group:'+group.id)+'"><span>'+group.title+'</span></button></summary><div class="ev-type-options">';
    group.types.forEach(function(type){h+=option(group.kind+'|'+type,type==='Rec. Gestiones'?'Recordatorio Gestiones':type,evTypeColor(group.kind,type));});h+='</div></details>';
  });
  h+='</div><p class="ev-filter-help" id="evFilterHelp" role="status"></p><button class="ev-btn primary" id="evTypeFilterDone">Listo</button></div></div>';
  function close(){EV_TYPES_FILTER=selected;cerrarPanel('evTypeFilterWrap','evTypeFilterOv');refreshEvents();}
  var wrap=abrirPanel('evTypeFilterWrap',h,{overlay:'evTypeFilterOv',alCerrar:close});
  wrap.querySelector('#evTypeFilterClose').onclick=close;wrap.querySelector('#evTypeFilterDone').onclick=close;
  function paint(){wrap.querySelectorAll('[data-type]').forEach(function(b){var active=isSelected(b.dataset.type);b.classList.toggle('selected',active);b.setAttribute('aria-pressed',active);});wrap.querySelectorAll('details').forEach(function(card){card.classList.toggle('has-selection',!!card.querySelector('.selected'));});}
  wrap.querySelectorAll('[data-type]').forEach(function(button){button.onclick=function(e){e.preventDefault();e.stopPropagation();var before=selected;selected=evToggleListFilter(selected,button.dataset.type);var removed=before.some(function(v){return v!==button.dataset.type&&selected.indexOf(v)<0;});wrap.querySelector('#evFilterHelp').textContent=removed?'Selección sustituida: combina categorías completas o tipos de una sola categoría.':'';paint();};});paint();
}

function _bindEvListas(){
  _bindEvWeekTitleBackground();
  // Click en items de próximos → panel de alarma (VIP bday → panel cumpleaños)
  document.querySelectorAll('.ev-upcoming-item[data-id]').forEach(function(item){
    item.addEventListener('click',function(e){
      var id=item.dataset.id;var ev=null;
      for(var i=0;i<EVENTS.length;i++){if(EVENTS[i].id===id){ev=EVENTS[i];break;}}
      /* Una sesion de rutina no vive en EVENTS: se recalcula desde su id. */
      if(!ev&&typeof rutEventFromId==='function'){
        var _rf=rutEventFromId(id);
        if(_rf)ev=rutEventsOn(_rf.ds).find(function(session){return session.id===id;})||null;
      }
      if(!ev)return;
      // Cumpleaños VIP → panel de alarma de cumpleaños
      if(ev.id.indexOf('ev-bday-vip-')===0){
        var bday=_findBdayByEvId(ev.id);
        if(bday){openBdayAlarmFromEvents(bday);return;}
      }
      // Evento regular → panel de alarma de evento
      var firstDs=item.dataset.first;
      var firstDate=firstDs?new Date(firstDs+'T00:00:00'):new Date(ev.start+'T00:00:00');
      openEvAlarm(ev,firstDate);
    });
  });
  // Click en item de lista → detail
  document.querySelectorAll('.ev-list-item').forEach(function(item){
    item.addEventListener('click',function(e){
      if(e.target.classList.contains('ev-list-btn'))return;
      /* Si venimos de una pulsacion larga, ya se abrio la hoja de borrado */
      if(item._lpFired&&Date.now()-item._lpFired<800)return;
      var id=item.dataset.id;var ev=null;
      for(var i=0;i<EVENTS.length;i++){if(EVENTS[i].id===id){ev=EVENTS[i];break;}}
      if(ev)openEvDetail(ev);
    });
  });
  var _srch=document.getElementById('evListSearch');
  if(_srch){
    _srch.addEventListener('input',function(){
      EV_LIST_SEARCH=this.value;
      clearTimeout(window._evSrchT);
      window._evSrchT=setTimeout(function(){
        refreshEvents();
        var el=document.getElementById('evListSearch');
        if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);}
      },250);
    });
  }
  var _srchX=document.getElementById('evListSearchX');
  if(_srchX)_srchX.addEventListener('click',function(){EV_LIST_SEARCH='';refreshEvents();});
  document.querySelectorAll('.ev-sort-row .ev-sort-chip[data-sort]').forEach(function(b){
    b.addEventListener('click',function(){EV_LIST_SORT=b.dataset.sort;refreshEvents();});
  });
  var pastChk=document.getElementById('evTypesPast');
  if(pastChk)pastChk.addEventListener('change',function(){EV_TYPES_PAST=this.checked;refreshEvents();});
  var typeSel=document.getElementById('evTypesFilter');
  if(typeSel)typeSel.addEventListener('click',openEvTypeFilter);
  // Click en barras multi-día → detail
  document.querySelectorAll('.ev-multi-bar[data-id]').forEach(function(bar){
    bar.addEventListener('click',function(e){
      e.stopPropagation();
      var id=bar.dataset.id;var ev=null;
      for(var i=0;i<EVENTS.length;i++){if(EVENTS[i].id===id){ev=EVENTS[i];break;}}
      if(ev)openEvDetail(ev);
    });
  });
  // Click en eventos de la agenda semanal (multi-día y chips puntuales)
  document.querySelectorAll('.ev-wk-multi[data-id],.ev-wk-chip[data-id],.ev-wk-travel[data-id]').forEach(function(el){
    el.addEventListener('click',function(e){
      e.stopPropagation();
      var id=el.dataset.id;var ev=null;
      for(var i=0;i<EVENTS.length;i++){if(EVENTS[i].id===id){ev=EVENTS[i];break;}}
      if(ev){openEvDetail(ev,null,null,el.dataset.ds);return;}
      var _rs3=(typeof rutEventFromId==='function')?rutEventFromId(id):null;
      if(_rs3)openRutSesion(_rs3.rutina,_rs3.ds,_rs3.key);
    });
  });
  // Click en celda de día (fecha o zona de chips) en Agenda Semanal → crear evento prefilled
  document.querySelectorAll('.ev-wk-date[data-ds],.ev-wk-chips[data-ds]').forEach(function(cell){
    cell.addEventListener('click',function(e){
      if(e.target.closest('.ev-wk-chip,.ev-wk-multi,.ev-wk-travel'))return;
      var ds=cell.dataset.ds;
      if(ds)openEvForm(null,ds);
    });
  });
  /* Borrar un evento de la lista: solo con PULSACION LARGA, y con deshacer */
  document.querySelectorAll('.ev-list-item[data-id]').forEach(function(item){
    if(typeof addLongPress!=='function')return;
    addLongPress(item,function(){
      var id=item.dataset.id;
      var ev=null;
      for(var i=0;i<EVENTS.length;i++)if(EVENTS[i].id===id){ev=EVENTS[i];break;}
      if(ev)openEvDeleteSheet(ev);
    });
  });
  var evImportEl=document.getElementById('evImport');
  if(evImportEl)evImportEl.addEventListener('click',function(){document.getElementById('evImportFile').click();});
  var evImportFileEl=document.getElementById('evImportFile');
  if(evImportFileEl)evImportFileEl.addEventListener('change',function(e){
    var f=e.target.files[0];if(!f)return;
    var r=new FileReader();
    r.onload=function(evt){
      var arr,incBodas=null;
      try{
        var _raw=JSON.parse(evt.target.result);
        if(Array.isArray(_raw))arr=_raw;                       /* formato antiguo */
        else if(_raw&&Array.isArray(_raw.events)){             /* formato v243 */
          arr=_raw.events;
          if(Array.isArray(_raw.bodas))incBodas=_raw.bodas;
        } else throw new Error();
      }catch(err){showToast('Error al importar el archivo','error');return;}
      var apply=function(mode){
        var data={events:arr};if(incBodas)data.bodas=incBodas;
        applyFullImport(data,mode);refreshEvents();
      };
      if(typeof askImportMode==='function')askImportMode('Eventos: '+f.name+' ('+arr.length+')',apply,renderImportPreview({events:arr,bodas:incBodas,importNotes:_raw.importNotes}));
      else apply('replace');
    };
    r.readAsText(f);
  });
}

/* Gestos y remates: deslizar para cambiar de mes y colocar el resaltado. */
function _bindEvGestos(){
  /* Swipe: navegar en el tiempo (el botón evPrev/evNext solo existe en vistas con nav) */
  addSwipe(document.getElementById('eventsOverlay'),function(){
    if(_evSwipeRutinas(1)||_evSwipeBodas(1)||_evSwipeUpcoming(1))return;
    var b=document.getElementById('evNext');if(b)b.click();
  },function(){
    if(_evSwipeRutinas(-1)||_evSwipeBodas(-1)||_evSwipeUpcoming(-1))return;
    var b=document.getElementById('evPrev');if(b)b.click();
  });
  _bindEvPinch(document.getElementById('eventsOverlay'));
  _bindEvContinuous(document.getElementById('eventsOverlay'));
  requestAnimationFrame(function(){ _positionEvBright(); });
}
/* v611/v614/v615: en Calendario 1 mes o 4 meses, juntar dos dedos (zoom out) abre el Calendario Anual.
   Mientras dura el gesto, el contenido (.sy-body, nunca las cabeceras ni las pestañas) se encoge
   siguiendo a los dedos, así que se puede deshacer antes de soltar; solo al soltar por debajo de
   EV_PINCH_OUT se confirma: el mes se aleja y el Anual entra acercándose desde ese mes.
   No cuenta si el gesto empieza dentro de un panel abierto. */
var EV_PINCH_OUT=0.72;
var EV_PINCH_MIN=0.5;
function _evPinchReduced(){return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;}
/* El mes se aleja y se apaga a la vez que el Anual se enfoca (fundido cruzado). */
function _evPinchLook(ratio){var r=Math.max(EV_PINCH_MIN,Math.min(1.04,ratio)),p=Math.max(0,(1-r)/(1-EV_PINCH_MIN));return {scale:r,opacity:Math.max(.15,1-.85*p)};}
/* Se escalan los hijos de .sy-body, no la caja: así .sy-body (con scroll) recorta lo que se sale
   y nunca se pinta encima de las pestañas ni de la cabecera. Todos alrededor del mismo punto. */
/* v645: desde 4 meses, los filtros (los mismos que los del Anual) se quedan quietos: no se escalan. */
function _evPinchTargets(body,x,y){
  return Array.from(body.children).filter(function(el){return !(EV_VIEW==='quad'&&el.classList.contains('ev-annual-controls'));}).map(function(el){var r=el.getBoundingClientRect();el.style.transformOrigin=(x-r.left)+'px '+(y-r.top)+'px';el.style.willChange='transform,opacity';return el;});
}
function _evPinchSet(els,look){els.forEach(function(el){el.style.transform='scale('+look.scale+')';el.style.opacity=String(look.opacity);});}
function _evPinchClear(els){(els||[]).forEach(function(el){el.style.transform='';el.style.opacity='';el.style.transformOrigin='';el.style.willChange='';});}
function _evPinchAnimate(els,frames,opts,done){
  if(!els.length||!els[0].animate){done&&done();return [];}
  var anims=els.map(function(el){return el.animate(frames,opts);});
  Promise.all(anims.map(function(a){return a.finished.catch(function(){});})).then(function(){done&&done(anims);});
  return anims;
}
/* v615: el Anual aparece mientras se pellizca: una copia pintada encima del contenido (el
   mismo marco de vista previa que el deslizamiento) que llega grande, borrosa y transparente
   y se va enfocando con el gesto; al soltar se cambia a la vista real sin salto. */
function _evPinchAnnualFrame(ov,x,y){
  try{
    var resolve=swipeContentResolver(ov),nodes=resolve();if(!nodes.length)return null;
    var region=swipeLayoutViewport(ov,nodes);
    /* v616: la zona empieza justo bajo la cabecera (.sy-body), donde van los botones del Anual. */
    var body=ov.querySelector('.sy-body'),skip=0;if(body){var br=body.getBoundingClientRect(),top=Math.max(0,br.top);
      /* v645: desde 4 meses la copia empieza bajo los filtros, que siguen a la vista sin velo. */
      var ctl=EV_VIEW==='quad'&&body.querySelector(':scope>.ev-annual-controls');
      if(ctl){skip=Math.max(0,ctl.getBoundingClientRect().bottom-top);top+=skip;}
      region=Object.assign({},region,{top:top,height:Math.min(innerHeight,br.bottom)-top});}
    if(region.width<=0||region.height<=0)return null;
    var html=swipeWithState({EV_VIEW:'annual',EV_EDIT_MODE:false},function(){return swipeFrame('eventsOverlay',renderEvContent(),'full-overlay');});
    /* El Anual real abre arriba (EV_SCROLL_RESET): la copia también. */
    /* Desde 4 meses los filtros reales siguen a la vista: la copia no pinta los suyos encima. */
    var made=swipeLayoutFrame(ov,resolve,Object.assign({},region,{scroll:{scrollTop:0}}),html,'incoming',null,EV_VIEW==='quad'?null:'.ev-annual-controls');
    if(!made)return null;
    /* La copia crece al escalar: un marco fijo del tamaño de la zona de contenido la recorta,
       para que nunca pise las pestañas ni la cabecera. Se escala la copia; el marco no se mueve. */
    var f=made.frame,clip=document.createElement('div');
    clip.className='ev-pinch-clip';clip.setAttribute('aria-hidden','true');
    Object.assign(clip.style,{position:'fixed',left:region.left+'px',top:region.top+'px',width:region.width+'px',height:region.height+'px',overflow:'hidden',pointerEvents:'none',zIndex:f.style.zIndex,contain:'paint'});
    document.body.appendChild(clip);clip.appendChild(f);
    Object.assign(f.style,{position:'absolute',left:'0px',top:'0px',borderRadius:'0',transformOrigin:(x-region.left)+'px '+(y-region.top)+'px',willChange:'transform,opacity,filter'});
    f._clip=clip;
    return f;
  }catch(e){return null;}
}
function _evPinchDrop(f){if(!f)return;if(f._clip)f._clip.remove();else f.remove();}
/* p: 0 al empezar el gesto, 1 al llegar al mínimo. */
function _evPinchProgress(ratio){return Math.max(0,Math.min(1,(1-ratio)/(1-EV_PINCH_MIN)));}
function _evPinchAnnualLook(p){return {transform:'scale('+(1.6-.6*p).toFixed(4)+')',opacity:Math.min(1,p*1.15).toFixed(3),filter:'blur('+(6*(1-p)).toFixed(2)+'px)'};}
function _evPinchFrameSet(f,p){if(!f)return;var l=_evPinchAnnualLook(p);f.style.transform=l.transform;f.style.opacity=l.opacity;f.style.filter=l.filter;}
function _bindEvPinch(ov){
  if(!ov||ov._pinchAdded)return;ov._pinchAdded=true;
  var start=null,els=[],ratio=1,frame=null;
  function dist(t){return Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);}
  function release(){
    if(start===null)return;
    var list=els,r=ratio,f=frame;start=null;els=[];ratio=1;frame=null;
    var look=_evPinchLook(r),from={transform:'scale('+look.scale+')',opacity:look.opacity},p=_evPinchProgress(r);
    if(r<EV_PINCH_OUT){
      var go=function(){
        _evPinchClear(list);var btn=document.getElementById('evViewAnnual');if(btn)btn.click();
        /* La vista real ya está debajo: se quita la copia en el fotograma siguiente. */
        if(f)requestAnimationFrame(function(){requestAnimationFrame(function(){_evPinchDrop(f);});});
      };
      if(_evPinchReduced()||!f||!f.animate){go();return;}
      _evPinchAnimate(list,[from,{transform:'scale('+(EV_PINCH_MIN-.1)+')',opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'},null);
      var a=f.animate([_evPinchAnnualLook(p),_evPinchAnnualLook(1)],{duration:200,easing:'ease-out',fill:'forwards'});
      a.onfinish=function(){_evPinchFrameSet(f,1);a.cancel();go();list.forEach(function(el){el.getAnimations().forEach(function(x){x.cancel();});});};
    }else{
      if(f){if(f.animate&&!_evPinchReduced()){var b=f.animate([_evPinchAnnualLook(p),{transform:'scale(1.6)',opacity:0,filter:'blur(6px)'}],{duration:200,easing:'ease-out',fill:'forwards'});b.onfinish=function(){_evPinchDrop(f);};}else _evPinchDrop(f);}
      if(_evPinchReduced()){_evPinchClear(list);return;}
      list.forEach(function(el){el.style.transform='';el.style.opacity='';});
      _evPinchAnimate(list,[from,{transform:'scale(1.015)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],{duration:260,easing:'ease-out'},function(){_evPinchClear(list);});
    }
  }
  ov.addEventListener('touchstart',function(e){
    if(e.touches.length!==2)return;
    if(frame){_evPinchDrop(frame);frame=null;}
    start=null;
    if(!(EV_VIEW==='cal'||EV_VIEW==='quad')||e.target.closest('.ev-detail-overlay,.ev-form-overlay,.ev-alarm-overlay,.bd-alarm-overlay,.dp-overlay,.imp-mode-ov'))return;
    var body=ov.querySelector('.sy-body');if(!body)return;
    body.getAnimations({subtree:true}).forEach(function(a){if(a.effect&&a.effect.getTiming().iterations!==Infinity)a.cancel();});
    var x=(e.touches[0].clientX+e.touches[1].clientX)/2,y=(e.touches[0].clientY+e.touches[1].clientY)/2;
    start=dist(e.touches);ratio=1;
    els=_evPinchTargets(body,x,y);
    if(!_evPinchReduced()){frame=_evPinchAnnualFrame(ov,x,y);_evPinchFrameSet(frame,0);}
  },{passive:true});
  ov.addEventListener('touchmove',function(e){
    if(start===null||e.touches.length!==2)return;
    if(e.cancelable)e.preventDefault();
    ratio=dist(e.touches)/start;_evPinchSet(els,_evPinchLook(ratio));_evPinchFrameSet(frame,_evPinchProgress(ratio));
  },{passive:false});
  ov.addEventListener('touchend',function(e){if(!e.touches||e.touches.length<2)release();},{passive:true});
  ov.addEventListener('touchcancel',function(){release();},{passive:true});
}

/* Orden visual de las cuatro subpestañas; no se vuelve al inicio al llegar al borde. */
function _evSwipeUpcoming(step){
  var views=EV_SWIPE_ORDER.upcoming,i=views.indexOf(EV_VIEW==='birthdays'?'upcoming':EV_VIEW);
  if(i<0)return false;
  if(views[i+step]){_switchEvView(views[i+step]);refreshEvents(false);}
  return true;
}

function _evSwipeBodas(step){
  if(EV_VIEW!=='bodas')return false;
  var tabs=EV_SWIPE_ORDER.bodas,next=tabs[tabs.indexOf(BODA_SUBTAB)+step];
  if(next){var btn=document.querySelector('[data-bsub="'+next+'"]');if(btn)btn.click();}
  return true;
}

function _evSwipeRutinas(step){
  if(EV_VIEW!=='rutinas')return false;
  var tabs=EV_SWIPE_ORDER.rutinas,next=tabs[tabs.indexOf(RUT_SUBTAB)+step];
  if(next){RUT_SUBTAB=next;refreshEvents(false);}
  return true;
}
