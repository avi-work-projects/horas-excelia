const {test,expect}=require('./fixtures.cjs');
const {toCategory,toDetails,pickKind,pickCategory,planOption,choosePlan}=require('./event-form-steps-helper');
/* Fecha fija por defecto (cada prueba puede fijar otra): en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
const prefs=[{type:'Cena',time:'07:20'},{type:'Baile',time:'10:35'},{type:'Comida',time:null},{type:'Montaña',time:'19:45'}];
test.beforeEach(async({page})=>{
 await page.clock.setFixedTime(new Date('2026-08-21T10:00:00+02:00'));
 await page.addInitScript(prefs=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');if(!localStorage.getItem('excelia-plan-order-v1'))localStorage.setItem('excelia-plan-order-v1',JSON.stringify(prefs));if(!localStorage.getItem('excelia-events-v1'))localStorage.setItem('excelia-events-v1',JSON.stringify([{id:'dance-old',type:'Baile',kind:'puntual',title:'Mi plan anterior',note:'Nota anterior',start:'2026-08-22',end:'2026-08-22',color:'#e03131'}]));},prefs);await page.goto('/');await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();
});
for(const width of [320,400,440])test('Cinco planes nuevos, bailar renombrado y creación persistida '+width,async({page},info)=>{
 await page.setViewportSize({width,height:880});await page.locator('#evAdd').click();await page.locator('[data-picker="plans"]').click();
 await expect(page.locator('#evPlanPickerOv [data-group-pick="noche"] [data-type="Salir a bailar"]')).toHaveCount(1);await expect(page.locator('#evPlanPickerOv [data-type="Baile"]')).toHaveCount(0);
 for(const type of ['Fiesta','Plan exterior','Navidad','Torneo','Fútbol']){
  const option=await planOption(page,type);await option.scrollIntoViewIfNeeded();await expect(option).toBeInViewport();await expect(option.locator('svg')).toHaveCount(1);expect((await option.boundingBox()).height).toBeGreaterThanOrEqual(56);await option.click();await page.locator('#evPlanConfirm').click();
  await expect(page.locator('#evFTitle')).toHaveValue(type);await expect(page.locator('.ev-kind-picker')).toHaveAttribute('data-cur-type',type);await page.locator('[data-picker="plans"]').click();
 }
 await (await planOption(page,'Fútbol')).scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('planes-nuevos-'+width+'.png'),animations:'disabled'});
 const frame=await page.locator('.ev-plan-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth);expect(frame).toBe(true);await expect(page.locator('#evPlanConfirm')).toBeInViewport();
 await choosePlan(page,'Navidad');await page.locator('#evPlanConfirm').click();await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);await page.reload();
 const created=await page.evaluate(()=>EVENTS.find(ev=>ev.type==='Navidad'));expect(created).toMatchObject({kind:'puntual',title:'Navidad'});expect(created.time).toBeUndefined();
 expect(await page.evaluate(()=>appStorage.getItem(EV_PLAN_ORDER_KEY))).toBe(JSON.stringify(prefs));
});
test('El orden previo, Baile y su hora sobreviven a guardar, recargar e importar',async({page})=>{
 const check=async()=>{const rows=await page.evaluate(()=>evPlanOrderData().map(({type,time})=>({type,time})));/* v674: Montaña se lee como Plan exterior (opción Montaña) y conserva su hora. */expect(rows.slice(0,prefs.length)).toEqual(prefs.map(row=>({...row,type:row.type==='Baile'?'Salir a bailar':row.type==='Montaña'?'Plan exterior':row.type})));for(const type of ['Fiesta','Navidad','Torneo','Fútbol','Copas'])expect(rows.find(row=>row.type===type).time).toBeNull();};
 await check();await page.locator('#evUpcomingOrder').click();await expect(page.locator('[data-order-type="Salir a bailar"] input')).toHaveValue('10:35');await page.locator('#evOrderSave').click();await page.reload();await check();
 await page.evaluate(()=>{openEvents();openEvForm(EVENTS.find(ev=>ev.id==='dance-old'));});await expect(page.locator('.ev-kind-picker')).toHaveAttribute('data-cur-type','Salir a bailar');await expect(page.locator('#evFTitle')).toHaveValue('Mi plan anterior');await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 expect(await page.evaluate(()=>EVENTS.find(ev=>ev.id==='dance-old'))).toMatchObject({id:'dance-old',title:'Mi plan anterior',note:'Nota anterior',type:'Salir a bailar',start:'2026-08-22'});
 await page.evaluate(prefs=>applyFullImport({version:7,planOrder:prefs},'merge'),prefs);await page.reload();await check();
});

