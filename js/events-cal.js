/* ============================================================
   EVENTS CAL - Los tres calendarios: 1 mes, anual y 4 meses.

   Anual y 4 meses pintan EXACTAMENTE la misma tarjeta de mes
   (_renderEvMonthCard); solo cambia el rango que le pasan. Duplicarla fue un
   error que ya cometimos: cada ajuste habia que hacerlo dos veces y una se
   olvidaba.

   Funciones puras: reciben el estado global y devuelven HTML, asi que se
   comparan con las instantaneas de tools/test.js.
   ============================================================ */

/* ── Render: calendario mensual ─────────────────────────── */
/* opts.year/opts.month: mes que se pinta (por defecto el de la vista). opts.continuous (v633):
   tramo del calendario continuo; todos los días se pintan como propios (sin .out-m) y
   skipLead/skipTail omiten la semana compartida con el mes vecino, que ya pinta el otro tramo. */
function _renderEvCalMonth(opts){
  opts=opts||{};
  var Y=opts.year!=null?opts.year:EV_YEAR,M=opts.month!=null?opts.month:EV_MONTH,all=!!opts.continuous;
  var today=new Date();today.setHours(0,0,0,0);
  var first=new Date(Y,M,1),last=new Date(Y,M+1,0),cur=new Date(first);
  var dow=cur.getDay();var off=dow===0?6:dow-1;
  cur.setDate(cur.getDate()-off);
  // También en el mes siguiente si hoy está en su primera semana compartida.
  var showsToday=today>=cur&&today<=last;
  var remaining=(!opts||opts.remaining!==false)&&showsToday;
  /* Meses posteriores al actual: el contorno sigue por los bordes, abierto arriba y abajo. */
  var rails=(!opts||opts.remaining!==false)&&first>today;
  var puenteMap={};
  if(typeof computePuentes==='function'){
    computePuentes(Y).puentes.forEach(function(seq){
      seq.forEach(function(x){puenteMap[evDk(x.date)]=true;});
    });
  }
  // Multi-day events (non-repeating, end strictly after start OR viaje/asturias always as bar)
  var multiEvs=EVENTS.filter(function(ev){return !ev.repeat&&!(ev.dates&&ev.dates.length)&&ev.end&&isEvBarAlways(ev);});
  var multiIds={};multiEvs.forEach(function(ev){multiIds[ev.id]=true;});
  var DN7=['L','M','X','J','V','S','D'];
  /* Contenedor propio: evita el gap:16px de .sy-body entre semanas (así caben
     las 6 semanas de meses como agosto 2026) y acota el sticky de la cabecera */
  var h='<div class="ev-month-wrap'+(remaining?' ev-month-current':'')+'">';
  if(!opts.noHeader){h+='<div class="ev-week-hdr">';
  DN7.forEach(function(n,i){var current=showsToday&&i===(today.getDay()+6)%7;h+='<div><span'+(current?' class="ev-current-weekday" aria-label="Día de la semana actual"':'')+'>'+n+'</span></div>';});
  h+='</div>';}
  while(cur<=last){
    // Build week days array
    var wk=[];
    for(var wi=0;wi<7;wi++){wk.push(new Date(cur.getFullYear(),cur.getMonth(),cur.getDate()+wi));}
    if((opts.skipLead&&wk[0]<first)||(opts.skipTail&&wk[6]>last)){cur.setDate(cur.getDate()+7);continue;}
    var wStart=wk[0],wEnd=wk[6];
    // Find intersecting multi-day events
    var wMulti=[];
    multiEvs.forEach(function(ev){
      var es=new Date(ev.start+'T00:00:00'),ee=new Date(ev.end+'T00:00:00');
      if(ee<wStart||es>wEnd)return;
      var cs=Math.max(0,Math.round((es-wStart)/86400000));
      var ce=Math.min(6,Math.round((ee-wStart)/86400000));
      /* unDia: la duracion del EVENTO, que es lo que decide si puede compartir
         dia. El trozo puede ser de una columna por el corte de semana o mes. */
      wMulti.push({ev:ev,cs:cs,ce:ce,unDia:(ev.start===(ev.end||ev.start)),
        starts:ev.start===evDk(wk[cs]),ends:(ev.end||ev.start)===evDk(wk[ce]),row:-1});
    });
    wMulti.forEach(function(it){
      it.row=0;
      /* Título arriba solo si una barra mediana pisa los días donde va el texto (los dos primeros visibles). */
      it.labelTop=evBarSize(it.ev)==='lg'&&wMulti.some(function(other){return evBarSize(other.ev)==='md'&&other.cs<=Math.min(it.cs+1,it.ce)&&other.ce>=it.cs;});
      /* Una barra más fina encima de otra más gruesa baja un poco para cruzar del todo su borde inferior. */
      it.under=_evBarOverThicker(it,wMulti,false);it._lista=wMulti;
    });
    /* v643: la línea entre barras del mismo grosor se decide con todas ya colocadas; dentro del
       bucle, las barras aún sin fila no contaban y la línea dependía del orden de la lista. */
    wMulti.forEach(function(it){it.haloSame=!it.under&&_evBarNextToSame(it,wMulti);});
    _evMarcarMitades(wMulti,true);
    var activeRows=0;wMulti.forEach(function(it){if(it.row>=0)activeRows=Math.max(activeRows,it.row+1);});
    // Pre-compute which columns are in-month (for bar dimming)
    var inMCols=[];for(var ci=0;ci<7;ci++){inMCols.push(all||wk[ci].getMonth()===M);}
    h+='<div class="ev-week-outer" data-week="'+evDk(wk[0])+'">';
    h+='<div class="ev-week-grid">';
    var bspanStart=-1,bspans=[];
    var stackHigh=[]; /* días cuyos marcadores llegan a la altura del título de una barra */
    for(var di=0;di<7;di++){
      var d=wk[di];
      var inM=all||d.getMonth()===M;
      var isTod=d.getTime()===today.getTime();
      var past=inM&&d<today;
      var ds=evDk(d);
      var evs=getEventsOn(ds);
      var edow=d.getDay();
      var dt=inM?dayT(d):'';
      var inPuente=inM&&puenteMap[ds];
      // Rastrear tramos de días puente para perímetro
      if(inPuente){if(bspanStart<0)bspanStart=di;}
      else{if(bspanStart>=0){bspans.push({s:bspanStart,e:di-1});bspanStart=-1;}}
      var cls='ev-cell'+(inM?'':' out-m')+(isTod?' today-ev':'')+(past?' past-cal-day':'')+(edow===0||edow===6?' weekend':'')+(dt&&dt!=='normal'?' ev-day-'+dt:'')+(inPuente?' ev-puente':'');
      h+='<div class="'+cls+'" data-ds="'+ds+'"><div class="ev-num">'+d.getDate()+'</div>';
      /* Reparto del dia en DOS COLUMNAS (v258):
           - derecha (a la altura del numero): hasta EV_CAL_CORNER_STACK
             marcadores de eventos puntuales; si sobran, el ultimo hueco pasa
             a ser el "+" que abre el carrusel del dia.
           - izquierda (empieza bajo el numero): primero los cumpleanos VIP
             (solapados, maximo EV_CAL_VIP_MAX) y debajo las sesiones de
             rutina con su icono. */
      var _corner=[],_vips=[],_ruts=[];
      evs.forEach(function(ev){
        if(multiIds[ev.id])return;
        if(ev.id.indexOf('ev-bday-vip-')===0){_vips.push(ev.id);return;}
        if(ev._rut){_ruts.push(ev);return;}
        _corner.push({vip:false,ev:ev});
      });
      _corner=evSortMarks(_corner,function(it){return it.ev;});
      var _pmkM=past?' past-marker':'';
      if(_corner.length){
        var _cut=_corner.length>EV_CAL_CORNER_STACK?EV_CAL_CORNER_STACK-1:_corner.length;
        /* Con la pila llena los marcadores se encogen un pelin: a 12 px con
           5 huecos el ultimo se salia de la casilla y se veia cortado. */
        h+='<div class="ev-otros-corner'+(_corner.length>=EV_CAL_CORNER_STACK?' llena':'')+'">';
        _corner.slice(0,_cut).forEach(function(it){
          h+=evMarkerHtml(it.ev,_pmkM,'ev-marker-lg'+(bodaEsUltimoEnsayo(it.ev)?' boda-last-marker':''),evDefaultShape(it.ev),ds);
        });
        if(_corner.length>EV_CAL_CORNER_STACK)
          h+='<span class="ev-day-more" data-ds="'+ds+'">'+evMorePlusHtml('ev-marker-lg')+'</span>';
        h+='</div>';
      }
      /* Derecha: 3 o más marcadores; izquierda: 2 o más filas (VIP + grupos de rutina). */
      stackHigh[di]=Math.min(_corner.length,EV_CAL_CORNER_STACK)>=3||((_vips.length?1:0)+(_ruts.length?rutMarkerGroups(_ruts).length:0))>=2;
      if(_vips.length||_ruts.length){
        h+='<div class="ev-day-left">';
        if(_vips.length){
          h+='<div class="ev-day-vips'+_pmkM+'" data-ds="'+ds+'">';
          _vips.slice(0,EV_CAL_VIP_MAX).forEach(function(vid,i){
            h+=vipIconHtml(vid,'',EV_CAL_VIP_MAX-i);
          });
          h+='</div>';
        }
        if(_ruts.length){
          h+='<div class="ev-day-ruts">';
          h+=rutDayMarkersHtml(_ruts,_pmkM,ds);
          h+='</div>';
        }
        h+='</div>';
      }
      h+='</div>';
    }
    if(bspanStart>=0)bspans.push({s:bspanStart,e:6});
    // Perímetro puente: sin borde donde el puente continúa en otra semana
    var nextMonP=new Date(wk[6]);nextMonP.setDate(nextMonP.getDate()+1);
    var prevSunP=new Date(wk[0]);prevSunP.setDate(prevSunP.getDate()-1);
    bspans.forEach(function(sp){
      var noR=sp.e===6&&puenteMap[evDk(nextMonP)];
      var noL=sp.s===0&&puenteMap[evDk(prevSunP)];
      var bsty='grid-column:'+(sp.s+1)+'/'+(sp.e+2)+';grid-row:1;';
      if(noL)bsty+='border-left:none;border-top-left-radius:0;border-bottom-left-radius:0;';
      if(noR)bsty+='border-right:none;border-top-right-radius:0;border-bottom-right-radius:0;';
      h+='<div class="ev-puente-perimeter" style="'+bsty+'"></div>';
    });
    h+='</div>'; // ev-week-grid
    if(activeRows>0){
      h+='<div class="ev-bars-row">';
      wMulti.forEach(function(it){
        if(it.row<0)return;
        var ev=it.ev;
        var showT=it.starts||(it.cs===0);
        var _dc=getEvDisplayColor(ev);
        /* Trozos contiguos segun caigan dentro o fuera del mes. La parte que
           se sale se apaga como las casillas que cubre; si no se partiera, una
           barra hasta el 4 de octubre se veria a todo color sobre unos dias en
           gris. */
        var trozos=_evBarSegments(it,wMulti,inMCols);
        if(isMonitoring(ev))trozos=monitoringMergeParts(trozos);
        it.lowTitle=(stackHigh[it.cs]||(it.cs<it.ce&&stackHigh[it.cs+1]))&&!wMulti.some(function(o){return o!==it&&o.cs<=it.ce+1&&o.ce>=it.cs-1;});
        var title=_evMonthBarTitle(it,trozos,showT,wk,today,first,last);
        /* Monitoring se pinta por trozos aunque comparta altura: así cada día lleva su relleno o su rayado. */
        if(!isMonitoring(ev)&&trozos.some(function(tr){return tr.n>1||tr.n!==trozos[0].n||tr.lane!==trozos[0].lane||tr.overlap!==trozos[0].overlap;})){
          h+=_evSteppedBar(it,trozos,false,false,wk,today)+title;
          return;
        }
        trozos.forEach(function(tr){
          /* Las esquinas redondeadas solo en el extremo de verdad: los cortes
             interiores del mes van rectos. */
          var abre=it.starts&&tr.cs===it.cs, cierra=it.ends&&tr.ce===it.ce;
          var sc=abre&&cierra?'':abre?' starts':cierra?' ends':' continues';
          var med=_evMitadesStyle({cs:tr.cs,ce:tr.ce,
            halfL:it.halfL&&tr.cs===it.cs, halfR:it.halfR&&tr.ce===it.ce});
          var past=monitoringBarVeil(ev,_evBarPast({cs:tr.cs,ce:tr.ce,halfL:it.halfL&&tr.cs===it.cs,halfR:it.halfR&&tr.ce===it.ce},wk,today,tr.dentro));
          if(it.under||it.haloSame)h+=_evBarHaloHtml(it,tr,wMulti,false,'ev-bar-halo'+sc,'grid-column:'+(tr.cs+1)+'/'+(tr.ce+2)+';grid-row:'+(it.row+1)+';z-index:'+evItemZ(it)+med+_evBarSegmentStyle(ev,tr,false,it.under?EV_UNDER_SHIFT:0));
          h+='<div class="ev-multi-bar '+evBarSizeCls(ev)+(!tr.overlap?' ev-bar-alone':'')+(it.under?' ev-bar-under':'')+(!isEvMultiDayPlan(ev)?' ev-bar-day':'')+sc+past.cls+(it.labelTop?' ev-label-top':'')+'" data-id="'+ev.id+'"'
            +' style="grid-column:'+(tr.cs+1)+'/'+(tr.ce+2)+';grid-row:'+(it.row+1)+';z-index:'+evItemZ(it)+';border:1.5px solid '+_evBarMutedColor(_dc,tr.dentro)+';background:'+_evBarMutedColor(fakeTrans(_dc,0.65),tr.dentro)+';color:#fff'+med+past.style+_evBarSegmentStyle(ev,tr,false,it.under?EV_UNDER_SHIFT:0)+monitoringBarStyle(ev,wk,tr.cs,tr.ce,isMonitoring(ev)?inMCols:tr.dentro,today)+'">'
            +'</div>';
        });
        h+=title;
      });
      h+='</div>';
    }
    if(remaining){
      /* En el tramo continuo el contorno sigue por el mes siguiente: no se desvanece al final. */
      h+=_evMonthRemainingOutline(wk,today,all?new Date(9999,0,1):last);
      /* v609: si una barra cruza el giro del contorno (dibujado en la semana siguiente),
         esta semana sube por encima para que la barra lo tape como al resto de la línea. */
      var _tc=(today.getDay()+6)%7;
      if(wk[0]<=today&&wk[6]>=today&&_tc>0&&wMulti.some(function(it){return it.row>=0&&it.cs<=_tc&&it.ce>=_tc-1;}))h+='<i class="ev-turn-covered" hidden></i>';
    }
    else if(rails)h+=_evMonthRailOutline(!all&&wk[0]<=first,!all&&wk[6]>=last);
    h+='</div>'; // ev-week-outer
    cur.setDate(cur.getDate()+7);
  }
  h+='</div>'; // ev-month-wrap
  return h;
}

