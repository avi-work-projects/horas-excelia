/* ============================================================
   EVENTS — Ventana de eventos y notas
   ============================================================ */

var EV_STORAGE_KEY = 'excelia-events-v1';
var EV_YEAR = new Date().getFullYear();
var EV_MONTH = new Date().getMonth();
var EV_LIST_YEAR = new Date().getFullYear(); // Año de Todos, o 'all'.
var EV_LIST_LAST_YEAR = new Date().getFullYear(); // Vuelta desde Total.
/* Estado por vista — cada calendario guarda su propio año/mes para que sean
   independientes (1-mes recuerda dónde estabas aunque hayas movido Agenda Semanal,
   y viceversa). EV_YEAR/EV_MONTH son siempre los de la vista activa actualmente. */
var EV_VIEW_STATE = {
  cal:    {year: new Date().getFullYear(), month: new Date().getMonth()},
  week:   {year: new Date().getFullYear(), month: new Date().getMonth()},
  annual: {year: new Date().getFullYear()}
};
var EV_SCROLL_RESET = false;  /* fuerza que el proximo refreshEvents no conserve el scroll */
var EV_VIEW = 'cal';  // 'cal' | 'months' | 'upcoming' | 'annual'
var EV_EDIT = null;
var EV_EDIT_DS = null;   /* dia concreto desde el que se abrio el detalle/formulario */
var EV_FORM_CONTAINER = null;  // overlay donde se renderiza el formulario (null = eventsOverlay)
var EV_EDIT_MODE = false;
var EV_BRIGHT_PAST = false;
var EV_ANNUAL_VIEW = 'puentes'; // 'puentes' | 'fiestas'
var EV_ANNUAL_FILTER_HIDDEN = []; // grupos ocultos en el calendario anual/4 meses
/* Grupos de filtro (v244). No son los tipos sueltos: agrupan varias categorias
   para que los chips quepan y sean utiles.
     Grandes   -> todo kind 'grande' menos Asturias
     Asturias  -> aparte, por lo mucho que se usa
     Gestiones -> puntual|Rec. Gestiones y puntual|Médico
     Bodas     -> puntual|Ensayos boda
     P/Q       -> Plan/Quedada y todas sus subcategorías
     Resto     -> otros puntuales y rutinas */
var EV_FILTER_GROUPS = ['Grandes','Asturias','Rec. Gestiones','Plan/Quedada','WM + Rut','Resto','Cumplea\u00f1os VIP'];
/* Etiquetas en SINGULAR: con el plural la estrella de VIP se caia a una
   segunda fila en pantallas estrechas */
/* WM = Wedding Moves (las clases de baile de boda) + Rut = rutinas */
/* Etiquetas cortas a proposito: con los nombres largos los chips se caian
   a una segunda fila en pantallas estrechas. Asturias va con su bandera. */
var EV_FILTER_SHORT  = {'Grandes':'Grande','Asturias':'<img class="ev-chip-flag" src="css/asturias-cross.svg" alt="Asturias">','Rec. Gestiones':'Gest','Plan/Quedada':'P/Q',
  'WM + Rut':'<span class="wm-logo wm-logo-chip" role="img" aria-label="WM"></span>','Resto':'Resto','Cumplea\u00f1os VIP':'<img class="ev-chip-vip" src="VIP.png" alt="VIP">'};
var EV_FILTER_COLOR  = {'Grandes':'#38bdf8','Asturias':'#1d4ed8','Rec. Gestiones':'#34d399','Plan/Quedada':'#fb923c',
  'WM + Rut':'#c08a5a','Resto':'#ff6b6b','Cumplea\u00f1os VIP':'#fbbf24'};
/* Tras que grupo va la linea que separa eventos grandes de puntuales */
var EV_FILTER_SEP_AFTER = 'Asturias';
var EV_FILTER_CYCLE = 0, EV_FILTER_SAVED = null;
function evCycleFilters(){
  if(EV_FILTER_CYCLE===0){EV_FILTER_SAVED=EV_ANNUAL_FILTER_HIDDEN.slice();EV_ANNUAL_FILTER_HIDDEN=EV_FILTER_GROUPS.slice();}
  else if(EV_FILTER_CYCLE===1)EV_ANNUAL_FILTER_HIDDEN=[];
  else{EV_ANNUAL_FILTER_HIDDEN=(EV_FILTER_SAVED||[]).slice();EV_FILTER_SAVED=null;}
  EV_FILTER_CYCLE=(EV_FILTER_CYCLE+1)%3;
}
function evFilterGroup(ev){
  var t=getEvType(ev);
  if(t==='Cumplea\u00f1os VIP')return 'Cumplea\u00f1os VIP';
  if(t==='Asturias')return 'Asturias';
  if(getEvKind(ev)==='grande')return 'Grandes';
  if(t==='Ensayos boda')return 'WM + Rut';
  if(t==='Rutina')return 'Resto';
  if(evIsManagement(t))return 'Rec. Gestiones';
  if(evIsPlan(t))return 'Plan/Quedada';
  return 'Resto';
}
var EV_PREV_VIEW = null;       // para volver al anual al pulsar ←
var EV_QUAD_YEAR = new Date().getFullYear();  // año de inicio del bloque 4 meses
var EV_QUAD_MONTH = new Date().getMonth();    // mes de inicio del bloque 4 meses (0-based)
var EV_TO_SUBTAB = 'puentes';  /* subpestana activa dentro de "Vacaciones Festivos" */
var EV_TYPES_FILTER = 'all';   // 'all', categorías group:id o tipos kind|type de una misma categoría (OR)
var EV_TYPES_PAST = true;
var EV_LIST_SORT = 'fecha';     /* 'fecha' (lo mas cercano primero) | 'categoria' */
var EV_LIST_SEARCH = '';        /* busqueda por titulo o descripcion en "Todos" */      // excluir eventos pasados en Por Tipos (por defecto)
var EV_COLORS = ['#38bdf8','#1d4ed8','#34d399','#fb923c','#ff6b6b','#c084fc','#a3e635'];
var EVENTS = (function(){
  try{
    var stored=appStorage.getItem(EV_STORAGE_KEY);
    if(stored){var arr=JSON.parse(stored);if(Array.isArray(arr)){
      // Migrar eventos amarillos de 'Otros' → lima (#a3e635). VIP bdays mantienen amarillo.
      // Migrar nombres antiguos de tipo: 'Recordatorio de Gestiones' → 'Rec. Gestiones'; 'Planes y Quedadas' → 'Plan/Quedada'
      var changed=false;
      arr.forEach(function(ev){
        if(ev.color==='#fbbf24'&&(!ev.id||ev.id.indexOf('ev-bday-vip-')!==0)){ev.color='#a3e635';changed=true;}
        if(ev.type==='Recordatorio de Gestiones'){ev.type='Rec. Gestiones';changed=true;}
        if(ev.type==='Planes y Quedadas'){ev.type='Plan/Quedada';changed=true;}
        /* v241: clasificar en puntual/grande. Los "Otros" se reparten por
           duracion (1 dia -> puntual con forma; varios dias -> grande con barra) */
        if(ev.kind!=='puntual'&&ev.kind!=='grande'){ev.kind=getEvKind(ev);changed=true;}
      });
      /* v248: una clase de boda por dia (ver bodaNormalizeClasses) */
      if(typeof bodaNormalizeClasses==='function'&&bodaNormalizeClasses(arr))changed=true;
      if(changed)try{appStorage.setItem(EV_STORAGE_KEY,JSON.stringify(arr));}catch(e){}
      return arr;
    }}
  }catch(e){}
  return [];
})();

function saveEvents(){
  appStorage.setItem(EV_STORAGE_KEY,JSON.stringify(EVENTS));
}

/* ── Estado de alarmas por evento (próximos) ── */
var EV_ALARM_SK='excelia-ev-alarm-v1';
var EV_ALARMS_SET={};
function loadEvAlarms(){try{var r=appStorage.getItem(EV_ALARM_SK);if(r)EV_ALARMS_SET=JSON.parse(r);}catch(e){}}
function saveEvAlarms(){try{appStorage.setItem(EV_ALARM_SK,JSON.stringify(EV_ALARMS_SET));}catch(e){}}
function _findBdayByEvId(evId){
  if(evId.indexOf('ev-bday-vip-')!==0||typeof BDAYS==='undefined')return null;
  var _p=evId.replace('ev-bday-vip-','').split('-');
  var _bd=parseInt(_p[0],10),_bm=parseInt(_p[1],10),_sk=_p.slice(2).join('-');
  for(var _i=0;_i<BDAYS.length;_i++){
    var b=BDAYS[_i];if(!b.vip||b.day!==_bd||b.month!==_bm)continue;
    if(b.name.replace(/[^a-z0-9]/gi,'_').toLowerCase()===_sk)return b;
  }
  /* fallback: day+month only */
  for(var _i=0;_i<BDAYS.length;_i++){if(BDAYS[_i].vip&&BDAYS[_i].day===_bd&&BDAYS[_i].month===_bm)return BDAYS[_i];}
  return null;
}
/* Una sesión fija de rutina (no extra) se repite cada semana a la misma hora, y la alarma
   del móvil también (va por día de la semana): configurada una vez, vale para todas las
   semanas con ese día y hora. Clave rutw-<rutina>-<día>-<hora> (v603). */
