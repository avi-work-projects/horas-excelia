/* ============================================================
   EVENTS PICKER COLOR - Paleta y picker reutilizable
   Usa fakeTrans() de core.js. Cargado antes que events.js.
   ============================================================ */

var EV_COLOR_GRID=[
  /* Paleta compartida 6x8: familias cromáticas, tierras y grises. */
  /* Rojos, rosas y magentas */
  '#ff6b6b','#e03131','#f06595','#d6336c','#e879a8','#da77f2',
  /* Purpuras y violetas */
  '#c084fc','#ae3ec9','#9775fa','#7950f2','#5f3dc4','#4c6ef5',
  /* Azules y cyans */
  '#6c8cff','#1d4ed8','#1971c2','#38bdf8','#22d3ee','#4ecdc4',
  /* Verdes y limas */
  '#34d399','#56c596','#0ca678','#a3e635','#82c91e','#5c940d',
  /* Verdes profundos y azul petróleo */
  '#65a367','#2f855a','#166534','#0f766e','#087e8b','#155e75',
  /* Amarillos y naranjas */
  '#ffe066','#fbbf24','#f0b45c','#fb923c','#f08c00','#e8590c',
  /* Tierras: beige, carne y marrones (claro -> oscuro) */
  '#e8d5b7','#f0c8a0','#d9a066','#b0714a','#8b5e34','#5c4033',
  /* Grises (claro -> oscuro) */
  '#f8f9fa','#dee2e6','#adb5bd','#868e96','#495057','#212529'
];
var EV_COLOR_TYPES = {
  '#38bdf8':'Viaje',
  '#6c8cff':'Viaje',  // compat con eventos anteriores
  '#1d4ed8':'Asturias',
  '#34d399':'Rec. Gestiones',
  '#fb923c':'Plan/Quedada',
  '#ff6b6b':'Otros',
  '#c084fc':'Otros',
  '#a3e635':'Otros',
  '#fbbf24':'Cumplea\u00f1os VIP'
};

/* \u2500\u2500 Clases de evento (v241) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   Dos "kinds" con categor\u00edas propias. OJO: "Otros" existe en los dos, as\u00ed que
   la identidad de una categor\u00eda es el par (kind, type), no el nombre suelto.
   - puntual: se dibuja UN MARCADOR POR D\u00cdA (aunque abarque varios d\u00edas)
   - grande:  se dibuja como BARRA continua (formato actual de Viaje/Asturias) */
var EV_MANAGEMENT_SUBTYPES={'Llamada':'phone','Peluquería':'scissors','Médico':'medical','Dentista':'tooth','Pago Hacienda':'tax','Pago':'payment','Contratar seguro':'insurance','Contratar gas/electricidad':'utilities','Enviar factura':'invoice','Cita':'appointment','Presentar Modelo':'tax-form','Contratar gas':'gas-home','Contratar electricidad':'electric-home','Ir al hospital':'hospital','Reunión vecinal':'neighbours','Entrevista de trabajo':'interview','Acompañar a':'accompany'};
var EV_PLAN_SUBTYPES={'¡Sorpresa!':'surprise','Comida':'meal','Cena':'dinner','Salir de fiesta':'disco','Copas':'cocktail','Ir a casa de':'visit-home','Tomar algo':'beer','Barbacoa':'barbecue','Cumpleaños':'cake','Brunch':'brunch','Bolos':'bowling','Cine':'cinema','Ping pong':'pingpong','Retransmisión':'broadcast','Quedar con':'meet','Videollamada con':'video-call','Juegos de mesa':'boardgames','Carrera':'race','Merendar':'snack','Plan cultural':'culture-other','Desayunar':'breakfast','Salir a Correr':'running','Pádel':'plan-padel','Salir a bailar':'plan-dance','Boda':'rings','Fiesta':'celebration','Plan exterior':'outdoors','Navidad':'christmas','Torneo':'trophy','Fútbol':'football','Hacer deporte':'sport','En mi casa':'my-home'};
// Alias de lectura: conserva eventos y preferencias anteriores sin reescribirlos.
/* v674: Ponencia y Montaña pasan a ser opciones de su plan; «Reunión con» se llama «Videollamada con».
   Copas vuelve a ser un plan propio (antes se leía como «Ir a casa de»). */
var EV_PLAN_ALIASES={'Baile':'Salir a bailar','Plan romántico':'¡Sorpresa!','Ver partido fútbol':'Retransmisión','Reunión con':'Videollamada con','Ponencia':'Plan cultural','Montaña':'Plan exterior'};
function evPlanType(type){return Object.prototype.hasOwnProperty.call(EV_PLAN_ALIASES,type)?EV_PLAN_ALIASES[type]:type;}
function evIsManagement(type){return type==='Rec. Gestiones'||Object.prototype.hasOwnProperty.call(EV_MANAGEMENT_SUBTYPES,type);}
function evIsPlan(type){return type==='Plan/Quedada'||Object.prototype.hasOwnProperty.call(EV_PLAN_SUBTYPES,evPlanType(type));}
function evIsRomantic(ev){return !!ev&&getEvKind(ev)==='puntual'&&evIsPlan(getEvType(ev))&&(ev.romantic===true||(ev.type==='Plan romántico'&&ev.romantic!==false));}
/* v666: planes con opciones optativas. Sin opción, el plan usa su propio símbolo
   (Plan cultural: la entrada que antes era «Otro»). Cada familia guarda su opción en su campo;
   «legacy» son valores antiguos que se aceptan al leer y se muestran como el plan sin opción;
   «aliases» son tipos antiguos que se leen como el plan con esa opción. */
