/* Monitoring (v585): turno de trabajo que toca una semana laborable suelta.
   Es un evento grande «Monitoring» con barra fina (no tapa otros eventos) cuyos
   días son solo los laborables elegidos de esa semana (ev.monitoring.days).
   Desde el jueves anterior hasta su último día la barra late y Recordatorios lo
   muestra el primero; ese periodo Recordatorios se abre solo una vez al día. */
var MONITORING_TYPE='Monitoring';
var MONITORING_LEAD_DAYS=4;               // aviso desde el jueves anterior al lunes
var MONITORING_SEEN_KEY='excelia-monitoring-seen-v1';
var MONITORING_WEEK_CAL={y:null,m:null};  // mes que enseña el selector de semana
function isMonitoring(ev){return !!ev&&getEvKind(ev)==='grande'&&getEvType(ev)===MONITORING_TYPE;}
function monitoringMonday(ds){var d=new Date(ds+'T00:00:00');d.setDate(d.getDate()-(d.getDay()+6)%7);return evDk(d);}
function monitoringWeekDays(monday){
  var out=[];for(var i=0;i<5;i++){var d=new Date(monday+'T00:00:00');d.setDate(d.getDate()+i);out.push(evDk(d));}
  return out;
}
/* Días no laborables según Inicio: festivo, vacaciones o ausencia. */
function monitoringOffDay(ds){var t=typeof ST!=='undefined'&&ST[ds]&&ST[ds].type;return t==='festivo'||t==='vacaciones'||t==='ausencia';}
function monitoringDefaultDays(monday){return monitoringWeekDays(monday).filter(function(ds){return !monitoringOffDay(ds);});}
function monitoringDays(ev){
  if(ev&&ev.monitoring&&Array.isArray(ev.monitoring.days)&&ev.monitoring.days.length)return ev.monitoring.days.slice().sort();
  if(!ev||!validIsoDate(ev.start))return [];
  return monitoringWeekDays(monitoringMonday(ev.start)).filter(function(ds){return ds>=ev.start&&ds<=(ev.end||ev.start);});
}
function monitoringAlertFrom(ev){
  var days=monitoringDays(ev);if(!days.length)return '';
  var d=new Date(monitoringMonday(days[0])+'T00:00:00');d.setDate(d.getDate()-MONITORING_LEAD_DAYS);return evDk(d);
}
function monitoringActive(ev,today){
  var days=monitoringDays(ev);
  return days.length>0&&today>=monitoringAlertFrom(ev)&&today<=days[days.length-1];
}
/* Fondo de un tramo de barra: la barra cubre la semana entera (L–V); los días
   con turno van en el color pleno y los que no, rayados sin relleno. */
function monitoringBarStyle(ev,wk,cs,ce,dentro){
  if(!isMonitoring(ev)||!wk)return '';
  var days=monitoringDays(ev),n=ce-cs+1,color=getEvDisplayColor(ev),stops=[];
  if(dentro===false)color=_evBarMutedColor(color,false);
  for(var c=cs;c<=ce;c++){
    var on=!!wk[c]&&days.indexOf(evDk(wk[c]))>=0,a=((c-cs)/n*100).toFixed(3),b=((c-cs+1)/n*100).toFixed(3);
    stops.push((on?color:'transparent')+' '+a+'% '+b+'%');
  }
  return ';background:linear-gradient(90deg,'+stops.join(',')+'),repeating-linear-gradient(135deg,'+fakeTrans(color,.55)+' 0 2px,transparent 2px 5px);border-color:'+color+';--mon:'+color;
}
/* Monitoring va siempre en la línea de abajo, así que sus trozos de una semana
   miden lo mismo: se dibuja como una sola pieza (sin costura donde empieza otra
   barra), partiendo solo donde se sale del mes. */