function evAlarmRepeatKey(evId){
  if(String(evId).indexOf('rut-')!==0||typeof rutEventFromId!=='function')return null;
  var ref=rutEventFromId(evId);if(!ref||!validIsoDate(ref.key))return null;
  var s=rutSessionByKey(ref.rutina,ref.key);if(!s||s.extra||!s.time)return null;
  return 'rutw-'+ref.rutina.id+'-'+new Date(ref.ds+'T12:00:00').getDay()+'-'+s.time;
}
function isEvAlarmSet(evId){
  if(evId.indexOf('ev-bday-vip-')===0&&typeof isBdayAlarmSet==='function'){
    var b=_findBdayByEvId(evId);if(b)return isBdayAlarmSet(b);
  }
  var rk=evAlarmRepeatKey(evId);
  return !!EV_ALARMS_SET[evId]||!!(rk&&EV_ALARMS_SET[rk]);
}
/* v651: el valor guardado puede ser true o {note:'30 min antes'}; ambos cuentan como activada. */
function evAlarmNote(evId){
  var rk=evAlarmRepeatKey(evId),v=EV_ALARMS_SET[evId]||(rk&&EV_ALARMS_SET[rk]);
  return v&&typeof v==='object'&&v.note?String(v.note):'';
}
function setEvAlarmState(evId,bool,note){
  if(evId.indexOf('ev-bday-vip-')===0&&typeof setBdayAlarmState==='function'){
    var b=_findBdayByEvId(evId);if(b){setBdayAlarmState(b,bool);return;}
  }
  var rk=evAlarmRepeatKey(evId);
  if(bool)EV_ALARMS_SET[rk||evId]=note?{note:String(note)}:true;else{delete EV_ALARMS_SET[evId];if(rk)delete EV_ALARMS_SET[rk];}
  saveEvAlarms();
}

function evDk(d){
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}

/* ── Lógica de repetición ────────────────────────────────── */
/* Fecha con día clampado al último del mes: evita el rollover de JS
   (new Date(2027,1,29) → 1-mar) que hacía que un anual del 29-feb
   apareciera el 1-mar y que un mensual del 29/30/31 desapareciera
   en los meses cortos. */
function _evClampDate(y,m,day){
  var last=new Date(y,m+1,0).getDate();
  return new Date(y,m,Math.min(day,last));
}
function eventOccursOn(ev,ds){
  /* Eventos "Otros" con días específicos no consecutivos: solo coincide
     si la fecha está exactamente en el array ev.dates */
  if(ev.dates&&Array.isArray(ev.dates)&&ev.dates.length){
    return ev.dates.indexOf(ds)!==-1;
  }
  var d=new Date(ds+'T00:00:00');
  var start=new Date(ev.start+'T00:00:00');
  var end=ev.end?new Date(ev.end+'T00:00:00'):new Date(start);
  var span=Math.round((end-start)/86400000);
  if(!ev.repeat)return d>=start&&d<=end;
  if(d<start)return false;
  var r=ev.repeat;
  if(r.type==='weekly'){
    for(var w=0;w<=span;w++){
      var oS=new Date(d);oS.setDate(oS.getDate()-w);
      if(oS>=start&&r.weekDays.indexOf(oS.getDay())!==-1)return true;
    }
    return false;
  }
  if(r.type==='monthly-date'){
    var oS=_evClampDate(d.getFullYear(),d.getMonth(),start.getDate());
    if(oS<start)return false;
    var oE=new Date(oS);oE.setDate(oE.getDate()+span);
    return d>=oS&&d<=oE;
  }
  if(r.type==='monthly-first'){
    var oS=new Date(d.getFullYear(),d.getMonth(),1);
    if(oS<start)return false;
    var oE=new Date(oS);oE.setDate(oE.getDate()+span);
    return d>=oS&&d<=oE;
  }
  if(r.type==='yearly'){
    var oS=_evClampDate(d.getFullYear(),start.getMonth(),start.getDate());
    if(oS<start)return false;
    var oE=new Date(oS);oE.setDate(oE.getDate()+span);
    return d>=oS&&d<=oE;
  }
  return false;
}

/* opts.rutinas===false -> sin sesiones de rutina.
   De momento las rutinas SOLO se pintan en el calendario de 1 mes; el resto
   de vistas (anual, 4 meses, agenda semanal, home y resumen) las excluyen. */
function getEventsOn(ds,opts){
  var out=EV_DATE_INDEX&&EV_DATE_INDEX[ds]?EV_DATE_INDEX[ds].slice():EVENTS.filter(function(ev){return eventOccursOn(ev,ds);});
  /* Las rutinas no se guardan como eventos: generan sesiones "virtuales" que
     se cuelan aqui para que los calendarios las pinten sin cambios. */
  if((!opts||opts.rutinas!==false)&&typeof rutEventsOn==='function')out=out.concat(rutEventsOn(ds));
  return out;
}
var EV_NO_RUT = {rutinas:false};

/* ── Identidad de un evento para IMPORTAR sin duplicar ────────────
   Dos exportaciones del mismo evento hechas en dispositivos distintos tienen
   ids distintos, asi que comparar solo por id duplicaria. La firma compara lo
   que de verdad identifica al evento para una persona: que es, como se llama y
   que dias ocupa. El color, las notas o la forma NO entran: si cambian, sigue
   siendo el mismo evento y lo que llega lo actualiza. */
function evSignature(ev){
  var rep=ev.repeat?(ev.repeat.type+':'+((ev.repeat.weekDays||[]).join(''))):'';
  return [getEvKind(ev),getEvType(ev),
    String(ev.title||'').trim().toLowerCase().replace(/\s+/g,' '),
    ev.start,ev.end||ev.start,
    (ev.dates&&ev.dates.length)?ev.dates.slice().sort().join(','):'',
    rep,evStartTime(ev)||'',evEndTime(ev)||'',ev.boda&&ev.boda.coupleId||''].join('|')+(ev.taxModel?'|modelo:'+ev.taxModel:'')+(evIsRomantic(ev)?'|romantico:1':'')+(evIsBirthdayPlan(ev)?'|cumple:1':'')+(evIsDoubtPlan(ev)?'|duda:1':'');
}
/* Fusiona una lista de eventos entrantes sobre EVENTS sin crear duplicados.
   Devuelve el recuento para poder decirselo al usuario. */
function evMergeIncoming(incoming){
  var byId={},bySig={};
  EVENTS.forEach(function(ev,i){byId[ev.id]=i;bySig[evSignature(ev)]=i;});
  var r={nuevos:0,actualizados:0,duplicados:0};
  incoming.forEach(function(ev){
    if(!ev||!ev.start)return;
    if(!ev.id)ev.id='ev-'+Date.now()+'-'+Math.floor(Math.random()*10000);
    if(ev.title)ev.title=String(ev.title).trim();   /* higiene al importar */
    var i=byId[ev.id];
    if(i!==undefined){                     /* mismo id: es el mismo evento */
      var oldSignature=evSignature(EVENTS[i]);if(bySig[oldSignature]===i)delete bySig[oldSignature];
      EVENTS[i]=ev;bySig[evSignature(ev)]=i;r.actualizados++;return;
    }
    var sig=evSignature(ev);
    var j=bySig[sig];
    if(j!==undefined){                     /* mismo contenido con otro id */
      var idPrevio=EVENTS[j].id;
      ev.id=idPrevio;                      /* se conserva el id que ya habia */
      EVENTS[j]=ev;r.duplicados++;return;
    }
    byId[ev.id]=EVENTS.length;bySig[sig]=EVENTS.length;
    EVENTS.push(ev);r.nuevos++;
  });
  return r;
}
function evMergeMsg(r){
  var p=[];
  if(r.nuevos)p.push(r.nuevos+' nuevo'+(r.nuevos>1?'s':''));
  if(r.actualizados)p.push(r.actualizados+' actualizado'+(r.actualizados>1?'s':''));
  if(r.duplicados)p.push(r.duplicados+' ya existía'+(r.duplicados>1?'n':''));
  return p.length?p.join(' · '):'sin cambios';
}

/* ── Tope de la columna derecha: EV_MAX_PUNT_DIA puntuales por dia ──
   Devuelve la primera fecha 'YYYY-MM-DD' que se pasaría del límite al
   guardar newEv (null = se puede guardar). excludeId: id del evento que se
   está editando (no cuenta contra sí mismo). */
