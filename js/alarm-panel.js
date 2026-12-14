/* La campana abre el mismo formulario sobre cualquier ventana, sin navegar.
   init.js prepara las ruedas y mantiene el envío existente a MacroDroid. */
var ALARM_PANEL_ANCHOR=null;
var ALARM_PANEL_BACK=null;
var ALARM_PANEL_PREPARE=null;

function closeAlarmPanel(restoreFocus){
  var panel=document.getElementById('alarmPanel');if(panel)panel.classList.remove('open');
  var confirm=document.getElementById('alarmPastConfirm');if(confirm)confirm.remove();
  closeAlarmIn();
  if(ALARM_PANEL_ANCHOR){
    ALARM_PANEL_ANCHOR.setAttribute('aria-expanded','false');
    if(restoreFocus===true&&ALARM_PANEL_ANCHOR.isConnected)ALARM_PANEL_ANCHOR.focus();
  }
  if(NAV_BACK===closeAlarmPanel)NAV_BACK=ALARM_PANEL_BACK;
  ALARM_PANEL_ANCHOR=null;ALARM_PANEL_BACK=null;
}
function positionAlarmPanel(){
  _positionHeaderMenu(document.getElementById('alarmPanel'),ALARM_PANEL_ANCHOR);
}
function toggleAlarmPanel(anchor){
  var panel=document.getElementById('alarmPanel');if(!panel)return;
  if(panel.classList.contains('open')){closeAlarmPanel();return;}
  closeSettingsMenu();
  ALARM_PANEL_ANCHOR=anchor||document.getElementById('alarmTestBtn');
  ALARM_PANEL_BACK=NAV_BACK;NAV_BACK=closeAlarmPanel;
  panel.classList.add('open');panel.scrollTop=0;
  ALARM_PANEL_ANCHOR.setAttribute('aria-expanded','true');
  if(ALARM_PANEL_PREPARE)ALARM_PANEL_PREPARE();
  positionAlarmPanel();
}
function initAlarmPanel(prepare){
  ALARM_PANEL_PREPARE=prepare;
  var panel=document.getElementById('alarmPanel');if(!panel)return;
  panel.querySelectorAll('[data-alarm-bell]').forEach(function(icon){icon.outerHTML=bellIconHtml(icon.dataset.alarmBell||'plain');});
  document.body.appendChild(panel);
  document.getElementById('alarmTestBtn').addEventListener('click',function(e){e.stopPropagation();toggleAlarmPanel(e.currentTarget);});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&panel.classList.contains('open')){e.preventDefault();e.stopPropagation();closeAlarmPanel(true);}
  },true);
  window.addEventListener('resize',positionAlarmPanel);
  if(window.visualViewport)window.visualViewport.addEventListener('resize',positionAlarmPanel);
}

/* «Dentro de…» (v621): el panel cambia a dos ruedas de duración, 0–24 h y
   0–59 min, que dan la vuelta sin fin, cada una por su cuenta (v650: los minutos ya
   no suman ni restan horas al cruzar de 59 a 00). Empieza en 0 h 30 min. */