function _renderEvMonthCard(m,yr,o){
  var today=o.today;
  var h='<div class="ev-annual-month" data-month="'+m+'"'+(o.showYear?(' data-year="'+yr+'"'):'')+'>';
  h+='<div class="ev-annual-mname">'+EV_MNS[m]+(o.showYear?(' '+yr):'')+'</div>';
  h+='<div class="ev-annual-cal">';
  h+='<div class="ev-annual-hdr-row">';
  ['L','M','X','J','V','S','D'].forEach(function(d){h+='<div class="ev-annual-hdr">'+d+'</div>';});
  h+='</div>';
  var first=new Date(yr,m,1), last=new Date(yr,m+1,0);
  var cur=new Date(first);
  var dow=cur.getDay(); var off=dow===0?6:dow-1;
  cur.setDate(cur.getDate()-off);
  while(cur<=last){
    /* Semana de 7 dias */
    var wk=[];
    for(var wi=0;wi<7;wi++){
      wk.push(new Date(cur.getFullYear(),cur.getMonth(),cur.getDate()));
      cur.setDate(cur.getDate()+1);
    }
    var wStart=wk[0],wEnd=wk[6];
    /* Eventos barra que cruzan la semana, recortados a los dias de ESTE mes */
    var wMulti=[];
    o.multiEvs.forEach(function(ev){
      var es=new Date(ev.start+'T00:00:00'),ee=new Date(ev.end+'T00:00:00');
      if(ee<wStart||es>wEnd)return;
      var cs=Math.max(0,Math.round((es-wStart)/86400000));
      var ce=Math.min(6,Math.round((ee-wStart)/86400000));
      while(cs<=ce&&wk[cs]&&wk[cs].getMonth()!==m)cs++;
      while(ce>=cs&&wk[ce]&&wk[ce].getMonth()!==m)ce--;
      if(cs>ce)return;
      /* unDia: la duracion del EVENTO, que es lo que decide si puede compartir
         dia. El trozo puede ser de una columna por el corte de semana o mes. */
      wMulti.push({ev:ev,cs:cs,ce:ce,unDia:(ev.start===(ev.end||ev.start)),
        starts:ev.start===evDk(wk[cs]),ends:(ev.end||ev.start)===evDk(wk[ce]),row:-1});
    });
    wMulti.forEach(function(it){
      it.row=0;
      it.labelTop=evBarSize(it.ev)==='lg'&&wMulti.some(function(other){return evBarSize(other.ev)==='md'&&other.cs<=it.ce&&other.ce>=it.cs;});
      it.under=_evBarOverThicker(it,wMulti,true);it._lista=wMulti;
    });
    wMulti.forEach(function(it){it.haloSame=!it.under&&_evBarNextToSame(it,wMulti);});
    _evMarcarMitades(wMulti);
    h+='<div class="ev-annual-week-outer">';
    var abspanStart=-1,abspans=[];
    for(var di=0;di<7;di++){
      var d=wk[di];
      var inM=d.getMonth()===m;
      var ds=evDk(d);
      var evs=inM?getEventsOn(ds):[];
      var isT=inM&&d.getTime()===today.getTime();
      var isWknd=d.getDay()===0||d.getDay()===6;
      var dt=inM&&typeof dayT==='function'?dayT(d):'';
      var inPuente=inM&&o.puenteMap[ds];
      if(inPuente){if(abspanStart<0)abspanStart=di;}
      else{if(abspanStart>=0){abspans.push({s:abspanStart,e:di-1});abspanStart=-1;}}
      var puenteCls='';
      if(inPuente){puenteCls=EV_ANNUAL_VIEW==='puentes'?' ev-annual-puente':'';}
      else if(EV_ANNUAL_VIEW==='puentes'){
        if(inM&&o.sueltoFestMap[ds])puenteCls=' ev-annual-suelto-fest';
        else if(inM&&o.sueltoVacMap[ds])puenteCls=' ev-annual-suelto-vac';
      }
      var fiestasCls='';
      if(inM){
        if((EV_ANNUAL_VIEW==='fiestas'||EV_ANNUAL_VIEW==='festivos')&&dt==='festivo')fiestasCls=' ann-festivo';
        else if((EV_ANNUAL_VIEW==='fiestas'||EV_ANNUAL_VIEW==='vacaciones')&&dt==='vacaciones')fiestasCls=' ann-vac';
      }
      var past=inM&&d<today;
      /* Cumpleanos VIP: rayas amarillas sobre la casilla (sin estrella aqui) */
      var _vipDay=inM&&!o.vipHidden&&typeof BDAYS!=='undefined'&&Array.isArray(BDAYS)
        &&BDAYS.some(function(b){return b.vip&&b.day===d.getDate()&&b.month===d.getMonth()+1;});
      var cls='ev-annual-day'+(inM?'':' out-m')+(isT?' ann-today':'')+(past?' past-cal-day':'')+(isWknd?' weekend':'')
        +puenteCls+fiestasCls+(_vipDay?' ann-vip-bday':'');
      var bg='';
      if(inM){
        if(EV_ANNUAL_VIEW==='puentes'){
          if(dt==='festivo')         bg='rgba(255,107,107,.55)';
          else if(dt==='vacaciones') bg='rgba(255,179,71,.55)';
          else if(dt==='ausencia')   bg='rgba(192,132,252,.55)';
          else if(isWknd)            bg='rgba(160,160,200,.22)';
        } else if(isWknd)            bg='rgba(160,160,200,.22)';
      }
      var sty=bg?' style="background:'+bg+'"':'';
      var dsAttr=inM?' data-ds="'+ds+'"':'';
      /* Eventos puntuales: marcadores en rejilla 2x2 (z-index:3) */
      var marcadores='';
      if(inM){
        var single=evSortMarks(evs.filter(function(ev){
          return !o.multiIds[ev.id]&&o.visible(ev)&&ev.id.indexOf('ev-bday-vip-')!==0&&!ev._rut;
        }));
        if(single.length){
          var pmk=past?' past-marker':'';
          marcadores=evAnnualXsHtml(single.map(function(ev){
            return evMarkerHtml(ev,pmk,'',evDefaultShape(ev),ds);
          }));
        }
        /* Las sesiones de rutina no llevan silueta aqui: no cabria. Van como
           puntitos en fila arriba del dia, uno por sesion. */
        var _ruts=evs.filter(function(ev){return ev._rut&&!ev._rutSkip&&o.visible(ev);});
        if(_ruts.length){
          /* El ancho de cada barrita: como mucho medio dia. Con una o con dos
             sale a mitad; a partir de tres se reparten el hueco entre todas. */
          var _rh='<div class="ev-ann-ruts" style="--rutn:'+Math.max(2,_ruts.length)+'">';
          _ruts.forEach(function(rev){
            _rh+='<span class="ev-ann-rut" style="background:'+(rev.color||'#888')+'"></span>';
          });
          marcadores=_rh+'</div>'+marcadores;
        }
      }
      h+='<div class="'+cls+'"'+sty+dsAttr+'>'+marcadores+'</div>';
    }
    if(abspanStart>=0)abspans.push({s:abspanStart,e:6});
    /* Barras (z-index:2) */
    var activeRows=0;wMulti.forEach(function(it){if(it.row>=0)activeRows=Math.max(activeRows,it.row+1);});
    if(activeRows>0){
      var rowsCls='';
      h+='<div class="ev-annual-bars-row'+rowsCls+'">';
      wMulti.forEach(function(it){
        if(it.row<0)return;
        var dc=getEvDisplayColor(it.ev);
        var extra=o.barTitles?';font-size:.3rem;padding:0 3px':'';
        var parts=_evBarSegments(it,wMulti);
        if(isMonitoring(it.ev))parts=monitoringMergeParts(parts);
        if(!isMonitoring(it.ev)&&parts.some(function(tr){return tr.n>1||tr.n!==parts[0].n||tr.lane!==parts[0].lane||tr.overlap!==parts[0].overlap;})){
          h+=_evSteppedBar(it,parts,true,o.barTitles&&evBarSize(it.ev)!=='sm'&&(it.starts||it.cs===0),wk,today);
          return;
        }
        parts.forEach(function(tr,i){
          var abre=it.starts&&tr.cs===it.cs,cierra=it.ends&&tr.ce===it.ce;
          var sc=abre&&cierra?'':abre?' a-starts':cierra?' a-ends':' a-mid';
          var txt=(i===0&&o.barTitles&&evBarSize(it.ev)!=='sm'&&(it.starts||it.cs===0))?escHtml(it.ev.title):'';
          var med=_evMitadesStyle({cs:tr.cs,ce:tr.ce,
            halfL:it.halfL&&tr.cs===it.cs,halfR:it.halfR&&tr.ce===it.ce});
          var past=_evBarPast({cs:tr.cs,ce:tr.ce,halfL:it.halfL&&tr.cs===it.cs,halfR:it.halfR&&tr.ce===it.ce},wk,today);
          if(it.under||it.haloSame)h+=_evBarHaloHtml(it,tr,wMulti,true,'ev-bar-halo ev-annual-halo'+sc,'grid-column:'+(tr.cs+1)+'/'+(tr.ce+2)+';grid-row:1;z-index:'+evItemZ(it)+med+_evBarSegmentStyle(it.ev,tr,true));
          h+='<div class="ev-annual-mbar '+evBarSizeCls(it.ev)+(!tr.overlap?' ev-bar-alone':'')+(it.under?' ev-bar-under':'')+sc+past.cls+(it.labelTop?' ev-label-top':'')+'" data-id="'+it.ev.id+'"'
            +' style="grid-column:'+(tr.cs+1)+'/'+(tr.ce+2)+';grid-row:1'
            +';z-index:'+evItemZ(it)
            +';border:1px solid '+dc+';background:'+fakeTrans(dc,0.65)+extra+med+past.style
            +_evBarSegmentStyle(it.ev,tr,true)+monitoringBarStyle(it.ev,wk,tr.cs,tr.ce)+'">'+txt+'</div>';
        });
      });
      h+='</div>';
    }
    /* Perimetro de los dias puente (bordes abiertos si el puente continua) */
    if(abspans.length&&EV_ANNUAL_VIEW==='puentes'){
      var nextMon=new Date(wk[6]);nextMon.setDate(nextMon.getDate()+1);
      var prevSun=new Date(wk[0]);prevSun.setDate(prevSun.getDate()-1);
      var nextDs=evDk(nextMon),prevDs=evDk(prevSun);
      abspans.forEach(function(sp){
        var right=wk[sp.e+1],left=wk[sp.s-1];
        var noR=(sp.e===6&&o.puenteMap[nextDs])||(right&&o.puenteMap[evDk(right)]);
        var noL=(sp.s===0&&o.puenteMap[prevDs])||(left&&o.puenteMap[evDk(left)]);
        var bsty='grid-column:'+(sp.s+1)+'/'+(sp.e+2)+';grid-row:1;';
        if(noL)bsty+='border-left:none;border-top-left-radius:0;border-bottom-left-radius:0;';
        if(noR)bsty+='border-right:none;border-top-right-radius:0;border-bottom-right-radius:0;';
        h+='<div class="ev-annual-puente-perimeter'+(wk[sp.e]<today?' past-marker':'')+'" style="'+bsty+'"></div>';
      });
    }
    h+='</div>'; /* ev-annual-week-outer */
  }
  h+='</div></div>'; /* ev-annual-cal + ev-annual-month */
  return h;
}