function _fmtDayEs(ds){return ds.slice(8,10)+'/'+ds.slice(5,7)+'/'+ds.slice(0,4);}
var EV_MAX_BAR_DIA=2;
function evBarLimitExceeded(ev,excludeId){
  var size=evBarSize(ev),end=ev.end||ev.start;
  var others=EVENTS.filter(function(ex){return ex.id!==excludeId&&isEvBarAlways(ex)&&evBarSize(ex)===size&&ex.start<=end&&(ex.end||ex.start)>=ev.start;});
  var dates=[ev.start].concat(others.map(function(ex){return ex.start<ev.start?ev.start:ex.start;})).sort();
  for(var i=0;i<dates.length;i++){
    var day=dates[i];
    if(others.filter(function(ex){return eventOccursOn(ex,day);}).length>=EV_MAX_BAR_DIA)return day;
  }
  return null;
}
function evDayLimitExceeded(newEv,excludeId){
  if(isEvBarAlways(newEv))return evBarLimitExceeded(newEv,excludeId);
  var days=[],i,g;
  if(newEv.dates&&newEv.dates.length){
    days=newEv.dates.slice(0,400);
  }else{
    var s=new Date(newEv.start+'T00:00:00');
    var e=new Date((newEv.end||newEv.start)+'T00:00:00');
    for(var d=new Date(s),g=0;d<=e&&g<400;d.setDate(d.getDate()+1),g++)days.push(evDk(d));
  }
  if(newEv.repeat){
    /* Recurrentes: comprobar el próximo año de ocurrencias */
    var t=new Date();t.setHours(0,0,0,0);
    for(i=0;i<366;i++){
      var dd=new Date(t);dd.setDate(dd.getDate()+i);
      var ds2=evDk(dd);
      if(eventOccursOn(newEv,ds2)&&days.indexOf(ds2)===-1)days.push(ds2);
    }
  }
  /* Solo cuentan los que compiten por la columna derecha: ni los cumpleanos
     VIP ni las sesiones de rutina (que van a la izquierda y tienen su propio
     tope), ni los eventos grandes (que son barras, no marcadores). */
  for(i=0;i<days.length;i++){
    var n=0;
    for(var j=0;j<EVENTS.length;j++){
      var ex=EVENTS[j];
      if(excludeId&&ex.id===excludeId)continue;
      if(ex.id.indexOf('ev-bday-vip-')===0)continue;
      if(typeof getEvKind==='function'&&getEvKind(ex)==='grande')continue;
      if(eventOccursOn(ex,days[i]))n++;
    }
    if(n>=EV_MAX_PUNT_DIA)return days[i];
  }
  return null;
}
/* Cuantas sesiones de rutina hay ya ese dia (sin contar una rutina concreta) */
function rutDayCount(ds,excluirId){
  if(typeof rutEventsOn!=='function')return 0;
  return rutEventsOn(ds).filter(function(ev){
    return !(excluirId&&ev._rut&&ev._rut.id===excluirId);
  }).length;
}

function hasUpcomingEvent(){
  var t=new Date();t.setHours(0,0,0,0);
  for(var i=0;i<7;i++){
    var d=new Date(t);d.setDate(d.getDate()+i);
    if(getEventsOn(evDk(d)).length)return true;
  }
  return false;
}

function updateEventsBtn(){
  var isActive=hasUpcomingEvent()&&EVENTS.length>0;
  var homeBtn=document.getElementById('eventsBtn');
  if(homeBtn){if(isActive)homeBtn.classList.add('events-active');else homeBtn.classList.remove('events-active');}
  document.querySelectorAll('.nav-bar-btn[data-nav="events"]').forEach(function(b){
    if(isActive)b.classList.add('events-active');else b.classList.remove('events-active');
  });
}

/* ── Helper: marcador puntual para calendarios anual/quad ──
   Sustituye al antiguo .ev-annual-dot. Usa la forma del evento si existe
   (solo eventos "Otros" pueden tener shape personalizada).
   Shapes válidas: circle | square | diamond | x-thick | x-thin | rounded.
   Defaults: dot circular (= comportamiento previo). */
function evDefaultShape(ev){
  var t=getEvType(ev);
  if(t==='Ensayos boda')return 'x-boda';   /* aspa bicolor: pareja + franja horaria */
  if(t==='Rec. Gestiones')return 'diamond'; /* identificador histórico del hexágono */
  if(evPlanOptionShape(ev))return evPlanOptionShape(ev);
  if(evFixedSymbol(t))return evFixedSymbol(t);
  if(t==='Otros')return 'circle';
  return 'rounded';
}
function evMarkerHtml(ev,pastClass,sizeClass,defaultShape,ds){
  var color=getEvDisplayColor(ev);
  var type=getEvType(ev);
  var shape=evPlanOptionShape(ev)||evFixedSymbol(type)|| (type==='Ensayos boda'?'x-boda':(ev.shape||defaultShape||'circle'));
  var badge=evPlanBadge(ev);
  var pmk=pastClass||'';
  var sz=sizeClass?(' '+sizeClass):'';
  var dsAttr=ds?(' data-ds="'+ds+'"'):'';
  if(shape==='x-boda'&&typeof evBodaSvg==='function'){
    return '<span class="ev-annual-marker ev-shape-x-boda'+pmk+sz+'" data-id="'+ev.id+'"'+dsAttr+'>'+evBodaSvg(ev)+'</span>';
  }
  /* Todas las formas se dibujan con evShapeSvg() → mismo grosor de borde
     (EV_SHAPE_BW) y escalado automático al tamaño del contenedor. */
  return '<span class="ev-annual-marker ev-shape-'+shape+(evIsManagement(type)?' ev-management-mark':'')+(badge&&badge.doubt?' ev-plan-doubt':'')+pmk+sz+'" data-id="'+ev.id+'"'+dsAttr+' style="color:'+color+'"'+(badge?' title="'+evBadgeTitle(badge)+'"':'')+'>'+evShapeSvg(shape,badge)+'</span>';
}
/* Marcador "+" (hay más eventos de los que caben en el día) */
function evMorePlusHtml(extraClass){
  return '<span class="ev-annual-marker ev-marker-more'+(extraClass?' '+extraClass:'')+'">'+evMorePlusSvg()+'</span>';
}
/* Otros sin relleno abre el día, seguido de las gestiones por prioridad.
   Anual/4 meses muestran los tres primeros antes del "+"; el resto conserva
   su orden, con los ensayos ordenados entre sí por hora. */
var EV_MARK_ORDER = {'Llamada':0,'Médico':1,'Dentista':2,'Peluquería':3,'Rec. Gestiones':4};
function evMarkPriority(ev){
  if(!ev)return 9;                       /* cumpleanos VIP y demas: al final */
  if(getEvKind(ev)==='puntual'&&getEvType(ev)==='Otros'&&['wave','x-outline','circle-plus'].indexOf(ev.shape)>=0)return -1;
  var p=EV_MARK_ORDER[getEvType(ev)];
  return (p===undefined)?(evIsManagement(getEvType(ev))?4:9):p;
}
/* Hora de una clase de boda en minutos (para ordenarlas); las que no tienen
   hora van al final de su grupo. */
function evBodaMinutes(ev){
  var t=ev&&ev.boda&&ev.boda.time;
  if(!t)return 99999;
  var p=String(t).split(':');
  return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0);
}
/* Ordena conservando el orden original dentro de cada prioridad.
   getEv permite pasar listas de objetos que envuelven al evento.
   Ademas, las CLASES DE BODA se ordenan entre si por hora: se reordenan solo
   entre ellas y ocupan las mismas posiciones que ya tenian, para no alterar el
   orden del resto de categorias. */
function evSortMarks(list,getEv){
  function ev0(x){return getEv?getEv(x):x;}
  var out=list.map(function(x,i){return {x:x,i:i,p:evMarkPriority(ev0(x))};})
    .sort(function(a,b){return evCompareOrder(ev0(a.x),ev0(b.x))||(a.p-b.p)||(a.i-b.i);})
    .map(function(o){return o.x;});
  var pos=[],clases=[];
  out.forEach(function(x,i){
    var e=ev0(x);
    if(e&&getEvType(e)==='Ensayos boda'){pos.push(i);clases.push(x);}
  });
  if(clases.length>1){
    clases.sort(function(a,b){return evBodaMinutes(ev0(a))-evBodaMinutes(ev0(b));});
    pos.forEach(function(p,k){out[p]=clases[k];});
  }
  return out;
}
/* Distribución de marcadores puntuales en anual/4-meses:
   1 → cuadrado entero · 2 → izquierda/derecha · 3 → pirámide · 4 → cubo 2×2
   >4 → 3 marcadores + "+" en la 4ª posición. */
/* Topes de un mismo dia, uno por columna del calendario de 1 mes. Antes
   habia un unico tope de 8 para todo junto, y las rutinas y los cumpleanos
   VIP se comian el sitio de los eventos de verdad. */
var EV_MAX_PUNT_DIA = 5;     /* columna derecha: eventos puntuales */
var EV_MAX_RUT_DIA  = 3;     /* columna izquierda: sesiones de rutina */
/* 1-mes: huecos de la columna derecha (eventos puntuales). Si hay mas, el
   ultimo hueco se convierte en el "+" que abre el carrusel del dia. */
