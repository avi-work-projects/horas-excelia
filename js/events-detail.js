/* ============================================================
   EVENTS DETALLE - La ficha de un evento (que es tambien el carrusel
   del dia), la hoja de borrado y el panel de alarma.
   ============================================================ */

/* ── Borrar un evento: hoja de confirmacion (se llega con pulsacion larga) ── */
function openEvDeleteSheet(ev){
  _evCancelRemove('evDelWrap');
  var old=document.getElementById('evDelWrap');if(old)old.remove();
  var h='<div class="ev-detail-overlay" id="evDelOv"><div class="ev-detail-sheet">';
  h+='<div class="ev-detail-handle"></div>';
  h+='<div class="ev-del-title">'+escHtml(ev.title)+'</div>';
  h+='<div class="ev-del-sub">'+getEvType(ev)+' \u00b7 '+_fmtDayEs(ev.start)+'</div>';
  h+='<div class="ev-detail-actions">';
  h+='<button class="action-edit action-edit-text ev-btn" id="evDelEdit">'+editPencilHtml()+' Editar</button>';
  h+='<button class="ev-btn danger" id="evDelGo">'+trashIconHtml('emo-ic')+' Eliminar</button>';
  h+='</div></div></div>';
  abrirPanel('evDelWrap',h,{overlay:'evDelOv',alCerrar:closeEvDeleteSheet});
  document.getElementById('evDelEdit').addEventListener('click',function(){
    closeEvDeleteSheet();setTimeout(function(){openEvForm(ev);},310);
  });
  document.getElementById('evDelGo').addEventListener('click',function(){
    var idx=-1;
    for(var i=0;i<EVENTS.length;i++)if(EVENTS[i].id===ev.id){idx=i;break;}
    var copia=EVENTS[idx];
    EVENTS=EVENTS.filter(function(e){return e.id!==ev.id;});
    saveEvents();updateEventsBtn();
    closeEvDeleteSheet();
    setTimeout(function(){refreshEvents();},310);
    showToast('Evento eliminado','success',function(){
      if(idx>=0)EVENTS.splice(idx,0,copia);else EVENTS.push(copia);
      saveEvents();updateEventsBtn();refreshEvents();
    });
  });
}

function closeEvDeleteSheet(){cerrarPanel('evDelWrap','evDelOv');}


function evDetailTitleColor(ev){
  var type=getEvType(ev);
  if(getEvKind(ev)==='puntual'){
    if(evIsManagement(type))return 'var(--ev-detail-management)';
    if(evIsPlan(type))return 'var(--ev-detail-plan)';
    if(type==='Ensayos boda'&&ev.boda&&ev.boda.coupleId)return getEvDisplayColor(ev);
  }
  return 'var(--text)';
}
function renderEvDetailAlarm(ev,ds){
  if(!evDetailAlarmDate(ev,ds))return '';
  return '<button class="ev-detail-alarm" id="evDAlarm" aria-label="Configurar alarma"><span class="ev-detail-alarm-icon" aria-hidden="true">'+bellIconHtml(isEvAlarmSet(ev.id)?'on':'off')+'</span>'
    +'<span class="ev-detail-alarm-copy"><strong>Alarma</strong><small>'+(isEvAlarmSet(ev.id)?'Activada'+(evAlarmNote(ev.id)?' · '+escHtml(evAlarmNote(ev.id)):''):'Sin configurar')+'</small></span>'
    +'<span class="ev-detail-alarm-action">Configurar</span></button>';
}
function evDetailDateText(ds){var d=new Date(ds+'T00:00:00');return d.getDate()+' '+MN_SHORT[d.getMonth()].toLowerCase()+' '+d.getFullYear();}
function evDetailDayText(ds){var d=new Date(ds+'T00:00:00');return d.toLocaleDateString('es-ES',{weekday:'short'}).replace('.','')+' '+d.getDate()+' '+MN_SHORT[d.getMonth()].toLowerCase()+' '+d.getFullYear();}
/* v657: filas de Ida y Vuelta dentro de la ficha principal. Con tramos, su hora y transporte; sin tramos,
   la hora de inicio y de fin del evento. */
function renderEvTripRows(ev,tone){
  var tramos=evTramos(ev),ic=function(k){return lineIconHtml(k,'ev-drow-ic').replace('<svg ','<svg style="color:'+tone+'" ');};
  if(!tramos.length){
    var st=evStartTime(ev),en=typeof evEndTime==='function'?evEndTime(ev):null;if(!st&&!en)return '';
    return '<div class="ev-drow"><span class="ev-drow-lbl">'+ic('trip-out')+'Ida</span><span class="ev-drow-val">'+(st||'—')+'</span></div>'
      +'<div class="ev-drow"><span class="ev-drow-lbl">'+ic('trip-back')+'Vuelta</span><span class="ev-drow-val">'+(en||'—')+'</span></div>';
  }
  return tramos.map(function(tr){
    var k=tr.t.modo,mode=k&&k!=='ninguno'?EV_TRANSPORTES.find(function(t){return t.k===k;}):null;
    /* Sin fecha (ya está en Desde/Hasta) ni nombre del medio (lo dice el símbolo); solo quién conduce. */
    var sub=k==='coche'&&tr.t.conductor?'conduce '+escHtml(tr.t.conductor):'';
    return '<div class="ev-drow ev-trip-row"><span class="ev-drow-lbl">'+ic(tr.lbl==='Ida'?'trip-out':'trip-back')+tr.lbl+'</span>'
      +'<span class="ev-trip-mode">'+evTransportIconHtml(mode,mode&&mode.l)+'</span>'
      +'<span class="ev-drow-val ev-trip-time">'+(tr.t.time||'—')+(sub?'<small>'+sub+'</small>':'')+'</span></div>';
  }).join('');
}
/* Ida y vuelta (v600): símbolo y hora en columnas fijas a la derecha; el día y quién conduce, bajo el trayecto. */
function renderEvTripCard(ev){
  var tramos=evTramos(ev);if(!tramos.length)return '';
  var h='<section class="ev-dfich"><div class="ev-dfich-title">Ida y vuelta</div>';
  tramos.forEach(function(tr){
    var k=tr.t.modo,mode=k&&k!=='ninguno'?EV_TRANSPORTES.find(function(t){return t.k===k;}):null;
    var sub=evDetailDayText(tr.ds)+(k==='coche'&&tr.t.conductor?' · conduce '+escHtml(tr.t.conductor):'');
    h+='<div class="ev-drow ev-trip-row"><span class="ev-drow-lbl">'+lineIconHtml(tr.lbl==='Ida'?'trip-out':'trip-back','ev-drow-ic')+'<span>'+tr.lbl+'<small>'+sub+'</small></span></span>'
      +'<span class="ev-trip-mode">'+evTransportIconHtml(mode)+'</span>'
      +'<span class="ev-drow-val ev-trip-time">'+(tr.t.time||'—')+'<small>'+(mode?mode.l:'Sin transporte')+'</small></span></div>';
  });
  return h+'</section>';
}

