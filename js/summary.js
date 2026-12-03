/* ============================================================
   SUMMARY — Resumen anual + Puentes
   ============================================================ */

var FEST_REQUIRED=12;
var VAC_STORAGE_KEY='excelia-vac-days';
var VAC_ENTITLEMENT=(function(){
  try{var v=appStorage.getItem(VAC_STORAGE_KEY);if(v)return parseInt(v,10);}catch(e){}
  return 23;
})();
var SUMMARY_YEAR=new Date().getFullYear();
var SY_EXCL_PAST=true;
var SY_PUENTES_LIBRES=false;
var SUMMARY_TAB='work'; // 'work' | 'puentes' | 'time-off'

var VAC_YEAR_KEY='excelia-vac-years';
var VAC_BY_YEAR=(function(){try{return JSON.parse(appStorage.getItem(VAC_YEAR_KEY)||'{}');}catch(e){return {};}})();
function vacEntitlementForYear(year){
  return Object.prototype.hasOwnProperty.call(VAC_BY_YEAR,String(year))?VAC_BY_YEAR[String(year)]:VAC_ENTITLEMENT;
}
function saveVacEntitlement(n,year){
  if(!Number.isInteger(n)||n<1||n>60)return;
  var next=Object.assign({},VAC_BY_YEAR);next[String(year)]=n;
  appStorage.setItem(VAC_YEAR_KEY,JSON.stringify(next));VAC_BY_YEAR=next;
}

function fhY(h){return h===0?'0h':fh(h);}
function fdY(d){return d+'d';}

function computeYearlySummary(year){
  var today=new Date(); today.setHours(0,0,0,0);
  var worked=0,toWork=0,hoursWorked=0,hoursToWork=0;
  var lvPast=0,lvFuture=0;
  var vacTaken=0,vacFuture=0,festTaken=0,festFuture=0,ausTaken=0,ausFuture=0;
  var mHours=new Array(12).fill(0),mDays=new Array(12).fill(0);
  var mHoursP=new Array(12).fill(0),mDaysP=new Array(12).fill(0);
  var d65P=0,d65F=0,d7P=0,d7F=0,d8P=0,d8F=0,d9P=0,d9F=0;
  var d=new Date(year,0,1);
  while(d.getFullYear()===year){
    var w=d.getDay();
    if(w>=1&&w<=5){
      var past=d<=today,m=d.getMonth();
      var t=dayT(d),h=dayH(d),eh=defH(d);
      if(past){
        lvPast++;
        if(t==='normal'){
          worked++;hoursWorked+=h;mHours[m]+=h;mDays[m]++;
          if(h===6.5)d65P++;else if(h===7)d7P++;else if(h===8)d8P++;else if(h===9)d9P++;
        } else if(t==='vacaciones'){
          vacTaken++;
          if(!EXCL_VAC){var h2=defH(d);worked++;hoursWorked+=h2;mHours[m]+=h2;mDays[m]++;if(h2===6.5)d65P++;else if(h2===7)d7P++;else if(h2===8)d8P++;else if(h2===9)d9P++;}
        } else if(t==='festivo'){
          festTaken++;
          if(!EXCL_FEST){var h2=defH(d);worked++;hoursWorked+=h2;mHours[m]+=h2;mDays[m]++;if(h2===6.5)d65P++;else if(h2===7)d7P++;else if(h2===8)d8P++;else if(h2===9)d9P++;}
        } else if(t==='ausencia')ausTaken++;
      } else {
        lvFuture++;
        if(t==='normal'){
          /* dayH respeta las horas personalizadas (ST[k].hours), igual que la home */
          var fh2=dayH(d);
          toWork++;hoursToWork+=fh2;mHoursP[m]+=fh2;mDaysP[m]++;
          if(w===5)d65F++;
          else{if(fh2===7)d7F++;else if(fh2===8)d8F++;else d9F++;}
        } else if(t==='vacaciones'){
          vacFuture++;
          if(!EXCL_VAC){toWork++;hoursToWork+=eh;mHoursP[m]+=eh;mDaysP[m]++;if(w===5)d65F++;else{var gh2=getMonthH(d.getFullYear(),m,d.getDate());if(gh2===7)d7F++;else if(gh2===8)d8F++;else d9F++;}}
        } else if(t==='festivo'){
          festFuture++;
          if(!EXCL_FEST){toWork++;hoursToWork+=eh;mHoursP[m]+=eh;mDaysP[m]++;if(w===5)d65F++;else{var gh2=getMonthH(d.getFullYear(),m,d.getDate());if(gh2===7)d7F++;else if(gh2===8)d8F++;else d9F++;}}
        } else if(t==='ausencia')ausFuture++;
      }
    }
    d.setDate(d.getDate()+1);
  }
  var lvTotal=lvPast+lvFuture;
  var vacTotal=vacTaken+vacFuture,vacPend=Math.max(0,vacEntitlementForYear(year)-vacTotal);
  var hoursTotal=Math.round((hoursWorked+hoursToWork)*10)/10;
  var maxMh=0,minMh=Infinity,maxMhi=0,minMhi=0;
  for(var i=0;i<12;i++){var tot=mHours[i]+mHoursP[i];if(tot>maxMh){maxMh=tot;maxMhi=i;}if((mDays[i]+mDaysP[i])>0&&tot<minMh){minMh=tot;minMhi=i;}}
  if(minMh===Infinity)minMh=0;
  var maxMd=0,minMd=Infinity,maxMdi=0,minMdi=0;
  for(var i=0;i<12;i++){var td=mDays[i]+mDaysP[i];if(td>maxMd){maxMd=td;maxMdi=i;}if(td>0&&td<minMd){minMd=td;minMdi=i;}}
  if(minMd===Infinity)minMd=0;
  var wTotal=worked+toWork;
  var avgHDay=wTotal>0?Math.round((hoursWorked+hoursToWork)/wTotal*10)/10:0;
  var actMths=0;for(var i=0;i<12;i++){if(mDays[i]+mDaysP[i]>0)actMths++;}
  var avgHMonth=actMths>0?Math.round(hoursTotal/actMths):0;
  var avgDMonth=actMths>0?Math.round((worked+toWork)/actMths*10)/10:0;
  return{worked:worked,toWork:toWork,workedTotal:worked+toWork,
    lvPast:lvPast,lvFuture:lvFuture,lvTotal:lvTotal,
    vacTaken:vacTaken,vacFuture:vacFuture,vacTotal:vacTotal,vacPend:vacPend,
    festTaken:festTaken,festFuture:festFuture,festTotal:festTaken+festFuture,
    ausTaken:ausTaken,ausFuture:ausFuture,ausTotal:ausTaken+ausFuture,
    hoursWorked:Math.round(hoursWorked*10)/10,
    hoursToWork:Math.round(hoursToWork*10)/10,
    hoursTotal:hoursTotal,
    maxMh:maxMh,maxMhi:maxMhi,minMh:minMh,minMhi:minMhi,
    maxMd:maxMd,maxMdi:maxMdi,minMd:minMd,minMdi:minMdi,
    avgHDay:avgHDay,avgHMonth:avgHMonth,avgDMonth:avgDMonth,
    d65P:d65P,d65F:d65F,d7P:d7P,d7F:d7F,d8P:d8P,d8F:d8F,d9P:d9P,d9F:d9F,
    mHours:mHours,mDays:mDays,mHoursP:mHoursP,mDaysP:mDaysP};
}

