/* ============================================================
   BODAS — Histórico y récords de Estadísticas
   Funciones puras sobre la lista de clases (todas las registradas,
   también futuras y sin pareja, como «Ritmo programado»).
   ============================================================ */

/* Meses YYYY-MM desde la primera clase hasta la última o el mes actual: si hay
   clases futuras, la serie sigue hasta el último mes que tenga alguna. */
function bodaMonthSeries(all,today){
  var counts={},done=0,todayDs=evDk(today),now=todayDs.slice(0,7);
  all.forEach(function(ev){var k=ev.start.slice(0,7);counts[k]=(counts[k]||0)+1;if(k===now&&ev.start<=todayDs)done++;});
  var keys=Object.keys(counts).sort();
  if(!keys.length)return [];
  var last=keys[keys.length-1]>now?keys[keys.length-1]:now,out=[];
  var first=keys[0]<now?keys[0]:now,y=+first.slice(0,4),m=+first.slice(5,7)-1;   // siempre incluye hoy
  for(var guard=0;guard<600;guard++){
    var key=y+'-'+String(m+1).padStart(2,'0');
    out.push({key:key,year:y,month:m,value:counts[key]||0,current:key===now,future:key>now,done:key===now?done:null});
    if(key===last)break;
    m++;if(m>11){m=0;y++;}
  }
  return out;
}
/* Semanas (lunes) desde la primera clase hasta la última o la semana actual. */
function bodaWeekSeries(all,today){
  var counts={},done=0,todayDs=evDk(today),now=_bodaWeekKey(today);
  all.forEach(function(ev){var k=_bodaWeekKey(new Date(ev.start+'T00:00:00'));counts[k]=(counts[k]||0)+1;if(k===now&&ev.start<=todayDs)done++;});
  var keys=Object.keys(counts).sort();
  if(!keys.length)return [];
  var last=keys[keys.length-1]>now?keys[keys.length-1]:now,out=[];
  var d=new Date((keys[0]<now?keys[0]:now)+'T00:00:00');   // siempre incluye hoy
  for(var guard=0;guard<2000;guard++){
    var key=evDk(d);
    out.push({key:key,value:counts[key]||0,current:key===now,future:key>now,done:key===now?done:null});
    if(key>=last)break;
    d.setDate(d.getDate()+7);
  }
  return out;
}
/* Récords: mejor mes, mejor tramo de 30 días y mejor año, con su ritmo semanal. */
function bodaStatsRecords(all){
  if(!all.length)return null;
  var months={},years={};
  all.forEach(function(ev){var k=ev.start.slice(0,7),y=ev.start.slice(0,4);months[k]=(months[k]||0)+1;years[y]=(years[y]||0)+1;});
  function best(map){var top=null;Object.keys(map).sort().forEach(function(k){if(!top||map[k]>map[top])top=k;});return top;}
  var month=best(months),year=best(years);
  var days=new Date(+month.slice(0,4),+month.slice(5,7),0).getDate();
  /* Ventana deslizante de 30 días naturales sobre las fechas ordenadas. */
  var times=all.map(function(ev){return Date.parse(ev.start+'T12:00:00Z');}).sort(function(a,b){return a-b;});
  var span=29*86400000,j=0,top=0,from=times[0];
  for(var i=0;i<times.length;i++){
    while(times[i]-times[j]>span)j++;
    if(i-j+1>top){top=i-j+1;from=times[j];}
  }
  var start=new Date(from).toISOString().slice(0,10),end=new Date(from+span).toISOString().slice(0,10);
  return {
    month:{key:month,value:months[month],perWeek:months[month]/(days/7)},
    window:{start:start,end:end,value:top,perWeek:top/(30/7)},
    year:{key:year,value:years[year]}
  };
}
function bodaFmtRate(n){return (Math.round(n*10)/10).toFixed(1).replace('.',',');}
function renderBodaRecords(all){
  var r=bodaStatsRecords(all);if(!r)return '';
  var monthLabel=MN[+r.month.key.slice(5,7)-1]+' '+r.month.key.slice(0,4);
  var range=r.window.start.slice(8)+'/'+r.window.start.slice(5,7)+' – '+r.window.end.slice(8)+'/'+r.window.end.slice(5,7)+'/'+r.window.end.slice(2,4);
  var h='<div class="boda-records">';
  [[r.month.value,'Mejor mes',monthLabel,bodaFmtRate(r.month.perWeek)+' clases / semana'],
   [r.window.value,'Mejores 30 días',range,bodaFmtRate(r.window.perWeek)+' clases / semana'],
   [r.year.value,'Mejor año',r.year.key,'']].forEach(function(x){
    h+='<div class="boda-record"><span class="boda-record-title">'+x[1]+'</span><b>'+x[0]+'<small> clases</small></b><span>'+escHtml(x[2])+'</span>'+(x[3]?'<span class="boda-record-rate">'+x[3]+'</span>':'')+'</div>';
  });
  return renderStatsCard('Récords',h+'</div>');
}
/* Barras con scroll horizontal: anchura fija por barra y foco en el periodo actual.
   Una línea vertical «Hoy» tras el periodo actual separa lo hecho de lo
   programado; lo futuro va más claro y con contorno discontinuo, también la
   parte aún por llegar de la barra del periodo actual. */