for(const width of [320,400,440])test('Plan romántico desde calendario: vista previa, cancelar y persistencia '+width,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width,height:880});
 await page.locator('#evViewCal').click();await page.locator('.ev-cell[data-ds="2026-08-24"]').click();
 await expect(page.locator('#evFStart')).toHaveValue('2026-08-24');
 await expect(page.locator('#evFRomantic')).not.toBeChecked();
 await page.locator('[data-picker="plans"]').click();
 const picker=page.locator('#evPlanPickerOv'),sheet=picker.locator('.ev-plan-sheet');
 await expect(picker.locator('[data-type="¡Sorpresa!"]')).toHaveCount(1);
 await expect(picker.locator('[data-type="Plan romántico"]')).toHaveCount(0);
 await expect(picker.locator('.ev-romantic-badge')).toHaveCount(0);
 await choosePlan(page,'Comida');
 const box=await sheet.boundingBox();
 if(width===400)await page.screenshot({path:'test-results/planes-sin-corazon-400.png',animations:'disabled'});
 await picker.locator('#evPlanRomantic').check();
 const types=await picker.locator('[data-type]').count();
 await expect(picker.locator('.ev-romantic-badge')).toHaveCount(types);
 expect(await sheet.boundingBox()).toEqual(box);
 expect(await sheet.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
 await expect(picker.locator('#evPlanConfirm')).toBeInViewport();
 await page.screenshot({path:'test-results/planes-romanticos-'+width+'.png',animations:'disabled'});
 await (await planOption(page,'Fútbol')).scrollIntoViewIfNeeded();
 await page.screenshot({path:'test-results/planes-simbolos-'+width+'.png',animations:'disabled'});
 await picker.locator('#evPlanCancel').click();
 await expect(page.locator('#evFRomantic')).not.toBeChecked();
 await page.locator('[data-picker="plans"]').click();
 await expect(picker.locator('#evPlanRomantic')).not.toBeChecked();
 await picker.locator('#evPlanRomantic').check();
 await choosePlan(page,'Fútbol');await picker.locator('#evPlanConfirm').click();
 await expect(page.locator('#evFRomantic')).toBeChecked();
 await expect(page.locator('.ev-quick-selection [data-type="Fútbol"] .ev-romantic-badge')).toHaveCount(1);
 await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 const created=await page.evaluate(()=>EVENTS.find(ev=>ev.type==='Fútbol'));
 expect(created).toMatchObject({romantic:true,start:'2026-08-24',title:'Fútbol'});
 const marker=page.locator('.ev-cell[data-ds="2026-08-24"] [data-id="'+created.id+'"]');
 await expect(marker.locator('.ev-romantic-badge')).toHaveCount(1);
 if(width===400)await page.screenshot({path:'test-results/plan-romantico-calendario-400.png',animations:'disabled'});
 await marker.click();await expect(page.locator('#evDMarker .ev-romantic-badge')).toHaveCount(1);
 await page.locator('#evDClose').click();
 if(width===400){
  for(const view of ['#evViewAnnual','#evViewQuad','#evViewUpcoming']){
   await page.locator(view).click();await expect(page.locator('#eventsContent [data-id="'+created.id+'"] .ev-romantic-badge').first()).toBeVisible();
  }
 }
 await page.reload();expect(await page.evaluate(()=>EVENTS.find(ev=>ev.type==='Fútbol').romantic)).toBe(true);
 await page.evaluate(id=>{openEvents();openEvForm(EVENTS.find(ev=>ev.id===id));},created.id);
 await toCategory(page);await page.locator('#evFRomantic').uncheck();
 await expect(page.locator('[data-group="plans"] .ev-romantic-badge')).toHaveCount(0);
 await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 expect(await page.evaluate(id=>EVENTS.find(ev=>ev.id===id).romantic,created.id)).toBeUndefined();
 await expect(page.locator('#eventsContent [data-id="'+created.id+'"] .ev-romantic-badge')).toHaveCount(0);
 expect(errors).toEqual([]);
});

