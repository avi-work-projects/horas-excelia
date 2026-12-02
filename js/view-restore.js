/* Al recargar, Gestify vuelve a la ventana y la pestaña en que se estaba, en
   vez de abrir siempre Inicio. Se guarda en sessionStorage: dura lo que la
   sesión del navegador (una recarga), no viaja en el backup y abrir la app de
   nuevo empieza en Inicio como siempre. Solo se recuerdan ventanas y
   pestañas; los paneles, formularios y fichas abiertos no se reabren. */
var VIEW_RESTORE_KEY='excelia-view-restore-v1';
var VIEW_RESTORE_MAX_AGE=12*3600*1000;
/* De la ventana más alta a la más baja: Fiscal y Hogar se abren por encima. */
var VIEW_RESTORE_WINDOWS=[
  {id:'fiscalOverlay',vars:['ECON_VIEW','ECON_YEAR','FISCAL_TAB','FISCAL_IRPF_SUB','FISCAL_YEAR'],
   open:function(s){openEcon();ECON_YEAR=s.ECON_YEAR;reRenderEcon(true);FISCAL_TAB=s.FISCAL_TAB;FISCAL_IRPF_SUB=s.FISCAL_IRPF_SUB;openFiscal(s.FISCAL_YEAR);}},
  {id:'householdOverlay',vars:['FISCAL_HIP_SUB'],open:function(s){openHousehold(s.FISCAL_HIP_SUB);}},
  {id:'estudioOverlay',vars:['ECON_ESTUDIO_SUB'],open:function(){openEstudio();}},
  {id:'econOverlay',vars:['ECON_VIEW','ECON_YEAR','ECON_RESUMEN_MODE','ANALISIS_SUB'],
   open:function(s){openEcon();ECON_YEAR=s.ECON_YEAR;reRenderEcon(true);}},
  {id:'eventsOverlay',vars:['EV_VIEW','EV_YEAR','EV_MONTH','EV_VIEW_STATE','EV_TO_SUBTAB','EV_ANNUAL_VIEW','EV_QUAD_YEAR','EV_QUAD_MONTH','BODA_SUBTAB','BODA_STATS_YEAR','RUT_SUBTAB'],
   open:function(){loadEvAlarms();openEventsAt();}}
];
function viewRestoreCurrent(){
  for(var i=0;i<VIEW_RESTORE_WINDOWS.length;i++){
    var w=VIEW_RESTORE_WINDOWS[i],el=document.getElementById(w.id);
    if(!el||!el.classList.contains('open'))continue;
    var state={};
    w.vars.forEach(function(name){if(typeof window[name]!=='undefined')state[name]=window[name];});
    return {id:w.id,state:state,at:Date.now()};
  }
  return null;
}
function viewRestoreSave(){
  try{
    var cur=viewRestoreCurrent();
    if(cur)sessionStorage.setItem(VIEW_RESTORE_KEY,JSON.stringify(cur));
    else sessionStorage.removeItem(VIEW_RESTORE_KEY);
  }catch(e){}
}
function viewRestoreLoad(){
  var saved=null;
  try{saved=JSON.parse(sessionStorage.getItem(VIEW_RESTORE_KEY)||'null');}catch(e){saved=null;}
  if(!saved||!saved.state||Date.now()-(saved.at||0)>VIEW_RESTORE_MAX_AGE)return null;
  return VIEW_RESTORE_WINDOWS.find(function(w){return w.id===saved.id;})?saved:null;
}
function viewRestoreApply(){
  var saved=viewRestoreLoad();if(!saved)return false;
  var w=VIEW_RESTORE_WINDOWS.find(function(x){return x.id===saved.id;});
  /* Solo se reponen variables que existen y con el mismo tipo de dato. */
  Object.keys(saved.state).forEach(function(name){
    if(w.vars.indexOf(name)<0||typeof window[name]==='undefined')return;
    var v=saved.state[name];
    if(window[name]!==null&&v!==null&&typeof window[name]!==typeof v)return;
    window[name]=v;
  });
  try{w.open(saved.state);return true;}catch(e){try{sessionStorage.removeItem(VIEW_RESTORE_KEY);}catch(_){}return false;}
}
window.addEventListener('pagehide',viewRestoreSave);
document.addEventListener('visibilitychange',function(){if(document.hidden)viewRestoreSave();});
setTimeout(viewRestoreApply,0);