var EV_PLAN_FAMILIES={
  'Plan cultural':{field:'culturalPlan',block:'evFCultureBlock',title:'Plan Cultural',label:'Tipo de plan cultural',options:{'Monólogo':'culture-standup','Teatro':'culture-theatre','Scape Room':'culture-escape','Ponencia':'lecture'},titles:{},legacy:['Otro'],aliases:{'Ponencia':'Ponencia'}},
  'Plan exterior':{field:'outdoorPlan',block:'evFOutdoorBlock',title:'Plan Exterior',label:'Tipo de plan exterior',options:{'Montaña':'mountain'},titles:{},legacy:[],aliases:{'Montaña':'Montaña'}},
  'Retransmisión':{field:'broadcast',block:'evFBroadcastBlock',title:'Retransmisión',label:'Tipo de retransmisión',options:{'Online':'broadcast-online','Televisión':'broadcast-tv','Partido de fútbol':'football-tv'},titles:{'Online':'Retransmisión online','Televisión':'Retransmisión por TV','Partido de fútbol':'Ver partido de fútbol'},legacy:[],aliases:{'Ver partido fútbol':'Partido de fútbol'}}
};
function evPlanFamily(type){return EV_PLAN_FAMILIES[evPlanType(type)]||null;}
/* La opción elegida, si es válida. Los tipos antiguos de «aliases» (Ver partido fútbol, Ponencia, Montaña) se leen como su opción. */
function evPlanOption(ev){
  var family=ev&&evPlanFamily(getEvType(ev));if(!family)return null;
  var value=ev[family.field]||(Object.prototype.hasOwnProperty.call(family.aliases,ev.type)?family.aliases[ev.type]:null);
  return Object.prototype.hasOwnProperty.call(family.options,value)?value:null;
}
function evPlanOptionShape(ev){var option=evPlanOption(ev);return option?evPlanFamily(getEvType(ev)).options[option]:null;}
function evPlanOptionTitle(type,option){var family=evPlanFamily(type);return family&&option?family.titles[option]||option:type;}
function evFixedSymbol(type){return EV_MANAGEMENT_SUBTYPES[type]||EV_PLAN_SUBTYPES[evPlanType(type)]||null;}
var EV_KINDS = {
  puntual:{label:'Puntual', types:['Rec. Gestiones'].concat(Object.keys(EV_MANAGEMENT_SUBTYPES),['Plan/Quedada'],Object.keys(EV_PLAN_SUBTYPES),['Ensayos boda','Otros'])},
  grande: {label:'Grande',  types:['Viaje','Asturias','Casa Rural','Otros','Monitoring']}
};
/* Color por defecto de cada categor\u00eda (par kind|type) */
var EV_TYPE_COLORS = {
  'puntual|Rec. Gestiones':'#34d399',
  'puntual|Médico'       :'#e03131',
  'puntual|Ir al hospital':'#c2413a',
  'puntual|Reunión vecinal':'#8a6fb3',
  'puntual|Entrevista de trabajo':'#4f6d8f',
  'puntual|Acompañar a':'#d0785a',
  'puntual|Llamada'      :'#1e40af',
  'puntual|Peluquería'   :'#8b5e34',
  'puntual|Dentista'     :'#16859b',
  'puntual|Cita':'#668cac',
  'puntual|Presentar Modelo':'#647db1',
  'puntual|Contratar gas':'#e18b46',
  'puntual|Contratar electricidad':'#dfb23e',
  'puntual|Pago Hacienda':'#458b77',
  'puntual|Pago':'#dcae3e',
  'puntual|Contratar seguro':'#568cc2',
  'puntual|Contratar gas/electricidad':'#dea642',
  'puntual|Enviar factura':'#5b9ea4',
  'puntual|Plan/Quedada'  :'#fb923c',
  'puntual|¡Sorpresa!':'#d15380',
  'puntual|Comida'        :'#e99a31',
  'puntual|Cena'          :'#6574c4',
  'puntual|Salir de fiesta':'#c553a5',
  'puntual|Ir a casa de' :'#9f62bc',
  'puntual|En mi casa'    :'#c7724d',
  'puntual|Tomar algo'    :'#f5c232',
  'puntual|Barbacoa'      :'#d46535',
  'puntual|Cumpleaños'    :'#c0507a',
  'puntual|Brunch'        :'#efb34c',
  'puntual|Bolos'         :'#895ac4',
  'puntual|Cine'          :'#d95365',
  'puntual|Ping pong'     :'#e96836',
  'puntual|Retransmisión':'#429867',
  'puntual|Quedar con':'#e2774f',
  'puntual|Videollamada con':'#4f86c6',
  'puntual|Copas'         :'#2f9fb3',
  'puntual|Juegos de mesa':'#398fbb',
  'puntual|Carrera'       :'#319b79',
  'puntual|Merendar'      :'#c98a46',
  'puntual|Plan cultural':'#9964b3',
  'puntual|Desayunar':'#d59b44',
  'puntual|Salir a Correr':'#38bdf8',
  'puntual|Pádel':'#a3e635',
  'puntual|Salir a bailar':'#e03131',
  'puntual|Boda':'#d6a335',
  'puntual|Fiesta':'#bd6aab',
  'puntual|Plan exterior':'#6e9f69',
  'puntual|Navidad':'#41855a',
  'puntual|Torneo':'#bf963e',
  'puntual|Fútbol':'#4b8c72',
  'puntual|Hacer deporte':'#3497a5',
  'puntual|Ensayos boda'  :'#c084fc',
  'puntual|Otros'         :'#ffe066',
  'grande|Viaje'          :'#38bdf8',
  'grande|Asturias'       :'#1d4ed8',
  'grande|Casa Rural'     :'#8b5e34',   /* marr\u00f3n */
  'grande|Otros'          :'#ff6b6b',
  'grande|Monitoring'     :'#ff0f7b'    /* fucsia: turno de trabajo (js/monitoring.js) */
};
/* Categor\u00edas con color libre (paleta) y con selector de forma */
var EV_FREE_COLOR = {'grande|Viaje':1,'grande|Otros':1,'puntual|Otros':1,'grande|Casa Rural':1};
var EV_FREE_SHAPE = {'puntual|Otros':1};
/* Identidad fija de las actividades domésticas, también al importar eventos. */
var EV_OTHER_FIXED_COLORS={repair:'#647db1',cooking:'#e8590c',leaf:'#34b77c'};
function evOtherShapeColor(shape){return EV_OTHER_FIXED_COLORS[shape]||(typeof RUT_FIXED_COLOR!=='undefined'&&RUT_FIXED_COLOR[shape])||null;}
/* Categorias con "Seleccion Multidia" (varios dias sueltos). En Ensayos boda
   sirve para dar de alta muchas clases de golpe desde el calendario 1 mes. */
var EV_FREE_DATES = {'puntual|Otros':1,'puntual|Ensayos boda':1};
/* Grosor de la barra de los eventos grandes. Viaje y Asturias van gruesas; el
   resto de grandes, mas estrechas. Solo "Otros" deja elegir entre los tres. */
var EV_BAR_SIZES = [{k:'lg',label:'Gruesa'},{k:'md',label:'Media'},{k:'sm',label:'Fina'}];
var EV_FREE_BARSIZE = {'grande|Otros':1};
/* Categorias con paleta libre pero que en el selector muestran SU color, no el
   punto multicolor: tienen un color propio muy identificativo (Casa Rural es
   marron) aunque se pueda cambiar puntualmente. */
var EV_DOT_SOLID = {'grande|Casa Rural':1};
function evBarSize(ev){
  var t=getEvType(ev);
  if(t==='Viaje'||t==='Asturias')return 'lg';
  if(t==='Monitoring')return 'sm';
  if(ev&&(ev.barSize==='lg'||ev.barSize==='md'||ev.barSize==='sm'))return ev.barSize;
  return 'md';
}
/* Monitoring: barra fina que late mientras avisa (js/monitoring.js). */
function evBarSizeCls(ev){return 'ev-bar-'+evBarSize(ev)+(typeof isMonitoring==='function'&&isMonitoring(ev)?' ev-bar-monitoring'+(monitoringActive(ev,evDk(new Date()))?' ev-bar-alert':''):'');}
function evTypeKey(kind,type){return kind+'|'+evPlanType(type);}
function evTypeColor(kind,type){return EV_TYPE_COLORS[evTypeKey(kind,type)]||'#a3e635';}
/* Clase de un evento: ev.kind si existe; si no, se deduce del tipo/duraci\u00f3n
   (migraci\u00f3n de eventos anteriores a v241 \u2014 ver migrateEvKinds en events.js) */
function getEvKind(ev){
  if(!ev)return 'puntual';
  if(ev.kind==='puntual'||ev.kind==='grande')return ev.kind;
  var t=ev.type||EV_COLOR_TYPES[ev.color]||'Otros';
  if(t==='Viaje'||t==='Asturias'||t==='Casa Rural')return 'grande';
  if(t==='Otros'&&ev.end&&ev.start&&ev.end>ev.start&&!(ev.dates&&ev.dates.length))return 'grande';
  return 'puntual';
}

/* ── Formas de marcador (SVG) ───────────────────────────────
   TODAS las formas se dibujan como SVG en un viewBox -10..10 con el MISMO
   grosor de borde (EV_SHAPE_BW), tomado del borde negro de la "aspa gorda".
   Ventajas: grosor uniforme en los 3 calendarios y escalado automático al
   tamaño del contenedor (el layout de anual/4-meses dimensiona por CSS grid).
   El color del relleno/trazo es currentColor → se controla con style="color:…". */