/* ── Render: calendario anual (12 tarjetas del mismo ano) ─────── */
function _renderEvAnnual(){
  var o=_evAnnualCtx();
  _evLoadPuentes(o,EV_YEAR);
  var h='<div class="ev-annual-grid'+(EV_EDIT_MODE?' ev-edit-mode':'')+'">';
  for(var m=0;m<12;m++)h+=_renderEvMonthCard(m,EV_YEAR,o);
  return h+'</div>';
}

/* ── Render: calendario 4 meses (puede cruzar de ano) ──────── */
function _renderEvQuad(){
  var months=[];
  for(var mi=0;mi<4;mi++){
    var tm=EV_QUAD_MONTH+mi;
    months.push({m:tm%12,y:EV_QUAD_YEAR+Math.floor(tm/12)});
  }
  var rangeStart=new Date(months[0].y,months[0].m,1);
  var rangeEnd=new Date(months[3].y,months[3].m+1,0);
  var o=_evAnnualCtx(function(ev){
    var es=new Date(ev.start+'T00:00:00'),ee=new Date(ev.end+'T00:00:00');
    return ee>=rangeStart&&es<=rangeEnd;
  });
  o.showYear=true;      /* "Ago 2026" en la cabecera de cada tarjeta */
  o.barTitles=true;     /* las barras caben con titulo a este tamano */
  months.forEach(function(mo){_evLoadPuentes(o,mo.y);});
  var h='<div class="ev-annual-grid ev-quad-grid'+(EV_EDIT_MODE?' ev-edit-mode':'')+'">';
  months.forEach(function(mo){h+=_renderEvMonthCard(mo.m,mo.y,o);});
  return h+'</div>';
}

