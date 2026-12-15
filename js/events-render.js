/* ============================================================
   EVENTS RENDER - Las listas de la ventana de eventos: Proximos, Todos,
   la agenda semanal y el armazon de la ventana (renderEvContent).

   Los calendarios viven en events-cal.js.

   Todo lo de aqui son funciones puras: reciben el estado global y
   devuelven HTML. Por eso se pueden comparar con las instantaneas de
   tools/test.js.
   ============================================================ */
function renderEvListItem(ev){
  var s=new Date(ev.start+'T00:00:00');
  var e2=ev.end&&ev.end!==ev.start?new Date(ev.end+'T00:00:00'):null;
  var _wn=['Dom','Lun','Mar','Mi\u00e9','Jue','Vie','S\u00e1b'];
  var fd2=function(dd){return _wn[dd.getDay()]+' '+String(dd.getDate()).padStart(2,'0')+'/'+String(dd.getMonth()+1).padStart(2,'0')+'/'+dd.getFullYear();};
  var dateStr=fd2(s);
  if(e2)dateStr+=' &#8212; '+fd2(e2);
  var repeatStr='';
  if(ev.repeat){
    var rt=ev.repeat.type;
    if(rt==='weekly'&&ev.repeat.weekDays){
      var wn2=['Do','Lu','Ma','Mi','Ju','Vi','Sa'];
      repeatStr=' \u00b7 '+ev.repeat.weekDays.map(function(w){return wn2[w];}).join(', ');
    }else if(rt==='monthly-date'){repeatStr=' \u00b7 Mensual (mismo d\u00eda)';}
    else if(rt==='monthly-first'){repeatStr=' \u00b7 Mensual (d\u00eda 1)';}
    else if(rt==='yearly'){repeatStr=' \u00b7 Anual';}
  }
  var _isVipBdayL=ev.id.indexOf('ev-bday-vip-')===0;
  var _listTitle=_isVipBdayL?('<img src="./VIP.png" class="bday-vip-img" alt="VIP" style="height:1.3em;vertical-align:middle;margin-right:4px">'+escHtml(ev.title.replace(/^\u2b50\s*/,'')))
    :escHtml(ev.title);
  var h='<div class="ev-list-item" data-id="'+ev.id+'">';
  h+='<div class="ev-list-color" style="background:'+getEvDisplayColor(ev)+'"></div>';
  if(evPlanBadge(ev))h+=evUpcomingMarkHtml(ev);
  h+='<div class="ev-list-body">';
  h+='<div class="ev-list-title">'+_listTitle+'</div>';
  if(ev.note)h+='<div class="ev-list-note">'+escHtml(ev.note)+'</div>';
  h+='<div class="ev-list-category" style="--event-tone:'+getEvDisplayColor(ev)+'">'+escHtml(getEvType(ev))+'<span>'+ (getEvKind(ev)==='grande'?'Grande':'Puntual')+'</span></div><div class="ev-list-meta">'+dateStr+repeatStr+'</div>';
  h+='</div>';
  h+='<div class="ev-list-actions"><span class="ev-list-hint">&#8942;</span></div>';
  h+='</div>';
  return h;
}