var EV_SHAPE_BW = 2;
function evPlanShapeInner(shape){
  var outline=' stroke="#000" '+evSymbolStroke(EV_SHAPE_BW)+' stroke-linejoin="round"';
  var shapes={
    surprise:'<g transform="scale(.86)"><path d="M-7,-4 C-7,-12 7,-12 7,-4 C7,0 2,1 2,4 H-2 V2 C-2,-2 2,-2 2,-5 C2,-8 -2,-8 -2,-4 Z" fill="currentColor"'+outline+'/><circle cy="8" r="1.8" fill="currentColor"'+outline+'/></g>',
    'visit-home':'<path d="M-7,-1 H7 V9 H-7 Z" fill="currentColor"'+outline+'/><path d="M3,-7 V-10 H6 V-4" fill="currentColor"'+outline+'/><path d="M-10,0 L0,-9 L10,0 Z" fill="#f1bc73"'+outline+'/><path d="M-1,9 V3 H4 V9" fill="#fff2db" stroke="#000" stroke-width="1.3"/><rect x="-5" y="2" width="3" height="3" rx=".4" fill="#c9edf4" stroke="#000" stroke-width="1.1"/><circle cx="2.5" cy="6" r=".5" fill="#000"/>',
    'my-home':'<path d="M-7,-1 L0,-8 L7,-1 V8 H-7 Z" fill="#ffe6bf"'+outline+'/><path d="M-9,-.6 L0,-8.7 L9,-.6 L7.8,.65 L0,-6.8 L-7.8,.65 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(1.35)+' stroke-linejoin="round"/><path d="M-2.7,8 V3 Q0,.5 2.7,3 V8 Z" fill="currentColor" stroke="#000" stroke-width="1.25"/><circle cy="-3.2" r="1.15" fill="#88b9c9" stroke="#000" stroke-width="1"/>',
    sport:'<g transform="translate(0 -3.5)"><path d="M-5,-2 C-11,2 -9,9 -5,9 H5 C9,9 11,2 5,-2 Z" fill="currentColor"'+outline+'/><path d="M1,0 L-3,4 H0 L-1,7 L4,2 H1 Z" fill="#f5d17b" stroke="#000" stroke-width=".9" stroke-linejoin="round"/></g>',
    celebration:'<path d="M-7,6 L-1,-7 L7,6 Z" fill="currentColor"'+outline+'/><path d="M-4,-.5 L2,3 M-6,3 L-1,6" fill="none" stroke="#f6d88b" stroke-width="2.2"/><ellipse cy="6.5" rx="8" ry="2" fill="#f6d88b"'+outline+'/><circle cx="-1" cy="-7" r="1.8" fill="#f6d88b"'+outline+'/><path d="M-8,-6 L-7,-3 M5,-7 L7,-8 M7,-3 L9,-1" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round"/><circle cx="-8" cy="1" r="1" fill="#e77867"/><circle cx="4" cy="-4" r="1" fill="#e4b74f"/>',
    outdoors:'<circle cx="6" cy="-6" r="3" fill="#f2c756"'+outline+'/><path d="M-4,1 V8" stroke="#694c34" stroke-width="3"/><path d="M-4,-8 C-10,-8 -11,-1 -7,2 C-5,5 2,3 2,-1 C5,-6 -1,-10 -4,-8 Z" fill="currentColor"'+outline+'/><path d="M-10,9 Q0,6 10,9" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>',
    christmas:'<path d="M-2,5 H2 V10 H-2 Z" fill="#98704a"'+outline+'/><path d="M0,-9 L-5,-3 H-2 L-8,3 H-4 L-10,8 H10 L4,3 H8 L2,-3 H5 Z" fill="currentColor"'+outline+'/><path d="M0,-11 L1,-8 L4,-8 L2,-6 L3,-3 L0,-5 L-3,-3 L-2,-6 L-4,-8 L-1,-8 Z" fill="#f4ca55" stroke="#000" stroke-width=".9"/><circle cx="-3" cy="1" r="1.3" fill="#e77a6a"/><circle cx="3" cy="4" r="1.3" fill="#f4ca55"/><circle cx="-4" cy="6" r="1.2" fill="#f4ca55"/>',
    trophy:'<path d="M-5,-8 H5 V-2 Q5,3 0,4 Q-5,3 -5,-2 Z" fill="currentColor"'+outline+'/><path d="M-5,-6 H-9 V-2 Q-9,1 -4,1 M5,-6 H9 V-2 Q9,1 4,1 M0,4 V8 M-5,9 H5" fill="none"'+outline+' stroke-linecap="round"/><path d="M0,-5 L1,-3 L3,-3 L1.5,-1 L2,1 L0,0 L-2,1 L-1.5,-1 L-3,-3 L-1,-3 Z" fill="#fff2b4"/>',
    football:'<path d="M-8,-7 L-3,-6 L-3,-1 L1,2 L5,3 Q8,4 7,7 H-9 V2 L-8,-1 Z" fill="currentColor"'+outline+'/><path d="M-9,7 H7 V9 H-9 Z" fill="#f5dfaf" stroke="#000" stroke-width="1.3"/><path d="M-3,0 L-6,1 M0,2 L-3,3 M-6,9 V10 M2,9 V10" fill="none" stroke="#000" stroke-width="1.3" stroke-linecap="round"/><circle cx="5" cy="-4" r="5" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M5,-6.5 L7.5,-4.5 L6.5,-2 H3.5 L2.5,-4.5 Z M1,-7 L2,-8 M9,-7 L8,-8 M1,0 L2,-1 M9,0 L8,-1" fill="#25332d"/><path d="M5,-9 V-6.5 M2.5,-4.5 L0,-4 M7.5,-4.5 L10,-4 M3.5,-2 L2,0 M6.5,-2 L8,0" stroke="#25332d" stroke-width=".8"/>',
    breakfast:'<g transform="scale(.86)"><path d="M-7,7 V-2 C-11,-7 -3,-11 1,-7 C5,-9 9,-5 5,-2 V7 Z" fill="#c48b45"'+outline+'/><path d="M-3,9 V0 C-7,-5 1,-9 5,-5 C9,-7 12,-3 8,0 V9 Z" fill="#f6d99a"'+outline+'/><path d="M0,6 V1 Q3,-2 5,1 V6 Z" fill="#e7ae5c"/><rect x="1" y="2" width="4" height="3" rx=".7" fill="#ffe066"/></g>',
    'plan-padel':'<g transform="rotate(-28)"><path d="M-1.5,2 H1.5 V9 H-1.5 Z" fill="#e5b275"'+outline+'/><ellipse cy="-3" rx="5.8" ry="6.5" fill="currentColor"'+outline+'/><g fill="#263328"><circle cx="-2" cy="-5" r=".7"/><circle cx="2" cy="-5" r=".7"/><circle cx="-2" cy="-1" r=".7"/><circle cx="2" cy="-1" r=".7"/><circle cy="-3" r=".7"/></g></g><circle cx="6.5" cy="5.5" r="3" fill="#ffe066"'+outline+'/><path d="M5,3 Q8,5 7,8" fill="none" stroke="#fff" stroke-width="1"/>',
    'plan-dance':'<circle cx="-4" cy="-7" r="2.1" fill="#f2c49f"'+outline+'/><circle cx="4" cy="-6" r="2.1" fill="#f2c49f"'+outline+'/><path d="M-6,-4 H-2 L0,2 H-6 Z" fill="#325ab3"'+outline+'/><path d="M2,-3 H6 L9,5 H0 Z" fill="currentColor"'+outline+'/><path d="M-5,2 L-7,9 M-2,2 L0,8 M2,5 L1,9 M6,5 L8,8 M-6,-3 L-9,-6 M-2,-3 L2,-2 M6,-2 L9,-5" fill="none"'+outline+' stroke-linecap="round"/>',
    race:'<path d="M-6,9 V-9" fill="none"'+outline+'/><path d="M-6,-8 Q0,-11 8,-7 V3 Q0,-1 -6,2 Z" fill="#fff"'+outline+'/><path d="M-6,-8 H-2 V-4 H-6 M2,-9 L6,-8 V-4 H2 M-2,-4 H2 V0 H-2 M6,-4 H8 V1 H6" fill="#222"/>',
    'culture-standup':'<path d="M-1,2 V7 M-5,8 H3" fill="none"'+outline+' stroke-linecap="round"/>'
      +'<g transform="rotate(40)"><path d="M-2.1,-3 H2.1 L1.6,4 Q0,6 -1.6,4 Z" fill="currentColor"'+outline+'/>'
      +'<rect x="-3.1" y="-8" width="6.2" height="6" rx="2.8" fill="#dce4ef"'+outline+'/><path d="M-1.6,-5.2 H1.6" stroke="#626d82" stroke-width="1.2" stroke-linecap="round"/></g>',
    'culture-theatre':'<path d="M-8,6.8 V-.1 A8,8 0 0 1 8,-.1 V6.8 Z" fill="currentColor"'+outline+'/>'
      +'<path d="M-5.5,6.6 V.2 A5.5,5.5 0 0 1 5.5,.2 V6.6 Z" fill="#fff" stroke="#000" '+evSymbolStroke(1.05)+'/>'
      +'<path d="M-5.2,.3 Q-5.2,-2 -3.7,-3.5 Q-2,-1.4 0,-1.5 Q2,-1.4 3.7,-3.5 Q5.2,-2 5.2,.3 V6.6 H3.3 Q3.7,3.5 3,1.3 Q1.5,1.3 0,.3 Q-1.5,1.3 -3,1.3 Q-3.7,3.5 -3.3,6.6 H-5.2 Z" fill="#d9bce6" stroke="#552c68" stroke-width=".85" stroke-linejoin="round"/>'
      +'<rect x="-8.5" y="6.5" width="17" height="1.7" rx=".7" fill="#fff" stroke="#000" '+evSymbolStroke(1.35)+'/>',
    'culture-escape':'<path d="M-8,8 V-7 Q-8,-8 -7,-8 H3 Q4,-8 4,-7 V8 Z" fill="#b8dce8"'+outline+'/>'
      +'<path d="M-7,-7 L0,-5.5 V6.5 L-7,8 Z" fill="currentColor"'+outline+'/><circle cx="-2.6" cy="1" r=".8" fill="#fff1d5"/>'
      +'<path transform="translate(-.6 0)" d="M3.3,1.9 A3,3 0 1 1 6.4,4.6 L4.6,6.4 H3.3 V7.7 H.8 V5.6 Z M5.4,.9 A.85,.85 0 1 0 7.1,.9 A.85,.85 0 1 0 5.4,.9 Z" fill="#f5cb6b" fill-rule="evenodd"'+outline+'/>',
    'culture-other':'<g transform="rotate(-14)"><path d="M-7.8,-5 H7.8 V-1.7 A1.7,1.7 0 0 0 7.8,1.7 V5 H-7.8 V1.7 A1.7,1.7 0 0 0 -7.8,-1.7 Z" fill="currentColor"'+outline+'/>'
      +'<path d="M-3.5,-4 V4" stroke="#fff0c8" stroke-width="1.25" stroke-dasharray="1.5 1.2"/>'
      +'<path d="M2.1,-2.8 L3,-.9 L5.1,-.6 L3.6,.8 L4,2.9 L2.1,1.9 L.2,2.9 L.6,.8 L-.9,-.6 L1.2,-.9 Z" fill="#ffe091" stroke="#000" '+evSymbolStroke(1.05)+' stroke-linejoin="round"/></g>',
    rings:'<g transform="rotate(-14 -3.6 .2)"><ellipse cx="-3.6" cy=".2" rx="3.6" ry="5.05" fill="none" stroke="#4c352b" '+evSymbolStroke(4.25,'outline',2.6)+'/>'
      +'<ellipse cx="-3.6" cy=".2" rx="3.6" ry="5.05" fill="none" stroke="#dce6ee" stroke-width="2.6"/></g>'
      +'<g transform="rotate(14 3.65 .85)"><ellipse cx="3.65" cy=".85" rx="3.6" ry="4.8" fill="none" stroke="#4c352b" '+evSymbolStroke(4.25,'outline',2.6)+'/>'
      +'<ellipse cx="3.65" cy=".85" rx="3.6" ry="4.8" fill="none" stroke="#efbb50" stroke-width="2.6"/></g>'
      +'<path d="M-5.8,-3.4q.6-.82 1.6-1.05" fill="none" stroke="#fff" stroke-width="1.05" stroke-linecap="round"/>'
      +'<g transform="translate(3.65 -5.75) scale(1.03)"><path d="M-3.25,-1.15 -1.85,-3.15H1.85L3.25,-1.15 0,2.4Z" fill="#b9dfec" stroke="#4c352b" '+evSymbolStroke(1.15)+' stroke-linejoin="round"/>'
      +'<path d="M-2.7,-1.15H2.7L0,1.95Z" fill="#79bbd3"/><path d="M-1.6,-2.62 -2.35,-1.1h1.7L0,-2.62Z" fill="#f1faff"/></g>',
    culture:'<path d="M-9,-6 Q-5,-3 0,-6 L-1,3 Q-6,9 -9,2 Z" fill="currentColor"'+outline+'/><path d="M0,-8 Q5,-5 9,-8 L8,1 Q4,7 0,0 Z" fill="#fff1d5"'+outline+'/><path d="M-7,-2 H-5 M-3,-2 H-1 M-7,2 Q-4,5 -2,2 M2,-4 H4 M6,-4 H8 M2,1 Q5,-2 7,1" fill="none" stroke="#000" stroke-width="1.3"/>',
    running:'<circle cx="3" cy="-7" r="2.3" fill="#f4cba6"'+outline+'/><path d="M-1,-3 L3,-2 L1,3 L-3,1 Z" fill="currentColor"'+outline+'/><path d="M-1,-3 L-5,-3 L-7,0 M3,-2 L5,1 H9 M1,3 L5,5 L3,9 M-3,1 L-5,6 H-9" fill="none"'+outline+' stroke-linecap="round"/>',
    snack:'<path d="M-2,-4 H6 V2 Q6,6 2,6 Q-2,6 -2,2 Z" fill="currentColor"'+outline+'/><path d="M6,-3 H8 Q11,1 6,2 M-3,8 H9" fill="none"'+outline+' stroke-linecap="round"/><path d="M0,-9 Q-2,-7 0,-6 M4,-9 Q2,-7 4,-6" fill="none" stroke="#000" stroke-width="1"/><path d="M-9,1 L-4,-1 L-3,6 H-9 Z" fill="#f5d08a"'+outline+'/><path d="M-8,3 H-5" stroke="#8b5e34" stroke-width="1.3"/>',

    brunch:'<ellipse cy="3" rx="9" ry="5" fill="currentColor"'+outline+'/><path d="M-6,2 C-9,-4 -3,-7 0,-4 C6,-8 10,0 5,4 C1,8 -2,4 -6,2 Z" fill="#fff7df"'+outline+'/><circle cx="1" cy="0" r="3" fill="#f8bd36"/>',
    bowling:'<path d="M3,-9 C-1,-9 0,-5 1,-3 C2,0 -2,3 0,8 H7 C9,3 5,0 6,-3 C7,-5 7,-9 3,-9 Z" fill="#fff5e3"'+outline+'/><path d="M1,-3 H6 M1,-1 H6" stroke="#d74756" stroke-width="1.5"/><circle cx="-4" cy="4" r="5" fill="currentColor"'+outline+'/><circle cx="-5" cy="2" r=".9"/><circle cx="-2.5" cy="2.5" r=".9"/><circle cx="-4" cy="4.5" r=".9"/>',
    cinema:'<g transform="scale(.86)"><rect x="-9" y="-3" width="18" height="12" rx="1.5" fill="#202124"'+outline+'/><path d="M-9,-3 L-10,-7 L7,-10 L8,-6 Z" fill="#e9edf3"'+outline+'/><path d="M-5,-8 L-2,-5 M1,-9 L4,-6" stroke="#000" stroke-width="2"/><path d="M-5,1 H5 M-5,5 H2" stroke="#fff2da" stroke-width="1.6" stroke-linecap="round"/></g>',
    pingpong:'<g transform="rotate(-35)"><path d="M-1.5,2 H1.5 V9 H-1.5 Z" fill="#d6a365" stroke="#000" stroke-width="1.4"/><ellipse cy="-3" rx="5.5" ry="6.5" fill="currentColor"'+outline+'/></g><circle cx="7" cy="-5" r="2.5" fill="#fff" stroke="#000" stroke-width="1.4"/>',
    /* v666, redibujados en v671 con las elecciones de Ángel (revisión con Codex, 18/12): Retransmisión y Televisión
       con el mismo televisor, Online sin base, Partido de fútbol con balón, Quedar con y Videollamada con (antes «Reunión con»). */
    broadcast:'<path d="M-3.5,-8.6 0,-5.3 3.5,-8.6 M-5,6.3l-1.6,2.2 M5,6.3l1.6,2.2" fill="none" stroke="#292329" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><rect x="-8.6" y="-5.3" width="17.2" height="12" rx="2" fill="currentColor" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><rect x="-6.9" y="-3.9" width="13.8" height="9.3" rx="1.25" fill="#d7efe5" stroke="#292329" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round"/>',
    'broadcast-online':'<rect x="-7.65" y="-5.75" width="15.3" height="11.55" rx="1.5" fill="currentColor" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><rect x="-6" y="-4.2" width="12" height="8.4" rx="1" fill="#d7efe5"/><path d="M-2.2,-3.05 3.2,0 -2.2,3.05Z" fill="#2e7055" stroke="#292329" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/>',
    'broadcast-tv':'<path d="M-3.5,-8.6 0,-5.3 3.5,-8.6 M-5,6.3l-1.6,2.2 M5,6.3l1.6,2.2" fill="none" stroke="#292329" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><rect x="-8.6" y="-5.3" width="17.2" height="12" rx="2" fill="currentColor" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><rect x="-6.9" y="-3.9" width="13.8" height="9.3" rx="1.25" fill="#d7efe5" stroke="#292329" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round"/>',
    meet:'<path d="M-8.55,7.6V5.65a4.55,4.55 0 0 1 9.1,0V7.6Z" fill="currentColor" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-.55,7.6V5.65a4.55,4.55 0 0 1 9.1,0V7.6Z" fill="#ffdeaa" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-4" cy="-2.25" r="2.65" fill="#f2bc94" stroke="#292329" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4" cy="-2.25" r="2.65" fill="#d89a74" stroke="#292329" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>',
    'video-call':'<rect x="-8.6" y="-7" width="17.2" height="12.8" rx="2" fill="currentColor" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><rect x="-6.9" y="-5.15" width="13.8" height="9.1" rx="1.15" fill="#e9f5fc" stroke="#292329" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,-5v8.7 M0,6v2.55 M-3.5,8.55h7" fill="none" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-3.45" cy="-2.05" r="1.38" fill="#f2bc94" stroke="#292329" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="3.45" cy="-2.05" r="1.38" fill="#d89a74" stroke="#292329" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5.5,2.6a2.05,2.05 0 0 1 4.1,0Z M1.4,2.6a2.05,2.05 0 0 1 4.1,0Z" fill="#83b1e2" stroke="#292329" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/>',
    'football-tv':'<path d="M-3.5,-8.6 0,-5.3 3.5,-8.6 M-5,6.3l-1.6,2.2 M5,6.3l1.6,2.2" fill="none" stroke="#292329" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><rect x="-8.6" y="-5.3" width="17.2" height="12" rx="2" fill="currentColor" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><rect x="-6.9" y="-3.9" width="13.8" height="9.3" rx="1.25" fill="#d7efe5" stroke="#292329" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="0.75" r="3.85" fill="#fffefa" stroke="#292329" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,-.95 1.7,.1 1.05,2.1H-1.05L-1.7,.1Z" fill="#292329" stroke="#292329" stroke-width="0.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,-.95V-2.95 M1.7,.1l1.9,-.9 M1.05,2.1l1.3,1.55 M-1.05,2.1l-1.3,1.55 M-1.7,.1l-1.9,-.9" fill="none" stroke="#292329" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/>',
    /* v674: Copas vuelve como plan propio del grupo Noche: copa de cóctel con aceituna. */
    cocktail:'<path d="M0,1.5 V7.5 M-4.5,8.4 H4.5" fill="none"'+outline+' stroke-linecap="round"/><path d="M-8,-6.6 H8 L0,1.8 Z" fill="currentColor"'+outline+'/><path d="M-5.2,-3.8 H5.2" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".75"/><path d="M2.5,-3 L6.6,-8.4" stroke="#000" stroke-width="1.2" stroke-linecap="round"/><circle cx="4.4" cy="-5.6" r="1.9" fill="#9bc25a" stroke="#000" stroke-width="1.1"/>',
    boardgames:'<rect x="-9" y="-5" width="11" height="12" rx="2" transform="rotate(-12)" fill="currentColor"'+outline+'/><rect x="-1" y="-7" width="10" height="12" rx="2" transform="rotate(12)" fill="#f9d375"'+outline+'/><g fill="#000"><circle cx="-6" cy="-1" r="1"/><circle cx="-3" cy="3" r="1"/><circle cx="3" cy="-4" r="1"/><circle cx="6" cy="0" r="1"/></g>',
    lecture:'<rect x="-9" y="-9" width="18" height="11" rx="1" fill="#e7edf5"'+outline+'/><path d="M1,-6 H6 M1,-3 H5" stroke="currentColor" stroke-width="1.6"/><circle cx="-4" cy="-4" r="2.5" fill="#f4cba6" stroke="#000" stroke-width="1.3"/><path d="M-8,3 Q-8,-1 -4,-1 Q0,-1 0,3" fill="currentColor"'+outline+'/><path d="M-7,2 H6 L4,9 H-5 Z" fill="currentColor"'+outline+'/><path d="M2,2 V-1 L4,-2" fill="none" stroke="#000" stroke-width="1.3"/>'
  };
  return shapes[shape]?(shape==='boardgames'?'<g transform="scale(.82)">'+shapes[shape]+'</g>':shapes[shape]):null;
}
function evHeartShapeInner(color,bw){
  return '<path d="M0,8 C-3,5 -9,1 -9,-3 C-9,-9 -2,-10 0,-5 C2,-10 9,-9 9,-3 C9,1 3,5 0,8 Z" fill="'+(color||'currentColor')+'" stroke="#000" '+evSymbolStroke(bw||EV_SHAPE_BW)+' stroke-linejoin="round"/>';
}
function evCakeShapeInner(color){
  return '<path d="M0,-9 C-4,-5 3,-4 2,-7 Z" fill="#ffcc52" stroke="#000" '+evSymbolStroke(1.5)+' stroke-linejoin="round"/>'
    +'<path d="M0,-4 V0" stroke="#000" '+evSymbolStroke(2)+'/><rect x="-8" y="-1" width="16" height="9" rx="1.5" fill="'+(color||'currentColor')+'" stroke="#000" '+evSymbolStroke(EV_SHAPE_BW)+'/>'
    +'<path d="M-8,0 Q-8,-2 -6,-2 H6 Q8,-2 8,0 V2 Q6,4 4,2 Q2,0 0,2 Q-2,4 -4,2 Q-6,0 -8,2 Z" fill="#fff0d6" stroke="#000" '+evSymbolStroke(1.5)+' stroke-linejoin="round"/>';
}
/* Plan de cumpleaños (v575): como el romántico, pero con la tarta. Son
   excluyentes y el plan «Cumpleaños» no repite la tarta. */
