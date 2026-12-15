/* v654 — Símbolos de color que sustituyen a emojis (Ángel, 15/12/2026). Mismo estilo que los iconos de
   transporte (assets/transporte): marco -10..10, rellenos de color y contorno negro suave de 1,1. */
var APP_SYMBOL_STROKE=' stroke="#000" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"';
var APP_SYMBOLS={
  /* Salas de Wedding Moves */
  'sala-escuela':'<path d="M-8 8.5V-3.5L0-8.5l8 5v12Z" fill="#b197fc"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M-5-1.5h3v2.6h-3ZM2-1.5h3v2.6H2Z" fill="#f3f0ff"'+APP_SYMBOL_STROKE+' stroke-width=".7"/>'
    +'<path d="M-2 8.5V3.6h4v4.9" fill="#7048e8"'+APP_SYMBOL_STROKE+' stroke-width=".8"/>',
  'sala-casa':'<path d="M-6.5-1.5v10h13v-10" fill="#ffe8cc"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M-9 0 0-8 9 0" fill="#f76707"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M-2 8.5V3h4v5.5" fill="#a9733a"'+APP_SYMBOL_STROKE+' stroke-width=".8"/>',
  'sala-pareja':'<path d="M-6.5-1.5v10h13v-10" fill="#ffdeeb"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M-9 0 0-8 9 0" fill="#d6336c"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M0 6.2C-2.6 4.3-3.6 3-3.6 1.8c0-1.6 2.1-2.2 3.6-.6 1.5-1.6 3.6-1 3.6.6 0 1.2-1 2.5-3.6 4.4Z" fill="#e64980"'+APP_SYMBOL_STROKE+' stroke-width=".8"/>',
  'sala-otro':'<path d="M0 9.2S-6.6 2.6-6.6-2.4a6.6 6.6 0 0 1 13.2 0C6.6 2.6 0 9.2 0 9.2Z" fill="#fa5252"'+APP_SYMBOL_STROKE+'/>'
    +'<circle cy="-2.4" r="2.3" fill="#fff"'+APP_SYMBOL_STROKE+' stroke-width=".8"/>',
  'sala-ninguna':'<path d="M0 9.2S-6.6 2.6-6.6-2.4a6.6 6.6 0 0 1 13.2 0C6.6 2.6 0 9.2 0 9.2Z" fill="#dee2e6"'+APP_SYMBOL_STROKE+' stroke-dasharray="2 1.4"/>'
    +'<path d="M-1.9-3.6a1.9 1.9 0 1 1 2.6 1.8c-.6.3-.7.6-.7 1.2" fill="none"'+APP_SYMBOL_STROKE+' stroke-width="1"/><circle cy="1.7" r=".55" fill="#000"/>',
  /* Candado de días cerrados */
  'candado':'<path d="M-4.2-1V-4a4.2 4.2 0 0 1 8.4 0v3" fill="none" stroke="#868e96" stroke-width="2.2" stroke-linecap="round"/>'
    +'<path d="M-4.2-1V-4a4.2 4.2 0 0 1 8.4 0v3" fill="none"'+APP_SYMBOL_STROKE+' stroke-width=".6"/>'
    +'<rect x="-6.5" y="-1.5" width="13" height="10" rx="2" fill="#fab005"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M0 2.2v2.6" stroke="#000" stroke-width="1.6" stroke-linecap="round"/>',
  'candado-abierto':'<path d="M-4.2-1V-4a4.2 4.2 0 0 1 8.2-1.2" fill="none" stroke="#868e96" stroke-width="2.2" stroke-linecap="round"/>'
    +'<path d="M-4.2-1V-4a4.2 4.2 0 0 1 8.2-1.2" fill="none"'+APP_SYMBOL_STROKE+' stroke-width=".6"/>'
    +'<rect x="-6.5" y="-1.5" width="13" height="10" rx="2" fill="#ffe066"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M0 2.2v2.6" stroke="#000" stroke-width="1.6" stroke-linecap="round"/>',
  /* Declaración de la renta */
  'a-pagar':'<circle cx="-2" cy="2" r="6.5" fill="#ffd43b"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M.3-.4a3 3 0 1 0 0 4.8M-6 1.2h4.6M-6 3h4.6" fill="none" stroke="#a87b00" stroke-width="1.1" stroke-linecap="round"/>'
    +'<path d="M6.5 6V-6.5M3.4-3.4 6.5-6.5l3.1 3.1" fill="none" stroke="#e03131" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  'devolucion':'<circle cx="-2" cy="2" r="6.5" fill="#ffd43b"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M.3-.4a3 3 0 1 0 0 4.8M-6 1.2h4.6M-6 3h4.6" fill="none" stroke="#a87b00" stroke-width="1.1" stroke-linecap="round"/>'
    +'<path d="M6.5-6.5V6M3.4 2.9 6.5 6l3.1-3.1" fill="none" stroke="#2f9e44" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  /* Eventos */
  'paleta':'<path d="M0-8.5c-5 0-8.8 3.6-8.8 8.1 0 4.4 3.6 8.4 8.3 8.4 1.7 0 2.2-1.1 1.6-2.2-.7-1.2.1-2.4 1.5-2.4h2.3c2.4 0 4-1.6 4-4C8.9-5.3 5-8.5 0-8.5Z" fill="#f1d3a7"'+APP_SYMBOL_STROKE+'/>'
    +'<circle cx="-4.6" cy="-.6" r="1.7" fill="#fa5252"/>'
    +'<circle cx="-2.4" cy="-4.6" r="1.7" fill="#fab005"/>'
    +'<circle cx="2.4" cy="-5" r="1.7" fill="#40c057"/>'
    +'<circle cx="5.3" cy="-1.6" r="1.7" fill="#228be6"/>'
    +'<circle cx="-3.4" cy="3.9" r="1.4" fill="#fff" stroke="#000" stroke-width=".5"/>'
};
function appSymbolHtml(key,cls,label){
  if(!APP_SYMBOLS[key])return '';
  return '<svg class="app-symbol'+(cls?' '+cls:'')+'" viewBox="-10 -10 20 20"'+(label?' role="img" aria-label="'+label+'"':' aria-hidden="true"')+'>'+APP_SYMBOLS[key]+'</svg>';
}
/* Anillos de boda (Wedding Moves): el mismo símbolo que el plan Boda de Elige tu Plan, en su color. */
function weddingRingsHtml(){return '<span class="emo-sym ring-sym" style="color:'+evTypeColor('puntual','Boda')+'" aria-hidden="true">'+evShapeSvg(evFixedSymbol('Boda'))+'</span>';}
/* Papelera de línea, como la del botón Eliminar de la ficha (toma el color del texto). */
function trashIconHtml(cls){
  return '<svg class="trash-icon'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
/* Bombilla de «Resaltar eventos pasados»: equivalente a la campana de las alarmas. Apagada = contorno en
   el color del texto; encendida = rellena de amarillo con borde negro suave (mismo criterio que bell-on). */
function bulbIconHtml(on){
  /* v658: diseño B (cristal redondo, casquillo con rosca y punta); encendida, además, rayos alrededor. */
  return '<svg class="bulb-icon'+(on?' bulb-on':'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    +'<path class="bulb-glass" d="M12 3.6a6.1 6.1 0 0 0-3.8 10.9c.7.6 1.1 1.3 1.1 2.1h5.4c0-.8.4-1.5 1.1-2.1A6.1 6.1 0 0 0 12 3.6Z"/>'
    +'<path d="M9.3 16.6h5.4v2H9.3ZM9.9 18.6h4.2M11 20.8h2"/>'
    +'<path class="bulb-ray" d="M12 .6v1.4M4.2 3.6l1 1M19.8 3.6l-1 1M1.4 9.8h1.4M21.2 9.8h1.4"/></svg>';
}
