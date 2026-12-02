/* Comparador de gas con el mismo formato que el eléctrico: reutiliza sus tarjetas,
   campos y estilos (clases electric-*). Las tarifas se guardan netas en
   DESPACHO.gasComparaciones, con el mismo formato de siempre (compatible con los backups). */
var GAS_COMPARISON_COLLAPSED=[]; // Solo presentación.
var ESTUDIO_GAS_TAX=null; // Impuesto de hidrocarburos de la comparación, €/kWh antes del IVA.

function gasComparisonTaxes(){
  var cur=_currentGasTariff(),vat=DESPACHO&&DESPACHO.gas&&DESPACHO.gas.ivaGas!=null?DESPACHO.gas.ivaGas:21;
  return {vat:ESTUDIO_GAS_IVA==null?vat:ESTUDIO_GAS_IVA,other:0,kwh:ESTUDIO_GAS_TAX==null?(cur.otherTaxKwh||0):ESTUDIO_GAS_TAX};
}
/* Tarifa lista para comparar: el impuesto de hidrocarburos es el de la comparación. */
function gasComparisonApplied(source,taxes){
  var t=energyTariffDefaults(source);t.otherTaxPct=0;t.otherTaxKwh=taxes.kwh;t.servicesPerDay=0;
  return t;
}
function gasComparisonTariff(source,taxes){
  var t=energyComparisonDefaults(source,'gas');t.energyMode='unico';t.otherTaxKwh=taxes.kwh;
  return t;
}
function gasHistoricalCopy(option,old,taxes){
  var t=gasComparisonTariff(option.tariff,taxes);
  t.nombre=option.supplier;t.comercializadora=option.supplier;t.sourceLabel=option.name;
  t.includeInComparison=!old||old.includeInComparison!==false;
  return t;
}
function gasTariffFieldsHtml(t,taxes){
  var basis=t.priceInputMode==='gross'?'con impuestos':'sin impuestos',fixed=t.modo==='fijo';
  var h='<div class="electric-input-basis"><span>Introducir precios</span><div class="electric-modes">';
  [['net','Sin impuestos'],['gross','Con impuestos']].forEach(function(x){h+='<button type="button" data-electric-basis="'+x[0]+'" aria-pressed="'+((t.priceInputMode||'net')===x[0])+'">'+x[1]+'</button>';});
  h+='</div></div><section class="electric-field-section"><h4>Consumo <small>'+basis+'</small></h4>';
  h+='<div class="electric-modes" role="group" aria-label="Precio del consumo">'+[['consumo','Precio por kWh'],['fijo','Cuota fija']].map(function(m){return '<button type="button" data-electric-mode="'+m[0]+'" aria-pressed="'+((fixed?'fijo':'consumo')===m[0])+'">'+m[1]+'</button>';}).join('')+'</div>';
  h+='<div data-electric-flat'+(fixed?'':' hidden')+'>'+electricInputField(t,'cuotaFija','Cuota mensual · €',t.cuotaFija,taxes)+'</div>';
  h+='<div data-electric-usage'+(fixed?' hidden':'')+'>'+electricInputField(t,'precioKwh','Precio · €/kWh',t.precioKwh,taxes)+'</div></section>';
  h+='<section class="electric-extras electric-field-section"'+(fixed?' hidden':'')+'><h4>Cargos fijos <small>'+basis+'</small></h4><div class="electric-fields">'+electricInputField(t,'terminoFijo','Fijo · €/mes',t.terminoFijo,taxes)+electricInputField(t,'fixedDay','Fijo · €/día',electricFixedDay(t,taxes),taxes)+'</div></section>';
  return h+'<p class="electric-card-error" role="status"></p>';
}
function gasComparisonCard(c,i,options,taxes){
  var t=gasComparisonTariff(c,taxes),tone=ELECTRIC_COMPARISON_COLORS[i%5],closed=!!GAS_COMPARISON_COLLAPSED[i];
  var h='<article class="electric-card'+(closed?' is-collapsed':'')+'" data-electric-card="'+i+'" style="--electric-tone:'+tone+'"><div class="electric-card-heading"><label class="electric-check"><input type="checkbox" data-electric-include'+(t.includeInComparison!==false?' checked':'')+'>Comparar</label><button type="button" class="electric-remove" data-electric-delete aria-label="Quitar tarifa '+(i+1)+'">×</button></div>';
  h+='<button type="button" class="electric-card-toggle" data-electric-collapse aria-expanded="'+!closed+'" aria-controls="gasTariffBody'+i+'"><strong data-electric-caption>'+escHtml(t.nombre||t.comercializadora||'Tarifa '+(i+1))+'</strong><span data-electric-fold-label>'+(closed?'Desplegar':'Plegar')+'</span><span class="electric-fold-icon" aria-hidden="true">⌃</span></button><div class="electric-card-body" id="gasTariffBody'+i+'"'+(closed?' hidden':'')+'>';
  h+='<div class="electric-identity"><label class="electric-company-label">Compañía<input class="electric-name" name="nombre" aria-label="Nombre de la tarifa '+(i+1)+'" placeholder="Nombre de la compañía" value="'+escHtml(t.nombre||t.comercializadora||'')+'"></label>';
  h+='<details class="electric-source"><summary><span data-electric-source-label>'+escHtml(t.sourceLabel||t.comercializadora||t.nombre||'Tarifa personalizada')+'</span><b>Elegir tarifa ⌄</b></summary><div><button type="button" data-electric-source="current">Copiar mi tarifa actual</button><button type="button" data-electric-source="custom">Nueva tarifa personalizada</button>';
  options.forEach(function(o,j){h+='<button type="button" data-electric-source="'+j+'"><b>'+escHtml(o.supplier)+'</b><span>'+escHtml(o.label)+'</span><small>'+_rutFmt(o.start)+(o.end?' – '+_rutFmt(o.end):' · actual')+'</small></button>';});
  return h+'</div></details></div>'+gasTariffFieldsHtml(t,taxes)+'</div></article>';
}
function gasConsumptionScenariosHtml(taxes){
  var h='<section class="electric-scenarios"><div class="electric-section-title"><h3>Consumo a comparar</h3></div>';
  ESTUDIO_GAS_SCENARIOS.forEach(function(sc,i){h+='<div class="electric-scenario"><input class="est-sc-name" data-stipo="gas" data-sidx="'+i+'" aria-label="Nombre del escenario '+(i+1)+'" value="'+escHtml(sc.nombre||'Escenario '+(i+1))+'"><label>kWh<input class="est-sc-f" data-stipo="gas" data-sidx="'+i+'" data-sf="consumoKwh" type="number" min="0" step="any" value="'+sc.consumoKwh+'"></label><label>Días<input class="est-sc-f" data-stipo="gas" data-sidx="'+i+'" data-sf="dias" type="number" min="1" step="1" value="'+sc.dias+'"></label>'+(ESTUDIO_GAS_SCENARIOS.length>1?'<button class="est-sc-del electric-remove" data-stipo="gas" data-sidx="'+i+'" aria-label="Quitar escenario">×</button>':'')+'</div>';});
  if(ESTUDIO_GAS_SCENARIOS.length<3)h+='<button class="electric-link" id="estGasAddSc">+ Otro consumo</button>';
  h+='<div class="electric-tax-settings"><label>IVA <span><input id="estGasIva" type="number" min="0" max="100" step="any" value="'+taxes.vat+'"> %</span></label><label>Impuesto de hidrocarburos <span><input id="estGasTax" type="number" min="0" step="any" value="'+taxes.kwh+'"> €/kWh</span></label></div>';
  return h+'</section>';
}
function renderGasComparison(){return withEnergyData(_renderGasComparison);}
function _renderGasComparison(){
  loadDespacho();var taxes=gasComparisonTaxes(),e=gasComparisonTariff(_currentGasTariff(),taxes),comps=DESPACHO.gasComparaciones||[],options=energyHistoricalTariffs('gas');
  var fixed=e.modo==='fijo',net=fixed?e.cuotaFija:energyWeightedPrice(e),gross=fixed?energyTariffGross(e,'gas',0,30,30,taxes.vat):energyTaxPrice(e,net,taxes.vat,true);
  var h='<div class="electric-comparator gas-comparator"><section class="electric-current"><div><small>Tu referencia actual</small><h3>'+escHtml(e.comercializadora||'Tarifa actual')+'</h3></div><button class="electric-link" id="estGasGoDetail">Ver detalle</button><div class="electric-reference-prices">'+energyPricePair(fixed?'Cuota mensual':'Consumo',net,gross,fixed?'/mes':'€/kWh','',fixed);
  if(!fixed){var day=electricFixedDay(e,taxes);h+=energyPricePair('Fijo diario',day,day*(1+taxes.vat/100),'€/día');}
  h+='</div></section>'+gasConsumptionScenariosHtml(taxes)+electricUsageYearsHtml('gas')+'<div class="electric-section-title"><h3>Elige tus tarifas</h3><span>'+comps.length+' / 5</span></div><div class="electric-cards">';
  comps.forEach(function(c,i){h+=gasComparisonCard(c,i,options,taxes);});h+='</div>';
  if(comps.length<5)h+='<button class="ev-io-btn electric-add" id="estGasAdd">+ Añadir tarifa</button>';
  var selected=comps.filter(function(c){return c.includeInComparison!==false;});
  h+='<button class="econ-calc-btn" id="estGasCalc"'+(!selected.length?' disabled':'')+'>Comparar '+selected.length+' tarifa'+(selected.length===1?'':'s')+'</button>';
  if(ESTUDIO_GAS_CALC&&selected.length)h+='<section class="electric-results"><h3>Resultado <small>IVA '+taxes.vat+' % · hidrocarburos '+taxes.kwh+' €/kWh</small></h3>'+_renderMultiScenarioResult(ESTUDIO_GAS_SCENARIOS,selected.map(function(c){return gasComparisonApplied(gasComparisonTariff(c,taxes),taxes);}),'gas',gasComparisonApplied(e,taxes),taxes.vat)+'</section>';
  return h+'</div>';
}
function bindGasComparisonCard(card,draft,index,options,refresh){
  var taxes=gasComparisonTaxes();
  function validate(){
    try{energyValidateTariff(draft);card.querySelector('.electric-card-error').textContent='';return true;}
    catch(e){card.querySelector('.electric-card-error').textContent=e.message;electricFoldCard(card,index,false,GAS_COMPARISON_COLLAPSED);return false;}
  }
  function save(){if(validate()){DESPACHO.gasComparaciones[index]=energyTariffDefaults(draft);saveDespacho();return true;}return false;}
  card.oninput=function(event){var el=event.target;if(!el.name)return;
    var k=el.name,v=el.type==='number'?(el.value===''?NaN:Number(el.value)):el.value;
    if(k==='nombre'){draft.nombre=v.trim();card.querySelector('[data-electric-caption]').textContent=draft.nombre||'Tarifa '+(index+1);if(!draft.sourceLabel){draft.comercializadora=draft.nombre;card.querySelector('[data-electric-source-label]').textContent=draft.nombre||'Tarifa personalizada';}}
    else if(k==='fixedDay'){draft.terminoFijoDia=electricInputValue(draft,k,v,taxes,true);draft.extrasPerDay=0;}
    else draft[k]=electricInputValue(draft,k,v,taxes,true);
    ESTUDIO_GAS_CALC=false;var results=document.querySelector('.gas-comparator .electric-results');if(results)results.remove();save();
  };
  card.querySelector('[data-electric-include]').onchange=function(e){draft.includeInComparison=e.target.checked;save();refresh();};
  card.querySelector('[data-electric-collapse]').onclick=function(){electricFoldCard(card,index,!GAS_COMPARISON_COLLAPSED[index],GAS_COMPARISON_COLLAPSED);};
  card.querySelector('[data-electric-delete]').onclick=function(){DESPACHO.gasComparaciones.splice(index,1);GAS_COMPARISON_COLLAPSED.splice(index,1);saveDespacho();refresh(true);};
  card.querySelectorAll('[data-electric-mode],[data-electric-basis]').forEach(function(b){b.onclick=function(){
    if(!validate())return;
    if(b.dataset.electricBasis)draft.priceInputMode=b.dataset.electricBasis;
    else draft.modo=b.dataset.electricMode==='fijo'?'fijo':'consumo';
    save();refresh();
  };});
  card.querySelectorAll('[data-electric-source]').forEach(function(b){b.onclick=function(){
    var key=b.dataset.electricSource,next;
    if(key==='custom')next=gasComparisonTariff({nombre:'',comercializadora:'',includeInComparison:draft.includeInComparison},taxes);
    else next=gasHistoricalCopy(key==='current'?{tariff:_currentGasTariff(),name:'Tarifa actual',supplier:_currentGasTariff().comercializadora||'Tarifa actual'}:options[+key],draft,taxes);
    DESPACHO.gasComparaciones[index]=next;saveDespacho();refresh(true);
  };});
  return validate;
}
function bindGasComparison(){
  var root=document.querySelector('.gas-comparator');if(!root)return;
  if(!DESPACHO.gasComparaciones)DESPACHO.gasComparaciones=[];
  var options=energyHistoricalTariffs('gas'),checks=[],taxes=gasComparisonTaxes();
  function refresh(force){if(!force&&checks.some(function(check){return !check();}))return;ESTUDIO_GAS_CALC=false;_estudioReRender();}
  root.querySelectorAll('[data-electric-card]').forEach(function(card){var i=+card.dataset.electricCard;checks.push(bindGasComparisonCard(card,gasComparisonTariff(DESPACHO.gasComparaciones[i],taxes),i,options,refresh));});
  root.querySelector('#estGasGoDetail').onclick=function(){closeEstudio();openHousehold('gas');};
  root.addEventListener('input',function(e){
    var el=e.target;if((el.id==='estGasIva'||el.id==='estGasTax')&&el.value!==''&&el.checkValidity()){
      if(el.id==='estGasIva')ESTUDIO_GAS_IVA=Number(el.value);else ESTUDIO_GAS_TAX=Number(el.value);
    }
    if(el.dataset.stipo==='gas'||el.id==='estGasIva'||el.id==='estGasTax'){ESTUDIO_GAS_CALC=false;var result=root.querySelector('.electric-results');if(result)result.remove();}
  });
  _bindScenarios('gas',ESTUDIO_GAS_SCENARIOS);
  var addSc=root.querySelector('#estGasAddSc');if(addSc)addSc.onclick=function(){if(checks.some(function(c){return !c();}))return;ESTUDIO_GAS_SCENARIOS.push({nombre:'Escenario '+(ESTUDIO_GAS_SCENARIOS.length+1),consumoKwh:500,dias:30});refresh();};
  var add=root.querySelector('#estGasAdd');if(add)add.onclick=function(){if(checks.some(function(c){return !c();}))return;DESPACHO.gasComparaciones.push(gasComparisonTariff({nombre:'',comercializadora:''},taxes));saveDespacho();refresh();};
  ['estGasIva','estGasTax'].forEach(function(id){root.querySelector('#'+id).onchange=function(e){if(!e.target.checkValidity()||checks.some(function(c){return !c();}))return;if(id==='estGasIva')ESTUDIO_GAS_IVA=Number(e.target.value);else ESTUDIO_GAS_TAX=Number(e.target.value);refresh();};});
  root.querySelector('#estGasCalc').onclick=function(){
    var invalid=Array.from(root.querySelectorAll('input[type="number"]')).find(function(el){return !el.checkValidity();});
    if(invalid){invalid.reportValidity();return;}if(checks.some(function(c){return !c();}))return;
    _readScenarios('gas',ESTUDIO_GAS_SCENARIOS);ESTUDIO_GAS_CALC=true;_estudioReRender();
  };
}