function renderEvDetail(ev,fromSummary,car,occurrenceDs){
  var isBirthday=ev.id.indexOf('ev-bday-vip-')===0;
  var s=new Date(ev.start+'T00:00:00');
  var e2=ev.end&&ev.end!==ev.start?new Date(ev.end+'T00:00:00'):null;
  var fd2=function(dd){return String(dd.getDate()).padStart(2,'0')+'/'+String(dd.getMonth()+1).padStart(2,'0')+'/'+dd.getFullYear();};
  var dateStr=fd2(s);
  if(isBirthday)dateStr=s.getDate()+' de '+MN[s.getMonth()].toLowerCase();
  if(e2&&!isBirthday)dateStr+=' \u2014 '+fd2(e2);
  var repeatStr='';
  if(ev.repeat){
    var rt=ev.repeat.type;
    if(rt==='weekly'&&ev.repeat.weekDays){
      var wn2=['Do','Lu','Ma','Mi','Ju','Vi','Sa'];
      repeatStr='\ud83d\udd01 Semanal: '+ev.repeat.weekDays.map(function(w){return wn2[w];}).join(', ');
    }else if(rt==='monthly-date'){repeatStr='\ud83d\udd01 Mensual (mismo d\u00eda)';}
    else if(rt==='monthly-first'){repeatStr='\ud83d\udd01 Mensual (d\u00eda 1)';}
    else if(rt==='yearly'){repeatStr='\ud83d\udd01 Anual';}
  }
  var h='<div class="ev-detail-overlay" id="evDetailOv"><div class="ev-detail-sheet ev-detail-modern'+(car?' ev-car-sheet':'')+'">';
  h+='<div class="ev-detail-handle"></div>';
  h+='<div class="ev-detail-toolbar">';
  h+='<button class="sy-back" id="evDClose">&#8592;</button>';
  var _multiDay=getEvKind(ev)==='grande'&&ev.end&&ev.end!==ev.start;
  /* v657: el título nunca queda vacío ni genérico (Ángel, 15/12/2026). En el carrusel, el día pulsado
     (como en los puntuales); fuera de él, el día o el intervalo del evento. */
  var _wn=['Dom','Lun','Mar','Mi\u00e9','Jue','Vie','S\u00e1b'];
  var _dayTitle=function(ds){var d=new Date(ds+'T00:00:00');return _wn[d.getDay()]+' '+ds.slice(8)+'/'+ds.slice(5,7);};
  if(car){
    h+='<div class="ev-detail-day-title">'+_dayTitle(car.ds)+'</div>';
  } else {
    h+='<div class="ev-detail-day-title">'+(_multiDay?_dayTitle(ev.start)+' \u2013 '+_dayTitle(ev.end):_dayTitle(ev.start))+'</div>';
  }
  h+='<div class="ev-detail-tools">';
  if(car)h+='<div class="ev-car-count">'+(car.i+1)+' / '+car.n+'</div>';
  h+='</div>';
  h+='</div>';
  if(car&&car.n>1){
    h+='<div class="ev-car-nav">';
    h+='<button class="ev-btn ev-car-arrow" id="evCarPrev">&#9664;</button>';
    h+='<div class="ev-car-dots">';
    for(var _ci=0;_ci<car.n;_ci++)h+='<span class="ev-car-dot'+(_ci===car.i?' on':'')+'"></span>';
    h+='</div>';
    h+='<button class="ev-btn ev-car-arrow" id="evCarNext">&#9654;</button>';
    h+='</div>';
  }
  if(car)h+='<div class="ev-car-viewport"><div class="ev-car-content">';
  h+='<div class="ev-detail-body">';
  /* v600: la misma ficha para todo evento. Panel con cabecera tintada del color del evento
     (símbolo, título y, en los grandes de varios días, cuántos duran) y filas con icono. */
  var _ddc=getEvDisplayColor(ev),_evType=getEvType(ev);
  var displayTitle=isBirthday?ev.title.replace(/^[\s⭐★🌟]+/u,'').replace(/^Cumple\s+/i,''):ev.title;
  var _nDays=_multiDay?Math.round((new Date(ev.end+'T00:00:00')-s)/864e5)+1:0;
  h+='<section class="ev-dcard" id="evDColorBar" style="--ec:'+_ddc+'"><div class="ev-dcard-hd">';
  h+='<span class="ev-detail-symbol" id="evDMarker" aria-hidden="true">'+(isBirthday?vipIconHtml(ev.id,''):getEvKind(ev)==='grande'?'<i class="ev-dcard-bar" style="background:'+_ddc+'"></i>':evUpcomingMarkHtml(ev))+'</span>';
  h+='<div class="ev-detail-title" style="color:'+evDetailTitleColor(ev)+'" id="evDTitle">'+escHtml(displayTitle)+'</div>';
  if(_nDays)h+='<span class="ev-dcard-days">'+_nDays+' días</span>';
  /* Paleta de color sólo en tipos Viaje y Otros */
  if(_evType==='Viaje'||_evType==='Otros')h+='<button class="ev-detail-color-btn" id="evDColorBtn" aria-label="Cambiar color">'+appSymbolHtml('paleta','emo-sym')+'</button>';
  h+='</div>';
  /* v654: los iconos de las filas (día, horario…) toman el color del tipo de evento. */
  /* v657: color de la CATEGORÍA: planes en naranja, gestiones en verde, rutinas en negro, Wedding Moves en
     vino, cumpleaños en rosa; los demás (Otros, grandes) en su propio color. */
  var _drTone=ev._rut?'var(--rut-ink)':isBirthday?'var(--birthday-tone)':_evType==='Ensayos boda'?'var(--wm-wine)'
    :evIsPlan(_evType)?evTypeColor('puntual','Plan/Quedada'):evIsManagement(_evType)?evTypeColor('puntual','Rec. Gestiones'):getEvDisplayColor(ev);
  var _row=function(icon,lbl,val,sub){return '<div class="ev-drow"><span class="ev-drow-lbl">'+lineIconHtml(icon,'ev-drow-ic').replace('<svg ','<svg style="color:'+_drTone+'" ')+lbl+'</span><span class="ev-drow-val">'+val+(sub?'<small>'+sub+'</small>':'')+'</span></div>';};
  var managementCheck=evManagementCheckHtml(ev,(car&&car.ds)||EV_EDIT_DS);
  if(_multiDay){
    h+=_row('calendar','Desde',evDetailDayText(ev.start));
    h+=_row('calendar','Hasta',evDetailDayText(ev.end));
  } else h+=_row('calendar','Día',isBirthday?dateStr:evDetailDayText((car&&car.ds)||ev.start));
  /* En una clase de boda la hora sale abajo en su ficha, no aqui */
  var _dt=_evType==='Ensayos boda'?'':evTimeLabel(ev);
  /* v657: en los eventos grandes, Ida y Vuelta (hora y transporte) en lugar de «Horario». */
  var _trips=getEvKind(ev)==='grande'?renderEvTripRows(ev,_drTone):'';
  if(_trips)h+=_trips;
  else if(_dt)h+=_row('clock','Horario',_dt);
  if(ev.type==='Presentar Modelo'&&ev.taxModel)h+=_row('note','Modelo',escHtml(ev.taxModel));
  if(repeatStr&&!isBirthday)h+=_row('repeat','Repetición',repeatStr.replace(/^🔁\s*/,''));
  if(managementCheck)h+='<div class="ev-drow ev-drow-check">'+managementCheck+'</div>';
  h+='</section>';
  h+=rutRecoveryHtml(ev);
  h+='<div class="ev-detail-color-section" id="evDColorSection">';
  h+=_renderColorPicker(_ddc,false,false,'evDCp');
  h+='<button class="econ-calc-btn" id="evDColorApply" style="margin-top:8px;font-size:.78rem;padding:8px 0">Probar Color</button>';
  h+='</div>';
  h+=renderEvDetailAlarm(ev,(car&&car.ds)||occurrenceDs);
  /* En una rutina la nota repite la hora que ya sale arriba */
  if(ev.note&&!ev._rut&&!isBirthday)h+='<div class="ev-detail-note"><span class="ev-detail-label">Notas</span>'+escHtml(ev.note)+'</div>';
  if(_evType==='Peluquería')h+='<div class="ev-detail-note ev-hairdresser-note"><button type="button" class="ev-hairdresser-edit" id="evDHairdresser">Instrucciones para el Peluquero <span>Editar ↗</span></button>'+escHtml(hairdresserNote()||'Añade tus instrucciones en Mis notas.')+'</div>';
  /* Nota especifica del dia desde el que se abrio (puntuales de varios dias) */
  if(EV_EDIT_DS&&ev.dayNotes&&ev.dayNotes[EV_EDIT_DS]){
    h+='<div class="ev-detail-note ev-detail-daynote"><span class="ev-note-scope">'
      +EV_EDIT_DS.slice(8)+'/'+EV_EDIT_DS.slice(5,7)+'</span> '+escHtml(ev.dayNotes[EV_EDIT_DS])+'</div>';
  }
  /* Datos de la clase de boda. Van siempre las tres pastillas (hora, sala y
     pareja): si falta el dato sale el aviso, asi la ficha no cambia de alto
     segun lo completa que este la clase. */
  if(getEvType(ev)==='Ensayos boda'&&typeof bodaCouple==='function'){
    var _b=ev.boda||{};var _c=bodaCouple(_b.coupleId);
    var _pl=(typeof bodaPlaceOf==='function')?bodaPlaceOf(ev):null;
    /* Una ficha con las tres filas SIEMPRE presentes (etiqueta a la izquierda,
       dato a la derecha). Lo que falta se marca en ambar en su propia fila en
       vez de desaparecer, asi la ficha no cambia de alto ni de forma. */
    /* Cada fila se pulsa para rellenar o cambiar ese dato: abre el mismo
       selector que la pestana de Bodas, en modo directo, asi que lo que se
       elija queda guardado en el evento y se ve en todas partes. */
    var _fila=function(campo,icono,etiqueta,valor,falta,extra){
      return '<button type="button" class="ev-bfila'+(falta?' warn':'')+'" data-bcampo="'+campo+'">'
        +'<span class="ev-bfila-lbl">'+icono+' '+etiqueta+'</span>'
        +'<span class="ev-bfila-val">'+(falta?('\u26a0 '+valor):valor)+'</span>'
        +(extra||'')+'</button>';
    };
    h+='<div class="ev-bficha">';
    h+=_fila('hora','\ud83d\udd52','Hora',
      _b.time?(_b.time+' \u2013 '+bodaEndAt(_b.time,bodaDuration(ev))):'Sin asignar',!_b.time);
    h+=_fila('sala',bodaPlaceEmoji(_pl),'Sala',
      _pl?escHtml(BODA_PLACE_SHORT[_pl]):'Sin asignar',!_pl);
    h+=_fila('pareja',weddingRingsHtml(),'Pareja',
      _c?('<span class="ev-bpunto" style="background:'+_c.color+'"></span>'+escHtml(_c.name)):'Sin asignar',!_c,
      _c?('<span class="ev-bver" data-cid="'+_c.id+'">Ver</span>'):'');
    h+='</div>';
  }
  /* v600: «Ver en el calendario» es una fila más de la ficha, no un tercer botón apretado abajo. */
  if(fromSummary&&!ev._rut&&!isBirthday)h+='<button type="button" class="ev-dgo" id="evDGoCal">'+lineIconHtml('calendar','ev-drow-ic')+'<span>Ver en el calendario</span><span class="ev-tax-chevron ev-dgo-chev" aria-hidden="true"></span></button>';
  h+='</div>';
  if(ev._rut){
    /* El estado pertenece a esta sesión; Editar abre la rutina y Eliminar
       utiliza el borrado de una sola sesión, con confirmación y Deshacer. */
    h+='<div class="ev-routine-state-actions">';
    if((!ev._rutExtra||rutSessionByKey(ev._rut,ev._rutKey||ev.start).recoveryOf)&&(!rutFlexible(ev._rut)||ev._rutSkip))h+='<button class="ev-btn '+(ev._rutSkip?'rut-done-action':'rut-skip-action')+'" id="evDRutSes">'+(ev._rutSkip?'Marcar como Hecha':'Marcar como Cancelada')+'</button>';
    if(ev._rutSkip&&(!ev._rutExtra||rutSessionByKey(ev._rut,ev._rutKey||ev.start).recoveryOf)&&!rutRecoveryFor(ev._rut,ev._rutKey||ev.start))h+='<button class="ev-btn rut-recover-action" id="evDRutRecover">Recuperar esta Clase</button>';
    h+='</div>';
  }
  /* Misma fila de alarma que el resto de eventos (antes, un botón azul que se
     estiraba hasta llenar la ficha del día). */
  var _bdAl=isBirthday&&_findBdayByEvId(ev.id);
  if(_bdAl&&bdayCanSetAlarm(_bdAl))h+='<button class="ev-detail-alarm" id="evDBdayAlarm" aria-label="Configurar alarma de cumpleaños"><span class="ev-detail-alarm-icon" aria-hidden="true">'+bellIconHtml(isBdayAlarmSet(_bdAl)?'on':'off')+'</span>'
    +'<span class="ev-detail-alarm-copy"><strong>Alarma de cumpleaños</strong><small>'+(isBdayAlarmSet(_bdAl)?'Activada':'Sin configurar')+'</small></span>'
    +'<span class="ev-detail-alarm-action">Configurar</span></button>';
  if(car)h+='</div></div>';
  h+='<div class="ev-detail-actions">';
  var trash='<svg class="ev-delete-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  if(ev._rut){
    h+='<button class="action-edit action-edit-text ev-btn ev-edit-orange" id="evDRutEdit">'+editPencilHtml()+' Editar</button>';
    h+='<button class="ev-btn danger" id="evDRutDelete">'+trash+'Eliminar</button>';
  } else if(ev.id.indexOf('ev-bday-vip-')===0){
    h+='<button class="action-edit action-edit-text ev-btn ev-edit-orange" id="evDEdit">'+editPencilHtml()+' Editar</button><button class="ev-btn danger" id="evDBdayDelete">'+trash+'Eliminar</button>';
  } else {
    /* Mismo boton que en el panel de alarma de Proximos */
    h+='<button class="action-edit action-edit-text ev-btn ev-edit-orange" id="evDEdit">'+editPencilHtml()+' Editar</button>';
    h+='<button class="ev-btn danger" id="evDDel">'+trash+'Eliminar</button>';
  }
  h+='</div>';
  h+='</div></div>';
  return h;
}

