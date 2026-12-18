function evPaymentCoinsSvg(){return '<g stroke="#17130a" stroke-width="1" stroke-linejoin="round"><path d="M-6,-1 V4 Q-2,7 2,4 V-1" fill="#e4ab24"/><ellipse cx="-2" cy="-1" rx="4" ry="1.7" fill="#ffe081"/><path d="M-6,1.5 Q-2,4.5 2,1.5" fill="none"/><circle cx="4" cy="3" r="3.5" fill="#ffd35b"/><path d="M5,1.5 H3.7 Q2.4,3 3.7,4.5 H5 M2.5,2.5 H4.4 M2.5,3.5 H4.4" fill="none" stroke-width=".65" stroke-linecap="round"/></g>';}
function evTaxBuildingSvg(){return '<path d="M-9,-3 L0,-9 L9,-3 Z" fill="currentColor" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/><path d="M-8,-1 H8 V7 H-8 Z" fill="currentColor" stroke="#000" stroke-width="1.2"/><path d="M-6,0 V6 M0,0 V6 M6,0 V6 M-9,9 H9" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>';}
function evUtilityHomeSvg(edge){return '<path d="M-8,-1 L0,-8 L8,-1 V8 H-8 Z" fill="currentColor"'+edge+'/>';}
/* Símbolos y finalización de gestiones; las citas de salud/peluquería no se completan. */
function evManagementShapeInner(shape){
  var edge=' stroke="#000" '+evSymbolStroke(1.6)+' stroke-linejoin="round"',shapes={
    tax:evTaxBuildingSvg().replace(/currentColor/g,'#647db1')+evPaymentCoinsSvg(),
    'tax-form':evTaxBuildingSvg()+'<g transform="translate(-1 5)"><path d="M-4,-9 H3 L6,-6 V-1 H-4 Z" fill="#f6f8ff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/><path d="M3,-9 V-6 H6 M-2,-5 H2 M-2,-3 H2" fill="none" stroke="currentColor" stroke-width="1.2"/></g>',
    payment:'<g transform="translate(0 -2) scale(1.15)">'+evPaymentCoinsSvg()+'</g>',
    appointment:'<rect x="-8" y="-7" width="16" height="15" rx="2" fill="currentColor"'+edge+'/><path d="M-4,-9 V-5 M4,-9 V-5 M-7,-2 H7" stroke="#000" stroke-width="1.6" stroke-linecap="round"/><circle cx="3" cy="4" r="4.8" fill="#fff8e9" stroke="#000" stroke-width="1.3"/><path d="M3,1 V4 L5,5" fill="none" stroke="#000" stroke-width="1.2" stroke-linecap="round"/>',
    'gas-home':evUtilityHomeSvg(edge).replace('currentColor','#65ad83')+'<path d="M1,-4 C0,0 -4,1 -3,4 C-2,8 4,8 4,3 C4,1 2,0 1,-4 Z" fill="#e2572f" stroke="#000" stroke-width="1.1"/><path d="M1,2 C-2,5 1,7 2,5 Z" fill="#ffd27a"/>',
    'electric-home':evUtilityHomeSvg(edge).replace('currentColor','#65ad83')+'<path d="M1,-4 L-3,2 H0 L-1,6 L4,0 H1 Z" fill="#e0a400" stroke="#000" stroke-width="1"/>',
    /* v669: Entrevista de trabajo (maletín) y Acompañar a (dos personas de la mano). */
    interview:'<path d="M-4,-5 V-7.5 Q-4,-9 -2.5,-9 H2.5 Q4,-9 4,-7.5 V-5" fill="none" stroke="#000" stroke-width="1.8"/><rect x="-9.5" y="-5" width="19" height="14" rx="2" fill="currentColor"'+edge+'/><path d="M-9.5,1 H9.5" stroke="#000" stroke-width="1.4"/><rect x="-2" y="-.5" width="4" height="3.5" rx=".8" fill="#ffe08a" stroke="#000" stroke-width="1.1"/>',
    accompany:'<circle cx="-4.5" cy="-6" r="2.6" fill="#f4cba6" stroke="#000" stroke-width="1.2"/><circle cx="4.5" cy="-6" r="2.6" fill="#f4cba6" stroke="#000" stroke-width="1.2"/><path d="M-8.5,9 V0 Q-8.5,-2.5 -4.5,-2.5 Q-1,-2.5 -1,0 V9 Z" fill="currentColor"'+edge+'/><path d="M1,9 V0 Q1,-2.5 4.5,-2.5 Q8.5,-2.5 8.5,0 V9 Z" fill="#ffe6bf"'+edge+'/><path d="M-1,3 H1" stroke="#000" stroke-width="2.2" stroke-linecap="round"/>',
    /* v666: Ir al hospital (edificio con H) y Reunión vecinal (bloque de pisos y vecino). */
    hospital:'<path d="M-9,-3 H-4 V-9 H4 V-3 H9 V9 H-9 Z" fill="#f6faf8"'+edge+'/><path d="M-2.2,-7 V-1 M2.2,-7 V-1 M-2.2,-4 H2.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M-7,1 H-4 M-7,4.5 H-4 M4,1 H7 M4,4.5 H7" stroke="#000" stroke-width="1.4"/><path d="M-2,9 V3.5 H2 V9" fill="#c9edf4" stroke="#000" stroke-width="1.2"/>',
    neighbours:'<rect x="-9" y="-9" width="11" height="18" rx="1" fill="currentColor"'+edge+'/><path d="M-6.5,-6 H-4.8 M-2.2,-6 H-.5 M-6.5,-2.5 H-4.8 M-2.2,-2.5 H-.5 M-6.5,1 H-4.8 M-2.2,1 H-.5" stroke="#fff6dd" stroke-width="2"/><circle cx="5.2" cy="-.5" r="2.5" fill="#f4cba6" stroke="#000" stroke-width="1.2"/><path d="M1,9.5 Q1,3 5.2,3 Q9.5,3 9.5,9.5 Z" fill="#ffe6bf"'+edge+'/>',
    insurance:'<path d="M0,-9 L8,-6 V0 Q8,6 0,9 Q-8,6 -8,0 V-6 Z" fill="currentColor"'+edge+'/><path d="M-4,0 L-1,3 L4,-3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    utilities:'<path d="M-8,-1 L0,-8 L8,-1 V8 H-8 Z" fill="currentColor"'+edge+'/><path d="M1,-4 L-3,2 H0 L-1,6 L4,0 H1 Z" fill="#e0a400" stroke="#000" stroke-width="1"/>',
    invoice:'<path d="M-7,-9 H3 L7,-5 V9 H-7 Z" fill="#f6faf8"'+edge+'/><path d="M3,-9 V-5 H7 M-4,-3 H1 M-4,0 H0" fill="none" stroke="#000" stroke-width="1.2"/><path d="M-3,5 H8 M4,1 L8,5 L4,9" fill="none" stroke="var(--home-tone)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
  };return shapes[shape]||null;
}
function evManagementCheckable(ev){return getEvKind(ev)==='puntual'&&evIsManagement(getEvType(ev))&&['Peluquería','Médico','Ir al hospital','Dentista'].indexOf(getEvType(ev))<0;}
function evManagementDate(ev,ds){return ds&&eventOccursOn(ev,ds)?ds:(ev.end||ev.start);}
function evManagementDone(ev,ds){return tasksData().items.some(function(t){return tasksEventMatches(t,ev,ds)&&t.completedAt!==null;});}
function evManagementCheckHtml(ev,ds){
  if(!evManagementCheckable(ev))return '';
  ds=evManagementDate(ev,ds);
  return '<label class="ev-management-check"><input type="checkbox" id="evManagementDone" style="--chk:#279b64" data-ds="'+ds+'"'+(evManagementDone(ev,ds)?' checked':'')+'><span class="ev-management-state"><span class="ev-management-pending">Pendiente</span><span class="ev-management-complete">Hecho</span></span></label>';
}
function bindEvManagementCheck(wrap,ev){
  var box=wrap.querySelector('#evManagementDone');if(!box)return;
  box.onchange=function(){
    try{tasksSetEventDone(ev,box.dataset.ds,box.checked);tasksUpdateFab();}
    catch(e){box.checked=!box.checked;showToast(e.message,'error');}
  };
}