/* bandOf (opcional): devuelve el tramo de cada barra (p. ej. su mes). Cada grupo seguido lleva
   su nombre debajo y, uno sí y otro no, una franja de fondo suave de arriba abajo
   (v611, opción A de Ángel; sustituye los corchetes de v610). */
function bodaScrollBarChart(items,labelOf,color,label,bandOf){
  if(!items.length)return '<div class="sy-note">Sin datos.</div>';
  var slot=30,bw=20,H=106,PT=26,PB=bandOf?44:30,W=items.length*slot,max=1,focus=0;
  items.forEach(function(it,i){if(it.value>max)max=it.value;if(it.current)focus=i;});
  var svg='<svg class="boda-scroll-svg" width="'+W+'" height="'+(H+PB)+'" viewBox="0 0 '+W+' '+(H+PB)+'" xmlns="http://www.w3.org/2000/svg">';
  var groups=[];
  if(bandOf){
    items.forEach(function(it,i){var b=bandOf(it,i),g=groups[groups.length-1];if(!g||g.key!==b.key)groups.push(g={key:b.key,text:b.text,from:i,to:i});else g.to=i;});
    /* Franjas por detrás de todo: las barras, cifras y la línea de récord quedan encima. */
    groups.forEach(function(g,gi){if(gi%2===0)svg+='<rect class="boda-band" x="'+(g.from*slot)+'" y="0" width="'+((g.to-g.from+1)*slot)+'" height="'+(H+PB)+'" fill="currentColor" fill-opacity=".06"/>';});
  }
  /* Récord: línea discontinua a lo ancho de toda la serie, por detrás de las barras. */
  svg+='<line class="boda-record-line" x1="0" y1="'+PT+'.5" x2="'+W+'" y2="'+PT+'.5" stroke="currentColor" stroke-opacity=".45" stroke-dasharray="4 4"/>';
  items.forEach(function(it,i){
    var x=i*slot+(slot-bw)/2,bh=it.value>0?Math.max(2,Math.round(it.value/max*(H-PT))):0,l=labelOf(it,i);
    svg+='<line x1="'+(x-.5)+'" y1="'+H+'.5" x2="'+(x+bw+.5)+'" y2="'+H+'.5" stroke="currentColor" stroke-opacity=".18"/>';
    var dh=it.future?0:it.current&&it.done!=null&&it.done<it.value?Math.round(bh*it.done/it.value):bh;
    if(bh>dh)svg+='<rect class="boda-bar-future" x="'+(x+.5)+'" y="'+(H-bh+.5)+'" width="'+(bw-1)+'" height="'+(bh-dh-1)+'" rx="3" fill="'+color+'" fill-opacity=".28" stroke="'+color+'" stroke-dasharray="3 2"/>';
    if(dh)svg+='<rect x="'+x+'" y="'+(H-dh)+'" width="'+bw+'" height="'+dh+'" rx="3" fill="'+color+'" opacity="'+(it.current?1:.6)+'"/>';
    if(it.value)svg+='<text x="'+(x+bw/2)+'" y="'+(H-bh-4)+'" text-anchor="middle" font-size="10" font-weight="600" fill="currentColor">'+it.value+'</text>';
    svg+='<text x="'+(x+bw/2)+'" y="'+(H+13)+'" text-anchor="middle" font-size="9.5" fill="currentColor"'+(it.current?' font-weight="700"':' fill-opacity=".75"')+'>'+escHtml(l[0])+'</text>';
    if(l[1])svg+='<text x="'+(x+bw/2)+'" y="'+(H+25)+'" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity=".6">'+escHtml(l[1])+'</text>';
  });
  groups.forEach(function(g){
    var x0=g.from*slot,x1=(g.to+1)*slot;
    if(x1-x0>=24)svg+='<text x="'+((x0+x1)/2)+'" y="'+(H+34)+'" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" fill-opacity=".7">'+escHtml(g.text)+'</text>';
  });
  var cur=items[focus];
  if(cur&&cur.current&&focus<items.length-1){
    var tx=(focus+1)*slot+.5;
    svg+='<line class="boda-today-line" x1="'+tx+'" y1="10" x2="'+tx+'" y2="'+H+'" stroke="var(--c-green)" stroke-width="1.5"/>'
      +'<text x="'+(tx+3)+'" y="9" font-size="9" font-weight="700" fill="var(--c-green)">Hoy</text>';
  }
  svg+='</svg>';
  /* La leyenda del récord va fuera de la serie: siempre a la vista y sin tapar cifras. */
  return '<div class="boda-scroll-wrap" data-swipe-lock><span class="boda-record-tag"><i aria-hidden="true"></i>Récord '+max+'</span>'
    +'<div class="boda-scroll-chart" role="img" aria-label="'+escHtml(label)+'. Récord: '+max+'" tabindex="0" data-focus="'+focus+'" data-slot="'+slot+'">'+svg+'</div></div>';
}
/* Con pocos meses el gráfico dejaba un hueco a la derecha: se completa con los
   meses venideros a cero hasta llenar el ancho (y al menos uno tras el actual,
   para que se vea la línea de hoy). La serie de datos no cambia. */
