/* v646 — Puentes: lista de eventos de cada puente con su símbolo (barra de color para los grandes,
   marcador real para los puntuales). Primero los grandes (por categoría) y después los puntuales con
   el orden de los marcadores, con «Ver N eventos más» a partir del quinto. */
var SY_PUENTE_OPEN={};          // puentes con la lista de eventos desplegada (estado de pantalla)
var SY_PUENTE_EVS_MAX=4;

/* v659: barra solo para los eventos grandes; un puntual de varios días (p. ej. «Otros» con aspa) lleva su símbolo. */
function _syPcIsBar(ev){return getEvKind(ev)==='grande'||(typeof isEvBarAlways==='function'&&isEvBarAlways(ev));}

/* Eventos de los días del puente, sin repetir y sin sesiones de rutina. */
function syPuenteEvents(seq){
  var out=[];
  if(typeof getEventsOn!=='function')return out;
  seq.forEach(function(x){var ds=dk(x.date);getEventsOn(ds,{rutinas:false}).forEach(function(ev){
    var e=out.find(function(o){return o.ev.id===ev.id;});if(e)e.days.push(ds);else out.push({ev:ev,days:[ds]});});});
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

/* v659: días del puente en que cae un evento puntual: «Todo el puente» o «19, 20 y 27/12». */
function syPuenteDaysText(days,total){
  if(days.length>1&&days.length===total)return 'Todo el puente';
  var groups=[];days.forEach(function(ds){var m=ds.slice(5,7),g=groups[groups.length-1];if(!g||g.m!==m){g={m:m,d:[]};groups.push(g);}g.d.push(String(+ds.slice(8,10)));});
  return groups.map(function(g){var d=g.d,t=d.length>1?d.slice(0,-1).join(', ')+' y '+d[d.length-1]:d[0];return t+'/'+g.m;}).join(' · ');
}
function syPuenteEventsHtml(seq,key){
  var occ=syPuenteEvents(seq),days={};occ.forEach(function(o){days[o.ev.id]=o.days;});
  var list=syPuenteSortEvents(occ.map(function(o){return o.ev;}));
  if(!list.length)return '';
  var open=!!SY_PUENTE_OPEN[key],shown=open||list.length<=SY_PUENTE_EVS_MAX?list:list.slice(0,SY_PUENTE_EVS_MAX-1);
  var h='<div class="sy-puente-evs">';
  shown.forEach(function(ev){
    var bar=_syPcIsBar(ev),color=getEvDisplayColor(ev);
    /* Grandes: su intervalo. Puntuales: los días del puente en que caen. */
    var f=function(ds){return ds.slice(8,10)+'/'+ds.slice(5,7);},dd=days[ev.id]||[ev.start];
    var date=bar?f(ev.start)+(ev.end&&ev.end!==ev.start?' → '+f(ev.end):''):syPuenteDaysText(dd,seq.length);
    var mark=bar?'<span class="sy-pe-swatch" style="background:'+fakeTrans(color,.65)+';border-color:'+color+'"></span>':evMarkerHtml(ev,'','sy-pe-mark',evDefaultShape(ev),dd[0]);
    h+='<div class="sy-puente-ev" data-id="'+ev.id+'">'+mark+'<span class="sy-pe-title">'+escHtml(ev.title)+'</span><span class="sy-puente-ev-date">'+date+'</span></div>';
  });
  if(list.length>SY_PUENTE_EVS_MAX)h+='<button type="button" class="sy-pe-more" data-puente="'+key+'" aria-expanded="'+open+'">'+(open?'Mostrar Menos':'Ver '+(list.length-shown.length)+' eventos más')+' <span class="ev-tax-chevron" aria-hidden="true"></span></button>';
  return h+'</div>';
}