function evDayCarItems(ds){
  var vips=[],ruts=[],punt=[],grandes=[];
  getEventsOn(ds).forEach(function(ev){
    if(ev.id.indexOf('ev-bday-vip-')===0){vips.push(ev);return;}
    if(ev._rut){ruts.push(ev);return;}
    if(typeof isEvBarAlways==='function'&&isEvBarAlways(ev)){grandes.push(ev);return;}
    punt.push(ev);
  });
  punt=evSortMarks(punt.map(function(e){return {ev:e};}),function(it){return it.ev;})
        .map(function(it){return it.ev;});
  return vips.concat(ruts,punt,grandes);
}

function evCarGo(step){
  var n=EV_CAR.items.length;
  if(n<2)return;
  EV_CAR.i=(EV_CAR.i+step+n)%n;
  _evCarShow();
}

/* Pinta el evento actual del carrusel EN LA MISMA ficha de detalle */
function _evCarShow(){
  var ev=EV_CAR.items[EV_CAR.i];
  if(!ev)return;
  EV_EDIT_DS=EV_CAR.ds;
  openEvDetail(ev,null,{ds:EV_CAR.ds,i:EV_CAR.i,n:EV_CAR.items.length});
  NAV_BACK=closeEvDayCarousel;
}

function openEvDayCarousel(ds,startId){
  var items=evDayCarItems(ds);
  if(!items.length)return;
  EV_CAR={ds:ds,items:items,i:0};
  for(var i=0;i<items.length;i++)if(items[i].id===startId){EV_CAR.i=i;break;}
  _evCarShow();
}