function evIsBirthdayPlan(ev){return !!ev&&getEvKind(ev)==='puntual'&&evIsPlan(getEvType(ev))&&getEvType(ev)!=='Cumpleaños'&&ev.birthday===true;}
/* Plan en duda: independiente de romántico/cumpleaños; añade «?» abajo a la izquierda. */
function evIsDoubtPlan(ev){return !!ev&&getEvKind(ev)==='puntual'&&evIsPlan(getEvType(ev))&&ev.doubt===true;}
/* Distintivo de un plan: null o {mark:'romantic'|'birthday'|null,doubt:bool}.
   Acepta también los valores antiguos true/'romantic'/'birthday'. */
function evBadge(mark,doubt){return mark||doubt?{mark:mark||null,doubt:!!doubt}:null;}
function evBadgeParts(b){return !b?{mark:null,doubt:false}:typeof b==='object'?{mark:b.mark||null,doubt:!!b.doubt}:{mark:b==='birthday'?'birthday':'romantic',doubt:false};}
/* El tipo «Cumpleaños» no repite la tarta, pero sí conserva la duda. */
function evBadgeForType(b,type){var p=evBadgeParts(b);return evBadge(p.mark==='birthday'&&type==='Cumpleaños'?null:p.mark,p.doubt);}
function evBadgeTitle(b){var p=evBadgeParts(b);return [p.mark==='birthday'?'Plan de cumpleaños':p.mark?'Plan romántico':'',p.doubt?'En duda':''].filter(Boolean).join(' · ');}
function evPlanBadge(ev){return evBadge(evIsBirthdayPlan(ev)?'birthday':evIsRomantic(ev)?'romantic':null,evIsDoubtPlan(ev));}
function evDoubtInner(){
  /* Opción B: deja margen entre el signo y el contorno incluso en el distintivo. */
  return '<circle r="8.6" fill="#a94a15" stroke="#64321b" stroke-width="1.45"/>'
    +'<path d="M-2.65,-2.05 C-2.65,-3.6 -1.35,-4.55 .1,-4.55 C1.65,-4.55 2.65,-3.6 2.65,-2.25 C2.65,-.45 0,-.17 0,1.35" fill="none" stroke="#fff8eb" stroke-width="1.85" stroke-linecap="round"/>'
    +'<circle cy="4.3" r="1.05" fill="#fff8eb"/>';
}
function evDoubtBadgeSvg(){return '<g class="ev-doubt-badge" transform="translate(-7 7) scale(.44)"><circle r="11" fill="var(--surface,#fff)"/>'+evDoubtInner()+'</g>';}
function evPlanFlagSvg(inner){return '<svg viewBox="-10 -10 20 20" preserveAspectRatio="xMidYMid meet">'+inner+'</svg>';}
function evBirthdayFlagInner(){return evCakeShapeInner(evTypeColor('puntual','Cumpleaños'));}
function evBirthdayBadgeSvg(){
  return '<g class="ev-birthday-badge" transform="translate(7 7) scale(.44)"><circle r="11" fill="var(--surface,#fff)"/><g transform="scale(.9)">'+evBirthdayFlagInner()+'</g></g>';
}
function evRomanticFlagInner(){return evHeartShapeInner('#b43768');}
function evRomanticBadgeSvg(){
  return '<g class="ev-romantic-badge" transform="translate(7 7) scale(.44)"><circle r="11" fill="var(--surface,#fff)"/><g transform="scale(.86)">'+evRomanticFlagInner()+'</g></g>';
}
function evShapeSvg(shape,romantic){
  /* Las siluetas de rutina (mancuerna, pala, bailarin) tambien se pueden
     elegir como forma para un evento puntual de tipo Otros. */
  if(typeof RUT_ICON_LABEL!=='undefined'&&RUT_ICON_LABEL[shape]&&typeof rutIconSvg==='function'){
    return evActivitySvg(shape,RUT_FIXED_COLOR[shape]||'currentColor');
  }
  var bw=EV_SHAPE_BW,inner=evPlanShapeInner(shape)||evManagementShapeInner(shape);
  if(inner){ /* Símbolos de planes con su relleno propio. */
  } else if(shape==='cake'){
    inner=evCakeShapeInner();
  } else if(shape==='medical'){
    inner='<rect x="-9" y="-7.5" width="18" height="15" rx="2" fill="#fff" stroke="#000" '+evSymbolStroke(bw)+'/><path d="M-5,0 H5 M0,-5 V5" fill="none" stroke="#e03131" '+evSymbolStroke(3.4,'cross')+'/>';
  } else if(shape==='phone'){
    inner='<path d="M-7,-8 C-10,-6 -8,1 -3,5 C1,9 6,10 8,7 L8,4 L3,1 L1,3 C-1,2 -3,0 -4,-2 L-2,-4 L-5,-8 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/>';
  } else if(shape==='scissors'||shape==='comb'){
    inner='<path d="M-5,4 L5.5,-8 Q7,-7 5,-3 L0,3 Z M5,4 L-5.5,-8 Q-7,-7 -5,-3 L0,3 Z" fill="#dbe3e9" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/>'
      +'<circle cx="-5" cy="5.5" r="3" fill="#8b5e34" stroke="#000" '+evSymbolStroke(bw)+'/><circle cx="5" cy="5.5" r="3" fill="#8b5e34" stroke="#000" '+evSymbolStroke(bw)+'/><circle cy=".5" r="1" fill="#000"/>';
  } else if(shape==='barbecue'){
    inner='<path d="M-5,3 L-7,9 M5,3 L7,9 M-5,7 H5" fill="none" stroke="#000" '+evSymbolStroke(bw)+' stroke-linecap="round"/>'
      +'<path d="M-8,-2 H8 L6,4 H-6 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/>'
      +'<ellipse cy="-2" rx="8" ry="2.7" fill="#48515c" stroke="#000" '+evSymbolStroke(bw)+'/><path d="M-4,-3.5 V-.5 M0,-4 V0 M4,-3.5 V-.5" stroke="#eef1f5" stroke-width="1.2"/>'
      +'<path d="M-3,-6 Q-5,-7 -3,-9 M3,-6 Q1,-7 3,-9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>';
  } else if(shape==='tooth'){
    inner='<path d="M0,-6 C-9,-12 -10,-3 -7,2 C-6,5 -6,9 -3,9 C-1,9 -2,2 0,2 C2,2 1,9 3,9 C6,9 6,5 7,2 C10,-3 9,-12 0,-6 Z" fill="#e8f7fa" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/><path d="M-4,-4 Q-2,-5 0,-3" fill="none" stroke="#16859b" stroke-width="1.3" stroke-linecap="round"/>';
  } else if(shape==='heart'){
    inner=evHeartShapeInner();
  } else if(shape==='meal'){
    inner='<rect x="-11" y="-9" width="22" height="18" rx="2" fill="#ead6b4" stroke="#b59a72" stroke-width=".7"/><circle r="5.1" fill="currentColor" stroke="#000" stroke-width="1.3"/><circle r="3.4" fill="#fff7e6" stroke="#000" stroke-width=".7"/>'
      +'<path d="M-9,-7 V-3 Q-9,-1 -7.5,-1 Q-6,-1 -6,-3 V-7 M-7.5,-7 V-3 M-7.5,-1 V7" fill="none" stroke="#000" stroke-width="1.25" stroke-linecap="round"/>'
      +'<path d="M8.5,-7 Q6,-5 6,0 H8.5 Z" fill="#e6e9eb" stroke="#000" stroke-width="1.1" stroke-linejoin="round"/><path d="M8.5,0 V7" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>';
  } else if(shape==='dinner'){
    inner='<path d="M-9,6 A9,9 0 0 1 9,6 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+'/><path d="M-9,8 H9 M0,-3 V-5" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round"/><path d="M5,-9 A4,4 0 1 0 9,-5 A4,4 0 0 1 5,-9" fill="#ffe7a1" stroke="#000" stroke-width="1.2"/>';
  } else if(shape==='disco'){
    inner='<path d="M0,-10 V-7" stroke="#000" stroke-width="1.6"/><circle cy="1" r="8" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+'/><path d="M-7,-2 H7 M-7,3 H7 M-4,7 Q-8,1 -4,-6 M4,7 Q8,1 4,-6 M0,-7 V9" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M-9,-8 V-4 M-11,-6 H-7 M8,-8 V-4 M6,-6 H10" stroke="#000" stroke-width="1.1"/>';
  } else if(shape==='repair'){
    inner='<path d="M-7,9 L-9,7 L1,-3 Q-1,-8 4,-9 L3,-5 L6,-3 L9,-5 Q10,1 4,2 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/><circle cx="-6" cy="6" r="1.2" fill="#fff" stroke="#000" stroke-width=".8"/>';
  } else if(shape==='cooking'){
    inner='<path d="M-7,0 H7 V7 Q7,9 5,9 H-5 Q-7,9 -7,7 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+'/><path d="M-10,2 H-7 M7,2 H10 M-8,-1 H8 M-2,-3 H2" fill="none" stroke="#000" stroke-width="1.7" stroke-linecap="round"/><path d="M-4,-4 Q-6,-6 -4,-8 M1,-5 Q-1,-7 1,-9 M5,-4 Q3,-6 5,-8" fill="none" stroke="#000" stroke-width="1.2" stroke-linecap="round"/>';
  } else if(shape==='planet'||shape==='moon'){
    /* Alias para que los eventos existentes adopten también la nueva luna. */
    inner='<path d="M3,-8 A8.5,8.5 0 1 0 8,4 A8,8 0 0 1 3,-8 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/>';
  } else if(shape==='party'){
    inner='<path d="M-8,-7 H8 L1,2 V7 H5 V9 H-5 V7 H-1 V2 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/><path d="M-5,-4 H5 M2,-4 L6,-9" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>';
  } else if(shape==='beer'){
    inner='<path d="M4,-2 H6 Q9,-2 9,1.5 Q9,5 6,5 H4" fill="none" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/><path d="M-7,-4 H5 V8 H-7 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/><path d="M-7,-3 C-11,-5 -7,-9 -4,-7 C-3,-10 2,-10 3,-7 C7,-8 8,-3 4,-3 Z" fill="#fff" stroke="#000" '+evSymbolStroke(bw)+'/><path d="M-3,0 V5 M1,0 V5" stroke="#000" stroke-width="1" opacity=".4"/>';
  } else if(shape==='mountain'){
    inner='<path d="M-9,8 L-1,-8 L9,8 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/><path d="M-4,-2 L-1,-8 L3,-2 L0,-3 L-2,-1 Z" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/>';
  } else if(shape==='x-thick'||shape==='x-thin'){
    var swIn=5;
    var swOut=swIn+bw*2;
    var d=shape==='x-thin'?'M-5.5,0 H5.5 M0,-5.5 V5.5':'M-6,-6 L6,6 M-6,6 L6,-6';
    inner='<path d="'+d+'" stroke="#000" '+evSymbolStroke(swOut,'cross-outline',swIn)+' stroke-linecap="round" fill="none"/>'
        + '<path d="'+d+'" stroke="currentColor" '+evSymbolStroke(swIn,'cross')+' stroke-linecap="round" fill="none" class="ev-shape-x-color"/>';
  } else if(shape==='circle'){
    inner='<circle cx="0" cy="0" r="'+(9-bw/2)+'" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+'/>';
  } else if(shape==='square'){
    inner='<rect x="-8" y="-8" width="16" height="16" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+'/>';
  } else if(shape==='diamond'){
    /* Se conserva el identificador para actualizar también eventos y backups antiguos. */
    inner='<polygon points="-4.2,-7.5 4.2,-7.5 8.5,0 4.2,7.5 -4.2,7.5 -8.5,0" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/>';
  } else if(shape==='wave'||shape==='x-outline'||shape==='circle-plus'){
    /* Trazo de rotulador inclinado; las coordenadas dejan margen al trazo
       dentro del viewBox habitual, sin agrandar el hueco del marcador. */
    var line=shape==='wave'?'M-7.5,0 C-5.6,-6 -1.9,-6 0,0 C1.9,6 5.6,6 7.5,0'
      :shape==='x-outline'?'M-5.5,-6 L5.5,6 M-5.5,6 L5.5,-6'
      :'M6.5,0 C6.7,8.6 -7.3,8.6 -7,0 C-7.1,-8.6 7.1,-8.6 6.5,0 M-3.4,0 H3.4 M0,-3.4 V3.4';
    var path=' d="'+line+'" transform="skewX(-10)" fill="none" stroke-linecap="'+(shape==='x-outline'?'square':'round')+'" stroke-linejoin="round"';
    inner='<path'+path+' class="ev-shape-halo" stroke="var(--ev-marker-halo, var(--surface))" '+evSymbolStroke(4.2,'halo')+'/>'
      +'<path'+path+' stroke="currentColor" '+evSymbolStroke(3,'ink')+'/>';
  } else if(shape==='cloud'){
    inner='<path d="M-6,6 H6 C9.5,6 9.5,-2 7,-2 C7,-8 0,-9 -2,-5 C-7,-8 -10,-3 -7,0 C-10,1 -9.5,6 -6,6 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/>';
  } else if(shape==='petal'){
    inner='<path d="M0,-8 C4,-8 4,-4 3,-2 C10,-6 12,2 5,3 C11,9 3,12 0,6 C-3,12 -11,9 -5,3 C-12,2 -10,-6 -3,-2 C-4,-4 -4,-8 0,-8 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/>';
  } else if(shape==='leaf'){
    // Conserva leaf para actualizar también los eventos y copias existentes.
    inner='<path d="M2,-2 L7,-9" fill="none" stroke="#000" '+evSymbolStroke(3)+' stroke-linecap="round"/><path d="M-2,-3 L4,1 L1,9 Q-5,8 -9,3 Z" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+' stroke-linejoin="round"/><path d="M-2,0 L-6,5 M1,2 L-2,7" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><path d="M-7,-8 V-4 M-9,-6 H-5" stroke="#000" stroke-width="1.2" stroke-linecap="round"/>';
  } else { /* rounded */
    inner='<rect x="-9" y="-6" width="18" height="12" rx="4" fill="currentColor" stroke="#000" '+evSymbolStroke(bw)+'/>';
  }
  /* romantic: distintivo de evBadge (o true/'romantic'/'birthday'): corazón o
     tarta abajo a la derecha; la duda, «?» abajo a la izquierda. */
  var parts=evBadgeParts(romantic),badge=(parts.mark==='birthday'?evBirthdayBadgeSvg():parts.mark?evRomanticBadgeSvg():'')+(parts.doubt?evDoubtBadgeSvg():'');
  return '<svg viewBox="-10 -10 20 20" preserveAspectRatio="xMidYMid meet"'+(badge?' overflow="visible"':'')+'>'+inner+badge+'</svg>';
}
/* Marcador "+N" (4ª posición cuando hay más de 4 eventos puntuales en un día):
   círculo blanco con borde negro y un + negro. Mismo grosor de borde. */
