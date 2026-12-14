function bdaySwitchPanel(id,open){
  _panelCancelarBorrado(id);var previous=document.getElementById(id);if(previous)previous.remove();
  open();
  ['bdDetailOv','bdFormOv','bdAlarmOv'].forEach(function(key){var el=document.getElementById(key);if(el){el.style.transition='none';el.classList.add('open');requestAnimationFrame(function(){el.style.transition='';});}});
}
function renderBdayNameVip(id,vip){return '<img class="bday-name-vip" id="'+id+'" src="./VIP.png" alt="VIP" style="visibility:'+(vip?'visible':'hidden')+'" aria-hidden="'+!vip+'">';}
function updateBdayNameVip(id,vip){var icon=document.getElementById(id);icon.style.visibility=vip?'visible':'hidden';icon.setAttribute('aria-hidden',!vip);}
function renderBdayVipToggle(id,vip){return '<label class="bday-person-vip"><input type="checkbox" id="'+id+'" aria-label="VIP"'+(vip?' checked':'')+'><img src="./VIP.png" alt="" aria-hidden="true"></label>';}
function renderBdayDetail(b){
  var words=tc(b.name).trim().split(/\s+/),lastWord=words.pop();
  var displayName=(words.length?escHtml(words.join(' '))+' ':'')+'<span class="bday-name-tail">'+escHtml(lastWord)+renderBdayNameVip('bdDNameVip',b.vip)+'</span>';
  var dl=daysUntil(b.month,b.day);
  var lbl=dl===0?'¡Hoy es su cumpleaños!':dl===1?'Mañana cumple años':'Faltan '+dl+' días';
  var hasAlarm=bdayCanSetAlarm(b);
  var h='<div class="bd-detail-overlay" id="bdDetailOv"><div class="bd-detail-sheet'+(hasAlarm?' bday-detail-has-alarm':'')+'">';
  h+='<header class="bd-panel-header"><button class="sy-back" id="bdDClose" aria-label="Volver">←</button><h2>Cumpleaños</h2></header>';
  h+='<div class="bd-panel-body"><div class="bday-person-summary"><div class="bd-detail-name"><span>'+displayName+'</span></div><div class="bday-detail-meta"><div class="bd-detail-date">'+b.day+' de '+MN[b.month-1]+'</div></div><div class="bday-detail-countdown"><div class="bd-detail-lbl">'+lbl+'</div>'+renderBdayVipToggle('bdDVip',b.vip)+'</div></div>';
  h+=renderBdayPersonGroups(b);
  if(hasAlarm){
    var alarmOn=isBdayAlarmSet(b);
    h+='<section class="bday-detail-alarm" aria-label="Alarma"><div class="bday-alarm-row'+(alarmOn?' on':'')+'"><span class="ev-upcoming-bell'+(alarmOn?' set':'')+'" aria-hidden="true">'+bellIconHtml(alarmOn?'on':'off')+'</span><span class="bday-detail-alarm-copy"><strong>Alarma</strong> · '+(alarmOn?'Configurada':'Sin configurar')+'</span><button class="ev-btn" id="bdDAlarm">Configurar</button></div></section>';
  }
  h+='</div>';
  h+='<footer class="bd-panel-footer ev-detail-actions"><button class="action-edit action-edit-text ev-btn ev-edit-orange" id="bdDEdit">'+editPencilHtml()+' Editar</button><button class="ev-btn danger" id="bdDDel">Eliminar</button></footer>';
  h+='</div></div>';
  return h;
}

