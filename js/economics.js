/* ============================================================
   ECONOMICS — Core + Tab 1: Resumen
   ============================================================ */

var ECON_YEAR=new Date().getFullYear();
var ECON_VIEW='resumen';    // 'resumen' | 'gastos' | 'analisis' | 'estudio'
var ECON_RESUMEN_MODE='anual'; // 'anual' | 'mensual'
var ECON_RATE_MODE='daily'; // 'daily' | 'hourly' | 'salary'
var ECON_MULTI_RATE=false;
var ECON_TARIFF_OPEN=false; // Panel de tarifa plegado al entrar; conserva estado al recalcular.
var ECON_RATE_PERIODS=[{from:0,to:11,rate:0}]; // legacy month-based (migrated to date-based)
/* New date-based periods: [{startDate:'YYYY-MM-DD', rate:300, rateMode:'daily'}]
   First period always starts Jan 1. The startDate of period N+1 = end+1 of period N.
   Last period always ends Dec 31. */
var ECON_ESTUDIO_SUB='comparador'; // 'comparador' | 'simulador'
var ESTUDIO_YEAR=new Date().getFullYear();
window._ECON_SALARY=30000; // salario bruto anual para modo nómina

/* ── Nómina asalariado — modelo simplificado ───────────────── */
var _SS_EMP_PCT=6.35;   // SS empleado: CC 4.70 + Desempleo 1.55 + FP 0.10
var _SS_EMP_MAX=56646;  // Base máx cotización anual (~4720.50€/mes×12)
var _SS_PAT_PCT=30.9;   // SS empleador: CC 23.60 + Desemp 5.50 + FP 0.60 + FOGASA 0.20 + AT/EP ~1.0

function computeSalaryNet(brutAnual){
  var ssBase=Math.min(brutAnual,_SS_EMP_MAX);
  var ssEmpleado=Math.round(ssBase*_SS_EMP_PCT/100*100)/100;
  var baseIrpf=Math.max(0,Math.round((brutAnual-ssEmpleado)*100)/100);
  var irpf=computeIrpfBrackets(baseIrpf);
  var irpfRetenido=irpf.totalTax;
  var netoAnual=Math.round((brutAnual-ssEmpleado-irpfRetenido)*100)/100;
  var netoMensual=Math.round(netoAnual/14*100)/100;  // 14 pagas
  var netoMensual12=Math.round(netoAnual/12*100)/100;  // 12 pagas
  var ssEmpleador=Math.round(ssBase*_SS_PAT_PCT/100*100)/100;
  var costeEmpresa=Math.round((brutAnual+ssEmpleador)*100)/100;
  return{brutAnual:brutAnual,ssEmpleado:ssEmpleado,baseIrpf:baseIrpf,
    irpfRetenido:irpfRetenido,irpfPct:irpf.effectivePct,
    netoAnual:netoAnual,netoMensual:netoMensual,netoMensual12:netoMensual12,
    ssEmpleador:ssEmpleador,costeEmpresa:costeEmpresa};
}

/* ── Formato moneda ─────────────────────────────────────────── */
/* v648: sin «,00» en cifras redondas (Ángel, 14/12/2026). Si en la misma columna o lista hay
   alguna con céntimos, moneyAlignCents (money-align.js) devuelve el «,00» a las demás. */