function evMorePlusSvg(){
  return '<svg viewBox="-10 -10 20 20" preserveAspectRatio="xMidYMid meet">'
    +'<circle cx="0" cy="0" r="'+(9-EV_SHAPE_BW/2)+'" fill="#fff" stroke="#000" stroke-width="'+EV_SHAPE_BW+'"/>'
    +'<path d="M-4.6,0 H4.6 M0,-4.6 V4.6" stroke="#000" stroke-width="'+(EV_SHAPE_BW+.6)+'" stroke-linecap="round"/>'
    +'</svg>';
}

// Paleta variada para viajes (determinista según id del evento)
var _VIAJE_BLUES=['#e879a8','#f0b45c','#4ecdc4','#a18cd1','#56c596'];
function evTravelColor(evId){
  var h=0,id=String(evId||'');
  for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))&0x7fffffff;
  return _VIAJE_BLUES[h%_VIAJE_BLUES.length];
}
// Obtiene el tipo de un evento: ev.type (v111+) o fallback a EV_COLOR_TYPES[color]
function getEvType(ev){
  var t=ev.type||EV_COLOR_TYPES[ev.color]||'Otros';
  if(t==='Festivo'||t==='Puente')t='Otros';
  if(t==='Pago hacienda')t='Pago Hacienda'; // Compatibilidad con los eventos guardados.
  if(t==='Actividad cultural')t='Plan cultural';
  if(t==='Otros'&&getEvKind(ev)==='puntual'&&['gym','padel','baile'].indexOf(ev.shape)>=0)t={gym:'Salir a Correr',padel:'Pádel',baile:'Baile'}[ev.shape];
  if(t==='Cerveza')t='Tomar algo'; // Alias: conserva ids, títulos y fechas de eventos antiguos.
  return evPlanType(t);
}
// ¿Se dibuja como BARRA? Desde v241 lo decide la clase: todos los "grandes"
// (Viaje, Asturias, Casa Rural, Otros-grande) son barra, duren 1 día o varios.
// Los "puntuales" nunca son barra: un marcador por cada día que ocupan.
function isEvBarAlways(ev){return getEvKind(ev)==='grande';}
/* Un plan grande de un día sigue siendo barra, pero no es un intervalo. */
function isEvMultiDayPlan(ev){return isEvBarAlways(ev)&&!!ev.end&&ev.end>ev.start;}
// Devuelve el color de visualización (viajes → azul único por evento, resto → color guardado)
function getEvDisplayColor(ev){
  if(!ev)return'#888';
  /* Si el evento es Viaje y conserva un color personalizado distinto al base de Viaje,
     lo respetamos. Sólo los colores base (#38bdf8/#6c8cff) se reemplazan por el azul
     determinista por hash, para que cada viaje tenga matiz distinto. */
  /* Las sesiones de rutina llevan el color de su rutina tal cual: su id cambia
     cada dia, asi que el matiz por hash las pintaria de un color distinto
     cada sesion. */
  if(getEvType(ev)==='Rutina')return ev._rut?rutDisplayColor(ev._rut):ev.color;
  if(getEvKind(ev)==='puntual'&&getEvType(ev)==='Otros'&&evOtherShapeColor(ev.shape))return evOtherShapeColor(ev.shape);
  if(getEvKind(ev)==='puntual'&&evFixedSymbol(getEvType(ev)))return evTypeColor('puntual',getEvType(ev));
  /* Una clase de boda se tine con el color de SU pareja: el morado del tipo
     solo se usa mientras no hay pareja asignada. */
  if(getEvType(ev)==='Ensayos boda'&&ev.boda&&ev.boda.coupleId&&typeof bodaCouple==='function'){
    var _bc=bodaCouple(ev.boda.coupleId);
    if(_bc&&_bc.color)return _bc.color;
  }
  if(ev.color==='#38bdf8'||ev.color==='#6c8cff')return evTravelColor(ev.id);
  return ev.color;
}

