/* Persistencia observable y transacciones de importacion. */
var STORAGE_ERROR=null;
var appStorage=(function(native){
  var pending=null;
  function fail(e){STORAGE_ERROR='No se han podido guardar los cambios. Exporta una copia y revisa el espacio disponible.';setTimeout(function(){if(typeof showToast==='function')showToast(STORAGE_ERROR||'No se guardaron los cambios','error');},0);throw e;}
  return {
    getItem:function(k){return pending&&Object.prototype.hasOwnProperty.call(pending,k)?pending[k]:native.getItem(k);},
    setItem:function(k,v){if(pending){pending[k]=String(v);return;}try{native.setItem(k,v);}catch(e){fail(e);}},
    removeItem:function(k){if(pending){pending[k]=null;return;}try{native.removeItem(k);}catch(e){fail(e);}},
    key:function(i){return native.key(i);},
    get length(){return native.length;},
    begin:function(){if(pending)throw new Error('Importacion ya en curso');pending=Object.create(null);},
    cancel:function(){pending=null;},
    commit:function(){
      var changes=pending;pending=null;var before={},written=[];
      try{Object.keys(changes).forEach(function(k){before[k]=native.getItem(k);written.push(k);if(changes[k]===null)native.removeItem(k);else native.setItem(k,changes[k]);});}
      catch(e){written.reverse().forEach(function(k){try{if(before[k]===null)native.removeItem(k);else native.setItem(k,before[k]);}catch(ignored){}});fail(e);}
    }
  };
})(localStorage);
function validIsoDate(s){
  if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  var d=new Date(s+'T12:00:00');return !isNaN(d)&&d.getFullYear()===+s.slice(0,4)&&d.getMonth()+1===+s.slice(5,7)&&d.getDate()===+s.slice(8,10);
}
function validateImport(data){
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Formato de backup incorrecto');
  function visit(v,key){
    if(v===null)return;
    if(typeof v==='object'){Object.keys(v).forEach(function(k){if(k==='__proto__'||k==='constructor'||k==='prototype')throw new Error('Clave no permitida');visit(v[k],k);});return;}
    if(typeof v==='string'&&(/(^id$|Id$|^color$)/.test(key))&&/[<>"'&]/.test(v))throw new Error('Identificador o color no valido');
    if(key==='color'&&typeof v==='string'&&!/^#[0-9a-f]{3,8}$/i.test(v))throw new Error('Color no valido');
  }
  visit(data,'');
  if(data.contactData!=null)validateContactData(data.contactData);
  if(data.planOrder!=null)validateEvPlanOrder(data.planOrder);
  if(data.personalNotes!=null&&(typeof data.personalNotes!=='string'||data.personalNotes.length>50000))throw new Error('Nota personal no válida');
  if(data.hairdresserNotes!=null&&(typeof data.hairdresserNotes!=='string'||data.hairdresserNotes.length>50000))throw new Error('Nota de peluquería no válida');
  if(data.tasks!=null)tasksValidate(data.tasks);
  if(data.personalData)personalValidateData(data.personalData);
  if(data.personalPerYear)Object.keys(data.personalPerYear).forEach(function(year){personalValidateData(data.personalPerYear[year],year);});
  if(data.routineAppearance&&!/^#[0-9a-f]{6}$/i.test(data.routineAppearance.gymColor))throw new Error('Color de gimnasio no válido');
  if(data.eventAppearance!=null)validateEventAppearance(data.eventAppearance);
  if(data.householdTab!=null&&householdTab(data.householdTab)!==data.householdTab)throw new Error('Pestaña de gastos del hogar no válida');
  if(data.energyContracts!=null)validateEnergyContracts(data.energyContracts);
  if(data.energyTaxes!=null)energyValidateTaxes(data.energyTaxes);
  if(data.energyCurrentTariffs!=null)energyValidateCurrent(data.energyCurrentTariffs,data.energyContracts||energyContracts());
  if(data.despacho){
    var ed=data.despacho,eg=ed.gas||{};
    [ed.elect,eg.consumo,eg.fijo].concat(ed.electComparaciones||[],ed.gasComparaciones||[]).forEach(function(t){if(t&&t.energyMode!=null)energyValidateTariff(t);});
  }
  if(data.energyBills!=null)validateEnergyBills(data.energyBills);
  if(data.navIconStyle!=null&&['original','professional'].indexOf(data.navIconStyle)===-1)throw new Error('Estilo de iconos no valido');
  if(data.bodaConfig)validateBodaConfig(data.bodaConfig);
  ['days','sent','monthH','bodasClosed','evAlarms','bdayAlarms','econYearConfig','gastosPerYear','personalPerYear'].forEach(function(k){if(data[k]!=null&&(typeof data[k]!=='object'||Array.isArray(data[k])))throw new Error('Mapa no valido: '+k);});
  ['rate','vacEntitlement','alarmHour','alarmMinute'].forEach(function(k){if(data[k]!=null&&(!Number.isFinite(Number(data[k]))||Number(data[k])<0))throw new Error('Numero no valido: '+k);});
  if(data.calendarUppercase!=null&&typeof data.calendarUppercase!=='boolean')throw new Error('Opción de mayúsculas no válida');
  if(data.calendarNotes!=null&&typeof data.calendarNotes!=='boolean')throw new Error('Opción de notas de calendario no válida');
  if(data.calendarAuthor!=null&&(typeof data.calendarAuthor!=='string'||data.calendarAuthor.length>60))throw new Error('Firma de calendario no válida');
  if(data.calendarExports!=null){
    if(typeof data.calendarExports!=='object'||Array.isArray(data.calendarExports)||Object.keys(data.calendarExports).length>20000)throw new Error('Registro de calendario no válido');
    Object.keys(data.calendarExports).forEach(function(k){
      var r=data.calendarExports[k],parts;try{parts=JSON.parse(k);}catch(e){throw new Error('Identidad de calendario no válida');}
      if(!r||!Array.isArray(parts)||parts.length<1||parts.length>2||typeof parts[0]!=='string'||r.key!==k||!r.ev||String(r.ev.id)!==parts[0]||(parts.length===2&&!validIsoDate(parts[1]))||!validIsoDate(r.start)||!validIsoDate(r.end)||r.end<r.start||typeof r.big!=='boolean'||typeof r.cancelled!=='boolean'||!Number.isSafeInteger(r.sequence)||r.sequence<0||typeof r.modified!=='string'||!/^\d{8}T\d{6}Z$/.test(r.modified)||typeof r.signature!=='string'||typeof r.ev.title!=='string')throw new Error('Registro de calendario no válido');
      ['time','endTime'].forEach(function(field){var t=r.ev[field];if(t!=null&&(typeof t!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)))throw new Error('Hora exportada no válida');});
      if(typeof r.ev.type!=='string'||typeof r.ev.note!=='string'||r.ev.title.length>10000||r.ev.note.length>100000||parts[0].length>512)throw new Error('Evento exportado no válido');
    });
  }
  if(data.csvExports!=null){
    if(typeof data.csvExports!=='object'||Array.isArray(data.csvExports))throw new Error('Registro CSV no valido');
    Object.keys(data.csvExports).forEach(function(year){
      var r=data.csvExports[year];
      if(!/^\d{4}$/.test(year)||+year<1900||+year>9998||!r||typeof r.content!=='string'||r.content.length>20000||!r.content.startsWith('Fecha,Estado\n')||typeof r.exportedAt!=='string'||isNaN(Date.parse(r.exportedAt)))throw new Error('Registro CSV no valido');
    });
  }
  if(data.vacByYear!=null){
    if(typeof data.vacByYear!=='object'||Array.isArray(data.vacByYear))throw new Error('Cupos anuales no validos');
    Object.keys(data.vacByYear).forEach(function(year){var n=data.vacByYear[year];if(!/^\d{4}$/.test(year)||!Number.isInteger(n)||n<1||n>60)throw new Error('Cupo anual no valido');});
  }
  ['events','birthdays','bodas','rutinas','alarms','gastos','ingresos','compras','desgrav','scenarios'].forEach(function(k){
    if(data[k]!=null&&(!Array.isArray(data[k])||data[k].some(function(x){return !x||typeof x!=='object'||Array.isArray(x);})))throw new Error('Lista no valida: '+k);
  });
  (data.events||[]).forEach(function(e){if(!validIsoDate(e.start)||(e.end&&(!validIsoDate(e.end)||e.end<e.start)))throw new Error('Fechas de evento no validas');if(e.dates&&(!Array.isArray(e.dates)||e.dates.some(function(d){return !validIsoDate(d);})))throw new Error('Seleccion de dias no valida');});
  (data.events||[]).forEach(function(e){if(e.taxModel!=null&&(typeof e.taxModel!=='string'||!/^\d{3}$/.test(e.taxModel)))throw new Error('Código de modelo fiscal no válido');});
  (data.events||[]).forEach(function(e){Object.keys(EV_PLAN_FAMILIES).forEach(function(type){var f=EV_PLAN_FAMILIES[type],v=e[f.field];if(v!=null&&!Object.prototype.hasOwnProperty.call(f.options,v)&&f.legacy.indexOf(v)<0)throw new Error(f.label+' no válido');});});
  (data.events||[]).forEach(function(e){if(e.romantic!=null&&typeof e.romantic!=='boolean')throw new Error('Opción de plan romántico no válida');if(e.birthday!=null&&typeof e.birthday!=='boolean')throw new Error('Opción de plan de cumpleaños no válida');if(e.doubt!=null&&typeof e.doubt!=='boolean')throw new Error('Opción de plan en duda no válida');if(e.monitoring!=null&&(typeof e.monitoring!=='object'||!Array.isArray(e.monitoring.days)||!e.monitoring.days.length||e.monitoring.days.length>7||e.monitoring.days.some(function(d){return !validIsoDate(d);})))throw new Error('Días de Monitoring no válidos');});
  (data.birthdays||[]).forEach(function(b){if(!validBirthday(b.day,b.month))throw new Error('Fecha de cumpleanos no valida');if(b.categories!=null&&(!Array.isArray(b.categories)||b.categories.some(function(g){return typeof g!=='string'||!g.trim()||g.length>60;})))throw new Error('Categorías de cumpleaños no válidas');});
  (data.rutinas||[]).forEach(function(r){
    function hour(t){return typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);}
    function days(v){return Array.isArray(v)&&v.every(function(n){return Number.isInteger(n)&&n>=0&&n<=6;});}
    function schedule(s){
      if(!s||!days(s.weekDays))throw new Error('Dias de rutina no validos');
      if(s.time!=null&&!hour(s.time))throw new Error('Hora de rutina no valida');
      if(s.dur!=null&&(!Number.isInteger(s.dur)||s.dur<15||s.dur>480))throw new Error('Duracion de rutina no valida');
      Object.keys(s.times||{}).forEach(function(wd){if(!/^[0-6]$/.test(wd)||!hour(s.times[wd]))throw new Error('Horario por dia no valido');});
      Object.keys(s.weeks||{}).forEach(function(wk){var w=s.weeks[wk];if(!validIsoDate(wk)||!w||(w.weekDays&&!days(w.weekDays))||(w.time&&!hour(w.time))||(w.dur!=null&&(!Number.isInteger(w.dur)||w.dur<15||w.dur>480)))throw new Error('Excepcion semanal no valida');Object.keys(w.times||{}).forEach(function(wd){if(!/^[0-6]$/.test(wd)||!hour(w.times[wd]))throw new Error('Horario semanal por día no válido');});});
      if(s.suspend&&(!validIsoDate(s.suspend.from)||(s.suspend.to&&!validIsoDate(s.suspend.to))))throw new Error('Suspension no valida');
    }
    if(r.start&&!validIsoDate(r.start))throw new Error('Inicio de rutina no valido');
    if(r.pauses!=null){if(!Array.isArray(r.pauses)||r.pauses.length>500)throw new Error('Pausas de rutina no válidas');r.pauses.forEach(function(p){if(!p||!validIsoDate(p.from)||!validIsoDate(p.to)||p.from>p.to)throw new Error('Fechas de pausa no válidas');});}
    Object.keys(r.skips||{}).forEach(function(ds){if(!validIsoDate(ds))throw new Error('Fecha de sesion no valida');});
    if(r.deletedSessions!=null){
      if(typeof r.deletedSessions!=='object'||Array.isArray(r.deletedSessions))throw new Error('Sesiones eliminadas no válidas');
      Object.keys(r.deletedSessions).forEach(function(ds){if(!validIsoDate(ds)||r.deletedSessions[ds]!==true)throw new Error('Sesión eliminada no válida');});
    }
    schedule(r);
    if(r.flex){
      var f=r.flex;
      if(['month','week'].indexOf(f.period)<0||!Number.isInteger(f.target)||f.target<1||f.target>(f.period==='week'?7:31)||!Number.isInteger(f.weeklyTarget)||f.weeklyTarget<1||f.weeklyTarget>7||!f.sessions||typeof f.sessions!=='object'||Array.isArray(f.sessions))throw new Error('Cupo flexible no válido');
      if(f.monthTargets!=null){
        if(typeof f.monthTargets!=='object'||Array.isArray(f.monthTargets))throw new Error('Cupos mensuales no válidos');
        Object.keys(f.monthTargets).forEach(function(m){var n=f.monthTargets[m];if(!/^\d{4}-\d{2}$/.test(m)||!validIsoDate(m+'-01')||!Number.isInteger(n)||n<0||n>31)throw new Error('Cupo mensual no válido');});
      }
      Object.keys(f.sessions).forEach(function(ds){var s=f.sessions[ds];if(!validIsoDate(ds)||!s||!hour(s.time)||!Number.isInteger(s.dur)||s.dur<15||s.dur>480||(r.start&&ds<rutFlexEarliest(r)))throw new Error('Sesión flexible no válida');});
    }
    if(r.scheduleHistory){
      if(!Array.isArray(r.scheduleHistory))throw new Error('Historial de rutina no valido');
      var last='';r.scheduleHistory.forEach(function(x){
        if(!x||!validIsoDate(x.until)||x.until<=last)throw new Error('Fechas de historial no validas');
        schedule(x.schedule);last=x.until;
      });
    }
    Object.keys(r.keptSessions||{}).forEach(function(ds){var session=r.keptSessions[ds];
      if(!validIsoDate(ds)||!session||(session.time!==null&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(session.time))||!Number.isFinite(session.dur)||session.dur<=0)throw new Error('Sesion conservada no valida');
      if(session.originalTime!=null&&(!hour(session.originalTime)||!Number.isInteger(session.originalDur)||session.originalDur<15||session.originalDur>480))throw new Error('Horario original de sesión no válido');
      if(session.originalDate!=null&&!validIsoDate(session.originalDate))throw new Error('Fecha original de sesión no válida');
    });
    rutValidateExtraSessions(r);
  });
  return JSON.parse(JSON.stringify(data));
}
function validBirthday(day,month){return Number.isInteger(day)&&Number.isInteger(month)&&month>=1&&month<=12&&day>=1&&day<=new Date(2000,month,0).getDate();}
function prepareImportRelations(data,merge){
  var map=Object.create(null),existing=merge?BODA_COUPLES:[];
  (data.bodas||[]).forEach(function(c){var local=existing.find(function(x){return x.id===c.id||String(x.name).trim().toLowerCase()===String(c.name).trim().toLowerCase();});if(local&&local.id!==c.id){map[c.id]=local.id;c.id=local.id;}});
  (data.events||[]).forEach(function(e){if(e.boda&&map[e.boda.coupleId])e.boda.coupleId=map[e.boda.coupleId];});
  return data;
}

var MAIL_CFG_SK='excelia-mail-config-v1';
function loadMailConfig(){
  try{var m=JSON.parse(appStorage.getItem(MAIL_CFG_SK)||'{}');TO=m.to||'';CC=m.cc||[];AUTHOR_NAME=m.name||'';}catch(e){}
}
function saveMailConfig(){appStorage.setItem(MAIL_CFG_SK,JSON.stringify({to:TO,cc:CC,name:AUTHOR_NAME}));}
loadMailConfig();

function birthdayValidation(b,previous){
  if(!validBirthday(b.day,b.month))return 'Fecha de cumpleanos no valida';
  if(b.vip&&BDAYS.filter(function(x){return x!==previous&&x.vip&&x.day===b.day&&x.month===b.month;}).length>=3)return 'Maximo 3 cumpleanos VIP el mismo dia';
  return null;
}
function rutLimitExceeded(candidate,excludeId){
  var bounds=[candidate.start||evDk(new Date())],seen=Object.create(null);
  RUTINAS.concat([candidate]).forEach(function(r){
    if(r.start)bounds.push(r.start);
    (r.scheduleHistory||[]).forEach(function(x){bounds.push(x.until);Object.keys(x.schedule.weeks||{}).forEach(function(d){bounds.push(d);});});
    if(r.suspend){if(r.suspend.from)bounds.push(r.suspend.from);if(r.suspend.to)bounds.push(r.suspend.to);}
    Object.keys(r.weeks||{}).concat(Object.keys(r.skips||{}),Object.keys(r.flex&&r.flex.sessions||{})).forEach(function(d){bounds.push(d);});
    (r.extraSessions||[]).forEach(function(s){bounds.push(s.date);});
  });
  var today=evDk(new Date());bounds.push(today);
  for(var i=0;i<bounds.length;i++){
    var d=new Date(bounds[i]+'T12:00:00');
    for(var j=0;j<15;j++,d.setDate(d.getDate()+1)){
      var ds=evDk(d);if(ds<today||seen[ds])continue;seen[ds]=true;
      var count=rutSessionsOn(candidate,ds).filter(function(s){return !s.skip;}).length;
      if(count&&count+rutDayCount(ds,excludeId)>EV_MAX_RUT_DIA)return ds;
    }
  }
  return null;
}

/* Rescata configuracion de la version ya instalada sin publicarla de nuevo. */
async function migrateLegacyDefaults(){
  if(typeof caches==='undefined')return;
  var keys=await caches.keys();
  for(var i=keys.length-1;i>=0;i--){
    if(keys[i].indexOf('horas-excelia-')!==0)continue;
    var cache=await caches.open(keys[i]),requests=await cache.keys();
    var request=requests.find(function(r){return /\/index\.html$/.test(new URL(r.url).pathname);});
    if(!request)continue;
    var response=await cache.match(request),html=await response.text();
    function legacy(name){var m=html.match(new RegExp("var "+name+"='([^']*)'"));return m&&m[1].indexOf('{{')<0?m[1]:'';}
    if(!appStorage.getItem(MAIL_CFG_SK)&&legacy('TO')){
      TO=legacy('TO');CC=legacy('CC').split(',').filter(Boolean);AUTHOR_NAME=legacy('AUTHOR_NAME');saveMailConfig();
      [['mailToLocal',TO],['mailCcLocal',CC.join(', ')],['mailNameLocal',AUTHOR_NAME]].forEach(function(pair){var el=document.getElementById(pair[0]);if(el)el.value=pair[1];});
    }
    if(!appStorage.getItem('excelia-bdays-v1')&&legacy('BDAYS_RAW')){
      try{var raw=Uint8Array.from(atob(legacy('BDAYS_RAW')),function(c){return c.charCodeAt(0);});var birthdays=JSON.parse(new TextDecoder().decode(raw));validateImport({birthdays:birthdays});BDAYS=birthdays;appStorage.setItem('excelia-bdays-v1',JSON.stringify(BDAYS));syncVipBdaysToEvents();updateBdayBtn();}catch(e){}
    }
  }
}
if(typeof window.addEventListener==='function')window.addEventListener('load',function(){migrateLegacyDefaults().catch(function(){});});