/* Las referencias solo ordenan: nunca se convierten en una hora del evento. */
function evUpcomingCompare(a,b){
  return evCompareOrder(a,b);
}
function renderEvUpcoming(){
  if(!EVENTS.length&&!(typeof RUTINAS!=='undefined'&&RUTINAS.length))return '<div class="sy-note">No hay eventos creados. Pulsa \"+ A\u00f1adir\" para crear uno.</div>';
  var today=new Date();today.setHours(0,0,0,0);
  var wd=today.getDay();var off=wd===0?6:wd-1;
  var wk0=new Date(today);wk0.setDate(wk0.getDate()-off);
  var weekLabels=['Esta semana','Pr\u00f3xima semana','En dos semanas'];
  var _wn=['Dom','Lun','Mar','Mi\u00e9','Jue','Vie','S\u00e1b'];
  var fd2=function(d){return _wn[d.getDay()]+' '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');};
  function renderEvItem(ev,item,diffToday){
    var type=getEvType(ev);
    var isToday=diffToday===0;
    var lbl=isToday?'Hoy':diffToday===1?'Ma\u00f1ana':diffToday<0?'En curso':('En '+diffToday+'d');
    var lblCls='ev-upcoming-lbl'+(isToday?' today-lbl':diffToday===1?' near':diffToday<0?' ongoing':'');
    var _isVip=ev.id.indexOf('ev-bday-vip-')===0;
    var title=escHtml(_isVip?ev.title.replace(/^\u2b50\s*/,''):ev.title);
    var _bellSet=isEvAlarmSet(ev.id);
    var metaDate=fd2(item.firstDate);
    if(isEvBarAlways(ev)&&ev.end&&ev.end!==ev.start){var _eD=new Date(ev.end+'T00:00:00');metaDate+=' <span style="font-size:.62rem;opacity:.7">&#8212; '+fd2(_eD)+'</span>';}
    var s='<div class="ev-upcoming-item'+(ev._rutSkip?' rut-cancelled':'')+(isToday?' ev-upcoming-today':'')+'" data-id="'+ev.id+'" data-first="'+evIsoDate(item.firstDate)+'">';
    s+='<div class="ev-up-mark">'+(_isVip?'<img class="ev-up-vip-icon" src="./VIP.png" alt="VIP">':evUpcomingMarkHtml(ev))+'</div>';
    s+='<div class="ev-upcoming-info">';
    s+=bodaUltimoEnsayoHtml(ev);
    s+='<div class="ev-upcoming-title">'+(ev._rutSkip?'<span class="rut-skipped-title">'+title+'</span> <span class="rut-skipped-label">(cancelada)</span>':title)+'</div>';
    s+=rutRecoveryHtml(ev);
    s+='<div class="ev-upcoming-meta">'+type+' \u00b7 '+metaDate+'</div>';
    if(ev.note&&ev.note.trim()&&!_isVip)s+='<div class="ev-upcoming-note">'+escHtml(ev.note.trim())+'</div>';
    /* Nota propia del dia que se muestra (eventos puntuales de varios dias) */
    var _dsN=evIsoDate(item.firstDate);
    if(!_isVip&&ev.dayNotes&&ev.dayNotes[_dsN]&&ev.dayNotes[_dsN].trim()){
      s+='<div class="ev-upcoming-note ev-upcoming-daynote"><span class="ev-note-scope">'
        +_dsN.slice(8)+'/'+_dsN.slice(5,7)+'</span> '+escHtml(ev.dayNotes[_dsN].trim())+'</div>';
    }
    /* Hora del evento y, en los grandes, los trayectos de ida y vuelta */
    var _evT=evTimeLabel(ev);
    if(_evT&&!ev._rut&&getEvType(ev)!=='Ensayos boda')
      s+='<div class="ev-upcoming-boda">\ud83d\udd52 '+_evT+'</div>';
    var _trs=evTramos(ev);
    if(_trs.length){
      s+='<div class="ev-upcoming-boda ev-upcoming-trips">'
        +_trs.map(function(tr){return '<span>'+evTramoTexto(tr,true)+'</span>';}).join('')+'</div>';
    }
    /* Ensayos de boda: hora y sala al pie de la tarjeta */
    if(getEvType(ev)==='Ensayos boda'&&typeof bodaPlaceOf==='function'){
      var _bd=ev.boda||{}, _bpl=bodaPlaceOf(ev);
      s+='<div class="ev-upcoming-boda">&#128337; '+(_bd.time||'sin hora')
        +' \u00b7 '+bodaPlaceEmoji(_bpl)+' '+escHtml(_bpl?BODA_PLACE_SHORT[_bpl]:'sin sala')+'</div>';
    }
    s+='</div>';
    s+='<div class="ev-upcoming-right">';
    /* v651: la campana sale siempre; tachada y gris mientras no haya alarma activada. */
    s+='<span class="ev-upcoming-bell'+(_bellSet?' set':'')+'" aria-hidden="true">'+bellIconHtml(_bellSet?'on':'off')+'</span>';
    s+='<div class="'+lblCls+'">'+lbl+'</div>';
    s+='</div>';
    s+='</div>';
    return s;
  }
  /* Un panel de Proximos se pinta en dos bloques:
       1) los eventos GRANDES en curso, arriba y sin minicabecera
       2) el resto (también grandes futuros), agrupado por dia con una minicabecera (ej: "Dom 23/08")
          que sale una sola vez aunque el dia tenga varios eventos. */
  function renderEvPanel(ids,map){
    var grandes=[],sueltos=[];
    ids.forEach(function(id){
      var it=map[id];
      if(isEvMultiDayPlan(it.ev)&&it.ev.start<=evDk(today)&&it.ev.end>=evDk(today))grandes.push(id);
      else sueltos.push(id);
    });
    var out='';
    grandes.forEach(function(id){
      var it=map[id];
      out+=renderEvItem(it.ev,it,Math.round((it.firstDate-today)/86400000));
    });
    var prevDs=null;
    sueltos.forEach(function(id){
      var it=map[id];
      var ds=evIsoDate(it.firstDate);
      if(ds!==prevDs){
        prevDs=ds;
        var _hoy=(it.firstDate.getTime()===today.getTime());
        out+='<div class="ev-up-daysep'+(_hoy?' today':'')+'">'+fd2(it.firstDate)+(_hoy?' <span>Hoy</span>':'')+'</div>';
      }
      out+=renderEvItem(it.ev,it,Math.round((it.firstDate-today)/86400000));
    });
    return out;
  }
  /* Los grandes aparecen una vez como intervalo. Los puntuales, una tarjeta
     por fecha activa; en repetidos conservamos solo la próxima ocurrencia. */
  function occurrenceKey(ev,ds){return !isEvBarAlways(ev)&&!ev.repeat?ev.id+'|'+ds:ev.id;}
  var weeks=[{},{},{}];
  var _seenEv={};
  for(var w=0;w<3;w++){
    for(var d=0;d<7;d++){
      var day=new Date(wk0);day.setDate(day.getDate()+(w*7+d));
      var ds=evDk(day);
      var evs=getEventsOn(ds,EV_UP_SHOW_RUT?null:EV_NO_RUT);
      evs.forEach(function(ev){
        if(_isVipBdayTooFar(ev,day,today))return;
        if(!EV_UP_SHOW_BODA&&getEvType(ev)==='Ensayos boda')return;
        var key=occurrenceKey(ev,ds);
        if(_seenEv[key])return;
        if((ev.repeat||!isEvMultiDayPlan(ev))&&day<today)return;
        _seenEv[key]=true;
        var _startD=isEvMultiDayPlan(ev)&&!ev.repeat?new Date(ev.start+'T00:00:00'):new Date(day);
        weeks[w][key]={ev:ev,firstDate:_startD};
      });
    }
  }
  var todayStr=evDk(today);
  var anyEvents=weeks.some(function(wk){
    return Object.keys(wk).some(function(id){
      var item=wk[id];var ev=item.ev;
      if(ev.repeat)return true; /* firstDate ya es la próxima ocurrencia */
      var evEndStr=ev.end&&ev.end!==ev.start?ev.end:ev.start;
      return evEndStr>=todayStr;
    });
  });
  var h='';
  if(!anyEvents){
    var fallbackMap=null,fallbackLabel=null;
    for(var fw=3;fw<53;fw++){
      var fwMap={};
      for(var fd3=0;fd3<7;fd3++){
        var fday=new Date(wk0);fday.setDate(fday.getDate()+(fw*7+fd3));
        var fds=evDk(fday);
        var fevs=getEventsOn(fds,EV_UP_SHOW_RUT?null:EV_NO_RUT);
        fevs.forEach(function(ev){
          if(ev.id.indexOf('ev-bday-vip-')===0)return;
          if(!EV_UP_SHOW_BODA&&getEvType(ev)==='Ensayos boda')return;
          var key=occurrenceKey(ev,fds);
          if(!fwMap[key])fwMap[key]={ev:ev,firstDate:new Date(fday)};
        });
      }
      if(Object.keys(fwMap).length>0){
        fallbackMap=fwMap;
        var fwStart=new Date(wk0);fwStart.setDate(fwStart.getDate()+fw*7);
        var fwEnd=new Date(fwStart);fwEnd.setDate(fwEnd.getDate()+6);
        fallbackLabel='Semana del '+fwStart.getDate()+'/'+(fwStart.getMonth()+1)+' al '+fwEnd.getDate()+'/'+(fwEnd.getMonth()+1);
        break;
      }
    }
    if(!fallbackMap)return '<div class="sy-note">No hay eventos programados.</div>';
    h+='<div class="sy-note" style="margin-bottom:8px">Sin eventos en las pr\u00f3ximas 3 semanas. Primera semana con eventos:</div>';
    var fids=Object.keys(fallbackMap);
    fids.sort(function(a,b){
      return (fallbackMap[a].firstDate-fallbackMap[b].firstDate)
        ||evUpcomingCompare(fallbackMap[a].ev,fallbackMap[b].ev);
    });
    h+='<div class="ev-week-sep">'+fallbackLabel+'</div>';
    h+='<div class="ev-upcoming-section">'+renderEvPanel(fids,fallbackMap)+'</div>';
    return h;
  }
  weeks.forEach(function(wkMap,wi){
    var ids=Object.keys(wkMap);
    if(!ids.length)return;
    ids.sort(function(a,b){
      return (wkMap[a].firstDate-wkMap[b].firstDate)
        ||evUpcomingCompare(wkMap[a].ev,wkMap[b].ev);
    });
    /* Solo los grandes pueden empezar en el pasado y seguir en curso. */
    var vivos=ids.filter(function(id){
      var item=wkMap[id];var ev=item.ev;
      var diffToday=Math.round((item.firstDate-today)/86400000);
      if(diffToday<0&&!ev.repeat){
        var evEndStr=ev.end&&ev.end!==ev.start?ev.end:ev.start;
        if(evEndStr<todayStr)return false;
      }
      return true;
    });
    var secH=renderEvPanel(vivos,wkMap);
    if(!secH)return;
    h+='<div class="ev-week-sep'+(wi===0?' now':'')+'">'+weekLabels[wi]+'</div>';
    h+='<div class="ev-upcoming-section">'+secH+'</div>';
  });
  return h;
}

/* ── Render: lista de eventos por tipos ─────────────────── */
var EV_LIST_TYPES=EV_KINDS.grande.types.filter(function(t){return t!=='Otros';}).concat(EV_KINDS.puntual.types);
function evListInYear(ev){
  var from=EV_LIST_YEAR==='all'?'0000-01-01':EV_LIST_YEAR+'-01-01';
  var until=EV_LIST_YEAR==='all'?'9999-12-31':EV_LIST_YEAR+'-12-31';
  if(EV_TYPES_PAST){var today=evDk(new Date());if(today>from)from=today;}
  if(from>until)return false;
  if(ev.dates&&ev.dates.length)return ev.dates.some(function(ds){return ds>=from&&ds<=until;});
  if(!ev.repeat)return ev.start<=until&&(ev.end||ev.start)>=from;
  if(ev.start>until)return false;
  if(EV_LIST_YEAR==='all')return true;
  for(var day=new Date(from+'T12:00:00');evDk(day)<=until;day.setDate(day.getDate()+1)){
    if(eventOccursOn(ev,evDk(day)))return true;
  }
  return false;
}

function renderEvByTypes(){
  /* Controles: buscador + orden + filtros */
  var h='<div class="ev-list-tools"><div class="ev-list-search-row">';
  h+='<div class="ev-search">'
    +'<input type="search" id="evListSearch" placeholder="Buscar por título/descripción" value="'+escHtml(EV_LIST_SEARCH)+'">'
    +(EV_LIST_SEARCH?'<button class="ev-search-x" id="evListSearchX">&#215;</button>':'')+'</div>';
  h+='<div class="ev-list-order"><span class="ev-list-order-label">Ordenado por</span><div class="ev-sort-row">';
  /* Solo interesa lo mas cercano primero; el orden inverso se quito */
  if(EV_LIST_SORT==='fecha-desc')EV_LIST_SORT='fecha';
  [['fecha','Fecha'],['categoria','Categoría']].forEach(function(o){
    h+='<button class="ev-sort-chip'+(EV_LIST_SORT===o[0]?' active':'')+'" data-sort="'+o[0]+'">'+o[1]+'</button>';
  });
  h+='</div></div></div>';
  h+='<button type="button" class="ev-types-select" id="evTypesFilter" aria-haspopup="dialog" title="Filtrar por tipo: '+escHtml(evListFilterLabel(EV_TYPES_FILTER))+'"><span>'+escHtml(evListFilterLabel(EV_TYPES_FILTER))+'</span><span class="ev-tax-chevron" aria-hidden="true"></span></button>';
  h+='<div class="ev-types-controls">';
  h+='<label class="ev-types-past-label"><input type="checkbox" id="evTypesPast"'+(EV_TYPES_PAST?' checked':'')+'> Excluir Pasados</label>';
  h+='</div></div>';
  if(!EVENTS.length)return h+'<div class="sy-note">No hay eventos. Puedes añadirlos desde Próximos o el calendario.</div>';
  /* Filtrado comun */
  var q=EV_LIST_SEARCH.trim().toLowerCase();
  function coincide(ev){
    if(!q)return true;
    var txt=(ev.title||'')+' '+(ev.note||'');
    if(ev.dayNotes)for(var k in ev.dayNotes)txt+=' '+ev.dayNotes[k];
    return txt.toLowerCase().indexOf(q)!==-1;
  }
  var lista=EVENTS.filter(function(ev){
    if(ev.id&&ev.id.indexOf('ev-bday-vip-')===0)return false;  /* los VIP tienen su ventana */
    if(!evListInYear(ev))return false;
    if(!evListFilterMatches(ev,EV_TYPES_FILTER))return false;
    return coincide(ev);
  });
  if(!lista.length){
    return h+'<div class="sy-note">'+(q?('Sin resultados para "'+escHtml(EV_LIST_SEARCH)+'".')
      :('No hay eventos'+(EV_TYPES_PAST?' futuros':'')+' de este tipo.'))+'</div>';
  }
  h+='<div class="ev-list-count">'+lista.length+' evento'+(lista.length>1?'s':'')+'</div>';
  if(EV_LIST_SORT==='categoria'){
    /* Agrupado por categoria, como estaba */
    var byType={};
    lista.forEach(function(ev){
      var t=getEvType(ev);
      (byType[t]=byType[t]||[]).push(ev);
    });
    EV_LIST_TYPES.forEach(function(type){
      var l=byType[type];
      if(!l||!l.length)return;
      l.sort(function(a,b){return a.start.localeCompare(b.start)||evCompareTime(a,b);});
      h+='<div class="sy-section"><div class="bday-month-hdr ev-list-type-title" style="--category-tone:'+evTypeColor(getEvKind(l[0]),type)+'">'+escHtml(menuTitle(type))+'</div>';
      l.forEach(function(ev){h+=renderEvListItem(ev);});
      h+='</div>';
    });
  } else {
    lista.sort(function(a,b){
      if(a.start===b.start)return evCompareTime(a,b);
      return a.start.localeCompare(b.start)||evCompareTime(a,b);
    });
    h+='<div class="sy-section">';
    lista.forEach(function(ev){h+=renderEvListItem(ev);});
    h+='</div>';
  }
  return h;
}

/* ── Render: vista "Eventos" (lista por tipos) ── */
function renderEvMonthsView(){
  return renderEvByTypes();
}

/* Arquitectura: cada mes es un CSS grid con 2 columnas (fecha 48px | eventos 1fr)
   - Cada día ocupa una fila explícita (grid-row:N)
   - Eventos multi-día: UN único grid item que abarca varias filas (grid-row:start/end+1)
   - Eventos puntuales: grid items en grid-row del día, encima del multi-día (z-index)
   - Resultado: un viaje se ve como UNA SOLA caja continua; eventos de 1 día caen DENTRO */
/* Carriles estables por grupo de eventos conectados: cada caja conserva su
   duracion y el ancho se reparte sin mezclar fondos. */
function _evWeekLanes(segments){
  var sorted=segments.slice().sort(function(a,b){return a.sd-b.sd||a.ed-b.ed||String(a.ev.id).localeCompare(String(b.ev.id));});
  var group=[],until=0;
  function assign(){
    var ends=[];
    group.forEach(function(seg){
      var lane=0;while(lane<ends.length&&ends[lane]>=seg.sd)lane++;
      ends[lane]=seg.ed;seg.lane=lane;
    });
    group.forEach(function(seg){seg.lanes=ends.length;});
  }
  sorted.forEach(function(seg){
    if(group.length&&seg.sd>until){assign();group=[];until=0;}
    group.push(seg);until=Math.max(until,seg.ed);
  });
  assign();
}
/* Titulos y transporte participan en el flujo del dia, en el carril de su barra. */
function evWeekTravelRow(segments,day,footer){
  var items=segments.filter(function(seg){return footer?seg.isLastSeg&&seg.ed===day&&seg.ev.viaje&&seg.ev.viaje.vuelta:seg.sd===day;});
  if(!items.length)return '';
  var n=items[0].lanes||1;
  var h='<div class="ev-wk-travel-row'+(footer?' ev-wk-travel-footer':'')+'" style="grid-template-columns:repeat('+n+',minmax(0,1fr))">';
  items.forEach(function(seg){
    var ev=seg.ev,col=getEvDisplayColor(ev);
    h+='<button class="ev-wk-travel" data-id="'+escHtml(ev.id)+'" style="grid-column:'+(seg.lane+1)+';color:'+col+'">';
    if(!footer){
      h+='<span class="ev-wk-travel-title">'+(seg.isFirstSeg?'':'&#8593; ')+escHtml(ev.title)+'</span>';
      if(!seg.isFirstSeg)h+='<span class="ev-wk-multi-from">desde '+ev.start.slice(8,10)+'/'+ev.start.slice(5,7)+'</span>';
    }
    evTramos(ev).forEach(function(tr){
      if(footer?tr.k==='vuelta':seg.isFirstSeg&&tr.k==='ida')h+='<span class="ev-wk-multi-trans">'+escHtml(ev.title)+' - '+evTramoTexto(tr,true)+'</span>';
    });
    h+='</button>';
  });
  return h+'</div>';
}

function renderEvWeek(){
  var today=new Date();today.setHours(0,0,0,0);
  var todayStr=evDk(today);
  var _wn=['D','L','M','X','J','V','S'];
  function hexA(hex,a){var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);return 'rgba('+r+','+g+','+b+','+a+')';}

  // Repartir sobre intervalos completos, antes de recortarlos por mes.
  // Asi cada evento conserva su carril incluso si la colision cae en otro mes.
  var fullSegments=EVENTS.filter(isEvBarAlways).map(function(ev){
    return {ev:ev,sd:new Date(ev.start+'T00:00:00').getTime(),
      ed:new Date((ev.end||ev.start)+'T00:00:00').getTime()};
  });
  _evWeekLanes(fullSegments);
  var laneById={};
  fullSegments.forEach(function(seg){laneById[seg.ev.id]=seg;});
  var h='';
  for(var i=0;i<6;i++){
    var mTot=EV_MONTH+i,mIdx=mTot%12,yIdx=EV_YEAR+Math.floor(mTot/12);
    var monthKey=yIdx+'-'+String(mIdx+1).padStart(2,'0');
    var daysInM=new Date(yIdx,mIdx+1,0).getDate();
    h+='<div class="ev-wk-month-sep" id="ev-wk-month-'+monthKey+'">'+MN[mIdx]+' '+yIdx+'</div>';

    // Recolectar eventos del mes
    var singleByDay={};      // d → [ev]  (eventos de 1 día)
    var multiSegs=[];        // {ev, sd, ed, isFirstSeg, isLastSeg}
    var multiSeen={};

    for(var d=1;d<=daysInM;d++){
      var day=new Date(yIdx,mIdx,d);
      var ds=evDk(day);
      getEventsOn(ds).forEach(function(ev){
        /* Solo los "grandes" se agrupan en una caja continua; los puntuales
           caen como chip en cada dia que ocupan (v241) */
        if(isEvBarAlways(ev)){
          if(!multiSeen[ev.id]){
            multiSeen[ev.id]={ev:ev,sd:d,ed:d};
            multiSegs.push(multiSeen[ev.id]);
          } else {
            multiSeen[ev.id].ed=d;
          }
        } else {
          if(!singleByDay[d])singleByDay[d]=[];
          singleByDay[d].push(ev);
        }
      });
    }

    // Marcar si la cabecera (título) del multi-día va aquí (primer mes del evento)
    multiSegs.forEach(function(seg){
      var sDt=new Date(seg.ev.start+'T00:00:00');
      var eDt=new Date((seg.ev.end||seg.ev.start)+'T00:00:00');
      seg.isFirstSeg=(sDt.getFullYear()===yIdx&&sDt.getMonth()===mIdx);
      seg.isLastSeg=(eDt.getFullYear()===yIdx&&eDt.getMonth()===mIdx);
    });

    multiSegs.forEach(function(seg){
      var full=laneById[seg.ev.id];
      seg.lane=full?full.lane:0;seg.lanes=full?full.lanes:1;
    });

    h+='<div class="ev-wk-mgrid">';

    // 1) Capa fondo: multi-días (z-index bajo, abarcan varias filas como UNA UNIDAD)
    multiSegs.forEach(function(seg){
      var ev=seg.ev;
      var _dc=getEvDisplayColor(ev);
      var rTopCls=seg.isFirstSeg?'':' wk-multi-cont-top';
      var rBotCls=seg.isLastSeg?'':' wk-multi-cont-bot';
      h+='<div class="ev-wk-multi'+rTopCls+rBotCls+(seg.lanes>1?' wk-shared':'')+'" data-id="'+ev.id+'" '
        +'style="grid-row:'+seg.sd+' / '+(seg.ed+1)+';grid-column:2;'
        +'background:'+hexA(_dc,0.18)+';border-color:'+_dc+(seg.lanes>1?';margin-left:calc('+100*seg.lane/seg.lanes+'% + 3px);margin-right:calc('+100*(seg.lanes-seg.lane-1)/seg.lanes+'% + 3px)':'')+'">';
      h+='</div>';
      /* El contenedor abarca todo el viaje y limita hasta donde sigue su titulo. */
      h+='<div class="ev-wk-title-track" style="grid-row:'+seg.sd+' / '+(seg.ed+1)+';grid-column:2;'+(seg.lanes>1?'margin-left:calc('+100*seg.lane/seg.lanes+'% + 3px);margin-right:calc('+100*(seg.lanes-seg.lane-1)/seg.lanes+'% + 3px)':'')+'">';
      h+='<button class="ev-wk-travel ev-wk-sticky-title" data-id="'+escHtml(ev.id)+'" style="color:'+_dc+'">'+(seg.isFirstSeg?'':'&#8593; ')+escHtml(ev.title)+'</button></div>';
    });

    // 2) Capa contenido: para cada día, columna fecha + chips puntuales
    for(var d=1;d<=daysInM;d++){
      var day=new Date(yIdx,mIdx,d);
      var ds=evDk(day);
      var isToday=ds===todayStr;
      var isPast=day<today;
      var dow=day.getDay();
      var isWknd=dow===0||dow===6;
      var tone=d%2?' odd':' even';
      h+='<div class="ev-wk-day-bg'+tone+(isToday?' ev-wk-today':'')+'" aria-hidden="true" style="grid-row:'+d+';grid-column:1 / -1"></div>';
      var dCls='ev-wk-date'+tone+(isToday?' ev-wk-today':'')+(isPast?' ev-wk-past':'')+(isWknd?' ev-wk-wknd':'');
      h+='<div class="'+dCls+'" data-ds="'+ds+'" style="grid-row:'+d+'"'+(isToday?' id="ev-wk-today-row"':'')+'>';
      h+='<span class="ev-wk-dow">'+_wn[dow]+'</span><span class="ev-wk-num">'+d+'</span>';
      h+='</div>';

      var chips=evSortMarks(singleByDay[d]||[]);
      var hasMulti=multiSegs.some(function(s){return d>=s.sd&&d<=s.ed;});
      var eCls='ev-wk-chips'+(isToday?' ev-wk-today':'')+(isPast?' ev-wk-past':'')+(isWknd?' ev-wk-wknd':'')+(hasMulti?' ev-wk-chips-nested':'');
      h+='<div class="'+eCls+'" data-ds="'+ds+'" style="grid-row:'+d+';grid-column:2">';
      h+=evWeekTravelRow(multiSegs,d,false);
      chips.forEach(function(ev){
        var _dc=getEvDisplayColor(ev);
        var _isVip=ev.id.indexOf('ev-bday-vip-')===0;
        var _t=_isVip?escHtml(ev.title.replace(/^\u2b50\s*/,'').replace(/^Cumple\s+/,'')):escHtml(ev.title);
        var _ic=_isVip?'<img src="./VIP.png" class="bday-vip-img" alt="VIP" style="height:1em;vertical-align:-.12em;margin-right:3px">':'';
        h+='<div class="ev-wk-chip'+(ev._rutSkip?' rut-cancelled':'')+'" data-id="'+ev.id+'" data-ds="'+ds+'" style="border-left:3px solid '+_dc+';background:'+hexA(_dc,0.95)+';--chip-ink:'+inkOn(_dc)+'">';
        if(evPlanBadge(ev))h+=evUpcomingMarkHtml(ev);
        h+='<span class="ev-wk-chip-title">'+(ev._rutSkip?'<span class="rut-skipped-title">'+_ic+_t+'</span> <span class="rut-skipped-label">(cancelada)</span>':_ic+_t)+rutRecoveryHtml(ev)+'</span>';
        /* Hora del evento puntual, si la tiene */
        var _wt=(!ev._rut&&getEvType(ev)!=='Ensayos boda')?evTimeLabel(ev):'';
        if(_wt)h+='<span class="ev-wk-chip-meta">'+escHtml(_wt)+'</span>';
        /* Sesion de rutina: hora de inicio y fin junto al nombre */
        if(ev._rut&&ev._rutTime){
          h+='<span class="ev-wk-chip-meta">'+escHtml(fmtTimeRange(ev._rutTime,rutFin(ev._rutTime,ev._rutDur||rutDurationOn(ev._rut,ev.start))))
            +'</span>';
        }
        /* Ensayos de boda: hora y sala junto al nombre */
        if(getEvType(ev)==='Ensayos boda'&&typeof bodaPlaceOf==='function'){
          var _b=ev.boda||{};
          var _pl=bodaPlaceOf(ev);
          h+='<span class="ev-wk-chip-meta">'+(_b.time||'--:--')
            +' \u00b7 '+escHtml(_pl?BODA_PLACE_SHORT[_pl]:'sin sala')+'</span>';
        }
        h+=bodaUltimoEnsayoHtml(ev);
        h+='</div>';
      });
      h+=evWeekTravelRow(multiSegs,d,true);
      h+='</div>';
    }

    h+='</div>';
  }
  return h;
}