function barChart3(dataW,dataP,labels,colorBase,cm){
  var W=320,H=100,PB=20,PT=18,n=12;
  var combined=dataW.map(function(w,i){return w+dataP[i];});
  var maxV=Math.max.apply(null,combined)||1;
  var bw=Math.floor((W-n*2)/n),gap=2;
  var svg='<svg viewBox="0 0 '+W+' '+(H+PB)+'" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto">';
  for(var i=0;i<n;i++){
    var x=i*(bw+gap);
    var total=dataW[i]+dataP[i];
    var hw=total>0?Math.max(2,Math.round((dataW[i]/maxV)*(H-PT))):0;
    var hp=total>0?Math.max(dataP[i]>0?2:0,Math.round((dataP[i]/maxV)*(H-PT))):0;
    var totalH=hw+hp;
    if(i<cm||(cm===-1&&dataW[i]>0)){
      if(totalH>0)svg+='<rect x="'+x+'" y="'+(H-totalH)+'" width="'+bw+'" height="'+totalH+'" rx="2" fill="'+colorBase+'" opacity=".45"/>';
    } else if(i===cm){
      if(hp>0)svg+='<rect x="'+x+'" y="'+(H-hw-hp)+'" width="'+bw+'" height="'+hp+'" rx="2" fill="'+colorBase+'" opacity=".25"/>';
      if(hw>0)svg+='<rect x="'+x+'" y="'+(H-hw)+'" width="'+bw+'" height="'+hw+'" rx="2" fill="'+colorBase+'" opacity="1"/>';
    } else {
      if(hp>0)svg+='<rect x="'+x+'" y="'+(H-hp)+'" width="'+bw+'" height="'+hp+'" rx="2" fill="'+colorBase+'" opacity=".25"/>';
    }
    if(total>0){svg+='<text x="'+(x+bw/2)+'" y="'+(H-totalH-3)+'" text-anchor="middle" font-size="7" fill="#8888a0">'+total+'</text>';}
    svg+='<text x="'+(x+bw/2)+'" y="'+(H+PB-2)+'" text-anchor="middle" font-size="7" fill="#5a5a70">'+labels[i]+'</text>';
  }
  svg+='</svg>';
  return svg;
}

function computePuentes(year){
  var festivosList=[],vacacionesList=[],ausList=[];
  var d=new Date(year,0,1);
  while(d.getFullYear()===year){
    var t=dayT(d);
    if(t==='festivo')festivosList.push(new Date(d));
    if(t==='vacaciones')vacacionesList.push(new Date(d));
    if(t==='ausencia')ausList.push(new Date(d));
    d.setDate(d.getDate()+1);
  }
  function isNWD(dt){var w=dt.getDay();return w===0||w===6||dayT(dt)==='festivo'||dayT(dt)==='vacaciones';}
  function typeOf(dt){var w=dt.getDay();if(w===0||w===6)return 'weekend';return dayT(dt);}
  var scan=new Date(year,0,1); scan.setDate(scan.getDate()-7);
  var scanEnd=new Date(year,11,31); scanEnd.setDate(scanEnd.getDate()+7);
  var sequences=[],inSeq=false,seqDays=[];
  while(scan<=scanEnd){
    if(isNWD(scan)){
      if(!inSeq){inSeq=true;seqDays=[];}
      seqDays.push({date:new Date(scan),type:typeOf(scan)});
    } else {
      if(inSeq){
        if(seqDays.length>=3){
          var hasSpecial=seqDays.some(function(x){return x.type==='festivo'||x.type==='vacaciones';});
          var inYear=seqDays.some(function(x){return x.date.getFullYear()===year;});
          if(hasSpecial&&inYear)sequences.push(seqDays.slice());
        }
        inSeq=false;seqDays=[];
      }
    }
    scan.setDate(scan.getDate()+1);
  }
  if(inSeq&&seqDays.length>=3){
    var hasSpecial=seqDays.some(function(x){return x.type==='festivo'||x.type==='vacaciones';});
    if(hasSpecial)sequences.push(seqDays.slice());
  }
  var puenteKeys={};
  sequences.forEach(function(seq){seq.forEach(function(x){puenteKeys[dk(x.date)]=true;});});
  var festivosSueltos=festivosList.filter(function(fdate){return !puenteKeys[dk(fdate)];});
  var vacSueltos=vacacionesList.filter(function(vd){return !puenteKeys[dk(vd)];});
  return{festivosList:festivosList,vacacionesList:vacacionesList,ausList:ausList,
    puentes:sequences,festivosSueltos:festivosSueltos,vacSueltos:vacSueltos};
}