function monitoringMergeParts(parts){
  var out=[];
  parts.forEach(function(tr){
    var prev=out[out.length-1];
    if(prev&&prev.dentro===tr.dentro){prev.ce=tr.ce;prev.overlap=prev.overlap||tr.overlap;}
    else out.push({cs:tr.cs,ce:tr.ce,n:1,lane:0,dentro:tr.dentro,overlap:tr.overlap});
  });
  return out;
}
function monitoringCurrent(today){
  return (typeof EVENTS!=='undefined'?EVENTS:[]).filter(function(ev){return isMonitoring(ev)&&monitoringActive(ev,today);})
    .sort(function(a,b){return a.start<b.start?-1:a.start>b.start?1:0;});
}
function monitoringRange(days){
  if(!days.length)return '';
  var a=new Date(days[0]+'T00:00:00'),b=new Date(days[days.length-1]+'T00:00:00');
  return a.getDate()+(a.getMonth()===b.getMonth()?'':' '+MN_SHORT[a.getMonth()].toLowerCase())+(days.length>1?'–'+b.getDate():'')+' '+MN_SHORT[b.getMonth()].toLowerCase();
}
var MONITORING_DAY_LETTERS=['L','M','X','J','V'];
var MONITORING_DAY_NAMES=['lunes','martes','miércoles','jueves','viernes'];
/* Estado del turno visto desde hoy: texto y día al que apunta la alarma. */
function monitoringStatus(ev,today){
  var days=monitoringDays(ev),n=days.length,i=days.indexOf(today);
  var next=days.filter(function(ds){return ds>=today;})[0]||days[n-1];
  var wd=(new Date(next+'T00:00:00').getDay()+6)%7,tomorrow=new Date(today+'T00:00:00');tomorrow.setDate(tomorrow.getDate()+1);
  var text=i>=0?'Hoy · día '+(i+1)+' de '+n
    :today<days[0]?(evDk(tomorrow)===days[0]?'Empieza mañana':'Empieza el '+MONITORING_DAY_NAMES[wd]+' '+Number(next.slice(8))+'/'+Number(next.slice(5,7)))
    :'Hoy libre · sigue el '+MONITORING_DAY_NAMES[wd];
  return {text:text,next:next,today:i>=0};
}
function monitoringDayChipsHtml(ev,today){
  var days=monitoringDays(ev);if(!days.length)return '';
  return '<div class="home-monitoring-days" aria-hidden="true">'+monitoringWeekDays(monitoringMonday(days[0])).map(function(ds,i){
    var on=days.indexOf(ds)>=0;
    return '<span class="home-monitoring-day'+(on?' on':' off')+(on&&ds<today?' done':'')+(ds===today?' today':'')+'">'+MONITORING_DAY_LETTERS[i]+'</span>';
  }).join('')+'</div>';
}
/* Abrirlo solo una vez al día mientras avisa. */
function monitoringSeenToday(today){try{return appStorage.getItem(MONITORING_SEEN_KEY)===today;}catch(e){return false;}}
function monitoringMarkSeen(today){try{appStorage.setItem(MONITORING_SEEN_KEY,today);}catch(e){}}

/* ── Formulario: semana y días laborables ─────────────────── */
function renderMonitoringField(days){
  var h='<label>Semana</label><button type="button" class="ev-monitoring-week" id="evFMonWeek" aria-haspopup="dialog"><span id="evFMonWeekText">'+(days.length?escHtml(monitoringRange(days)):'Elegir semana')+'</span><span class="ev-tax-chevron" aria-hidden="true"></span></button>';
  h+='<div class="ev-monitoring-days" id="evFMonDays"'+(days.length?'':' hidden')+'>';
  if(days.length)monitoringWeekDays(monitoringMonday(days[0])).forEach(function(ds,i){
    var on=days.indexOf(ds)>=0;
    h+='<button type="button" class="ev-monitoring-day'+(on?' on':'')+'" data-mon-day="'+ds+'" aria-pressed="'+on+'" aria-label="'+MONITORING_DAY_NAMES[i]+' '+Number(ds.slice(8))+'"><b>'+MONITORING_DAY_LETTERS[i]+'</b><small>'+Number(ds.slice(8))+'</small></button>';
  });
  return h+'</div>';
}
function bindMonitoringField(form){
  var box=form.root.querySelector('#evFMonBox');if(!box)return;
  form.monDays=form.edit&&isMonitoring(form.edit)?monitoringDays(form.edit):[];
  function paint(){box.innerHTML=renderMonitoringField(form.monDays);wire();}
  function wire(){
    box.querySelector('#evFMonWeek').onclick=function(){
      openMonitoringWeekPick(form.monDays[0]||evDk(new Date()),function(monday){form.monDays=monitoringDefaultDays(monday);if(!form.monDays.length)form.monDays=monitoringWeekDays(monday);paint();},form.root.parentElement);
    };
    box.querySelectorAll('[data-mon-day]').forEach(function(btn){btn.onclick=function(){
      var ds=btn.dataset.monDay,i=form.monDays.indexOf(ds);
      if(i>=0){if(form.monDays.length===1)return;form.monDays.splice(i,1);}else{form.monDays.push(ds);form.monDays.sort();}
      paint();
    };});
  }
  paint();
}
/* Selector de semana: el calendario de 1 mes de verdad, inerte salvo la fila de
   cada semana, como al cambiar el horario de una semana de una rutina. */
