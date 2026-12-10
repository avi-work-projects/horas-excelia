/* Recordatorios: hoy/mañana, cumpleaños recientes y próximos siete días. */
var HOME_BIRTHDAYS_OPEN=false;
var HOME_REMINDER_EDITING=null; // Fila puntual que ofrece Editar/Cancelar, sin modificar datos.
function homeReminderColor(ev){return ev._rut?getEvDisplayColor(ev):getEvType(ev)==='Ensayos boda'?'#92334d':evTypeColor(getEvKind(ev),getEvType(ev));}
/* Avisos de Pendientes: un símbolo dibujado por tipo, en el tono del panel o en rojo si urge. */
var HOME_WARN_ICONS={
  csv:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
  routine:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M12 13v5m-2.5-2.5h5"/>',
  wedding:'<circle cx="12" cy="15" r="6"/><path d="m9.5 6 2.5-3 2.5 3-2.5 3z"/>',
  week:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'
};
function homeWarnIconHtml(icon){return '<span class="home-warn-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+HOME_WARN_ICONS[icon]+'</svg></span>';}
function homeWarnHtml(icon,text,urgent){
  return {type:'warn',urgent:!!urgent,text:homeWarnIconHtml(icon)+'<span class="home-warn-text">'+text+'</span>'};
}
/* v613: varios avisos iguales en una sola fila que se despliega con sus fechas en chips
   (las semanas sin enviar salían una por fila). */
function homeWarnGroupHtml(icon,text,chips){
  return {type:'warn',urgent:false,text:'<details class="home-warn-group"><summary>'+homeWarnIconHtml(icon)+'<span class="home-warn-text">'+text+'</span><span class="home-reminder-toggle" aria-hidden="true"><span class="ev-tax-chevron"></span></span></summary><div class="home-warn-chips">'+chips.map(function(c){return '<span>'+escHtml(c)+'</span>';}).join('')+'</div></details>'};
}
/* Campana de cada fila: rellena si hay alarma, tachada si no. Abre el panel de alarma de siempre. */
function homeAlarmBtnHtml(on,name){
  return '<button type="button" class="home-alarm-btn'+(on?' on':'')+'" data-reminder-alarm aria-label="'+(on?'Alarma creada':'Sin alarma')+' · '+escHtml(name)+'" title="'+(on?'Alarma creada':'Crear alarma')+'">'+bellIconHtml(on?'on':'off')+'</button>';
}
function homeReminderEventText(time,content,ev,ds){
  var marker=ev?(getEvType(ev)==='Asturias'?'<span class="home-reminder-asturias" style="background:'+fakeTrans(EV_TYPE_COLORS['grande|Asturias'],.65)+'">'+EV_FILTER_SHORT.Asturias+'</span>':evUpcomingMarkHtml(ev)):'';
  var set=!!(ev&&isEvAlarmSet(ev.id)),can=!!(ev&&ds&&evAlarmOptions(ev,ds).length);
  var alarm=set||can?homeAlarmBtnHtml(set,content):'<span class="home-alarm-space" aria-hidden="true"></span>';
  return '<span class="home-reminder-symbol" aria-hidden="true">'+marker+'</span><span class="home-reminder-text"><span class="home-reminder-content">'+escHtml(content)+'</span></span><span class="home-reminder-meta"><span class="home-reminder-when">'+escHtml(time||'Sin hora')+'</span>'+alarm+'</span>';
}
function homeReminderNoteHtml(ev,ds){
  var notes=[ev.note,ev.dayNotes&&ev.dayNotes[ds]].filter(function(note){return typeof note==='string'&&note.trim();});
  var h=notes.length?'<p class="home-reminder-description">'+escHtml(notes.join('\n\n'))+'</p>':'';
  var legs=isEvBarAlways(ev)&&!isEvMultiDayPlan(ev)?evTramos(ev):[];
  if(legs.length)h+='<p class="home-reminder-description">'+legs.map(evTramoTexto).join(' · ')+'</p>';
  return h;
}
function homeReminderEvents(today){
  var items=[];
  for(var days=0;days<2;days++){
    var date=new Date(today);date.setDate(date.getDate()+days);var ds=evDk(date);
    getEventsOn(ds).forEach(function(ev){
      if(ev.id&&ev.id.indexOf('ev-bday-vip-')===0)return; // Ya figuran en el bloque de cumpleaños.
      if(isMonitoring(ev))return; // Tiene su propio panel, el primero.
      var time=evTimeLabel(ev),content=ev.title||getEvType(ev),type=getEvType(ev);
      if(isEvBarAlways(ev)&&!isEvMultiDayPlan(ev))time=time||evBarTravelTimes(ev).start||'';
      if(isEvMultiDayPlan(ev)){
        var leg=ds===ev.start?'ida':ds===ev.end?'vuelta':null;
        var tramo=evTramos(ev).filter(function(t){return t.k===leg;})[0];
        time=tramo&&tramo.t.time||'';
        if(ds!==ev.start)content=(ds===ev.end?'Fin · ':'En curso · ')+content;
      }
      if(type==='Ensayos boda'){
        var pareja=ev.boda?bodaCouple(ev.boda.coupleId):null;
        content=pareja?'Ensayo - '+pareja.name:'Ensayo sin pareja asignada';
        if(!bodaPlaceOf(ev))content+=' · Sin sala';
      }
      if(ev._rutSkip)content+=' · Cancelada';
      items.push({event:ev,date:ds,title:content,days:days,time:time||'',type:'event',color:homeReminderColor(ev),text:homeReminderEventText(time,content,ev,ds)+bodaUltimoEnsayoHtml(ev),note:homeReminderNoteHtml(ev,ds)});
    });
  }
  return items.sort(function(a,b){return a.days-b.days||evUpcomingCompare(a.event,b.event);});
}
function homeReminderTasksHtml(){
  var pending=tasksItems(tasksData(),'pending');
  var h='<section class="home-pending-tasks" aria-label="Tareas pendientes"><div class="home-pending-heading"><strong>Tareas pendientes</strong></div>';
  if(pending.length){h+='<ul>';pending.slice(0,3).forEach(function(t){var c=TASKS_COLORS[t.color]&&TASKS_COLORS[t.color].hex;h+='<li><span class="home-task-dot"'+(c?' style="background:'+c+'"':'')+' aria-hidden="true"></span><span>'+escHtml(t.title)+'</span></li>';});h+='</ul>';}
  else h+='<p>No tienes tareas pendientes.</p>';
  return h+'</section>';
}
function homeReminderCardHtml(it){
  var hasNotes=it.type==='event'&&!!it.note;
  var attrs=' class="home-popup-item '+it.type+(it.urgent?' urgent':'')+(hasNotes?' home-reminder-disclosure':'')+'"'+(it.color?' style="--reminder-color:'+it.color+'"':'');
  if(it.person)attrs+=' data-reminder-birthday="'+BDAYS.indexOf(it.person)+'" data-birthday-days="'+it.days+'"';
  if(it.type!=='event')return '<div'+attrs+'>'+it.text+'</div>';
  attrs+=' data-reminder-id="'+escHtml(it.event.id)+'" data-reminder-date="'+it.date+'"';
  var actions=isEvBarAlways(it.event)?'':'<span class="home-reminder-edit-actions" hidden><button type="button" data-reminder-edit>Editar</button><button type="button" data-reminder-cancel aria-label="Cancelar edición">×</button></span>';
  if(!hasNotes)return '<div'+attrs+'><div class="home-reminder-row">'+it.text+actions+'</div></div>';
  return '<details'+attrs+'><summary class="home-reminder-row" aria-label="Notas de '+escHtml(it.title||it.event.title||getEvType(it.event))+'">'+it.text+'<span class="home-reminder-toggle" aria-hidden="true"><span class="ev-tax-chevron"></span></span>'+actions+'</summary><div class="home-reminder-expanded">'+it.note+'</div></details>';
}
function homeReminderGroup(title,content,extra,tone){
  return '<section class="home-reminder-group'+(tone?' home-reminder-'+tone:'')+(['today','tomorrow'].indexOf(tone)!==-1?' home-reminder-day':'')+'" aria-label="'+title+'"><h3>'+title+(extra?'<small>'+extra+'</small>':'')+'</h3><div class="home-reminder-rows">'+content+'</div></section>';
}
function homeReminderPendingHtml(warnings){
  var count=tasksItems(tasksData(),'pending').length;
  var button='<button type="button" id="homeTasksOpen" class="home-tasks-button">'+TASKS_ICON+'<span>Mis tareas'+(count?' ('+count+')':'')+'</span><span aria-hidden="true">›</span></button>';
  return '<section class="home-reminder-pending'+(count||warnings.length?' has-pending':'')+(warnings.some(function(w){return w.urgent;})?' has-urgent':'')+'" aria-label="Pendientes"><div class="home-pending-header"><strong>Pendientes</strong>'+button+'</div><div class="home-pending-body">'+homeReminderTasksHtml()+(warnings.length?'<div class="home-pending-warnings" aria-label="Avisos pendientes">'+warnings.map(homeReminderCardHtml).join('')+'</div>':'')+'</div></section>';
}
function homeReminderLargeHtml(items){
  var grouped=new Map();
  items.forEach(function(it){var list=grouped.get(it.event.id)||[];list.push(it);grouped.set(it.event.id,list);});
  var h='';
  grouped.forEach(function(list){
    var it=list[0],ev=it.event,fmt=function(ds){return ds.slice(8)+'/'+ds.slice(5,7);};
    var period=fmt(ev.start)+(ev.end&&ev.end!==ev.start?'–'+fmt(ev.end):'');
    var status=it.date>ev.start?(it.date===ev.end?'Termina hoy':'En curso'):(it.days?'Empieza mañana':'Empieza hoy');
    var legs=list.filter(function(x){return x.time;}).map(function(x){return (x.days?'Mañana':'Hoy')+' · '+(x.date===ev.start?'Ida':'Vuelta')+' '+x.time;});
    var note=list.map(function(x){return x.note?'<div class="home-reminder-day-note"><small>'+(x.days?'Mañana':'Hoy')+'</small>'+x.note+'</div>':'';}).join('');
    var text=homeReminderEventText(status,ev.title||getEvType(ev),ev,it.date)+'<span class="home-reminder-period">'+escHtml(period+(legs.length?' · '+legs.join(' · '):''))+'</span>';
    h+=homeReminderCardHtml(Object.assign({},it,{title:ev.title||getEvType(ev),text:text,note:note}));
  });
  return h;
}
function homeReminderBirthdaysHtml(birthdays){
  var upcoming=birthdays.filter(function(it){return it.days>=0;});
  var recent=birthdays.filter(function(it){return it.days<0;}).sort(function(a,b){return b.days-a.days;});
  // Hoy y mañana nunca quedan dentro del desplegable.
  var visible=Math.max(2,upcoming.filter(function(it){return it.days<=1;}).length);
  var cards=upcoming.slice(0,visible).map(homeReminderCardHtml).join('');
  var extra=upcoming.length-visible;
  if(extra>0)cards+='<div id="homeBirthdayExtra" hidden>'+upcoming.slice(visible).map(homeReminderCardHtml).join('')+'</div><button type="button" class="home-birthday-more" id="homeBirthdayToggle" data-count="'+extra+'" aria-controls="homeBirthdayExtra" aria-expanded="false">Ver '+extra+' cumpleaños más <span class="ev-tax-chevron" aria-hidden="true"></span></button>';
  if(recent.length)cards+='<div class="home-birthday-recent-heading">Recientes <small>Últimos '+BDAY_RECENT_DAYS+' días</small></div>'+recent.map(homeReminderCardHtml).join('');
  return homeReminderGroup('Cumpleaños',cards,upcoming.length?'Próximos 7 días':'','birthdays');
}
/* Monitoring: primer panel mientras avisa, con su estado, los días L–V y la campana del día que toca. */
function homeMonitoringItems(today){
  var ds=evDk(today);
  return monitoringCurrent(ds).map(function(ev){
    var st=monitoringStatus(ev,ds),days=monitoringDays(ev),set=isEvAlarmSet(ev.id),can=evAlarmOptions(ev,st.next).length>0;
    var bell=set||can?homeAlarmBtnHtml(set,'Monitoring'):'<span class="home-alarm-space" aria-hidden="true"></span>';
    var text='<span class="home-reminder-symbol" aria-hidden="true"><span class="home-monitoring-bar"></span></span><span class="home-reminder-text"><span class="home-reminder-content">'+escHtml(st.text)+'</span></span><span class="home-reminder-meta"><span class="home-reminder-when">'+escHtml(monitoringRange(days))+'</span>'+bell+'</span>'+monitoringDayChipsHtml(ev,ds);
    return {event:ev,date:st.next,title:'Monitoring',days:0,time:'',type:'event',monitoring:true,color:evTypeColor('grande',MONITORING_TYPE),text:text,note:''};
  });
}
function homeReminderMonitoringHtml(list){
  if(!list.length)return '';
  return '<section class="home-reminder-group home-reminder-monitoring" aria-label="Monitoring"><h3><span><span class="home-monitoring-pulse" aria-hidden="true"></span>Monitoring</span></h3><div class="home-reminder-rows">'+list.map(homeReminderCardHtml).join('')+'</div></section>';
}
function homeReminderItemsHtml(items){
  var birthdays=items.filter(function(it){return it.type==='vip'||it.type==='bday';});
  var events=items.filter(function(it){return it.type==='event'&&!it.monitoring;});
  var h=homeReminderMonitoringHtml(items.filter(function(it){return it.monitoring;}));
  h+=homeReminderPendingHtml(items.filter(function(it){return it.type==='warn';}));
  if(birthdays.length)h+=homeReminderBirthdaysHtml(birthdays);
  var large=events.filter(function(it){return isEvMultiDayPlan(it.event);});
  if(large.length)h+=homeReminderGroup('Planes en curso y próximos',homeReminderLargeHtml(large),'','plans');
  [0,1].forEach(function(day){
    var list=events.filter(function(it){return it.days===day&&!isEvMultiDayPlan(it.event);});
    if(list.length)h+=homeReminderGroup(day?'Mañana':'Hoy',list.map(homeReminderCardHtml).join(''),list.length+' '+(list.length===1?'evento':'eventos'),day?'tomorrow':'today');
  });
  return h;
}
function closeHomePopup(){
  HOME_REMINDER_EDITING=null;
  document.getElementById('homePopup').style.display='none';
  try{sessionStorage.setItem('excelia-popup-dismissed','1');}catch(e){}
  if(HOME_POPUP_KEYS){homePopupAutoMark(HOME_POPUP_KEYS,Date.now());HOME_POPUP_KEYS=null;}
}
/* Abrir los editores existentes, sin escribir datos al mantener pulsado. */
function homeReminderEdit(item){
  closeHomePopup();
  navigateMain('events',function(){
    _switchEvView('cal');EV_YEAR=+item.date.slice(0,4);EV_MONTH=+item.date.slice(5,7)-1;
    openEventsAt();
    if(item.person){openBdayForm(item.person);return;}
    var ev=item.event;
    if(ev._rut){openRutHistoryEdit(ev._rut,ev._rutKey||ev.start,function(){refreshEvents();});return;}
    if(getEvType(ev)==='Ensayos boda'){openBodaClaseForm(ev,function(){refreshEvents();});return;}
    EV_EDIT_DS=item.date;openEvForm(ev);
  });
}
function homeReminderAlarm(item){
  if(item.person){openBdayAlarm(item.person);return;}
  openEvAlarm(item.event,new Date(item.date+'T00:00:00'),document.getElementById('homePopup'));
}
/* Al cerrar un panel de alarma abierto desde aquí, la campana se repinta sin perder la posición. */
function homeReminderRefresh(){
  var pop=document.getElementById('homePopup'),content=document.getElementById('homePopupContent');
  if(!pop||pop.style.display!=='flex'||!content)return;
  var top=content.scrollTop,open=HOME_BIRTHDAYS_OPEN;
  openHomePopup(true);
  if(open){var toggle=document.getElementById('homeBirthdayToggle');if(toggle)toggle.click();}
  content.scrollTop=top;
}
function homeReminderSelectEdit(content,item){
  HOME_REMINDER_EDITING=item||null;
  content.querySelectorAll('[data-reminder-id]').forEach(function(card){
    var active=!!item&&card.dataset.reminderId===item.event.id&&card.dataset.reminderDate===item.date;
    card.classList.toggle('home-reminder-choosing',active);
    var actions=card.querySelector('.home-reminder-edit-actions');if(actions)actions.hidden=!active;
  });
}
function bindHomeReminderEditing(content,items){
  content.querySelectorAll('[data-reminder-id],[data-reminder-birthday]').forEach(function(card){
    var item=items.find(function(it){return it.person?String(BDAYS.indexOf(it.person))===card.dataset.reminderBirthday:it.event&&it.event.id===card.dataset.reminderId&&it.date===card.dataset.reminderDate;});
    if(!item)return;
    card.classList.add('home-reminder-editable');card.title='Mantén pulsado para editar';
    var target=card.querySelector('summary')||card;target.tabIndex=0;target.setAttribute('aria-keyshortcuts','F2');
    var edit=card.querySelector('[data-reminder-edit]'),cancel=card.querySelector('[data-reminder-cancel]');
    function choose(){if(edit)homeReminderSelectEdit(content,item);else homeReminderEdit(item);}
    addLongPress(card,choose);
    card.addEventListener('pointerdown',function(){card._lpFired=0;},true);
    card.addEventListener('click',function(e){if(card._lpFired){card._lpFired=0;e.preventDefault();e.stopImmediatePropagation();}},true);
    if(edit)edit.onclick=function(e){e.preventDefault();e.stopPropagation();homeReminderEdit(item);};
    var bell=card.querySelector('[data-reminder-alarm]');
    if(bell)bell.onclick=function(e){e.preventDefault();e.stopPropagation();if(card._lpFired){card._lpFired=0;return;}homeReminderAlarm(item);};
    if(cancel)cancel.onclick=function(e){e.preventDefault();e.stopPropagation();homeReminderSelectEdit(content,null);target.focus({preventScroll:true});};
    card.addEventListener('keydown',function(e){
      if(e.key==='F2'){e.preventDefault();e.stopPropagation();choose();if(edit)edit.focus({preventScroll:true});}
      else if(e.key==='Escape'&&HOME_REMINDER_EDITING){e.preventDefault();e.stopPropagation();homeReminderSelectEdit(content,null);target.focus({preventScroll:true});}
    });
  });
}
/* Apertura automática de Recordatorios (Ángel, 02/12/2026): como mucho una vez
   cada 6 horas, y antes solo si aparece un aviso que no estaba la última vez
   (avisos de CSV o rutinas, tareas de la semana, Monitoring, bodas urgentes o
   semanas por revisar). Así recargar no lo vuelve a abrir. Desde ⋯ o Mis tareas
   se abre siempre (force). La clave es local y no viaja en el backup. */
var HOME_POPUP_AUTO_KEY='excelia-popup-auto-v1';
var HOME_POPUP_AUTO_GAP=6*3600*1000;
var HOME_POPUP_KEYS=null;   // avisos de la última vez que se pintó (al cerrar quedan vistos)
function homePopupAutoLast(){try{var v=JSON.parse(appStorage.getItem(HOME_POPUP_AUTO_KEY)||'null');return v&&typeof v.at==='number'&&Array.isArray(v.keys)?v:null;}catch(e){return null;}}
function homePopupAutoAllowed(keys,now){
  var last=homePopupAutoLast();
  var dismissed=false;try{dismissed=!!sessionStorage.getItem('excelia-popup-dismissed');}catch(e){}
  /* Sin registro pero ya cerrado en esta sesión (primera carga tras actualizar):
     las semanas y bodas cuentan como vistas, como hasta ahora. */
  var seen=last?last.keys:dismissed?keys.filter(function(k){return /^(week|boda):/.test(k);}):[];
  var fresh=keys.some(function(k){return seen.indexOf(k)<0;});
  var recent=last?now-last.at<HOME_POPUP_AUTO_GAP&&now>=last.at:dismissed;
  return !recent||fresh;
}
function homePopupAutoMark(keys,now){try{appStorage.setItem(HOME_POPUP_AUTO_KEY,JSON.stringify({at:now,keys:keys}));}catch(e){}}
function openHomePopup(force){
  loadEvAlarms();
  var csvWarnings=csvPendingWarnings(new Date()),routineWarnings=rutFlexWarnings(evDk(new Date())),pendingTasks=tasksReminder(new Date());
  var autoKeys=csvWarnings.map(function(it){return 'csv:'+it.text;})
    .concat(routineWarnings.map(function(it){return 'rut:'+it.text;}))
    .concat(pendingTasks.length?['tasks:'+rutWeekKey(evDk(new Date()))]:[])
    .concat(monitoringCurrent(evDk(new Date())).map(function(ev){return 'mon:'+ev.id;}));
  var items=csvWarnings.map(function(it){return homeWarnHtml('csv',escHtml(it.text));});
  routineWarnings.forEach(function(it){items.push(homeWarnHtml('routine',escHtml(it.text)));});
  if(typeof bodaUrgentCouples==='function')bodaUrgentCouples().forEach(function(c){
    var falta=bodaProgress(c).falta;
    autoKeys.push('boda:'+c.id);
    items.push(homeWarnHtml('wedding','<strong>'+escHtml(c.name)+'</strong> boda el '+_bodaFmtCorto(c.weddingDate).slice(4)+' · '+(falta===1?'falta 1 clase':'faltan '+falta+' clases')+' por asignar',true));
  });
  var today=new Date();today.setHours(0,0,0,0);
  var unsentWeeks=[],unsentLabel=hoursRemoteConfigured()?'sin enviar ni programar':'sin enviar';
  homeSubmissionWarnings(today.getFullYear(),today.getMonth()).forEach(function(row){
    var review=['changed','duplicate','uncertain','draft','unverified','ambiguous-thread'].includes(row.state);
    autoKeys.push('week:'+evDk(row.mon)+':'+row.state);
    /* Las de revisar siguen sueltas (cada una pide algo); las que solo faltan por enviar, juntas. */
    if(review)items.push(homeWarnHtml('week','<strong>Semana del '+fd(row.mon)+'</strong> por revisar',true));
    else unsentWeeks.push(row);
  });
  if(unsentWeeks.length===1)items.push(homeWarnHtml('week','<strong>Semana del '+fd(unsentWeeks[0].mon)+'</strong> '+unsentLabel));
  else if(unsentWeeks.length)items.push(homeWarnGroupHtml('week','<strong>'+unsentWeeks.length+' semanas</strong> '+unsentLabel,unsentWeeks.map(function(row){return fd(row.mon);})));
  var birthdays=[];
  bdayItemsInRange(today,-BDAY_RECENT_DAYS,BDAY_RECENT_DAYS+8).forEach(function(it){
    var b=it.b,diff=it.diff,when=diff===0?'Hoy':bdayRelativeLabel(diff);
    var status=diff<0?'past':diff===0?'today':diff===1?'tomorrow':'upcoming';
    var date=b.day+' de '+MN[b.month-1];
    var set=isBdayAlarmSet(b),bell=diff<0?'':set||bdayCanSetAlarm(b)?homeAlarmBtnHtml(set,b.name):'<span class="home-alarm-space" aria-hidden="true"></span>';
    birthdays.push({days:diff,person:b,date:evDk(it.date),type:b.vip?'vip':'bday',text:'<span class="home-birthday-line home-birthday-'+status+'">'+(b.vip?'<img class="home-reminder-vip" src="./VIP.png" alt="VIP">':bdaySymbolHtml())+'<span class="home-birthday-name" title="'+escHtml(b.name)+'"><strong>'+escHtml(b.name)+'</strong><span class="home-reminder-content">'+date+'</span></span><span class="home-reminder-when">'+when+'</span>'+bell+'</span>'});
  });
  birthdays.sort(function(a,b){return a.days-b.days||(a.type==='vip'?0:1)-(b.type==='vip'?0:1);});
  var monitoring=homeMonitoringItems(today);
  items=monitoring.concat(items,birthdays,homeReminderEvents(today));
  if(!force&&!items.length&&!pendingTasks.length)return;
  var now=Date.now();
  if(!force){if(!homePopupAutoAllowed(autoKeys,now))return;homePopupAutoMark(autoKeys,now);}
  HOME_POPUP_KEYS=autoKeys;
  var content=document.getElementById('homePopupContent');if(!content)return;
  HOME_BIRTHDAYS_OPEN=false;
  HOME_REMINDER_EDITING=null;
  content.innerHTML=homeReminderItemsHtml(items);
  bindHomeReminderEditing(content,items);
  content.scrollTop=0;
  document.getElementById('homePopup').style.display='flex';
  if(pendingTasks.length)tasksReminderSeen(new Date());
  var tasksButton=document.getElementById('homeTasksOpen');if(tasksButton)tasksButton.onclick=function(){closeHomePopup();openTasks();};
  var toggle=document.getElementById('homeBirthdayToggle');
  if(toggle)toggle.onclick=function(){
    HOME_BIRTHDAYS_OPEN=!HOME_BIRTHDAYS_OPEN;
    document.getElementById('homeBirthdayExtra').hidden=!HOME_BIRTHDAYS_OPEN;
    toggle.setAttribute('aria-expanded',String(HOME_BIRTHDAYS_OPEN));
    toggle.innerHTML=HOME_BIRTHDAYS_OPEN?'Mostrar menos <span class="ev-tax-chevron" aria-hidden="true"></span>':'Ver '+toggle.dataset.count+' cumpleaños más <span class="ev-tax-chevron" aria-hidden="true"></span>';
  };
  document.getElementById('homePopup').onclick=function(e){
    if(e.target===this){closeHomePopup();return;}
    var card=e.target.closest('.home-reminder-disclosure');
    if(card&&!e.target.closest('summary'))card.open=!card.open;
  };
  var closeBtn=document.getElementById('homePopupClose');if(closeBtn)closeBtn.onclick=closeHomePopup;
}
openHomePopup();
/* Al volver a primer plano se aplica la misma norma (cada 6 h o algo nuevo). */
document.addEventListener('visibilitychange',function(){
  var pop=document.getElementById('homePopup');
  if(document.visibilityState==='visible'&&!(pop&&pop.style.display==='flex'))openHomePopup();
});
