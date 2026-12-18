/* Planes: accesos rápidos y selección provisional con confirmación. */
var EV_PLAN_PICK=null;
var EV_QUICK_PLANS=['Comida','Tomar algo','Cena'];
var EV_PICKER_GROUPS={
  plans:{accent:'#bd6119',generic:'Plan/Quedada',title:'Elige tu Plan',label:'Plan / Quedada',quick:EV_QUICK_PLANS,types:['Comida','Tomar algo','Cena','Barbacoa','Desayunar','Brunch','Merendar','Cumpleaños','En mi casa','Ir a casa de','Quedar con','Reunión con','Salir de fiesta','Salir a bailar','Navidad','Fiesta','Boda','¡Sorpresa!','Plan cultural','Ponencia','Cine','Bolos','Juegos de mesa','Torneo','Montaña','Plan exterior','Salir a Correr','Carrera','Pádel','Ping pong','Fútbol','Hacer deporte','Retransmisión']},
  management:{accent:'#27845c',generic:'Rec. Gestiones',title:'Elige tu Gestión',label:'Rec. Gestiones',quick:['Llamada','Cita','Peluquería'],legacy:['Contratar gas/electricidad'],types:['Peluquería','Médico','Ir al hospital','Dentista','Cita','Entrevista de trabajo','Reunión vecinal','Acompañar a','Llamada','Contratar seguro','Contratar gas','Contratar electricidad','Enviar factura','Pago','Pago Hacienda','Presentar Modelo']}
};
function evPickerHas(group,type){return type===group.generic||group.types.indexOf(type)>=0||(group.legacy||[]).indexOf(type)>=0;}
function evPickerMoreIcon(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><path d="M17.5 14v7m-3.5-3.5h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';}
function evQuickSelection(type,group){
  return evPickerHas(group,type)&&type!==group.generic&&group.quick.indexOf(type)<0?'✓ '+(type==='Contratar electricidad'?'Contratar electric.':type):'';
}
function renderEvQuickPlans(type,key,extra,romantic){
  key=key||'plans';var group=EV_PICKER_GROUPS[key],selection=evQuickSelection(type,group),remembered=extra||(selection?type:null);
  return '<section class="ev-category-group ev-quick-group'+(evPickerHas(group,type)?' chosen':'')+'" data-group="'+key+'" style="--category-tone:'+evTypeColor('puntual',group.generic)+';--picker-accent:'+group.accent+'" aria-label="'+group.generic+'"><div class="ev-quick-header">'+_renderEvTypeButton('puntual',group.generic,type,romantic)
    +(remembered?'<div class="ev-quick-selection">'+_renderEvTypeButton('puntual',remembered,type,romantic)+'</div>':'')+'</div><div class="ev-category-children ev-plan-quick" data-quick="'+key+'">'
    +group.quick.map(function(t){return _renderEvTypeButton('puntual',t,type,romantic);}).join('')
    +'<button type="button" data-picker="'+key+'" class="ev-plan-more'+(selection?' selected':'')+'" aria-label="'+(key==='plans'?'Otros planes':'Otras gestiones')+'" aria-haspopup="dialog">'+evPickerMoreIcon()+'<span class="ev-type-name">Otros</span></button></div>'+(key==='plans'?renderEvPlanFlags('evF',romantic):'')+'</section>';
}
/* Distintivo del plan: romántico o cumpleaños, excluyentes (v575); duda, independiente (v624). */
function evFormBadge(o){return o?evBadge(o.birthday?'birthday':o.romantic?'romantic':null,o.doubt):null;}
function renderEvPlanFlags(prefix,badge){
  var p=evBadgeParts(badge);
  /* v625: solo símbolo y casilla; el nombre queda como etiqueta accesible y tooltip. */
  function flag(id,symbol,name,checked){
    return '<label class="ev-romantic-toggle" for="'+prefix+id+'" title="'+name+'"><span class="ev-romantic-toggle-symbol" aria-hidden="true">'+symbol+'</span><input type="checkbox" id="'+prefix+id+'" aria-label="'+name+'"'+(checked?' checked':'')+'></label>';
  }
  return '<div class="ev-plan-flags">'
    +flag('Romantic',evPlanFlagSvg(evRomanticFlagInner()),'Plan romántico',p.mark==='romantic')
    +flag('Birthday',evPlanFlagSvg(evBirthdayFlagInner()),'Cumpleaños',p.mark==='birthday')
    +flag('Doubt',evPlanFlagSvg(evDoubtInner()),'Duda',p.doubt)
    +'</div>';
}
function paintEvRomanticSymbols(scope,badge){
  scope.querySelectorAll('[data-type]').forEach(function(button){
    var t=button.dataset.type;if(!evIsPlan(t))return;
    var symbol=button.querySelector('.ev-type-dot');if(symbol)symbol.innerHTML=evShapeSvg(evDefaultShape({type:t}),evBadgeForType(badge,t));
  });
}
/* Engancha las casillas sobre un estado {romantic,birthday,doubt}: romántico y
   cumpleaños se excluyen entre sí; duda es independiente. */
function bindEvPlanFlags(root,prefix,state,scope){
  var r=root.querySelector('#'+prefix+'Romantic'),b=root.querySelector('#'+prefix+'Birthday'),d=root.querySelector('#'+prefix+'Doubt');if(!r||!b||!d)return;
  function sync(changed){
    if(changed===r&&r.checked)b.checked=false;
    if(changed===b&&b.checked)r.checked=false;
    state.romantic=r.checked;state.birthday=b.checked;state.doubt=d.checked;
    paintEvRomanticSymbols(scope(),evFormBadge(state));
  }
  r.onchange=function(){sync(r);};b.onchange=function(){sync(b);};d.onchange=function(){sync(d);};
}
function bindEvRomanticField(form){
  bindEvPlanFlags(form.root,'evF',form,function(){return form.root.querySelector('[data-group="plans"]')||form.root;});
}
/* Marca «Otros» del grupo que tiene elegido un tipo fuera de los accesos rápidos.
   (Se perdió al reescribir las casillas en v575 y rompía al elegir un acceso rápido.) */
function updateEvQuickPlan(form,type){
  form.root.querySelectorAll('.ev-quick-group').forEach(function(section){
    section.querySelector('.ev-plan-more').classList.toggle('selected',!!evQuickSelection(type,EV_PICKER_GROUPS[section.dataset.group]));
  });
}
function evFormRenderTypes(form,kind,type){
  var tax=_evFormEl(form,'evFTaxBlock');if(tax)tax.remove();
  var options=Object.keys(EV_PLAN_FAMILIES).map(function(t){var el=_evFormEl(form,EV_PLAN_FAMILIES[t].block);if(el)el.remove();return el;});
  _evFormEl(form,'evFTypePicker').innerHTML=_renderEvTypeSwatches(kind,type,form.quickExtras,evFormBadge(form));
  if(tax)(form.root.querySelector('[data-group="management"]')||form.root).appendChild(tax);
  options.forEach(function(el){if(el)(form.root.querySelector('[data-group="plans"]')||form.root).appendChild(el);});
}
function renderEvPlanOptions(selected,key,romantic){
  var types=EV_PICKER_GROUPS[key||'plans'].types,remainder=types.length%4,start=types.length-remainder;
  return types.map(function(t,i){
    var button=_renderEvTypeButton('puntual',t,selected,romantic).replace('>Cumpleaños</span>','>Cumple</span>'),column=remainder&&i===start?5-remainder:null;
    return '<div class="ev-plan-option" style="grid-column:'+(column?column+' / ':'')+'span 2">'+button+'</div>';
  }).join('');
}
function closeEvPlanPicker(){
  if(!EV_PLAN_PICK)return;
  NAV_BACK=EV_PLAN_PICK.back;EV_PLAN_PICK=null;
  document.removeEventListener('keydown',evPlanPickerKey);
  cerrarPanel('evPlanPickerWrap','evPlanPickerOv');
}
function evPlanPickerKey(e){
  if(e.key==='Escape'){e.preventDefault();closeEvPlanPicker();}
}
function openEvPlanPicker(form,key){
  key=key||'plans';var group=EV_PICKER_GROUPS[key];
  var current=form.root.querySelector('.ev-kind-picker').dataset.curType;
  var curOption=form.root.querySelector('[data-plan-option][data-family="'+current+'"][aria-pressed="true"]');
  EV_PLAN_PICK={form:form,option:curOption?curOption.dataset.planOption:null,type:evPickerHas(group,current)?current:null,romantic:key==='plans'&&form.romantic,birthday:key==='plans'&&!!form.birthday,doubt:key==='plans'&&!!form.doubt,back:NAV_BACK};
  var h='<div class="ev-detail-overlay ev-plan-overlay" id="evPlanPickerOv"><section class="ev-detail-sheet ev-plan-sheet" style="--picker-accent:'+group.accent+'" role="dialog" aria-modal="true" aria-labelledby="evPlanTitle"><header class="ev-plan-header ev-type-picker"><button type="button" class="ev-color-swatch ev-picker-generic'+(current===group.generic?' selected':'')+'" data-type="'+group.generic+'" aria-label="'+group.generic+'" title="'+group.generic+'" style="color:'+evTypeColor('puntual',group.generic)+'"><span class="ev-type-dot">'+evShapeSvg(evDefaultShape({type:group.generic}),evFormBadge(EV_PLAN_PICK))+'</span></button><h2 id="evPlanTitle">'+group.title+'</h2><button class="sy-back" id="evPlanCancel" aria-label="Cerrar selector">×</button></header>'+(key==='plans'?renderEvPlanFlags('evPlan',evFormBadge(EV_PLAN_PICK)):'')+'<div class="ev-plan-options ev-type-picker">'+renderEvPlanOptions(EV_PLAN_PICK.type,key,evFormBadge(EV_PLAN_PICK))+'</div><footer class="ev-plan-footer"><button class="ev-btn ev-plan-confirm" id="evPlanConfirm"'+(!EV_PLAN_PICK.type?' disabled':'')+'>Confirmar</button></footer></section></div>';
  var wrap=abrirPanel('evPlanPickerWrap',h,{contenedor:document.body,overlay:'evPlanPickerOv',alCerrar:closeEvPlanPicker});
  wrap.querySelector('.ev-plan-sheet').dataset.pickerKind=key;
  NAV_BACK=closeEvPlanPicker;document.addEventListener('keydown',evPlanPickerKey);
  wrap.querySelector('#evPlanCancel').onclick=closeEvPlanPicker;
  bindEvPlanFlags(wrap,'evPlan',EV_PLAN_PICK,function(){return wrap;});
  if(key==='plans')bindEvPlanOptionPick(wrap);
  wrap.querySelectorAll('[data-type]').forEach(function(button){
    button.setAttribute('aria-pressed',String(button.dataset.type===EV_PLAN_PICK.type));
    button.onclick=function(){
      /* v645: pulsar la opción ya elegida la deselecciona (norma para todo lo deseleccionable). */
      var again=EV_PLAN_PICK.type===button.dataset.type;
      EV_PLAN_PICK.type=again?null:button.dataset.type;
      wrap.querySelectorAll('[data-type]').forEach(function(b){var on=!again&&b===button;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
      wrap.querySelector('#evPlanConfirm').disabled=again;
      /* La opción pertenece a un plan: al cambiar de plan se olvida. */
      if(!EV_PLAN_FAMILIES[EV_PLAN_PICK.type]||!EV_PLAN_FAMILIES[EV_PLAN_PICK.type].options[EV_PLAN_PICK.option]){EV_PLAN_PICK.option=null;wrap.querySelectorAll('[data-plan-option-pick]').forEach(function(b){b.classList.remove('selected');b.setAttribute('aria-pressed','false');});}
      evPlanOptionPickSync(wrap);
    };
  });
  wrap.querySelector('#evPlanConfirm').onclick=function(){
    var type=EV_PLAN_PICK.type;if(!type)return;
    if(key==='plans'){form.romantic=EV_PLAN_PICK.romantic;form.birthday=EV_PLAN_PICK.birthday;form.doubt=EV_PLAN_PICK.doubt;}
    if(evQuickSelection(type,group))form.quickExtras[key]=type;
    var option=EV_PLAN_FAMILIES[type]?EV_PLAN_PICK.option:null;
    evFormRenderTypes(form,'puntual',type);
    _bindEvFormTypes(form);_evFormTypeUI(form,'puntual',type);_evFormSuggestTitle(form,type);
    /* v646: la opción elegida en el selector pasa al formulario (y a su título). */
    if(EV_PLAN_FAMILIES[type]){form.root.querySelectorAll('[data-plan-option]').forEach(function(b){b.setAttribute('aria-pressed','false');});var cb=option&&form.root.querySelector('[data-family="'+type+'"][data-plan-option="'+option+'"]');if(cb)cb.onclick();else evPlanOptionChipSync(form);}
    closeEvPlanPicker();_evFormPaintSummary(form);
    if(type==='Presentar Modelo')requestAnimationFrame(function(){_evFormEl(form,'evFTaxBlock').scrollIntoView({block:'nearest',behavior:'smooth'});});
  };
}

/* v666: campos del formulario para cada plan con opciones (Plan cultural, Retransmisión). */
function renderEvPlanOptionFields(ev){
  var type=ev&&getEvType(ev),value=evPlanOption(ev);
  return Object.keys(EV_PLAN_FAMILIES).map(function(t){var f=EV_PLAN_FAMILIES[t];
    return '<div class="ev-tax-model" id="'+f.block+'" style="display:'+(type===t?'block':'none')+'"><label>'+f.label+'</label><div class="ev-tax-menu">'+Object.keys(f.options).map(function(option){return '<button type="button" data-family="'+t+'" data-plan-option="'+option+'" aria-pressed="'+(type===t&&value===option)+'">'+option+'</button>';}).join('')+'</div></div>';
  }).join('');
}
function bindEvPlanOptionFields(form){
  form.root.querySelectorAll('[data-plan-option]').forEach(function(button){button.onclick=function(){
    /* v646: pulsar la opción elegida la quita; el plan vale sin opción. */
    var type=button.dataset.family,on=button.getAttribute('aria-pressed')!=='true';
    form.root.querySelectorAll('[data-plan-option][data-family="'+type+'"]').forEach(function(b){b.setAttribute('aria-pressed',String(on&&b===button));});
    var input=_evFormEl(form,'evFTitle');if(!input.value.trim()||input.value===form.autoTitle){form.autoTitle=evPlanOptionTitle(type,on?button.dataset.planOption:null);input.value=form.autoTitle;}
    _evFormUpdateHeading(form);evPlanOptionChipSync(form);
  };});
  evPlanOptionChipSync(form);
}

/* v646 — Opciones dentro de Elige tu Plan: una fila que se despliega bajo la fila de su plan
   solo mientras está elegido. Elegir opción es optativo y se deshace pulsándola (v666: también Retransmisión). */
function renderEvPlanOptionPick(type,selected){
  var f=EV_PLAN_FAMILIES[type];
  return '<div class="ev-culture-pick" data-family-pick="'+type+'" aria-hidden="true"><div class="ev-culture-pick-inner"><p class="ev-culture-pick-title">'+f.title+'</p><div class="ev-culture-pick-grid">'
    +Object.keys(f.options).map(function(o){var on=o===selected;return '<button type="button" class="ev-color-swatch'+(on?' selected':'')+'" data-plan-option-pick="'+o+'" aria-pressed="'+on+'" style="color:'+evTypeColor('puntual',type)+'"><span class="ev-type-dot">'+evShapeSvg(f.options[o])+'</span><span class="ev-type-name">'+o+'</span></button>';}).join('')
    +'</div></div></div>';
}
function evPlanOptionPickSync(wrap){
  wrap.querySelectorAll('[data-family-pick]').forEach(function(pick){
    var open=EV_PLAN_PICK.type===pick.dataset.familyPick;
    pick.classList.toggle('open',open);pick.setAttribute('aria-hidden',String(!open));
    pick.querySelectorAll('button').forEach(function(b){b.tabIndex=open?0:-1;});
  });
}
function bindEvPlanOptionPick(wrap){
  var options=wrap.querySelector('.ev-plan-options');
  Object.keys(EV_PLAN_FAMILIES).forEach(function(type){
    var items=options.querySelectorAll('.ev-plan-option'),idx=-1;
    items.forEach(function(it,i){if(it.querySelector('[data-type="'+type+'"]'))idx=i;});
    if(idx<0)return;
    /* Cuenta solo las casillas de plan: la fila desplegable de otra familia no ocupa columna. */
    items[Math.min(items.length-1,idx-idx%4+3)].insertAdjacentHTML('afterend',renderEvPlanOptionPick(type,EV_PLAN_PICK.type===type?EV_PLAN_PICK.option:null));
  });
  wrap.querySelectorAll('[data-plan-option-pick]').forEach(function(button){
    button.onclick=function(){
      var again=EV_PLAN_PICK.option===button.dataset.planOptionPick;
      EV_PLAN_PICK.option=again?null:button.dataset.planOptionPick;
      wrap.querySelectorAll('[data-plan-option-pick]').forEach(function(b){var on=!again&&b===button;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
    };
  });
  evPlanOptionPickSync(wrap);
}
/* v646: el plan elegido en el formulario muestra su opción (nombre y símbolo) como cualquier plan. */
function evPlanOptionChipSync(form){
  Object.keys(EV_PLAN_FAMILIES).forEach(function(type){
    var chip=form.root.querySelector('.ev-quick-selection [data-type="'+type+'"]');if(!chip)return;
    var f=EV_PLAN_FAMILIES[type],b=form.root.querySelector('[data-plan-option][data-family="'+type+'"][aria-pressed="true"]'),c=b&&b.dataset.planOption;
    var dot=chip.querySelector('.ev-type-dot'),name=chip.querySelector('.ev-type-name');
    if(dot)dot.innerHTML=evShapeSvg(c?f.options[c]:evDefaultShape({type:type}),evFormBadge(form));
    if(name)name.textContent=c||menuTitle(type);
  });
}
