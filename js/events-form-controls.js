/* Borrador y controles del formulario. Los selectores quedan acotados a su hoja. */
function _evFormEl(form,id){return form.root.querySelector('#'+id);}
function _evFormAll(form,selector){return form.root.querySelectorAll(selector);}
function _evFormKind(form){var picker=form.root.querySelector('.ev-kind-picker');return picker&&picker.dataset.curKind||'puntual';}
function _evFormColor(form){
  var type=form.root.querySelector('.ev-kind-picker').dataset.curType;
  return _evFormKind(form)==='puntual'&&type==='Otros'&&evOtherShapeColor(form.shape)||form.colorPicker.getColor();
}
function _evFormSuggestTitle(form,type){
  var input=_evFormEl(form,'evFTitle');
  if(!input.value.trim()||input.value===form.autoTitle){form.autoTitle=type==='Presentar Modelo'?evTaxTitle(evFormTaxCode(form)):evSuggestedTitle(type);input.value=form.autoTitle;}
  _evFormUpdateHeading(form);
}
function _evFormTypeUI(form,kind,type){
  var key=evTypeKey(kind,type),picker=form.root.querySelector('.ev-kind-picker');
  if(picker){picker.dataset.curKind=kind;picker.dataset.curType=type;}
  var freeColor=EV_FREE_COLOR[key]&&!(kind==='puntual'&&type==='Otros'&&evOtherShapeColor(form.shape));
  var sheet=form.root.querySelector('.ev-event-form-sheet'),wasFirst=!!(sheet&&sheet.hasAttribute('data-extras-first')),nowFirst=key==='puntual|Otros';
  var blocks={evFTaxBlock:kind==='puntual'&&type==='Presentar Modelo',evFColorSection:freeColor,evFOtrosExtras:EV_FREE_SHAPE[key]||EV_FREE_BARSIZE[key],evFBarBlock:EV_FREE_BARSIZE[key],evFShapeBlock:EV_FREE_SHAPE[key],evFViajeBox:kind==='grande'&&type!=='Monitoring',evFMonBox:kind==='grande'&&type==='Monitoring'};
  Object.keys(EV_PLAN_FAMILIES).forEach(function(t){blocks[EV_PLAN_FAMILIES[t].block]=kind==='puntual'&&type===t;});
  function apply(){
    Object.keys(blocks).forEach(function(id){var el=_evFormEl(form,id);if(el)el.style.display=blocks[id]?'block':'none';});
    /* v610: «Otros» puntual se queda en el paso 1 (Multidía); color y forma salen ahí (y solo ahí, v611). */
    if(sheet)sheet.toggleAttribute('data-extras-first',nowFirst);
  }
  if(wasFirst!==nowFirst)_evFormExtrasAnimate(form,nowFirst,apply);else apply();
  /* Monitoring elige semana y días: sin fechas ni horas sueltas */
  var lead=form.root.querySelector('.ev-form-lead');if(lead)lead.classList.toggle('no-schedule',!!blocks.evFMonBox);
  _evFormScheduleState(form);
}
/* v611: color y forma de «Otros» se despliegan y pliegan con suavidad en el paso 1. */
function _evFormExtrasAnimate(form,show,apply){
  var sheet=form.root.querySelector('.ev-event-form-sheet'),box=form.root.querySelector('.ev-form-extras');
  if(form.extrasAnim){form.extrasAnim.cancel();form.extrasAnim=null;}
  if(!box||!box.animate||!sheet||sheet.dataset.step!=='category'||matchMedia('(prefers-reduced-motion: reduce)').matches){apply();if(box)box.style.overflow='';return;}
  function done(){box.style.overflow='';form.extrasAnim=null;}
  box.style.overflow='hidden';
  if(show){
    apply();var h=box.offsetHeight;
    var a=form.extrasAnim=box.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:260,easing:'ease-out'});
    a.onfinish=done;
  }else{
    var h2=box.offsetHeight;
    var b=form.extrasAnim=box.animate([{height:h2+'px',opacity:1},{height:'0px',opacity:0}],{duration:240,easing:'ease-in',fill:'forwards'});
    b.onfinish=function(){apply();b.cancel();done();};
  }
}
/* v611: pulsar otra vez la categoría elegida la desmarca (solo en el paso 1, que es donde se queda). */
function _evFormClearType(form){
  _evFormAll(form,'#evFTypePicker .ev-color-swatch').forEach(function(b){b.classList.remove('selected');});
  _evFormAll(form,'#evFTypePicker .ev-category-group').forEach(function(g){g.classList.remove('chosen');});
  _evFormTypeUI(form,_evFormKind(form),'');_evFormPaintSummary(form);
}
function _bindEvFormTypes(form){
  bindEvFormMultiday(form);
  bindEvPlanOptionFields(form);
  bindEvRomanticField(form);bindEvPlanModeSwitch(form);
  if(form.edit){var routines=form.root.querySelector('.ev-routines-active');if(routines)routines.remove();}
  else bindEvRoutineChoices(form);
  form.root.querySelectorAll('.ev-plan-more').forEach(function(more){more.onclick=function(){openEvPlanPicker(form,more.dataset.picker);};});
  _evFormAll(form,'#evFTypePicker .ev-color-swatch').forEach(function(button){
    button.addEventListener('click',function(){
      if(button.classList.contains('selected')){_evFormClearType(form);return;}
      _evFormAll(form,'#evFTypePicker .ev-color-swatch').forEach(function(b){b.classList.toggle('selected',b===button);});
      _evFormAll(form,'#evFTypePicker .ev-category-group').forEach(function(g){g.classList.toggle('chosen',g.contains(button));});
      var kind=button.dataset.kind||_evFormKind(form),type=button.dataset.type||'Otros';
      _evFormTypeUI(form,kind,type);
      if(EV_FREE_COLOR[evTypeKey(kind,type)])form.colorPicker.setColor(evTypeColor(kind,type));
      _evFormSuggestTitle(form,type);
      updateEvQuickPlan(form,type);
      _evFormAfterType(form,kind,type);
      if(evTypeKey(kind,type)==='puntual|Otros'){var extras=_evFormEl(form,'evFOtrosExtras');if(extras&&extras.scrollIntoView)setTimeout(function(){if(button.classList.contains('selected'))extras.scrollIntoView({block:'end',behavior:'smooth'});},280);}
    });
  });
}
function _bindEvFormCategories(form){
  /* v599: el título es un textarea de dos líneas, pero sigue siendo una sola línea de texto: sin saltos. */
  var titleEl=_evFormEl(form,'evFTitle');
  titleEl.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();titleEl.blur();}});
  titleEl.addEventListener('blur',function(){titleEl.scrollTop=0;});
  titleEl.addEventListener('input',function(){if(/[\r\n]/.test(titleEl.value))titleEl.value=titleEl.value.replace(/[\r\n]+/g,' ');form.autoTitle=null;_evFormUpdateHeading(form);});
  _bindEvFormTypes(form);
  var selected=form.root.querySelector('#evFTypePicker .ev-color-swatch.selected');
  _evFormTypeUI(form,_evFormKind(form),selected?selected.dataset.type:form.root.querySelector('.ev-kind-picker').dataset.curType);
  _evFormAll(form,'.ev-kind-btn[data-kind]').forEach(function(button){
    button.addEventListener('click',function(){
      var kind=button.dataset.kind,picker=form.root.querySelector('.ev-kind-picker'),previous=picker&&picker.dataset.curType||'';
      _evFormAll(form,'.ev-kind-btn').forEach(function(b){b.classList.toggle('selected',b===button);});
      var type=EV_KINDS[kind].types.indexOf(previous)!==-1?previous:'';
      evFormRenderTypes(form,kind,type);
      _bindEvFormTypes(form);_evFormTypeUI(form,kind,type);_evFormSuggestTitle(form,type);
    });
  });
}
function _evFormShapePreviews(form){
  _evFormAll(form,'#evFShapePicker .ev-shape-preview').forEach(function(p){p.style.color=evOtherShapeColor(p.closest('[data-shape]').dataset.shape)||form.colorPicker.getColor();});
}
function _bindEvFormAppearance(form){
  _evFormAll(form,'#evFBarPicker .ev-barsize-opt').forEach(function(button){
    button.addEventListener('click',function(){
      _evFormAll(form,'#evFBarPicker .ev-barsize-opt').forEach(function(b){b.classList.toggle('selected',b===button);});
      form.barSize=button.dataset.bar;
    });
  });
  _evFormAll(form,'#evFShapePicker .ev-shape-opt').forEach(function(button){
    button.addEventListener('click',function(){
      _evFormAll(form,'#evFShapePicker .ev-shape-opt').forEach(function(b){b.classList.toggle('selected',b===button);});
      form.shape=button.dataset.shape;
      var picker=form.root.querySelector('.ev-kind-picker');_evFormTypeUI(form,_evFormKind(form),picker&&picker.dataset.curType||'Otros');
      _evFormShapePreviews(form);
    });
  });
  _evFormShapePreviews(form);
}
function _evFormTravelUI(form,part){
  var box=form.root.querySelector('.ev-viaje-tramo[data-tramo="'+part+'"]');if(!box)return;
  var check=box.querySelector('.ev-viaje-chk'),fields=box.querySelector('.ev-viaje-campos'),mode=box.querySelector('.ev-viaje-modo'),driver=box.querySelector('.ev-viaje-cond'),on=check&&check.checked;
  box.classList.toggle('on',!!on);
  if(fields)fields.style.display=on?'flex':'none';if(driver)driver.style.display=on&&mode&&mode.value==='coche'?'block':'none';
}
function _bindEvFormDetails(form){
  [['evFNote','evCharCnt'],['evFDayNote','evDayCnt']].forEach(function(ids){
    var input=_evFormEl(form,ids[0]),count=_evFormEl(form,ids[1]);
    if(input&&count)input.addEventListener('input',function(){count.textContent=input.value.length+'/200';});
  });
  _evFormAll(form,'.ev-viaje-chk').forEach(function(el){el.addEventListener('change',function(){_evFormTravelUI(form,el.dataset.tramo);});});
  /* Medio de transporte: botones con símbolo sobre un campo oculto; tocar el elegido lo quita. */
  _evFormAll(form,'.ev-viaje-modo-btn').forEach(function(btn){btn.addEventListener('click',function(){
    var box=btn.closest('.ev-viaje-tramo'),input=box.querySelector('.ev-viaje-modo'),next=input.value===btn.dataset.modo?'ninguno':btn.dataset.modo;
    input.value=next;
    box.querySelectorAll('.ev-viaje-modo-btn').forEach(function(b){var on=b.dataset.modo===next;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on));});
    _evFormTravelUI(form,btn.dataset.tramo);
  });});
}