/* ── Standalone body renderers (used by economics & events overlays) ── */
/* Días por día de la semana (v602): de cada lunes…viernes del año, cuántos se trabajan
   (pasados y por trabajar) y cuántos caen en vacaciones, festivos o bajas. Festivos y
   vacaciones cuentan como trabajados si no están quitados, igual que el resto de la pestaña. */
function computeSummaryWeekdays(year){
  var today=new Date();today.setHours(0,0,0,0);
  var rows=[0,1,2,3,4].map(function(){return {past:0,fut:0,vac:0,fest:0,aus:0,total:0};});
  for(var d=new Date(year,0,1);d.getFullYear()===year;d.setDate(d.getDate()+1)){
    var w=d.getDay();if(w<1||w>5)continue;
    var r=rows[w-1],t=dayT(d);r.total++;
    if(t==='vacaciones')r.vac++;else if(t==='festivo')r.fest++;else if(t==='ausencia')r.aus++;
    else if(dayH(d)>0){if(d<=today)r.past++;else r.fut++;}
  }
  rows.forEach(function(r){r.count=r.past+r.fut+(EXCL_FEST?0:r.fest)+(EXCL_VAC?0:r.vac);});
  return rows;
}
function renderSummaryWeekdays(year,title){
  var rows=computeSummaryWeekdays(year),names=['Lunes','Martes','Miércoles','Jueves','Viernes'];
  var max=Math.max.apply(null,rows.map(function(r){return r.total;}))||1;
  function seg(n,cls){return n?'<i class="sy-wd-seg '+cls+'" style="flex:'+n+'"></i>':'';}
  var most=0,least=0;rows.forEach(function(r,i){if(r.count>rows[most].count)most=i;if(r.count<rows[least].count)least=i;});
  var free=rows[0].vac+rows[0].fest+rows[4].vac+rows[4].fest;
  var h='<div class="sy-section sy-weekdays"><div class="sy-section-title">'+title+' por día de la semana</div>';
  h+='<div class="sy-wd-legend"><span><i class="sy-wd-past"></i>Trabajados</span><span><i class="sy-wd-fut"></i>Por trabajar</span><span><i class="sy-wd-vac"></i>Vacaciones</span><span><i class="sy-wd-fest"></i>Festivos</span>'+(rows.some(function(r){return r.aus;})?'<span><i class="sy-wd-aus"></i>Bajas</span>':'')+'</div>';
  rows.forEach(function(r,i){
    h+='<div class="sy-wd-row"><span class="sy-wd-name">'+names[i]+'</span><span class="sy-wd-bar" style="width:'+(r.total/max*100)+'%">'
      +seg(r.past,'sy-wd-past')+seg(r.fut,'sy-wd-fut')+seg(r.vac,'sy-wd-vac')+seg(r.fest,'sy-wd-fest')+seg(r.aus,'sy-wd-aus')
      +'</span><span class="sy-wd-num"><b>'+r.count+'</b><small>de '+r.total+'</small></span></div>';
  });
  h+='<div class="sy-cards3" style="margin-top:10px">';
  h+='<div class="sy-card"><div class="sy-val-sm">'+names[most]+'</div><div class="sy-lbl">El que más<br>trabajas</div></div>';
  h+='<div class="sy-card"><div class="sy-val-sm">'+names[least]+'</div><div class="sy-lbl">El que menos<br>trabajas</div></div>';
  h+='<div class="sy-card"><div class="sy-val-sm">'+free+'</div><div class="sy-lbl">Libres en<br>lunes o viernes</div></div>';
  return h+'</div></div>';
}
function renderSummaryWorkBody(year){
  var s=computeYearlySummary(year);
  var festPend=Math.max(0,FEST_REQUIRED-s.festTotal);
  var cm=year===new Date().getFullYear()?new Date().getMonth():-1;
  var hTitleParts=['Horas trabajadas'];
  if(!EXCL_FEST)hTitleParts.push('festivos');
  if(!EXCL_VAC)hTitleParts.push('vacaciones');
  var htTitle=hTitleParts.join(' + ');
  var dTitleParts=['D\u00edas trabajados'];
  if(!EXCL_FEST)dTitleParts.push('festivos');
  if(!EXCL_VAC)dTitleParts.push('vacaciones');
  var dtTitle=dTitleParts.join(' + ');
  var h='';
    // ── Horas / Días Trabajados ──

    // Dias L-V
    h+='<div class="sy-section"><div class="sy-section-title">L\u2013V Totales</div><div class="sy-cards3">';
    h+='<div class="sy-card sy-period-past"><div class="sy-val">'+fdY(s.lvPast)+'</div><div class="sy-lbl">Pasados</div></div>';
    h+='<div class="sy-card sy-period-future"><div class="sy-val">'+fdY(s.lvFuture)+'</div><div class="sy-lbl">Futuros</div></div>';
    h+='<div class="sy-card sy-period-total"><div class="sy-val">'+fdY(s.lvTotal)+'</div><div class="sy-lbl">Totales</div></div>';
    h+='</div></div>';

    // Ausencias
    h+='<div class="sy-section"><div class="sy-section-title">Ausencias</div>';
    h+='<div class="vac-config-row">';
    h+='<span class="vac-config-label">D\u00edas de vacaciones anuales</span>';
    h+='<input class="vac-config-input" id="vacInput" data-year="'+year+'" type="number" min="1" max="60" value="'+vacEntitlementForYear(year)+'">';
    h+='</div>';
    h+='<table class="sy-table"><thead><tr><th class="sy-td-lbl">Tipo</th><th>Pasados</th><th>Futuros</th><th>Total</th><th>Quedan</th></tr></thead><tbody>';
    h+='<tr><td class="sy-td-lbl">Vacaciones</td><td>'+s.vacTaken+'</td><td>'+s.vacFuture+'</td><td>'+s.vacTotal+'</td><td>'+(s.vacPend>0?s.vacPend:'&#10003;')+'</td></tr>';
    h+='<tr><td class="sy-td-lbl">Festivos</td><td>'+s.festTaken+'</td><td>'+s.festFuture+'</td><td>'+s.festTotal+'</td>';
    h+='<td>'+(festPend>0?festPend:'&#10003;')+'</td></tr>';
    h+='<tr><td class="sy-td-lbl">Bajas</td><td>'+s.ausTaken+'</td><td>'+s.ausFuture+'</td><td>'+s.ausTotal+'</td><td>&#8212;</td></tr>';
    h+='<tr class="sy-tr-total"><td class="sy-td-lbl">Total</td><td>'+(s.vacTaken+s.festTaken+s.ausTaken)+'</td><td>'+(s.vacFuture+s.festFuture+s.ausFuture)+'</td><td>'+(s.vacTotal+s.festTotal+s.ausTotal)+'</td><td></td></tr>';
    h+='</tbody></table>';
    if(s.vacPend>0){h+='<div class="sy-note warn">Quedan '+s.vacPend+' d\u00eda'+(s.vacPend===1?'':'s')+' de vacaciones por planificar.</div>';}
    if(festPend>0){h+='<div class="sy-note warn-fest">Faltan '+festPend+' d\u00eda'+(festPend===1?'':'s')+' festivos por marcar (en Espa\u00f1a: '+FEST_REQUIRED+' d\u00edas/a\u00f1o).</div>';}
    h+='</div>';

    // Checkboxes quitar festivos/vacaciones (justo encima de Días trabajados)
    h+='<div class="excl-row">';
    h+='<label class="excl-item" style="color:var(--festivo)"><input type="checkbox" class="excl-chk" id="syExclFestChk" style="--chk:var(--festivo)"'+(EXCL_FEST?' checked':'')+'>&#160;Quitar festivos</label>';
    h+='<label class="excl-item" style="color:var(--vacaciones)"><input type="checkbox" class="excl-chk" id="syExclVacChk" style="--chk:var(--vacaciones)"'+(EXCL_VAC?' checked':'')+'>&#160;Quitar vacaciones</label>';
    h+='</div>';

    // Dias trabajados (table)
    h+='<div class="sy-section"><div class="sy-section-title">'+dtTitle+'</div>';
    h+='<table class="sy-table"><thead><tr><th class="sy-td-lbl">Jornada</th><th>Pasados</th><th>Futuros</th><th>Total</th></tr></thead><tbody>';
    h+='<tr><td class="sy-td-lbl">6,5h (Viernes)</td><td>'+s.d65P+'</td><td>'+s.d65F+'</td><td>'+(s.d65P+s.d65F)+'</td></tr>';
    h+='<tr><td class="sy-td-lbl">7h</td><td>'+s.d7P+'</td><td>'+s.d7F+'</td><td>'+(s.d7P+s.d7F)+'</td></tr>';
    h+='<tr><td class="sy-td-lbl">8h</td><td>'+s.d8P+'</td><td>'+s.d8F+'</td><td>'+(s.d8P+s.d8F)+'</td></tr>';
    h+='<tr><td class="sy-td-lbl">9h</td><td>'+s.d9P+'</td><td>'+s.d9F+'</td><td>'+(s.d9P+s.d9F)+'</td></tr>';
    h+='<tr class="sy-tr-total"><td class="sy-td-lbl">Total</td><td>'+s.worked+'</td><td>'+s.toWork+'</td><td>'+s.workedTotal+'</td></tr>';
    h+='</tbody></table></div>';

    // Dias trabajados (bars)
    h+='<div class="sy-section"><div class="sy-section-title">'+dtTitle+'</div><div class="sy-cards3">';
    h+='<div class="sy-card sy-period-past"><div class="sy-val">'+fdY(s.worked)+'</div><div class="sy-lbl">Trabajados</div></div>';
    h+='<div class="sy-card sy-period-future"><div class="sy-val">'+fdY(s.toWork)+'</div><div class="sy-lbl">Por trabajar</div></div>';
    h+='<div class="sy-card sy-period-total"><div class="sy-val">'+fdY(s.workedTotal)+'</div><div class="sy-lbl">Totales</div></div>';
    h+='</div><div class="sy-cards3" style="margin-top:8px">';
    h+='<div class="sy-card"><div class="sy-val-sm">'+fdY(s.maxMd)+'</div><div class="sy-lbl">M\u00e1x./mes<br>'+MN_SHORT[s.maxMdi]+'</div></div>';
    h+='<div class="sy-card"><div class="sy-val-sm">'+fdY(s.minMd)+'</div><div class="sy-lbl">M\u00edn./mes<br>'+MN_SHORT[s.minMdi]+'</div></div>';
    h+='<div class="sy-card"><div class="sy-val-sm">'+(s.avgDMonth%1===0?s.avgDMonth:s.avgDMonth.toFixed(1).replace('.',','))+'d</div><div class="sy-lbl">Media/mes</div></div>';
    h+='</div>';
    h+='<div class="sy-chart">'+barChart3(s.mDays,s.mDaysP,MN_SHORT,'#34d399',cm)+'</div>';
    h+='</div>';
    h+=renderSummaryWeekdays(year,dtTitle);

    // Horas trabajadas (al final)
    h+='<div class="sy-section"><div class="sy-section-title">'+htTitle+'</div><div class="sy-cards3">';
    h+='<div class="sy-card sy-period-past"><div class="sy-val">'+fhY(s.hoursWorked)+'</div><div class="sy-lbl">Trabajadas</div></div>';
    h+='<div class="sy-card sy-period-future"><div class="sy-val">'+fhY(s.hoursToWork)+'</div><div class="sy-lbl">Por trabajar</div></div>';
    h+='<div class="sy-card sy-period-total"><div class="sy-val">'+fhY(s.hoursTotal)+'</div><div class="sy-lbl">Totales</div></div>';
    h+='</div><div class="sy-cards4" style="margin-top:8px">';
    h+='<div class="sy-card"><div class="sy-val-sm">'+fhY(s.maxMh)+'</div><div class="sy-lbl">M\u00e1x./mes<br>'+MN_SHORT[s.maxMhi]+'</div></div>';
    h+='<div class="sy-card"><div class="sy-val-sm">'+fhY(s.minMh)+'</div><div class="sy-lbl">M\u00edn./mes<br>'+MN_SHORT[s.minMhi]+'</div></div>';
    (function(){var totMin=Math.round(s.avgHDay*60);var avgHH=Math.floor(totMin/60);var avgHM=totMin%60;var sub=avgHM>0?'<div class="sy-sublbl">'+avgHH+'h '+avgHM+'min</div>':'';h+='<div class="sy-card"><div class="sy-val-sm">'+fhY(s.avgHDay)+'</div>'+sub+'<div class="sy-lbl">Media/d\u00eda</div></div>';})();
    h+='<div class="sy-card"><div class="sy-val-sm">'+fhY(s.avgHMonth)+'</div><div class="sy-lbl">Media/mes</div></div>';
    h+='</div>';
    h+='<div class="sy-chart">'+barChart3(s.mHours,s.mHoursP,MN_SHORT,'#6c8cff',cm)+'</div>';
    h+='</div>';

    // ── Comparación con español medio (1760h/año) ──
    var SPAIN_AVG=1760;
    var extraH=Math.round((s.hoursTotal-SPAIN_AVG)*10)/10;
    var extraDays=s.avgHDay>0?Math.round((extraH/s.avgHDay)*10)/10:0;
    var extraPct=Math.round((extraH/SPAIN_AVG)*1000)/10;
    var extraHMonth=Math.round((extraH/12)*10)/10;
    var fmtSigned=function(n,suf){var sign=n>0?'+':'';return sign+(n%1===0?String(n):n.toFixed(1).replace('.',','))+suf;};
    var sign=extraH>0?'over':extraH<0?'under':'eq';
    h+='<div class="sy-section"><div class="sy-section-title">Comparación con español medio (1760 h/año)</div>';
    h+='<div class="sy-spain-note">Total previsto del año: <b>'+fhY(s.hoursTotal)+'</b> · Referencia: <b>1760 h</b></div>';
    h+='<div class="sy-cards4 sy-spain-cards sy-spain-'+sign+'">';
    h+='<div class="sy-card"><div class="sy-val-sm">'+fmtSigned(extraH,'h')+'</div><div class="sy-lbl">Horas extra<br>al año</div></div>';
    h+='<div class="sy-card"><div class="sy-val-sm">'+fmtSigned(extraDays,'d')+'</div><div class="sy-lbl">Días extra<br>equivalentes</div></div>';
    h+='<div class="sy-card"><div class="sy-val-sm">'+fmtSigned(extraPct,'%')+'</div><div class="sy-lbl">vs media<br>española</div></div>';
    h+='<div class="sy-card"><div class="sy-val-sm">'+fmtSigned(extraHMonth,'h')+'</div><div class="sy-lbl">Extra/mes<br>de media</div></div>';
    h+='</div></div>';

  return h;
}
function renderSummaryPuentesBody(year){
  var s=computeYearlySummary(year);
  var festPend=Math.max(0,FEST_REQUIRED-s.festTotal);
  var h='';
    // ── Puentes ──
    var p=computePuentes(year);
    var DN7S=['D','L','M','X','J','V','S'];
    var fdd=function(dt){return DF[dt.getDay()]+', '+fd(dt);};
    var syToday=new Date();syToday.setHours(0,0,0,0);

    // Filtros puentes
    h+='<div class="excl-row">';
    h+='<label class="excl-item"><input type="checkbox" id="syExclPastChk"'+(SY_EXCL_PAST?' checked':'')+'>&#160;Excluir pasados</label>';
    h+='<label class="excl-item"><input type="checkbox" id="syPuentesLibresChk"'+(SY_PUENTES_LIBRES?' checked':'')+'>&#160;Solo libres</label>';
    h+='</div>';

    // Puentes con celdas individuales + perímetro rosa
    var puentesList=p.puentes;
    if(SY_EXCL_PAST)puentesList=puentesList.filter(function(seq){return seq[seq.length-1].date>=syToday;});
    if(SY_PUENTES_LIBRES&&typeof getEventsOn==='function'){
      puentesList=puentesList.filter(function(seq){
        var freeDays=0;
        for(var qi=0;qi<seq.length;qi++){
          var evs=getEventsOn(dk(seq[qi].date),{rutinas:false});
          var occupied=false;
          for(var qj=0;qj<evs.length;qj++){
            var ev=evs[qj];
            // Cualquier evento multi-día ocupa el día
            if(ev.start!==ev.end){occupied=true;break;}
          }
          if(!occupied)freeDays++;
        }
        return freeDays>=2;
      });
    }
    h+='<div class="sy-section"><div class="sy-section-title">Puentes (3 d\u00edas seguidos o m\u00e1s)</div>';
    if(puentesList.length===0){h+='<div class="sy-note">No hay puentes marcados para este a\u00f1o.</div>';}
    else{
      puentesList.forEach(function(seq){
        var first=seq[0].date,last=seq[seq.length-1].date;
        var nDays=seq.length;
        var vCount=seq.filter(function(x){return x.type==='vacaciones';}).length;
        var fCount=seq.filter(function(x){return x.type==='festivo';}).length;
        var wCount=seq.filter(function(x){return x.type==='weekend';}).length;
        var parts=[];if(fCount)parts.push(fCount+' festivo'+(fCount>1?'s':''));if(vCount)parts.push(vCount+' vacac.');if(wCount)parts.push(wCount+' fin'+(wCount>1?'es':'')+' semana');
        var evItems=[];
        if(typeof getEventsOn==='function'){
          seq.forEach(function(x){
            getEventsOn(dk(x.date),{rutinas:false}).forEach(function(ev){
              if(!evItems.some(function(e){return e.id===ev.id;}))evItems.push(ev);
            });
          });
        }
        h+='<div class="sy-puente">';
        h+='<div class="sy-puente-hdr">';
        h+='<div class="sy-puente-range">'+fdd(first)+' &#8594; '+fdd(last)+'</div>';
        h+='<div style="display:flex;align-items:center;gap:6px">';
        h+='<div class="sy-puente-count">'+nDays+' d\u00edas</div>';
        h+='<button class="sy-puente-goto" data-ds="'+dk(first)+'" aria-label="Ver en el calendario">'+lineIconHtml('calendar')+'</button>';
        h+='</div>';
        h+='</div>';
        h+='<div class="sy-puente-comp">'+parts.join(' + ')+'</div>';
        h+='<div class="sy-puente-days-row">';
        seq.forEach(function(x){
          var dn=DN7S[x.date.getDay()];
          var dateStr=String(x.date.getDate()).padStart(2,'0')+'/'+String(x.date.getMonth()+1).padStart(2,'0');
          var tagLabel=x.type==='festivo'?'Fest':x.type==='vacaciones'?'Vac':'FS';
          h+='<div class="sy-puente-day-cell">';
          h+='<div class="sy-puente-day-dn">'+dn+'</div>';
          h+='<div class="sy-puente-day-date">'+dateStr+'</div>';
          h+='<span class="sy-puente-day-tag '+x.type+'">'+tagLabel+'</span>';
          h+='</div>';
        });
        h+='</div>';
        if(evItems.length){
          h+='<div class="sy-puente-evs">';
          evItems.forEach(function(ev){
            var dateStr;
            if(ev.start===ev.end){
              dateStr=ev.start.slice(8,10)+'/'+ev.start.slice(5,7);
            } else {
              dateStr=ev.start.slice(8,10)+'/'+ev.start.slice(5,7)+' &#8594; '+ev.end.slice(8,10)+'/'+ev.end.slice(5,7);
            }
            h+='<div class="sy-puente-ev" data-id="'+ev.id+'" style="cursor:pointer"><span>'+lineIconHtml('calendar')+escHtml(ev.title)+'</span><span class="sy-puente-ev-date">'+dateStr+'</span></div>';
          });
          h+='</div>';
        }
        h+='</div>';
      });
    }
    h+='</div>';

  return h;
}
function renderSummaryTimeOffBody(year){
  var s=computeYearlySummary(year);
  var festPend=Math.max(0,FEST_REQUIRED-s.festTotal);
  var h='';
    // ── Vacaciones y Festivos ──
    var p=computePuentes(year);
    var fdd=function(dt){return DF[dt.getDay()]+', '+fd(dt);};
    var syToday=new Date();syToday.setHours(0,0,0,0);

    // Filtro "Excluir pasados"
    h+='<div class="excl-row"><label class="excl-item"><input type="checkbox" id="syExclPastChk"'+(SY_EXCL_PAST?' checked':'')+'>&#160;Excluir pasados</label></div>';

    // Días festivos/vacaciones sin puentes (sueltos)
    var sueltos=p.festivosSueltos.concat(p.vacSueltos).sort(function(a,b){return a-b;});
    if(SY_EXCL_PAST)sueltos=sueltos.filter(function(dt){return dt>=syToday;});
    h+='<div class="sy-section"><div class="sy-section-title">D\u00edas festivos/vacaciones sin puentes</div>';
    if(sueltos.length===0){h+='<div class="sy-note">No hay d\u00edas sueltos fuera de puentes.</div>';}
    else{
      sueltos.forEach(function(dt){
        var t=dayT(dt);
        var tagLabel=t==='festivo'?'Festivo':'Vacaciones';
        h+='<div class="sy-suelto"><div class="sy-suelto-row">';
        h+='<span class="sy-suelto-date">'+fdd(dt)+'</span>';
        h+='<span class="sy-list-tag '+t+'">'+tagLabel+'</span>';
        h+='</div></div>';
      });
    }
    h+='</div>';

    // Festivos
    var festivosShow=SY_EXCL_PAST?p.festivosList.filter(function(dt){return dt>=syToday;}):p.festivosList;
    var festLbl='Festivos '+p.festivosList.length+' d\u00edas'+(festPend>0?' (faltan '+festPend+' por marcar)':'');
    h+='<div class="sy-section"><div class="sy-section-title">'+festLbl+'</div>';
    if(festivosShow.length===0){h+='<div class="sy-note">No hay festivos'+(SY_EXCL_PAST?' pr\u00f3ximos':'')+' marcados para este a\u00f1o.</div>';}
    else{
      var festByM=new Array(12).fill(0).map(function(){return[];});
      festivosShow.forEach(function(dt){festByM[dt.getMonth()].push(dt);});
      for(var mi=0;mi<12;mi++){
        if(!festByM[mi].length)continue;
        h+='<div class="sy-month-sep">'+MN[mi]+'</div>';
        h+='<ul class="sy-list">';
        festByM[mi].forEach(function(dt){
          h+='<li class="sy-list-item"><span class="sy-list-date">'+fdd(dt)+'</span><span class="sy-list-tag festivo">Festivo</span></li>';
        });
        h+='</ul>';
      }
    }
    h+='</div>';

    // Vacaciones
    var vacacionesShow=SY_EXCL_PAST?p.vacacionesList.filter(function(dt){return dt>=syToday;}):p.vacacionesList;
    var vacLbl='Vacaciones '+p.vacacionesList.length+' d\u00edas'+(s.vacPend>0?' (faltan '+s.vacPend+' por planificar)':'');
    h+='<div class="sy-section"><div class="sy-section-title">'+vacLbl+'</div>';
    if(vacacionesShow.length===0){h+='<div class="sy-note">No hay vacaciones'+(SY_EXCL_PAST?' pr\u00f3ximas':'')+' marcadas para este a\u00f1o.</div>';}
    else{
      var vacByM=new Array(12).fill(0).map(function(){return[];});
      vacacionesShow.forEach(function(dt){vacByM[dt.getMonth()].push(dt);});
      for(var mi=0;mi<12;mi++){
        if(!vacByM[mi].length)continue;
        h+='<div class="sy-month-sep">'+MN[mi]+'</div>';
        h+='<ul class="sy-list">';
        vacacionesShow.forEach(function(dt){
          if(dt.getMonth()===mi)h+='<li class="sy-list-item"><span class="sy-list-date">'+fdd(dt)+'</span><span class="sy-list-tag vacaciones">Vacaciones</span></li>';
        });
        h+='</ul>';
      }
    }
    h+='</div>';

    // Bajas / Ausencias
    var ausShow=SY_EXCL_PAST?p.ausList.filter(function(dt){return dt>=syToday;}):p.ausList;
    h+='<div class="sy-section"><div class="sy-section-title">Bajas / Ausencias'+(p.ausList.length?' '+p.ausList.length+' d\u00edas':'')+'</div>';
    if(ausShow.length===0){h+='<div class="sy-note">No hay ausencias'+(SY_EXCL_PAST?' pr\u00f3ximas':'')+' marcadas para este a\u00f1o.</div>';}
    else{
      var ausByM=new Array(12).fill(0).map(function(){return[];});
      ausShow.forEach(function(dt){ausByM[dt.getMonth()].push(dt);});
      for(var mi=0;mi<12;mi++){
        if(!ausByM[mi].length)continue;
        h+='<div class="sy-month-sep">'+MN[mi]+'</div>';
        h+='<ul class="sy-list">';
        ausByM[mi].forEach(function(dt){
          h+='<li class="sy-list-item"><span class="sy-list-date">'+fdd(dt)+'</span><span class="sy-list-tag ausencia">Ausencia</span></li>';
        });
        h+='</ul>';
      }
    }
    h+='</div>';

  return h;
}