test('Plan romántico antiguo: Sorpresa con corazón, orden e importación sin perder datos',async({page})=>{
 const legacy={id:'old-romantic',kind:'puntual',type:'Plan romántico',title:'Título que conservo',note:'Nota que conservo',start:'2026-08-22',end:'2026-08-22',time:'17:30',color:'#e03131'};
 await page.evaluate(ev=>{EVENTS.push(ev);saveEvents();refreshEvents();},legacy);
 const stored=await page.evaluate(()=>appStorage.getItem('excelia-events-v1'));
 await page.evaluate(()=>openEvForm(EVENTS.find(ev=>ev.id==='old-romantic')));
 await expect(page.locator('.ev-kind-picker')).toHaveAttribute('data-cur-type','¡Sorpresa!');
 await expect(page.locator('#evFRomantic')).toBeChecked();
 await expect(page.locator('#evFTitle')).toHaveValue(legacy.title);
 await page.locator('#evFClose').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 expect(await page.evaluate(()=>appStorage.getItem('excelia-events-v1'))).toBe(stored);
 await page.evaluate(()=>openEvForm(EVENTS.find(ev=>ev.id==='old-romantic')));
 await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 const saved=await page.evaluate(()=>JSON.parse(appStorage.getItem('excelia-events-v1')).find(ev=>ev.id==='old-romantic'));
 expect(saved).toMatchObject({...legacy,type:'¡Sorpresa!',romantic:true,color:await page.evaluate(()=>evTypeColor('puntual','¡Sorpresa!'))});
 await page.evaluate(ev=>{EVENTS=[];saveEvents();applyFullImport({version:7,events:[ev]},'merge');},saved);
 await page.reload();expect(await page.evaluate(()=>EVENTS.find(ev=>ev.id==='old-romantic'))).toMatchObject(saved);
});