// Render color picker reutilizable (paleta 6×6 + color libre + preview)
/* Color contraído (v572, norma de Ángel para todos los menús): una fila con la
   muestra; la paleta solo se despliega al tocarla. _bindColorPicker engancha
   la fila y mantiene la muestra al día. */
function renderColorRow(selHex,prefix,label){
  prefix=prefix||'evCp';
  return '<div class="ev-bficha color-row-ficha"><button type="button" class="ev-bfila color-row" id="'+prefix+'Row" aria-expanded="false" aria-controls="'+prefix+'Panel">'
    +'<span class="ev-bfila-lbl">'+escHtml(label||'Color')+'</span><span class="ev-bfila-val"><i class="color-row-swatch" id="'+prefix+'Swatch" style="background:'+selHex+'"></i><span class="ev-tax-chevron" aria-hidden="true"></span></span></button>'
    +'<div class="color-row-panel" id="'+prefix+'Panel" hidden>'+_renderColorPicker(selHex,false,false,prefix)+'</div></div>';
}
function _renderColorPicker(selHex,_unusedShowLock,_unusedIsLocked,prefix){
  prefix=prefix||'evCp';
  var h='<div class="ev-color-picker" id="'+prefix+'Wrap">';
  h+='<div class="ev-color-grid">';
  for(var i=0;i<EV_COLOR_GRID.length;i++){
    var c=EV_COLOR_GRID[i];
    var sel=c.toLowerCase()===selHex.toLowerCase()?' selected':'';
    h+='<div class="ev-color-dot'+sel+'" data-hex="'+c+'" style="background:'+c+';border-color:'+c+'"></div>';
  }
  h+='</div>';
  h+='<div class="ev-color-custom-row">';
  h+='<input type="color" class="ev-color-native" id="'+prefix+'Native" value="'+selHex+'">';
  h+='<input type="text" class="ev-color-hex-input" id="'+prefix+'Hex" value="'+selHex+'" maxlength="7" spellcheck="false">';
  h+='</div>';
  h+='<div class="ev-color-preview-row">';
  h+='<div class="ev-color-preview-item"><span>Borde</span><div class="ev-color-preview-swatch" style="background:'+selHex+'"></div></div>';
  h+='<div class="ev-color-preview-item"><span>Relleno</span><div class="ev-color-preview-swatch" style="background:'+fakeTrans(selHex,0.65)+'"></div></div>';
  h+='<div class="ev-color-preview-hex" id="'+prefix+'Code">'+selHex+'</div>';
  h+='</div>';
  h+='</div>';
  return h;
}
// Bind color picker events; returns {getColor}
function _bindColorPicker(container,prefix,onChange){
  prefix=prefix||'evCp';
  var wrap=container.querySelector('#'+prefix+'Wrap');
  if(!wrap)return{getColor:function(){return'#888';}};
  var current=wrap.querySelector('.ev-color-dot.selected');
  /* Colores personalizados no están en la rejilla (ningún dot .selected):
     recuperar el color real del input hex, que siempre se pinta con selHex */
  var _hxInit=container.querySelector('#'+prefix+'Hex');
  var curHex=current?current.dataset.hex
    :(_hxInit&&/^#[0-9a-fA-F]{6}$/.test(_hxInit.value)?_hxInit.value:'#38bdf8');
  function updatePreview(hex){
    curHex=hex;
    var dots=wrap.querySelectorAll('.ev-color-dot');
    for(var i=0;i<dots.length;i++){
      if(dots[i].dataset.hex.toLowerCase()===hex.toLowerCase())dots[i].classList.add('selected');
      else dots[i].classList.remove('selected');
    }
    var native=container.querySelector('#'+prefix+'Native');
    var hexInput=container.querySelector('#'+prefix+'Hex');
    var code=container.querySelector('#'+prefix+'Code');
    var previews=wrap.querySelectorAll('.ev-color-preview-swatch');
    if(native)native.value=hex;
    if(hexInput)hexInput.value=hex;
    if(code)code.textContent=hex;
    if(previews[0])previews[0].style.background=hex;
    if(previews[1])previews[1].style.background=fakeTrans(hex,0.65);
    var swatch=container.querySelector('#'+prefix+'Swatch');
    if(swatch)swatch.style.background=hex;
    if(onChange)onChange(hex);
  }
  var row=container.querySelector('#'+prefix+'Row'),panel=container.querySelector('#'+prefix+'Panel');
  if(row&&panel)row.addEventListener('click',function(){panel.hidden=!panel.hidden;row.setAttribute('aria-expanded',String(!panel.hidden));});
  wrap.addEventListener('click',function(e){
    var dot=e.target.closest('.ev-color-dot');
    if(dot&&dot.dataset.hex){updatePreview(dot.dataset.hex);}
  });
  var native=container.querySelector('#'+prefix+'Native');
  if(native)native.addEventListener('input',function(){updatePreview(native.value);});
  var hexInput=container.querySelector('#'+prefix+'Hex');
  if(hexInput)hexInput.addEventListener('change',function(){
    var v=hexInput.value.trim();
    if(/^#[0-9a-fA-F]{6}$/.test(v))updatePreview(v);
    else hexInput.value=curHex;
  });
  return{
    getColor:function(){return curHex;},
    /* Permite fijar el color desde fuera (ej: al cambiar de categoria, la
       paleta salta al color propio de esa categoria) */
    setColor:function(hex){if(/^#[0-9a-fA-F]{6}$/.test(hex))updatePreview(hex);}
  };
}