/* Los laterales enlazan por el centro del hueco entre semanas: un solo
   perímetro, sin líneas interiores ni medidas del DOM. */
function _evMonthRemainingOutline(week,today,last){
  if(week[6]<today)return '';
  var starts=week[0]<=today,ends=week[6]>=last;
  var column=(today.getDay()+6)%7;
  var since=Math.round((week[0]-today)/86400000);
  var step=since>0&&since<7?column:0;
  /* v687: si hoy cae a mitad de la última semana, el escalón y los puntos van en una pieza bajo ella:
     la línea pasa por debajo de los días ya pasados hasta el borde, como en las demás semanas. */
  var turn=starts&&column>0,tail=turn&&ends;
  var fades='<span class="ev-pending-fade ev-fade-down ev-fade-l"></span><span class="ev-pending-fade ev-fade-down ev-fade-r"></span>',stepEdges='<span class="ev-pending-step-edge"></span><span class="ev-pending-step-turn"></span>';
  return '<div aria-hidden="true" class="ev-pending-outline'+(starts?' ev-pending-start':'')+(ends?' ev-pending-end':'')+(step?' ev-pending-step':'')+(turn?' ev-pending-turn':'')+'" style="--ev-pending-from:'+(starts?column:0)+';--ev-pending-step:'+step+'">'
    +'<span class="ev-pending-left"></span><span class="ev-pending-right"></span>'
    +(starts?'<span class="ev-pending-top"></span>':'')+(ends&&!tail?fades:'')
    /* v605: el giro hacia arriba va en la misma pieza que la línea horizontal de la semana
       siguiente; repartido entre dos semanas, cada una se ajustaba al píxel por su lado y no casaban. */
    +(step?stepEdges:'')+'</div>'
    +(tail?'<div aria-hidden="true" class="ev-pending-outline ev-pending-step ev-pending-tail" style="--ev-pending-from:0;--ev-pending-step:'+column+'"><span class="ev-pending-left"></span><span class="ev-pending-right"></span>'+fades+stepEdges+'</div>':'');
}
/* Meses siguientes: dos líneas por el borde externo de los días; en la primera
   y la última semana, puntos que se desvanecen para indicar que continúa. */
