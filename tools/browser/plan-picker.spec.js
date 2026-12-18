const {test,expect}=require('./fixtures.cjs');
const {toCategory,toDetails,pickKind,pickCategory}=require('./event-form-steps-helper');
/* Fecha fija por defecto: en diciembre Recordatorios se abre solo (CSV del año siguiente) y tapa la pantalla. */
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-11-20T10:00:00'));});
test('planes: cuatro accesos, selección provisional, confirmar fijo y persistencia',async({page})=>{
  await page.addInitScript(()=>sessionStorage.setItem('excelia-popup-dismissed','1'));
  await page.goto('/');await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();await page.locator('#evViewUpcoming').click();await page.locator('#evAdd').click();
  const quick=page.locator('[data-quick=plans]>button');await expect(quick).toHaveCount(4);
  expect(await quick.allTextContents()).toEqual(['Comida','Tomar Algo','Cena','Otros']);
  await page.locator('#evFTypePicker [data-type="Cena"]').click();
  await page.locator('[data-picker=plans]').click();await page.locator('#evPlanPickerOv [data-type="Brunch"]').click();
  await expect(page.locator('#evFTitle')).toHaveValue('Cena');
  await page.locator('#evPlanCancel').click();await expect(page.locator('#evPlanPickerWrap')).toHaveCount(0);
  await expect(page.locator('#evFTitle')).toHaveValue('Cena');
  await page.locator('[data-picker=plans]').click();await page.locator('#evPlanPickerOv [data-type="Ponencia"]').click();
  await expect(page.locator('.ev-plan-header [data-type="Plan/Quedada"]')).toHaveText('');
  await expect(page.locator('.ev-plan-options [data-type="Plan/Quedada"]')).toHaveCount(0);
  await expect(page.locator('#evPlanConfirm')).toBeInViewport();
  await page.locator('#evPlanPickerOv [data-type="Brunch"]').click();await page.locator('#evPlanConfirm').click();
  await expect(page.locator('#evFTitle')).toHaveValue('Brunch');await expect(page.locator('#evFTime')).toHaveValue('');
  await expect(page.locator('#evPlanPickerWrap')).toHaveCount(0);
  await toDetails(page);await page.locator('#evFTime').click();await expect(page.locator('#timePickerHours')).toHaveAttribute('aria-valuenow','11');
  await page.locator('#timePickerCancel').click();await expect(page.locator('#timePickerWrap')).toHaveCount(0);
  await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
  expect(await page.evaluate(()=>EVENTS[0].type)).toBe('Brunch');expect(await page.evaluate(()=>EVENTS[0].time)).toBeFalsy();
  await page.evaluate(()=>openEvForm(EVENTS[0]));await expect(page.locator('[data-group=plans] .ev-quick-selection')).toContainText('Brunch');
  await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
  expect(await page.evaluate(()=>EVENTS[0].type)).toBe('Brunch');
});

test('nuevos planes: símbolos y selección en móvil',async({page},info)=>{
 await page.addInitScript(()=>{sessionStorage.setItem('excelia-popup-dismissed','1');localStorage.setItem('excelia-theme-v1','light');localStorage.setItem('excelia-nav-icons-v1','professional');});
 await page.goto('/');await page.locator('#eventsBtn').click();await page.locator('#evViewUpcoming').click();await page.locator('#evAdd').click();
 for(const width of [320,400]){
  await page.setViewportSize({width,height:880});await page.locator('[data-picker=plans]').click();
  for(const type of ['Carrera','Merendar','Plan cultural'])await expect(page.locator('#evPlanPickerOv [data-type="'+type+'"] svg')).toBeVisible();
  await page.locator('#evPlanPickerOv [data-type="Plan cultural"]').click();
  const culture=page.locator('[data-family-pick="Plan cultural"]');
  const cards=culture.locator('[data-plan-option-pick]');
  await expect(cards).toHaveText(['Monólogo','Teatro','Scape Room']);
  await expect(cards.locator('svg')).toHaveCount(3);
  await culture.scrollIntoViewIfNeeded();
  const layout=await culture.evaluate(row=>({
   cardHeights:[...row.querySelectorAll('button')].map(button=>button.offsetHeight),
   planHeight:row.previousElementSibling.offsetHeight,
   gap:row.nextElementSibling.offsetTop-row.offsetTop-row.offsetHeight
  }));
  expect(layout.cardHeights.every(height=>height<layout.planHeight)).toBe(true);
  expect(layout.gap).toBe(6);
  await page.screenshot({path:info.outputPath('planes-'+width+'.png')});await expect(page.locator('#evPlanConfirm')).toBeInViewport();
  await page.locator('#evPlanCancel').click();await expect(page.locator('#evPlanPickerWrap')).toHaveCount(0);
 }
 for(const type of ['Carrera','Merendar']){
  await page.locator('[data-picker=plans]').click();await page.locator('#evPlanPickerOv [data-type="'+type+'"]').click();await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue(type);
 }
 await page.locator('[data-picker=plans]').click();await page.locator('#evPlanPickerOv [data-type="Plan cultural"]').click();await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Plan cultural');await toCategory(page);await expect(page.locator('#evFCultureBlock [aria-pressed=true]')).toHaveCount(0);
 await toDetails(page);await page.locator('#evFTitle').fill('Visita al museo');await toDetails(page);await page.locator('#evFSave').click();await expect(page.locator('#evFWrap')).toHaveCount(0);
 expect(await page.evaluate(()=>({type:EVENTS[0].type,title:EVENTS[0].title}))).toEqual({type:'Plan cultural',title:'Visita al museo'});
 await page.evaluate(()=>openEvForm(EVENTS[0]));await expect(page.locator('#evFTitle')).toHaveValue('Visita al museo');
 // v666: Retransmisión despliega sus tres opciones; al cambiar de plan la opción se olvida.
 await page.evaluate(()=>closeEvForm());await expect(page.locator('#evFWrap')).toHaveCount(0);await page.locator('#evAdd').click();await page.locator('[data-picker=plans]').click();
 await page.locator('#evPlanPickerOv [data-type="Retransmisión"]').click();
 const broadcast=page.locator('[data-family-pick="Retransmisión"]');await expect(broadcast).toHaveClass(/open/);await expect(page.locator('[data-family-pick="Plan cultural"]')).not.toHaveClass(/open/);
 await expect(broadcast.locator('[data-plan-option-pick]')).toHaveText(['Online','Televisión','Partido de fútbol']);
 await broadcast.locator('[data-plan-option-pick="Online"]').click();await page.screenshot({path:info.outputPath('retransmision.png')});
 await page.locator('#evPlanConfirm').click();await expect(page.locator('#evFTitle')).toHaveValue('Retransmisión online');
 await toCategory(page);await expect(page.locator('#evFBroadcastBlock [data-plan-option="Online"]')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#evFCultureBlock')).toBeHidden();

});
