// Paneles secundarios y accesos alternativos a capturas compartidas.
module.exports=function extendSecondary({add,link,get,edges}){
  add('home-sync','Sync Kairo','Inicio','mail-calendar-connect',[
    {fill:'[data-invoice-field="kairoUrl"]',value:'https://gestify-atlas.test.ts.net/facturas/'},
    '#invoiceSettingsSave','#invoiceBack','#homeSyncBtn'
  ],'#homeSyncDialog[open]',{sources:['js/hours-kairo.js','js/hours-auth.js','js/invoices-ui.js'],note:'Conexión ficticia. La captura termina antes de sincronizar o comprobar el acceso.'});
  add('alarm-in','Alarma · Dentro de','Ajustes','alarm','#alarmInBtn','#alarmInView:not([hidden])',{sources:['js/alarm-panel.js'],back:'#alarmInBack'});
  add('logo','Logotipo de Gestify','Inicio','home','#appLogoBtn','#logoPopup.open',{sources:['js/logo-popup.js'],back:'#logoPopupClose'});
  add('invoice-worked-days','Días trabajados de la factura','Inicio','invoice-current','#invoiceDays summary','#invoiceDays[open]',{scroll:true});
  for(const [id,title,accordion] of [['invoice-client','Factura · Cliente','Cliente y servicio'],['invoice-rate','Factura · Concepto e impuestos','Cálculo'],['invoice-mail','Factura · Correo','Correo Gmail']]){
    const summary='.invoice-body > details > summary:text-is("'+accordion+'")';
    add(id,title,'Inicio',id==='invoice-mail'?'invoice-config-edit--scroll-invoice-rate':'invoice-config-edit',summary,'details[open] > summary:text-is("'+accordion+'")',{scroll:id!=="invoice-mail"});
  }

  add('annual-day-filter','Filtro de vacaciones, festivos y puentes','Eventos','annual','#evAnnVdBtn','#evAnnVdMenu.open');
  link('quad','annual-day-filter','#evAnnVdBtn','Filtro de vacaciones, festivos y puentes');
  add('event-list-sort','Lista de eventos por categoría','Eventos','all-events','[data-sort="categoria"]','[data-sort="categoria"].active');
  add('event-filter-nested','Categorías dentro del filtro','Eventos','event-filter',{click:'.ev-filter-category-group:not([open]) summary',position:{x:295,y:18}},'.ev-filter-category-group[open] .ev-type-options');
  add('event-card-color','Cambiar color desde la ficha','Eventos','day','#evDColorBtn','#evDColorSection');
  add('event-management-picker','Selector de gestiones','Eventos','event-new','.ev-plan-more[data-picker="management"]','#evPlanPickerOv.open',{sources:['js/events-plan-picker.js']});
  add('event-others','Otros puntual · color y forma','Eventos','event-new','#evFTypePicker [data-type="Otros"]','#evFShapePicker',{scroll:true});
  add('event-color','Paleta de color de un evento','Eventos','event-others','#evFCpRow','#evFCpPanel:not([hidden])',{scroll:true,sources:['js/events-picker-color.js']});
  add('event-travel','Nuevo viaje · datos e Ida y vuelta','Eventos','event-large-new','#evFTypePicker [data-type="Viaje"]','.ev-viaje-card');
  add('event-travel-fields','Ida y vuelta · hora, transporte y conductor','Eventos','event-travel','[data-tramo="ida"].ev-viaje-chk','.ev-viaje-tramo[data-tramo="ida"] .ev-viaje-campos');
  add('event-other-bar','Otros grande · grosor de la barra','Eventos','event-large-new','#evFTypePicker [data-type="Otros"]','#evFBarPicker');
  add('event-tax-model','Elegir modelo fiscal','Eventos','event-management-picker',['#evPlanPickerOv [data-type="Presentar Modelo"]','#evPlanConfirm'],'#evFTaxTrigger');
  add('event-tax-model-menu','Modelos fiscales disponibles','Eventos','event-tax-model','#evFTaxTrigger','#evFTaxMenu:not([hidden])');
  add('event-culture','Elegir tipo de plan cultural','Eventos','plan-picker',['#evPlanPickerOv [data-type="Plan cultural"]','#evPlanConfirm'],'#evFCultureBlock');
  add('event-routine-session','Planificar sesión fija desde Eventos','Rutinas','event-new--scroll-event-others','[data-event-routine="fx-rut-gym"]','#evRoutineSave',{sources:['js/events-routines.js','js/rutinas-addition.js']});
  add('event-alarm-time','Hora de la alarma de un evento','Eventos','event-alarm','#evAlarmT','#timePickerOv.open');
  add('calendar-export-dates','Exportar calendario · fechas','Bodas','calendar-export','#evIcsDates summary','#evIcsDates[open]');
  add('calendar-export-routines','Exportar calendario · rutinas por mes','Bodas','calendar-export','#evIcsKinds [data-kind="rutinas"]','#evIcsRoutineMonthWrap:not([hidden])');
  add('calendar-export-selection','Exportar calendario · seleccionados y opciones','Bodas','calendar-export','#evIcsNext','#evIcsOptions:not([hidden])');

  add('wedding-legend','Franjas horarias de Wedding Moves','Bodas','wedding-edit','.boda-legend-box summary','.boda-legend-box[open]');
  add('wedding-open-slots','Wedding Moves · huecos sin asignar','Bodas','weddings','[data-issue="huecos"]','#bodaIssOv.open',{sources:['js/bodas-assign.js']});
  add('wedding-incomplete','Wedding Moves · clases incompletas','Bodas','weddings','[data-issue="incompletas"]','#bodaIssOv.open',{sources:['js/bodas-assign.js']});
  link('wedding-new','dates','#bodaFormMulti','Elegir varios días para añadir clases');
  add('wedding-edit-pack','Editar un pack de clases','Bodas','wedding-config','[data-cfg-edit="packs"]','#bodaCatalogOv.open',{sources:['js/bodas-config.js']});
  add('wedding-edit-room','Editar una sala','Bodas','wedding-config--scroll-wedding-room','[data-cfg-edit="places"]','#bodaCatalogOv.open',{sources:['js/bodas-config.js']});
  add('wedding-edit-duration','Editar una duración','Bodas','wedding-config','[data-cfg-edit="durations"]','#bodaCatalogOv.open',{sources:['js/bodas-config.js']});
  add('wedding-couple-color','Paleta de color de la pareja','Bodas','couple-form','#bodaCpRow','#bodaCpPanel:not([hidden])',{scroll:true});

  add('birthday-new','Nuevo cumpleaños','Cumpleaños','birthdays','#bdAdd','#bdFormOv.open');
  add('birthday-alarm-time','Hora de la alarma de cumpleaños','Cumpleaños','birthday-alarm','#bdAlarmT2','#timePickerOv.open');
  add('birthday-alarm-single','Una alarma de cumpleaños','Cumpleaños','birthday-alarm','#bdAlarmCount1','#bdAlarmCount1.active');
  add('routine-cancel-week','Elegir semana para cancelar una clase','Rutinas','routine-addition','[data-addition-mode="cancel"]','#rutWkOv.open',{sources:['js/rutinas-addition.js','js/rutinas.js']});
  add('routine-cancel-session','Elegir clase para cancelar','Rutinas','routine-cancel-week','.rut-wpick-real [data-week="2026-08-24"]','#rutAdditionOv.open');
  link('routine-cancel-session','routine-history-edit','[data-source-session]','Abrir la ficha de la sesión a cancelar');
  add('routine-flex-form','Nueva rutina · sesiones flexibles','Rutinas','routine-new','[data-rmode="flex"]','[data-rmode="flex"].primary');
  add('routine-week-from','Cambiar el horario desde esta semana','Rutinas','routine-week-edit','#rutWkForward','#rutWkSave');
  add('routine-session-cancelled','Ficha de una sesión cancelada','Rutinas','routine-session','#evDRutSes','#evDRutRecover',{sources:['js/rutinas-sessions.js','js/events-detail.js'],note:'Sesión ficticia marcada en un perfil aislado.'});
  add('routine-session-recover','Elegir día para recuperar la sesión','Rutinas','routine-session-cancelled','#evDRutRecover','#rutRecoveryConfirm',{sources:['js/rutinas-recovery.js']});
  add('routine-session-recovered','Sesión cancelada con recuperación programada','Rutinas','routine-session-recover',[
    '.rut-dpick-real .ev-cell[data-ds="2026-08-22"]','#rutRecoveryConfirm','#rutExtraSave'
  ],'#evDetailOv .rut-recovery-note',{sources:['js/rutinas-sessions.js','js/rutinas-addition.js']});
  add('routine-recovery-choice','Reactivar la original con recuperación enlazada','Rutinas','routine-session-recovered','#evDRutSes','#rutDoneOv.open',{sources:['js/rutinas-sessions.js']});
  add('routine-flex-day','Planificación flexible · elegir sesión','Rutinas','routine-flex','.rut-plan-day:not([disabled])','.rut-plan-day.selected');
  add('study-electric-add','Nueva tarifa en Comparar electricidad','Herramientas','study-electric','#estElectAdd','.electric-card-toggle',{scroll:true,sources:['js/electricity-comparator.js','js/electricity-comparator-inputs.js']});
  add('study-electric-prices','Precios de una tarifa eléctrica','Herramientas','study-electric-add',{scroll:'.electric-fields'},'.electric-fields',{label:'Deslizar hasta los precios de la nueva tarifa'});
  add('study-electric-result','Resultado de comparar electricidad','Herramientas','study-electric-prices',['#estElectCalc',{scroll:'.electric-results'}],'.electric-results',{scroll:true});
  add('econ-work-weekday','Resumen de días por día de la semana','Economía','econ-days',{scroll:'.sy-weekdays'},'.sy-weekdays',{label:'Deslizar · días de la semana',sources:['js/summary.js']});
  add('notes-edit','Editar mis notas','Ajustes','notes','#personalNotesEdit','#personalNotesSave');
  add('contact-edit','Editar datos personales','Ajustes','contacts','#personalDataEdit','#personalDataSave');
  add('mail-edit','Editar correo de horas','Ajustes','mail','#connectionsEdit','#connectionsSave');
  add('macro-edit','Editar conexión de MacroDroid','Ajustes','macro','#connectionsEdit','#connectionsSave');
  add('alarm-past','Confirmar una hora que ya ha pasado','Ajustes','macro-edit',[
    {fill:'#macroAlarmUrlMenu',value:'https://trigger.macrodroid.com/map-alarm-fixture'},
    '#connectionsSave','#connectionsClose','#alarmTestBtn','#drumHour [data-val="9"]','#alarmDaysBtns button','#alarmCreateBtn'
  ],'#alarmPastConfirm',{sources:['js/alarm-panel.js','js/init.js'],note:'La captura se detiene en la advertencia, antes de confirmar el envío.'});
  for(const [id,title,sub] of [['fiscal-brackets','Retención y tramos','irpf'],['fiscal-office','Deducciones por despacho en casa','despacho']]){
    const button='[data-firsub="'+sub+'"]';add(id,title,'Fiscal','fiscal-irpf',button,button+'.active');
  }
  add('personal-period-pause','Paralizar una partida desde una fecha','Fiscal','personal-periods','.personal-pause summary','.personal-pause[open]');
  for(const [kind,group] of [['gas','Energía · gas'],['luz','Energía · electricidad']]){
    add('energy-'+kind+'-total','Resumen · histórico completo',group,'energy-'+kind,'#energySummaryTotal','#energySummaryTotal[aria-pressed="true"]');
  }
  add('energy-import','Importación de histórico de energía','Energía · gas','energy-gas',{file:'#energyStudyFile',name:'historico-ejemplo.json',data:{version:7,energyBills:[{id:'map-import-energy',kind:'gas',supplier:'Gas de ejemplo',number:'FICTICIA',issued:'2026-09-10',start:'2026-09-01',end:'2026-09-04',consumption:10,net:6,gross:7.26,paid:null,notes:'',source:'Factura ficticia'}]}},'.imp-mode-ov.open',{sources:['js/energy-analysis-bind.js','js/energy-import-preview.js']});
  edges.at(-1).selector='#energyImportTop';
  link('energy-luz','energy-import',edges.at(-1).step,'Importar el histórico de electricidad',{selector:'#energyImportTop'});
  for(const [from,selector] of [['calendar','#eventsOverlay'],['birthdays','#eventsOverlay'],['household','#householdOverlay'],['economics','#econOverlay'],['study','#estudioOverlay'],['fiscal','#fiscalOverlay']]){
    link(from,'alarm',selector+' [data-nav="alarm"]','Campana de la cabecera');
  }
  link('wedding-edit','wedding-place','.boda-place-btn','Elegir sala de la clase');
  link('wedding-edit','wedding-couple','.boda-couple-btn','Elegir pareja de la clase');
  link('wedding-edit','wedding-time','.boda-time-btn','Elegir hora de la clase');
  link('birthdays','birthday-person','.bday-upcoming-item[data-bday-idx="0"]','Abrir la ficha de cumpleaños');
  link('event-birthdays','birthday-person','.bday-upcoming-item[data-bday-idx="0"]','Abrir la ficha de cumpleaños');
  link('fiscal-home','gas','[data-hipsub="gas"]','Detalle de gas en consulta');
  link('fiscal-home','electric','[data-hipsub="elect"]','Detalle de electricidad en consulta');
  link('fiscal-home','mortgage','[data-hipsub="detalle"]','Detalle de hipoteca en consulta');
  link('routine-new','time','#rutFTime','Elegir hora de la rutina');
  link('study','fiscal-home','#estGearFiscal','Abrir Hipoteca y Facturas en configuración fiscal');
};