var ALARM_IN_CYCLES=5,ALARM_IN_MAX=24*60;
function alarmLoopDrum(drum,count,value,onWrap){
  var html='<div style="height:44px"></div>';
  for(var c=0;c<ALARM_IN_CYCLES;c++)for(var i=0;i<count;i++)html+='<div class="drum-picker-item" data-val="'+i+'">'+String(i).padStart(2,'0')+'</div>';
  drum.innerHTML=html+'<div style="height:44px"></div>';
  drum._pickerItems=null;drum._pickerSelected=null;drum._count=count;drum._onWrap=onWrap;
  drum.setAttribute('aria-valuemin','0');drum.setAttribute('aria-valuemax',String(count-1));
  if(!drum._loopBound){
    drum._loopBound=true;
    var timer=null;
    drum.addEventListener('scroll',function(){
      alarmLoopMark(drum);
      if(!('onscrollend' in drum)){clearTimeout(timer);timer=setTimeout(function(){alarmLoopRecenter(drum);},400);}
    },{passive:true});
    if('onscrollend' in drum)drum.addEventListener('scrollend',function(){alarmLoopRecenter(drum);});
    drum.addEventListener('click',function(e){
      var item=e.target.closest('.drum-picker-item');if(!item)return;
      alarmLoopMove(drum,Array.prototype.indexOf.call(drum.querySelectorAll('.drum-picker-item'),item));
    });
    drum.addEventListener('keydown',function(e){
      if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
      e.preventDefault();e.stopPropagation();
      alarmLoopMove(drum,alarmLoopIndex(drum)+(e.key==='ArrowUp'?-1:1));
    });
  }
  bindMinuteDrumMotion(drum,count);
  alarmLoopMove(drum,Math.floor(ALARM_IN_CYCLES/2)*count+value);
}
function alarmLoopIndex(drum){return Math.max(0,Math.round(drum.scrollTop/44));}
function alarmLoopValue(drum){return alarmLoopIndex(drum)%(drum._count||60);}
function alarmLoopMark(drum){
  var v=alarmLoopValue(drum);markPickerDrum(drum,alarmLoopIndex(drum));
  drum.setAttribute('aria-valuenow',v);drum.setAttribute('aria-valuetext',String(v).padStart(2,'0'));
  alarmInRefresh();
}
function alarmLoopMove(drum,index){drum.scrollTop=index*44;alarmLoopMark(drum);alarmLoopRecenter(drum);}
/* Si la rueda sale del ciclo central vuelve a él con el mismo valor (sin salto
   visible) y avisa de cuántas vueltas dio, para que los minutos muevan la hora. */
function alarmLoopRecenter(drum){
  if(drum._minuteGesture)return;
  var count=drum._count||60,mid=Math.floor(ALARM_IN_CYCLES/2)*count,n=alarmLoopIndex(drum);
  if(n>=mid&&n<mid+count)return;
  var turns=Math.floor((n-mid)/count);
  drum.scrollTop=(mid+((n%count)+count)%count)*44;alarmLoopMark(drum);
  if(turns&&drum._onWrap)drum._onWrap(turns);
}
function alarmInMinutes(){
  var h=document.getElementById('drumInHour'),m=document.getElementById('drumInMin');
  if(!h||!h._count||!m||!m._count)return 0;
  return alarmLoopValue(h)*60+alarmLoopValue(m);
}
/* Momento en que sonará, o null si la duración es 0 o pasa de 24 h. */
function alarmInTarget(){
  var total=alarmInMinutes();
  if(total<1||total>ALARM_IN_MAX)return null;
  return new Date(Date.now()+total*60000);
}
function alarmInRefresh(){
  var out=document.getElementById('alarmInResult'),btn=document.getElementById('alarmInCreate');if(!out||!btn)return;
  var total=alarmInMinutes(),target=alarmInTarget();
  if(target){
    var tomorrow=target.toDateString()!==new Date().toDateString();
    out.textContent='Sonará a las '+String(target.getHours()).padStart(2,'0')+':'+String(target.getMinutes()).padStart(2,'0')+(tomorrow?' de mañana':'');
  }else out.textContent=total>ALARM_IN_MAX?'Máximo 24 h':'Elige cuánto falta';
  btn.disabled=!target;
}
function openAlarmIn(){
  var panel=document.getElementById('alarmPanel'),view=document.getElementById('alarmInView');if(!panel||!view)return;
  var confirm=document.getElementById('alarmPastConfirm');if(confirm)confirm.remove();
  panel.classList.add('alarm-in-mode');view.hidden=false;panel.scrollTop=0;
  var hour=document.getElementById('drumInHour'),min=document.getElementById('drumInMin');
  alarmLoopDrum(hour,25,0,null);
  /* v650: horas y minutos giran cada uno por su cuenta; pasar de 59 a 00 no cambia la hora (Ángel, 14/12/2026). */
  alarmLoopDrum(min,60,30,null);
  positionAlarmPanel();min.focus({preventScroll:true});
}
function closeAlarmIn(){
  var panel=document.getElementById('alarmPanel'),view=document.getElementById('alarmInView');
  if(panel)panel.classList.remove('alarm-in-mode');if(view)view.hidden=true;
  if(panel&&panel.classList.contains('open'))positionAlarmPanel();
}