var BODA_MONTHS_MIN=12;
function bodaPadMonths(months){
  var out=months.slice();if(!out.length)return out;
  while(out.length<BODA_MONTHS_MIN||out[out.length-1].current){
    var p=out[out.length-1],y=p.month===11?p.year+1:p.year,m=(p.month+1)%12;
    out.push({key:y+'-'+String(m+1).padStart(2,'0'),year:y,month:m,value:0,current:false,future:true,done:null});
  }
  return out;
}
function renderBodaHistoryCharts(all,today){
  var months=bodaPadMonths(bodaMonthSeries(all,today)),weeks=bodaWeekSeries(all,today);
  var h=renderStatsCard('Clases por mes',bodaScrollBarChart(months,function(it,i){return [MN_SHORT[it.month],it.month===0||i===0?String(it.year):''];},'#c08a5a','Clases por mes desde la primera clase'));
  /* Cada semana cuenta en el mes de su jueves (como las semanas ISO); el año va con enero y con el primer tramo. */
  h+=renderStatsCard('Clases por semana',bodaScrollBarChart(weeks,function(it){return [it.key.slice(8)+'/'+it.key.slice(5,7),''];},'#e879a8','Clases por semana desde la primera clase',function(it,i){
    var d=new Date(it.key+'T12:00:00');d.setDate(d.getDate()+3);var m=d.getMonth(),y=d.getFullYear();
    return {key:y+'-'+m,text:MN_SHORT[m]+(m===0||i===0?' '+y:'')};
  }));
  return h;
}
/* Coloca cada gráfico con el periodo actual a la vista, a dos tercios del ancho:
   a la izquierda lo hecho y a la derecha lo programado (el resto, deslizando). */
function bindBodaHistoryCharts(root){
  (root||document).querySelectorAll('.boda-scroll-chart[data-focus]').forEach(function(el){
    var slot=+el.dataset.slot,focus=+el.dataset.focus;
    el.scrollLeft=Math.max(0,(focus+.5)*slot-el.clientWidth*.66);
  });
}