/* ── Bind helpers for standalone body renderers ── */
function bindSummaryWorkBodyEvents(reRenderFn){
  var vacInput=document.getElementById('vacInput');
  if(vacInput)vacInput.addEventListener('change',function(){
    var v=parseInt(this.value,10);if(v>0){saveVacEntitlement(v,Number(this.dataset.year));reRenderFn();}
  });
  var chkFest=document.getElementById('syExclFestChk');
  var chkVac=document.getElementById('syExclVacChk');
  if(chkFest)chkFest.addEventListener('change',function(){EXCL_FEST=this.checked;save();reRenderFn();});
  if(chkVac)chkVac.addEventListener('change',function(){EXCL_VAC=this.checked;save();reRenderFn();});
}
function bindSummaryPuentesBodyEvents(reRenderFn,overlayId){
  var syExclPastChk=document.getElementById('syExclPastChk');
  if(syExclPastChk)syExclPastChk.addEventListener('change',function(){SY_EXCL_PAST=this.checked;reRenderFn();});
  var syPuentesLibresChk=document.getElementById('syPuentesLibresChk');
  if(syPuentesLibresChk)syPuentesLibresChk.addEventListener('change',function(){SY_PUENTES_LIBRES=this.checked;reRenderFn();});
  document.querySelectorAll('.sy-puente-ev[data-id]').forEach(function(el){
    el.addEventListener('click',function(){
      var id=el.dataset.id;var ev=null;
      for(var i=0;i<EVENTS.length;i++){if(EVENTS[i].id===id){ev=EVENTS[i];break;}}
      if(!ev)return;
      openEvDetail(ev,document.getElementById(overlayId));
    });
  });
  document.querySelectorAll('.sy-puente-goto').forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.stopPropagation();
      var ds=btn.dataset.ds;if(!ds)return;
      var d=new Date(ds+'T00:00:00');
      EV_VIEW='cal';EV_YEAR=d.getFullYear();EV_MONTH=d.getMonth();
      var ov=document.getElementById(overlayId);
      ov.classList.remove('open');
      setTimeout(function(){ov.style.display='none';if(typeof openEventsAt==='function')openEventsAt();},50);
    });
  });
}
function bindSummaryTimeOffBodyEvents(reRenderFn){
  var syExclPastChk=document.getElementById('syExclPastChk');
  if(syExclPastChk)syExclPastChk.addEventListener('change',function(){SY_EXCL_PAST=this.checked;reRenderFn();});
}