function _evMonthRailOutline(isFirst,isLast){
  return '<div aria-hidden="true" class="ev-pending-outline ev-pending-rail" style="--ev-pending-from:0">'
    +'<span class="ev-pending-left"></span><span class="ev-pending-right"></span>'
    +(isFirst?'<span class="ev-pending-fade ev-fade-up ev-fade-l"></span><span class="ev-pending-fade ev-fade-up ev-fade-r"></span>':'')
    +(isLast?'<span class="ev-pending-fade ev-fade-down ev-fade-l"></span><span class="ev-pending-fade ev-fade-down ev-fade-r"></span>':'')+'</div>';
}
function renderEvCalMonth(opts){var y=opts&&opts.year!=null?opts.year:EV_YEAR,m=opts&&opts.month!=null?opts.month:EV_MONTH;return withEventDateIndex(new Date(y,m,-6),new Date(y,m+1,7),function(){return _renderEvCalMonth(opts);});}
function renderEvAnnual(){return withEventDateIndex(new Date(EV_YEAR,0,1),new Date(EV_YEAR,11,31),_renderEvAnnual);}
function renderEvQuad(){return withEventDateIndex(new Date(EV_QUAD_YEAR,EV_QUAD_MONTH,1),new Date(EV_QUAD_YEAR,EV_QUAD_MONTH+4,0),_renderEvQuad);}