/* ── Alarm panel for birthday ─────────────────────────────── */
function renderBdayAlarmPanel(b){
  var dl=daysUntil(b.month,b.day);
  var lbl=dl===0?'\u00a1Hoy!':dl===1?'Ma\u00f1ana':dl>0?'en '+dl+' d\u00edas':'Hace '+Math.abs(dl)+' d\u00edas';
  var isSet=isBdayAlarmSet(b);
  var isToday=(dl===0);
  var cnt=isToday?1:(b.vip?BDAY_ALARM_COUNT:1);
  var today=new Date();
  var bdYear=today.getFullYear();
  var bdDate=new Date(bdYear,b.month-1,b.day);
  if(!isToday&&bdDate<today)bdDate.setFullYear(bdYear+1);
  var prevDate=new Date(bdDate);prevDate.setDate(prevDate.getDate()-1);
  function fmtDate(d){return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0');}
  /* v599: fichas como Editar clase/pareja. Panel del nombre con cabecera tintada; VIP y
     «Marcar como configurada» con interruptor; conmutador 1|2 alarmas; filas de hora;
     Editar y Crear abajo. Todo en el tono de cumpleaños (--birthday-tone). */
  function dayLbl(d){return d.toLocaleDateString('es-ES',{weekday:'long'})+' '+fmtDate(d);}
  var hasCount=!isToday&&b.vip;
  var h='<div class="bd-alarm-overlay" id="bdAlarmOv"><div class="bd-alarm-sheet bda-sheet">';
  h+='<div class="bd-alarm-handle"></div>';
  h+='<header class="bd-panel-header panel-header-centered bda-head"><button class="sy-back" id="bdAlarmClose" aria-label="Volver">&#8592;</button><h2>'+bellIconHtml('on')+'Alarma de Cumpleaños</h2><span></span></header>';
  h+='<div class="bda-body">';
  /* v650: ficha de arriba como la de la alarma de eventos (una tarjeta tintada con nombre y fecha). */
  h+='<div class="bd-alarm-info bda-info"><div class="bda-info-txt"><div class="bd-alarm-name">'+(b.vip?'<img src="./VIP.png" class="bday-vip-img" alt="VIP">':'')+bdName(b.name)+'</div>';
  h+='<div class="bd-alarm-date">'+b.day+' de '+MN[b.month-1].toLowerCase()+' · '+lbl+'</div></div>';
  /* v650: Editar es el lápiz naranja de la ficha; Crear Alarma ocupa todo el pie. */
  h+='<button type="button" class="action-edit bda-edit" id="bdAlarmEdit" aria-label="Editar cumpleaños" title="Editar">'+editPencilHtml()+'</button></div>';
  h+='<section class="bda-ficha">';
  h+='<label class="bda-row" for="bdAlarmVip"><span class="bda-lbl"><img src="./VIP.png" class="bday-vip-img bda-vip" alt=""> VIP</span><input type="checkbox" role="switch" class="boda-switch" id="bdAlarmVip"'+(b.vip?' checked':'')+'></label>';
  h+='<label class="bda-row" for="bdAlarmMark"><span class="bda-lbl"><span class="bd-alarm-marker-bell">'+bellIconHtml(isSet?'on':'off')+'</span> Marcar como Configurada</span><input type="checkbox" role="switch" class="boda-switch" id="bdAlarmMark"'+(isSet?' checked':'')+'></label>';
  h+='</section>';
  if(hasCount){
    h+='<div class="bda-seg" role="radiogroup" aria-label="Número de alarmas">';
    h+='<button type="button" class="bd-alarm-count-btn'+(cnt===1?' active':'')+'" data-cnt="1" id="bdAlarmCount1" role="radio" aria-checked="'+(cnt===1)+'">1 Alarma</button>';
    h+='<button type="button" class="bd-alarm-count-btn'+(cnt===2?' active':'')+'" data-cnt="2" id="bdAlarmCount2" role="radio" aria-checked="'+(cnt===2)+'">2 Alarmas</button>';
    h+='</div>';
  }
  var defaultH=isToday?18:9;
  var _bdT2=typeof nextAlarmTime==='function'?nextAlarmTime(isToday?today:bdDate,defaultH,2):{h:defaultH,m:2};
  var _bdT1=typeof nextAlarmTime==='function'?nextAlarmTime(prevDate,23,57):{h:23,m:57};
  h+='<section class="bda-ficha" id="bdAlarmFields">';
  if(!isToday&&cnt===2){
    h+='<div class="bda-row"><span class="bda-lbl">'+lineIconHtml('moon','bda-ic')+'<span class="bda-lbl2"><span>Víspera</span><small>'+dayLbl(prevDate)+'</small></span></span>'+bdAlarmTimeField('bdAlarmT1',_bdT1)+'</div>';
  }
  h+='<div class="bda-row"><span class="bda-lbl">'+lineIconHtml('cake','bda-ic')+'<span class="bda-lbl2"><span>Cumpleaños</span><small>'+dayLbl(isToday?today:bdDate)+'</small></span></span>'+bdAlarmTimeField('bdAlarmT2',_bdT2)+'</div>';
  h+='</section></div>';
  h+='<footer class="bda-foot">';
  h+='<button class="ev-btn primary bda-create" id="bdAlarmCreate">'+bellIconHtml('plain')+'Crear Alarma'+(hasCount&&cnt===2?'s':'')+'</button></footer>';
  h+='</div></div>';
  return h;
}

/* Hora de cada alarma (v598): el mismo campo de elegir y selector de ruedas que el resto de la app. */
function bdAlarmTimeField(id,t){
  return pickFieldOpen('clock','bd-alarm-time')+'<input class="ev-input" id="'+id+'" type="text" readonly data-time-picker aria-haspopup="dialog" value="'+String(t.h).padStart(2,'0')+':'+String(t.m).padStart(2,'0')+'">'+PICK_FIELD_CLOSE;
}
function bdAlarmTimeRead(id,fh,fm){
  var p=((document.getElementById(id)||{}).value||'').split(':'),hh=parseInt(p[0],10),mm=parseInt(p[1],10);
  return [isNaN(hh)?fh:Math.min(23,Math.max(0,hh)),isNaN(mm)?fm:Math.min(59,Math.max(0,mm))];
}
function openBdayAlarm(b,onBack){
  if(!bdayCanSetAlarm(b)){showToast('Solo puedes configurar alarmas para cumpleaños en los próximos 14 días','error');return;}
  abrirPanel('bdAlarmWrap',renderBdayAlarmPanel(b),{
    contenedor:bdayPanelHost(),
    overlay:'bdAlarmOv', alCerrar:back});
  function back(){if(onBack)bdaySwitchPanel('bdAlarmWrap',onBack);else closeBdayAlarm();}
  bindBdayAlarmEvents(b,onBack,back);
}

function _bdRefreshBoth(){
  if(typeof refreshEvents==='function')refreshEvents();
  if(typeof homeReminderRefresh==='function')homeReminderRefresh();
}

function closeBdayAlarm(){cerrarPanel('bdAlarmWrap','bdAlarmOv',_bdRefreshBoth);}

function bindBdayAlarmEvents(b,onBack,back){
  back=back||function(){if(onBack)bdaySwitchPanel('bdAlarmWrap',onBack);else closeBdayAlarm();};
  document.getElementById('bdAlarmClose').addEventListener('click',back);

  // VIP toggle inside alarm panel — refresco inline sin animar el cierre/apertura
  var vipChk=document.getElementById('bdAlarmVip');
  if(vipChk){
    vipChk.addEventListener('change',function(e){
      e.stopPropagation();
      if(this.checked)b.vip=true;else delete b.vip;
      appStorage.setItem(BDAY_STORAGE_KEY,JSON.stringify(BDAYS));
      if(typeof syncVipBdaysToEvents==='function')syncVipBdaysToEvents();
      updateBdayBtn();
      /* Bug 2 fix: sustituir el contenido del panel sin animación de cierre */
      var wrap=document.getElementById('bdAlarmWrap');
      var fo=document.getElementById('bdAlarmOv');
      if(wrap&&fo){
        wrap.innerHTML=renderBdayAlarmPanel(b);
        /* Re-añadir la clase 'open' inmediatamente (sin transición) */
        var newFo=document.getElementById('bdAlarmOv');
        if(newFo){
          newFo.style.transition='none';
          newFo.classList.add('open');
          newFo.addEventListener('click',function(ev){if(ev.target===newFo)back();});
          requestAnimationFrame(function(){newFo.style.transition='';});
        }
        bindBdayAlarmEvents(b,onBack,back);
      }
    });
  }

  // Alarm count toggle (only for future VIP)
  ['bdAlarmCount1','bdAlarmCount2'].forEach(function(id){
    var btn=document.getElementById(id);
    if(!btn)return;
    btn.addEventListener('click',function(){
      BDAY_ALARM_COUNT=parseInt(btn.dataset.cnt,10);
      appStorage.setItem(BDAY_ALARM_COUNT_KEY,String(BDAY_ALARM_COUNT));
      var fo=document.getElementById('bdAlarmOv');if(fo)fo.classList.remove('open');
      bdaySwitchPanel('bdAlarmWrap',function(){openBdayAlarm(b,onBack);});
    });
  });

  // Interruptor «Marcar como configurada»: solo cambia el estado guardado.
  var markSw=document.getElementById('bdAlarmMark');
  if(markSw)markSw.addEventListener('change',function(){
    var on=markSw.checked;
    if(on&&!bdayCanSetAlarm(b)){markSw.checked=false;closeBdayAlarm();showToast('El cumpleaños está fuera de los próximos 14 días','error');return;}
    setBdayAlarmState(b,on);
    showToast(on?'✓ Marcado como configurada':'Marca eliminada','success');
    var bellEl=document.querySelector('#bdAlarmOv .bd-alarm-marker-bell');
    if(bellEl)bellEl.innerHTML=bellIconHtml(on?'on':'off');
    _bdRefreshBoth();
  });

  // Edit birthday
  var editBdBtn=document.getElementById('bdAlarmEdit');
  if(editBdBtn)editBdBtn.addEventListener('click',function(){
    closeBdayAlarm();setTimeout(function(){openBdayForm(b);},320);
  });

  // Create alarm via MacroDroid
  document.getElementById('bdAlarmCreate').addEventListener('click',function(){
    if(!bdayCanSetAlarm(b)){closeBdayAlarm();showToast('El cumpleaños está fuera de los próximos 14 días','error');return;}
    var alarmUrl=appStorage.getItem('excelia-alarm-url')||appStorage.getItem('excelia-macro-alarm-url')||'';
    if(!alarmUrl){
      showToast('Configura la URL de MacroDroid en el men\u00fa \u22ef','error');
      return;
    }
    var isToday=(daysUntil(b.month,b.day)===0);
    var _cnt=isToday?1:(b.vip?BDAY_ALARM_COUNT:1);
    // Calculate dates
    var today2=new Date();
    var bdYear2=today2.getFullYear();
    var bdDate2=new Date(bdYear2,b.month-1,b.day);
    if(!isToday&&bdDate2<today2)bdDate2.setFullYear(bdYear2+1);
    var prevDate2=new Date(bdDate2);prevDate2.setDate(prevDate2.getDate()-1);
    // Read birthday alarm time
    var t2=bdAlarmTimeRead('bdAlarmT2',isToday?18:9,2),h2=t2[0],m2=t2[1];
    var msgDay='Cumple '+tc(b.name)+'! '+String(b.day).padStart(2,'0')+'/'+String(b.month).padStart(2,'0');
    var base=normalizeMacroBase(alarmUrl);
    var dayBd=(isToday?today2:bdDate2).getDay()+1;
    var url2=base+'/generar_alarma2?alarmH='+h2+'&alarmM='+m2+'&alarmMsg='+encodeURIComponent(msgDay)+'&alarmDays='+dayBd;
    var h1=23,m1=57,msgPrev='',dayPrev=0,url1='';
    if(_cnt===2){
      var t1=bdAlarmTimeRead('bdAlarmT1',23,57);h1=t1[0];m1=t1[1];
      msgPrev='\u23f0 Ma\u00f1ana cumple '+tc(b.name)+' '+String(b.day).padStart(2,'0')+'/'+String(b.month).padStart(2,'0');
      dayPrev=prevDate2.getDay()+1;
      url1=base+'/generar_alarma1?alarmH='+h1+'&alarmM='+m1+'&alarmMsg='+encodeURIComponent(msgPrev)+'&alarmDays='+dayPrev;
    }
    var fmtD=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
    showToast('Enviando alarma'+(_cnt===2?'s':'')+' a MacroDroid\u2026','success');
    var _cntN=_cnt,_name=tc(b.name);
    function rememberDay(){addAlarm({type:'birthday',label:msgDay,hour:h2,minute:m2,days:[dayBd],targetDate:fmtD(isToday?today2:bdDate2)});}
    function onOk(){rememberDay();setBdayAlarmState(b,true);showToast('Solicitud de alarma enviada para '+_name+'. Comprueba el reloj.','success');closeBdayAlarm();}
    function onErr(){showToast('Entrega sin confirmar. Comprueba el reloj antes de repetir.','error');}
    if(_cnt===2){
      requestMacroAlarm(url1)
        .then(function(){addAlarm({type:'birthday',label:msgPrev,hour:h1,minute:m1,days:[dayPrev],targetDate:fmtD(prevDate2)});})
        .then(function(){return new Promise(function(r){setTimeout(r,1000);});})
        .then(function(){return requestMacroAlarm(url2);})
        .then(onOk).catch(onErr);
    } else {
      requestMacroAlarm(url2).then(onOk).catch(onErr);
    }
  });
}

/* ── Form panel (añadir/editar cumpleaños) ─────────────────── */
function renderBdayForm(b,prefillDay,prefillMonth){
  var isEdit=!!b;
  var today=new Date();
  var name=isEdit?b.name:'';
  var day=isEdit?b.day:(prefillDay||today.getDate());
  var month=isEdit?b.month:(prefillMonth||today.getMonth()+1);
  var vip=isEdit?!!b.vip:false;
  var h='<div class="bd-form-overlay" id="bdFormOv"><div class="bd-form-sheet">';
  h+='<div class="bd-form-handle"></div>';
  h+='<header class="bd-panel-header panel-header-centered bday-form-header">';
  h+='<button class="sy-back" id="bdFClose" aria-label="Volver">&#8592;</button>';
  h+='<h2>'+(isEdit?'Editar Cumplea\u00f1os':'Nuevo Cumplea\u00f1os')+'</h2>';
  if(isEdit)h+='<button class="ev-btn danger" id="bdFDel">Eliminar</button>';
  h+='</header><div class="bd-panel-body">';
  h+='<section class="bday-form-panel"><div class="ev-field"><label>Nombre</label>';
  h+='<div class="bday-form-name-row"><input class="ev-input" id="bdFName" type="text" maxlength="60" placeholder="Nombre completo" value="'+escHtml(name)+'">'+renderBdayVipToggle('bdFVip',vip)+'</div></div>';
  h+='<div class="ev-field ev-date-row">';
  h+='<div><label>Día</label><input type="hidden" id="bdFDay" value="'+escHtml(String(day))+'"><button type="button" class="ev-input bday-date-button" id="bdFDayPick" aria-describedby="bdFDateError">'+(day||'Elegir Día')+' <span class="ev-tax-chevron" aria-hidden="true"></span></button></div>';
  h+='<div><label>Mes</label><input type="hidden" id="bdFMonth" value="'+month+'"><button type="button" class="ev-input bday-date-button" id="bdFMonthPick">'+MN[month-1]+' <span class="ev-tax-chevron" aria-hidden="true"></span></button></div></div>';
  h+='<div id="bdFDateError" class="bday-date-error" role="status"></div></section>';
  h+=renderBdayGroupFields(b);
  h+='</div><footer class="bd-panel-footer"><button class="ev-btn primary" id="bdFSave">Guardar</button></footer>';
  h+='</div></div>';
  return h;
}

/* ── Abrir/cerrar detail ──────────────────────────────────── */
function openBdayDetail(b){
  abrirPanel('bdDWrap',renderBdayDetail(b),{
    contenedor:bdayPanelHost(),
    overlay:'bdDetailOv', alCerrar:closeBdayDetail});
  function savePerson(){appStorage.setItem(BDAY_STORAGE_KEY,JSON.stringify(BDAYS));syncVipBdaysToEvents();updateBdayBtn();refreshBday();}
  bindBdayCategoryButton(document.getElementById('bdDWrap'),function(groups){b.categories=groups;savePerson();});
  document.getElementById('bdDVip').onchange=function(){
    var issue=birthdayValidation(Object.assign({},b,{vip:this.checked}),b);
    if(issue){this.checked=!!b.vip;showToast(issue,'error');return;}
    b.vip=this.checked;savePerson();updateBdayNameVip('bdDNameVip',b.vip);
  };
  var alarmButton=document.getElementById('bdDAlarm');
  if(alarmButton)alarmButton.addEventListener('click',function(){bdaySwitchPanel('bdDWrap',function(){openBdayAlarm(b,function(){openBdayDetail(b);});});});
  document.getElementById('bdDDel').onclick=function(){deleteBdayPerson(b);closeBdayDetail();};
  document.getElementById('bdDClose').addEventListener('click',closeBdayDetail);
  document.getElementById('bdDEdit').addEventListener('click',function(){
    bdaySwitchPanel('bdDWrap',function(){openBdayForm(b,null,null,function(){openBdayDetail(b);});});
  });
}

function closeBdayDetail(){cerrarPanel('bdDWrap','bdDetailOv');}

/* ── Abrir/cerrar form ────────────────────────────────────── */
function openBdayForm(b,prefillDay,prefillMonth,onBack){
  function back(){if(onBack){BDAY_EDIT=null;bdaySwitchPanel('bdFWrap',onBack);}else closeBdayForm();}
  BDAY_EDIT=b||null;
  abrirPanel('bdFWrap',renderBdayForm(b,prefillDay,prefillMonth),{
    contenedor:bdayPanelHost(),
    overlay:'bdFormOv', alCerrar:back});
  bindBdayCategoryButton(document.getElementById('bdFWrap'));
  bindBdayFormEvents(back);
}

function closeBdayForm(){
  cerrarPanel('bdFWrap','bdFormOv',function(){BDAY_EDIT=null;});
}

function deleteBdayPerson(b){
  var index=BDAYS.indexOf(b);if(index<0)return;
  BDAYS.splice(index,1);
  function persist(){appStorage.setItem(BDAY_STORAGE_KEY,JSON.stringify(BDAYS));syncVipBdaysToEvents();updateBdayBtn();refreshBday();}
  persist();showToast('Cumpleaños eliminado','success',function(){BDAYS.splice(Math.min(index,BDAYS.length),0,b);persist();});
}
function bindBdayDateFields(){
  var day=document.getElementById('bdFDay'),month=document.getElementById('bdFMonth');
  function update(){
    var valid=validBirthday(+day.value,+month.value),message=valid?'':(day.value?'El '+day.value+' de '+MN[+month.value-1]+' no existe.':'Elige un día.');
    document.getElementById('bdFDayPick').innerHTML=(day.value||'Elegir Día')+' <span class="ev-tax-chevron" aria-hidden="true"></span>';
    document.getElementById('bdFMonthPick').innerHTML=MN[+month.value-1]+' <span class="ev-tax-chevron" aria-hidden="true"></span>';
    document.getElementById('bdFDateError').textContent=message;
    document.getElementById('bdFDayPick').setAttribute('aria-invalid',!valid);
    document.getElementById('bdFSave').disabled=!valid;
  }
  document.getElementById('bdFDayPick').onclick=function(){openBdayDatePicker('day',+day.value||1,function(value){day.value=value;update();});};
  document.getElementById('bdFMonthPick').onclick=function(){openBdayDatePicker('month',+month.value,function(value){month.value=value;update();});};
  update();
}
function openBdayDatePicker(kind,value,onPick){
  function close(){cerrarPanel('bdDateWrap','bdDateOv');}
  var isDay=kind==='day',h='<div class="bd-form-overlay" id="bdDateOv"><div class="bd-form-sheet bday-date-sheet"><header class="bd-panel-header"><button class="sy-back" id="bdDateClose" aria-label="Volver">←</button><h2>'+ (isDay?'Día':'Mes')+'</h2></header>';
  if(isDay){
    h+='<div class="drum-wrap"><div class="drum-picker" id="bdDayDrum" role="spinbutton" tabindex="0" aria-label="Día" aria-valuemin="1" aria-valuemax="31"><div style="height:44px"></div>';
    for(var cycle=0;cycle<3;cycle++)for(var d=1;d<=31;d++)h+='<div class="drum-picker-item" data-day="'+d+'">'+d+'</div>';
    h+='<div style="height:44px"></div></div><div class="drum-sel-lines"></div></div><button class="ev-btn primary" id="bdDateApply">Elegir Día</button>';
  }else{
    h+='<div class="bday-month-options">';
    MN.forEach(function(name,i){h+='<button class="ev-btn" data-month="'+(i+1)+'" aria-pressed="'+(value===i+1)+'">'+name+'</button>';});h+='</div>';
  }
  h+='</div></div>';
  var wrap=abrirPanel('bdDateWrap',h,{contenedor:bdayPanelHost(),overlay:'bdDateOv',alCerrar:close});
  wrap.querySelector('#bdDateClose').onclick=close;
  if(!isDay){wrap.querySelectorAll('[data-month]').forEach(function(button){button.onclick=function(){onPick(+button.dataset.month);close();};});return;}
  var drum=wrap.querySelector('#bdDayDrum');
  var items=Array.from(drum.querySelectorAll('[data-day]'));
  function index(){return Math.max(0,Math.min(92,Math.round(drum.scrollTop/44)));}
  function mark(){value=index()%31+1;drum.setAttribute('aria-valuenow',value);markPickerDrum(drum,index());}
  function select(n){drum.style.scrollSnapType='none';drum.scrollTop=Math.max(0,Math.min(92,n))*44;mark();requestAnimationFrame(function(){drum.style.scrollSnapType='';});}
  drum.addEventListener('scroll',mark,{passive:true});
  drum.onclick=function(e){var item=e.target.closest('[data-day]');if(item)select(items.indexOf(item));};
  drum.onkeydown=function(e){if(['ArrowUp','ArrowDown','Home','End'].indexOf(e.key)<0)return;e.preventDefault();select(e.key==='Home'?31:e.key==='End'?61:index()+(e.key==='ArrowUp'?-1:1));};
  var initial=value,ov=wrap.querySelector('#bdDateOv');
  var observer=new MutationObserver(function(){if(ov.classList.contains('open')){observer.disconnect();select(31+initial-1);}});
  observer.observe(ov,{attributes:true,attributeFilter:['class']});
  wrap.querySelector('#bdDateApply').onclick=function(){mark();onPick(value);close();};
}