function closeEvDayCarousel(){
  EV_CAR={ds:null,items:[],i:0};
  closeEvDetail();
  NAV_BACK=null;
}

/* ── Apertura/cierre del detalle ────────────────────────── */
function openEvDetail(ev,container,car,occurrenceDs){
  var ov=container||document.getElementById('eventsOverlay');
  var fromSummary=(EV_VIEW==='puentes'||EV_VIEW==='time-off');
  ov.scrollTop=0;
  /* Al deslizar dentro del carrusel se reaprovecha el panel abierto: si se
     quitara y se volviera a poner, la animacion de entrada saldria en cada
     evento y pareceria que se cierra y se abre otra ficha distinta. */
  var wrap=abrirPanel('evDWrap',renderEvDetail(ev,fromSummary,car,occurrenceDs),{
    contenedor:ov, overlay:'evDetailOv', alCerrar:closeEvDetail,
    reutilizar:!!car
  });
  bindEvManagementCheck(wrap,ev);
  var hairdresserButton=wrap.querySelector('#evDHairdresser');if(hairdresserButton)hairdresserButton.onclick=function(){openPersonalNotes({tab:'hairdresser',edit:true,onClose:function(){if(wrap.isConnected)openEvDetail(ev,container,car,occurrenceDs);}});};
  var alarmButton=wrap.querySelector('#evDAlarm');
  if(alarmButton)alarmButton.onclick=function(){
    var date=evDetailAlarmDate(ev,(car&&car.ds)||occurrenceDs);
    if(!date)return;
    closeEvDetail();
    /* v659: Atrás en la alarma vuelve a esta ficha (y al carrusel del día, en la misma tarjeta). */
    var back=function(){if(car&&typeof openEvDayCarousel==='function')openEvDayCarousel(car.ds,ev.id);else openEvDetail(ev,container,null,occurrenceDs);};
    setTimeout(function(){openEvAlarm(ev,date,ov,back);},320);
  };
  document.getElementById('evDClose').addEventListener('click',car?closeEvDayCarousel:closeEvDetail);
  /* Flechas, puntos y deslizamiento del carrusel */
  if(car){
    var _p=document.getElementById('evCarPrev');
    if(_p)_p.addEventListener('click',function(){evCarGo(-1);});
    var _n=document.getElementById('evCarNext');
    if(_n)_n.addEventListener('click',function(){evCarGo(1);});
    if(car.n>1)bindEvCarouselDrag(wrap.querySelector('.ev-detail-sheet'),car,fromSummary);
  }
  /* Acciones propias de una sesion de rutina */
  var _rs=document.getElementById('evDRutSes');
  if(_rs)_rs.addEventListener('click',function(){
    rutChangeFromDetail(ev._rut,ev._rutKey||ev.start,repaintRoutine);
  });
  function repaintRoutine(){var updated=rutEventsOn(ev.start).find(function(item){return item.id===ev.id;});if(updated)openEvDetail(updated,container,car,occurrenceDs);}
  var recoveryButton=document.getElementById('evDRutRecover');
  if(recoveryButton)recoveryButton.onclick=function(){openRutRecoveryDay(ev._rut,ev._rutKey||ev.start,null,function(){closeRutAddition();repaintRoutine();},repaintRoutine);};
  var extraDelete=document.getElementById('evDRutDelete');
  if(extraDelete)extraDelete.onclick=function(){openRutSessionDelete(ev._rut,ev._rutKey||ev.start,closeEvDetail);};
  var birthdayDelete=wrap.querySelector('#evDBdayDelete');
  if(birthdayDelete)birthdayDelete.onclick=function(){var person=_findBdayByEvId(ev.id);if(person){deleteBdayPerson(person);closeEvDayCarousel();refreshEvents();}};
  var _re=document.getElementById('evDRutEdit');
  if(_re)_re.addEventListener('click',function(){
    closeEvDetail();
    setTimeout(function(){openRutHistoryEdit(ev._rut,ev._rutKey||ev.start,function(){refreshEvents();});},310);
  });
  /* Filas de la ficha de un ensayo: cada una abre su selector y, al volver,
     se repinta la ficha con el dato ya guardado. */
  document.querySelectorAll('#evDetailOv .ev-bfila[data-bcampo]').forEach(function(fila){
    fila.addEventListener('click',function(e){
      if(e.target.closest('.ev-bver'))return;      /* eso va a la pareja */
      var repintar=function(){openEvDetail(ev,container,car,occurrenceDs);};
      var opts={directo:true,alGuardar:repintar};
      var campo=fila.dataset.bcampo;
      if(campo==='hora'&&typeof openBodaTimePicker==='function')openBodaTimePicker(ev,opts);
      else if(campo==='sala'&&typeof openBodaPlacePicker==='function')openBodaPlacePicker(ev,opts);
      else if(campo==='pareja'&&typeof openBodaCouplePicker==='function')openBodaCouplePicker(ev,opts);
    });
  });
  var _vp=document.querySelector('#evDetailOv .ev-bver[data-cid]');
  if(_vp)_vp.addEventListener('click',function(e){
    e.stopPropagation();
    var cid=_vp.dataset.cid;
    if(car)closeEvDayCarousel();else closeEvDetail();
    setTimeout(function(){
      /* Bodas > Parejas, sin filtro y con esa pareja ya desplegada */
      if(typeof BODA_SUBTAB!=='undefined'){
        BODA_SUBTAB='parejas';
        BODA_PAREJAS_FILTER='todas';BODA_PAREJAS_CLASSES=null;
        BODA_CARD_OPEN=cid;
      }
      _switchEvView('bodas');
      refreshEvents(false);
      setTimeout(function(){
        var card=document.querySelector('.boda-card-tap[data-cid="'+cid+'"]');
        var body=document.querySelector('#eventsOverlay .sy-body');
        if(card&&body)body.scrollTop=Math.max(0,card.offsetTop-body.offsetTop-8);
      },30);
    },310);
  });
  var _ba=document.getElementById('evDBdayAlarm');
  if(_ba)_ba.addEventListener('click',function(){
    closeEvDetail();
    setTimeout(function(){
      if(typeof openBdayAlarmFromEvents==='function')openBdayAlarmFromEvents(ev);
    },310);
  });
  // Color picker en detalle
  var _dColorBtn=document.getElementById('evDColorBtn');
  if(_dColorBtn){
    var _dColorSec=document.getElementById('evDColorSection');
    var _dCpBound=false;
    var _dCpRef=null;
    _dColorBtn.addEventListener('click',function(){
      _dColorSec.classList.toggle('open');
      if(!_dCpBound){
        _dCpBound=true;
        _dCpRef=_bindColorPicker(wrap,'evDCp',function(hex){
          /* Solo actualiza preview local, NO guarda */
          var bar=document.getElementById('evDColorBar');if(bar)bar.style.setProperty('--ec',hex);
          var marker=document.getElementById('evDMarker');
          if(marker)marker.innerHTML=evUpcomingMarkHtml(Object.assign({},ev,{color:hex}));
        });
      }
    });
    /* Probar color — aplica, guarda y refresca calendarios */
    document.getElementById('evDColorApply').addEventListener('click',function(){
      if(!_dCpRef)return;
      var hex=_dCpRef.getColor();
      ev.color=hex;
      /* Preserve type — if it was Viaje, keep it as Viaje regardless of color */
      if(!ev.type)ev.type=getEvType(ev);
      saveEvents();updateEventsBtn();
      refreshEvents();
      showToast('Color aplicado','success');
    });
  }
  var _dEdit=document.getElementById('evDEdit');
  if(_dEdit)_dEdit.addEventListener('click',function(){
    closeEvDetail();
    // VIP birthday → abrir formulario de cumpleaños en lugar del de eventos
    if(ev.id.indexOf('ev-bday-vip-')===0&&typeof BDAYS!=='undefined'){
      var b=_findBdayByEvId(ev.id);
      if(b){setTimeout(function(){openBdayForm(b);},330);return;}
    }
    setTimeout(function(){openEvForm(ev);},300);
  });
  if(fromSummary){
    document.getElementById('evDGoCal').addEventListener('click',function(){
      var evYear=parseInt(ev.start.slice(0,4),10);
      var evMonth=parseInt(ev.start.slice(5,7),10)-1;
      closeEvDetail();
      _switchEvView('cal');EV_YEAR=evYear;EV_MONTH=evMonth;
      EV_VIEW_STATE.cal={year:evYear,month:evMonth};
      refreshEvents();
    });
  }
  var _dDel=document.getElementById('evDDel');
  if(_dDel)_dDel.addEventListener('click',function(){
    var deleted=ev;
    var deletedIdx=-1;
    for(var i=0;i<EVENTS.length;i++){if(EVENTS[i].id===deleted.id){deletedIdx=i;break;}}
    EVENTS=EVENTS.filter(function(e){return e.id!==deleted.id;});
    saveEvents();updateEventsBtn();
    closeEvDetail();
    setTimeout(function(){
      refreshEvents();
      showToast('Evento eliminado','success',function(){
        if(deletedIdx>=0){EVENTS.splice(deletedIdx,0,deleted);}else{EVENTS.push(deleted);}
        saveEvents();updateEventsBtn();refreshEvents();
      });
    },320);
  });
}

