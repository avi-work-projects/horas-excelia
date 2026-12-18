/* Iconos propios en SVG. La alternativa original se conserva sin cambios. */
var NAV_ICON_STYLE=(function(){try{return appStorage.getItem('excelia-nav-icons-v1')==='professional'?'professional':'original';}catch(e){return 'original';}})();
/* Una sola lista para la cabecera, los overlays y la vista previa del selector. */
var NAV_MAIN_ITEMS=[
 {key:'household',id:'householdBtn',title:'Gastos del Hogar'},
 {key:'estudio',id:'estudioBtn',title:'Herramientas de Comparación'},
 {key:'home',id:'homeBtn',title:'Inicio'},
 {key:'events',id:'eventsBtn',title:'Eventos'},
 {key:'econ',id:'econBtn',title:'Resumen económico'}
];
var NAV_ICON_PATHS={
 household:'<path d="m3 10 8-7 8 7M5 9v11h5V9h11v12l-2-1-2 1-2-1-2 1h-3M14 13h4m-4 3h4"/>',
 econ:'<path d="M4 19V5h16v14zM7 15v-3m5 3V9m5 6V7"/>',
 estudio:'<path d="M5 4v16m14-16v16M3 8h4m10 8h4M9 7h5l-2-2m2 2-2 2M15 17h-5l2-2m-2 2 2 2"/>',
 home:'<path d="m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
 events:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h3m4 0h3m-10 4h3"/>',
 bday:'<path d="M4 12h16v8H4z" fill="currentColor" fill-opacity=".16"/><path d="M3 20h18M4 15c2 2 3-2 5 0s3-2 5 0 4-2 6 0M8 12V8m8 4V8m-4 4V6"/><path d="M8 5v.1M16 5v.1M12 3v.1"/>',
 alarm:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20h4M12 2v2"/>'
};
/* Campana de alarma: 'on' rellena, 'off' tachada. Mismo trazo que la campana de la cabecera. */
/* Símbolos de trazo para títulos y filas, en lugar de emojis. Mismo grosor que los iconos profesionales. */
var LINE_ICON_PATHS={
 house:'<path d="m3 11 9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
 document:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
 bank:'<path d="M3 9 12 4l9 5M4 9h16M6 9v8m4-8v8m4-8v8m4-8v8M3 20h18"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 flame:'<path d="M12 21c-4 0-7-2.7-7-6.5 0-3 2-5 3.5-6.5.3 2 1.3 3 2.5 3.5C11 8 12 5 14 3c.5 3 5 5.5 5 11 0 4-3 7-7 7z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 'trip-out':'<path d="M4 12h15m-5-5 5 5-5 5"/>',
 'trip-back':'<path d="M20 12H5m5-5-5 5 5 5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 room:'<path d="M4 21V5l8-3v19M12 9h8v12M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2M3 21h18"/>',
 rings:'<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="m10 5 2-3 2 3"/>',
 bridge:'<path d="M2 17h20M4 17c0-4.4 3.6-8 8-8s8 3.6 8 8M8 17v-5.5M12 17V9M16 17v-5.5"/>',
 umbrella:'<path d="M3 12a9 9 0 0 1 18 0zM12 12v6.5a2 2 0 0 1-4 0"/>',
 flag:'<path d="M5 21V4h12l-2.5 4 2.5 4H5"/>',
 cross:'<path d="M6 6l12 12M18 6 6 18"/>',
 reminders:'<rect x="6" y="3" width="14" height="18" rx="2"/><path d="M3.5 7.5h5M3.5 12h5M3.5 16.5h5M11.5 8h5.5M11.5 12h5.5"/>',
 repeat:'<path d="M4 11V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H5m3 3-3-3 3-3"/>',
 note:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',
 moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 nap:'<path d="M3 11h7l-7 9h7M14 4h6l-6 7h6"/>',
 hourglass:'<path d="M6 3h12M6 21h12M7.5 3c0 5.5 4.5 6 4.5 9s-4.5 3.5-4.5 9M16.5 3c0 5.5-4.5 6-4.5 9s4.5 3.5 4.5 9"/>',
 cake:'<path d="M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M5 16c1.2 1 2.5 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0M12 12V8M12 5.5c-.8-.8-.8-1.8 0-3 .8 1.2.8 2.2 0 3z"/>'
};
function lineIconHtml(key,cls){return '<svg class="line-icon line-icon-'+key+(cls?' '+cls:'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+LINE_ICON_PATHS[key]+'</svg>';}
function bellIconHtml(state){
 return '<svg class="bell-icon bell-'+state+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5z"'+(state==='on'?' fill="currentColor" fill-opacity=".22"':'')+'/><path d="M10 20h4M12 2v2"/>'+(state==='off'?'<path d="M4 3.5 20 20.5"/>':'')+'</svg>';
}
function navIconHtml(key,style){
 if(!NAV_ICON_PATHS[key])return '';
 if(key==='bday')return bdaySymbolHtml();
 if((style||NAV_ICON_STYLE)==='original')return '<img src="icon-'+key+'.png" class="btn-icon" alt="">';
 return '<svg class="nav-pro-icon nav-pro-'+key+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+NAV_ICON_PATHS[key]+'</svg>';
}
function applyNavIconStyle(style){
 NAV_ICON_STYLE=style==='professional'?'professional':'original';
 var home={alarm:'alarmTestBtn'};NAV_MAIN_ITEMS.forEach(function(item){home[item.key]=item.id;});
 Object.keys(home).forEach(function(key){var el=document.getElementById(home[key]);if(el)el.innerHTML=navIconHtml(key);});
 document.querySelectorAll('.nav-bar-btn[data-nav]').forEach(function(el){if(NAV_ICON_PATHS[el.dataset.nav])el.innerHTML=navIconHtml(el.dataset.nav);});
 var value=document.getElementById('navIconStyleValue');if(value)value.textContent=NAV_ICON_STYLE==='professional'?'Profesionales':'Originales';
}
function openNavIconPicker(){
 closeSettingsMenu();
 var h='<div class="ev-form-overlay" id="navIconPickerOv"><div class="ev-form-sheet nav-icon-sheet" role="dialog" aria-modal="true" aria-labelledby="navIconPickerTitle"><div class="ev-form-handle"></div>';
 h+='<div class="nav-icon-picker-head"><button class="sy-back" id="navIconPickerClose" aria-label="Cerrar">&#8592;</button><h2 id="navIconPickerTitle">Iconos de Navegación</h2></div>';
 [['original','Originales','Ilustraciones con volumen y color'],['professional','Profesionales','Trazos limpios y colores por ventana']].forEach(function(option){
  var selected=NAV_ICON_STYLE===option[0];
  h+='<button class="nav-icon-choice'+(selected?' selected':'')+'" data-icon-style="'+option[0]+'" aria-pressed="'+selected+'"><span class="nav-icon-choice-head"><strong>'+option[1]+'</strong><span class="nav-icon-choice-check" aria-hidden="true">'+(selected?'&#10003;':'')+'</span></span>';
  h+='<span class="nav-icon-choice-preview" aria-hidden="true">'+NAV_MAIN_ITEMS.map(function(item){return item.key;}).concat(['alarm']).map(function(key){return navIconHtml(key,option[0]);}).join('')+'</span></button>';
 });
 h+='</div></div>';
 var wrap=abrirPanel('navIconPickerWrap',h,{contenedor:document.body,overlay:'navIconPickerOv',alCerrar:closeNavIconPicker});
 wrap.querySelector('#navIconPickerClose').addEventListener('click',closeNavIconPicker);
 wrap.querySelectorAll('[data-icon-style]').forEach(function(button){button.addEventListener('click',function(){
  applyNavIconStyle(button.dataset.iconStyle);
  wrap.querySelectorAll('[data-icon-style]').forEach(function(choice){
   var selected=choice.dataset.iconStyle===NAV_ICON_STYLE;
   choice.classList.toggle('selected',selected);choice.setAttribute('aria-pressed',String(selected));
   choice.querySelector('.nav-icon-choice-check').innerHTML=selected?'&#10003;':'';
  });
 });});
}
function closeNavIconPicker(){appStorage.setItem('excelia-nav-icons-v1',NAV_ICON_STYLE);cerrarPanel('navIconPickerWrap','navIconPickerOv');}
function bindNavIconStyle(){
 applyNavIconStyle(NAV_ICON_STYLE);
 var button=document.getElementById('navIconStyle');
 if(button)button.addEventListener('click',function(e){e.stopPropagation();openNavIconPicker();});
}

function initMainNavigation(){
 var mount=document.getElementById('mainNavMount');if(!mount)return;
 mount.insertAdjacentHTML('beforebegin',NAV_MAIN_ITEMS.map(function(item){return '<button class="data-btn" id="'+item.id+'" title="'+item.title+'">'+navIconHtml(item.key)+'</button>';}).join(''));mount.remove();
 NAV_MAIN_ITEMS.forEach(function(item){document.getElementById(item.id).addEventListener('click',function(){navigateMain(item.key);});});
}
function bdaySymbolHtml(){
 return evShapeSvg('cake').replace('<svg ', '<svg class="bday-symbol" aria-hidden="true" ');
}
