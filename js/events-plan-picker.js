/* Planes: accesos rápidos y selección provisional con confirmación. */
var EV_PLAN_PICK=null;
var EV_QUICK_PLANS=['Comida','Tomar algo','Cena'];
var EV_PICKER_GROUPS={
  plans:{accent:'#bd6119',generic:'Plan/Quedada',title:'Elige tu Plan',label:'Plan / Quedada',quick:EV_QUICK_PLANS,types:['Comida','Tomar algo','Cena','Barbacoa','Desayunar','Brunch','Merendar','Cumpleaños','En mi casa','Ir a casa de','Salir de fiesta','Salir a bailar','Navidad','Fiesta','Boda','¡Sorpresa!','Plan cultural','Ponencia','Cine','Bolos','Juegos de mesa','Torneo','Montaña','Plan exterior','Salir a Correr','Carrera','Pádel','Ping pong','Fútbol','Hacer deporte','Ver partido fútbol']},
  management:{accent:'#27845c',generic:'Rec. Gestiones',title:'Elige tu Gestión',label:'Rec. Gestiones',quick:['Llamada','Cita','Peluquería'],legacy:['Contratar gas/electricidad'],types:['Peluquería','Médico','Dentista','Cita','Llamada','Contratar seguro','Contratar gas','Contratar electricidad','Enviar factura','Pago','Pago Hacienda','Presentar Modelo']}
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
  var culture=_evFormEl(form,'evFCultureBlock');if(culture)culture.remove();
  _evFormEl(form,'evFTypePicker').innerHTML=_renderEvTypeSwatches(kind,type,form.quickExtras,evFormBadge(form));
  if(tax)(form.root.querySelector('[data-group="management"]')||form.root).appendChild(tax);
  if(culture)(form.root.querySelector('[data-group="plans"]')||form.root).appendChild(culture);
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
  var curCulture=form.root.querySelector('[data-culture][aria-pressed="true"]');
  EV_PLAN_PICK={form:form,culture:curCulture?curCulture.dataset.culture:null,type:evPickerHas(group,current)?current:null,romantic:key==='plans'&&form.romantic,birthday:key==='plans'&&!!form.birthday,doubt:key==='plans'&&!!form.doubt,back:NAV_BACK};
  var h='<div class="ev-detail-overlay ev-plan-overlay" id="evPlanPickerOv"><section class="ev-detail-sheet ev-plan-sheet" style="--picker-accent:'+group.accent+'" role="dialog" aria-modal="true" aria-labelledby="evPlanTitle"><header class="ev-plan-header ev-type-picker"><button type="button" class="ev-color-swatch ev-picker-generic'+(current===group.generic?' selected':'')+'" data-type="'+group.generic+'" aria-label="'+group.generic+'" title="'+group.generic+'" style="color:'+evTypeColor('puntual',group.generic)+'"><span class="ev-type-dot">'+evShapeSvg(evDefaultShape({type:group.generic}),evFormBadge(EV_PLAN_PICK))+'</span></button><h2 id="evPlanTitle">'+group.title+'</h2><button class="sy-back" id="evPlanCancel" aria-label="Cerrar selector">×</button></header>'+(key==='plans'?renderEvPlanFlags('evPlan',evFormBadge(EV_PLAN_PICK)):'')+'<div class="ev-plan-options ev-type-picker">'+renderEvPlanOptions(EV_PLAN_PICK.type,key,evFormBadge(EV_PLAN_PICK))+'</div><footer class="ev-plan-footer"><button class="ev-btn ev-plan-confirm" id="evPlanConfirm"'+(!EV_PLAN_PICK.type?' disabled':'')+'>Confirmar</button></footer></section></div>';
  var wrap=abrirPanel('evPlanPickerWrap',h,{contenedor:document.body,overlay:'evPlanPickerOv',alCerrar:closeEvPlanPicker});
  wrap.querySelector('.ev-plan-sheet').dataset.pickerKind=key;
  NAV_BACK=closeEvPlanPicker;document.addEventListener('keydown',evPlanPickerKey);
  wrap.querySelector('#evPlanCancel').onclick=closeEvPlanPicker;
  bindEvPlanFlags(wrap,'evPlan',EV_PLAN_PICK,function(){return wrap;});
  if(key==='plans')bindEvCulturePick(wrap);
  wrap.querySelectorAll('[data-type]').forEach(function(button){
    button.setAttribute('aria-pressed',String(button.dataset.type===EV_PLAN_PICK.type));
    button.onclick=function(){
      /* v645: pulsar la opción ya elegida la deselecciona (norma para todo lo deseleccionable). */
      var again=EV_PLAN_PICK.type===button.dataset.type;
      EV_PLAN_PICK.type=again?null:button.dataset.type;
      wrap.querySelectorAll('[data-type]').forEach(function(b){var on=!again&&b===button;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
      wrap.querySelector('#evPlanConfirm').disabled=again;
      evCulturePickSync(wrap);
    };
  });
  wrap.querySelector('#evPlanConfirm').onclick=function(){
    var type=EV_PLAN_PICK.type;if(!type)return;
    if(key==='plans'){form.romantic=EV_PLAN_PICK.romantic;form.birthday=EV_PLAN_PICK.birthday;form.doubt=EV_PLAN_PICK.doubt;}
    if(evQuickSelection(type,group))form.quickExtras[key]=type;
    var culture=type==='Plan cultural'?EV_PLAN_PICK.culture:null;
    evFormRenderTypes(form,'puntual',type);
    _bindEvFormTypes(form);_evFormTypeUI(form,'puntual',type);_evFormSuggestTitle(form,type);
    /* v646: la opción cultural elegida en el selector pasa al formulario (y a su título). */
    if(type==='Plan cultural'){form.root.querySelectorAll('[data-culture]').forEach(function(b){b.setAttribute('aria-pressed','false');});var cb=culture&&form.root.querySelector('[data-culture="'+culture+'"]');if(cb)cb.onclick();else evCultureChipSync(form);}
    closeEvPlanPicker();_evFormPaintSummary(form);
    if(type==='Presentar Modelo')requestAnimationFrame(function(){_evFormEl(form,'evFTaxBlock').scrollIntoView({block:'nearest',behavior:'smooth'});});
  };
}

var EV_CULTURE_OPTIONS=['Monólogo','Teatro','Scape Room','Otro'];
function renderEvCultureFields(ev){
  var value=ev&&ev.culturalPlan||'';
  return '<div class="ev-tax-model" id="evFCultureBlock" style="display:'+(ev&&getEvType(ev)==='Plan cultural'?'block':'none')+'"><label>Tipo de plan cultural</label><div class="ev-tax-menu">'+EV_CULTURE_OPTIONS.map(function(option){return '<button type="button" data-culture="'+option+'" aria-pressed="'+(value===option)+'">'+option+'</button>';}).join('')+'</div></div>';
}
function bindEvCultureFields(form){
  form.root.querySelectorAll('[data-culture]').forEach(function(button){button.onclick=function(){
    /* v646: pulsar la opción elegida la quita; Plan cultural vale sin opción. */
    var on=button.getAttribute('aria-pressed')!=='true';
    form.root.querySelectorAll('[data-culture]').forEach(function(b){b.setAttribute('aria-pressed',String(on&&b===button));});
    var input=_evFormEl(form,'evFTitle');if(!input.value.trim()||input.value===form.autoTitle){form.autoTitle=!on||button.dataset.culture==='Otro'?'Plan cultural':button.dataset.culture;input.value=form.autoTitle;}
    _evFormUpdateHeading(form);evCultureChipSync(form);
  };});
  evCultureChipSync(form);
}

/* v646 — Opciones de Plan cultural dentro de Elige tu Plan: una fila que se despliega bajo la fila
   de Plan cultural solo mientras está elegido. Elegir opción es optativo y se deshace pulsándola. */
function renderEvCulturePick(selected){
  return '<div class="ev-culture-pick" aria-hidden="true"><div class="ev-culture-pick-inner"><p class="ev-culture-pick-title">Plan Cultural</p><div class="ev-culture-pick-grid">'
    +EV_CULTURE_OPTIONS.map(function(o){var on=o===selected;return '<button type="button" class="ev-color-swatch'+(on?' selected':'')+'" data-culture-pick="'+o+'" aria-pressed="'+on+'" style="color:'+evTypeColor('puntual','Plan cultural')+'"><span class="ev-type-dot">'+evShapeSvg(EV_CULTURE_SHAPES[o])+'</span><span class="ev-type-name">'+o+'</span></button>';}).join('')
    +'</div></div></div>';
}
function evCulturePickSync(wrap){
  var pick=wrap.querySelector('.ev-culture-pick');if(!pick)return;
  var open=EV_PLAN_PICK.type==='Plan cultural';
  pick.classList.toggle('open',open);pick.setAttribute('aria-hidden',String(!open));
  pick.querySelectorAll('button').forEach(function(b){b.tabIndex=open?0:-1;});
}
function bindEvCulturePick(wrap){
  var options=wrap.querySelector('.ev-plan-options'),items=options.querySelectorAll('.ev-plan-option');
  var idx=-1;items.forEach(function(it,i){if(it.querySelector('[data-type="Plan cultural"]'))idx=i;});
  if(idx<0)return;
  var rowEnd=items[Math.min(items.length-1,idx-idx%4+3)];
  rowEnd.insertAdjacentHTML('afterend',renderEvCulturePick(EV_PLAN_PICK.culture));
  wrap.querySelectorAll('[data-culture-pick]').forEach(function(button){
    button.onclick=function(){
      var again=EV_PLAN_PICK.culture===button.dataset.culturePick;
      EV_PLAN_PICK.culture=again?null:button.dataset.culturePick;
      wrap.querySelectorAll('[data-culture-pick]').forEach(function(b){var on=!again&&b===button;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
    };
  });
  evCulturePickSync(wrap);
}
/* v646: el plan elegido en el formulario muestra la opción cultural (nombre y símbolo) como cualquier plan. */
function evCultureChipSync(form){
  var chip=form.root.querySelector('.ev-quick-selection [data-type="Plan cultural"]');if(!chip)return;
  var b=form.root.querySelector('[data-culture][aria-pressed="true"]'),c=b&&b.dataset.culture;
  var dot=chip.querySelector('.ev-type-dot'),name=chip.querySelector('.ev-type-name');
  if(dot)dot.innerHTML=evShapeSvg(c?EV_CULTURE_SHAPES[c]:evDefaultShape({type:'Plan cultural'}),evFormBadge(form));
  if(name)name.textContent=c?(c==='Otro'?'Plan Cultural':c):menuTitle('Plan cultural');
}