var EV_CAL_CORNER_STACK = 5;
/* Cumpleanos VIP que caben el mismo dia en la columna izquierda */
var EV_MAX_VIP_DIA = 3;
var EV_CAL_VIP_MAX = EV_MAX_VIP_DIA;   /* nombre antiguo, lo usa el render */
/* Checks de la subpestana Proximos, en positivo: marcados = se ven */
var EV_UP_SHOW_RUT = true;
var EV_UP_SHOW_BODA = true;
function evAnnualXsHtml(items){
  if(!items.length)return '';
  var n=items.length;
  var shown=items;
  if(n>4)shown=items.slice(0,3).concat([evMorePlusHtml()]);
  return '<div class="ev-annual-xs ev-xs-n'+Math.min(n,4)+'">'+shown.join('')+'</div>';
}
/* ── Helper: estrella VIP como SVG (relleno dorado + borde negro)
   Sustituye al emoji ⭐ que dependía del render del SO y no casaba con
   el tamaño del resto de markers. ── */
function vipStarSvgHtml(id,pastClass,sizeClass){
  var pmk=pastClass||'';
  var sz=sizeClass?(' '+sizeClass):'';
  var svg='<svg viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet">'
    +'<polygon points="12,2 14.9,8.6 22,9.3 16.5,14.1 18.2,21 12,17.3 5.8,21 7.5,14.1 2,9.3 9.1,8.6" '
    +'fill="#fbbf24" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/>'
    +'</svg>';
  return '<span class="ev-annual-vip-star-svg'+pmk+sz+'" data-id="'+id+'">'+svg+'</span>';
}
function vipIconHtml(id,pastClass,layer){
  return '<span class="ev-annual-vip-star-svg ev-month-vip'+(pastClass||'')+'"'+(layer===undefined?'':' style="z-index:'+layer+'"')+' data-id="'+escHtml(id)+'"><img src="VIP.png" alt="VIP"></span>';
}