function openMonitoringWeekPick(ds,onWeek,container){
  if(MONITORING_WEEK_CAL.y===null||ds){MONITORING_WEEK_CAL.y=+ds.slice(0,4);MONITORING_WEEK_CAL.m=+ds.slice(5,7)-1;}
  var y=MONITORING_WEEK_CAL.y,m=MONITORING_WEEK_CAL.m,color=evTypeColor('grande',MONITORING_TYPE);
  var h='<div class="ev-detail-overlay" id="monWkOv"><div class="ev-detail-sheet rut-week-picker-sheet"><div class="ev-detail-handle"></div>';
  h+='<div class="rut-week-heading"><button class="sy-back" id="monWkClose" aria-label="Volver">&#8592;</button><div class="rut-week-title"><strong>Monitoring</strong><span>Elige la semana</span></div><span class="rut-week-icon monitoring-week-icon" aria-hidden="true"><i style="background:'+color+'"></i></span></div>';
  h+='<div class="boda-asg-nav"><button class="sy-nav" id="monWkPrev">&#9664;</button><div class="boda-asg-month">'+MN[m]+' '+y+'</div><button class="sy-nav" id="monWkNext">&#9654;</button></div>';
  var y0=EV_YEAR,m0=EV_MONTH;EV_YEAR=y;EV_MONTH=m;var cal=renderEvCalMonth({remaining:false});EV_YEAR=y0;EV_MONTH=m0;
  h+='<div class="rut-wpick-real">'+cal+'</div></div></div>';
  function close(){cerrarPanel('monWkWrap','monWkOv');}
  abrirPanel('monWkWrap',h,{overlay:'monWkOv',alCerrar:close,reutilizar:true,contenedor:container||undefined});
  var month=document.querySelector('#monWkOv .ev-month-wrap'),weeks=month?month.querySelectorAll('.ev-week-outer').length:6;
  for(var i=weeks;i<6&&month;i++){var spacer=document.createElement('div');spacer.className='rut-calendar-spacer';spacer.setAttribute('aria-hidden','true');month.appendChild(spacer);}
  var taken={};(typeof EVENTS!=='undefined'?EVENTS:[]).forEach(function(ev){if(isMonitoring(ev)){var d=monitoringDays(ev);if(d.length)taken[monitoringMonday(d[0])]=1;}});
  document.querySelectorAll('#monWkOv .ev-week-outer').forEach(function(w){
    var cell=w.querySelector('.ev-cell[data-ds]');if(!cell)return;
    var monday=monitoringMonday(cell.dataset.ds);
    if(taken[monday])w.classList.add('rut-wk-cambiada');
    w.addEventListener('click',function(){close();onWeek(monday);});
  });
  document.getElementById('monWkClose').onclick=close;
  function move(step){MONITORING_WEEK_CAL.m+=step;if(MONITORING_WEEK_CAL.m<0){MONITORING_WEEK_CAL.m=11;MONITORING_WEEK_CAL.y--;}if(MONITORING_WEEK_CAL.m>11){MONITORING_WEEK_CAL.m=0;MONITORING_WEEK_CAL.y++;}openMonitoringWeekPick(null,onWeek,container);}
  document.getElementById('monWkPrev').onclick=function(){move(-1);};
  document.getElementById('monWkNext').onclick=function(){move(1);};
  var real=document.querySelector('#monWkOv .rut-wpick-real');
  if(real&&typeof addSwipe==='function')addSwipe(real,function(){move(1);},function(){move(-1);});
}
