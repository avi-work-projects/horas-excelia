const assert=require('node:assert/strict'),{cargarApp}=require('./entorno');
/* Orden guardado antes de v674: «Reunión con», Montaña y Ponencia con su nombre antiguo; Copas es nuevo. */
const a=cargarApp({}),added=['Fiesta','Navidad','Torneo','Fútbol','Hacer deporte','En mi casa','Copas'];
const oldTypes=['Cena','Baile','Comida',...Object.keys(a.EV_PLAN_SUBTYPES).filter(t=>!added.includes(t)&&!['Cena','Salir a bailar','Comida','Plan exterior'].includes(t)).map(t=>t==='Videollamada con'?'Reunión con':t),'Montaña','Ponencia'];
const oldRows=oldTypes.map((type,i)=>({type,time:i===0?'07:20':i===1?'10:35':i===2?null:'19:45'}));
const raw=JSON.stringify(oldRows);a.appStorage.setItem(a.EV_PLAN_ORDER_KEY,raw);
// Ponencia cede su fila a Plan cultural (ya tiene la suya); Montaña pasa a Plan exterior con su hora.
const expected=oldRows.filter(row=>row.type!=='Ponencia').map(row=>({...row,type:a.evPlanType(row.type)}));
const data=JSON.parse(JSON.stringify(a.evPlanOrderData()));
assert.deepEqual(data.slice(0,expected.length).map(({type,time})=>({type,time})),expected);
assert.deepEqual(data.slice(expected.length).map(({type,time})=>({type,time})),added.map(type=>({type,time:null})));
assert.equal(a.appStorage.getItem(a.EV_PLAN_ORDER_KEY),raw);
assert.equal(a.evPlanReferenceTime('Baile'),'10:35');assert.equal(a.evPlanReferenceTime('Salir a bailar'),'10:35');
assert.equal(a.evPlanReferenceTime('Montaña'),'19:45');assert.equal(a.evPlanReferenceTime('Ponencia'),a.evPlanReferenceTime('Plan cultural'));assert.equal(a.evPlanReferenceTime('Reunión con'),'19:45');
assert(a.evCompareOrder({type:'Baile'},{type:'Comida'})<0);
a.evPlanOrderData()[0].time='00:01';assert.equal(a.evPlanOrderData()[0].time,'07:20');
for(const type of added){
 assert(a.evIsPlan(type));assert(a.EV_KINDS.puntual.types.includes(type));assert(a.EV_PICKER_GROUPS.plans.types.includes(type));
 assert(a.evFixedSymbol(type));assert.equal(a.evDefaultShape({kind:'puntual',type}),a.evFixedSymbol(type));assert.match(a.evShapeSvg(a.evFixedSymbol(type)),/<(path|circle)/);
 assert.equal(a.evPlanReferenceTime(type),null);
 assert.equal(a.evStartTime({type}),null);
}
const oldEvent={id:'dance-old',type:'Baile',kind:'puntual',title:'Nombre personalizado',start:'2026-08-22',end:'2026-08-22',time:'20:30',color:'#e03131',note:'Conservar'};
const before=JSON.stringify(oldEvent);assert.equal(a.getEvType(oldEvent),'Salir a bailar');assert.equal(JSON.stringify(oldEvent),before);
assert.equal(a.getEvType({type:'Otros',kind:'puntual',shape:'baile'}),'Salir a bailar');
assert.equal(a.evFixedSymbol('Baile'),a.evFixedSymbol('Salir a bailar'));assert.equal(a.evTypeColor('puntual','Baile'),'#e03131');
assert.match(a.renderEvForm(oldEvent),/data-cur-type="Salir a bailar"/);assert(a.renderEvPlanOptions('Salir a bailar').includes('data-type="Salir a bailar"'));
const backup={events:[oldEvent],planOrder:oldRows};assert.doesNotThrow(()=>a.validateImport(backup));assert.equal(JSON.stringify(backup.events[0]),before);
assert.deepEqual(JSON.parse(JSON.stringify(a.validateEvPlanOrder(oldRows))).map(({type,time})=>({type,time})),expected);
assert.throws(()=>a.validateEvPlanOrder([{type:'Baile',time:'10:00'},{type:'Salir a bailar',time:'11:00'}]),/horas/);
assert.throws(()=>a.validateEvPlanOrder([{type:'Cena',time:'12:00'},{type:'Comida',time:'11:00'}]),/horas/);
assert.notEqual(a.evFixedSymbol('Fiesta'),a.evFixedSymbol('Salir de fiesta'));assert.notEqual(a.evFixedSymbol('Fútbol'),a.evFixedSymbol('Retransmisión'));
// v666: «Ver partido fútbol» pasa a ser Retransmisión · Partido de fútbol sin reescribir el evento.
const oldMatch={id:'m',kind:'puntual',type:'Ver partido fútbol',title:'Clásico',start:'2026-11-02',color:'#429867'},matchBefore=JSON.stringify(oldMatch);
assert.equal(a.getEvType(oldMatch),'Retransmisión');assert.equal(a.evPlanOption(oldMatch),'Partido de fútbol');assert.equal(a.evDefaultShape(oldMatch),'football-tv');
assert.equal(a.evTypeColor('puntual','Ver partido fútbol'),'#429867');assert.match(a.renderEvForm(oldMatch),/data-plan-option="Partido de fútbol" aria-pressed="true"/);
assert.doesNotThrow(()=>a.validateImport({events:[oldMatch]}));assert.equal(JSON.stringify(oldMatch),matchBefore);
assert.deepEqual(JSON.parse(JSON.stringify(a.validateEvPlanOrder([{type:'Ver partido fútbol',time:'21:00'}]))).map(r=>r.type),['Retransmisión']);
assert.equal(a.evDefaultShape({kind:'puntual',type:'Retransmisión',broadcast:'Online'}),'broadcast-online');
assert.throws(()=>a.validateImport({events:[{...oldMatch,type:'Retransmisión',broadcast:'Radio'}]}),/retransmisión/);
// Plan cultural sin opción usa la entrada; el antiguo «Otro» se acepta y se ve igual.
assert.equal(a.evDefaultShape({kind:'puntual',type:'Plan cultural'}),'culture-other');assert.equal(a.evDefaultShape({kind:'puntual',type:'Plan cultural',culturalPlan:'Otro'}),'culture-other');
assert.doesNotThrow(()=>a.validateImport({events:[{...oldMatch,type:'Plan cultural',culturalPlan:'Otro'}]}));
assert.equal(a.evDefaultShape({kind:'puntual',type:'Plan cultural',culturalPlan:'Teatro'}),'culture-theatre');
// v674 (opción A de Ángel): «Copas» vuelve a ser un plan propio del grupo Noche; sus eventos antiguos se leen como Copas.
const oldVisit={...oldEvent,type:'Copas',romantic:true};
assert.equal(a.getEvType(oldVisit),'Copas');assert.equal(a.evFixedSymbol('Copas'),'cocktail');assert.notEqual(a.evFixedSymbol('Copas'),a.evFixedSymbol('Ir a casa de'));
assert.equal(a.evTypeColor('puntual','Copas'),'#2f9fb3');assert(a.evIsRomantic(oldVisit));
assert.match(a.renderEvForm(oldVisit),/data-cur-type="Copas"/);
assert(a.EV_PICKER_GROUPS.plans.types.includes('Copas'));
// v674: Ponencia y Montaña se leen como opción de su plan y «Reunión con» como «Videollamada con», sin reescribirlos.
const oldTalk={...oldMatch,id:'p',type:'Ponencia'},oldHike={...oldMatch,id:'h',type:'Montaña'},oldCall={...oldMatch,id:'r',type:'Reunión con'},rawOld=JSON.stringify([oldTalk,oldHike,oldCall]);
assert.equal(a.getEvType(oldTalk),'Plan cultural');assert.equal(a.evPlanOption(oldTalk),'Ponencia');assert.equal(a.evDefaultShape(oldTalk),'lecture');
assert.equal(a.getEvType(oldHike),'Plan exterior');assert.equal(a.evPlanOption(oldHike),'Montaña');assert.equal(a.evDefaultShape(oldHike),'mountain');
assert.equal(a.getEvType(oldCall),'Videollamada con');assert.equal(a.evDefaultShape(oldCall),'video-call');
assert.match(a.renderEvForm(oldTalk),/data-plan-option="Ponencia" aria-pressed="true"/);assert.match(a.renderEvForm(oldHike),/data-plan-option="Montaña" aria-pressed="true"/);
assert.doesNotThrow(()=>a.validateImport({events:[oldTalk,oldHike,oldCall,{...oldHike,id:'h2',type:'Plan exterior',outdoorPlan:'Montaña'}]}));assert.equal(JSON.stringify([oldTalk,oldHike,oldCall]),rawOld);
assert.throws(()=>a.validateImport({events:[{...oldHike,type:'Plan exterior',outdoorPlan:'Playa'}]}),/exterior/);
assert.deepEqual(JSON.parse(JSON.stringify(a.validateEvPlanOrder([{type:'Plan cultural',time:'10:00'},{type:'Ponencia',time:'11:00'},{type:'Montaña',time:'12:00'}]))).map(r=>r.type),['Plan cultural','Plan exterior']);
// Selector: nueve casillas padre con nombre y símbolo propios, sin plan del catálogo fuera del selector.
const pickerHtml=a.renderEvPlanOptions(null);
assert.equal((pickerHtml.match(/data-plan-group=/g)||[]).length,9);
assert.match(pickerHtml,/data-type="Plan cultural" data-option=""/);assert.match(pickerHtml,/data-type="Plan exterior" data-option=""/);assert.doesNotMatch(pickerHtml,/data-type="Retransmisión" data-option=""/);
// Vista «Antes»: cuadrícula plana sin grupos (comparación temporal).
a.EV_PLAN_PICKER_MODE='antes';const flatHtml=a.renderEvPlanOptions(null);a.EV_PLAN_PICKER_MODE='grupos';
assert.equal((flatHtml.match(/data-plan-group=/g)||[]).length,0);assert.equal((flatHtml.match(/class="ev-plan-option"/g)||[]).length,32);
for(const type of Object.keys(a.EV_PLAN_SUBTYPES))assert(pickerHtml.includes('data-type="'+type+'"'),type);
assert.match(a.renderEvPlanOptions('Cena',undefined,null,null,'comer'),/class="ev-color-swatch ev-plan-group has open" data-plan-group="comer"[^]*?>Comer y Beber</);
const atHome={...oldVisit,type:'En mi casa'};
assert.notEqual(a.evFixedSymbol(atHome.type),a.evFixedSymbol('Ir a casa de'));
assert.match(a.evMarkerHtml(atHome),/ev-shape-my-home/);
assert.match(a.renderEvForm(atHome),/data-cur-type="En mi casa"/);
assert.doesNotThrow(()=>a.validateImport({events:[atHome],planOrder:[{type:atHome.type,time:null}]}));
const oldRomantic={id:'romantic-old',type:'Plan romántico',kind:'puntual',title:'Nuestro plan',start:'2026-08-23',end:'2026-08-23',time:'18:30',note:'Nota anterior',color:'#e03131'};
const oldRomanticRaw=JSON.stringify(oldRomantic);
assert.equal(a.getEvType(oldRomantic),'¡Sorpresa!');assert(a.evIsRomantic(oldRomantic));
assert.equal(JSON.stringify(oldRomantic),oldRomanticRaw);
assert.match(a.renderEvForm(oldRomantic),/id="evFRomantic"[^>]*\schecked(?=[\s>])/);
assert.match(a.renderEvForm(oldRomantic),/data-cur-type="¡Sorpresa!"/);
assert.deepEqual(JSON.parse(JSON.stringify(a.validateEvPlanOrder([{type:'Plan romántico',time:'16:35'}]))),[{type:'¡Sorpresa!',time:'16:35',order:0}]);
assert.doesNotThrow(()=>a.validateImport({events:[oldRomantic,{...oldRomantic,id:'new',type:'Cena',romantic:true}]}));
assert.throws(()=>a.validateImport({events:[{...oldRomantic,romantic:'true'}]}),/romántico/);
for(const type of ['Plan/Quedada',...Object.keys(a.EV_PLAN_SUBTYPES)]){
 const plan={...oldRomantic,type,romantic:true};
 assert(a.evIsRomantic(plan));assert.match(a.evMarkerHtml(plan),/ev-romantic-badge/);
 assert(!a.evMarkerHtml({...plan,romantic:false}).includes('ev-romantic-badge'));
 assert(!a.evUpcomingMarkHtml({...plan,romantic:false}).includes('ev-romantic-badge'));
}
assert(!a.evIsRomantic({...oldRomantic,type:'Médico',romantic:true}));
assert(!a.evIsRomantic({...oldRomantic,type:'Otros',kind:'grande',romantic:true}));
const modernRomantic={...oldRomantic,type:'¡Sorpresa!',romantic:true};
assert.equal(a.evSignature(oldRomantic),a.evSignature(modernRomantic));
assert.notEqual(a.evSignature(modernRomantic),a.evSignature({...modernRomantic,romantic:false}));
a.EVENTS=[oldRomantic];assert.equal(a.evMergeIncoming([{...modernRomantic,id:'other-device'}]).duplicados,1);
assert.equal(a.EVENTS.length,1);assert.equal(a.EVENTS[0].id,'romantic-old');assert(a.evIsRomantic(a.EVENTS[0]));
// Plan en duda (v624): independiente de romántico/cumpleaños, «?» abajo a la izquierda y validado en backups.
const doubtful={id:'doubt-1',kind:'puntual',type:'Cena',title:'Cena',start:'2026-12-20',end:'2026-12-20',romantic:true,doubt:true};
assert(a.evIsDoubtPlan(doubtful));assert(a.evIsRomantic(doubtful));assert(!a.evIsDoubtPlan({...doubtful,doubt:undefined}));
assert(!a.evIsDoubtPlan({...doubtful,kind:'grande',type:'Viaje'}));
const doubtMark=a.evMarkerHtml(doubtful,'','','circle');assert.match(doubtMark,/ev-doubt-badge/);assert.match(doubtMark,/ev-romantic-badge/);assert.match(doubtMark,/title="Plan romántico · En duda"/);
assert.match(a.evShapeSvg('circle',a.evBadge(null,true)),/translate\(-7 7\)/);assert.doesNotMatch(a.evShapeSvg('circle',a.evBadge(null,true)),/ev-romantic-badge/);
assert.equal(a.evShapeSvg('circle','birthday'),a.evShapeSvg('circle',a.evBadge('birthday',false)));
assert.deepEqual(JSON.parse(JSON.stringify(a.evBadgeForType(a.evBadge('birthday',true),'Cumpleaños'))),{mark:null,doubt:true});
assert.notEqual(a.evSignature(doubtful),a.evSignature({...doubtful,doubt:undefined}));
assert.doesNotThrow(()=>a.validateImport({events:[doubtful]}));assert.throws(()=>a.validateImport({events:[{...doubtful,doubt:'sí'}]}),/duda/);
// Favoritos: los cuatro planes de grupo más usados; sin datos, Comida, Tomar algo, Cena y Barbacoa.
a.EVENTS=[];assert.deepEqual([...a.evPlanFavorites(a.EV_PICKER_GROUPS.plans)],['Comida','Tomar algo','Cena','Barbacoa']);
a.EVENTS=[{type:'Copas'},{type:'Copas'},{type:'Cine'},{type:'Plan cultural'},{type:'Viaje',kind:'grande'},{type:'Reunión con'}].map((e,i)=>({kind:'puntual',start:'2026-12-01',id:'f'+i,...e}));
assert.deepEqual([...a.evPlanFavorites(a.EV_PICKER_GROUPS.plans)],['Copas','Videollamada con','Cine','Comida']);
// v682: desplegados, hasta ocho; se completan con los de siempre sin repetir.
assert.deepEqual([...a.evPlanFavorites(a.EV_PICKER_GROUPS.plans,8)],['Copas','Videollamada con','Cine','Comida','Tomar algo','Cena','Barbacoa','Quedar con']);
const favHtml=a.renderEvPlanOptions(null);assert.match(favHtml,/data-fav-toggle aria-expanded="false"/);assert.match(favHtml,/id="evPlanFavExtra" hidden/);
console.log('Planes: catálogo, alias Baile, preferencias intactas, altas al final sin hora y backup anterior OK');