function closeEvDetail(){cerrarPanel('evDWrap','evDetailOv');}

/* ── Panel de alarma para eventos próximos ── */
/* v667: una sesión fija de rutina tiene alarma semanal (v603): el panel lo dice en la marca, la hora y el botón. */
function evAlarmWeekday(ev,date){return evAlarmRepeatKey(ev.id)?date.toLocaleDateString('es-ES',{weekday:'long'}):'';}
function evAlarmWeekdayPlural(day){return /s$/.test(day)?day:day+'s';}
function renderEvAlarmPanel(ev,firstDate){
  var isSet=isEvAlarmSet(ev.id),weekday=evAlarmWeekday(ev,firstDate);
  var fd2=function(d){return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');};
  var today=new Date();today.setHours(0,0,0,0);
  var diff=Math.round((firstDate-today)/86400000);
  var diffLbl=diff===0?'\u00a1Hoy!':diff===1?'Ma\u00f1ana':diff>0?'en '+diff+' d\u00edas':'En curso';
  /* v650: misma hoja que la alarma de cumpleaños (cabecera, cajas con filas, conmutador y pie con
     Editar a la izquierda y Crear, más ancho, a la derecha), en el verde del calendario. */
  var fdLong=function(d){return d.getDate()+' de '+MN[d.getMonth()].toLowerCase();};
  var h='<div class="ev-alarm-overlay" id="evAlarmOv"><div class="bd-alarm-sheet bda-sheet">';
  h+='<div class="bd-alarm-handle"></div>';
  h+='<header class="bd-panel-header panel-header-centered bda-head"><button class="sy-back" id="evAlarmClose" aria-label="Volver">&#8592;</button><h2>'+bellIconHtml('on')+'Alarma de Evento</h2><span></span></header>';
  h+='<div class="bda-body">';
  /* v659: sin notas, no se muestra nada. */
  var note=ev.note&&ev.note.trim()?escHtml(ev.note):'';
  var _ac=getEvDisplayColor(ev);
  /* El atajo a la ficha va PEGADO a la tarjeta del evento y con su mismo
     alto: se lee como "mas sobre ESTE evento", que es lo que es. Al pie
     pasaba desapercibido entre "Crear Alarma" y "Editar Evento".
     Toma el color del propio evento, el mismo que la tarjeta usa ya para su
     borde y su fondo: destaca sin salirse de la gama del panel.
     Ensayos y rutinas conservan aquí el acceso a su ficha. */
  var _conFicha=(getEvType(ev)==='Ensayos boda'||!!ev._rut);
  h+='<div class="bd-alarm-top'+(_conFicha?' con-ficha':'')+'">';
  h+='<div class="bd-alarm-info bda-info" style="border-color:'+_ac+'44;background:'+_ac+'11"><div class="bda-info-txt">';
  /* v659: el símbolo del evento delante del título, como en la ficha. */
  h+='<div class="bd-alarm-name" style="color:'+_ac+'">'+(evPlanBadge(ev)?evUpcomingMarkHtml(ev):evAlarmSymbolHtml(ev))+escHtml(ev.title)+'</div>';
  h+='<div class="bd-alarm-date">'+fdLong(firstDate)+' \u00b7 '+diffLbl+'</div>';
  if(note)h+='<div class="ev-alarm-note">'+note+'</div>';
  h+='</div>';
  h+='<button type="button" class="action-edit bda-edit" id="evAlarmEdit" aria-label="'+(ev._rut?'Editar rutina':'Editar evento')+'" title="Editar">'+editPencilHtml()+'</button></div>';
  if(_conFicha)
    h+='<button class="ev-alarm-info" id="evAlarmInfo" style="--event-tone:'+_ac+'">'
      +'<span class="ev-alarm-info-t">Ver<br>ficha</span>'
      +'<span class="ev-alarm-info-f">&#8250;</span></button>';
  h+='</div>';
  // Permanent 3-zone alarm marker
  h+='<section class="bda-ficha"><label class="bda-row" for="evAlarmMark"><span class="bda-lbl"><span class="bd-alarm-marker-bell">'+bellIconHtml(isSet?'on':'off')+'</span> '+(weekday?'<span class="bda-lbl2"><span>Marcar como Configurada</span><small>Todos los '+evAlarmWeekdayPlural(weekday)+'</small></span>':'Marcar como Configurada')+'</span>';
  h+='<input type="checkbox" role="switch" class="boda-switch" id="evAlarmMark"'+(isSet?' checked':'')+'></label></section>';
  /* Atajos "1 h antes" / "30 min antes". Sirven para cualquier evento con
     hora: clases de boda, puntuales con hora de inicio y, en los eventos
     grandes, para CADA trayecto (ida y vuelta) por separado. Se pueden marcar
     varios y se crea una alarma por cada uno. */
  var targets=evAlarmOptions(ev,evIsoDate(firstDate)),chosen=false;
  var _evT=typeof nextAlarmTime==='function'?nextAlarmTime(firstDate,15,2):{h:15,m:2};
  targets.filter(function(t){return t.time;}).forEach(function(target){
    h+='<div class="ev-alarm-pre"><div class="ev-alarm-pre-t">'
      +(target.part?((target.part==='ida'?'Ida':'Vuelta')+' · '+evDetailDateText(target.ds)):'Empieza')+' · '+target.time+' — avisarme:</div><div class="ev-alarm-pre-row bda-seg">';
    [[60,'1 Hora Antes'],[30,'30 Min Antes']].forEach(function(o){
      var when=evAlarmNotice(target,o[0]),allowed=evAlarmCreationAllowed(ev,target,when);
      var active=allowed&&!chosen;if(active){chosen=true;_evT={h:when.getHours(),m:when.getMinutes()};}
      var label=String(when.getHours()).padStart(2,'0')+':'+String(when.getMinutes()).padStart(2,'0');
      h+='<button class="ev-alarm-pre-btn'+(active?' on':'')+'"'+(allowed?'':' disabled')+' data-pre="'+o[0]
        +'" data-hh="'+when.getHours()+'" data-mm="'+when.getMinutes()+'" data-ds="'+evIsoDate(when)
        +'" data-event-ds="'+target.ds+'" data-part="'+target.part+'" data-time="'+target.time
        +'" data-suf="'+(target.part?target.part+', ':'')+(o[0]===60?'1 h':'30 min')+' antes">'
        +o[1]+'<span>'+label+(evIsoDate(when)!==target.ds?' · '+fd2(when):'')+(allowed?'':' · No disponible')+'</span></button>';
    });
    h+='</div></div>';
  });
  h+='<section class="bda-ficha"><div class="bda-row ev-alarm-time">';
  var _monLeft=typeof isMonitoring==='function'&&isMonitoring(ev)?monitoringDays(ev).filter(function(day){return day>=evIsoDate(firstDate);}).length:0;
  h+='<span class="bda-lbl">'+lineIconHtml('calendar','bda-ic')+'<span class="bda-lbl2"><span>Hora de la alarma</span><small>'+(_monLeft>1?'Cada día del turno desde el '+fd2(firstDate):weekday?'Cada '+weekday:firstDate.toLocaleDateString('es-ES',{weekday:'long'})+' '+fd2(firstDate))+'</small></span></span>';
  /* v603: la hora se elige con el mismo campo y ruedas que el resto de la app. */
  h+=bdAlarmTimeField('evAlarmT',_evT);
  h+='</div></section></div>';
  h+='<footer class="bda-foot">';
  h+='<button class="ev-btn primary bda-create" id="evAlarmCreate">'+bellIconHtml('plain')+(_monLeft>1?'Crear '+_monLeft+' Alarmas':weekday?'Crear Alarma Semanal':'Crear Alarma')+'</button></footer>';
  h+='</div></div>';
  return h;
}

var EV_ALARM_RETURN=null;
/* Atrás (botón o gesto) en la alarma: si se abrió desde una ficha, se vuelve a ella. */
function backFromEvAlarm(){var back=EV_ALARM_RETURN;EV_ALARM_RETURN=null;closeEvAlarm();if(back)setTimeout(back,320);}
function evAlarmSymbolHtml(ev){
  if(getEvKind(ev)==='grande'){var c=getEvDisplayColor(ev);return '<span class="ev-alarm-sym-bar" style="background:'+fakeTrans(c,.65)+';border-color:'+c+'"></span>';}
  return '<span class="ev-alarm-sym">'+evMarkerHtml(ev,'','ev-alarm-sym-mark',evDefaultShape(ev))+'</span>';
}
function openEvAlarm(ev,firstDate,container,onBack){
  EV_ALARM_RETURN=onBack||null;
  var options=evAlarmOptions(ev,evIsoDate(firstDate));
  if(!options.length){
    showToast('Este evento ya no admite alarmas','error');openEvDetail(ev,container,null,evIsoDate(firstDate));return;
  }
  firstDate=new Date(options[0].ds+'T00:00:00');
  abrirPanel('evAlarmWrap',renderEvAlarmPanel(ev,firstDate),
    {contenedor:container,overlay:'evAlarmOv',alCerrar:backFromEvAlarm});
  bindEvAlarmEvents(ev,firstDate);
}

function closeEvAlarm(){
  cerrarPanel('evAlarmWrap','evAlarmOv',function(){
    refreshEvents();
    if(typeof refreshBday==='function')refreshBday();
    if(typeof homeReminderRefresh==='function')homeReminderRefresh();
  });
}

/* Abre el panel de cumpleaños VIP desde la ventana de eventos */
function openBdayAlarmFromEvents(b){
  var birthday=b&&b.id?_findBdayByEvId(b.id):b;
  openBdayAlarm(birthday);
}

function bindEvAlarmEvents(ev,firstDate){
  document.getElementById('evAlarmClose').addEventListener('click',backFromEvAlarm);
  // Interruptor «Marcar como configurada»: solo cambia el estado guardado.
  var markSw=document.getElementById('evAlarmMark');
  if(markSw)markSw.addEventListener('change',function(){
    var on=markSw.checked;
    setEvAlarmState(ev.id,on);
    var weekday=evAlarmWeekday(ev,firstDate);
    showToast(on?(weekday?'✓ Configurada para todos los '+evAlarmWeekdayPlural(weekday):'✓ Alarma marcada como configurada'):'Marca eliminada','success');
    var bellEl=document.querySelector('#evAlarmOv .bd-alarm-marker-bell');
    if(bellEl)bellEl.innerHTML=bellIconHtml(on?'on':'off');
    refreshEvents();
    if(typeof refreshBday==='function')refreshBday();
  });
  var editBtn=document.getElementById('evAlarmEdit');
  if(editBtn)editBtn.addEventListener('click',function(){
    /* Abierto desde Recordatorios: se edita como desde ellos, abriendo Eventos. */
    if(editBtn.closest('#homePopup')&&typeof homeReminderEdit==='function'){closeEvAlarm();homeReminderEdit({event:ev,date:evIsoDate(firstDate)});return;}
    closeEvAlarm();setTimeout(function(){if(ev._rut)openRutForm(ev._rut);else openEvForm(ev,null);},310);
  });
  /* Atajos "1 h / 30 min antes": son interruptores. Con uno marcado, la hora
     de abajo lo refleja y sigue siendo editable (editarla a mano los desmarca).
     Con los dos marcados se crean DOS alarmas. */
  var _preBtns=[].slice.call(document.querySelectorAll('.ev-alarm-pre-btn'));
  var manualTarget=evAlarmOptions(ev,evIsoDate(firstDate))[0];
  function _syncPre(){
    var on=_preBtns.filter(function(b){return b.classList.contains('on');});
    var tI=document.getElementById('evAlarmT');
    var row=document.querySelector('#evAlarmOv .ev-alarm-time');
    if(on.length===1&&tI)tI.value=String(on[0].dataset.hh).padStart(2,'0')+':'+String(on[0].dataset.mm).padStart(2,'0');
    if(row)row.style.opacity=(on.length>1)?'.45':'1';
    if(tI)tI.disabled=(on.length>1);
  }
  _preBtns.forEach(function(b){
    b.addEventListener('click',function(){b.classList.toggle('on');_syncPre();});
  });
  if(_preBtns.length)_syncPre();
  ['evAlarmT'].forEach(function(id){
    var el=document.getElementById(id);
    if(el)el.addEventListener('change',function(){
      /* Editar a mano = hora personalizada */
      _preBtns.forEach(function(b){b.classList.remove('on');});
      _syncPre();
    });
  });
  document.getElementById('evAlarmCreate').addEventListener('click',function(){
    var alarmUrl=appStorage.getItem('excelia-alarm-url')||'';
    if(!alarmUrl){showToast('Configura la URL de MacroDroid en el men\u00fa \u22ef','error');return;}
    var base=normalizeMacroBase(alarmUrl);
    var dayOfAlarm=firstDate.getDay()+1;
    var fecha=String(firstDate.getDate()).padStart(2,'0')+'/'+String(firstDate.getMonth()+1).padStart(2,'0');
    var fmtD=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
    /* Una alarma por atajo marcado; si no hay ninguno, la hora escrita abajo */
    var marcados=_preBtns.filter(function(b){return b.classList.contains('on');});
    var alarmas=[];
    if(marcados.length){
      marcados.forEach(function(b){
        /* Cada atajo puede apuntar a SU dia (la vuelta de un viaje cae en el
           dia de fin, no en el de inicio) y traer su propia coletilla */
        var _d=b.dataset.ds?new Date(b.dataset.ds+'T00:00:00'):firstDate;
        var _sf=b.dataset.suf||((b.dataset.pre==='60'?'1 h':'30 min')+' antes');
        alarmas.push({h:parseInt(b.dataset.hh,10),m:parseInt(b.dataset.mm,10),
          suf:' ('+_sf+')',fecha:_d,target:{ds:b.dataset.eventDs,time:b.dataset.time,part:b.dataset.part}});
      });
    } else {
      var tp=(document.getElementById('evAlarmT').value||'').split(':');
      var hr=parseInt(tp[0],10),mr=parseInt(tp[1],10);
      alarmas.push({h:isNaN(hr)?15:Math.min(23,Math.max(0,hr)),
        m:isNaN(mr)?2:Math.min(59,Math.max(0,mr)),suf:'',fecha:new Date(manualTarget.ds+'T00:00:00'),target:manualTarget});
    }
    /* Monitoring (v603): la misma hora en cada día del turno que queda, una alarma por día. */
    if(typeof isMonitoring==='function'&&isMonitoring(ev)){
      alarmas=alarmas.reduce(function(all,a){
        monitoringDays(ev).filter(function(day){return day>=a.target.ds;}).forEach(function(day){
          var when=new Date(day+'T00:00:00');when.setHours(a.h,a.m,0,0);
          if(when-Date.now()>=5*60000)all.push({h:a.h,m:a.m,suf:a.suf,fecha:new Date(day+'T00:00:00'),target:{ds:day,time:a.target.time,part:a.target.part}});
        });
        return all;
      },[]);
      if(!alarmas.length){showToast('No quedan días del turno con tiempo para avisar','error');return;}
    }
    if(!alarmas.every(function(a){
      var when=new Date(a.fecha);when.setHours(a.h,a.m,0,0);
      return evAlarmCreationAllowed(ev,a.target,when);
    })){showToast('El evento ya ha empezado o el aviso no deja al menos 5 minutos','error');return;}
    var createBtn=document.getElementById('evAlarmCreate');createBtn.disabled=true;
    showToast('Enviando solicitud a MacroDroid\u2026');
    var requests=alarmas.map(function(a){
      var _f=a.fecha||firstDate;
      var _fTxt=String(_f.getDate()).padStart(2,'0')+'/'+String(_f.getMonth()+1).padStart(2,'0');
      /* Dia de la semana = alarma que se REPITE esa fecha todas las semanas.
         Solo hace falta cuando el aviso cae mas alla de manana: una alarma
         sin DAYS suena en la siguiente vez que el reloj marque esa hora, o
         sea, siempre dentro de las proximas 24 h. Asi que si el momento del
         aviso esta en esa ventana, no se manda dia y queda de una sola vez.
         El margen de 5 min descarta lo que ya ha pasado (sin DAYS saltaria
         manana) y lo que esta tan cerca que no da tiempo a nada. */
      var _cuando=new Date(_f.getFullYear(),_f.getMonth(),_f.getDate(),a.h,a.m,0,0);
      var _faltan=_cuando-Date.now();
      var _unaVez=(_faltan>=5*60000&&_faltan<=24*3600000);
      /* Una sesión fija de rutina se repite cada semana: siempre con día, aunque sea mañana. */
      var _dow=_unaVez&&!(ev._rut&&!ev._rutExtra)?null:(_f.getDay()+1);
      /* v667: la alarma semanal de rutina no lleva fecha: suena todas las semanas. */
      var _weekday=evAlarmWeekday(ev,_f),msg='\uD83D\uDCC5 '+ev.title+' '+(_weekday?'(cada '+_weekday+')':_fTxt)+a.suf;
      var url=base+'/generar_alarma1?alarmH='+a.h+'&alarmM='+a.m
        +'&alarmMsg='+encodeURIComponent(msg)+'&alarmDays='+(_dow||'');
      return requestMacroAlarm(url).then(function(){addAlarm({type:'event',label:msg,hour:a.h,minute:a.m,days:_dow?[_dow]:null,targetDate:fmtD(_f)});});
    });
    Promise.all(requests).then(function(){
      /* v651: se guarda la antelación para mostrar «Activada · 30 min antes». */
      var _note=alarmas.length>1?alarmas.length+' alarmas':(alarmas[0].suf?alarmas[0].suf.replace(/^ \(|\)$/g,''):'a las '+String(alarmas[0].h).padStart(2,'0')+':'+String(alarmas[0].m).padStart(2,'0'));
      setEvAlarmState(ev.id,true,_note);
      showToast('Solicitud'+(alarmas.length>1?'es':'')+' enviada'+(alarmas.length>1?'s':'')+' a MacroDroid. Comprueba el reloj.','success');
      if(createBtn.isConnected){closeEvAlarm();setTimeout(refreshEvents,320);}
    }).catch(function(){showToast('Entrega sin confirmar. Comprueba el reloj antes de repetir.','error');})
      .finally(function(){createBtn.disabled=false;});
  });
  var _info=document.getElementById('evAlarmInfo');
  if(_info)_info.addEventListener('click',function(){
    closeEvAlarm();
    setTimeout(function(){openEvDetail(ev,null,null,evIsoDate(firstDate));},320);
  });
}
