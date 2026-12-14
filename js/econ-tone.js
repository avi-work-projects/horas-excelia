/* v649 — Selector TEMPORAL del color de Economía (Ángel, 14/12/2026): al final del menú ⋯ para
   alternar entre oliva, pizarra y ciruela hasta decidir. Cuando elija, se fija ese color en
   --econ-tone (economics.css) y se retira este archivo, su botón y la clave de preferencia. */
var ECON_TONE_KEY='excelia-econ-tone-v1';
var ECON_TONES=[['oliva','Oliva'],['pizarra','Pizarra'],['ciruela','Ciruela']];
function econToneCurrent(){
  var v=null;try{v=appStorage.getItem(ECON_TONE_KEY);}catch(e){}
  return ECON_TONES.some(function(t){return t[0]===v;})?v:'pizarra';
}
function applyEconTone(v){
  document.documentElement.dataset.econTone=v;
  document.querySelectorAll('[data-econ-tone-opt]').forEach(function(b){var on=b.dataset.econToneOpt===v;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
}
function renderEconToneSetting(){
  var box=document.getElementById('econToneSetting');if(!box)return;
  box.innerHTML='<span class="econ-tone-label">Color de Economía <small>(prueba)</small></span><div class="econ-tone-opts" role="group" aria-label="Color de Economía">'
    +ECON_TONES.map(function(t){return '<button type="button" class="econ-tone-opt" data-econ-tone-opt="'+t[0]+'"><i aria-hidden="true"></i>'+t[1]+'</button>';}).join('')+'</div>';
  box.querySelectorAll('[data-econ-tone-opt]').forEach(function(b){b.onclick=function(e){
    e.stopPropagation();var v=b.dataset.econToneOpt;
    try{appStorage.setItem(ECON_TONE_KEY,v);}catch(err){}
    applyEconTone(v);
  };});
  applyEconTone(econToneCurrent());
}
applyEconTone(econToneCurrent());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',renderEconToneSetting);else renderEconToneSetting();