/* ── Render: próximos eventos (3 semanas) ───────────────── */
/* VIP bdays: solo si caen en los próximos 7 días */
function evIsoDate(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function _isVipBdayTooFar(ev,firstDate,today){
  if(ev.id.indexOf('ev-bday-vip-')!==0)return false;
  return Math.round((firstDate-today)/86400000)>=7;
}
/* Marcador de la tarjeta de Proximos: la misma forma y el mismo color que
   se ve en el calendario. Los eventos grandes no tienen forma (son barras),
   asi que conservan su pastilla de color. */
function evUpcomingMarkHtml(ev){
  if(ev.id.indexOf('ev-bday-vip-')===0)return vipStarSvgHtml(ev.id,'','ev-marker-up');
  if(ev._rut&&typeof rutIconSvg==='function'){
    var r=ev._rut;
    return '<span class="ev-rut-mark ev-marker-up'+(ev._rutSkip?' rut-skip'+(rutIconOf(ev._rut)==='padel'?' rut-skip-slash':''):'')+'">'+rutIconSvg(rutIconOf(r),rutDisplayColor(r))+'</span>';
  }
  if(typeof isEvBarAlways==='function'&&isEvBarAlways(ev))
    return '<span class="ev-up-bar" style="background:'+getEvDisplayColor(ev)+'"></span>';
  return evMarkerHtml(ev,'','ev-marker-up',evDefaultShape(ev),evIsoDate(new Date(ev.start+'T00:00:00')));
}

/* ── Reparto de barras en filas y orden de capas ───────────────────
   Las barras de eventos grandes se apilan asi (de arriba a abajo):
     marcadores puntuales > barra fina > media > gruesa > perimetro de puente
   Por eso el reparto en filas se hace POR GROSOR: dos barras del mismo grosor
   que se solapan van a filas distintas (y la franja se estrecha para que
   quepan), mientras que dos de grosor distinto comparten fila y se superponen,
   quedando la mas fina visible encima de la mas gruesa. */
var EV_BAR_Z = {sm:3, md:2, lg:1};
function _evRowOcc(){return {lg:[[],[],[]], md:[[],[],[]], sm:[[],[],[]]};}
/* Categorias que comparten el dia de relevo. Otros tambien participa cuando
   ambas barras tienen el mismo grosor (preferencia revisada por el usuario). */
var EV_COMPARTE_DIA = {'Viaje':1, 'Asturias':1, 'Casa Rural':1, 'Otros':1};
function evComparteDia(ev){
  return getEvKind(ev)==='grande' && !!EV_COMPARTE_DIA[getEvType(ev)];
}
/* ¿Chocan de verdad dos TROZOS, o solo se rozan? Solo geometria: "rozarse" es
   que uno ACABE justo en la columna en que el otro EMPIEZA. */
function _evSoloSeRozan(aS,aE,bS,bE){
  if(aE<bS||aS>bE)return false;                       /* ni se tocan */
  if(Math.max(aS,bS)!==Math.min(aE,bE))return false;  /* pisan mas de un dia */
  return (aE===bS)||(bE===aS);
}
/* La decision completa, ya con el evento delante.
   OJO con `unDia`: mira la duracion del EVENTO, no la del trozo. Un trozo de
   una sola columna puede ser una barra larga cortada por el fin de semana o
   por el cambio de mes; eso no la convierte en un evento de un dia. Cuando se
   miraba el trozo, un evento que empezaba en domingo y seguia la semana
   siguiente no compartia ese domingo. */
function _evTrozosSeRozan(a,b){
  if(a.unDia||b.unDia)return false;
  if(evBarSize(a.ev)==='sm'||evBarSize(b.ev)==='sm')return false;
  if(!evComparteDia(a.ev)||!evComparteDia(b.ev))return false;
  if((getEvType(a.ev)==='Otros'||getEvType(b.ev)==='Otros')&&evBarSize(a.ev)!==evBarSize(b.ev))return false;
  if(a.ev.end!==b.ev.start&&b.ev.end!==a.ev.start)return false;
  return _evSoloSeRozan(a.cs,a.ce,b.cs,b.ce);
}
function _evAssignRow(it,rowOcc){
  var occ=rowOcc[evBarSize(it.ev)]||rowOcc.md;
  for(var r=0;r<3;r++){
    var ok=true;
    for(var j=0;j<occ[r].length;j++){
      var o=occ[r][j];
      if(it.cs<=o.ce&&it.ce>=o.cs&&!_evTrozosSeRozan(it,o)){ok=false;break;}
    }
    if(ok){it.row=r;occ[r].push(it);break;}
  }
}
/* Marca que barras tienen que ceder media casilla en su primer o ultimo dia.
   Se mira contra TODAS las barras de la semana, no solo las de su fila: si el
   dia se comparte, se comparte se pinte donde se pinte. */
function evBarTravelTimes(ev){
  var times={start:evStartTime(ev),end:evEndTime(ev)};
  evTramos(ev).forEach(function(tr){if(tr.t.time)times[tr.k==='ida'?'start':'end']=tr.t.time;});
  return times;
}
function _evMarcarMitades(lista,travelTimes){
  lista.forEach(function(a){
    var times=travelTimes?evBarTravelTimes(a.ev):{start:evStartTime(a.ev),end:null};
    var end=evMinutosDe(times.end);
    a.halfL=!!(a.starts&&evMinutosDe(times.start)>=13*60);
    a.halfR=!!(a.ends&&end!==null&&end<13*60);
    // Datos antiguos contradictorios en un solo día no deben ocultar la barra.
    if(a.ev.start===(a.ev.end||a.ev.start)&&a.halfL&&a.halfR)a.halfR=false;
    if(a.row<0)return;
    lista.forEach(function(b){
      if(a===b||b.row<0)return;
      if(!_evTrozosSeRozan(a,b))return;
      if(b.ce===a.cs)a.halfL=true;   /* la otra acaba donde esta empieza */
      if(b.cs===a.ce)a.halfR=true;   /* la otra empieza donde esta acaba */
    });
  });
}
/* Margen en linea para ceder media casilla. El porcentaje de un margen en un
   elemento de rejilla se mide sobre el ancho de SU area, asi que media casilla
   de una barra de N dias es 50%/N. */
function _evMitadesStyle(it){
  var n=(it.ce-it.cs+1)||1;
  var s='';
  if(it.halfL)s+=';margin-left:calc(50% / '+n+')';
  if(it.halfR)s+=';margin-right:calc(50% / '+n+')';
  return s;
}
function evBarZ(ev){return EV_BAR_Z[evBarSize(ev)]||2;}
/* v643: la barra que lleva la línea por otra del mismo grosor va una capa por encima; si no,
   la otra se pintaba después y tapaba la línea. */
function evItemZ(it){return evBarZ(it.ev)+(it.haloSame?1:0);}

/* Repartir SOLO las columnas compartidas. Los tramos consecutivos con igual
   altura se fusionan; los cortes de semana/mes no alteran el criterio. */
function _evBarSegments(it,lista,inMonth){
  var out=[];
  for(var day=it.cs;day<=it.ce;day++){
    var active=lista.filter(function(b){
      return b.cs<=day&&b.ce>=day&&evBarSize(b.ev)===evBarSize(it.ev);
    }).sort(function(a,b){
      /* Monitoring va siempre en la línea de abajo (la última): así sigue
         continua y las barras finas que coincidan se apilan encima. */
      return (isMonitoring(a.ev)?1:0)-(isMonitoring(b.ev)?1:0)||a.ev.start.localeCompare(b.ev.start)||String(a.ev.id).localeCompare(String(b.ev.id));
    });
    var lanes=[],lane=0;
    active.forEach(function(b){
      var k=0;
      while(lanes[k]&&lanes[k].some(function(a){return !_evTrozosSeRozan(a,b);}))k++;
      if(!lanes[k])lanes[k]=[];
      lanes[k].push(b);
      if(b===it)lane=k;
    });
    var n=lanes.length,inside=inMonth?inMonth[day]:true;
    var overlap=lista.some(function(b){return b!==it&&b.cs<=day&&b.ce>=day;});
    var prev=out[out.length-1];
    if(prev&&prev.n===n&&prev.lane===lane&&prev.dentro===inside&&prev.overlap===overlap)prev.ce=day;
    else out.push({cs:day,ce:day,n:n,lane:lane,dentro:inside,overlap:overlap});
  }
  return out;
}
function _evBarBand(ev,annual){
  var size=evBarSize(ev);
  var band=annual?{lg:[17.5,55],md:[34.4,34.1],sm:[77,20.9]}:
    {lg:[17.5,65],md:[36.5,42],sm:[87,20]};
  return band[size];
}
/* En el mes, la barra fina que cruza una gruesa baja un 10 % de la fila para pasar entera su borde
   inferior. Va en la geometría (no en píxeles) para que barra, título y línea de separación coincidan. */
var EV_UNDER_SHIFT=10;
function _evItemExtent(it,tr,annual){
  var e=_evBarExtent(it.ev,tr,annual);
  return !annual&&it.under?{top:e.top+EV_UNDER_SHIFT,bottom:e.bottom+EV_UNDER_SHIFT}:e;
}
function _evBarSegmentStyle(ev,tr,annual,shift){
  var extent=_evBarExtent(ev,tr,annual);if(shift)extent={top:extent.top+shift,bottom:extent.bottom+shift};
  return ';position:relative;align-self:start;transform:none;min-height:0;box-sizing:border-box'
    +';top:'+extent.top+'%;height:'+(extent.bottom-extent.top)+'%';
}
function _evBarExtent(ev,tr,annual){
  var b=_evBarBand(ev,annual),height=b[1]/tr.n,top=b[0]+height*tr.lane;
  if(evBarSize(ev)==='sm'&&tr.n>1){
    height=b[1];top=b[0]-(tr.n-1-tr.lane)*(height+2.4);
    return {top:top,bottom:top+height};
  }
  return {top:top+(tr.lane>0?1.2:0),bottom:top+height-(tr.lane<tr.n-1?1.2:0)};
}

/* Un unico contorno para todos los escalones: sin bordes interiores ni gaps
   de rejilla entre los tramos del mismo evento. El SVG escala sin pixelarse. */
function _evRoundedOutline(vertices,rx,ry,days,roundStart,roundEnd,cornerLimit){
  var points=vertices.filter(function(p,i){
    var prev=vertices[(i+vertices.length-1)%vertices.length];
    return p[0]!==prev[0]||p[1]!==prev[1];
  });
  points=points.filter(function(p,i){
    var prev=points[(i+points.length-1)%points.length],next=points[(i+1)%points.length];
    return !((p[0]===prev[0]&&p[0]===next[0])||(p[1]===prev[1]&&p[1]===next[1]));
  });
  function near(p,q,rX,rY){
    var dx=q[0]-p[0],dy=q[1]-p[1];
    var squareEnd=(q[0]===0&&!roundStart)||(q[0]===1000&&!roundEnd);
    var f=Math.min(squareEnd?1:.5,dx?rX/Math.abs(dx):rY/Math.abs(dy));
    return [p[0]+dx*f,p[1]+dy*f];
  }
  return points.map(function(p,i){
    var prev=points[(i+points.length-1)%points.length],next=points[(i+1)%points.length];
    var outer=p[0]===0||p[0]===1000;
    if((p[0]===0&&!roundStart)||(p[0]===1000&&!roundEnd))return (i?' L ':'M ')+p.join(' ');
    var cap=outer?Math.min(Math.abs((prev[0]===p[0]?prev:next)[1]-p[1])/2,cornerLimit||Infinity):ry;
    var rX=outer?cap/days:rx,rY=outer?cap:ry;
    var entry=near(p,prev,rX,rY);
    var exit=near(p,next,rX,rY);
    var corner=outer?' A '+Math.abs(entry[0]-exit[0])+' '+Math.abs(entry[1]-exit[1])+' 0 0 1 '+exit.join(' '):
      ' Q '+p.join(' ')+' '+exit.join(' ');
    return (i?' L ':'M ')+entry.join(' ')+corner;
  }).join('')+' Z';
}
/* Apagar el color sin transparencia: no deja ver las casillas o barras debajo. */
function _evBarMutedColor(color,inside){
  return inside?color:'color-mix(in srgb, '+color+' 35%, var(--bg) 65%)';
}
/* La máscara sigue las casillas, sin partir la geometría, repetir el título
   ni crear bordes dentro de un viaje que aún está en curso. */
function _evBarPast(it,week,today,inMonth){
  /* Los días del mes vecino ya están apagados por _evBarMutedColor,
     igual que sus marcadores: no aplicar una segunda atenuación. */
  if(inMonth===false)return {cls:'',style:'',pct:0};
  if(week[it.ce]<today)return {cls:' past-bar',style:'',pct:100};
  if(week[it.cs]>=today)return {cls:'',style:'',pct:0};
  var elapsed=0;
  for(var day=it.cs;day<=it.ce&&week[day]<today;day++)elapsed++;
  var left=it.halfL?.5:0,right=it.halfR?.5:0;
  var percent=100*(elapsed-left)/(it.ce-it.cs+1-left-right);
  return {cls:' ev-part-past',style:';--ev-bar-past:'+percent.toFixed(4)+'%',pct:percent};
}
/* Orden de grosor de las barras: decide cuál queda por debajo de cuál. */
var EV_BAR_RANK={sm:1,md:2,lg:3};
var EV_HALO_SEQ=0; /* ids únicos de los recortes de la línea de separación */
var EV_HALO_PAD=4;
/* ¿La barra «it» queda encima de otra más gruesa y la toca de verdad? Coinciden en
   algún día y sus franjas verticales se solapan; compartir días sin tocarse no cuenta. */
/* Rectángulos (en columnas y % de alto de la fila) donde el trozo «tr» de la barra
   «it» queda sobre una barra más gruesa. Solo ahí va la línea blanca de separación. */
/* v610: entre dos barras del mismo grosor, la más corta (la que queda encajada en la
   otra, que se escalona a su alrededor) lleva también la línea; si no, se fundían. */
function _evBarEvDays(ev){return Math.round((new Date(ev.end||ev.start)-new Date(ev.start))/86400000);}
function _evBarHaloSame(it,other){
  if(EV_BAR_RANK[evBarSize(other.ev)]!==EV_BAR_RANK[evBarSize(it.ev)])return false;
  var a=_evBarEvDays(it.ev),b=_evBarEvDays(other.ev);
  return a<b||(a===b&&String(it.ev.id)>String(other.ev.id));
}
function _evBarHaloRects(it,tr,lista,annual){
  var ea=_evItemExtent(it,tr,annual),rects=[];
  lista.forEach(function(other){
    if(other===it||other.cs>tr.ce+1||other.ce<tr.cs-1)return;
    if(_evBarHaloSame(it,other)){
      /* Mismo grosor: van en franjas contiguas. La línea rodea la barra por donde la otra
         la toca (encima y a los lados), sin bajar por debajo de la base común. */
      var top=Infinity,bottom=-Infinity;
      _evBarSegments(other,lista,null).forEach(function(b){
        if(b.cs>tr.ce+1||b.ce<tr.cs-1)return;
        var eb=_evItemExtent(other,b,annual);if(Math.min(ea.bottom,eb.bottom)-Math.max(ea.top,eb.top)<=-EV_HALO_PAD)return;
        top=Math.min(top,eb.top);bottom=Math.max(bottom,eb.bottom);
      });
      if(top<bottom)rects.push({x0:Math.max(other.cs,tr.cs-.25),x1:Math.min(other.ce+1,tr.ce+1.25),top:top-EV_HALO_PAD,bottom:Math.min(bottom,ea.bottom)});
      return;
    }
    if(EV_BAR_RANK[evBarSize(other.ev)]<=EV_BAR_RANK[evBarSize(it.ev)]||other.cs>tr.ce||other.ce<tr.cs)return;
    _evBarSegments(other,lista,null).forEach(function(b){
      var c0=Math.max(tr.cs,b.cs),c1=Math.min(tr.ce,b.ce);if(c0>c1)return;
      var eb=_evItemExtent(other,b,annual);if(Math.min(ea.bottom,eb.bottom)-Math.max(ea.top,eb.top)<=0)return;
      /* Se amplía un poco (EV_HALO_PAD, % de la fila) para tapar también el borde de la barra de debajo donde toca a la de encima. */
      rects.push({x0:c0+(other.halfL&&c0===other.cs?.5:0),x1:c1+1-(other.halfR&&c1===other.ce?.5:0),top:eb.top-EV_HALO_PAD,bottom:eb.bottom+EV_HALO_PAD});
    });
  });
  return rects;
}
/* Una pieza por zona: el contorno de la barra (sombra de 1,5 px color fondo) recortado
   al rectángulo de la barra de debajo. No lleva la atenuación de días pasados. */
function _evBarHaloHtml(it,tr,lista,annual,cls,style){
  var ea=_evItemExtent(it,tr,annual),h=ea.bottom-ea.top;
  var start=tr.cs+(it.halfL&&tr.cs===it.cs?.5:0),end=tr.ce+1-(it.halfR&&tr.ce===it.ce?.5:0),w=end-start;
  return _evBarHaloRects(it,tr,lista,annual).map(function(r){
    var left=r.x0<=start?'-3px':(100*(r.x0-start)/w)+'%',right=r.x1>=end?'-3px':(100*(end-r.x1)/w)+'%';
    var top=(100*(r.top-ea.top)/h)+'%';
    var bottomInset=100*(ea.bottom-r.bottom)/h;
    var bottom=bottomInset+'%';
    return '<div class="'+cls+'" aria-hidden="true" style="'+style+';clip-path:inset('+top+' '+right+' '+bottom+' '+left+')"></div>';
  }).join('');
}
/* ¿Lleva línea por una barra del mismo grosor? No baja como la que pisa a una más gruesa. */
function _evBarNextToSame(it,lista){return lista.some(function(o){return o!==it&&o.row>=0&&o.cs<=it.ce&&o.ce>=it.cs&&_evBarHaloSame(it,o);});}
function _evBarOverThicker(it,lista,annual){
  return lista.some(function(other){
    if(other===it||EV_BAR_RANK[evBarSize(other.ev)]<=EV_BAR_RANK[evBarSize(it.ev)]||other.cs>it.ce||other.ce<it.cs)return false;
    var mine=_evBarSegments(it,lista,null),theirs=_evBarSegments(other,lista,null);
    return mine.some(function(a){var ea=_evBarExtent(it.ev,a,annual);
      return theirs.some(function(b){if(b.ce<a.cs||b.cs>a.ce)return false;var eb=_evBarExtent(other.ev,b,annual);return Math.min(ea.bottom,eb.bottom)-Math.max(ea.top,eb.top)>0;});});
  });
}
function _evSteppedBar(it,segments,annual,showTitle,week,today){
  var groups=[];
  segments.forEach(function(tr){
    var g=groups[groups.length-1];
    if(!g||g[0].dentro!==tr.dentro){g=[];groups.push(g);}
    g.push(tr);
  });
  var titleGroup=groups.findIndex(function(g){return g[0].dentro;});
  if(titleGroup<0)titleGroup=0;
  /* Un único contorno para toda la semana: cada trozo (dentro o fuera del mes)
     enseña solo su parte con su propio viewBox. Así el cambio de alto en la
     frontera del mes se redondea igual que dentro de la barra, sin escalón recto. */
  var allFirst=segments[0],allLast=segments[segments.length-1];
  var allLeft=it.halfL&&allFirst.cs===it.cs?.5:0,allRight=it.halfR&&allLast.ce===it.ce?.5:0;
  var allDays=allLast.ce-allFirst.cs+1,allVisible=allDays-allLeft-allRight;
  function wholeX(column){return Math.max(0,Math.min(1000,1000*(column-allFirst.cs-allLeft)/allVisible));}
  var allPts=segments.map(function(tr){var extent=_evItemExtent(it,tr,annual);return {x:wholeX(tr.cs),end:wholeX(tr.ce+1),top:10*extent.top,bottom:10*extent.bottom};});
  var allVertices=[];
  allPts.forEach(function(p){allVertices.push([p.x,p.top],[p.end,p.top]);});
  allPts.slice().reverse().forEach(function(p){allVertices.push([p.end,p.bottom],[p.x,p.bottom]);});
  var wholePath=_evRoundedOutline(allVertices,60/(annual?allDays:allVisible),annual?30:60,annual?allDays:allVisible,
    it.starts&&allFirst.cs===it.cs,it.ends&&allLast.ce===it.ce,!annual&&!isEvMultiDayPlan(it.ev)?60:null);
  /* El borde de fondo solo lo lleva la barra que queda encima de otra más gruesa,
     en los tramos donde se solapan; abajo se recorta lo que en el mes baja por
     debajo de la barra gruesa (ev-bar-under), para que nunca quede sobre el fondo. */
  var haloPath='<path d="'+wholePath+'" fill="none" stroke="var(--bg)" stroke-width="4" vector-effect="non-scaling-stroke"/>';
  /* Recorte exacto con <clipPath> en coordenadas del dibujo (x 0-1000 de la semana, y 0-1000 de la fila):
     un rectángulo por cada zona donde esta barra pisa a otra más gruesa (la franja de la barra de debajo). */
  var halo='';
  if((it.under||it.haloSame)&&it._lista){
    var rects=[];segments.forEach(function(tr){rects=rects.concat(_evBarHaloRects(it,tr,it._lista,annual));});
    if(rects.length){
      var clipId='evHalo'+(EV_HALO_SEQ++);
      halo='<defs><clipPath id="'+clipId+'">'+rects.map(function(r){var x0=r.x0<=allFirst.cs+allLeft?-60:wholeX(r.x0),x1=r.x1>=allLast.ce+1-allRight?1060:wholeX(r.x1);return '<rect x="'+x0+'" y="'+(r.top*10)+'" width="'+(x1-x0)+'" height="'+((r.bottom-r.top)*10)+'"/>';}).join('')+'</clipPath></defs>'
        +'<g clip-path="url(#'+clipId+')">'+haloPath+'</g>';
    }
  }
  return groups.map(function(g,gi){
    var first=g[0],last=g[g.length-1],days=last.ce-first.cs+1;
    var leftInset=it.halfL&&first.cs===it.cs?.5:0,rightInset=it.halfR&&last.ce===it.ce?.5:0;
    var visibleDays=days-leftInset-rightInset;
    function position(column){return Math.max(0,Math.min(1000,1000*(column-first.cs-leftInset)/visibleDays));}
    var dc=getEvDisplayColor(it.ev);
    var stroke=_evBarMutedColor(dc,first.dentro),fill=_evBarMutedColor(fakeTrans(dc,.65),first.dentro);
    var pts=g.map(function(tr){
      var extent=_evItemExtent(it,tr,annual);
      return {x:position(tr.cs),end:position(tr.ce+1),
        top:10*extent.top,bottom:10*extent.bottom};
    });
    var x0=wholeX(first.cs),x1=wholeX(last.ce+1);
    var med=_evMitadesStyle({cs:first.cs,ce:last.ce,
      halfL:it.halfL&&first.cs===it.cs,halfR:it.halfR&&last.ce===it.ce});
    var label=pts.reduce(function(best,p){return p.end-p.x>best.end-best.x?p:best;},pts[0]);
    var commonTop=Math.max.apply(null,pts.map(function(p){return p.top;}));
    var commonBottom=Math.min.apply(null,pts.map(function(p){return p.bottom;}));
    /* El titulo aprovecha toda la longitud si existe una franja comun. */
    if(commonBottom-commonTop>=70)label={x:0,end:1000,top:commonTop,bottom:commonBottom};
    var past=_evBarPast({cs:first.cs,ce:last.ce,halfL:it.halfL&&first.cs===it.cs,halfR:it.halfR&&last.ce===it.ce},week,today,first.dentro);
    /* Días pasados: velo opaco del color del fondo sobre la parte pasada (falso translúcido, sin dejar ver lo de debajo). */
    var veil='';
    if(past.pct>0){var veilId='evVeil'+(EV_HALO_SEQ++),vx=past.pct>=100?x1+60:x0+(x1-x0)*past.pct/100;
      veil='<defs><clipPath id="'+veilId+'"><rect x="'+(x0-60)+'" y="-60" width="'+(vx-x0+60)+'" height="1120"/></clipPath></defs><path class="ev-past-veil" d="'+wholePath+'" fill="var(--bg)" fill-opacity=".6" stroke="var(--bg)" stroke-opacity=".6" stroke-width="'+(annual?1:1.5)+'" vector-effect="non-scaling-stroke" clip-path="url(#'+veilId+')"/>';}
    /* La línea de separación va en una pieza aparte, antes de la barra: así no se atenúa con los días pasados. */
    var haloDiv=halo?'<div class="ev-stepped-halo" aria-hidden="true" style="grid-column:'+(first.cs+1)+'/'+(last.ce+2)+';grid-row:1;z-index:'+evItemZ(it)+med+'"><svg viewBox="'+x0+' 0 '+Math.max(1,x1-x0)+' 1000" preserveAspectRatio="none"'+(groups.length>1?' style="clip-path:inset(-8px '+(gi<groups.length-1?0:-8)+'px -8px '+(gi>0?0:-8)+'px)"':'')+'>'+halo+'</svg></div>':'';
    return haloDiv+'<div class="'+(annual?'ev-annual-mbar':'ev-multi-bar')+' ev-stepped-bar '+evBarSizeCls(it.ev)+(it.under?' ev-bar-under':'')+(!annual&&!isEvMultiDayPlan(it.ev)?' ev-bar-day':'')+past.cls+'" data-id="'+it.ev.id+'"'
      +' style="grid-column:'+(first.cs+1)+'/'+(last.ce+2)+';grid-row:1;z-index:'+evItemZ(it)+med+past.style+'">'
      +'<svg viewBox="'+x0+' 0 '+Math.max(1,x1-x0)+' 1000" preserveAspectRatio="none" aria-hidden="true"'+(groups.length>1?' style="clip-path:inset(-8px '+(gi<groups.length-1?0:-8)+'px -8px '+(gi>0?0:-8)+'px)"':'')+'><path d="'+wholePath+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(annual?1:1.5)+'" vector-effect="non-scaling-stroke"/>'+veil+'</svg>'
      +(showTitle&&gi===titleGroup?'<span title="'+escHtml(it.ev.title)+'" style="left:'+label.x/10+'%;width:'+(label.end-label.x)/10+'%;top:'+label.top/10+'%;height:'+(label.bottom-label.top)/10+'%;'+(it.labelTop?'align-content:start;padding-top:1px;':'')+'">'+escHtml(it.ev.title)+'</span>':'')+'</div>';
  }).join('');
}

/* Un rótulo por semana, independiente de los cortes de color del mes. */
function _evMonthBarTitle(it,segments,showTitle,week,today,monthFirst,monthLast){
  if(!showTitle||!it.ev.title)return '';
  var runs=[];
  segments.forEach(function(tr){
    var extent=_evItemExtent(it,tr,false),previous=runs[runs.length-1];
    if(previous&&previous.ce+1===tr.cs&&previous.top===extent.top&&previous.bottom===extent.bottom)previous.ce=tr.ce;
    else runs.push({cs:tr.cs,ce:tr.ce,top:extent.top,bottom:extent.bottom});
  });
  var top=Math.max.apply(null,runs.map(function(r){return r.top;}));
  var bottom=Math.min.apply(null,runs.map(function(r){return r.bottom;}));
  function width(r){return r.ce-r.cs+1-(r.cs===it.cs&&it.halfL?.5:0)-(r.ce===it.ce&&it.halfR?.5:0);}
  // Una línea necesita ~10 px: 20% de la fila mensual mínima de 50 px.
  /* El título va en el tramo donde empieza (si tiene al menos dos días) y se centra en su alto;
     así no lo sube un estrechamiento de la barra que ocurre más adelante en la semana. */
  var label=width(runs[0])>=2?runs[0]:bottom-top>=20?{cs:it.cs,ce:it.ce,top:top,bottom:bottom}:runs.reduce(function(best,r){return width(r)>width(best)?r:best;},runs[0]);
  var left=it.halfL?.5:0,right=it.halfR?.5:0,days=it.ce-it.cs+1-left-right;
  /* Medio día de barra no da para el título: una letra y «…» no dicen nada. */
  if(days<=.5)return '';
  var start=Math.max(0,100*(label.cs-it.cs-left)/days),end=Math.min(100,100*(label.ce+1-it.cs-left)/days);
  var optional=_evMonthBarTitleRepeats(it,week,monthFirst,monthLast);
  var shortTitle=evBarSize(it.ev)!=='sm'&&it.starts&&it.ends&&it.ce-it.cs<=1;
  var singleTitle=shortTitle&&!isEvMultiDayPlan(it.ev);
  var text='<span class="ev-month-title-text">'+escHtml(it.ev.title)+'</span>';
  if(singleTitle)text='<span class="ev-month-day-copy">'+text+'<span class="ev-month-title-overflow" aria-hidden="true" hidden>…</span></span>';
  var past=_evBarPast(it,week,today,true);
  return '<div class="ev-month-title'+(evBarSize(it.ev)==='sm'?' ev-title-thin':'')+(typeof monitoringAlerting==='function'&&monitoringAlerting(it.ev)?' ev-title-alert':'')+past.cls+(it.lowTitle?' ev-title-low':'')+(it.under?' ev-bar-under':'')+(it.labelTop?' ev-label-top':'')+(shortTitle?' ev-title-short':'')+(!isEvMultiDayPlan(it.ev)?' ev-title-day':'')+'" data-title-for="'+escHtml(it.ev.id)+'" style="grid-column:'+(it.cs+1)+'/'+(it.ce+2)+';grid-row:1;z-index:'+evItemZ(it)+_evMitadesStyle(it)+past.style+'">'
    +'<span class="ev-month-title-label'+(optional?' ev-title-optional':'')+'" style="left:'+start+'%;width:'+(end-start)+'%;top:'+label.top+'%;height:'+(label.bottom-label.top)+'%">'+text+'</span></div>';
}
/* Ocultar una abreviatura solo si hay una continuación mayor dentro del mes
   visible. La semana más amplia conserva siempre su título, aunque sea largo. */
function _evMonthBarTitleRepeats(it,week,monthFirst,monthLast){
  var days=it.ce-it.cs+1-(it.halfL?.5:0)-(it.halfR?.5:0);
  if(days>1)return false;
  var cursor=new Date(monthFirst);cursor.setDate(cursor.getDate()-(cursor.getDay()+6)%7);
  var start=new Date(it.ev.start+'T00:00:00'),end=new Date((it.ev.end||it.ev.start)+'T00:00:00');
  while(cursor<=monthLast){
    if(cursor.getTime()!==week[0].getTime()){
      var cs=Math.max(0,Math.round((start-cursor)/86400000)),ce=Math.min(6,Math.round((end-cursor)/86400000));
      if(cs<=ce){
        var part={ev:it.ev,cs:cs,ce:ce,starts:cs===Math.round((start-cursor)/86400000),ends:ce===Math.round((end-cursor)/86400000),row:0};
        _evMarcarMitades([part],true);
        if(ce-cs+1-(part.halfL?.5:0)-(part.halfR?.5:0)>days+.5)return true;
      }
    }
    cursor.setDate(cursor.getDate()+7);
  }
  return false;
}

/* ── Render: tarjeta de un mes (compartida por Anual y 4 meses) ────
   Anual y 4-meses pintan EXACTAMENTE la misma tarjeta de mes; solo cambian
   tres detalles, que llegan en `o`:
     o.showYear   → el nombre del mes lleva el ano (4 meses)
     o.barTitles  → las barras muestran el titulo del evento (4 meses)
     o.puenteMap / sueltoFestMap / sueltoVacMap / multiEvs / multiIds / visible
   Mantener el render en un unico sitio: antes eran dos copias de ~160 lineas y
   cada ajuste habia que aplicarlo dos veces. */
var EV_MNS = MN_SHORT;   /* los meses viven en core.js */

/* Contexto comun de los dos calendarios (filtro de grupos + eventos barra) */
function _evAnnualCtx(evFilter){
  function visible(ev){
    if(!EV_ANNUAL_FILTER_HIDDEN.length)return true;
    return EV_ANNUAL_FILTER_HIDDEN.indexOf(evFilterGroup(ev))===-1;
  }
  var multiEvs=EVENTS.filter(function(ev){
    if(ev.repeat||(ev.dates&&ev.dates.length)||!ev.end||!isEvBarAlways(ev)||!visible(ev))return false;
    return evFilter?evFilter(ev):true;
  });
  var multiIds={};multiEvs.forEach(function(ev){multiIds[ev.id]=true;});
  return {
    visible:visible, multiEvs:multiEvs, multiIds:multiIds,
    vipHidden:EV_ANNUAL_FILTER_HIDDEN.indexOf('Cumplea\u00f1os VIP')!==-1,
    today:(function(){var t=new Date();t.setHours(0,0,0,0);return t;})(),
    puenteMap:{}, sueltoFestMap:{}, sueltoVacMap:{}, loadedYears:{},
    showYear:false, barTitles:false
  };
}
/* Carga los puentes/festivos/vacaciones de un ano en el contexto (una vez) */
function _evLoadPuentes(o,yr){
  if(o.loadedYears[yr])return;
  o.loadedYears[yr]=true;
  if(typeof computePuentes!=='function')return;
  var pd=computePuentes(yr);
  pd.puentes.forEach(function(seq){seq.forEach(function(x){o.puenteMap[evDk(x.date)]=true;});});
  pd.festivosSueltos.forEach(function(dt){o.sueltoFestMap[evDk(dt)]=true;});
  pd.vacSueltos.forEach(function(dt){o.sueltoVacMap[evDk(dt)]=true;});
}

/* ── Render: vista semanal (agenda por días) ─────────────── */

/* ── Render: detalle de evento ──────────────────────────── */
/* car = {ds,i,n} cuando la ficha se abre como parte del carrusel de un dia:
   entonces la cabecera lleva la fecha y el contador, y debajo van las flechas
   y los puntos para pasar de un evento a otro. Es la MISMA ficha, no otra. */

/* == Carrusel del dia ==================================================
   Se abre desde las estrellas VIP o desde el "+" de un dia con muchos
   eventos: muestra una ficha por evento y se pasa de una a otra deslizando
   o con las flechas. Desde cada ficha se salta a su panel de siempre. */
var EV_CAR = {ds:null, items:[], i:0};
/* == Cierre de paneles ==================================================
   Los paneles se quitan del DOM 300 ms despues de cerrarse, cuando termina la
   animacion. Si en ese rato se abre otro, el temporizador del cierre anterior
   se llevaba por delante el panel NUEVO (mismo id). Por eso el temporizador se
   guarda y se cancela al abrir. */
/* Los mismos de core.js, con el nombre que ya usaba este modulo */
function _evScheduleRemove(id,extra){_panelBorrarLuego(id,extra);}
function _evCancelRemove(id){_panelCancelarBorrado(id);}

/* == Horas de un evento y transporte de ida/vuelta ======================
   - Puntual (menos las clases de boda, que tienen su propia hora en
     ev.boda.time): ev.time y ev.endTime, las dos opcionales; el fin solo se
     puede poner si hay inicio.
   - Grande: time/endTime se coordinan en el formulario con viaje.ida/vuelta.
     Cada tramo es opcional, al igual que su transporte. La hora del trayecto
     es la de SALIDA, que es de lo que uno quiere avisarse.
   Las rutinas y las clases de boda mantienen su hora donde estaba; estas
   funciones leen de donde corresponda para que el resto del codigo no tenga
   que saberlo. */
var EV_TRANSPORTES = [
  {k:'ninguno',l:'Ninguno',e:''},
  {k:'tren',  l:'Tren',    e:'\ud83d\ude86',icono:'assets/transporte/tren.svg'},
  {k:'bus',   l:'Autobús', e:'\ud83d\ude8c',icono:'assets/transporte/autobus.svg'},
  {k:'coche', l:'Coche',   e:'\ud83d\ude97',icono:'assets/transporte/coche.svg'},
  {k:'avion', l:'Avión',   e:'\u2708',icono:'assets/transporte/avion.svg'}
];
function evTransportIconHtml(medio,label){
  return medio&&medio.icono?'<img class="ev-transport-svg" src="'+medio.icono+'" alt="'+escHtml(label||'')+'">':'';
}
/* Hora de inicio de un evento, venga de donde venga */
function evStartTime(ev){
  if(!ev)return null;
  if(ev._rutTime)return ev._rutTime;
  if(getEvType(ev)==='Ensayos boda')return (ev.boda&&ev.boda.time)||null;
  return ev.time||null;
}
function evCompareTime(a,b){return evCompareOrder(a,b);}
function evEndTime(ev){
  if(!ev)return null;
  if(ev._rut)return (typeof rutFin==='function')?rutFin(ev._rutTime,ev._rutDur||rutDurationOn(ev._rut,ev.start)):null;
  if(getEvType(ev)==='Ensayos boda')return ev.boda&&ev.boda.time?bodaEndAt(ev.boda.time,bodaDuration(ev)):null;
  return ((getEvKind(ev)==='grande'||ev.time)&&ev.endTime)?ev.endTime:null;
}
/* Texto corto "09:30 – 11:00" para las tarjetas */
function evTimeLabel(ev){
  var t=evStartTime(ev);
  if(!t)return '';
  var f=evEndTime(ev);
  return fmtTimeRange(t,f);
}
/* Tramos de transporte de un evento grande, ya normalizados */
function evTramos(ev){
  var out=[];
  if(!ev||!ev.viaje)return out;
  /* Un trayecto cuenta aunque no tenga hora: el medio y el conductor ya son
     informacion. Quien necesite la hora (los atajos de alarma) la comprueba. */
  if(ev.viaje.ida)
    out.push({k:'ida',lbl:'Ida',t:ev.viaje.ida,ds:ev.start});
  if(ev.viaje.vuelta)
    out.push({k:'vuelta',lbl:'Vuelta',t:ev.viaje.vuelta,ds:ev.end||ev.start});
  return out;
}
function evTramoTexto(tr,conIconoSvg){
  var medio=EV_TRANSPORTES.find(function(t){return t.k===tr.t.modo;});
  var icono=medio&&(conIconoSvg===true?evTransportIconHtml(medio,medio.l):medio.e);
  var s=tr.lbl+' \u00b7 '+(icono?icono+' ':'')+escHtml(tr.t.time||'sin hora');
  if(tr.t.modo==='coche'&&tr.t.conductor)s+=' ('+escHtml(tr.t.conductor)+')';
  return s;
}
/* Trayecto sin rellenar: círculo discontinuo con interrogación, en el color del texto. */
function evTramoPendienteIconHtml(){
  return '<svg class="ev-transport-svg ev-transport-pending" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Transporte sin definir">'
    +'<circle cx="12" cy="12" r="10" stroke-width="1.6" stroke-dasharray="3.6 2.68"/><path d="M9.2 9.4a2.9 2.9 0 1 1 4.5 2.5c-1 .7-1.7 1.1-1.7 2.2"/><path d="M12 17.2v.01" stroke-width="2.6"/></svg>';
}
/* Tarjeta de Próximos: con algún tramo fijado salen siempre Ida y Vuelta, en columnas (rótulo, transporte, hora). */
function evTramosFilasHtml(ev,tramos){
  if(!tramos.length)return '';
  return [['ida','Ida',evStartTime(ev)],['vuelta','Vuelta',evEndTime(ev)]].map(function(f){
    var tr=tramos.find(function(t){return t.k===f[0];}),medio=tr&&EV_TRANSPORTES.find(function(t){return t.k===tr.t.modo;});
    return '<span class="ev-up-trip-lbl">'+f[1]+'</span><span class="ev-up-trip-mode">'+(tr?evTransportIconHtml(medio,medio&&medio.l):evTramoPendienteIconHtml())+'</span><span class="ev-up-trip-time">'
      +escHtml(tr?tr.t.time||'sin hora':f[2]||'sin definir')+(tr&&tr.t.modo==='coche'&&tr.t.conductor?' ('+escHtml(tr.t.conductor)+')':'')+'</span>';
  }).join('');
}
/* Horario del evento que esas filas no cuentan ya: sin tramos, completo; con ellos, solo la hora que difiera. */
function evHorarioSinTramos(ev,tramos){
  var ini=evStartTime(ev),fin=evEndTime(ev);
  if(!tramos.length)return ini?evTimeLabel(ev):'';
  function dicha(k,hora){var tr=tramos.find(function(t){return t.k===k;});return !tr||tr.t.time===hora;}
  var verIni=ini&&!dicha('ida',ini),verFin=ini&&fin&&!dicha('vuelta',fin);
  if(verIni&&verFin)return evTimeLabel(ev);
  return verIni?'Inicio '+ini:verFin?'Fin '+fin:'';
}
/* Minutos desde medianoche de una hora HH:MM */
function evMinutosDe(hhmm){
  if(!hhmm)return null;
  var p=String(hhmm).split(':');
  var h=parseInt(p[0],10),m=parseInt(p[1],10);
  if(isNaN(h)||isNaN(m))return null;
  return h*60+m;
}

/* ── Apertura/cierre de la ventana ──────────────────────── */

function _positionEvBright(){
  var bright=document.getElementById('evBright');
  var nextBtn=document.getElementById('evNext');
  var todayBtn=document.getElementById('evToday');
  if(!bright||!nextBtn||!todayBtn)return;
  if(!bright.classList.contains('ev-bright-mid'))return;
  var hdr=nextBtn.closest('.sy-header');
  if(!hdr)return;
  if(nextBtn.getBoundingClientRect().top>=todayBtn.getBoundingClientRect().bottom){bright.style.left='';bright.style.right='';return;}
  var hdrL=hdr.getBoundingClientRect().left;
  var nR=nextBtn.getBoundingClientRect().right-hdrL;
  var tL=todayBtn.getBoundingClientRect().left-hdrL;
  bright.style.left=(((nR+tL)/2)-(bright.offsetWidth/2))+'px';
  bright.style.right='auto';
}

var EV_DATE_INDEX=null;
function withEventDateIndex(from,to,render){
  var previous=EV_DATE_INDEX,map=Object.create(null),days=[];
  for(var d=new Date(from);d<=to;d.setDate(d.getDate()+1)){var key=evDk(d);map[key]=[];days.push(key);}
  EVENTS.forEach(function(ev){
    if(ev.dates&&ev.dates.length){ev.dates.forEach(function(ds){if(map[ds])map[ds].push(ev);});return;}
    if(!ev.repeat){
      var start=ev.start,end=ev.end||start;
      days.forEach(function(ds){if(ds>=start&&ds<=end)map[ds].push(ev);});
    }else days.forEach(function(ds){if(eventOccursOn(ev,ds))map[ds].push(ev);});
  });
  EV_DATE_INDEX=map;
  try{return render();}finally{EV_DATE_INDEX=previous;}
}
