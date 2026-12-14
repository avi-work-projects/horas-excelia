/* v646 — Puentes: lista de eventos de cada puente con su símbolo (barra de color para los grandes,
   marcador real para los puntuales). Primero los grandes (por categoría) y después los puntuales con
   el orden de los marcadores, con «Ver N eventos más» a partir del quinto. */
var SY_PUENTE_OPEN={};          // puentes con la lista de eventos desplegada (estado de pantalla)
var SY_PUENTE_EVS_MAX=4;

function _syPcIsBar(ev){return getEvKind(ev)==='grande'||(ev.end&&ev.end!==ev.start)||(typeof isEvBarAlways==='function'&&isEvBarAlways(ev));}

/* Eventos de los días del puente, sin repetir y sin sesiones de rutina. */
function syPuenteEvents(seq){
  var out=[];
  if(typeof getEventsOn!=='function')return out;
  seq.forEach(function(x){getEventsOn(dk(x.date),{rutinas:false}).forEach(function(ev){if(!out.some(function(e){return e.id===ev.id;}))out.push(ev);});});
  return out;
}
/* Grandes primero (por categoría y fecha) y después los puntuales con el orden de los marcadores. */
function syPuenteSortEvents(list){
  var big=list.filter(_syPcIsBar).sort(function(a,b){
    var ka=evTypeKey(getEvKind(a),getEvType(a)),kb=evTypeKey(getEvKind(b),getEvType(b));
    return ka<kb?-1:ka>kb?1:(a.start<b.start?-1:a.start>b.start?1:0);
  });
  var small=evSortMarks(list.filter(function(ev){return !_syPcIsBar(ev);}));
  return big.concat(small);
}

function syPuenteEventsHtml(seq,key){
  var list=syPuenteSortEvents(syPuenteEvents(seq));
  if(!list.length)return '';
  var open=!!SY_PUENTE_OPEN[key],shown=open||list.length<=SY_PUENTE_EVS_MAX?list:list.slice(0,SY_PUENTE_EVS_MAX-1);
  var h='<div class="sy-puente-evs">';
  shown.forEach(function(ev){
    var bar=_syPcIsBar(ev),color=getEvDisplayColor(ev);
    var date=ev.start.slice(8,10)+'/'+ev.start.slice(5,7)+(ev.end&&ev.end!==ev.start?' → '+ev.end.slice(8,10)+'/'+ev.end.slice(5,7):'');
    var mark=bar?'<span class="sy-pe-swatch" style="background:'+fakeTrans(color,.65)+';border-color:'+color+'"></span>':evMarkerHtml(ev,'','sy-pe-mark',evDefaultShape(ev),ev.start);
    h+='<div class="sy-puente-ev" data-id="'+ev.id+'">'+mark+'<span class="sy-pe-title">'+escHtml(ev.title)+'</span><span class="sy-puente-ev-date">'+date+'</span></div>';
  });
  if(list.length>SY_PUENTE_EVS_MAX)h+='<button type="button" class="sy-pe-more" data-puente="'+key+'" aria-expanded="'+open+'">'+(open?'Mostrar Menos':'Ver '+(list.length-shown.length)+' eventos más')+' <span class="ev-tax-chevron" aria-hidden="true"></span></button>';
  return h+'</div>';
}