/* ── Render: contenido principal ────────────────────────── */
function renderEvYearHeader(scope){
  var stats=scope==='stats',year=stats?EV_STATS_YEAR:EV_LIST_YEAR;
  var last=stats?EV_STATS_LAST_YEAR:EV_LIST_LAST_YEAR,id=stats?'evStats':'evList',total=year==='all';
  var h='<div class="sy-year-nav ev-period-selector">';
  h+='<button class="sy-nav" data-'+scope+'-year="-1" aria-label="Año Anterior"'+(total?' style="visibility:hidden" tabindex="-1"':'')+'>◀</button>';
  h+='<div class="sy-year ev-period-label"><span id="'+id+'Year"'+(total?' hidden':'')+'>'+(total?last:year)+'</span>'+(total?'<span class="ev-period-history">Total</span>':'')+'</div>';
  h+='<button class="sy-nav" data-'+scope+'-year="1" aria-label="Año Siguiente"'+(total?' style="visibility:hidden" tabindex="-1"':'')+'>▶</button></div>';
  return h+'<div class="sy-hdr-right"><button class="energy-total-button ev-period-total" id="'+id+'Total" aria-pressed="'+total+'">Total</button></div>';
}

function renderEvContent(){
  var h=renderNavBar('events');
  var upcomingViews=['upcoming','birthdays','week','months','stats'];
  var buttons=[
    ['evViewTimeOff','Vacaciones<br>Festivos','ev-btn-timeoff ev-btn-split',EV_VIEW==='puentes'||EV_VIEW==='time-off'],
    ['evViewQuad','Calendario<br>4 Meses','ev-btn-calendar',EV_VIEW==='quad'],
    ['evViewAnnual','Calendario<br>Anual','ev-btn-calendar',EV_VIEW==='annual'],
    ['evViewBodas','<span class="wm-logo" role="img" aria-label="Wedding Moves"></span>','ev-btn-bodas',EV_VIEW==='bodas'],
    ['evViewBday',navIconHtml('bday','professional'),'ev-btn-bday',EV_VIEW==='bday'],
    ['evViewUpcoming','Eventos','ev-btn-upcoming',upcomingViews.indexOf(EV_VIEW)>=0],
    ['evViewCal','Calendario<br>1 Mes','ev-btn-calendar',EV_VIEW==='cal'],
    ['evViewRutinas','Rutinas','ev-btn-rutinas',EV_VIEW==='rutinas']
  ];
  h+='<div class="ev-hdr-sub ev-main-tabs">';
  buttons.forEach(function(b){h+='<button class="ev-view-toggle '+b[2]+(b[3]?' active':'')+'" id="'+b[0]+'"'+(b[0]==='evViewBodas'?' aria-label="Bodas"':b[0]==='evViewBday'?' aria-label="Cumpleaños" title="Cumpleaños"':'')+'>'+b[1]+'</button>';});
  h+='</div>';
  if(EV_VIEW==='bday')return h+renderBdayContent();
  // Header a nivel 3 (with-tabs → top:82px)
  var _hdrCenterCls=' sy-header-center'+(['cal','quad','annual'].indexOf(EV_VIEW)>=0||upcomingViews.indexOf(EV_VIEW)>=0?' ev-calendar-header':'')+(['week','months','stats'].indexOf(EV_VIEW)>=0?' ev-period-header':'');
  h+='<div class="sy-header with-tabs'+_hdrCenterCls+'">';
  h+='<button class="sy-back" id="evBack">&#8592;</button>';
  if(EV_VIEW==='upcoming'||EV_VIEW==='birthdays'){
    h+='<div class="sy-year-nav"><div class="sy-year">'+(EV_VIEW==='birthdays'?'Próximos Cumpleaños':'Próximos Eventos')+'</div></div>';
    if(EV_VIEW==='upcoming')h+=renderEvPlanOrderButton();
  } else if(EV_VIEW==='week'){
    h+='<div class="sy-year-nav"><button class="sy-nav" id="evPrev">&#9664;</button>';
    h+='<div class="sy-year sy-year-2line">'+MN[EV_MONTH]+'<span class="sy-year-sub">'+EV_YEAR+'</span></div>';
    h+='<button class="sy-nav" id="evNext">&#9654;</button></div>';
    h+='<button class="ev-bright-btn ev-bright-mid'+(EV_BRIGHT_PAST?' on':'')+'" id="evBright" aria-label="Resaltar eventos pasados">'+bulbIconHtml()+'</button>';
    h+='<div class="sy-hdr-right"><button class="today-btn ev-agenda-today" id="evToday">Hoy</button></div>';
  } else if(EV_VIEW==='stats'||EV_VIEW==='months'){
    h+=renderEvYearHeader(EV_VIEW==='stats'?'stats':'list');
  } else if(EV_VIEW==='rutinas'){
    h+='<div class="sy-year-nav"><div class="sy-year">Rutinas</div></div>';
  } else if(EV_VIEW==='bodas'){
    h+='<div class="sy-year-nav"><div class="sy-year"><span class="wm-logo wm-logo-title" role="img" aria-label="Bodas · Wedding Moves"></span></div></div>';
    h+='<div class="sy-hdr-right"><button class="ev-share-btn" id="evCalendarExport" title="Compartir eventos" aria-label="Compartir eventos"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 28C3 16 9 8 20 8V3L30 13L20 22V17C11 16 6 21 3 28Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></button></div>';
  } else if(EV_VIEW==='puentes'||EV_VIEW==='time-off'){
    h+='<div class="sy-year-nav"><button class="sy-nav" id="evPrev">&#9664;</button><div class="sy-year">'+EV_YEAR+'</div><button class="sy-nav" id="evNext">&#9654;</button></div>';
    /* v646: sin PDF en Vacaciones y Festivos ni en Puentes (Ángel, 14/12/2026). */
  } else if(EV_VIEW==='quad'){
    var _qMNS=MN_SHORT;
    var _qm3=(EV_QUAD_MONTH+3)%12,_qy3=EV_QUAD_YEAR+Math.floor((EV_QUAD_MONTH+3)/12);
    var _qLine1=_qMNS[EV_QUAD_MONTH]+' '+EV_QUAD_YEAR;
    var _qLine3=_qMNS[_qm3]+' '+_qy3;
    h+='<div class="sy-year-nav">';
    h+='<button class="sy-nav sy-nav-pill" id="evQuadPrev2">\u00ab</button>';
    h+='<button class="sy-nav sy-nav-sm" id="evPrev">&#9664;</button>';
    h+='<div class="sy-year ev-quad-label">'+_qLine1+'<span class="ev-quad-dash">\u2014</span>'+_qLine3+'</div>';
    h+='<button class="sy-nav sy-nav-sm" id="evNext">&#9654;</button>';
    h+='<button class="sy-nav sy-nav-pill" id="evQuadNext2">\u00bb</button>';
    h+='</div>';
    h+='<div class="sy-hdr-right">';
    h+='<button class="today-btn" id="evToday">Hoy</button>';
    h+='</div>';
  } else {
    h+='<div class="sy-year-nav"><button class="sy-nav" id="evPrev">&#9664;</button>';
    if(EV_VIEW==='annual')h+='<div class="sy-year">'+EV_YEAR+'</div>';
    else h+='<div class="sy-year sy-year-2line">'+MN[EV_MONTH]+'<span class="sy-year-sub">'+EV_YEAR+'</span></div>';
    h+='<button class="sy-nav" id="evNext">&#9654;</button></div>';
    if(EV_VIEW!=='annual')h+='<button class="ev-bright-btn ev-bright-mid'+(EV_BRIGHT_PAST?' on':'')+'" id="evBright" aria-label="Resaltar eventos pasados">'+bulbIconHtml()+'</button>';
    h+='<div class="sy-hdr-right">';
    h+='<button class="today-btn" id="evToday">Hoy</button>';
    h+='</div>';
  }
  h+='</div>';
  var upcoming=upcomingViews.indexOf(EV_VIEW)>=0;
  h+='<div class="sy-body'+(EV_BRIGHT_PAST?' ev-bright-past':'')+(upcoming?' ev-upcoming-body':'')+(EV_VIEW==='week'?' ev-wk-body':'')+'">';
  if(EV_VIEW==='annual'||EV_VIEW==='quad'){
    var _typeOrder=EV_FILTER_GROUPS;
    var _typeShort=EV_FILTER_SHORT;
    var _typeColor=EV_FILTER_COLOR;
    h+='<div class="ev-annual-controls">';
    var _vdIcons={puentes:'bridge',fiestas:'calendar',vacaciones:'umbrella',festivos:'flag',none:'cross'};
    var _vdLabels={'puentes':'Puentes','fiestas':'<span class="tone-vac">Vac</span> + <span class="tone-fest">Festivos</span>','vacaciones':'Solo Vacaciones','festivos':'Solo Festivos','none':'Nada'};
    Object.keys(_vdLabels).forEach(function(k){_vdLabels[k]=lineIconHtml(_vdIcons[k])+'<span>'+_vdLabels[k]+'</span>';});
    var _curVdLabel=_vdLabels[EV_ANNUAL_VIEW]||_vdLabels['none'];
    h+='<div class="ev-annual-view-toggle">';
    h+='<button class="action-edit ev-ann-edit-btn'+(EV_EDIT_MODE?' active':'')+'" id="evAnnEditBtn" title="Modo edici\u00f3n">'+editPencilHtml()+'</button>';
    h+='<div class="ev-ann-vd-wrap" id="evAnnVdWrap">';
    h+='<button class="ev-ann-vd-btn ev-vd-'+(_vdLabels[EV_ANNUAL_VIEW]?EV_ANNUAL_VIEW:'none')+'" id="evAnnVdBtn">'+_curVdLabel+'<span class="ev-tax-chevron" aria-hidden="true"></span></button>';
    h+='<div class="ev-ann-vd-menu" id="evAnnVdMenu">';
    [['puentes','Solo Puentes'],['fiestas','<span class="tone-vac">Vac</span> + <span class="tone-fest">Festivos</span>'],['vacaciones','Solo Vacaciones'],['festivos','Solo Festivos'],['none','No Ver Nada']].forEach(function(opt){opt[1]=lineIconHtml(_vdIcons[opt[0]])+'<span>'+opt[1]+'</span>';
      var active=EV_ANNUAL_VIEW===opt[0];
      h+='<button class="ev-ann-vd-opt ev-vd-'+opt[0]+(active?' active':'')+'" data-view="'+opt[0]+'">'+opt[1]+'</button>';
    });
    h+='</div></div>';
    // Bombilla simétrica al lápiz: a la derecha del filtro (fuera del dropdown)
    h+='<button class="ev-bright-btn ev-bright-round'+(EV_BRIGHT_PAST?' on':'')+'" id="evBright">'+bulbIconHtml()+'</button>';
    h+='</div>';
    h+='<div class="ev-annual-filter-row">';
    _typeOrder.forEach(function(type){
      var hidden=EV_ANNUAL_FILTER_HIDDEN.indexOf(type)!==-1;
      var c=_typeColor[type];
      var sty=hidden?'':'border-color:'+c+';color:'+c+';background:'+c+'18';
      if(type==='Asturias')sty='border-color:'+c+';background:'+fakeTrans(EV_TYPE_COLORS['grande|Asturias'],.65);
      h+='<button class="ev-filter-chip'+(hidden?'':' chip-active')+'" data-filter-type="'+escHtml(type)+'" style="'+sty+'">'+_typeShort[type]+'</button>';
      if(type===EV_FILTER_SEP_AFTER)h+='<span class="ev-filter-sep" aria-hidden="true"></span>';
    });
    var cycleLabel=['Ocultar todos','Ver todos','Restaurar filtros'][EV_FILTER_CYCLE];
    h+='<span class="ev-filter-cycle-wrap"><button class="ev-filter-cycle" id="evCycleFilters" title="'+cycleLabel+'" aria-label="'+cycleLabel+'" style="--cycle-color:'+['#c4443c','#398657','#b78b19'][EV_FILTER_CYCLE]+'"><span aria-hidden="true">×</span></button></span>';
    h+='</div>';
    h+='</div>';
  }
  if(upcoming){
    /* Próximos comparte pestañas y scroll con Cumpleaños, Agenda y Todos. */
    h+='<div class="econ-sub-tabs ev-upcoming-tabs">';
    h+='<button class="econ-sub-tab'+(EV_VIEW==='upcoming'||EV_VIEW==='birthdays'?' active':'')+'" id="evSubUpcoming">Próximos</button>';
    h+='<button class="econ-sub-tab'+(EV_VIEW==='week'?' active':'')+'" id="evSubAgenda">Agenda</button>';
    h+='<button class="econ-sub-tab'+(EV_VIEW==='months'?' active':'')+'" id="evSubTodos">Todos</button>';
    h+='<button class="econ-sub-tab'+(EV_VIEW==='stats'?' active':'')+'" id="evSubStats">Estadísticas</button>';
    h+='</div>';
    /* El margen del contenido no cambia la geometría de la barra sticky. */
    if(EV_VIEW!=='week')h+='<div class="ev-upcoming-content">';
    if(EV_VIEW==='upcoming'||EV_VIEW==='birthdays'){
      h+='<div class="excl-row ev-up-filters">';
      if(EV_VIEW==='birthdays')h+=renderBdayVipFilter()+renderBdayAddButton('evBdayAdd');
      else{h+='<label class="excl-item"><input type="checkbox" id="evUpShowRut"'+(EV_UP_SHOW_RUT?' checked':'')+'> Ver Rutinas</label>';
      h+='<label class="excl-item"><input type="checkbox" id="evUpShowBoda"'+(EV_UP_SHOW_BODA?' checked':'')+'> Ver Ensayos <span class="wm-logo wm-logo-check" role="img" aria-label="Wedding Moves"></span></label>';
      }
      h+='<button class="ev-up-birthday-toggle" id="evUpBirthdays" aria-pressed="'+(EV_VIEW==='birthdays')+'">'+(EV_VIEW==='birthdays'?'Próximos <br>Eventos':'Próximos <br>Cumpleaños')+'</button>';
      h+='</div>';
    }
  }
  if(EV_VIEW==='puentes'||EV_VIEW==='time-off'){
    /* Pestana unica "Vacaciones Festivos" con dos subpestanas */
    h+='<div class="econ-sub-tabs">';
    h+='<button class="econ-sub-tab ev-sub-puentes'+(EV_VIEW==='puentes'?' active':'')+'" id="evSubPuentes">Puentes</button>';
    h+='<button class="econ-sub-tab ev-sub-timeoff'+(EV_VIEW==='time-off'?' active':'')+'" id="evSubTimeOff"><span class="tone-vac">Vacaciones</span> y <span class="tone-fest">Festivos</span></button>';
    h+='</div>';
  }
  if(EV_VIEW==='cal')h+=renderEvCalMonth();
  else if(EV_VIEW==='upcoming')h+=renderEvUpcoming();
  else if(EV_VIEW==='birthdays')h+=renderBdayUpcoming();
  else if(EV_VIEW==='stats')h+=renderEventStatistics();
  else if(EV_VIEW==='week')h+=renderEvWeek();
  else if(EV_VIEW==='annual')h+=renderEvAnnual();
  else if(EV_VIEW==='quad')h+=renderEvQuad();
  else if(EV_VIEW==='bodas')h+=renderBodasBody();
  else if(EV_VIEW==='rutinas')h+=renderRutinasBody();
  else if(EV_VIEW==='puentes')h+=renderSummaryPuentesBody(EV_YEAR);
  else if(EV_VIEW==='time-off')h+=renderSummaryTimeOffBody(EV_YEAR);
  else h+=renderEvMonthsView();
  if(['upcoming','week'].indexOf(EV_VIEW)>=0){
    h+='<div class="ev-io-row">';
    h+='<button class="ev-io-btn" id="evAdd">+ Añadir</button>';
    if(EV_VIEW==='upcoming'||EV_VIEW==='months'||EV_VIEW==='birthdays'){
      /* Exportar solo los eventos se quito: el backup completo del menu de
         ajustes ya los lleva. Importar se queda para los ficheros antiguos. */
      h+='<button class="ev-io-btn" id="evImport">&#8593; Importar</button>';
      h+='<input type="file" id="evImportFile" accept=".json" style="display:none">';
    }
    h+='</div>';
  }
  if(upcoming&&EV_VIEW!=='week')h+='</div>';
  h+='</div>';
  return h;
}