function fcNumber(n){
  var parts=(Math.round(n*100)/100).toFixed(2).split('.');
  parts[0]=parts[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');
  return parts[1]==='00'?parts[0]:parts[0]+','+parts[1];
}
function fc(n){return fcNumber(n)+'&#8364;';}
function fcPlain(n){return fcNumber(n)+'€';}

/* ── computeEconEx ──────────────────────────────────────────── */
/* Helper: given date-based rate periods for a year, returns the effective daily rate for a given date.
   Periods: [{startDate:'YYYY-MM-DD', rate:300, rateMode:'daily'|'hourly'}] sorted by startDate.
   Falls back to DAILY_RATE if no period matches. */
function _rateForDate(datePeriods,dateStr,fallbackRate,avgHDay){
  if(!datePeriods||!datePeriods.length)return fallbackRate;
  var effectiveRate=fallbackRate;
  for(var i=0;i<datePeriods.length;i++){
    if(dateStr>=datePeriods[i].startDate){
      var r=datePeriods[i].rate||0;
      if(datePeriods[i].rateMode==='hourly'&&r>0){effectiveRate=Math.round(r*avgHDay*100)/100;}
      else if(r>0){effectiveRate=r;}
    }
  }
  return effectiveRate;
}

/* Build date-period boundaries for computeEconEx.
   Converts legacy month-based periods to date-based if needed. */
function _buildDatePeriods(year,ratePeriods){
  if(!ratePeriods||!ratePeriods.length)return null;
  // Check if already date-based (has startDate property)
  if(ratePeriods[0].startDate)return ratePeriods;
  // Legacy month-based → convert
  var result=[];
  for(var i=0;i<ratePeriods.length;i++){
    var p=ratePeriods[i];
    var mm=String(p.from+1).padStart(2,'0');
    result.push({startDate:year+'-'+mm+'-01',rate:p.rate||0,rateMode:'daily'});
  }
  return result;
}

function computeEconEx(year,opts){
  opts=opts||{};
  var s=computeYearlySummary(year);
  var avgHDay=s.avgHDay||8;
  var dailyRate=DAILY_RATE;
  if(opts.rateType==='hourly'&&opts.rateValue>0){dailyRate=Math.round(opts.rateValue*avgHDay*100)/100;}
  else if(opts.rateType==='daily'&&opts.rateValue>0){dailyRate=opts.rateValue;}
  else if(opts.dailyRate>0){dailyRate=opts.dailyRate;}
  var irpfPct=(opts.irpfPct!==undefined)?opts.irpfPct:getIrpfPct();
  var hoursMode=opts.hoursMode||'real';
  var months=[],totBase=0,totIva=0,totIrpf=0,totCobrado=0;
  var qIva=[0,0,0,0],qCobrado=[0,0,0,0],qBase=[0,0,0,0];
  var totalDays=0,totalHours=0;
  var datePeriods=opts.ratePeriods?_buildDatePeriods(year,opts.ratePeriods):null;
  for(var m=0;m<12;m++){
    var dias=s.mDays[m]+s.mDaysP[m];
    var effHours=hoursMode==='8h'?dias*8:(s.mHours[m]+s.mHoursP[m]);
    var effectiveRate=dailyRate;
    if(datePeriods&&datePeriods.length>0){
      /* Weighted average rate for the month — iterate actual work days */
      var mKey=year+'-'+String(m+1).padStart(2,'0');
      var daysInMonth=new Date(year,m+1,0).getDate();
      var rateSum=0,rateCount=0;
      for(var d=1;d<=daysInMonth;d++){
        var ds=mKey+'-'+String(d).padStart(2,'0');
        var dayType=ST[ds];
        if(!dayType&&(new Date(ds+'T00:00:00').getDay()===0||new Date(ds+'T00:00:00').getDay()===6))continue; // skip weekends unless marked
        if(dayType&&dayType.type==='festivo')continue;
        if(dayType&&dayType.type==='vacaciones')continue;
        if(dayType&&dayType.type==='baja')continue;
        var dayRate=_rateForDate(datePeriods,ds,dailyRate,avgHDay);
        rateSum+=dayRate;rateCount++;
      }
      effectiveRate=rateCount>0?Math.round(rateSum/rateCount*100)/100:dailyRate;
    }
    var base=opts.rateType==='hourly'&&opts.rateValue>0?Math.round(effHours*opts.rateValue*100)/100:Math.round(dias*effectiveRate*100)/100;
    var iva=Math.round(base*0.21*100)/100;
    var irpf=Math.round(base*irpfPct/100*100)/100;
    var cobrado=Math.round((base+iva-irpf)*100)/100;
    var neto=Math.round((base-irpf)*100)/100;
    months.push({m:m,dias:dias,hours:effHours,base:base,iva:iva,irpf:irpf,cobrado:cobrado,neto:neto});
    totBase+=base;totIva+=iva;totIrpf+=irpf;totCobrado+=cobrado;
    totalDays+=dias;totalHours+=effHours;
    var qi=Math.floor(m/3);qIva[qi]+=iva;qCobrado[qi]+=cobrado;qBase[qi]+=base;
  }
  qBase=qBase.map(function(b){return Math.round(b*100)/100;});
  qIva=qIva.map(function(v){return Math.round(v*100)/100;});
  qCobrado=qCobrado.map(function(v){return Math.round(v*100)/100;});
  var qNeto=qIva.map(function(iv,i){return Math.round((qCobrado[i]-iv)*100)/100;});
  totBase=Math.round(totBase*100)/100;totIva=Math.round(totIva*100)/100;
  totIrpf=Math.round(totIrpf*100)/100;totCobrado=Math.round(totCobrado*100)/100;
  var netoReal=Math.round((totBase-totIrpf)*100)/100;
  var hourlyRate=totalHours>0?Math.round(totBase/totalHours*100)/100:0;
  return{months:months,totBase:totBase,totIva:totIva,totIrpf:totIrpf,totCobrado:totCobrado,
    netoReal:netoReal,qIva:qIva,qCobrado:qCobrado,qBase:qBase,qNeto:qNeto,
    totalDays:totalDays,totalHours:totalHours,dailyRate:dailyRate,hourlyRate:hourlyRate,
    avgHDay:avgHDay,irpfPct:irpfPct};
}
/* ── Gráfica de barras ──────────────────────────────────────── */
function econBarChart(data,labels,color){
  var W=320,H=90,PB=18,PT=14,PL=32,n=12;
  var bW=W-PL;var maxV=Math.max.apply(null,data)||1;
  var step=2500;while(maxV/step>5&&step<1e12)step*=2;
  var bw=Math.floor((bW-n*2)/n),gap=2;
  /* cm=12 en años pasados → todos los meses con opacidad "pasado" (.45), no "futuro" (.25) */
  var today=new Date();var cm=ECON_YEAR<today.getFullYear()?12:(ECON_YEAR===today.getFullYear()?today.getMonth():-1);
  var svg='<svg viewBox="0 0 '+W+' '+(H+PB)+'" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto">';
  var gridCount=0,guides='';
  for(var gv=step;gv<=maxV*1.05;gv+=step){
    if(++gridCount>10)break;
    var gy=Math.round(H-(gv/maxV)*(H-PT));if(gy<PT)break;
    /* Se pintan al final para atravesar tambien la barra opaca del mes actual. */
    guides+='<line class="econ-chart-guide" x1="'+PL+'" y1="'+gy+'" x2="'+W+'" y2="'+gy+'" stroke="var(--text-muted)" stroke-opacity=".3" stroke-width=".6" stroke-dasharray="2 3"/>';
    var lbl;if(gv>=1000000&&gv%1000000===0)lbl=(gv/1000000)+'M';else if(gv%1000===0)lbl=(gv/1000)+'k';else lbl=((gv/1000).toFixed(1).replace('.',','))+'k';
    svg+='<text x="'+(PL-2)+'" y="'+(gy+3)+'" text-anchor="end" font-size="6" fill="#5a5a70">'+lbl+'</text>';
  }
  for(var i=0;i<n;i++){
    var x=PL+i*(bw+gap);var v=data[i];
    var h2=v>0?Math.max(2,Math.round((v/maxV)*(H-PT))):0;
    var op=i<cm?'.45':i===cm?'1':'.25';
    if(v>0)svg+='<rect x="'+x+'" y="'+(H-h2)+'" width="'+bw+'" height="'+h2+'" rx="2" fill="'+color+'" opacity="'+op+'"/>';
    svg+='<text x="'+(x+bw/2)+'" y="'+(H+PB-2)+'" text-anchor="middle" font-size="7" fill="#5a5a70">'+labels[i]+'</text>';
  }
  svg+=guides+'</svg>';return svg;
}

/* ── Helpers: date-based multi-rate ─────────────────────────── */
function _fmtDateEs(ds){
  if(!ds)return'';
  var parts=ds.split('-');
  return parts[2]+'/'+parts[1]+'/'+parts[0];
}
function _prevDate(ds){
  var d=new Date(ds+'T12:00:00');
  d.setDate(d.getDate()-1);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
/* Ensure ECON_RATE_PERIODS is in date-based format for a given year.
   Migrates legacy month-based format if needed. */
function _ensureDatePeriods(year){
  if(!ECON_RATE_PERIODS||!ECON_RATE_PERIODS.length){
    ECON_RATE_PERIODS=[{startDate:year+'-01-01',rate:DAILY_RATE,rateMode:'daily'}];
    return ECON_RATE_PERIODS;
  }
  if(ECON_RATE_PERIODS[0].startDate)return ECON_RATE_PERIODS;
  // Legacy migration
  var migrated=[];
  for(var i=0;i<ECON_RATE_PERIODS.length;i++){
    var p=ECON_RATE_PERIODS[i];
    var mm=String((p.from||0)+1).padStart(2,'0');
    migrated.push({startDate:year+'-'+mm+'-01',rate:p.rate||DAILY_RATE,rateMode:'daily'});
  }
  ECON_RATE_PERIODS=migrated;
  return ECON_RATE_PERIODS;
}
/* Render a rate input pair (€/día ↔ €/hora) with a prefix for unique IDs */
function _renderRateInputs(prefix,dailyVal,hourlyVal,avgH,mode){
  var pfx=prefix||'';
  var h='<div class="econ-rate-dual">';
  h+='<div class="econ-rate-field'+(mode==='daily'||mode!=='hourly'?' primary':' derived')+'">';
  h+='<label>&#8364;/d&#237;a</label>';
  h+='<input class="econ-rate-input econ-mr-rate" id="rateDay'+pfx+'" data-pfx="'+pfx+'" data-rtype="daily" type="number" min="1" step="1" value="'+dailyVal+'">';
  if(!prefix)h+='<span class="econ-rate-badge">media '+avgH.toFixed(1)+'h/d&#237;a</span>';
  h+='</div>';
  h+='<div class="econ-rate-sep">&#8596;</div>';
  h+='<div class="econ-rate-field'+(mode==='hourly'?' primary':' derived')+'">';
  h+='<label>&#8364;/hora</label>';
  h+='<input class="econ-rate-input econ-mr-rate" id="rateHour'+pfx+'" data-pfx="'+pfx+'" data-rtype="hourly" type="number" min="0.01" step="0.01" value="'+hourlyVal.toFixed(2)+'">';
  h+='</div></div>';
  return h;
}

/* ── Helpers para tarjetas de resumen ───────────────────────── */
function _econCard(color,lbl,val,sub){
  return '<div class="econ-avg-card" style="border-left-color:'+color+'">'
    +'<div class="econ-avg-card-lbl" style="color:'+color+'">'+lbl+'</div>'
    +'<div class="econ-avg-card-val" style="color:'+color+'">'+fcPlain(val)+'</div>'
    +'<div class="econ-avg-card-sub">'+sub+'</div></div>';
}
function _econCards7(e,cotAnual,declDiff,factor,subSuffix){
  // factor=1 para anual, factor=1/12 para media mensual; subSuffix texto del sublabel
  var f=function(v){return Math.round(v*factor*100)/100;};
  var netoCCSS=Math.round((e.netoReal-cotAnual)*100)/100;
  var netoDecl=Math.round((e.netoReal-cotAnual-declDiff)*100)/100;
  var h='';
  h+=_econCard('var(--c-blue)','Base',f(e.totBase),subSuffix);
  h+=_econCard('var(--c-orange)','IVA',f(e.totIva),'21% base');
  h+=_econCard('var(--c-green)','Base \u2212 15% IRPF',f(e.netoReal),'base \u2212 15% IRPF');
  h+=_econCard('var(--c-red)','IRPF',f(e.totIrpf),'retenci\u00f3n '+e.irpfPct+'%');
  h+=_econCard('var(--c-green)','Base \u2212 15% IRPF \u2212 CCSS',f(cotAnual>0?netoCCSS:e.netoReal),'tras CCSS');
  h+=_econCard('var(--econ-contribution-tone,#c084fc)','Cuota Aut\u00f3nomos',f(cotAnual),'CCSS');
  h+=_econCard('var(--accent-bright)','Neto tras Dec. Renta',f(cotAnual>0?netoDecl:Math.round((e.netoReal-declDiff)*100)/100),'tras declaraci\u00f3n');
  return h;
}

/* ── Tab 1: Resumen ──────────────────────────────────────────── */
function _getMultiRateOpts(){
  if(!ECON_MULTI_RATE)return{};
  return{ratePeriods:ECON_RATE_PERIODS};
}
function renderEconResumen(){
  var _mrOpts=_getMultiRateOpts();
  var e=computeEconEx(ECON_YEAR,_mrOpts);
  var avgHDay=e.avgHDay||8;
  var hourlyRate=Math.round(DAILY_RATE/avgHDay*100)/100;
  var cotAnual=typeof gastoAnual==='function'?gastoAnual('cot_social'):0;
  var dr=typeof computeDeclResult==='function'?computeDeclResult(e.totBase,e.totIrpf):{gdPct:5,totalDesgrav:0,baseDecl:Math.max(0,Math.round((e.totBase*0.95)*100)/100),decl:computeIrpfBrackets(Math.max(0,Math.round((e.totBase*0.95)*100)/100)),declDiff:0};
  var declDiff=dr.declDiff; // pos=paga más, neg=devuelve
  var h='<div class="econ-summary-view">';

  /* §1 Tarifa + Calcular */
  var eqRate=e.totalDays>0?Math.round(e.totBase/e.totalDays*100)/100:DAILY_RATE;
  var eqHourly=e.totalHours>0?Math.round(e.totBase/e.totalHours*100)/100:hourlyRate;
  h+='<div class="sy-section econ-tariff-settings"><details id="ecTariffDetails"'+(ECON_TARIFF_OPEN?' open':'')+'><summary>';
  h+='<span class="econ-equiv-rate"><span class="econ-equiv-label">'+(ECON_RATE_MODE==='salary'?'Salario bruto anual':'Tarifa equivalente')+'</span>';
  if(ECON_RATE_MODE==='salary')h+='<span class="econ-equiv-val">'+fc(window._ECON_SALARY||0)+'</span>';
  else h+='<span class="econ-equiv-metric"><small>Por día</small><b class="econ-equiv-val">'+Math.round(eqRate).toLocaleString('es-ES')+'&#8364;</b></span><span class="econ-equiv-metric econ-equiv-hourly"><small>Por hora</small><b class="econ-equiv-hour">'+fc(eqHourly)+'</b></span>';
  h+='</span></summary><div class="econ-tariff-controls">';
  /* Selector de modo */
  h+='<div class="econ-opt-row" style="margin-bottom:8px">';
  h+='<button class="econ-opt-btn'+(ECON_RATE_MODE==='daily'||ECON_RATE_MODE==='hourly'?' active':'')+'" id="ecModeFreelance">Aut\u00f3nomo</button>';
  h+='<button class="econ-opt-btn'+(ECON_RATE_MODE==='salary'?' active':'')+'" id="ecModeSalary">N\u00f3mina</button>';
  h+='</div>';
  if(ECON_RATE_MODE==='salary'){
    h+='<div class="econ-rate-dual" style="flex-direction:column;gap:6px">';
    h+='<div class="econ-rate-field primary">';
    h+='<label>Salario bruto anual &#8364;</label>';
    var _salFmt=window._ECON_SALARY>0?String(window._ECON_SALARY).replace(/\B(?=(\d{3})+(?!\d))/g,'.'):'';
    h+='<input class="econ-rate-input" id="rateSalaryInput" type="text" inputmode="numeric" value="'+_salFmt+'" placeholder="30.000" autocomplete="off">';
    h+='</div></div>';
  } else {
    /* Multi-tarifa toggle */
    h+='<div class="econ-opt-row" style="margin-bottom:8px">';
    h+='<button class="econ-opt-btn'+(!ECON_MULTI_RATE?' active':'')+'" id="ecRateSingle">Tarifa \u00danica</button>';
    h+='<button class="econ-opt-btn'+(ECON_MULTI_RATE?' active':'')+'" id="ecRateMulti">M\u00faltiples Tarifas</button>';
    h+='</div>';
    if(!ECON_MULTI_RATE){
      /* ── Tarifa única: €/día ↔ €/hora ── */
      h+=_renderRateInputs('',DAILY_RATE,hourlyRate,avgHDay,ECON_RATE_MODE);
    } else {
      /* ── Múltiples tarifas: period cards ── */
      var _datePeriods=_ensureDatePeriods(ECON_YEAR);
      h+='<div class="econ-multi-rate-cards">';
      _datePeriods.forEach(function(p,pi){
        var isFirst=(pi===0);
        var isLast=(pi===_datePeriods.length-1);
        var pRate=p.rate||DAILY_RATE;
        var pHourly=Math.round(pRate/avgHDay*100)/100;
        var pMode=p.rateMode||'daily';
        var startLabel=isFirst?'01/01/'+ECON_YEAR:_fmtDateEs(p.startDate);
        var endDate=isLast?ECON_YEAR+'-12-31':_prevDate(_datePeriods[pi+1].startDate);
        var endLabel=_fmtDateEs(endDate);
        h+='<div class="econ-multi-rate-card">';
        h+='<div class="econ-multi-rate-hdr">';
        h+='<span class="econ-multi-rate-num">Per\u00edodo '+(pi+1)+'</span>';
        h+='<span class="econ-multi-rate-range">'+startLabel+' \u2014 '+endLabel+'</span>';
        if(_datePeriods.length>1){h+='<button class="econ-multi-rate-del" data-mrdel="'+pi+'">\u2715</button>';}
        h+='</div>';
        if(!isFirst){
          h+='<div class="econ-multi-rate-date-row">';
          h+='<label>Inicio del per\u00edodo</label>';
          h+='<input type="date" class="econ-mr-date" data-mri="'+pi+'" value="'+p.startDate+'" min="'+ECON_YEAR+'-01-02" max="'+ECON_YEAR+'-12-31">';
          h+='</div>';
        }
        h+=_renderRateInputs('mr'+pi,pRate,pHourly,avgHDay,pMode);
        h+='</div>';
      });
      if(_datePeriods.length<4){
        h+='<button class="econ-multi-rate-add" id="ecRateAddPeriod">+ A\u00f1adir Per\u00edodo</button>';
      }
      h+='</div>';
    }
  }
  h+='<button class="econ-calc-btn" id="ecCalcular">Calcular</button>';
  h+='</div></details>';
  /* Checkboxes below Calcular */
  if(ECON_RATE_MODE!=='salary'){
    h+='<div class="excl-row" style="margin-top:8px">';
    h+='<label class="excl-item" style="color:var(--festivo)"><input type="checkbox" class="excl-chk" id="ecExclFestChk" style="--chk:var(--festivo)"'+(EXCL_FEST?' checked':'')+'>&#160;Quitar festivos</label>';
    h+='<label class="excl-item" style="color:var(--vacaciones)"><input type="checkbox" class="excl-chk" id="ecExclVacChk" style="--chk:var(--vacaciones)"'+(EXCL_VAC?' checked':'')+'>&#160;Quitar vacaciones</label>';
    h+='</div>';
  }
  h+='</div>';

  if(ECON_RATE_MODE==='salary'){
    var sal=computeSalaryNet(window._ECON_SALARY||0);
    /* §2 Resumen Anual (Nómina) */
    h+='<div class="sy-section"><div class="sy-section-title">Resumen Anual (N\u00f3mina)</div>';
    h+='<div class="econ-avg-cards">';
    h+=_econCard('var(--col-base)','Bruto anual',sal.brutAnual,'');
    h+=_econCard('var(--col-irpf)','SS empleado ('+_SS_EMP_PCT+'%)',sal.ssEmpleado,'');
    h+=_econCard('var(--col-irpf)','IRPF ('+sal.irpfPct.toFixed(1)+'%)',sal.irpfRetenido,'');
    h+=_econCard('var(--col-net)','Neto anual',sal.netoAnual,'');
    h+=_econCard('var(--col-net)','Neto mensual (14p)',sal.netoMensual,'');
    h+=_econCard('var(--accent-bright)','Neto mensual (12p)',sal.netoMensual12,'');
    h+='</div>';
    h+='<div style="font-size:.68rem;color:var(--text-dim);padding:6px 12px;border-top:1px solid var(--border);margin-top:4px">';
    h+='SS empleador: '+fc(sal.ssEmpleador)+' ('+_SS_PAT_PCT+'%) &middot; Coste empresa: '+fc(sal.costeEmpresa);
    h+='</div></div>';
  } else {
  /* §2 Resumen Anual / Media Mensual — toggle */
  h+='<div class="sy-section">';
  h+='<div class="sy-section-title" style="display:flex;align-items:center;justify-content:space-between">'+(ECON_RESUMEN_MODE==='anual'?'Resumen Anual':'Media Mensual');
  h+='<div style="display:flex;gap:4px">';
  h+='<button class="fiscal-period-btn'+(ECON_RESUMEN_MODE==='anual'?' active':'')+'" data-erm="anual" style="font-size:.55rem;padding:2px 5px">Anual</button>';
  h+='<button class="fiscal-period-btn'+(ECON_RESUMEN_MODE==='mensual'?' active':'')+'" data-erm="mensual" style="font-size:.55rem;padding:2px 5px">Mensual</button>';
  h+='</div></div>';
  if(ECON_RESUMEN_MODE==='anual'){
    h+='<div class="econ-avg-cards">'+_econCards7(e,cotAnual,declDiff,1,'a\u00f1o completo')+'</div>';
  } else {
    h+='<div class="econ-avg-cards">'+_econCards7(e,cotAnual,declDiff,1/12,'a\u00f1o / 12')+'</div>';
  }
  h+='</div>';
  }

  if(ECON_RATE_MODE==='salary')return h+'</div>';

  /* §4 Estadísticas por hora/día (siempre con columna 8h) */
  var e8h=computeEconEx(ECON_YEAR,{hoursMode:'8h'});
  var hPerH_base=e.totalHours>0?Math.round(e.totBase/e.totalHours*100)/100:0;
  var hPerH_iva=Math.round(hPerH_base*0.21*100)/100;
  var hPerH_irpf=Math.round(hPerH_base*e.irpfPct/100*100)/100;
  var hPerH_net=Math.round((hPerH_base-hPerH_irpf)*100)/100;
  var dPerD_base=e.totalDays>0?Math.round(e.totBase/e.totalDays*100)/100:DAILY_RATE;
  var dPerD_iva=Math.round(dPerD_base*0.21*100)/100;
  var dPerD_irpf=Math.round(dPerD_base*e.irpfPct/100*100)/100;
  var dPerD_net=Math.round((dPerD_base-dPerD_irpf)*100)/100;
  var d8_base=e8h.totalHours>0?Math.round(e8h.totBase/e8h.totalHours*100)/100:0;
  var d8_iva=Math.round(d8_base*0.21*100)/100;
  var d8_irpf=Math.round(d8_base*e.irpfPct/100*100)/100;
  var d8_net=Math.round((d8_base-d8_irpf)*100)/100;
  h+='<div class="sy-section"><div class="sy-section-title">Estad&#237;sticas por hora y d&#237;a</div>';
  h+='<div class="econ-stats-wrap"><table class="econ-stats-table econ-rate-stats"><thead><tr>';
  h+='<th scope="col">Concepto</th><th scope="col">Por hora<small>€/h real</small></th><th scope="col">Por día<small>€/día</small></th><th scope="col">Hora de 8h<small>€/h fija</small></th></tr></thead><tbody>';
  [['Base','col-base',hPerH_base,dPerD_base,d8_base],['IVA','col-iva',hPerH_iva,dPerD_iva,d8_iva],['IRPF','col-irpf',hPerH_irpf,dPerD_irpf,d8_irpf],['Neto','col-net',hPerH_net,dPerD_net,d8_net]].forEach(function(row){
    h+='<tr class="'+row[1]+'"><th scope="row">'+row[0]+'</th>'+row.slice(2).map(function(v){return '<td>'+fcPlain(v)+'</td>';}).join('')+'</tr>';
  });
  h+='</tbody></table></div></div>';

  /* §5 IVA trimestral — sin fila Base */
  h+='<div class="sy-section econ-quarter-section"><div class="sy-section-title">IVA trimestral a Hacienda (mod. 303)</div>';
  h+='<div class="econ-quarter-scroll"><div class="econ-quarter-grid">';
  ['T1','T2','T3','T4'].forEach(function(q,i){
    h+='<div class="econ-qcell"><div class="sy-val-sm">'+fc(e.qCobrado[i])+'</div><div class="sy-lbl">'+q+' Cobrado</div></div>';
  });
  ['T1','T2','T3','T4'].forEach(function(q,i){
    h+='<div class="econ-qcell econ-qcell-iva"><div class="sy-val-sm" style="color:var(--c-orange)">'+fc(e.qIva[i])+'</div><div class="sy-lbl">'+q+' IVA facturado</div></div>';
  });
  ['T1','T2','T3','T4'].forEach(function(q,i){
    h+='<div class="econ-qcell econ-qcell-neto"><div class="sy-val-sm" style="color:var(--c-green)">'+fc(e.qNeto[i])+'</div><div class="sy-lbl">'+q+' Base \u2212 15% IRPF</div></div>';
  });
  h+='</div></div></div>';

  /* §6 Gráfica Base − 15% IRPF mensual */
  h+='<div class="sy-section"><div class="sy-section-title">Base \u2212 15% IRPF mensual</div>';
  h+='<div class="sy-chart">'+econBarChart(e.months.map(function(mo){return mo.neto;}),MN_SHORT,'#34d399')+'</div></div>';

  /* §7 Desglose mensual — 9 columnas con CCSS y Neto Dec. */
  var cotMensual=cotAnual/12;
  h+='<div class="sy-section econ-month-section"><div class="sy-section-title">Desglose Mensual</div>';
  h+='<div class="econ-month-wrap"><table class="econ-month-table"><thead><tr>';
  h+='<th>Mes</th><th>D\u00edas</th><th style="color:var(--c-blue)">Base</th><th style="color:var(--c-orange)">IVA</th><th style="color:var(--c-red)">IRPF</th><th>Ingresado</th>';
  h+='<th style="color:var(--c-green)">Base\u221215%\u00a0IRPF</th>';
  h+='<th style="color:var(--c-green)">Base\u221215%\u00a0IRPF\u2212CCSS</th>';
  h+='<th style="color:var(--accent-bright)">Neto Dec.</th>';
  h+='</tr></thead><tbody>';
  var totD=0;
  e.months.forEach(function(mo){
    totD+=mo.dias;
    var moNetoCCSS=Math.round((mo.neto-cotMensual)*100)/100;
    var moDeclDiff=declDiff/12;
    var moNetoDecl=Math.round((mo.neto-cotMensual-moDeclDiff)*100)/100;
    h+='<tr><td>'+MN_SHORT[mo.m]+'</td><td>'+mo.dias+'d</td>';
    h+='<td class="col-base">'+fc(mo.base)+'</td><td class="col-iva">'+fc(mo.iva)+'</td>';
    h+='<td class="col-irpf">'+fc(mo.irpf)+'</td><td class="col-ingresado">'+fc(mo.cobrado)+'</td>';
    h+='<td class="col-net">'+fc(mo.neto)+'</td>';
    h+='<td class="col-net" style="opacity:.8">'+fc(cotAnual>0?moNetoCCSS:mo.neto)+'</td>';
    h+='<td style="color:var(--accent-bright)">'+fc(cotAnual>0?moNetoDecl:(Math.round((mo.neto-moDeclDiff)*100)/100))+'</td>';
    h+='</tr>';
  });
  var totNetoCCSS=Math.round((e.netoReal-cotAnual)*100)/100;
  var totNetoDecl=Math.round((e.netoReal-cotAnual-declDiff)*100)/100;
  h+='<tr class="econ-tr-total"><td>Total</td><td>'+totD+'d</td>';
  h+='<td class="col-base">'+fc(e.totBase)+'</td><td class="col-iva">'+fc(e.totIva)+'</td>';
  h+='<td class="col-irpf">'+fc(e.totIrpf)+'</td><td class="col-ingresado">'+fc(e.totCobrado)+'</td>';
  h+='<td class="col-net">'+fc(e.netoReal)+'</td>';
  h+='<td class="col-net" style="opacity:.8">'+fc(cotAnual>0?totNetoCCSS:e.netoReal)+'</td>';
  h+='<td style="color:var(--accent-bright)">'+fc(cotAnual>0?totNetoDecl:(Math.round((e.netoReal-declDiff)*100)/100))+'</td>';
  h+='</tr></tbody></table></div></div>';

  return h+'</div>';
}

/* ── renderEconContent — 4 tabs ─────────────────────────────── */
function renderEconContent(){
  /* Load per-year econ config before rendering any tab */
  if(typeof loadEconYear==='function')loadEconYear(ECON_YEAR);
  if(typeof loadGastosYear==='function')loadGastosYear(ECON_YEAR);
  var h=renderNavBar('econ');
  h+='<div class="econ-hdr-sub">';
  h+='<button class="econ-tab-btn'+(ECON_VIEW==='resumen'?' active':'')+'" id="ecTabResumen">Resumen<br>Econ\u00f3mico</button>';
  h+='<button class="econ-tab-btn'+(ECON_VIEW==='dias'?' active':'')+'" id="ecTabDias">Resumen<br>Horas/D\u00edas</button>';
  h+='<button class="econ-tab-btn'+(ECON_VIEW==='gastos'?' active':'')+'" id="ecTabGastos">Gastos<br>y Renta</button>';
  h+='<button class="econ-tab-btn'+(ECON_VIEW==='analisis'?' active':'')+'" id="ecTabAnalisis">Economía<br>Personal</button>';
  h+='</div>';
  h+='<div class="sy-header with-tabs">';
  h+='<button class="econ-gear-btn" id="ecGear">&#9881;</button>';
  h+='<div class="sy-year-nav"><button class="sy-nav" id="ecPrev">&#9664;</button><div class="sy-year">'+ECON_YEAR+'</div><button class="sy-nav" id="ecNext">&#9654;</button></div>';
  h+='<button class="sy-pdf" id="ecPdf">'+renderDocumentIcon()+'PDF</button>';
  h+='</div>';
  h+='<div class="sy-body">';
  if(ECON_VIEW==='resumen'){h+=renderEconResumen();}
  else if(ECON_VIEW==='dias'){h+=renderSummaryWorkBody(ECON_YEAR);}
  else if(ECON_VIEW==='gastos'){h+=typeof renderEconGastos==='function'?renderEconGastos():'';}
  else if(ECON_VIEW==='analisis'){h+=renderEconAnalisis();}
  h+='</div>';
  return h;
}

function openEcon(){
  ECON_TARIFF_OPEN=false;
  NAV_BACK=null;
  ECON_YEAR=CY;
  if(typeof loadFiscal==='function')loadFiscal();
  if(typeof loadGastos==='function')loadGastos();
  if(typeof loadIngresos==='function')loadIngresos();
  if(typeof loadDesgrav==='function')loadDesgrav();
  if(typeof loadDespacho==='function')loadDespacho();
  if(typeof loadCompras==='function')loadCompras();
  if(typeof loadEconComp==='function')loadEconComp();
  if(typeof loadGastosToggles==='function')loadGastosToggles();
  var ov=document.getElementById('econOverlay');
  document.getElementById('econContent').innerHTML=renderEconContent();
  ov.style.display='flex';
  requestAnimationFrame(function(){requestAnimationFrame(function(){ov.classList.add('open');bindEconEvents();});});
}
function closeEcon(){
  var ov=document.getElementById('econOverlay');
  ov.classList.remove('open');
  setTimeout(function(){ov.style.display='none';},320);
}
function reRenderEcon(resetScroll){
  /* resetScroll=true al cambiar de pestaña: la nueva pestaña empieza arriba.
     En acciones dentro de la misma pestaña se conserva la posición. */
  var body=document.querySelector('#econOverlay .sy-body');
  var scrollTop=(body&&!resetScroll)?body.scrollTop:0;
  document.getElementById('econContent').innerHTML=renderEconContent();
  bindEconEvents();
  var body2=document.querySelector('#econOverlay .sy-body');
  if(body2)body2.scrollTop=scrollTop;
}

/* ── bindEconEvents ─────────────────────────────────────────── */
function bindEconEvents(){
  bindNavBar('econ',closeEcon);
  // Tabs
  document.getElementById('ecTabResumen').addEventListener('click',function(){ECON_VIEW='resumen';reRenderEcon(true);});
  document.getElementById('ecTabDias').addEventListener('click',function(){ECON_VIEW='dias';reRenderEcon(true);});
  document.getElementById('ecTabGastos').addEventListener('click',function(){ECON_VIEW='gastos';reRenderEcon(true);});
  document.getElementById('ecTabAnalisis').addEventListener('click',function(){ECON_VIEW='analisis';reRenderEcon(true);});
  var gearBtn=document.getElementById('ecGear');
  if(gearBtn)gearBtn.addEventListener('click',function(){
    NAV_BACK=function(){closeEcon();openEcon();};openFiscal();
  });
  document.getElementById('ecPrev').addEventListener('click',function(){ECON_YEAR--;reRenderEcon();});
  document.getElementById('ecNext').addEventListener('click',function(){ECON_YEAR++;reRenderEcon();});
  document.getElementById('ecPdf').addEventListener('click',function(){
    document.body.classList.add('print-econ');window.print();document.body.classList.remove('print-econ');
  });
  if(ECON_VIEW==='resumen')bindEconResumenEvents();
  else if(ECON_VIEW==='dias')bindSummaryWorkBodyEvents(reRenderEcon);
  else if(ECON_VIEW==='gastos'&&typeof bindEconGastosEvents==='function')bindEconGastosEvents();
  else if(ECON_VIEW==='analisis')bindEconAnalisisEvents();
  setTimeout(function(){
    var qs=document.querySelector('.econ-quarter-section');
    var ms=document.querySelector('.econ-month-section');
    if(qs&&ms)ms.style.maxWidth=qs.offsetWidth+'px';
  },60);
  /* Swipe: cambiar entre pestañas de la ventana económica */
  var _econTabOrder=['resumen','dias','gastos','analisis'];
  var _econTabIds={resumen:'ecTabResumen',dias:'ecTabDias',gastos:'ecTabGastos',analisis:'ecTabAnalisis'};
  addSwipe(document.getElementById('econOverlay'),function(){
    var i=_econTabOrder.indexOf(ECON_VIEW);
    if(i>=0&&i<_econTabOrder.length-1){var b=document.getElementById(_econTabIds[_econTabOrder[i+1]]);if(b)b.click();}
  },function(){
    var i=_econTabOrder.indexOf(ECON_VIEW);
    if(i>0){var b=document.getElementById(_econTabIds[_econTabOrder[i-1]]);if(b)b.click();}
  });
}


function bindEconResumenEvents(){
  var tariff=document.getElementById('ecTariffDetails');
  if(tariff)tariff.addEventListener('toggle',function(){ECON_TARIFF_OPEN=this.open;});
  /* Modo Autónomo / Nómina */
  var modeF=document.getElementById('ecModeFreelance');
  var modeS=document.getElementById('ecModeSalary');
  if(modeF)modeF.addEventListener('click',function(){if(ECON_RATE_MODE==='salary'){ECON_RATE_MODE='daily';if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);reRenderEcon();}});
  if(modeS)modeS.addEventListener('click',function(){if(ECON_RATE_MODE!=='salary'){ECON_RATE_MODE='salary';if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);reRenderEcon();}});

  var ecChkFest=document.getElementById('ecExclFestChk');
  var ecChkVac=document.getElementById('ecExclVacChk');
  if(ecChkFest)ecChkFest.addEventListener('change',function(){EXCL_FEST=this.checked;if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);else save();reRenderEcon();});
  if(ecChkVac)ecChkVac.addEventListener('change',function(){EXCL_VAC=this.checked;if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);else save();reRenderEcon();});
  // Calcular button
  var calcBtn=document.getElementById('ecCalcular');
  if(calcBtn)calcBtn.addEventListener('click',function(){
    if(ECON_RATE_MODE==='salary'){
      var salEl=document.getElementById('rateSalaryInput');
      var salRaw=(salEl?salEl.value:'').replace(/\./g,'');
      window._ECON_SALARY=parseFloat(salRaw)||0;
      if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);
      else save();
      reRenderEcon();return;
    }
    var s=computeYearlySummary(ECON_YEAR);
    var avgH=s.avgHDay||8;
    if(!ECON_MULTI_RATE){
      /* Single rate — read €/día and €/hora */
      var dayEl=document.getElementById('rateDay');
      var hourEl=document.getElementById('rateHour');
      var dayV=parseFloat(dayEl?dayEl.value:'');
      var hourV=parseFloat(hourEl?hourEl.value:'');
      var curHourly=Math.round(DAILY_RATE/avgH*100)/100;
      if(hourEl&&Math.abs(hourV-curHourly)>0.005){
        ECON_RATE_MODE='hourly';
        DAILY_RATE=Math.round(hourV*avgH);
      } else if(dayEl&&dayV>0){
        ECON_RATE_MODE='daily';
        DAILY_RATE=Math.round(dayV);
      }
    } else {
      /* Multi rate — read each period's €/día or €/hora */
      _ensureDatePeriods(ECON_YEAR);
      for(var pi=0;pi<ECON_RATE_PERIODS.length;pi++){
        var pfx='mr'+pi;
        var dEl=document.getElementById('rateDay'+pfx);
        var hEl=document.getElementById('rateHour'+pfx);
        var dV=parseFloat(dEl?dEl.value:'');
        var hV=parseFloat(hEl?hEl.value:'');
        var pRate=ECON_RATE_PERIODS[pi].rate||DAILY_RATE;
        var curPH=Math.round(pRate/avgH*100)/100;
        if(hEl&&Math.abs(hV-curPH)>0.005){
          ECON_RATE_PERIODS[pi].rate=Math.round(hV*avgH);
          ECON_RATE_PERIODS[pi].rateMode='hourly';
        } else if(dEl&&dV>0){
          ECON_RATE_PERIODS[pi].rate=Math.round(dV);
          ECON_RATE_PERIODS[pi].rateMode='daily';
        }
      }
      /* Also update DAILY_RATE from first period for fallback */
      if(ECON_RATE_PERIODS.length>0&&ECON_RATE_PERIODS[0].rate>0){
        DAILY_RATE=ECON_RATE_PERIODS[0].rate;
      }
    }
    if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);
    else save();
    reRenderEcon();
  });
  /* Focus on rate inputs: toggle primary/derived styling */
  document.querySelectorAll('.econ-mr-rate').forEach(function(inp){
    inp.addEventListener('focus',function(){
      var pfx=this.dataset.pfx||'';
      var rtype=this.dataset.rtype;
      var dayF=document.getElementById('rateDay'+pfx);
      var hourF=document.getElementById('rateHour'+pfx);
      if(dayF){dayF.parentElement.className='econ-rate-field'+(rtype==='daily'?' primary':' derived');}
      if(hourF){hourF.parentElement.className='econ-rate-field'+(rtype==='hourly'?' primary':' derived');}
    });
  });
  /* Salary input: thousands separator */
  var salInput=document.getElementById('rateSalaryInput');
  if(salInput)salInput.addEventListener('input',function(){
    var raw=this.value.replace(/[^\d]/g,'');
    if(!raw){this.value='';return;}
    var n=parseInt(raw,10);
    if(isNaN(n)){this.value='';return;}
    this.value=n>999?String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.'):String(n);
  });
  /* Multi-rate toggle */
  var mrSingle=document.getElementById('ecRateSingle');
  var mrMulti=document.getElementById('ecRateMulti');
  if(mrSingle)mrSingle.addEventListener('click',function(){if(ECON_MULTI_RATE){ECON_MULTI_RATE=false;if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);else save();reRenderEcon();}});
  if(mrMulti)mrMulti.addEventListener('click',function(){
    if(!ECON_MULTI_RATE){
      ECON_MULTI_RATE=true;
      _ensureDatePeriods(ECON_YEAR);
      if(ECON_RATE_PERIODS.length===1&&(!ECON_RATE_PERIODS[0].rate||ECON_RATE_PERIODS[0].rate===0)){
        ECON_RATE_PERIODS[0].rate=DAILY_RATE;
      }
      if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);else save();
      reRenderEcon();
    }
  });
  /* Multi-rate period controls (date-based) */
  if(ECON_MULTI_RATE){
    /* Date pickers for period start dates */
    document.querySelectorAll('.econ-mr-date').forEach(function(inp){
      inp.addEventListener('change',function(){
        var i=parseInt(this.dataset.mri,10);
        if(ECON_RATE_PERIODS[i]){
          ECON_RATE_PERIODS[i].startDate=this.value;
          if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);else save();
          reRenderEcon();
        }
      });
    });
    /* Delete period */
    document.querySelectorAll('.econ-multi-rate-del').forEach(function(btn){
      btn.addEventListener('click',function(){
        var i=parseInt(this.dataset.mrdel,10);
        ECON_RATE_PERIODS.splice(i,1);
        if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);else save();
        reRenderEcon();
      });
    });
    /* Add period */
    var addPeriodBtn=document.getElementById('ecRateAddPeriod');
    if(addPeriodBtn)addPeriodBtn.addEventListener('click',function(){
      _ensureDatePeriods(ECON_YEAR);
      var lastP=ECON_RATE_PERIODS[ECON_RATE_PERIODS.length-1];
      /* Default: start on Jul 1 if only 1 period, else the month after last start */
      var newStart;
      if(ECON_RATE_PERIODS.length===1){
        newStart=ECON_YEAR+'-07-01';
      } else {
        var lm=parseInt(lastP.startDate.slice(5,7),10);
        var nm=Math.min(lm+1,12);
        newStart=ECON_YEAR+'-'+String(nm).padStart(2,'0')+'-01';
      }
      ECON_RATE_PERIODS.push({startDate:newStart,rate:DAILY_RATE,rateMode:'daily'});
      if(typeof saveEconYear==='function')saveEconYear(ECON_YEAR);else save();
      reRenderEcon();
    });
  }
  /* Resumen mode: anual/mensual toggle */
  document.querySelectorAll('[data-erm]').forEach(function(btn){
    btn.addEventListener('click',function(){ECON_RESUMEN_MODE=btn.dataset.erm;reRenderEcon();});
  });
}

/* ============================================================
   ESTUDIO CAMBIO — Ventana independiente
   ============================================================ */
