/* v654 — Símbolos de color que sustituyen a emojis (Ángel, 15/12/2026). Mismo estilo que los iconos de
   transporte (assets/transporte): marco -10..10, rellenos de color y contorno negro suave de 1,1. */
var APP_SYMBOL_STROKE=' stroke="#000" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"';
/* v671 (revisión con Codex, 18/12/2026): Sala de la escuela, Sin sala y la cartera de la renta
   son los dibujos que Ángel eligió en las rondas de propuestas, con su contorno #292329. */
var APP_SYMBOLS={
  /* Salas de Wedding Moves */
  'sala-escuela':'<path d="M-7.8,8.25V-5.4h15.6V8.25Z" fill="#b197fc" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8.7,-5.4v-2.2H8.7v2.2Z" fill="#7656b1" stroke="#292329" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="-5.65" y="-3.15" width="3.35" height="2.85" rx="0.45" fill="#fbf5ff" stroke="#292329" stroke-width="0.85" stroke-linecap="round" stroke-linejoin="round"/><rect x="2.3" y="-3.15" width="3.35" height="2.85" rx="0.45" fill="#fbf5ff" stroke="#292329" stroke-width="0.85" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2.2,8.25V2.7h4.4v5.55" fill="#ede5ff" stroke="#292329" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>',
  'sala-casa':'<path d="M-6.5-1.5v10h13v-10" fill="#ffe8cc"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M-9 0 0-8 9 0" fill="#f76707"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M-2 8.5V3h4v5.5" fill="#a9733a"'+APP_SYMBOL_STROKE+' stroke-width=".8"/>',
  'sala-pareja':'<path d="M-6.5-1.5v10h13v-10" fill="#ffdeeb"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M-9 0 0-8 9 0" fill="#d6336c"'+APP_SYMBOL_STROKE+'/>'
    +'<path d="M0 6.2C-2.6 4.3-3.6 3-3.6 1.8c0-1.6 2.1-2.2 3.6-.6 1.5-1.6 3.6-1 3.6.6 0 1.2-1 2.5-3.6 4.4Z" fill="#e64980"'+APP_SYMBOL_STROKE+' stroke-width=".8"/>',
  'sala-otro':'<path d="M0 9.2S-6.6 2.6-6.6-2.4a6.6 6.6 0 0 1 13.2 0C6.6 2.6 0 9.2 0 9.2Z" fill="#fa5252"'+APP_SYMBOL_STROKE+'/>'
    +'<circle cy="-2.4" r="2.3" fill="#fff"'+APP_SYMBOL_STROKE+' stroke-width=".8"/>',
  'sala-ninguna':'<path d="M0,8.85C-2,7-6.6,2.7-6.6,-2.1a6.6,6.6 0 0 1 13.2,0C6.6,2.7 2,7 0,8.85Z" fill="#eff1f4" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2.5,-2.15h5" fill="none" stroke="#48505d" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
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
  'a-pagar':'<circle cx="-3.25" cy="-4.1" r="4.05" fill="#f3c664" stroke="#292329" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2.15,-6.1c-2.1-1.35-3.8,2.4-1.75,3.85.6.45 1.1.35 1.75.05M-5.15,-4.7h2.3m-2.3,.95h1.95" fill="none" stroke="#57401d" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8.3,-1.1Q-8.3,-3 -6.4,-3H5.4V7.9H-6.4Q-8.3,7.9-8.3,6Z" fill="#cad6ea" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8.2,-.25H5.4" fill="none" stroke="#292329" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(3.9 3.5)"><circle cx="0" cy="0" r="4.6" fill="#bd3d45" stroke="#292329" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,2.65V-2.35m-1.75,1.75L0,-2.35 1.75,-.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>',
  'devolucion':'<circle cx="-3.25" cy="-4.1" r="4.05" fill="#f3c664" stroke="#292329" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2.15,-6.1c-2.1-1.35-3.8,2.4-1.75,3.85.6.45 1.1.35 1.75.05M-5.15,-4.7h2.3m-2.3,.95h1.95" fill="none" stroke="#57401d" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8.3,-1.1Q-8.3,-3 -6.4,-3H5.4V7.9H-6.4Q-8.3,7.9-8.3,6Z" fill="#cad6ea" stroke="#292329" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8.2,-.25H5.4" fill="none" stroke="#292329" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(3.9 3.5)"><circle cx="0" cy="0" r="4.6" fill="#258467" stroke="#292329" stroke-width="0.95" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,-2.65V2.35m-1.75-1.75L0,2.35 1.75,.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>',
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