/* ── Legacy overlay (kept for compatibility but no longer navigable) ── */
function renderSummaryContent(){
  SUMMARY_TAB=SUMMARY_TAB||'work';
  var h=renderNavBar('summary');
  h+='<div class="sy-tab-bar">';
  h+='<button class="sy-tab-btn'+(SUMMARY_TAB==='work'?' active':'')+'" id="syTabWork">Horas/D\u00edas<br>Trabajados</button>';
  h+='<button class="sy-tab-btn'+(SUMMARY_TAB==='puentes'?' active':'')+'" id="syTabPuentes">Puentes</button>';
  h+='<button class="sy-tab-btn'+(SUMMARY_TAB==='time-off'?' active':'')+'" id="syTabTimeOff">Vacaciones y<br>Festivos</button>';
  h+='</div>';
  h+='<div class="sy-header with-tabs">';
  h+='<button class="sy-back" id="syBack">&#8592;</button>';
  h+='<div class="sy-year-nav"><button class="sy-nav" id="syPrev">&#9664;</button><div class="sy-year">'+SUMMARY_YEAR+'</div><button class="sy-nav" id="syNext">&#9654;</button></div>';
  h+='<button class="sy-pdf" id="syPdf">PDF</button>';
  h+='</div>';
  h+='<div class="sy-body">';
  if(SUMMARY_TAB==='work')h+=renderSummaryWorkBody(SUMMARY_YEAR);
  else if(SUMMARY_TAB==='puentes')h+=renderSummaryPuentesBody(SUMMARY_YEAR);
  else h+=renderSummaryTimeOffBody(SUMMARY_YEAR);
  h+='</div>';
  return h;
}