for(const width of [320,400,440])test('Interrogación, Ir a casa de y Hacer deporte: símbolos y guardado '+width,async({page})=>{
 await page.setViewportSize({width,height:880});await page.locator('#evAdd').click();
 await page.locator('[data-picker="plans"]').click();
 const picker=page.locator('#evPlanPickerOv');
 await expect(picker.locator('[data-group-pick="noche"] [data-type="Copas"]')).toHaveCount(1);
 await expect(picker.locator('[data-type="Ir a casa de"]')).toHaveCount(1);
 await choosePlan(page,'¡Sorpresa!');
 await page.screenshot({path:'test-results/planes-interrogacion-casa-'+width+'.png',animations:'disabled'});
 await picker.locator('#evPlanRomantic').check();
 await expect(picker.locator('[data-type="Ir a casa de"] .ev-romantic-badge')).toHaveCount(1);
 await (await planOption(page,'Hacer deporte')).scrollIntoViewIfNeeded();
 await expect(picker.locator('[data-type="Hacer deporte"] .ev-romantic-badge')).toHaveCount(1);
 await page.screenshot({path:'test-results/planes-deporte-'+width+'.png',animations:'disabled'});
 await expect(picker.locator('#evPlanConfirm')).toBeInViewport();
 await choosePlan(page,'Hacer deporte');await picker.locator('#evPlanConfirm').click();
 await expect(page.locator('#evFTitle')).toHaveValue('Hacer deporte');
 await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 await page.reload();expect(await page.evaluate(()=>EVENTS.find(ev=>ev.type==='Hacer deporte'))).toMatchObject({title:'Hacer deporte',romantic:true});
});
test('los símbolos corregidos caben completos dentro del marco del marcador',async({page})=>{
 await page.locator('#evAdd').click();await page.locator('[data-picker="plans"]').click();
 for(const type of ['Desayunar','¡Sorpresa!','Cine','Boda','Fiesta','Hacer deporte','Copas']){
  const pixels=await page.locator('#evPlanPickerOv [data-type="'+type+'"] svg').first().evaluate(async original=>{
   const svg=original.cloneNode(true),nodes=[original,...original.querySelectorAll('*')],copies=[svg,...svg.querySelectorAll('*')];
   nodes.forEach((node,i)=>{const style=getComputedStyle(node);for(const key of ['fill','stroke','stroke-width','color'])copies[i].style.setProperty(key,style.getPropertyValue(key));});
   // Ampliar el marco revela cualquier trazo que el SVG habitual recortaría.
   svg.setAttribute('viewBox','-12 -12 24 24');svg.setAttribute('width','240');svg.setAttribute('height','240');
   const image=new Image(),url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
   try{
    image.src=url;await image.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=240;
    const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);const data=ctx.getImageData(0,0,240,240).data;let outside=0,painted=0;
    for(let y=0;y<240;y++)for(let x=0;x<240;x++)if(data[(y*240+x)*4+3]){painted++;if(x<20||x>=220||y<20||y>=220)outside++;}
    return {outside,painted};
   }finally{URL.revokeObjectURL(url);}
  });
  expect(pixels.painted,type).toBeGreaterThan(100);expect(pixels.outside,type).toBe(0);
 }
});

/* v674 (opción A de Ángel): Copas vuelve a ser un plan propio y sus eventos antiguos se leen como Copas. */
test('Copas antiguo conserva datos, corazón y orden como plan propio de Noche',async({page})=>{
 const legacy={id:'old-copas',kind:'puntual',type:'Copas',title:'Visita a una amiga',note:'Conservar',start:'2026-08-22',end:'2026-08-22',time:'22:30',color:'#9f62bc',romantic:true};
 const order=[{type:'Copas',time:'21:45'},{type:'Cena',time:'23:00'}];
 await page.evaluate(({legacy,order})=>{EVENTS.push(legacy);saveEvents();appStorage.setItem(EV_PLAN_ORDER_KEY,JSON.stringify(order));openEvForm(EVENTS.find(ev=>ev.id===legacy.id));},{legacy,order});
 await expect(page.locator('.ev-kind-picker')).toHaveAttribute('data-cur-type','Copas');
 await expect(page.locator('#evFRomantic')).toBeChecked();
 await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);await page.reload();
 expect(await page.evaluate(()=>EVENTS.find(ev=>ev.id==='old-copas'))).toMatchObject({...legacy,type:'Copas',color:'#2f9fb3'});
 expect(await page.evaluate(()=>evPlanOrderData().slice(0,2).map(({type,time})=>({type,time})))).toEqual([{type:'Copas',time:'21:45'},{type:'Cena',time:'23:00'}]);
 expect(await page.evaluate(()=>appStorage.getItem(EV_PLAN_ORDER_KEY))).toBe(JSON.stringify(order));
 expect(await page.evaluate(()=>evPlanOrderData().find(row=>row.type==='Hacer deporte').time)).toBeNull();
 await page.evaluate(ev=>{EVENTS=[];saveEvents();applyFullImport({version:7,events:[ev]},'merge');},legacy);
 await page.reload();expect(await page.evaluate(()=>[getEvType(EVENTS[0]),evIsRomantic(EVENTS[0])])).toEqual(['Copas',true]);
});