/* ── Dos pasos: categoría y datos (v594) ───────────────────── */
/* Categorías que aún tienen opciones en el paso 1 (distintivo del plan, Multidía,
   modelo fiscal u opción de un plan con opciones): se sigue con «Continuar». */
function _evFormStaysOnCategory(kind,type){
  return kind==='puntual'&&(evPickerHas(EV_PICKER_GROUPS.plans,type)||type==='Presentar Modelo'||!!EV_FREE_DATES[evTypeKey(kind,type)]);
}
/* Grupo de la categoría (Recordatorio Gestiones, Plan/Quedada) o null. */
function _evFormPickerGroup(kind,type){
  var hit=null;if(kind==='puntual')Object.keys(EV_PICKER_GROUPS).forEach(function(k){if(evPickerHas(EV_PICKER_GROUPS[k],type))hit=EV_PICKER_GROUPS[k];});return hit;
}
function _evFormCategoryLabel(kind,type){
  var g=_evFormPickerGroup(kind,type);
  return g?menuTitle(g.generic)+(type===g.generic?'':' · '+menuTitle(type)):menuTitle(type);
}
function _evFormPaintSummary(form){
  var picker=form.root.querySelector('.ev-kind-picker'),kind=_evFormKind(form),type=picker&&picker.dataset.curType||'';
  var row=_evFormEl(form,'evFCatSummary'),next=_evFormEl(form,'evFNext');
  if(next)next.disabled=!type;
  if(!row||!type)return;
  var g=_evFormPickerGroup(kind,type),color=EV_FREE_COLOR[evTypeKey(kind,type)]?_evFormColor(form):g?g.accent:evTypeColor(kind,type);
  row.style.setProperty('--category-tone',color);
  row.querySelector('.ev-form-cat-label').textContent=_evFormCategoryLabel(kind,type);
}
function _evFormStep(form,step){
  var sheet=form.root.querySelector('.ev-event-form-sheet');if(!sheet)return;
  if(step==='details'){form.seenDetails=true;_evFormPaintSummary(form);}
  sheet.dataset.step=step;
  var body=form.root.querySelector('.ev-event-form-body');if(body)body.scrollTop=0;
}
function _evFormAfterType(form,kind,type){
  _evFormPaintSummary(form);
  if(!_evFormStaysOnCategory(kind,type))_evFormStep(form,'details');
}
function _bindEvFormSteps(form){
  form.seenDetails=!!form.edit;_evFormPaintSummary(form);
  _evFormEl(form,'evFCatSummary').onclick=function(){_evFormStep(form,'category');};
  _evFormEl(form,'evFNext').onclick=function(){if(!this.disabled)_evFormStep(form,'details');};
  /* Modelo fiscal y opción del plan son la última elección del paso 1. */
  form.root.addEventListener('click',function(e){if(e.target.closest('[data-tax]:not([data-tax="other"]),[data-plan-option]'))_evFormStep(form,'details');});
}