function closeSummary(){
  var ov=document.getElementById('summaryOverlay');
  ov.classList.remove('open');
  setTimeout(function(){ov.style.display='none';},320);
}

function bindSummaryEvents(){
  document.getElementById('syBack').addEventListener('click',function(){
    if(NAV_BACK){var fn=NAV_BACK;NAV_BACK=null;fn();}else{closeSummary();}
  });
  bindNavBar('summary',closeSummary);
  document.getElementById('syPdf').addEventListener('click',function(){
    document.body.classList.add('print-summary');
    window.print();
    document.body.classList.remove('print-summary');
  });
  document.getElementById('syPrev').addEventListener('click',function(){
    SUMMARY_YEAR--;
    document.getElementById('summaryContent').innerHTML=renderSummaryContent();
    bindSummaryEvents();
  });
  document.getElementById('syNext').addEventListener('click',function(){
    SUMMARY_YEAR++;
    document.getElementById('summaryContent').innerHTML=renderSummaryContent();
    bindSummaryEvents();
  });
  // Tabs
  var tabWork=document.getElementById('syTabWork');
  var tabPuentes=document.getElementById('syTabPuentes');
  var tabTimeOff=document.getElementById('syTabTimeOff');
  if(tabWork)tabWork.addEventListener('click',function(){
    SUMMARY_TAB='work';
    document.getElementById('summaryContent').innerHTML=renderSummaryContent();
    bindSummaryEvents();
  });
  if(tabPuentes)tabPuentes.addEventListener('click',function(){
    SUMMARY_TAB='puentes';
    document.getElementById('summaryContent').innerHTML=renderSummaryContent();
    bindSummaryEvents();
  });
  if(tabTimeOff)tabTimeOff.addEventListener('click',function(){
    SUMMARY_TAB='time-off';
    document.getElementById('summaryContent').innerHTML=renderSummaryContent();
    bindSummaryEvents();
  });
  // Vacaciones configurables (solo en tab work)
  var vacInput=document.getElementById('vacInput');
  if(vacInput){
    vacInput.addEventListener('change',function(){
      var v=parseInt(this.value,10);
      if(v>0){saveVacEntitlement(v,Number(this.dataset.year));document.getElementById('summaryContent').innerHTML=renderSummaryContent();bindSummaryEvents();}
    });
  }
  // Quitar festivos / vacaciones (solo en tab work)
  var chkFest=document.getElementById('syExclFestChk');
  var chkVac=document.getElementById('syExclVacChk');
  if(chkFest)chkFest.addEventListener('change',function(){EXCL_FEST=this.checked;save();document.getElementById('summaryContent').innerHTML=renderSummaryContent();bindSummaryEvents();});
  if(chkVac)chkVac.addEventListener('change',function(){EXCL_VAC=this.checked;save();document.getElementById('summaryContent').innerHTML=renderSummaryContent();bindSummaryEvents();});
  // Excluir pasados (solo en tab time-off)
  var syExclPastChk=document.getElementById('syExclPastChk');
  if(syExclPastChk)syExclPastChk.addEventListener('change',function(){SY_EXCL_PAST=this.checked;document.getElementById('summaryContent').innerHTML=renderSummaryContent();bindSummaryEvents();});
  var syPuentesLibresChk=document.getElementById('syPuentesLibresChk');
  if(syPuentesLibresChk)syPuentesLibresChk.addEventListener('change',function(){SY_PUENTES_LIBRES=this.checked;document.getElementById('summaryContent').innerHTML=renderSummaryContent();bindSummaryEvents();});
  // Eventos en puentes (solo en tab time-off)
  document.querySelectorAll('.sy-puente-ev[data-id]').forEach(function(el){
    el.addEventListener('click',function(){
      var id=el.dataset.id;
      var ev=null;
      for(var i=0;i<EVENTS.length;i++){if(EVENTS[i].id===id){ev=EVENTS[i];break;}}
      if(!ev)return;
      openEvDetail(ev,document.getElementById('summaryOverlay'));
    });
  });
  // Ir al calendario de eventos desde botón en puente
  document.querySelectorAll('.sy-puente-goto').forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.stopPropagation();
      var ds=btn.dataset.ds;
      if(!ds)return;
      var d=new Date(ds+'T00:00:00');
      EV_VIEW='cal';EV_YEAR=d.getFullYear();EV_MONTH=d.getMonth();
      document.getElementById('summaryOverlay').classList.remove('open');
      setTimeout(function(){
        document.getElementById('summaryOverlay').style.display='none';
        if(typeof openEventsAt==='function')openEventsAt();
      },50);
    });
  });
}
