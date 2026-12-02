const {test,expect}=require('@playwright/test');
const {toCategory,toDetails,pickKind,pickCategory}=require('./event-form-steps-helper');
/* Fecha fija por defecto (cada prueba puede fijar otra): en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
test.beforeEach(async({page})=>{
 await page.clock.setFixedTime(new Date('2026-10-15T12:00:00+02:00'));
 await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');});
 await page.goto('/');await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();await page.evaluate(()=>{RUTINAS=[{id:'pad',name:'Pádel',icon:'padel',start:'2026-10-01',weekDays:[3],time:'15:00',dur:60,weeks:{},skips:{}}];});await page.locator('#evAdd').click();
});
for(const width of [320,400,440])test('Formulario a '+width+': etiquetas centradas, fuente compartida y Multidía dentro del panel',async({page},info)=>{
 await page.setViewportSize({width,height:880});
 await expect(page.locator('[data-schedule-label]')).toHaveText(['Hora','Hora fin','Día','Día fin']);
 const labels=await page.locator('.ev-form-lead').evaluate(el=>{const base=getComputedStyle(el.querySelector('[for="evFTitle"]'));return [...el.querySelectorAll('[data-schedule-label]')].map(label=>{const s=getComputedStyle(label),a=label.getBoundingClientRect(),b=label.nextElementSibling.getBoundingClientRect();return {same:s.fontFamily===base.fontFamily&&s.fontSize===base.fontSize&&s.fontWeight===base.fontWeight,center:Math.abs(a.x+a.width/2-b.x-b.width/2),fits:label.scrollWidth<=label.clientWidth};});});expect(labels.every(l=>l.same&&l.center<1&&l.fits)).toBe(true);
 await expect(page.locator('.ev-kind-btn[data-kind="puntual"] .ev-kind-multicolor')).toHaveCSS('background-image',/conic-gradient/);
 expect(await page.locator('.ev-routines-active>strong').evaluate(el=>getComputedStyle(el).fontSize)).toBe(await page.locator('[data-type="Ensayos boda"] .ev-type-name').evaluate(el=>getComputedStyle(el).fontSize));
 await page.screenshot({path:info.outputPath('cabecera-'+width+'.png'),animations:'disabled'});
 const paints=[];
 for(const type of ['Ensayos boda','Otros']){await toCategory(page);await page.locator('#evFTypePicker [data-type="'+type+'"]').click();const button=page.locator('[data-ev-multiday="'+type+'"]');await expect(button).toBeEnabled();const paint=await button.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.parentElement.getBoundingClientRect(),s=getComputedStyle(el);return {inset:b.right-a.right,background:s.backgroundColor,color:s.color};});expect(paint.inset).toBeGreaterThanOrEqual(9);paints.push(paint.background);await page.screenshot({path:info.outputPath('multidia-'+type+'-'+width+'.png'),animations:'disabled'});}
 expect(paints[0]).not.toBe(paints[1]);await pickKind(page,'grande');await expect(page.locator('[data-schedule-label]')).toHaveText(['Hora','Hora fin','Día','Día fin']);
});
test('Boda pasa a Plan/Quedada y guarda las alianzas; Otros conserva las antiguas',async({page},info)=>{
 await page.locator('[data-picker="plans"]').click();
 await page.locator('#evPlanPickerOv [data-type="Boda"]').scrollIntoViewIfNeeded();
 await expect(page.locator('#evPlanPickerOv [data-type="Boda"]')).toBeInViewport();await page.screenshot({path:info.outputPath('planes-con-boda.png'),animations:'disabled'});await page.locator('#evPlanPickerOv [data-type="Boda"]').click();await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Boda');await expect(page.locator('#evFShapeBlock')).toBeHidden();await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);expect(await page.evaluate(()=>EVENTS[0])).toMatchObject({type:'Boda',kind:'puntual',color:'#d6a335'});await page.reload();expect(await page.evaluate(()=>[EVENTS[0].type,evFixedSymbol(EVENTS[0].type),evIsPlan(EVENTS[0].type)])).toEqual(['Boda','rings',true]);
 await page.evaluate(()=>{openEvents();EVENTS.push({id:'old-rings',type:'Otros',kind:'puntual',title:'Alianzas anteriores',shape:'rings',color:'#123456',start:'2026-10-15',end:'2026-10-15'});openEvForm(EVENTS[EVENTS.length-1]);});await expect(page.locator('[data-shape="rings"]')).toHaveCount(0);expect(await page.evaluate(()=>evShapeSvg('rings'))).toContain('<ellipse');await toDetails(page);await page.locator('#evFNote').fill('Conservar símbolo');await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);expect(await page.evaluate(()=>EVENTS.find(e=>e.id==='old-rings').shape)).toBe('rings');
});
test('Reparación, Cocinar y Limpiar tienen color fijo; las formas libres recuerdan la paleta',async({page},info)=>{
 await pickCategory(page,'Otros');await toDetails(page);await page.locator('#evFCpRow').click();await toDetails(page);await page.locator('#evFCpHex').fill('#663399');await page.locator('#evFCpHex').press('Tab');
 const colors=await page.evaluate(()=>EV_OTHER_FIXED_COLORS);expect(new Set(Object.values(colors)).size).toBe(3);
 for(const shape of ['repair','cooking','leaf']){const button=page.locator('[data-shape="'+shape+'"]');await button.click();await expect(page.locator('#evFColorSection')).toBeHidden();expect(await button.locator('.ev-shape-preview').evaluate(el=>el.style.color)).toBe(await page.evaluate(color=>{const e=document.createElement('i');e.style.color=color;return e.style.color;},colors[shape]));await page.locator('[data-shape="wave"]').click();await expect(page.locator('#evFColorSection')).toBeVisible();await expect(page.locator('#evFCpHex')).toHaveValue('#663399');}
 await page.locator('#evFShapePicker').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('simbolos-domesticos.png'),animations:'disabled'});
 for(const shape of ['repair','cooking','leaf']){await page.clock.setFixedTime(new Date(1792065600000+Object.keys(colors).indexOf(shape)*1000));await page.locator('[data-shape="'+shape+'"]').click();await toDetails(page);await page.locator('#evFTitle').fill('Prueba '+shape);await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);expect(await page.evaluate(()=>EVENTS[EVENTS.length-1])).toMatchObject({shape,color:colors[shape]});await page.locator('#evAdd').click();await pickCategory(page,'Otros');}
 await page.reload();expect(await page.evaluate(()=>EVENTS.map(e=>({color:e.color,display:getEvDisplayColor(e)})))).toEqual(Object.values(colors).map(color=>({color,display:color})));
});
